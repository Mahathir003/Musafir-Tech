'use client';

import React, { useRef } from 'react';
import Link from 'next/link';
import { motion, useScroll, useTransform } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  ArrowDown,
  Check,
  ShoppingBag,
  ExternalLink,
  MessageSquareCode,
  Sparkles,
  Images,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { getServicePriceRange } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge, Card } from '@/components/ui/primitives';
import { Reveal, CountUp, MarqueeStrip } from '@/components/Motion';

const MARQUEE = [
  'Next.js App Router',
  'Express.js & TypeScript',
  'MongoDB & Mongoose',
  'Better Auth & JWT RBAC',
  'ShadCN UI & Tailwind v4',
  'Framer Motion Choreography',
  'Gemini AI Chatbots',
  'USD & BDT Invoice Checkout',
];

export default function HomePage() {
  const { services, portfolio, teamMembers, clients, addToCart, setActiveProject } = useApp();
  const heroRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const stageY = useTransform(scrollYProgress, [0, 1], [0, -52]);
  const auraScale = useTransform(scrollYProgress, [0, 1], [1, 1.18]);

  const featuredServices = services.filter((s: any) => s.isActive !== false).slice(0, 3);
  const heroProjects = portfolio.slice(0, 3);

  return (
    <main className="bg-white text-slate-900">
      {/* EDITORIAL STUDIO HERO WITH SCROLL-LINKED PARALLAX SHOWCASE */}
      <section ref={heroRef} className="relative overflow-hidden bg-white pb-14 pt-32 lg:pt-36">
        <motion.div
          style={{ scale: auraScale }}
          className="pointer-events-none absolute -right-24 -top-28 h-[620px] w-[620px] rounded-full bg-[radial-gradient(circle,rgba(4,178,143,0.18)_0%,rgba(76,187,17,0.08)_40%,rgba(255,255,255,0)_72%)] blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -left-40 bottom-0 h-[480px] w-[480px] rounded-full bg-[radial-gradient(circle,rgba(76,187,17,0.13)_0%,rgba(4,178,143,0.04)_45%,rgba(255,255,255,0)_75%)] blur-3xl"
          aria-hidden="true"
        />

        <div className="relative z-10 mx-auto max-w-[1260px] px-6">
          <div className="grid items-center gap-12 lg:grid-cols-[1.03fr_0.97fr] lg:gap-14">
            {/* Left Copy */}
            <div>
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55 }}
                className="mb-6 inline-flex w-fit items-center gap-2 whitespace-nowrap rounded-full border border-[#04B28F]/35 bg-[#04B28F]/[0.07] px-4 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#038568] backdrop-blur-md"
              >
                <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#04B28F]" />
                <span>Musafir Tech &bull; Full-Stack Studio</span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                className="font-display text-4xl font-bold leading-[1.02] tracking-[-0.04em] text-slate-900 sm:text-6xl xl:text-[4.65rem]"
              >
                Digital Products Engineered to{' '}
                <span className="text-brand-gradient">Impress &amp; Sell.</span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
                className="mt-6 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg"
              >
                Bespoke full-stack websites built from pixel-sharp interfaces to scalable Express &amp; MongoDB backends — complete with Better Auth RBAC admin, Gemini AI chat, and transparent USD &amp; BDT invoicing.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
                className="mt-9 flex flex-wrap gap-3.5"
              >
                <Button asChild size="lg">
                  <Link href="/services">
                    Explore Packages <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild variant="secondary" size="lg">
                  <Link href="/contact">Start a Project</Link>
                </Button>
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.45 }}
                className="mt-8 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-slate-500"
              >
                <ArrowDown className="h-3.5 w-3.5 animate-bounce text-[#04B28F]" />
                <span>Scroll to explore</span>
              </motion.div>
            </div>

            {/* Right Interactive Showcase Deck */}
            <motion.div
              style={{ y: stageY }}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.85, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="relative mx-auto h-[320px] w-full max-w-[580px] sm:h-[430px]"
            >
              {heroProjects[1] && (
                <button
                  onClick={() => setActiveProject(heroProjects[1])}
                  className="group absolute left-0 top-0 z-[1] flex w-[68%] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_24px_54px_rgba(15,23,42,0.12)] transition-all duration-500 -rotate-5 hover:z-20 hover:rotate-0 hover:scale-[1.04] hover:border-[#04B28F]"
                >
                  <div className="flex h-6 items-center gap-1.5 border-b border-slate-200 bg-slate-50 px-3">
                    <span className="h-1.5 w-1.5 rounded-full bg-slate-300" />
                    <span className="h-1.5 w-1.5 rounded-full bg-slate-300" />
                    <span className="ml-1.5 truncate font-mono text-[10px] text-slate-500">{heroProjects[1].client}</span>
                  </div>
                  <img src={heroProjects[1].imageUrl} alt={heroProjects[1].title} className="aspect-[16/10] w-full object-cover object-top" />
                </button>
              )}

              {heroProjects[2] && (
                <button
                  onClick={() => setActiveProject(heroProjects[2])}
                  className="group absolute bottom-0 right-0 z-[2] flex w-[66%] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_24px_54px_rgba(15,23,42,0.12)] transition-all duration-500 rotate-4 hover:z-20 hover:rotate-0 hover:scale-[1.04] hover:border-[#04B28F]"
                >
                  <div className="flex h-6 items-center gap-1.5 border-b border-slate-200 bg-slate-50 px-3">
                    <span className="h-1.5 w-1.5 rounded-full bg-slate-300" />
                    <span className="h-1.5 w-1.5 rounded-full bg-slate-300" />
                    <span className="ml-1.5 truncate font-mono text-[10px] text-slate-500">{heroProjects[2].client}</span>
                  </div>
                  <img src={heroProjects[2].imageUrl} alt={heroProjects[2].title} className="aspect-[16/10] w-full object-cover object-top" />
                </button>
              )}

              {heroProjects[0] && (
                <motion.button
                  animate={{ y: [0, -8, 0] }}
                  transition={{ repeat: Infinity, duration: 6, ease: 'easeInOut' }}
                  whileHover={{ scale: 1.03 }}
                  onClick={() => setActiveProject(heroProjects[0])}
                  className="absolute left-1/2 top-1/2 z-[5] flex w-[82%] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-2xl border border-[#04B28F]/50 bg-white shadow-[0_32px_70px_rgba(15,23,42,0.18),0_0_0_1px_rgba(4,178,143,0.16)] transition-colors hover:border-[#2AB945]"
                >
                  <div className="flex h-6 items-center gap-1.5 border-b border-slate-200 bg-slate-50 px-3">
                    <span className="bg-brand-gradient h-2 w-2 rounded-full" />
                    <span className="h-1.5 w-1.5 rounded-full bg-slate-300" />
                    <span className="ml-1.5 truncate font-mono text-[10px] font-medium text-slate-600">{heroProjects[0].title}</span>
                  </div>
                  <img src={heroProjects[0].imageUrl} alt={heroProjects[0].title} className="aspect-[16/10] w-full object-cover object-top" />
                  <div className="absolute inset-x-2.5 bottom-2.5 flex items-center justify-between rounded-xl border border-slate-200/80 bg-white/92 px-3.5 py-2 text-xs shadow-md backdrop-blur-md">
                    <strong className="font-display text-slate-900">{heroProjects[0].client}</strong>
                    <span className="inline-flex items-center gap-1 font-semibold text-[#038568]">
                      View Gallery <ArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </motion.button>
              )}

              <motion.div
                animate={{ y: [0, -5, 0] }}
                transition={{ repeat: Infinity, duration: 4.5, ease: 'easeInOut' }}
                className="pointer-events-none absolute -top-3 right-2 z-10 grid h-16 w-16 place-items-center rounded-2xl border border-[#04B28F]/40 bg-white/95 p-2.5 shadow-[0_18px_40px_rgba(4,178,143,0.22)]"
              >
                <img src="/images/logo-musafir.svg" alt="" className="h-full w-full object-contain" />
              </motion.div>
            </motion.div>
          </div>

          {/* Floating Metrics Dock */}
          <Reveal delay={0.18} className="mt-14">
            <div className="grid grid-cols-1 gap-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_20px_50px_rgba(15,23,42,0.06)] sm:grid-cols-3 sm:p-8">
              <div className="sm:border-r sm:border-slate-200 sm:pr-6">
                <div className="font-display text-3xl font-bold text-slate-900"><CountUp end={portfolio.length} /></div>
                <div className="mt-1 text-xs text-slate-500 sm:text-sm">Shipped Live Builds</div>
              </div>
              <div className="sm:border-r sm:border-slate-200 sm:pr-6">
                <div className="font-display text-3xl font-bold text-slate-900"><CountUp end={7} suffix="–14d" /></div>
                <div className="mt-1 text-xs text-slate-500 sm:text-sm">Launch Turnaround</div>
              </div>
              <div>
                <div className="font-display text-3xl font-bold text-slate-900"><CountUp end={24} suffix="/7" /></div>
                <div className="mt-1 text-xs text-slate-500 sm:text-sm">Gemini AI &amp; WhatsApp</div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <MarqueeStrip items={MARQUEE} />

      {/* TRUSTED PROJECTS */}
      <section className="border-b border-slate-200 bg-slate-50/70 py-11">
        <div className="mx-auto max-w-[1260px] px-6 text-center">
          <p className="mb-6 font-mono text-[11px] uppercase tracking-[0.2em] text-slate-500">
            Real platforms launched by Musafir Tech
          </p>
          <div className="mx-auto grid max-w-2xl grid-cols-3 gap-6">
            {clients.map((c: any) => (
              <div key={c.id} className="font-display text-lg font-bold tracking-tight text-slate-500 transition hover:text-[#038568]">
                {c.name}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED SERVICES */}
      <section className="bg-white py-24">
        <div className="mx-auto max-w-[1260px] px-6">
          <Reveal className="mb-12 flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-xl">
              <span className="mb-3 block font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[#038568]">
                Services &amp; Packages
              </span>
              <h2 className="font-display text-3xl font-bold text-slate-900 sm:text-5xl">
                Pick Your Launch Package. Start Selling Faster.
              </h2>
              <p className="mt-3 text-slate-600">
                Transparent fixed pricing in <strong>USD &amp; BDT</strong>. Add straight to your cart or request a custom invoice.
              </p>
            </div>
            <Button asChild variant="secondary">
              <Link href="/services">
                View All Services <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </Reveal>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featuredServices.map((svc: any, idx: number) => {
              const range = getServicePriceRange(svc);
              return (
              <Reveal key={svc.id} delay={idx * 0.08}>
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
                        <Link href="/contact">Inquire</Link>
                      </Button>
                    </div>
                  )}
                </Card>
              </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* REAL PORTFOLIO (3 BUILDS) */}
      <section className="border-y border-slate-200 bg-slate-50 py-24">
        <div className="mx-auto max-w-[1260px] px-6">
          <Reveal className="mb-12 flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-xl">
              <span className="mb-3 block font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[#038568]">
                Selected Work
              </span>
              <h2 className="font-display text-3xl font-bold text-slate-900 sm:text-5xl">
                Real Websites Shipped by Musafir Tech.
              </h2>
              <p className="mt-3 text-slate-600">
                Click any project card to explore every inner screenshot, description, live URL, and GitHub repositories.
              </p>
            </div>
            <Button asChild variant="secondary">
              <Link href="/portfolio">
                Open Portfolio <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </Reveal>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {portfolio.map((item: any, idx: number) => {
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
                        <span className="text-slate-500">{item.year}</span>
                      </div>
                      <h3 className="font-display text-xl font-bold text-slate-900">{item.title}</h3>
                      <p className="mt-2 flex-1 text-sm text-slate-600">{item.summary}</p>
                      <div className="mt-5 flex items-center justify-between border-t border-slate-200 pt-4 text-xs">
                        <span className="text-slate-500">{item.impact}</span>
                        <span className="inline-flex items-center gap-1 font-display font-semibold text-[#038568]">
                          Gallery <ArrowUpRight className="h-3.5 w-3.5" />
                        </span>
                      </div>
                    </div>
                  </Card>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3-STEP ORDERING */}
      <section className="bg-white py-24">
        <div className="mx-auto max-w-[1260px] px-6">
          <Reveal className="mb-12 max-w-xl">
            <span className="mb-3 block font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[#038568]">
              Effortless Workflow
            </span>
            <h2 className="font-display text-3xl font-bold text-slate-900 sm:text-5xl">
              From Idea to Launch in Three Clear Steps.
            </h2>
          </Reveal>
          <div className="grid gap-6 md:grid-cols-3">
            {[
              { n: '01 / SELECT', t: 'Add Services or Ask AI', d: 'Pick packages in USD & BDT straight into your cart, chat with Musafir AI, or submit your custom project brief.' },
              { n: '02 / CONFIRM', t: 'Scope & Invoice Only', d: 'Our team gets notified instantly at musaafir.tech@gmail.com. Review your itemized invoice before paying anything.' },
              { n: '03 / LAUNCH', t: 'Go Live & Self-Manage', d: 'We ship front end + back end, connect your domain, and hand over your role-protected Admin Portal.' },
            ].map((s, i) => (
              <Reveal key={s.n} delay={i * 0.08}>
                <Card className="h-full p-8 shadow-[0_8px_28px_rgba(15,23,42,0.04)] hover:-translate-y-1">
                  <span className="mb-4 block font-mono text-xs font-bold tracking-widest text-[#038568]">{s.n}</span>
                  <h3 className="mb-2.5 font-display text-xl font-bold text-slate-900">{s.t}</h3>
                  <p className="text-sm leading-relaxed text-slate-600">{s.d}</p>
                </Card>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* TEAM SPOTLIGHT */}
      <section className="border-y border-slate-200 bg-slate-50 py-24">
        <div className="mx-auto max-w-[1260px] px-6">
          <Reveal className="mb-12 flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-xl">
              <span className="mb-3 block font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[#038568]">
                The Builders
              </span>
              <h2 className="font-display text-3xl font-bold text-slate-900 sm:text-5xl">
                Meet the Team Behind Every Build.
              </h2>
            </div>
            <Button asChild variant="secondary">
              <Link href="/about">
                About Our Team <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </Reveal>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {teamMembers.map((m: any, i: number) => (
              <Reveal key={m.id} delay={i * 0.07}>
                <Card className="group flex h-full flex-col overflow-hidden bg-white shadow-[0_8px_28px_rgba(15,23,42,0.04)] hover:-translate-y-1.5">
                  <div className="aspect-square overflow-hidden bg-slate-100">
                    <img
                      src={m.imageUrl}
                      alt={m.name}
                      className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <h3 className="font-display text-lg font-bold text-slate-900">{m.name}</h3>
                    <div className="mb-2.5 text-xs font-semibold text-[#038568]">{m.role}</div>
                    <p className="mb-4 flex-1 text-xs leading-relaxed text-slate-600">{m.bio}</p>
                    <a
                      href={m.portfolioUrl || '#'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 py-2 text-xs font-semibold text-slate-900 transition hover:border-[#04B28F] hover:text-[#038568]"
                    >
                      Visit Portfolio <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </Card>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* CTA BAND */}
      <section className="bg-white py-24">
        <div className="mx-auto max-w-[1260px] px-6">
          <Reveal>
            <div className="relative overflow-hidden rounded-3xl border border-[#04B28F]/30 bg-gradient-to-br from-[#04B28F]/[0.08] via-white to-[#4CBB11]/[0.1] p-10 shadow-[0_24px_70px_rgba(4,178,143,0.1)] sm:p-16">
              <div className="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-[radial-gradient(circle,rgba(76,187,17,0.22)_0%,transparent_70%)] blur-2xl" />
              <div className="relative z-10 flex flex-wrap items-center justify-between gap-8">
                <div className="max-w-xl">
                  <span className="mb-3 block font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[#038568]">
                    Ready When You Are
                  </span>
                  <h2 className="font-display text-3xl font-bold text-slate-900 sm:text-5xl">
                    Have a Domain Name? Let&apos;s Turn It Into a Revenue Engine.
                  </h2>
                  <p className="mt-4 text-slate-600">
                    Reach us today or ask Gemini-powered Musafir AI for the smartest package for your USD or BDT budget.
                  </p>
                </div>
                <div className="flex flex-wrap gap-3.5">
                  <Button asChild size="lg">
                    <Link href="/contact">
                      Contact Us <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                  <Button asChild variant="secondary" size="lg">
                    <Link href="/ai-assistant">
                      <MessageSquareCode className="h-4 w-4 text-[#04B28F]" /> Ask Musafir AI
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </main>
  );
}
