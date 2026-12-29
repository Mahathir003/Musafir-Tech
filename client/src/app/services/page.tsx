'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Check, ShoppingBag, MessageSquareCode, ArrowRight } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { formatBDT } from '@/lib/utils';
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
    <main className="min-h-screen pb-24 pt-32">
      <div className="mx-auto max-w-[1260px] px-6">
        <Reveal className="mb-10 max-w-3xl">
          <Badge variant="accent" className="mb-4">Services &amp; Store</Badge>
          <h1 className="font-display text-4xl font-bold text-white sm:text-6xl">
            Ready-to-Use Websites &amp; Full-Stack Packages.
          </h1>
          <p className="mt-4 text-lg text-[#94A3B8]">
            Transparent pricing in <strong>USD &amp; BDT</strong> (1 USD &asymp; ৳120). Order via Cash on Delivery / Invoice only.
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
                  isActive ? 'border-[#FF5500] text-white' : 'border-[#1E293B] bg-[#0D1524] text-[#94A3B8] hover:text-white'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="service-filter-pill"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    className="absolute inset-0 -z-10 rounded-full bg-[#FF5500]"
                  />
                )}
                {cat}
              </button>
            );
          })}
        </div>

        <div className="mb-20 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((svc: any, idx: number) => (
            <Reveal key={svc.id} delay={(idx % 3) * 0.06}>
              <Card
                className={`relative flex h-full flex-col p-7 hover:-translate-y-1.5 ${
                  svc.popular ? 'border-[#FF5500] bg-gradient-to-b from-[#FF5500]/10 via-[#0D1524] to-[#0D1524]' : ''
                }`}
              >
                {svc.popular && (
                  <Badge variant="accent" className="absolute right-5 top-5 bg-[#FF5500] text-white border-[#FF5500]">
                    Best Value
                  </Badge>
                )}
                <span className="mb-3 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#FF5500]">
                  {svc.category}
                </span>
                <h3 className="font-display text-xl font-bold text-white">{svc.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#94A3B8]">{svc.description || svc.summary}</p>
                <div className="my-6 flex items-baseline justify-between border-y border-[#1E293B] py-4">
                  <div>
                    <div className="font-display text-4xl font-bold text-white">${svc.price}</div>
                    <div className="mt-1 font-mono text-xs font-semibold text-[#FF7733]">&asymp; {formatBDT(svc.price)} BDT</div>
                  </div>
                  <span className="font-mono text-xs text-[#94A3B8]">Est. {svc.deliveryDays}</span>
                </div>
                <ul className="mb-7 flex-1 space-y-2.5">
                  {(svc.features || []).map((f: string) => (
                    <li key={f} className="flex items-start gap-2.5 text-sm text-slate-200">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#FF5500]" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                <div className="flex gap-2.5">
                  <Button className="flex-1" onClick={() => addToCart(svc, true)}>
                    <ShoppingBag className="h-4 w-4" /> Add to Cart
                  </Button>
                  <Button asChild variant="secondary">
                    <Link href="/contact">Quote</Link>
                  </Button>
                </div>
              </Card>
            </Reveal>
          ))}
        </div>

        <Reveal className="flex flex-wrap items-center justify-between gap-6 rounded-3xl border border-[#2C3C55] bg-[#0D1524] p-10">
          <div>
            <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">Not Sure Which Package Fits?</h2>
            <p className="mt-2 text-sm text-[#94A3B8]">Ask Gemini-powered Musafir AI or request a tailored custom quote.</p>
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
