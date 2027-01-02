'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Check, ShoppingBag, MessageSquareCode, ArrowRight } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { getServicePriceRange } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge, Card } from '@/components/ui/primitives';
import { Reveal } from '@/components/Motion';

export default function ServicesPage() {
  const { services, addToCart } = useApp();
  const active = useMemo(() => services.filter((s: any) => s.isActive !== false), [services]);
  const categories = useMemo(() => ['All', ...Array.from(new Set(active.map((s: any) => s.category)))] as string[], [active]);
  const [selected, setSelected] = useState('All');

  const filtered = selected === 'All' ? active : active.filter((s: any) => s.category === selected);

  return (
    <main className="min-h-screen bg-white pb-24 pt-32">
      <div className="mx-auto max-w-[1260px] px-6">
        <Reveal className="mb-10 max-w-3xl">
          <Badge variant="accent" className="mb-4">Services &amp; Store</Badge>
          <h1 className="font-display text-4xl font-bold text-slate-900 sm:text-6xl">
            Ready-to-Use Websites &amp; <span className="text-brand-gradient">Full-Stack Packages.</span>
          </h1>
          <p className="mt-4 text-lg text-slate-600">
            Transparent estimated ranges in <strong>USD</strong> and <strong>BDT</strong>. Final scope is tailored via custom invoice.
          </p>
        </Reveal>

        {/* Animated layoutId Category Tabs */}
        <div className="mb-10 flex flex-wrap gap-2">
          {categories.map((cat) => {
            const isActive = selected === cat;
            return (
              <button
                key={cat}
                onClick={() => setSelected(cat)}
                className={`relative rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
                  isActive
                    ? 'border-transparent text-white shadow-md'
                    : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-[#04B28F]/50 hover:text-slate-900'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="service-filter-pill"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    className="bg-brand-gradient absolute inset-0 rounded-full"
                  />
                )}
                <span className="relative z-10">{cat}</span>
              </button>
            );
          })}
        </div>

        <div className="mb-20 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((svc: any, idx: number) => {
            const range = getServicePriceRange(svc);
            return (
            <Reveal key={svc.id} delay={(idx % 3) * 0.06}>
              <Card
                className={`relative flex h-full flex-col p-7 hover:-translate-y-1.5 ${
                  svc.popular
                    ? 'border-[#04B28F] bg-gradient-to-b from-[#04B28F]/[0.07] via-white to-white shadow-[0_18px_48px_rgba(4,178,143,0.12)]'
                    : 'shadow-[0_8px_28px_rgba(15,23,42,0.04)]'
                }`}
              >
                {(svc.badge || svc.popular) && (
                  <Badge
                    variant={svc.popular ? 'accent' : 'muted'}
                    className={`mb-3 w-fit text-[10px] ${
                      svc.popular ? 'bg-brand-gradient border-transparent text-white shadow-sm' : ''
                    }`}
                  >
                    {svc.badge || 'Most Popular'}
                  </Badge>
                )}
                <span className="mb-2 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#038568]">
                  {svc.category}
                </span>
                <h3 className="font-display text-2xl font-bold text-slate-900">{svc.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{svc.summary}</p>
                <div className="my-6 border-y border-slate-200 py-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                      {range.isCustom ? 'Pricing' : 'Starting at'}
                    </span>
                    <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 font-mono text-[10px] font-medium text-slate-600">
                      {svc.deliveryDays}
                    </span>
                  </div>
                  <div className="mt-1.5 font-display text-3xl font-bold tracking-tight text-slate-900">
                    {range.usdRange}
                  </div>
                  <div className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-[#04B28F]/25 bg-[#04B28F]/[0.07] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#038568]">
                    {range.isCustom ? (
                      <span>{range.bdtRange}</span>
                    ) : (
                      <>
                        <span className="rounded bg-white/80 px-1.5 py-0.5 text-[9px] font-bold tracking-wider text-[#038568]">
                          BDT
                        </span>
                        <span>≈ {range.bdtRange}</span>
                      </>
                    )}
                  </div>
                </div>
                <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  What&apos;s included
                </div>
                <ul className="mb-7 flex-1 space-y-2.5">
                  {(svc.features || []).map((f: string) => (
                    <li key={f} className="flex items-start gap-2.5 text-sm text-slate-700">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#11B76F]" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                {range.isCustom ? (
                  <Button asChild className="w-full">
                    <Link href="/contact">
                      Request Custom Quote <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                ) : (
                  <div className="flex gap-2.5">
                    <Button className="flex-1" onClick={() => addToCart(svc, true)}>
                      <ShoppingBag className="h-4 w-4" /> Add to Cart
                    </Button>
                    <Button asChild variant="secondary">
                      <Link href="/contact">Quote</Link>
                    </Button>
                  </div>
                )}
              </Card>
            </Reveal>
            );
          })}
        </div>

        <Reveal className="flex flex-wrap items-center justify-between gap-6 rounded-3xl border border-[#04B28F]/30 bg-gradient-to-br from-[#04B28F]/[0.07] via-white to-[#4CBB11]/[0.08] p-10 shadow-sm">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">Not Sure Which Package Fits?</h2>
            <p className="mt-2 text-sm text-slate-600">Ask Gemini-powered Musafir AI or request a tailored custom quote.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild>
              <Link href="/ai-assistant"><MessageSquareCode className="h-4 w-4" /> Ask Musafir AI</Link>
            </Button>
            <Button asChild variant="secondary">
              <Link href="/contact">Custom Quote <ArrowRight className="h-4 w-4" /></Link>
            </Button>
          </div>
        </Reveal>
      </div>
    </main>
  );
}
