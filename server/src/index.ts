import express from 'express';
import cors from 'cors';
import { toNodeHandler } from 'better-auth/node';
import { env } from './config/env.js';
import { connectDatabase } from './config/db.js';
import { initBetterAuth } from './lib/auth.js';
import { uploadImageToCloudinary, isCloudinaryConfigured } from './lib/cloudinary.js';
import { requireAuth, requireRole } from './middleware/auth.js';
import { seedIfEmpty } from './seed.js';
import apiRouter from './routes/api.js';

async function bootstrap() {
  const app = express();
  app.set('trust proxy', 1);

  app.use(
    cors({
      origin: [env.CLIENT_URL, 'http://localhost:3000', 'http://127.0.0.1:3000'],
      credentials: true,
    })
  );

  // Connect MongoDB (Mongoose + Better Auth native driver)
  const { mongooseReady, db } = await connectDatabase();

  if (db) {
    const auth = initBetterAuth(db);
    // Mount Better Auth endpoints at /api/better-auth/* (must precede express.json())
    app.all('/api/better-auth/*', toNodeHandler(auth));
    if (mongooseReady) await seedIfEmpty();
  }

  // RBAC-protected image upload endpoint (larger JSON limit strictly scoped here)
  app.post(
    '/api/admin/upload',
    express.json({ limit: '15mb' }),
    requireAuth,
    requireRole('admin'),
    async (req, res) => {
      try {
        if (!isCloudinaryConfigured()) {
          return res.status(503).json({ error: 'Cloudinary is not configured on the server.' });
        }
        const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl : '';
        const folder = typeof req.body?.folder === 'string' ? req.body.folder : 'misc';
        const result = await uploadImageToCloudinary(dataUrl, folder);
        return res.status(201).json({ ok: true, ...result });
      } catch (err: any) {
        return res.status(400).json({ error: err?.message || 'Image upload failed.' });
      }
    }
  );

  app.use(express.json({ limit: '1mb' }));

  app.get('/', (_req, res) => {
    res.json({
      ok: true,
      service: 'musafir-tech-api',
      frontend: env.CLIENT_URL,
      endpoints: {
        health: '/api/health',
        catalog: '/api/catalog',
        chat: '/api/chat',
        orders: '/api/orders',
        auth: '/api/auth/login',
        betterAuth: '/api/better-auth',
        adminDashboard: '/api/admin/dashboard',
      },
    });
  });

  app.use('/api', apiRouter);

  // Global JSON error handler (prevents HTML error pages on invalid JSON or async errors)
  app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    const status = Number(err?.status || err?.statusCode || 500);
    const message =
      err?.type === 'entity.parse.failed'
        ? 'Invalid JSON request body.'
        : err?.message || 'Internal server error.';
    if (status >= 500) console.error('API Error:', err);
    return res.status(status).json({ error: message });
  });

  app.listen(env.PORT, '0.0.0.0', () => {
    console.log(`Musafir Tech API running on http://localhost:${env.PORT}`);
  });
}

bootstrap().catch((err) => {
  console.error('Server boot failed:', err);
  process.exit(1);
});
