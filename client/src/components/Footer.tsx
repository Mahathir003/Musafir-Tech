'use client';

import React from 'react';
import Link from 'next/link';
import { Mail, MessageCircle, MapPin, ArrowUpRight, Lock } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { buildWhatsAppUrl } from '@/lib/utils';
import { Button } from './ui/button';

export default function Footer() {
  const { settings } = useApp();
  const waHref = buildWhatsAppUrl(settings.whatsappNumber);

  return (
    <footer className="border-t border-[#1E293B] bg-[#0D1524] pb-9 pt-16">
      <div className="mx-auto max-w-[1260px] px-6">
        <div className="mb-14 grid gap-10 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1.2fr]">
          <div>
            <Link href="/" className="group inline-flex items-center gap-3.5">
              <img
                src="/images/logo-emblem.png"
                alt="Musafir Tech"
                className="h-14 w-14 object-contain drop-shadow-[0_0_16px_rgba(255,85,0,0.5)] transition-transform duration-300 group-hover:scale-105"
              />
              <span className="flex flex-col leading-none">
                <span className="font-display text-2xl font-bold tracking-wider text-white">
                  MUSAFIR <span className="text-[#FF5500]">TECH</span>
                </span>
                <span className="mt-1.5 font-mono text-[11px] font-semibold tracking-[0.26em] text-[#FF7733]">
                  SINCE 2026
                </span>
              </span>
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-[#94A3B8]">
              Bespoke full-stack websites crafted with Next.js, Express, MongoDB, and Gemini AI — delivered ready to sell.
            </p>
            <div className="mt-6">
              <Button asChild size="sm">
                <Link href="/contact">
                  Start Your Project <ArrowUpRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>

          <div>
            <h4 className="mb-4 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-white">Explore</h4>
            <ul className="space-y-2.5 text-sm text-[#94A3B8]">
              <li><Link href="/" className="transition-colors hover:text-[#FF7733]">Home</Link></li>
              <li><Link href="/about" className="transition-colors hover:text-[#FF7733]">About Us &amp; Team</Link></li>
              <li><Link href="/services" className="transition-colors hover:text-[#FF7733]">Services &amp; Pricing</Link></li>
              <li><Link href="/portfolio" className="transition-colors hover:text-[#FF7733]">Portfolio Gallery</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-4 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-white">Support</h4>
            <ul className="space-y-2.5 text-sm text-[#94A3B8]">
              <li><Link href="/faq" className="transition-colors hover:text-[#FF7733]">FAQ</Link></li>
              <li><Link href="/ai-assistant" className="transition-colors hover:text-[#FF7733]">Musafir AI Advisor</Link></li>
              <li><Link href="/contact" className="transition-colors hover:text-[#FF7733]">Contact Us</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-4 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-white">Direct Contact</h4>
            <ul className="space-y-3 text-sm text-[#94A3B8]">
              <li>
                <a href={`mailto:${settings.contactEmail}`} className="inline-flex items-center gap-2 transition-colors hover:text-[#FF7733]">
                  <Mail className="h-4 w-4 text-[#FF5500]" />
                  {settings.contactEmail}
                </a>
              </li>
              <li>
                <a href={waHref} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 transition-colors hover:text-[#FF7733]">
                  <MessageCircle className="h-4 w-4 text-[#FF5500]" />
                  {settings.whatsappNumber}
                </a>
              </li>
              <li className="inline-flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#FF5500]" />
                <span>{settings.location}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#1E293B] pt-7 text-xs text-[#64748B]">
          <span>&copy; {new Date().getFullYear()} Musafir Tech. Cash on Delivery &amp; Invoice Orders (USD &amp; BDT).</span>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#1E293B] bg-[#060B14] px-3 py-1.5 font-mono text-[11px] font-medium text-[#94A3B8] transition-all hover:border-[#FF5500]/50 hover:text-white"
          >
            <Lock className="h-3 w-3 text-[#FF5500]" />
            Admin Portal
          </Link>
        </div>
      </div>
    </footer>
  );
}
