'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ChevronDown, MessageSquareCode, Mail, ArrowRight } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Reveal } from '@/components/Motion';
import { Button } from '@/components/ui/button';
import { Badge, Card, Input } from '@/components/ui/primitives';

export default function FaqPage() {
  const { faqs, setChatOpen } = useApp();
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [openId, setOpenId] = useState<string | null>(null);

  const categories = useMemo(() => {
    const set = new Set<string>(['All']);
    (faqs || []).forEach((f: any) => {
      if (f.category) set.add(f.category);
    });
    return Array.from(set);
  }, [faqs]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (faqs || []).filter((f: any) => {
      const catOk = activeCategory === 'All' || f.category === activeCategory;
      const qOk =
        !q ||
        String(f.question || '').toLowerCase().includes(q) ||
        String(f.answer || '').toLowerCase().includes(q) ||
        String(f.category || '').toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [faqs, query, activeCategory]);

  return (
    <div className="relative overflow-hidden bg-white pb-24 pt-28 sm:pt-36">
      <div className="pointer-events-none absolute -top-20 left-1/2 h-[420px] w-[760px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(4,178,143,0.14)_0%,rgba(76,187,17,0.06)_50%,transparent_75%)] blur-[100px]" />

      <div className="relative mx-auto max-w-[980px] px-6">
        <Reveal className="text-center">
          <Badge variant="accent" className="mx-auto">
            Knowledge Base &amp; Answers
          </Badge>
          <h1 className="mt-5 font-display text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
            Frequently Asked <span className="text-brand-gradient">Questions</span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
            Clear answers about USD &amp; BDT pricing, Cash on Delivery invoicing, hosting, CMS editing, and how we launch your website.
          </p>
        </Reveal>

        {/* Search & Filter */}
        <Reveal delay={0.08} className="mt-10 space-y-4">
          <div className="relative mx-auto max-w-xl">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search questions (e.g. BDT, invoice, hosting, admin)..."
              className="h-12 pl-11 shadow-sm"
            />
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2">
            {categories.map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`relative rounded-full border px-4 py-1.5 font-mono text-xs font-semibold transition-all ${
                    active
                      ? 'bg-brand-gradient border-transparent text-white shadow-[0_6px_20px_rgba(17,183,111,0.28)]'
                      : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-[#04B28F]/50 hover:text-slate-900'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </Reveal>

        {/* Accordion List */}
        <div className="mt-10 space-y-3">
          {filtered.length === 0 ? (
            <Card className="p-10 text-center">
              <p className="text-sm text-slate-600">No matching questions found. Try another keyword or ask Musafir AI directly.</p>
              <Button className="mt-5" onClick={() => setChatOpen(true)}>
                <MessageSquareCode className="h-4 w-4" /> Ask Musafir AI
              </Button>
            </Card>
          ) : (
            filtered.map((faq: any, idx: number) => {
              const isOpen = openId === faq.id;
              return (
                <Reveal key={faq.id} delay={Math.min(idx * 0.04, 0.24)}>
                  <div
                    className={`overflow-hidden rounded-2xl border transition-all duration-300 ${
                      isOpen
                        ? 'border-[#04B28F]/60 bg-white shadow-[0_16px_42px_rgba(4,178,143,0.1)]'
                        : 'border-slate-200 bg-white hover:border-[#04B28F]/40'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenId(isOpen ? null : faq.id)}
                      className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
                      aria-expanded={isOpen}
                    >
                      <div className="min-w-0">
                        <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#038568]">
                          {faq.category}
                        </span>
                        <h3 className="mt-1 font-display text-base font-bold text-slate-900 sm:text-lg">
                          {faq.question}
                        </h3>
                      </div>
                      <motion.span
                        animate={{ rotate: isOpen ? 180 : 0 }}
                        transition={{ duration: 0.22 }}
                        className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl border transition-colors ${
                          isOpen
                            ? 'bg-brand-gradient border-transparent text-white shadow-sm'
                            : 'border-slate-200 bg-slate-50 text-slate-500'
                        }`}
                      >
                        <ChevronDown className="h-4 w-4" />
                      </motion.span>
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
                        >
                          <div className="border-t border-slate-100 px-6 pb-6 pt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
                            {faq.answer}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </Reveal>
              );
            })
          )}
        </div>

        {/* Bottom Help Card */}
        <Reveal delay={0.12} className="mt-14">
          <Card className="flex flex-col items-start justify-between gap-6 border-[#04B28F]/30 bg-gradient-to-br from-[#04B28F]/[0.07] via-white to-[#4CBB11]/[0.09] p-8 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-display text-2xl font-bold text-slate-900">Still have a question?</h2>
              <p className="mt-2 max-w-lg text-sm text-slate-600">
                Chat with our 24/7 Gemini-ready AI advisor for instant estimates, or send a direct inquiry to our engineering team.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button variant="secondary" onClick={() => setChatOpen(true)}>
                <MessageSquareCode className="h-4 w-4 text-[#04B28F]" /> Ask AI
              </Button>
              <Button asChild>
                <Link href="/contact">
                  <Mail className="h-4 w-4" /> Contact Us <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </Card>
        </Reveal>
      </div>
    </div>
  );
}
