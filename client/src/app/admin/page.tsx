'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Lock,
  Eye,
  EyeOff,
  LogOut,
  LayoutDashboard,
  ShoppingBag,
  Mail,
  Briefcase,
  FolderKanban,
  Users,
  Building2,
  HelpCircle,
  Settings,
  Plus,
  Pencil,
  Trash2,
  Save,
  X,
  ExternalLink,
  ArrowUp,
  ArrowDown,
  ShieldCheck,
  Images,
  Link2,
  Upload,
  Loader2,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { formatBDT, getServicePriceRange } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge, Card, Input, Textarea, Select } from '@/components/ui/primitives';

type TabKey =
  | 'overview'
  | 'orders'
  | 'emails'
  | 'services'
  | 'portfolio'
  | 'team'
  | 'clients'
  | 'faqs'
  | 'settings';

const LINK_TYPES = [
  { value: 'live', label: 'Live Site' },
  { value: 'github-client', label: 'GitHub Client' },
  { value: 'github-server', label: 'GitHub Server' },
  { value: 'github', label: 'GitHub Repo' },
  { value: 'demo', label: 'API / Demo' },
  { value: 'docs', label: 'Docs' },
  { value: 'other', label: 'Other Link' },
];

const ORDER_STATUSES = ['New', 'Contacted', 'In Progress', 'Completed', 'Archived'];

function slugify(val: string, prefix = 'item') {
  const s = String(val || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 48);
  return s || `${prefix}-${Date.now()}`;
}

export default function AdminPage() {
  const {
    user,
    isAdmin,
    authReady,
    authError,
    login,
    logout,
    orders,
    emailLogs,
    services,
    portfolio,
    teamMembers,
    clients,
    faqs,
    settings,
    notificationEmail,
    saveCmsDoc,
    deleteCmsDoc,
    updateOrderStatus,
    deleteOrder,
    saveSettings,
    uploadImage,
    showToast,
  } = useApp();

  const [uploadingKey, setUploadingKey] = useState<string | null>(null);

  const handleImageUpload = async (
    file: File | undefined,
    folder: 'portfolio' | 'team' | 'misc',
    key: string,
    onUrl: (url: string) => void
  ) => {
    if (!file) return;
    setUploadingKey(key);
    try {
      const url = await uploadImage(file, folder);
      onUrl(url);
      showToast('Image uploaded to Cloudinary');
    } catch (err: any) {
      showToast(err?.message || 'Image upload failed');
    } finally {
      setUploadingKey(null);
    }
  };

  // Login form state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loggingIn, setLoggingIn] = useState(false);

  // Dashboard navigation
  const [tab, setTab] = useState<TabKey>('overview');

  // CMS modal state
  const [editorCol, setEditorCol] = useState<string | null>(null);
  const [editorSlug, setEditorSlug] = useState<string>('');
  const [draft, setDraft] = useState<any>(null);

  // Settings draft
  const [settingsDraft, setSettingsDraft] = useState<any>({
    brandName: settings.brandName || 'Musafir Tech',
    contactEmail: settings.contactEmail || 'musaafir.tech@gmail.com',
    notificationEmail: notificationEmail || settings.contactEmail || 'musaafir.tech@gmail.com',
    whatsappNumber: settings.whatsappNumber || '+880 1779-326282',
    location: settings.location || '',
    responseTime: settings.responseTime || '',
  });

  const openSettingsTab = () => {
    setSettingsDraft({
      brandName: settings.brandName || 'Musafir Tech',
      contactEmail: settings.contactEmail || 'musaafir.tech@gmail.com',
      notificationEmail: notificationEmail || settings.contactEmail || 'musaafir.tech@gmail.com',
      whatsappNumber: settings.whatsappNumber || '+880 1779-326282',
      location: settings.location || '',
      responseTime: settings.responseTime || '',
    });
    setTab('settings');
  };

  const pipelineTotal = useMemo(
    () => (orders || []).reduce((sum: number, o: any) => sum + (Number(o.total) || 0), 0),
    [orders]
  );

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoggingIn(true);
    await login(loginEmail.trim(), loginPassword);
    setLoggingIn(false);
  };

  const openNew = (col: string) => {
    setEditorCol(col);
    setEditorSlug('');
    if (col === 'services') {
      setDraft({
        title: '',
        category: 'Full-Stack',
        price: 500,
        priceMax: 750,
        deliveryDays: '10 Days',
        summary: '',
        description: '',
        features: ['Responsive custom UI', 'Email notifications'],
        popular: false,
        order: services.length + 1,
        isActive: true,
      });
    } else if (col === 'portfolio') {
      setDraft({
        title: '',
        client: '',
        category: 'Full-Stack Web',
        year: '2026',
        imageUrl: '',
        liveUrl: '',
        summary: '',
        challenge: '',
        solution: '',
        impact: '',
        deliverables: ['Full-Stack Build'],
        links: [{ label: 'Live Website', url: '', type: 'live' }],
        gallery: [{ url: '', title: '', description: '' }],
        order: portfolio.length + 1,
      });
    } else if (col === 'teamMembers') {
      setDraft({
        name: '',
        role: '',
        bio: '',
        imageUrl: '',
        portfolioUrl: '',
        githubUrl: '',
        linkedinUrl: '',
        skills: ['Next.js'],
        order: teamMembers.length + 1,
      });
    } else if (col === 'clients') {
      setDraft({
        name: '',
        industry: '',
        websiteUrl: '',
        testimonial: '',
        contactName: '',
        order: clients.length + 1,
      });
    } else if (col === 'faqs') {
      setDraft({
        category: 'General',
        question: '',
        answer: '',
        order: faqs.length + 1,
      });
    }
  };

  const openEdit = (col: string, item: any) => {
    setEditorCol(col);
    setEditorSlug(item.slug || item.id);
    if (col === 'portfolio') {
      const normalizedGallery = Array.isArray(item.gallery)
        ? item.gallery.map((g: any) =>
            typeof g === 'string'
              ? { url: g, title: '', description: '' }
              : { url: g.url || '', title: g.title || '', description: g.description || '' }
          )
        : [];
      const normalizedLinks = Array.isArray(item.links)
        ? item.links.map((l: any) => ({ label: l.label || '', url: l.url || '', type: l.type || 'live' }))
        : item.liveUrl
          ? [{ label: 'Live Website', url: item.liveUrl, type: 'live' }]
          : [];
      setDraft({
        ...item,
        deliverables: Array.isArray(item.deliverables) ? item.deliverables : [],
        links: normalizedLinks.length > 0 ? normalizedLinks : [{ label: 'Live Website', url: '', type: 'live' }],
        gallery: normalizedGallery.length > 0 ? normalizedGallery : [{ url: item.imageUrl || '', title: '', description: '' }],
      });
    } else {
      setDraft({ ...item });
    }
  };

  const closeEditor = () => {
    setEditorCol(null);
    setEditorSlug('');
    setDraft(null);
  };

  const saveEditor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editorCol || !draft) return;

    const payload: any = { ...draft };
    if (editorCol === 'services') {
      payload.price = Number(payload.price) || 0;
      payload.priceMax = Number(payload.priceMax) || 0;
      payload.features = (Array.isArray(payload.features) ? payload.features : String(payload.features || '').split('\n'))
        .map((s: string) => s.trim())
        .filter(Boolean);
    }
    if (editorCol === 'portfolio') {
      payload.links = (payload.links || []).filter((l: any) => l.url?.trim()).slice(0, 5);
      payload.gallery = (payload.gallery || []).filter((g: any) => g.url?.trim()).slice(0, 20);
      if (!payload.imageUrl && payload.gallery[0]?.url) payload.imageUrl = payload.gallery[0].url;
      if (!payload.liveUrl && payload.links[0]?.url) payload.liveUrl = payload.links[0].url;
      payload.deliverables = (Array.isArray(payload.deliverables)
        ? payload.deliverables
        : String(payload.deliverables || '').split(',')
      )
        .map((s: string) => s.trim())
        .filter(Boolean);
    }
    if (editorCol === 'teamMembers') {
      payload.skills = (Array.isArray(payload.skills) ? payload.skills : String(payload.skills || '').split(','))
        .map((s: string) => s.trim())
        .filter(Boolean);
    }

    const finalSlug =
      editorSlug ||
      slugify(payload.title || payload.name || payload.question, editorCol.slice(0, 4));
    await saveCmsDoc(editorCol, finalSlug, payload);
    closeEditor();
  };

  // Loading state
  if (!authReady) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center pt-24">
        <div className="font-mono text-xs uppercase tracking-widest text-[#94A3B8]">Checking session...</div>
      </div>
    );
  }

  // Email + Password Admin Login Screen (NO Google Sign-In)
  if (!user || !isAdmin) {
    return (
      <div className="relative flex min-h-[88vh] items-center justify-center overflow-hidden px-6 pb-20 pt-28">
        <div className="pointer-events-none absolute left-1/2 top-1/3 h-[380px] w-[540px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(4,178,143,0.18)_0%,rgba(76,187,17,0.1)_50%,transparent_75%)] blur-[120px]" />

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="relative w-full max-w-[440px]"
        >
          <Card className="border-[#2C3C55] p-8 shadow-[0_32px_90px_rgba(0,0,0,0.65)]">
            <div className="text-center">
              <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl border border-[#11B76F]/45 bg-[#060B14] p-2 shadow-[0_0_25px_rgba(17,183,111,0.3)]">
                <img src="/images/logo-musafir.svg" alt="Musafir Tech" className="h-full w-full object-contain" />
              </div>
              <Badge variant="accent" className="mt-5">
                <Lock className="h-3 w-3" /> Restricted Admin Portal
              </Badge>
              <h1 className="mt-3 font-display text-2xl font-bold text-white">Sign In to Manage</h1>
              <p className="mt-1.5 text-sm text-[#94A3B8]">
                Email &amp; password authentication backed by JWT &amp; RBAC.
              </p>
            </div>

            <form onSubmit={handleLogin} className="mt-7 space-y-4">
              <div>
                <label className="mb-1.5 block font-mono text-[11px] font-semibold uppercase tracking-widest text-[#94A3B8]">
                  Admin Email
                </label>
                <Input
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="musaafir.tech@gmail.com"
                  autoComplete="username"
                />
              </div>

              <div>
                <label className="mb-1.5 block font-mono text-[11px] font-semibold uppercase tracking-widest text-[#94A3B8]">
                  Password
                </label>
                <div className="relative">
                  <Input
                    type={showPass ? 'text' : 'password'}
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Enter admin password"
                    autoComplete="current-password"
                    className="pr-11"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((p) => !p)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-white"
                    aria-label={showPass ? 'Hide password' : 'Show password'}
                  >
                    {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {authError && (
                <div role="alert" className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-2.5 text-xs text-red-200">
                  {authError}
                </div>
              )}

              {user && !isAdmin && (
                <div role="alert" className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-200">
                  Signed in as {user.email}, but your role ({user.role}) does not have admin access.
                </div>
              )}

              <Button type="submit" size="lg" className="w-full" disabled={loggingIn}>
                <ShieldCheck className="h-4 w-4" />
                {loggingIn ? 'Verifying...' : 'Sign In to Dashboard'}
              </Button>
            </form>

            <div className="mt-6 border-t border-[#1E293B] pt-4 text-center">
              <Link href="/" className="font-mono text-xs text-[#94A3B8] hover:text-[#2EDB8A]">
                &larr; Return to public website
              </Link>
            </div>
          </Card>
        </motion.div>
      </div>
    );
  }

  const navItems: { key: TabKey; label: string; icon: any; count?: number }[] = [
    { key: 'overview', label: 'Overview', icon: LayoutDashboard },
    { key: 'orders', label: 'Orders & Leads', icon: ShoppingBag, count: orders.length },
    { key: 'emails', label: 'Email Alerts', icon: Mail, count: emailLogs.length },
    { key: 'services', label: 'Services', icon: Briefcase, count: services.length },
    { key: 'portfolio', label: 'Portfolio', icon: FolderKanban, count: portfolio.length },
    { key: 'team', label: 'Team', icon: Users, count: teamMembers.length },
    { key: 'clients', label: 'Clients', icon: Building2, count: clients.length },
    { key: 'faqs', label: 'FAQs', icon: HelpCircle, count: faqs.length },
    { key: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen pb-24 pt-24 sm:pt-28">
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6">
        {/* Top Bar */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[#1E293B] pb-6">
          <div>
            <Badge variant="success">
              <ShieldCheck className="h-3 w-3" /> RBAC Admin Active
            </Badge>
            <h1 className="mt-2 font-display text-3xl font-bold text-white">Musafir Tech CMS</h1>
            <p className="mt-1 font-mono text-xs text-[#94A3B8]">Signed in as {user.email} ({user.role})</p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Button asChild variant="secondary" size="sm">
              <Link href="/">View Live Site <ExternalLink className="h-3.5 w-3.5" /></Link>
            </Button>
            <Button variant="ghost" size="sm" onClick={logout}>
              <LogOut className="h-4 w-4" /> Sign Out
            </Button>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
          {/* Sidebar Nav */}
          <aside className="flex flex-row gap-1.5 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = tab === item.key;
              return (
                <button
                  key={item.key}
                  onClick={() => (item.key === 'settings' ? openSettingsTab() : setTab(item.key))}
                  className={`flex shrink-0 items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left text-sm font-medium transition-all ${
                    active
                      ? 'border-[#11B76F]/60 bg-[#11B76F]/15 text-white'
                      : 'border-transparent bg-transparent text-[#94A3B8] hover:border-[#1E293B] hover:bg-[#0D1524] hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className={`h-4 w-4 ${active ? 'text-[#2EDB8A]' : ''}`} />
                    {item.label}
                  </span>
                  {typeof item.count === 'number' && (
                    <span className="rounded-md bg-[#060B14] px-1.5 py-0.5 font-mono text-[10px] text-[#94A3B8]">
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </aside>

          {/* Main Workspace */}
          <main className="min-w-0 space-y-6">
            {/* OVERVIEW */}
            {tab === 'overview' && (
              <div className="space-y-6">
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  <Card className="p-5">
                    <span className="font-mono text-[11px] uppercase tracking-widest text-[#64748B]">Orders &amp; Inquiries</span>
                    <p className="mt-2 font-display text-3xl font-bold text-white">{orders.length}</p>
                    <p className="mt-1 text-xs text-[#94A3B8]">Captured via cart &amp; contact</p>
                  </Card>
                  <Card className="p-5">
                    <span className="font-mono text-[11px] uppercase tracking-widest text-[#64748B]">Order Pipeline</span>
                    <p className="text-brand-gradient mt-2 font-display text-3xl font-bold">${pipelineTotal.toLocaleString()}</p>
                    <p className="mt-1 font-mono text-xs text-[#94A3B8]">{formatBDT(pipelineTotal)} BDT</p>
                  </Card>
                  <Card className="p-5">
                    <span className="font-mono text-[11px] uppercase tracking-widest text-[#64748B]">Portfolio Projects</span>
                    <p className="mt-2 font-display text-3xl font-bold text-white">{portfolio.length}</p>
                    <p className="mt-1 text-xs text-[#94A3B8]">With multi-screen galleries &amp; links</p>
                  </Card>
                  <Card className="p-5">
                    <span className="font-mono text-[11px] uppercase tracking-widest text-[#64748B]">Service Packages</span>
                    <p className="mt-2 font-display text-3xl font-bold text-white">{services.length}</p>
                    <p className="mt-1 text-xs text-[#94A3B8]">Dual USD / BDT pricing active</p>
                  </Card>
                </div>

                <Card className="p-6">
                  <h2 className="font-display text-xl font-bold text-white">Quick CMS Actions</h2>
                  <p className="mt-1 text-sm text-[#94A3B8]">Jump directly into adding a new project, editing pricing, or reviewing customer leads.</p>
                  <div className="mt-5 flex flex-wrap gap-3">
                    <Button onClick={() => { setTab('portfolio'); openNew('portfolio'); }}>
                      <Plus className="h-4 w-4" /> Add Portfolio Project
                    </Button>
                    <Button variant="secondary" onClick={() => { setTab('services'); openNew('services'); }}>
                      <Plus className="h-4 w-4" /> Add Service Package
                    </Button>
                    <Button variant="secondary" onClick={() => setTab('orders')}>
                      <ShoppingBag className="h-4 w-4" /> View Orders ({orders.length})
                    </Button>
                    <Button variant="ghost" onClick={openSettingsTab}>
                      <Settings className="h-4 w-4" /> Notification Settings
                    </Button>
                  </div>
                </Card>
              </div>
            )}

            {/* ORDERS */}
            {tab === 'orders' && (
              <div className="space-y-4">
                <h2 className="font-display text-2xl font-bold text-white">Orders &amp; Customer Leads</h2>
                {orders.length === 0 ? (
                  <Card className="p-10 text-center text-sm text-[#94A3B8]">
                    No orders or inquiries loaded yet. New submissions appear here automatically when MongoDB is connected.
                  </Card>
                ) : (
                  orders.map((o: any, idx: number) => (
                    <Card key={o.id || o._id || idx} className="p-5">
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs font-bold text-[#2EDB8A]">{o.orderCode || o.id}</span>
                            <Badge variant="muted">{o.type}</Badge>
                            {o.total > 0 && (
                              <span className="font-mono text-xs text-emerald-300">
                                ${o.total} ({formatBDT(o.total)})
                              </span>
                            )}
                          </div>
                          <h3 className="font-display text-lg font-bold text-white">{o.customerName}</h3>
                          <p className="text-xs text-[#94A3B8]">
                            {o.email} &bull; Phone: {o.phone} &bull; WhatsApp: {o.whatsapp || o.phone}
                          </p>
                          <p className="text-sm text-slate-200">{o.serviceInterest}</p>
                          {o.message && <p className="text-xs text-[#94A3B8]">{o.message}</p>}
                        </div>
                        <div className="flex items-center gap-2">
                          <Select
                            value={o.status || 'New'}
                            onChange={(e) => updateOrderStatus(o.id, e.target.value)}
                            className="h-9 w-36 text-xs"
                          >
                            {ORDER_STATUSES.map((s) => (
                              <option key={s} value={s}>{s}</option>
                            ))}
                          </Select>
                          <Button size="icon" variant="ghost" onClick={() => deleteOrder(o.id)} aria-label="Delete order">
                            <Trash2 className="h-4 w-4 text-red-400" />
                          </Button>
                        </div>
                      </div>
                    </Card>
                  ))
                )}
              </div>
            )}

            {/* EMAIL ALERTS */}
            {tab === 'emails' && (
              <div className="space-y-4">
                <h2 className="font-display text-2xl font-bold text-white">Email Notification Log</h2>
                <p className="text-sm text-[#94A3B8]">Alerts routed to <span className="font-mono text-white">{notificationEmail}</span>.</p>
                {emailLogs.length === 0 ? (
                  <Card className="p-10 text-center text-sm text-[#94A3B8]">No email logs recorded yet.</Card>
                ) : (
                  emailLogs.map((l: any, idx: number) => (
                    <Card key={l.id || l._id || idx} className="space-y-2 p-5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <strong className="font-display text-sm text-white">{l.subject}</strong>
                        <Badge variant="success">{l.status || 'logged'} ({l.deliveryMode})</Badge>
                      </div>
                      <p className="font-mono text-xs text-[#64748B]">To: {l.to} &bull; Ref: {l.orderCode}</p>
                      <pre className="whitespace-pre-wrap rounded-xl border border-[#1E293B] bg-[#060B14] p-3 font-mono text-xs text-[#94A3B8]">
                        {l.preview}
                      </pre>
                    </Card>
                  ))
                )}
              </div>
            )}

            {/* SERVICES CMS */}
            {tab === 'services' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <h2 className="font-display text-2xl font-bold text-white">Services &amp; Pricing</h2>
                  <Button size="sm" onClick={() => openNew('services')}>
                    <Plus className="h-4 w-4" /> Add Service
                  </Button>
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  {services.map((s: any) => (
                    <Card key={s.id} className="flex flex-col justify-between p-5">
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <Badge variant={s.popular ? 'accent' : 'default'}>{s.category}</Badge>
                          <span className="font-mono text-xs text-[#64748B]">{s.deliveryDays}</span>
                        </div>
                        <h3 className="mt-3 font-display text-lg font-bold text-white">{s.title}</h3>
                        <p className="mt-1 font-mono text-sm font-semibold text-[#2EDB8A]">
                          {getServicePriceRange(s).usdRange}{' '}
                          <span className="text-xs text-[#94A3B8]">BDT {getServicePriceRange(s).bdtRange}</span>
                        </p>
                        <p className="mt-2 line-clamp-2 text-xs text-[#94A3B8]">{s.summary}</p>
                      </div>
                      <div className="mt-4 flex gap-2 border-t border-[#1E293B] pt-3">
                        <Button size="sm" variant="secondary" onClick={() => openEdit('services', s)}>
                          <Pencil className="h-3.5 w-3.5" /> Edit
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => deleteCmsDoc('services', s.id)}>
                          <Trash2 className="h-3.5 w-3.5 text-red-400" /> Delete
                        </Button>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {/* PORTFOLIO CMS */}
            {tab === 'portfolio' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="font-display text-2xl font-bold text-white">Portfolio Projects</h2>
                    <p className="text-xs text-[#94A3B8]">Each project supports 1–5 custom links and multi-image captioned galleries.</p>
                  </div>
                  <Button size="sm" onClick={() => openNew('portfolio')}>
                    <Plus className="h-4 w-4" /> Add Project
                  </Button>
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  {portfolio.map((p: any) => (
                    <Card key={p.id} className="overflow-hidden">
                      <div className="relative aspect-[16/9] bg-[#060B14]">
                        {p.imageUrl && (
                          <img src={p.imageUrl} alt={p.title} className="h-full w-full object-cover object-top" />
                        )}
                        <div className="absolute bottom-2 left-2 flex gap-1.5">
                          <Badge variant="muted" className="bg-[#060B14]/85 text-[10px]">
                            <Images className="h-3 w-3" /> {p.gallery?.length || 1} Screens
                          </Badge>
                          <Badge variant="muted" className="bg-[#060B14]/85 text-[10px]">
                            <Link2 className="h-3 w-3" /> {p.links?.length || (p.liveUrl ? 1 : 0)} Links
                          </Badge>
                        </div>
                      </div>
                      <div className="p-5">
                        <div className="flex items-center justify-between">
                          <Badge variant="accent">{p.category}</Badge>
                          <span className="font-mono text-xs text-[#64748B]">{p.year}</span>
                        </div>
                        <h3 className="mt-2.5 font-display text-lg font-bold text-white">{p.title}</h3>
                        <p className="mt-1 line-clamp-2 text-xs text-[#94A3B8]">{p.summary}</p>
                        <div className="mt-4 flex gap-2 border-t border-[#1E293B] pt-3">
                          <Button size="sm" variant="secondary" onClick={() => openEdit('portfolio', p)}>
                            <Pencil className="h-3.5 w-3.5" /> Edit Gallery &amp; Links
                          </Button>
                          <Button size="sm" variant="ghost" onClick={() => deleteCmsDoc('portfolio', p.id)}>
                            <Trash2 className="h-3.5 w-3.5 text-red-400" /> Delete
                          </Button>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {/* TEAM CMS */}
            {tab === 'team' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-2xl font-bold text-white">Team Members</h2>
                  <Button size="sm" onClick={() => openNew('teamMembers')}>
                    <Plus className="h-4 w-4" /> Add Member
                  </Button>
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  {teamMembers.map((m: any) => (
                    <Card key={m.id} className="flex items-start gap-4 p-5">
                      <img src={m.imageUrl || '/images/logo-musafir.svg'} alt={m.name} className="h-16 w-16 shrink-0 rounded-2xl object-cover" />
                      <div className="min-w-0 flex-1">
                        <h3 className="font-display text-base font-bold text-white">{m.name}</h3>
                        <p className="text-xs text-[#2EDB8A]">{m.role}</p>
                        <p className="mt-1 line-clamp-2 text-xs text-[#94A3B8]">{m.bio}</p>
                        <div className="mt-3 flex gap-2">
                          <Button size="sm" variant="secondary" onClick={() => openEdit('teamMembers', m)}>Edit</Button>
                          <Button size="sm" variant="ghost" onClick={() => deleteCmsDoc('teamMembers', m.id)}>Delete</Button>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {/* CLIENTS CMS */}
            {tab === 'clients' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-2xl font-bold text-white">Companies Worked With</h2>
                  <Button size="sm" onClick={() => openNew('clients')}>
                    <Plus className="h-4 w-4" /> Add Client
                  </Button>
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  {clients.map((c: any) => (
                    <Card key={c.id} className="p-5">
                      <Badge variant="default">{c.industry}</Badge>
                      <h3 className="mt-2 font-display text-lg font-bold text-white">{c.name}</h3>
                      <p className="mt-1 text-xs text-[#94A3B8]">&ldquo;{c.testimonial}&rdquo;</p>
                      <div className="mt-4 flex gap-2">
                        <Button size="sm" variant="secondary" onClick={() => openEdit('clients', c)}>Edit</Button>
                        <Button size="sm" variant="ghost" onClick={() => deleteCmsDoc('clients', c.id)}>Delete</Button>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {/* FAQS CMS */}
            {tab === 'faqs' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-2xl font-bold text-white">FAQs</h2>
                  <Button size="sm" onClick={() => openNew('faqs')}>
                    <Plus className="h-4 w-4" /> Add FAQ
                  </Button>
                </div>
                <div className="space-y-3">
                  {faqs.map((f: any) => (
                    <Card key={f.id} className="flex flex-wrap items-start justify-between gap-4 p-5">
                      <div className="max-w-2xl">
                        <span className="font-mono text-[10px] uppercase tracking-widest text-[#2EDB8A]">{f.category}</span>
                        <h3 className="mt-1 font-display text-base font-bold text-white">{f.question}</h3>
                        <p className="mt-1 text-xs text-[#94A3B8]">{f.answer}</p>
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" variant="secondary" onClick={() => openEdit('faqs', f)}>Edit</Button>
                        <Button size="sm" variant="ghost" onClick={() => deleteCmsDoc('faqs', f.id)}>Delete</Button>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {/* SETTINGS */}
            {tab === 'settings' && (
              <Card className="max-w-2xl p-6 sm:p-8">
                <h2 className="font-display text-2xl font-bold text-white">Site &amp; Notification Settings</h2>
                <p className="mt-1 text-sm text-[#94A3B8]">Configure public contact channels and the private email that receives every order alert.</p>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const { notificationEmail: notif, ...pub } = settingsDraft;
                    await saveSettings(pub, notif);
                  }}
                  className="mt-6 space-y-4"
                >
                  <div>
                    <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-widest text-[#94A3B8]">Brand Name</label>
                    <Input value={settingsDraft.brandName} onChange={(e) => setSettingsDraft({ ...settingsDraft, brandName: e.target.value })} />
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-widest text-[#94A3B8]">Public Contact Email</label>
                      <Input type="email" value={settingsDraft.contactEmail} onChange={(e) => setSettingsDraft({ ...settingsDraft, contactEmail: e.target.value })} />
                    </div>
                    <div>
                      <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-widest text-[#2EDB8A]">Order Alert Recipient Email</label>
                      <Input type="email" value={settingsDraft.notificationEmail} onChange={(e) => setSettingsDraft({ ...settingsDraft, notificationEmail: e.target.value })} />
                    </div>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-widest text-[#94A3B8]">WhatsApp Number</label>
                      <Input value={settingsDraft.whatsappNumber} onChange={(e) => setSettingsDraft({ ...settingsDraft, whatsappNumber: e.target.value })} />
                    </div>
                    <div>
                      <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-widest text-[#94A3B8]">Response SLA</label>
                      <Input value={settingsDraft.responseTime} onChange={(e) => setSettingsDraft({ ...settingsDraft, responseTime: e.target.value })} />
                    </div>
                  </div>
                  <div>
                    <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-widest text-[#94A3B8]">Location</label>
                    <Input value={settingsDraft.location} onChange={(e) => setSettingsDraft({ ...settingsDraft, location: e.target.value })} />
                  </div>
                  <Button type="submit" size="lg">
                    <Save className="h-4 w-4" /> Save Settings
                  </Button>
                </form>
              </Card>
            )}
          </main>
        </div>
      </div>

      {/* CMS EDITOR MODAL */}
      <AnimatePresence>
        {editorCol && draft && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeEditor}
            className="fixed inset-0 z-[220] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          >
            <motion.form
              initial={{ opacity: 0, scale: 0.95, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              onClick={(e) => e.stopPropagation()}
              onSubmit={saveEditor}
              className="max-h-[90vh] w-full max-w-[780px] space-y-5 overflow-y-auto rounded-3xl border border-[#2C3C55] bg-[#0D1524] p-6 shadow-2xl sm:p-8"
            >
              <div className="flex items-center justify-between border-b border-[#1E293B] pb-4">
                <h2 className="font-display text-xl font-bold text-white">
                  {editorSlug ? 'Edit' : 'Add'}{' '}
                  {editorCol === 'teamMembers' ? 'Team Member' : editorCol.replace(/s$/, '')}
                </h2>
                <button type="button" onClick={closeEditor} className="grid h-9 w-9 place-items-center rounded-xl border border-[#1E293B] text-[#94A3B8] hover:text-white">
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* SERVICE FIELDS */}
              {editorCol === 'services' && (
                <div className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block font-mono text-[11px] uppercase text-[#94A3B8]">Title *</label>
                      <Input required value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
                    </div>
                    <div>
                      <label className="mb-1 block font-mono text-[11px] uppercase text-[#94A3B8]">Category</label>
                      <Input value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value })} />
                    </div>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-3">
                    <div>
                      <label className="mb-1 block font-mono text-[11px] uppercase text-[#94A3B8]">
                        Min Price USD (BDT {formatBDT(draft.price)})
                      </label>
                      <Input type="number" required value={draft.price} onChange={(e) => setDraft({ ...draft, price: Number(e.target.value) })} />
                    </div>
                    <div>
                      <label className="mb-1 block font-mono text-[11px] uppercase text-[#94A3B8]">
                        Max Price USD (BDT {formatBDT(draft.priceMax || getServicePriceRange(draft).max)})
                      </label>
                      <Input type="number" value={draft.priceMax ?? ''} placeholder={String(getServicePriceRange(draft).max)} onChange={(e) => setDraft({ ...draft, priceMax: Number(e.target.value) || 0 })} />
                    </div>
                    <div>
                      <label className="mb-1 block font-mono text-[11px] uppercase text-[#94A3B8]">Delivery Days</label>
                      <Input value={draft.deliveryDays} onChange={(e) => setDraft({ ...draft, deliveryDays: e.target.value })} />
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block font-mono text-[11px] uppercase text-[#94A3B8]">Short Summary</label>
                    <Textarea rows={2} value={draft.summary} onChange={(e) => setDraft({ ...draft, summary: e.target.value })} />
                  </div>
                  <div>
                    <label className="mb-1 block font-mono text-[11px] uppercase text-[#94A3B8]">Full Description</label>
                    <Textarea rows={3} value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} />
                  </div>
                  <div>
                    <label className="mb-1 block font-mono text-[11px] uppercase text-[#94A3B8]">Features (one per line)</label>
                    <Textarea
                      rows={4}
                      value={Array.isArray(draft.features) ? draft.features.join('\n') : draft.features}
                      onChange={(e) => setDraft({ ...draft, features: e.target.value })}
                    />
                  </div>
                  <div className="flex flex-wrap gap-5">
                    <label className="flex items-center gap-2 text-sm text-white">
                      <input type="checkbox" checked={Boolean(draft.popular)} onChange={(e) => setDraft({ ...draft, popular: e.target.checked })} />
                      Mark as Popular / Recommended
                    </label>
                    <label className="flex items-center gap-2 text-sm text-white">
                      <input type="checkbox" checked={Boolean(draft.customQuote)} onChange={(e) => setDraft({ ...draft, customQuote: e.target.checked })} />
                      Custom Quotation (hide fixed price)
                    </label>
                  </div>
                </div>
              )}

              {/* PORTFOLIO FIELDS (WITH 1-5 LINKS + MULTI-IMAGE GALLERY EDITOR) */}
              {editorCol === 'portfolio' && (
                <div className="space-y-5">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block font-mono text-[11px] uppercase text-[#94A3B8]">Project Title *</label>
                      <Input required value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
                    </div>
                    <div>
                      <label className="mb-1 block font-mono text-[11px] uppercase text-[#94A3B8]">Client Name</label>
                      <Input value={draft.client} onChange={(e) => setDraft({ ...draft, client: e.target.value })} />
                    </div>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-3">
                    <div>
                      <label className="mb-1 block font-mono text-[11px] uppercase text-[#94A3B8]">Category</label>
                      <Input value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value })} />
                    </div>
                    <div>
                      <label className="mb-1 block font-mono text-[11px] uppercase text-[#94A3B8]">Year</label>
                      <Input value={draft.year} onChange={(e) => setDraft({ ...draft, year: e.target.value })} />
                    </div>
                    <div>
                      <label className="mb-1 block font-mono text-[11px] uppercase text-[#94A3B8]">Impact</label>
                      <Input value={draft.impact} onChange={(e) => setDraft({ ...draft, impact: e.target.value })} />
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block font-mono text-[11px] uppercase text-[#94A3B8]">Cover Image URL</label>
                    <div className="flex items-center gap-2">
                      {draft.imageUrl && (
                        <img
                          src={draft.imageUrl}
                          alt="Cover preview"
                          className="h-11 w-16 shrink-0 rounded-lg border border-[#1E293B] bg-[#060B14] object-cover object-top"
                        />
                      )}
                      <Input
                        value={draft.imageUrl}
                        onChange={(e) => setDraft({ ...draft, imageUrl: e.target.value })}
                        placeholder="/images/project-... or upload"
                      />
                      <label className="shrink-0">
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          disabled={uploadingKey === 'cover'}
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            e.target.value = '';
                            handleImageUpload(f, 'portfolio', 'cover', (url) =>
                              setDraft((prev: any) => ({ ...prev, imageUrl: url }))
                            );
                          }}
                        />
                        <Button
                          type="button"
                          variant="secondary"
                          disabled={uploadingKey === 'cover'}
                          onClick={(e) => {
                            const input = e.currentTarget.parentElement?.querySelector('input[type="file"]') as HTMLInputElement | null;
                            input?.click();
                          }}
                        >
                          {uploadingKey === 'cover' ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Upload className="h-4 w-4" />
                          )}
                          Upload
                        </Button>
                      </label>
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block font-mono text-[11px] uppercase text-[#94A3B8]">Summary</label>
                    <Textarea rows={2} value={draft.summary} onChange={(e) => setDraft({ ...draft, summary: e.target.value })} />
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block font-mono text-[11px] uppercase text-[#94A3B8]">Challenge</label>
                      <Textarea rows={2} value={draft.challenge} onChange={(e) => setDraft({ ...draft, challenge: e.target.value })} />
                    </div>
                    <div>
                      <label className="mb-1 block font-mono text-[11px] uppercase text-[#94A3B8]">Solution</label>
                      <Textarea rows={2} value={draft.solution} onChange={(e) => setDraft({ ...draft, solution: e.target.value })} />
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block font-mono text-[11px] uppercase text-[#94A3B8]">Deliverables (comma separated)</label>
                    <Input
                      value={Array.isArray(draft.deliverables) ? draft.deliverables.join(', ') : draft.deliverables}
                      onChange={(e) => setDraft({ ...draft, deliverables: e.target.value })}
                    />
                  </div>

                  {/* 1-5 Project Links Editor */}
                  <div className="rounded-2xl border border-[#1E293B] bg-[#060B14] p-4">
                    <div className="mb-3 flex items-center justify-between">
                      <div>
                        <strong className="flex items-center gap-2 font-display text-sm text-white">
                          <Link2 className="h-4 w-4 text-[#11B76F]" /> Project Links ({draft.links.length}/5)
                        </strong>
                        <span className="text-[11px] text-[#64748B]">Add 1 to 5 links (Live site, GitHub Client/Server, API, Docs).</span>
                      </div>
                      <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        disabled={draft.links.length >= 5}
                        onClick={() =>
                          setDraft({
                            ...draft,
                            links: [...draft.links, { label: 'GitHub Client', url: '', type: 'github-client' }],
                          })
                        }
                      >
                        <Plus className="h-3.5 w-3.5" /> Add Link
                      </Button>
                    </div>
                    <div className="space-y-2.5">
                      {draft.links.map((lnk: any, i: number) => (
                        <div key={i} className="grid gap-2 sm:grid-cols-[140px_140px_1fr_auto]">
                          <Select
                            value={lnk.type || 'live'}
                            onChange={(e) => {
                              const next = [...draft.links];
                              next[i] = { ...next[i], type: e.target.value };
                              setDraft({ ...draft, links: next });
                            }}
                            className="h-10 text-xs"
                          >
                            {LINK_TYPES.map((t) => (
                              <option key={t.value} value={t.value}>{t.label}</option>
                            ))}
                          </Select>
                          <Input
                            value={lnk.label}
                            placeholder="Button Label"
                            onChange={(e) => {
                              const next = [...draft.links];
                              next[i] = { ...next[i], label: e.target.value };
                              setDraft({ ...draft, links: next });
                            }}
                            className="h-10 text-xs"
                          />
                          <Input
                            value={lnk.url}
                            placeholder="https://..."
                            onChange={(e) => {
                              const next = [...draft.links];
                              next[i] = { ...next[i], url: e.target.value };
                              setDraft({ ...draft, links: next });
                            }}
                            className="h-10 text-xs"
                          />
                          <Button
                            type="button"
                            size="icon"
                            variant="ghost"
                            disabled={draft.links.length <= 1}
                            onClick={() => {
                              if (draft.links.length <= 1) return showToast('Keep at least 1 link');
                              setDraft({ ...draft, links: draft.links.filter((_: any, idx: number) => idx !== i) });
                            }}
                          >
                            <Trash2 className="h-4 w-4 text-red-400" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Multi-Image Gallery Editor */}
                  <div className="rounded-2xl border border-[#1E293B] bg-[#060B14] p-4">
                    <div className="mb-3 flex items-center justify-between">
                      <div>
                        <strong className="flex items-center gap-2 font-display text-sm text-white">
                          <Images className="h-4 w-4 text-[#11B76F]" /> Gallery Screenshots ({draft.gallery.length})
                        </strong>
                        <span className="text-[11px] text-[#64748B]">Add Image URL, Title, and Description for each modal slide.</span>
                      </div>
                      <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            gallery: [...draft.gallery, { url: '', title: '', description: '' }],
                          })
                        }
                      >
                        <Plus className="h-3.5 w-3.5" /> Add Image
                      </Button>
                    </div>
                    <div className="space-y-3">
                      {draft.gallery.map((g: any, i: number) => (
                        <div key={i} className="grid gap-3 rounded-xl border border-[#1E293B] bg-[#0D1524] p-3 sm:grid-cols-[96px_1fr_auto]">
                          <div className="aspect-[16/10] overflow-hidden rounded-lg border border-[#1E293B] bg-[#060B14]">
                            {g.url ? (
                              <img src={g.url} alt={g.title || `Slide ${i + 1}`} className="h-full w-full object-cover object-top" />
                            ) : (
                              <div className="grid h-full w-full place-items-center text-[10px] text-[#64748B]">Preview</div>
                            )}
                          </div>
                          <div className="space-y-2">
                            <div className="flex items-center gap-2">
                              <Input
                                value={g.url}
                                placeholder="Image URL (e.g. /images/screen.png or upload)"
                                onChange={(e) => {
                                  const next = [...draft.gallery];
                                  next[i] = { ...next[i], url: e.target.value };
                                  setDraft({ ...draft, gallery: next });
                                }}
                                className="h-9 text-xs"
                              />
                              <label className="shrink-0">
                                <input
                                  type="file"
                                  accept="image/*"
                                  className="hidden"
                                  disabled={uploadingKey === `gallery-${i}`}
                                  onChange={(e) => {
                                    const f = e.target.files?.[0];
                                    e.target.value = '';
                                    handleImageUpload(f, 'portfolio', `gallery-${i}`, (url) => {
                                      setDraft((prev: any) => {
                                        const next = [...prev.gallery];
                                        next[i] = { ...next[i], url };
                                        return { ...prev, gallery: next };
                                      });
                                    });
                                  }}
                                />
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="secondary"
                                  disabled={uploadingKey === `gallery-${i}`}
                                  onClick={(e) => {
                                    const input = e.currentTarget.parentElement?.querySelector('input[type="file"]') as HTMLInputElement | null;
                                    input?.click();
                                  }}
                                >
                                  {uploadingKey === `gallery-${i}` ? (
                                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                  ) : (
                                    <Upload className="h-3.5 w-3.5" />
                                  )}
                                  Upload
                                </Button>
                              </label>
                            </div>
                            <Input
                              value={g.title}
                              placeholder="Image Title (e.g. Operator Analytics Dashboard)"
                              onChange={(e) => {
                                const next = [...draft.gallery];
                                next[i] = { ...next[i], title: e.target.value };
                                setDraft({ ...draft, gallery: next });
                              }}
                              className="h-9 text-xs"
                            />
                            <Textarea
                              rows={2}
                              value={g.description}
                              placeholder="Short description shown under this screenshot..."
                              onChange={(e) => {
                                const next = [...draft.gallery];
                                next[i] = { ...next[i], description: e.target.value };
                                setDraft({ ...draft, gallery: next });
                              }}
                              className="min-h-[60px] text-xs"
                            />
                          </div>
                          <div className="flex flex-row gap-1 sm:flex-col">
                            <Button
                              type="button"
                              size="icon"
                              variant="ghost"
                              disabled={i === 0}
                              onClick={() => {
                                const next = [...draft.gallery];
                                [next[i - 1], next[i]] = [next[i], next[i - 1]];
                                setDraft({ ...draft, gallery: next });
                              }}
                              aria-label="Move up"
                            >
                              <ArrowUp className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              type="button"
                              size="icon"
                              variant="ghost"
                              disabled={i === draft.gallery.length - 1}
                              onClick={() => {
                                const next = [...draft.gallery];
                                [next[i], next[i + 1]] = [next[i + 1], next[i]];
                                setDraft({ ...draft, gallery: next });
                              }}
                              aria-label="Move down"
                            >
                              <ArrowDown className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              type="button"
                              size="icon"
                              variant="ghost"
                              onClick={() => setDraft({ ...draft, gallery: draft.gallery.filter((_: any, idx: number) => idx !== i) })}
                              aria-label="Remove image"
                            >
                              <Trash2 className="h-3.5 w-3.5 text-red-400" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* TEAM MEMBER FIELDS */}
              {editorCol === 'teamMembers' && (
                <div className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block font-mono text-[11px] uppercase text-[#94A3B8]">Name *</label>
                      <Input required value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
                    </div>
                    <div>
                      <label className="mb-1 block font-mono text-[11px] uppercase text-[#94A3B8]">Role *</label>
                      <Input required value={draft.role} onChange={(e) => setDraft({ ...draft, role: e.target.value })} />
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block font-mono text-[11px] uppercase text-[#94A3B8]">Bio</label>
                    <Textarea rows={3} value={draft.bio} onChange={(e) => setDraft({ ...draft, bio: e.target.value })} />
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block font-mono text-[11px] uppercase text-[#94A3B8]">Image URL</label>
                      <div className="flex items-center gap-2">
                        {draft.imageUrl && (
                          <img
                            src={draft.imageUrl}
                            alt="Member preview"
                            className="h-11 w-11 shrink-0 rounded-lg border border-[#1E293B] bg-[#060B14] object-cover object-top"
                          />
                        )}
                        <Input value={draft.imageUrl} onChange={(e) => setDraft({ ...draft, imageUrl: e.target.value })} placeholder="/images/team-... or upload" />
                        <label className="shrink-0">
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            disabled={uploadingKey === 'team'}
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              e.target.value = '';
                              handleImageUpload(f, 'team', 'team', (url) =>
                                setDraft((prev: any) => ({ ...prev, imageUrl: url }))
                              );
                            }}
                          />
                          <Button
                            type="button"
                            variant="secondary"
                            disabled={uploadingKey === 'team'}
                            onClick={(e) => {
                              const input = e.currentTarget.parentElement?.querySelector('input[type="file"]') as HTMLInputElement | null;
                              input?.click();
                            }}
                          >
                            {uploadingKey === 'team' ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Upload className="h-4 w-4" />
                            )}
                            Upload
                          </Button>
                        </label>
                      </div>
                    </div>
                    <div>
                      <label className="mb-1 block font-mono text-[11px] uppercase text-[#94A3B8]">Skills (comma separated)</label>
                      <Input
                        value={Array.isArray(draft.skills) ? draft.skills.join(', ') : draft.skills}
                        onChange={(e) => setDraft({ ...draft, skills: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-3">
                    <Input placeholder="Portfolio URL" value={draft.portfolioUrl} onChange={(e) => setDraft({ ...draft, portfolioUrl: e.target.value })} />
                    <Input placeholder="GitHub URL" value={draft.githubUrl} onChange={(e) => setDraft({ ...draft, githubUrl: e.target.value })} />
                    <Input placeholder="LinkedIn URL" value={draft.linkedinUrl} onChange={(e) => setDraft({ ...draft, linkedinUrl: e.target.value })} />
                  </div>
                </div>
              )}

              {/* CLIENT FIELDS */}
              {editorCol === 'clients' && (
                <div className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Input required placeholder="Company Name" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
                    <Input placeholder="Industry" value={draft.industry} onChange={(e) => setDraft({ ...draft, industry: e.target.value })} />
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Input placeholder="Website URL" value={draft.websiteUrl} onChange={(e) => setDraft({ ...draft, websiteUrl: e.target.value })} />
                    <Input placeholder="Contact Name" value={draft.contactName} onChange={(e) => setDraft({ ...draft, contactName: e.target.value })} />
                  </div>
                  <Textarea rows={3} placeholder="Testimonial quote" value={draft.testimonial} onChange={(e) => setDraft({ ...draft, testimonial: e.target.value })} />
                </div>
              )}

              {/* FAQ FIELDS */}
              {editorCol === 'faqs' && (
                <div className="space-y-4">
                  <Input placeholder="Category (e.g. Payments & Pricing)" value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value })} />
                  <Input required placeholder="Question" value={draft.question} onChange={(e) => setDraft({ ...draft, question: e.target.value })} />
                  <Textarea required rows={4} placeholder="Answer" value={draft.answer} onChange={(e) => setDraft({ ...draft, answer: e.target.value })} />
                </div>
              )}

              <div className="flex justify-end gap-3 border-t border-[#1E293B] pt-4">
                <Button type="button" variant="ghost" onClick={closeEditor}>Cancel</Button>
                <Button type="submit">
                  <Save className="h-4 w-4" /> Save Changes
                </Button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
