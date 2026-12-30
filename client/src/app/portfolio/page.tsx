'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowUpRight, ArrowRight, Images } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Button } from '@/components/ui/button';
import { Badge, Card } from '@/components/ui/primitives';
import { Reveal } from '@/components/Motion';

export default function PortfolioPage() {
  const { portfolio, setActiveProject } = useApp();
  const categories = useMemo(() => ['All', ...Array.from(new Set(portfolio.map((p: any) => p.category)))] as string[], [portfolio]);
  const [selected, setSelected] = useState('All');

  const filtered = selected === 'All' ? portfolio : portfolio.filter((p: any) => p.category === selected);

  return (
    <main className="min-h-screen bg-white pb-24 pt-32">
      <div className="mx-auto max-w-[1260px] px-6">
        <Reveal className="mb-10 max-w-3xl">
          <Badge variant="accent" className="mb-4">Portfolio &amp; Gallery</Badge>
          <h1 className="font-display text-4xl font-bold text-slate-900 sm:text-6xl">
            Real Websites We&apos;ve <span className="text-brand-gradient">Built &amp; Shipped.</span>
          </h1>
          <p className="mt-4 text-lg text-slate-600">
            Click any project to inspect its multi-image gallery (with title &amp; description per screen), live website URL, and GitHub client/server repositories.
          </p>
        </Reveal>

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
                    layoutId="portfolio-filter-pill"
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
          {filtered.map((item: any, idx: number) => {
            const count = Array.isArray(item.gallery) ? item.gallery.length : 1;
            return (
              <Reveal key={item.id} delay={idx * 0.08}>
                <Card
                  onClick={() => setActiveProject(item)}
                  className="group flex h-full cursor-pointer flex-col overflow-hidden bg-white shadow-[0_10px_30px_rgba(15,23,42,0.05)] hover:-translate-y-1.5"
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-slate-100">
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                    />
                    <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-full border border-slate-200/80 bg-white/92 px-2.5 py-1 font-mono text-[11px] font-medium text-slate-900 shadow-sm backdrop-blur-md">
                      <Images className="h-3 w-3 text-[#04B28F]" /> {count} screens
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <div className="mb-2 flex items-center justify-between font-mono text-[11px] uppercase tracking-widest">
                      <span className="font-semibold text-[#038568]">{item.category}</span>
                      <span className="text-slate-500">{item.client} &bull; {item.year}</span>
                    </div>
                    <h3 className="font-display text-xl font-bold text-slate-900">{item.title}</h3>
                    <p className="mt-2 flex-1 text-sm text-slate-600">{item.summary}</p>
                    <div className="my-4 flex flex-wrap gap-1.5">
                      {(item.deliverables || []).map((d: string) => (
                        <span key={d} className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[10px] text-slate-600">{d}</span>
                      ))}
                    </div>
                    <div className="flex items-center justify-between border-t border-slate-200 pt-4 text-xs">
                      <span className="text-slate-500">{item.impact}</span>
                      <span className="inline-flex items-center gap-1 font-display font-semibold text-[#038568]">
                        Open Gallery <ArrowUpRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </div>
                </Card>
              </Reveal>
            );
          })}
        </div>

        <Reveal className="flex flex-wrap items-center justify-between gap-6 rounded-3xl border border-[#04B28F]/30 bg-gradient-to-br from-[#04B28F]/[0.07] via-white to-[#4CBB11]/[0.08] p-10 shadow-sm">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">Want Your Brand Featured Next?</h2>
            <p className="mt-2 text-sm text-slate-600">Let&apos;s design and launch your custom full-stack platform.</p>
          </div>
          <Button asChild size="lg">
            <Link href="/contact">Start Your Build <ArrowRight className="h-4 w-4" /></Link>
          </Button>
        </Reveal>
      </div>
    </main>
  );
}
