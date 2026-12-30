'use client';

import React from 'react';
import Link from 'next/link';
import { Sparkles, Mail, MessageCircle, ArrowRight, ShieldCheck, Zap, Layers } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { buildWhatsAppUrl } from '@/lib/utils';
import { Reveal } from '@/components/Motion';
import { ChatConversation } from '@/components/ChatWidget';
import { Badge, Card } from '@/components/ui/primitives';
import { Button } from '@/components/ui/button';

export default function AiAssistantPage() {
  const { settings } = useApp();
  const waHref = buildWhatsAppUrl(settings.whatsappNumber);

  return (
    <div className="relative overflow-hidden bg-white pb-24 pt-28 sm:pt-36">
      <div className="pointer-events-none absolute -top-20 left-1/3 h-[420px] w-[520px] rounded-full bg-[radial-gradient(circle,rgba(4,178,143,0.16)_0%,rgba(76,187,17,0.06)_50%,transparent_75%)] blur-[100px]" />

      <div className="relative mx-auto max-w-[1260px] px-6">
        <Reveal className="max-w-3xl">
          <Badge variant="accent">
            <Sparkles className="h-3 w-3" /> Gemini-Powered Advisor
          </Badge>
          <h1 className="mt-5 font-display text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
            Ask <span className="text-brand-gradient">Musafir AI</span> Anything
          </h1>
          <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
            Instant guidance on full-stack pricing in USD &amp; BDT, delivery timelines, Cash on Delivery ordering, and our GreenLoop, StudioSpace, and SalonBook builds.
          </p>
        </Reveal>

        <div className="mt-10 grid gap-8 lg:grid-cols-[1.55fr_1fr]">
          <Reveal delay={0.08}>
            <ChatConversation fullPage />
          </Reveal>

          <div className="space-y-5">
            <Reveal delay={0.12}>
              <Card className="p-6 shadow-[0_8px_28px_rgba(15,23,42,0.04)]">
                <h2 className="font-display text-lg font-bold text-slate-900">What You Can Ask</h2>
                <ul className="mt-4 space-y-3 text-sm text-slate-600">
                  <li className="flex items-start gap-2.5">
                    <Zap className="mt-0.5 h-4 w-4 shrink-0 text-[#04B28F]" />
                    <span>Package comparisons around a $1,000 (৳120,000) budget</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Layers className="mt-0.5 h-4 w-4 shrink-0 text-[#11B76F]" />
                    <span>Tech stack details (Next.js, Express, MongoDB, Better Auth, JWT, RBAC)</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#2AB945]" />
                    <span>How Cash on Delivery / invoice ordering &amp; email alerts work</span>
                  </li>
                </ul>
              </Card>
            </Reveal>

            <Reveal delay={0.16}>
              <Card className="border-[#04B28F]/30 bg-gradient-to-br from-[#04B28F]/[0.07] via-white to-[#4CBB11]/[0.1] p-6">
                <h2 className="font-display text-lg font-bold text-slate-900">Prefer a Human Engineer?</h2>
                <p className="mt-2 text-sm text-slate-600">
                  Talk directly with our founding team for custom scopes, timelines, and BDT/USD invoices.
                </p>
                <div className="mt-5 flex flex-col gap-2.5">
                  <Button asChild>
                    <Link href="/contact">
                      <Mail className="h-4 w-4" /> Send Project Brief <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                  <Button asChild variant="secondary">
                    <a href={waHref} target="_blank" rel="noopener noreferrer">
                      <MessageCircle className="h-4 w-4 text-[#04B28F]" /> WhatsApp {settings.whatsappNumber}
                    </a>
                  </Button>
                </div>
              </Card>
            </Reveal>
          </div>
        </div>
      </div>
    </div>
  );
}
