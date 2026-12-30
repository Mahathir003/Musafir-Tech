'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingBag, Menu, X } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Button } from './ui/button';

const NAV_ITEMS = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about' },
  { label: 'Services', href: '/services' },
  { label: 'Portfolio', href: '/portfolio' },
  { label: 'FAQ', href: '/faq' },
  { label: 'AI Chat', href: '/ai-assistant' },
  { label: 'Contact', href: '/contact' },
];

export default function Navbar() {
  const pathname = usePathname();
  const { cartCount, setCartOpen } = useApp();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 h-[78px] transition-all duration-300 ${
        scrolled
          ? 'border-b border-[var(--border)] bg-[var(--bg-header-scrolled)] shadow-[0_10px_32px_rgba(15,23,42,0.08)] [.theme-dark_&]:shadow-[0_14px_40px_rgba(0,0,0,0.5)] backdrop-blur-xl'
          : 'border-b border-[var(--border)]/70 bg-[var(--bg-header)] backdrop-blur-md'
      }`}
    >
      <div className="mx-auto flex h-full max-w-[1260px] items-center justify-between gap-4 px-6">
        <Link href="/" className="group flex items-center gap-3">
          <img
            src="/images/logo-musafir.svg"
            alt="Musafir Tech"
            className="h-11 w-11 object-contain drop-shadow-[0_0_12px_rgba(17,183,111,0.45)] transition-transform duration-300 group-hover:scale-105"
          />
          <span className="flex flex-col leading-none">
            <span className="font-display text-lg font-bold tracking-wider text-[var(--ink)]">
              MUSAFIR <span className="text-brand-gradient">TECH</span>
            </span>
            <span className="mt-1 font-mono text-[10px] font-semibold tracking-[0.26em] text-[var(--accent-text)]">
              SINCE 2026
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                  active ? 'text-[var(--ink)] font-semibold' : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
              >
                {item.label}
                {active && (
                  <motion.span
                    layoutId="nav-active-pill"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    className="bg-brand-gradient-h absolute inset-x-3 -bottom-0.5 h-[2.5px] rounded-full shadow-[0_0_10px_rgba(17,183,111,0.6)]"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setCartOpen(true)}
            className="flex h-10 items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--btn-secondary-bg)] px-3.5 text-sm font-semibold text-[var(--ink)] transition-all hover:border-[#04B28F]"
            aria-label={`Open cart with ${cartCount} items`}
          >
            <ShoppingBag className="h-4 w-4 text-[var(--accent-icon)]" />
            <span className="hidden sm:inline">Cart</span>
            <span className="bg-brand-gradient grid h-5 min-w-5 place-items-center rounded-full px-1.5 font-mono text-[11px] font-bold text-white shadow-sm">
              {cartCount}
            </span>
          </button>

          <button
            onClick={() => setMobileOpen((p) => !p)}
            className="grid h-10 w-10 place-items-center rounded-xl border border-[var(--border)] bg-[var(--btn-secondary-bg)] text-[var(--ink)] lg:hidden"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.22 }}
            className="border-b border-[var(--border)] bg-[var(--bg)]/98 px-6 pb-6 pt-3 shadow-2xl backdrop-blur-xl lg:hidden"
          >
            <div className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-lg px-4 py-3 text-base font-medium transition-colors ${
                    pathname === item.href
                      ? 'bg-[var(--accent-soft-bg)] text-[var(--accent-text)] font-semibold'
                      : 'text-[var(--ink-muted)] hover:bg-[var(--ghost-hover)] hover:text-[var(--ink)]'
                  }`}
                >
                  {item.label}
                </Link>
              ))}
              <div className="pt-3">
                <Button asChild className="w-full">
                  <Link href="/services">Order a Website</Link>
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
