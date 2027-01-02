'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Mail,
  MessageCircle,
  MapPin,
  Clock,
  Copy,
  Check,
  Send,
  ArrowUpRight,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { formatBDT, copyToClipboard, buildWhatsAppUrl } from '@/lib/utils';
import { Reveal } from '@/components/Motion';
import { Button } from '@/components/ui/button';
import { Badge, Card, Input, Textarea, Select } from '@/components/ui/primitives';

export default function ContactPage() {
  const { services, settings, submitOrderOrInquiry, showToast } = useApp();

  const [customerName, setCustomerName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [company, setCompany] = useState('');
  const [serviceInterest, setServiceInterest] = useState('Business Website');
  const [message, setMessage] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedOrder, setSubmittedOrder] = useState<any>(null);
  const [copiedKey, setCopiedKey] = useState('');

  const handleCopy = async (key: string, value: string, label: string) => {
    const ok = await copyToClipboard(value);
    if (ok) {
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey((prev) => (prev === key ? '' : prev)), 2000);
      showToast(`${label} copied to clipboard`);
    } else {
      showToast(value);
    }
  };

  const fullSummaryText = [
    `Hello Musafir Tech!`,
    customerName ? `Name: ${customerName}` : null,
    email ? `Email: ${email}` : null,
    phone ? `Phone: ${phone}` : null,
    `Service Interest: ${serviceInterest}`,
    message ? `Project Details: ${message}` : `I'd like to discuss a website project.`,
  ]
    .filter(Boolean)
    .join('\n');

  const waHref = buildWhatsAppUrl(settings.whatsappNumber, fullSummaryText);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await submitOrderOrInquiry({
        type: 'inquiry',
        customerName,
        email,
        phone,
        whatsapp: whatsapp || phone,
        company,
        serviceInterest,
        message,
      });
      setSubmittedOrder(res.order);
      showToast('Inquiry sent — check confirmation!');
    } catch (err: any) {
      setError(err.message || 'Could not send inquiry. Please copy your message and email or WhatsApp us.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative overflow-hidden bg-white pb-24 pt-28 sm:pt-36">
      <div className="pointer-events-none absolute -top-24 right-0 h-[440px] w-[520px] rounded-full bg-[radial-gradient(circle,rgba(4,178,143,0.16)_0%,rgba(76,187,17,0.06)_50%,transparent_75%)] blur-[100px]" />

      <div className="relative mx-auto max-w-[1260px] px-6">
        <Reveal className="max-w-3xl">
          <Badge variant="accent">Start Your Build</Badge>
          <h1 className="mt-5 font-display text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
            Let&apos;s Ship Your <span className="text-brand-gradient">Next Website</span>
          </h1>
          <p className="mt-5 text-base leading-relaxed text-slate-600 sm:text-lg">
            Tell us about your project, budget in USD or BDT, and timeline. Every inquiry triggers an instant email alert to{' '}
            <span className="font-mono font-semibold text-slate-900">{settings.contactEmail}</span> and our team responds promptly.
          </p>
        </Reveal>

        <div className="mt-12 grid gap-8 lg:grid-cols-[1fr_1.3fr]">
          {/* Left Info Column */}
          <div className="space-y-5">
            <Reveal delay={0.05}>
              <Card className="p-6 shadow-[0_8px_28px_rgba(15,23,42,0.04)]">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3.5">
                    <div className="bg-brand-gradient grid h-11 w-11 shrink-0 place-items-center rounded-xl text-white shadow-sm">
                      <Mail className="h-5 w-5" />
                    </div>
                    <div>
                      <span className="font-mono text-[11px] uppercase tracking-widest text-slate-500">Email Address</span>
                      <p className="mt-1 break-all font-display text-base font-bold text-slate-900">{settings.contactEmail}</p>
                    </div>
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={() => handleCopy('email', settings.contactEmail, 'Email')}
                  >
                    {copiedKey === 'email' ? <Check className="h-3.5 w-3.5 text-[#04B28F]" /> : <Copy className="h-3.5 w-3.5" />}
                    {copiedKey === 'email' ? 'Copied' : 'Copy Email'}
                  </Button>
                  <Button asChild size="sm" variant="ghost">
                    <a href={`mailto:${settings.contactEmail}`}>
                      Open Mail App <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  </Button>
                </div>
              </Card>
            </Reveal>

            <Reveal delay={0.1}>
              <Card className="p-6 shadow-[0_8px_28px_rgba(15,23,42,0.04)]">
                <div className="flex items-start gap-3.5">
                  <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-emerald-500/35 bg-emerald-500/10 text-[#038568]">
                    <MessageCircle className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="font-mono text-[11px] uppercase tracking-widest text-slate-500">WhatsApp / Phone</span>
                    <p className="mt-1 font-display text-base font-bold text-slate-900">{settings.whatsappNumber}</p>
                    <p className="mt-0.5 text-xs text-slate-500">Local: 01779326282</p>
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={() => handleCopy('wa', settings.whatsappNumber, 'WhatsApp number')}
                  >
                    {copiedKey === 'wa' ? <Check className="h-3.5 w-3.5 text-[#04B28F]" /> : <Copy className="h-3.5 w-3.5" />}
                    {copiedKey === 'wa' ? 'Copied' : 'Copy Number'}
                  </Button>
                  <Button asChild size="sm">
                    <a href={waHref} target="_blank" rel="noopener noreferrer">
                      Open WhatsApp <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  </Button>
                </div>
                <p className="mt-3 text-[11px] text-slate-500">
                  If your browser blocks WhatsApp links, use <strong className="text-slate-700">Copy Number</strong> or{' '}
                  <strong className="text-slate-700">Copy Full Message</strong> below.
                </p>
              </Card>
            </Reveal>

            <Reveal delay={0.15}>
              <Card className="space-y-4 p-6 shadow-[0_8px_28px_rgba(15,23,42,0.04)]">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#04B28F]" />
                  <div>
                    <span className="block font-mono text-[11px] uppercase tracking-widest text-slate-500">Location</span>
                    <span className="text-sm text-slate-900">{settings.location}</span>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#11B76F]" />
                  <div>
                    <span className="block font-mono text-[11px] uppercase tracking-widest text-slate-500">Response SLA</span>
                    <span className="text-sm text-slate-900">{settings.responseTime}</span>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#2AB945]" />
                  <div>
                    <span className="block font-mono text-[11px] uppercase tracking-widest text-slate-500">Payment Terms</span>
                    <span className="text-sm text-slate-900">Invoice-based billing in USD or BDT</span>
                  </div>
                </div>
              </Card>
            </Reveal>
          </div>

          {/* Right Form Column */}
          <Reveal delay={0.12}>
            <Card className="p-6 shadow-[0_14px_40px_rgba(15,23,42,0.06)] sm:p-8">
              {submittedOrder ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="py-8 text-center"
                >
                  <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl border border-emerald-500/40 bg-emerald-500/12 text-[#04B28F]">
                    <CheckCircle2 className="h-8 w-8" />
                  </div>
                  <h2 className="mt-5 font-display text-2xl font-bold text-slate-900">Inquiry Received!</h2>
                  <p className="mt-2 font-mono text-sm font-semibold text-[#038568]">Ref: {submittedOrder.orderCode}</p>
                  <p className="mx-auto mt-3 max-w-md text-sm text-slate-600">
                    Thank you, <strong className="text-slate-900">{submittedOrder.customerName}</strong>. Your inquiry has been logged and an email notification has been dispatched to{' '}
                    <span className="font-medium text-slate-900">{settings.contactEmail}</span>.
                  </p>
                  <div className="mt-6 flex flex-wrap justify-center gap-3">
                    <Button
                      variant="secondary"
                      onClick={() => handleCopy('full', fullSummaryText, 'Full inquiry summary')}
                    >
                      <Copy className="h-4 w-4" /> Copy Summary
                    </Button>
                    <Button asChild>
                      <a href={waHref} target="_blank" rel="noopener noreferrer">
                        <MessageCircle className="h-4 w-4" /> Send on WhatsApp
                      </a>
                    </Button>
                    <Button
                      variant="ghost"
                      onClick={() => {
                        setSubmittedOrder(null);
                        setCustomerName('');
                        setEmail('');
                        setPhone('');
                        setWhatsapp('');
                        setCompany('');
                        setMessage('');
                      }}
                    >
                      Send Another Inquiry
                    </Button>
                  </div>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div>
                    <h2 className="font-display text-2xl font-bold text-slate-900">Send Project Inquiry</h2>
                    <p className="mt-1 text-sm text-slate-600">Fill out the brief below and get a detailed USD &amp; BDT proposal.</p>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block font-mono text-[11px] font-semibold uppercase tracking-widest text-slate-600">
                        Full Name *
                      </label>
                      <Input required value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="Your full name" />
                    </div>
                    <div>
                      <label className="mb-1.5 block font-mono text-[11px] font-semibold uppercase tracking-widest text-slate-600">
                        Email Address *
                      </label>
                      <Input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com" />
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block font-mono text-[11px] font-semibold uppercase tracking-widest text-slate-600">
                        Phone Number *
                      </label>
                      <Input required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+880 1XXX-XXXXXX" />
                    </div>
                    <div>
                      <label className="mb-1.5 block font-mono text-[11px] font-semibold uppercase tracking-widest text-slate-600">
                        WhatsApp Number
                      </label>
                      <Input value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} placeholder="Same as phone if blank" />
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block font-mono text-[11px] font-semibold uppercase tracking-widest text-slate-600">
                        Business / Company
                      </label>
                      <Input value={company} onChange={(e) => setCompany(e.target.value)} placeholder="Optional" />
                    </div>
                    <div>
                      <label className="mb-1.5 block font-mono text-[11px] font-semibold uppercase tracking-widest text-slate-600">
                        Service Package
                      </label>
                      <Select value={serviceInterest} onChange={(e) => setServiceInterest(e.target.value)}>
                        {(services || []).map((svc: any) => (
                          <option key={svc.id} value={svc.title}>
                            {svc.customQuote || (!svc.price && !svc.priceMax)
                              ? `${svc.title} — Custom Quotation`
                              : svc.priceMax && svc.priceMax > svc.price
                                ? `${svc.title} — $${svc.price}–$${svc.priceMax} (BDT ${formatBDT(svc.price)}–${formatBDT(svc.priceMax)})`
                                : `${svc.title} — Starting from $${svc.price} (BDT ${formatBDT(svc.price)})`}
                          </option>
                        ))}
                        <option value="Custom Project Scope">Custom Project Scope</option>
                      </Select>
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block font-mono text-[11px] font-semibold uppercase tracking-widest text-slate-600">
                      Project Goals &amp; Details
                    </label>
                    <Textarea
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Describe the pages, features, reference sites, or launch timeline you have in mind..."
                      rows={5}
                    />
                  </div>

                  {error && (
                    <div role="alert" className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-700">
                      {error}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <Button type="submit" size="lg" disabled={submitting} className="flex-1 sm:flex-none">
                      <Send className="h-4 w-4" /> {submitting ? 'Sending...' : 'Send Inquiry'}
                    </Button>
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => handleCopy('draft', fullSummaryText, 'Full message')}
                    >
                      {copiedKey === 'draft' ? <Check className="h-4 w-4 text-[#04B28F]" /> : <Copy className="h-4 w-4" />}
                      Copy Full Message
                    </Button>
                  </div>

                  <p className="text-xs text-slate-500">
                    Prefer to pick services first?{' '}
                    <Link href="/services" className="font-medium text-[#038568] hover:underline">
                      Browse packages &amp; add to cart &rarr;
                    </Link>
                  </p>
                </form>
              )}
            </Card>
          </Reveal>
        </div>
      </div>
    </div>
  );
}
