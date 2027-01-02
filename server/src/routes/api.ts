import { Router } from 'express';
import crypto from 'crypto';
import {
  ServiceModel,
  PortfolioModel,
  TeamMemberModel,
  ClientModel,
  FaqModel,
  SettingsModel,
  OrderModel,
  EmailLogModel,
  RbacUserModel,
} from '../models/index.js';
import {
  DEFAULT_SETTINGS,
  SEED_SERVICES,
  SEED_PORTFOLIO,
  SEED_TEAM,
  SEED_CLIENTS,
  SEED_FAQS,
  formatBDT,
} from '../lib/seedData.js';
import { isDbConnected } from '../config/db.js';
import { env } from '../config/env.js';
import { signJwt, verifyEnvAdminPassword, verifyScryptHash } from '../lib/auth.js';
import { requireAuth, requireRole, type AuthedRequest } from '../middleware/auth.js';
import { dispatchOrderEmail } from '../lib/mailer.js';
import { generateChatReply } from '../lib/gemini.js';
import { isCloudinaryConfigured } from '../lib/cloudinary.js';

const router = Router();

const asyncHandler =
  (fn: (req: any, res: any, next: any) => Promise<any>) =>
  (req: any, res: any, next: any) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };

function cleanText(val: unknown, maxLen = 200, singleLine = false): string {
  if (typeof val !== 'string') return '';
  const s = singleLine ? val.replace(/[\r\n]+/g, ' ') : val;
  return s.trim().slice(0, maxLen);
}

function isValidEmail(email: string): boolean {
  return /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email);
}

function generateOrderCode(): string {
  return `MT-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
}

function mapDoc(d: any) {
  return { ...d, id: d.slug || String(d._id) };
}

async function getLiveCatalog() {
  if (isDbConnected()) {
    const [services, portfolio, teamMembers, clients, faqs, settings] = await Promise.all([
      ServiceModel.find().sort({ order: 1 }).lean(),
      PortfolioModel.find().sort({ order: 1 }).lean(),
      TeamMemberModel.find().sort({ order: 1 }).lean(),
      ClientModel.find().sort({ order: 1 }).lean(),
      FaqModel.find().sort({ order: 1 }).lean(),
      SettingsModel.findOne({ key: 'main' }).lean(),
    ]);
    if (services.length > 0) {
      const { notificationEmail: _omit, ...publicSettings } = (settings || DEFAULT_SETTINGS) as any;
      return {
        services: services.map(mapDoc),
        portfolio: portfolio.map(mapDoc),
        teamMembers: teamMembers.map(mapDoc),
        clients: clients.map(mapDoc),
        faqs: faqs.map(mapDoc),
        settings: publicSettings,
      };
    }
  }
  const { notificationEmail: _omit, ...publicDefaults } = DEFAULT_SETTINGS;
  return {
    services: SEED_SERVICES.map(mapDoc),
    portfolio: SEED_PORTFOLIO.map(mapDoc),
    teamMembers: SEED_TEAM.map(mapDoc),
    clients: SEED_CLIENTS.map(mapDoc),
    faqs: SEED_FAQS.map(mapDoc),
    settings: publicDefaults,
  };
}

// Health check
router.get('/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'musafir-tech-api',
    stack: 'Express + TypeScript + MongoDB/Mongoose + Better Auth + JWT + RBAC',
    databaseConnected: isDbConnected(),
    geminiConfigured: Boolean(env.GEMINI_API_KEY),
    cloudinaryConfigured: isCloudinaryConfigured(),
  });
});

// Public catalog
router.get('/catalog', asyncHandler(async (_req, res) => {
  const catalog = await getLiveCatalog();
  res.json(catalog);
}));

// Gemini AI Chatbot
router.post('/chat', asyncHandler(async (req, res) => {
  const message = cleanText(req.body?.message, 800);
  if (!message) return res.status(400).json({ error: 'Message is required.' });
  const catalog = await getLiveCatalog();
  const result = await generateChatReply({
    message,
    services: catalog.services,
    portfolio: catalog.portfolio,
    team: catalog.teamMembers,
    settings: catalog.settings,
  });
  return res.json(result);
}));

// Public order / inquiry submission (COD / Invoice only)
router.post('/orders', asyncHandler(async (req, res) => {
  const body = req.body || {};
  const type = body.type === 'inquiry' ? 'inquiry' : 'order';
  const customerName = cleanText(body.customerName, 120, true);
  const email = cleanText(body.email, 160, true).toLowerCase();
  const phone = cleanText(body.phone, 40, true);
  const whatsapp = cleanText(body.whatsapp || body.phone, 40, true);
  const company = cleanText(body.company, 120, true);
  const message = cleanText(body.message, 2000);
  const serviceInterest = cleanText(body.serviceInterest, 160, true);

  if (!customerName || customerName.length < 2) return res.status(400).json({ error: 'Full name is required.' });
  if (!isValidEmail(email)) return res.status(400).json({ error: 'Valid email address is required.' });
  if (!phone || phone.length < 6) return res.status(400).json({ error: 'Valid phone or WhatsApp number is required.' });

  const catalog = await getLiveCatalog();
  const priceMap = new Map(catalog.services.map((s: any) => [s.id, s]));

  const rawItems = Array.isArray(body.items) ? body.items : [];
  if (rawItems.length > 15) return res.status(400).json({ error: 'Too many items (max 15).' });

  const items: any[] = [];
  for (const item of rawItems) {
    if (!item || typeof item !== 'object') return res.status(400).json({ error: 'Invalid cart item.' });
    const svc: any = priceMap.get(String(item.id || ''));
    if (!svc) return res.status(400).json({ error: 'Unknown service selected.' });
    if (svc.customQuote || Number(svc.price) <= 0) {
      return res.status(400).json({ error: `${svc.title} requires a custom quotation via the Contact page.` });
    }
    const qty = Math.floor(Number(item.quantity) || 1);
    if (qty < 1 || qty > 20) return res.status(400).json({ error: 'Invalid item quantity.' });
    items.push({ id: svc.id, title: svc.title, price: Number(svc.price), quantity: qty, deliveryDays: svc.deliveryDays });
  }

  if (type === 'order' && items.length === 0) return res.status(400).json({ error: 'Cart is empty.' });
  const total = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const orderCode = generateOrderCode();

  let recipient = env.ADMIN_EMAIL;
  if (isDbConnected()) {
    const sDoc: any = await SettingsModel.findOne({ key: 'main' }).lean();
    if (sDoc?.notificationEmail) recipient = sDoc.notificationEmail;
  }

  const subject =
    type === 'order'
      ? `[Musafir Tech] New Invoice Order ${orderCode} — ${customerName}`
      : `[Musafir Tech] New Inquiry ${orderCode} — ${customerName}`;

  const textBody = [
    `Order / Ref: ${orderCode}`,
    `Name: ${customerName}`,
    `Email: ${email}`,
    `Phone: ${phone}`,
    `WhatsApp: ${whatsapp}`,
    company ? `Company: ${company}` : null,
    items.length > 0
      ? `Services:\n${items.map((i) => `- ${i.title} x${i.quantity} ($${i.price * i.quantity} / ${formatBDT(i.price * i.quantity)})`).join('\n')}`
      : `Service Interest: ${serviceInterest}`,
    total > 0 ? `Total: $${total} (≈ ${formatBDT(total)} BDT) — Invoice / COD` : null,
    message ? `Notes: ${message}` : null,
  ]
    .filter(Boolean)
    .join('\n');

  const notify = await dispatchOrderEmail({
    to: recipient,
    replyTo: email,
    subject,
    textBody,
    fields: {
      Reference: orderCode,
      Name: customerName,
      Email: email,
      Phone: phone,
      WhatsApp: whatsapp,
      Services: items.length ? items.map((i) => `${i.title} x${i.quantity}`).join(', ') : serviceInterest,
      Total: total > 0 ? `$${total} (${formatBDT(total)} BDT)` : 'Quote Requested',
      Message: message || 'N/A',
    },
  });

  const orderData = {
    orderCode,
    type,
    customerName,
    email,
    phone,
    whatsapp,
    company,
    items,
    serviceInterest: serviceInterest || items.map((i) => i.title).join(', '),
    total,
    paymentMethod: 'Cash on Delivery / Invoice',
    message,
    status: 'New',
    createdAt: new Date().toISOString(),
  };

  if (isDbConnected()) {
    await Promise.all([
      OrderModel.create(orderData),
      EmailLogModel.create({
        orderCode,
        to: recipient,
        subject,
        preview: textBody.slice(0, 1950),
        deliveryMode: notify.deliveryMode,
        status: notify.status,
      }),
    ]);
  }

  return res.status(201).json({ ok: true, order: orderData, emailNotification: { subject, status: 'received' } });
}));

// ============================================================================
// AUTHENTICATION (Email + Password → Signed JWT + Role-Based Access Control)
// ============================================================================
router.post('/auth/login', asyncHandler(async (req, res) => {
  const email = cleanText(req.body?.email, 160, true).toLowerCase();
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  if (!email || !password) return res.status(400).json({ error: 'Email and password are required.' });

  if (isDbConnected()) {
    const dbUser: any = await RbacUserModel.findOne({ email }).lean();
    if (dbUser && verifyScryptHash(password, dbUser.passwordHash)) {
      const token = signJwt({
        sub: String(dbUser._id),
        email: dbUser.email,
        name: dbUser.name || 'Admin',
        role: dbUser.role || 'user',
      });
      res.cookie('mt_jwt', token, {
        httpOnly: true,
        sameSite: 'lax',
        secure: env.NODE_ENV === 'production',
        maxAge: 24 * 60 * 60 * 1000,
      });
      return res.json({
        ok: true,
        token,
        user: { email: dbUser.email, name: dbUser.name, role: dbUser.role },
      });
    }
  }

  // Fallback verification against configured admin hash when MongoDB is disconnected
  if (email === env.ADMIN_EMAIL && verifyEnvAdminPassword(password)) {
    const token = signJwt({ sub: 'admin-root', email, name: 'Musafir Tech Admin', role: 'admin' });
    res.cookie('mt_jwt', token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: env.NODE_ENV === 'production',
      maxAge: 24 * 60 * 60 * 1000,
    });
    return res.json({
      ok: true,
      token,
      user: { email, name: 'Musafir Tech Admin', role: 'admin' },
    });
  }

  return res.status(401).json({ error: 'Invalid email or password.' });
}));

router.get('/auth/me', requireAuth, (req: AuthedRequest, res) => {
  res.json({ ok: true, user: req.user });
});

router.post('/auth/logout', (_req, res) => {
  res.clearCookie('mt_jwt');
  res.json({ ok: true });
});

// ============================================================================
// RBAC-PROTECTED ADMIN ROUTES (`role === 'admin'`)
// ============================================================================
const CMS_MODELS: Record<string, any> = {
  services: ServiceModel,
  portfolio: PortfolioModel,
  teamMembers: TeamMemberModel,
  clients: ClientModel,
  faqs: FaqModel,
};

router.get('/admin/dashboard', requireAuth, requireRole('admin'), asyncHandler(async (_req, res) => {
  if (!isDbConnected()) {
    return res.json({ orders: [], emailLogs: [], notificationEmail: env.ADMIN_EMAIL });
  }
  const [orders, emailLogs, settings] = await Promise.all([
    OrderModel.find({ orderCode: { $exists: true, $nin: [null, ''] } }).sort({ createdAt: -1 }).lean(),
    EmailLogModel.find().sort({ createdAt: -1 }).lean(),
    SettingsModel.findOne({ key: 'main' }).lean(),
  ]);
  return res.json({
    orders: orders.map((o: any) => ({ ...o, id: o.orderCode || String(o._id) })),
    emailLogs: emailLogs.map((l: any) => ({ ...l, id: String(l._id) })),
    notificationEmail: (settings as any)?.notificationEmail || env.ADMIN_EMAIL,
  });
}));

router.patch('/admin/orders/:code', requireAuth, requireRole('admin'), asyncHandler(async (req, res) => {
  const status = cleanText(req.body?.status, 40, true);
  if (!['New', 'Contacted', 'In Progress', 'Completed', 'Archived'].includes(status)) {
    return res.status(400).json({ error: 'Invalid order status.' });
  }
  if (!isDbConnected()) return res.json({ ok: true });
  await OrderModel.findOneAndUpdate({ orderCode: req.params.code }, { status });
  return res.json({ ok: true });
}));

router.delete('/admin/orders/:code', requireAuth, requireRole('admin'), asyncHandler(async (req, res) => {
  if (!isDbConnected()) return res.json({ ok: true });
  await OrderModel.findOneAndDelete({ orderCode: req.params.code });
  return res.json({ ok: true });
}));

router.put('/admin/cms/:col/:slug', requireAuth, requireRole('admin'), asyncHandler(async (req, res) => {
  const col = String(req.params.col || '');
  const slug = String(req.params.slug || '');
  const Model = CMS_MODELS[col];
  if (!Model) return res.status(400).json({ error: 'Invalid collection.' });
  if (!isDbConnected()) return res.json({ ok: true });
  const payload = { ...(req.body || {}), slug };
  delete payload.id;
  delete payload._id;
  if (col === 'portfolio' && Array.isArray(payload.links)) {
    payload.links = payload.links.slice(0, 5);
  }
  if (col === 'portfolio' && Array.isArray(payload.gallery)) {
    payload.gallery = payload.gallery.slice(0, 20);
  }
  await Model.findOneAndUpdate({ slug }, payload, { upsert: true, new: true });
  return res.json({ ok: true });
}));

router.delete('/admin/cms/:col/:slug', requireAuth, requireRole('admin'), asyncHandler(async (req, res) => {
  const col = String(req.params.col || '');
  const slug = String(req.params.slug || '');
  const Model = CMS_MODELS[col];
  if (!Model) return res.status(400).json({ error: 'Invalid collection.' });
  if (!isDbConnected()) return res.json({ ok: true });
  await Model.findOneAndDelete({ slug });
  return res.json({ ok: true });
}));

router.put('/admin/settings', requireAuth, requireRole('admin'), asyncHandler(async (req, res) => {
  if (!isDbConnected()) return res.json({ ok: true });
  const b = req.body || {};
  await SettingsModel.findOneAndUpdate(
    { key: 'main' },
    {
      key: 'main',
      brandName: cleanText(b.brandName || 'Musafir Tech', 80, true),
      contactEmail: cleanText(b.contactEmail || env.ADMIN_EMAIL, 160, true),
      notificationEmail: cleanText(b.notificationEmail || env.ADMIN_EMAIL, 160, true),
      whatsappNumber: cleanText(b.whatsappNumber || '+880 1779-326282', 40, true),
      location: cleanText(b.location || '', 120, true),
      responseTime: cleanText(b.responseTime || '', 80, true),
    },
    { upsert: true }
  );
  return res.json({ ok: true });
}));

export default router;
