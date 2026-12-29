'use client';

import React from 'react';
import Link from 'next/link';
import { ExternalLink, Github, Linkedin, ArrowRight, ShieldCheck, Zap, Layers } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Button } from '@/components/ui/button';
import { Badge, Card } from '@/components/ui/primitives';
import { Reveal } from '@/components/Motion';

export default function AboutPage() {
  const { teamMembers, clients } = useApp();

  return (
    <main className="min-h-screen pb-24 pt-32">
      <div className="mx-auto max-w-[1260px] px-6">
        <Reveal className="mb-14 max-w-3xl">
          <Badge variant="accent" className="mb-4">About Musafir Tech</Badge>
          <h1 className="font-display text-4xl font-bold text-white sm:text-6xl">
            Full-Stack Craft Without the Agency Bloat.
          </h1>
          <p className="mt-5 text-lg leading-relaxed text-[#94A3B8]">
            We build bold, ready-to-use websites end-to-end — Next.js interfaces, Express &amp; MongoDB backends, Better Auth RBAC dashboards, and Gemini AI — priced transparently in USD &amp; BDT.
          </p>
        </Reveal>

        <div className="mb-20 grid gap-6 md:grid-cols-3">
          {[
            { Icon: Layers, t: 'End-to-End Ownership', d: 'Design, frontend, backend API, MongoDB database, admin CMS, and email alerts built by one unified team.' },
            { Icon: Zap, t: 'Built to Convert', d: 'Every scroll animation, showcase modal, cart flow, and AI chat prompt guides visitors straight to contacting you.' },
            { Icon: ShieldCheck, t: 'Zero-Risk Invoicing', d: 'No upfront card charges required. Review your full scope & itemized invoice in USD or BDT before payment.' },
          ].map(({ Icon, t, d }, i) => (
            <Reveal key={t} delay={i * 0.08}>
              <Card className="h-full p-8">
                <Icon className="mb-5 h-7 w-7 text-[#FF5500]" />
                <h3 className="mb-2 font-display text-xl font-bold text-white">{t}</h3>
                <p className="text-sm leading-relaxed text-[#94A3B8]">{d}</p>
              </Card>
            </Reveal>
          ))}
        </div>

        <section className="mb-20">
          <Reveal className="mb-10">
            <span className="mb-2 block font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[#FF5500]">Our Members</span>
            <h2 className="font-display text-3xl font-bold text-white sm:text-4xl">People You Actually Build With.</h2>
          </Reveal>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {teamMembers.map((m: any, i: number) => (
              <Reveal key={m.id} delay={i * 0.07}>
                <Card className="flex h-full flex-col overflow-hidden hover:-translate-y-1.5">
                  <div className="aspect-square overflow-hidden bg-[#121D30]">
                    <img src={m.imageUrl} alt={m.name} className="h-full w-full object-cover object-top" />
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <h3 className="font-display text-lg font-bold text-white">{m.name}</h3>
                    <div className="mb-2 text-xs font-semibold text-[#FF7733]">{m.role}</div>
                    <p className="mb-4 flex-1 text-xs leading-relaxed text-[#94A3B8]">{m.bio}</p>
                    <div className="mb-4 flex flex-wrap gap-1.5">
                      {(m.skills || []).map((s: string) => (
                        <span key={s} className="rounded-md border border-[#1E293B] bg-[#060B14] px-2 py-0.5 font-mono text-[10px] text-[#94A3B8]">{s}</span>
                      ))}
                    </div>
                    <div className="flex gap-2 border-t border-[#1E293B] pt-3">
                      <a href={m.portfolioUrl || '#'} target="_blank" rel="noopener noreferrer" className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#1E293B] bg-[#060B14] py-2 text-xs font-semibold text-white hover:border-[#FF5500]">
                        Portfolio <ExternalLink className="h-3 w-3" />
                      </a>
                      {m.githubUrl && (
                        <a href={m.githubUrl} target="_blank" rel="noopener noreferrer" className="grid h-8 w-8 place-items-center rounded-lg border border-[#1E293B] text-[#94A3B8] hover:border-[#FF5500] hover:text-white">
                          <Github className="h-3.5 w-3.5" />
                        </a>
                      )}
                      {m.linkedinUrl && (
                        <a href={m.linkedinUrl} target="_blank" rel="noopener noreferrer" className="grid h-8 w-8 place-items-center rounded-lg border border-[#1E293B] text-[#94A3B8] hover:border-[#FF5500] hover:text-white">
                          <Linkedin className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                </Card>
              </Reveal>
            ))}
          </div>
        </section>

        <section className="mb-16">
          <Reveal className="mb-10">
            <span className="mb-2 block font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[#FF5500]">Clients &amp; Launches</span>
            <h2 className="font-display text-3xl font-bold text-white sm:text-4xl">Brands We&apos;ve Built For.</h2>
          </Reveal>
          <div className="grid gap-6 md:grid-cols-3">
            {clients.map((c: any, i: number) => (
              <Reveal key={c.id} delay={i * 0.08}>
                <Card className="flex h-full flex-col gap-3 p-6">
                  <div className="flex items-baseline justify-between">
                    <strong className="font-display text-lg text-white">{c.name}</strong>
                    <span className="font-mono text-[10px] uppercase tracking-widest text-[#FF5500]">{c.industry}</span>
                  </div>
                  <p className="flex-1 text-sm text-[#94A3B8]">&ldquo;{c.testimonial}&rdquo;</p>
                  <div className="border-t border-[#1E293B] pt-3 text-xs text-[#64748B]">{c.contactName}</div>
                </Card>
              </Reveal>
            ))}
          </div>
        </section>

        <Reveal className="flex flex-wrap items-center justify-between gap-6 rounded-3xl border border-[#2C3C55] bg-[#0D1524] p-10">
          <div>
            <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">Ready to Build Together?</h2>
            <p className="mt-2 text-sm text-[#94A3B8]">Share your goals and get a tailored USD / BDT roadmap within hours.</p>
          </div>
          <Button asChild size="lg">
            <Link href="/contact">Contact Us <ArrowRight className="h-4 w-4" /></Link>
          </Button>
        </Reveal>
      </div>
    </main>
  );
}
