'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquareCode, Send, X, Plus } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { formatBDT } from '@/lib/utils';
import { Button } from './ui/button';
import { Input } from './ui/primitives';

const QUICK_PROMPTS = [
  'What fits a $1,000 budget?',
  'How does Cash on Delivery work?',
  'Tell me about GreenLoop & StudioSpace',
  'How fast can you launch?',
];

function renderBold(text: string) {
  return String(text || '')
    .split(/(\*\*.*?\*\*)/g)
    .map((part, i) =>
      part.startsWith('**') && part.endsWith('**') ? (
        <strong key={i} className="font-semibold text-white">
          {part.slice(2, -2)}
        </strong>
      ) : (
        <span key={i}>{part}</span>
      )
    );
}

export function ChatConversation({ fullPage = false, onClose }: { fullPage?: boolean; onClose?: () => void }) {
  const { addToCart } = useApp();
  const [messages, setMessages] = useState<any[]>([
    {
      role: 'bot',
      text: "Hello! I'm **Musafir AI**. Ask me about **USD & BDT packages**, **Cash on Delivery / invoicing**, our **GreenLoop / StudioSpace / SalonBook** builds, or how to start your project.",
      quickActions: [
        { label: 'Explore Services', target: '/services' },
        { label: 'View Portfolio', target: '/portfolio' },
      ],
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const send = async (override?: string) => {
    const content = (override ?? input).trim();
    if (!content || loading) return;
    setInput('');
    setMessages((prev) => [...prev, { role: 'user', text: content }]);
    setLoading(true);
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: content }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          role: 'bot',
          text: data.reply || 'Happy to help! Reach us at musaafir.tech@gmail.com anytime.',
          recommendedServices: data.recommendedServices || [],
          quickActions: data.quickActions || [],
          poweredBy: data.poweredBy,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'bot',
          text: 'Connection hiccup — feel free to browse **Services** or reach **musaafir.tech@gmail.com** directly.',
          quickActions: [{ label: 'Contact Team', target: '/contact' }],
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className={
        fullPage
          ? 'flex h-[620px] flex-col overflow-hidden rounded-3xl border border-[#1E293B] bg-[#0D1524] shadow-2xl'
          : 'flex h-[min(560px,calc(100vh-130px))] w-[min(395px,calc(100vw-32px))] flex-col overflow-hidden rounded-2xl border border-[#2C3C55] bg-[#0D1524] shadow-[0_28px_80px_rgba(0,0,0,0.75)]'
      }
    >
      <div className="flex items-center justify-between border-b border-[#1E293B] bg-[#060B14] px-5 py-3.5">
        <div className="flex items-center gap-3">
          <div className="grid h-9 w-9 place-items-center rounded-xl border border-[#FF5500]/45 bg-[#0D1524] p-1">
            <img src="/images/logo-emblem.png" alt="Musafir AI" className="h-full w-full object-contain" />
          </div>
          <div>
            <strong className="block font-display text-sm text-white">Musafir AI Advisor</strong>
            <span className="text-[11px] font-medium text-emerald-400">Online &bull; Gemini-Ready</span>
          </div>
        </div>
        {onClose && (
          <button onClick={onClose} className="grid h-8 w-8 place-items-center rounded-lg border border-[#1E293B] text-[#94A3B8] hover:border-[#FF5500] hover:text-white">
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="flex-1 space-y-3.5 overflow-y-auto p-4">
        {messages.map((m, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`max-w-[88%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-relaxed ${
              m.role === 'user'
                ? 'ml-auto bg-[#FF5500] text-white'
                : 'mr-auto border border-[#1E293B] bg-[#060B14] text-slate-200'
            }`}
          >
            <div>{renderBold(m.text)}</div>
            {m.recommendedServices?.length > 0 && (
              <div className="mt-2.5 space-y-2">
                {m.recommendedServices.map((svc: any) => (
                  <div key={svc.id} className="flex items-center justify-between gap-2 rounded-xl border border-[#2C3C55] bg-[#0D1524] p-2.5">
                    <div>
                      <strong className="block text-xs text-white">{svc.title}</strong>
                      <span className="font-mono text-[11px] text-[#FF7733]">
                        ${svc.price} ({formatBDT(svc.price)})
                      </span>
                    </div>
                    <Button size="sm" className="h-8 px-2.5 text-xs" onClick={() => addToCart(svc, true)}>
                      <Plus className="h-3 w-3" /> Cart
                    </Button>
                  </div>
                ))}
              </div>
            )}
            {m.quickActions?.length > 0 && (
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {m.quickActions.map((qa: any, qi: number) => (
                  <Link
                    key={qi}
                    href={qa.target}
                    onClick={onClose}
                    className="rounded-full border border-[#1E293B] bg-[#0D1524] px-3 py-1 text-[11px] text-[#94A3B8] transition hover:border-[#FF5500] hover:text-white"
                  >
                    {qa.label}
                  </Link>
                ))}
              </div>
            )}
          </motion.div>
        ))}
        {loading && <div className="mr-auto rounded-2xl border border-[#1E293B] bg-[#060B14] px-4 py-2.5 text-xs text-[#64748B]">Thinking...</div>}
        <div ref={endRef} />
      </div>

      <div className="flex flex-wrap gap-1.5 px-4 pb-2.5">
        {QUICK_PROMPTS.slice(0, fullPage ? 4 : 2).map((q) => (
          <button
            key={q}
            onClick={() => send(q)}
            className="rounded-full border border-[#1E293B] bg-[#060B14] px-3 py-1 text-[11px] text-[#94A3B8] transition hover:border-[#FF5500] hover:text-white"
          >
            {q}
          </button>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
        className="flex gap-2 border-t border-[#1E293B] bg-[#060B14] p-3"
      >
        <Input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask about pricing, packages, projects..." />
        <Button type="submit" size="icon" disabled={loading || !input.trim()} aria-label="Send">
          <Send className="h-4 w-4" />
        </Button>
      </form>
    </div>
  );
}

export default function FloatingChatWidget() {
  const pathname = usePathname();
  const { chatOpen, setChatOpen } = useApp();
  if (pathname === '/ai-assistant') return null;

  return (
    <>
      <AnimatePresence>
        {chatOpen && (
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.96 }}
            transition={{ duration: 0.22 }}
            className="fixed bottom-[88px] right-6 z-[160]"
          >
            <ChatConversation onClose={() => setChatOpen(false)} />
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        whileHover={{ scale: 1.04, y: -2 }}
        whileTap={{ scale: 0.96 }}
        animate={{ y: [0, -4, 0] }}
        transition={{ repeat: Infinity, duration: 3.6, ease: 'easeInOut' }}
        onClick={() => setChatOpen((p: boolean) => !p)}
        style={{ position: 'fixed' }}
        className="btn-sheen fixed bottom-6 right-6 z-[161] inline-flex w-fit items-center gap-2.5 rounded-full bg-[#FF5500] px-5 py-3.5 font-display text-sm font-bold text-white shadow-[0_14px_38px_rgba(255,85,0,0.45)] hover:bg-[#FF7733]"
        aria-label="Toggle Musafir AI Chat"
      >
        {chatOpen ? <X className="h-4 w-4" /> : <MessageSquareCode className="h-4 w-4" />}
        <span className="hidden sm:inline">{chatOpen ? 'Close' : 'Ask Musafir AI'}</span>
      </motion.button>
    </>
  );
}
