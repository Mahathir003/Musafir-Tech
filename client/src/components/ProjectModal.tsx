'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  ArrowUpRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Images,
  Globe,
  Github,
  Server,
  FileText,
  Link2,
  Copy,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { copyToClipboard } from '@/lib/utils';
import { Button } from './ui/button';
import { Badge } from './ui/primitives';

function linkIcon(type: string) {
  switch (type) {
    case 'live': return <Globe className="h-3.5 w-3.5" />;
    case 'github':
    case 'github-client':
    case 'github-server': return <Github className="h-3.5 w-3.5" />;
    case 'demo': return <Server className="h-3.5 w-3.5" />;
    case 'docs': return <FileText className="h-3.5 w-3.5" />;
    default: return <Link2 className="h-3.5 w-3.5" />;
  }
}

export default function ProjectModal() {
  const { activeProject, setActiveProject, showToast } = useApp();
  const [slideIdx, setSlideIdx] = useState(0);

  useEffect(() => {
    setSlideIdx(0);
  }, [activeProject?.id]);

  if (!activeProject) return null;

  const rawGallery =
    Array.isArray(activeProject.gallery) && activeProject.gallery.length > 0
      ? activeProject.gallery
      : [{ url: activeProject.imageUrl, title: activeProject.title, description: activeProject.summary }];

  const gallery = rawGallery.map((g: any, i: number) =>
    typeof g === 'string'
      ? { url: g, title: `${activeProject.title} — Screen ${i + 1}`, description: '' }
      : { url: g.url, title: g.title || `Screen ${i + 1}`, description: g.description || '' }
  );

  const links =
    Array.isArray(activeProject.links) && activeProject.links.length > 0
      ? activeProject.links
      : activeProject.liveUrl
        ? [{ label: 'Live Website', url: activeProject.liveUrl, type: 'live' }]
        : [];

  const slide = gallery[Math.min(slideIdx, gallery.length - 1)];

  const handleCopy = async (e: React.MouseEvent, url: string, label: string) => {
    e.preventDefault();
    e.stopPropagation();
    const ok = await copyToClipboard(url);
    showToast(ok ? `${label} URL copied!` : url);
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={() => setActiveProject(null)}
        className="fixed inset-0 z-[210] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
        role="dialog"
        aria-modal="true"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 18 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 12 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          onClick={(e) => e.stopPropagation()}
          className="max-h-[92vh] w-full max-w-[880px] overflow-y-auto rounded-3xl border border-[#2C3C55] bg-[#0D1524] shadow-[0_40px_100px_rgba(0,0,0,0.85)]"
        >
          {/* Gallery Stage */}
          <div className="relative aspect-[16/9] overflow-hidden bg-[#060B14]">
            <AnimatePresence mode="wait">
              <motion.img
                key={slide.url + slideIdx}
                src={slide.url}
                alt={slide.title}
                initial={{ opacity: 0, scale: 1.02 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.28 }}
                className="h-full w-full object-cover object-top"
              />
            </AnimatePresence>

            <button
              onClick={() => setActiveProject(null)}
              className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-xl border border-white/15 bg-[#060B14]/85 text-white transition hover:border-[#FF5500] hover:bg-[#FF5500]"
              aria-label="Close modal"
            >
              <X className="h-5 w-5" />
            </button>

            {gallery.length > 1 && (
              <>
                <button
                  onClick={() => setSlideIdx((p) => (p - 1 + gallery.length) % gallery.length)}
                  className="absolute left-4 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-white/20 bg-[#060B14]/80 text-white transition hover:border-[#FF5500] hover:bg-[#FF5500]"
                  aria-label="Previous screenshot"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  onClick={() => setSlideIdx((p) => (p + 1) % gallery.length)}
                  className="absolute right-4 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-white/20 bg-[#060B14]/80 text-white transition hover:border-[#FF5500] hover:bg-[#FF5500]"
                  aria-label="Next screenshot"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            )}

            <div className="absolute bottom-4 left-4 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#060B14]/85 px-3 py-1 font-mono text-xs text-white backdrop-blur-md">
              <Images className="h-3.5 w-3.5 text-[#FF7733]" />
              {slideIdx + 1} / {gallery.length}
            </div>
          </div>

          {/* Caption Bar */}
          <div className="border-y border-[#1E293B] bg-[#060B14] px-7 py-4">
            <h4 className="font-display text-base font-bold text-white">{slide.title}</h4>
            {slide.description && <p className="mt-1 text-sm text-[#94A3B8]">{slide.description}</p>}
          </div>

          {/* Thumbnail Strip */}
          {gallery.length > 1 && (
            <div className="flex gap-2.5 overflow-x-auto px-7 pt-4">
              {gallery.map((g: any, idx: number) => (
                <button
                  key={idx}
                  onClick={() => setSlideIdx(idx)}
                  title={g.title}
                  className={`h-13 w-22 shrink-0 overflow-hidden rounded-lg border-2 transition ${
                    idx === slideIdx ? 'border-[#FF5500] opacity-100' : 'border-transparent opacity-60 hover:opacity-100'
                  }`}
                >
                  <img src={g.url} alt={g.title} className="h-full w-full object-cover object-top" />
                </button>
              ))}
            </div>
          )}

          {/* Body */}
          <div className="p-7 sm:p-9">
            <div className="mb-3 flex flex-wrap items-center gap-3">
              <Badge variant="accent">{activeProject.category}</Badge>
              <span className="font-mono text-xs text-[#64748B]">
                {activeProject.client} &bull; {activeProject.year}
              </span>
            </div>
            <h2 className="mb-3 font-display text-2xl font-bold text-white sm:text-3xl">{activeProject.title}</h2>
            <p className="mb-6 text-sm leading-relaxed text-[#94A3B8] sm:text-base">{activeProject.summary}</p>

            {/* 1-5 Links */}
            {links.length > 0 && (
              <div className="mb-7">
                <div className="mb-2.5 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#64748B]">
                  Project Links ({links.length})
                </div>
                <div className="flex flex-wrap gap-2.5">
                  {links.map((ln: any, i: number) => (
                    <div
                      key={i}
                      className={`inline-flex items-center overflow-hidden rounded-xl border transition ${
                        ln.type === 'live'
                          ? 'border-[#FF5500] bg-[#FF5500] text-white'
                          : 'border-[#2C3C55] bg-[#060B14] text-white hover:border-[#FF5500]'
                      }`}
                    >
                      <a
                        href={ln.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold sm:text-sm"
                      >
                        {linkIcon(ln.type)}
                        {ln.label}
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                      <button
                        onClick={(e) => handleCopy(e, ln.url, ln.label)}
                        className="grid h-full place-items-center border-l border-white/15 bg-white/5 px-2.5 py-2 text-white/80 hover:bg-white/15 hover:text-white"
                        title={`Copy ${ln.label} URL`}
                      >
                        <Copy className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="mb-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-[#1E293B] bg-[#060B14] p-5">
                <h4 className="mb-2 font-mono text-[11px] font-semibold uppercase tracking-widest text-[#FF5500]">Challenge</h4>
                <p className="text-sm text-[#94A3B8]">{activeProject.challenge}</p>
              </div>
              <div className="rounded-2xl border border-[#1E293B] bg-[#060B14] p-5">
                <h4 className="mb-2 font-mono text-[11px] font-semibold uppercase tracking-widest text-[#FF5500]">Our Solution</h4>
                <p className="text-sm text-[#94A3B8]">{activeProject.solution}</p>
              </div>
            </div>

            {activeProject.impact && (
              <div className="mb-6 flex items-center gap-2.5 rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-4 py-3 text-sm font-semibold text-emerald-200">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{activeProject.impact}</span>
              </div>
            )}

            <div className="flex flex-wrap gap-3">
              <Button asChild onClick={() => setActiveProject(null)}>
                <Link href="/contact">
                  Build Something Similar <ArrowUpRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="secondary" onClick={() => setActiveProject(null)}>
                <Link href="/services">View Packages (USD &amp; BDT)</Link>
              </Button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
