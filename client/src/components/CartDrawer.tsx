'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus, Minus, Trash2, CheckCircle2, ArrowRight, ShoppingBag, Copy, MessageCircle, Mail } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { formatBDT, copyToClipboard, buildWhatsAppUrl } from '@/lib/utils';
import { Button } from './ui/button';
import { Input, Textarea } from './ui/primitives';

export default function CartDrawer() {
  const {
    cart,
    cartTotal,
    cartOpen,
    setCartOpen,
    updateCartQty,
    removeFromCart,
    clearCart,
    submitOrderOrInquiry,
    settings,
    showToast,
  } = useApp();

  const [step, setStep] = useState<'cart' | 'checkout' | 'success'>('cart');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmation, setConfirmation] = useState<any>(null);
  const [form, setForm] = useState({ customerName: '', email: '', phone: '', whatsapp: '', company: '', message: '' });

  const handleClose = () => {
    setCartOpen(false);
    if (step === 'success') {
      setStep('cart');
      setConfirmation(null);
    }
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const result = await submitOrderOrInquiry({ type: 'order', ...form, items: cart });
      setConfirmation(result);
      clearCart();
      setStep('success');
      showToast(`Order ${result.order.orderCode} received!`);
    } catch (err: any) {
      setError(err?.message || 'Could not place order.');
    } finally {
      setSubmitting(false);
    }
  };

  const summaryText = confirmation
    ? [
        `Hello Musafir Tech! New Invoice Order (${confirmation.order.orderCode})`,
        `Name: ${form.customerName}`,
        `Email: ${form.email}`,
        `Phone/WA: ${form.whatsapp || form.phone}`,
        `Estimated Total: $${confirmation.order.total} (BDT ${formatBDT(confirmation.order.total)})`,
        form.message ? `Notes: ${form.message}` : null,
      ]
        .filter(Boolean)
        .join('\n')
    : '';

  const waHref = confirmation ? buildWhatsAppUrl(settings.whatsappNumber, summaryText) : '#';
  const mailHref = confirmation
    ? `mailto:${settings.contactEmail}?subject=${encodeURIComponent(`[Musafir Tech] Order ${confirmation.order.orderCode}`)}&body=${encodeURIComponent(summaryText)}`
    : '#';

  const handleCopy = async (txt: string, label: string) => {
    const ok = await copyToClipboard(txt);
    showToast(ok ? `${label} copied!` : txt);
  };

  return (
    <AnimatePresence>
      {cartOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={handleClose}
          className="fixed inset-0 z-[200] flex justify-end bg-slate-900/50 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-[460px] flex-col border-l border-[var(--border)] bg-[var(--bg)] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[var(--border)] px-6 py-5">
              <h3 className="font-display text-xl font-bold text-[var(--ink)]">
                {step === 'cart' && 'Your Service Cart'}
                {step === 'checkout' && 'Invoice / COD Checkout'}
                {step === 'success' && 'Order Confirmed'}
              </h3>
              <button
                onClick={handleClose}
                className="grid h-9 w-9 place-items-center rounded-lg border border-[var(--border)] bg-[var(--bg-soft)] text-[var(--ink-muted)] hover:border-[#04B28F] hover:text-[var(--ink)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5">
              {step === 'cart' && (
                <>
                  {cart.length === 0 ? (
                    <div className="py-16 text-center">
                      <ShoppingBag className="mx-auto mb-4 h-11 w-11 text-[var(--ink-muted)]" />
                      <h4 className="mb-2 font-display text-lg font-bold text-[var(--ink)]">Your cart is empty</h4>
                      <p className="mb-6 text-sm text-[var(--ink-muted)]">
                        Browse our USD &amp; BDT packages and add what you need to request a tailored invoice.
                      </p>
                      <Button asChild onClick={handleClose}>
                        <Link href="/services">Explore Packages</Link>
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {cart.map((item: any) => (
                        <div key={item.id} className="flex items-start justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg-soft)] p-4">
                          <div className="flex-1">
                            <strong className="block font-display text-sm text-[var(--ink)]">{item.title}</strong>
                            <span className="text-xs text-[var(--ink-muted)]">
                              ${item.price} &bull; BDT {formatBDT(item.price)} &bull; {item.deliveryDays}
                            </span>
                            <div className="mt-3 flex items-center gap-2">
                              <button
                                onClick={() => updateCartQty(item.id, -1)}
                                className="grid h-7 w-7 place-items-center rounded-md border border-[var(--border)] bg-[var(--bg)] text-[var(--ink)] hover:border-[#04B28F]"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="min-w-5 text-center text-sm font-semibold text-[var(--ink)]">{item.quantity}</span>
                              <button
                                onClick={() => updateCartQty(item.id, 1)}
                                className="grid h-7 w-7 place-items-center rounded-md border border-[var(--border)] bg-[var(--bg)] text-[var(--ink)] hover:border-[#04B28F]"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="font-display text-base font-bold text-[var(--ink)]">${item.price * item.quantity}</div>
                            <div className="font-mono text-xs font-semibold text-[var(--accent-text)]">{formatBDT(item.price * item.quantity)}</div>
                            <button onClick={() => removeFromCart(item.id)} className="mt-2 text-[var(--ink-muted)] hover:text-red-500">
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                      <div className="mt-4 rounded-xl border border-[var(--accent-soft-border)] bg-[var(--accent-soft-bg)] p-3.5 text-xs text-[var(--ink-2)]">
                        <strong className="text-[var(--accent-text)]">Invoice-Based Order Request.</strong> Review your tailored scope and settle in BDT or USD once confirmed.
                      </div>
                    </div>
                  )}
                </>
              )}

              {step === 'checkout' && (
                <form onSubmit={handleSubmit} className="space-y-4">
                  {error && <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-700 [.theme-dark_&]:text-amber-200">{error}</div>}
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[var(--ink-2)]">Full Name *</label>
                    <Input required value={form.customerName} onChange={(e) => setForm({ ...form, customerName: e.target.value })} placeholder="Your full name" />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[var(--ink-2)]">Email Address *</label>
                    <Input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@company.com" />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-[var(--ink-2)]">Phone *</label>
                      <Input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="01XXX-XXXXXX" />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-[var(--ink-2)]">WhatsApp</label>
                      <Input value={form.whatsapp} onChange={(e) => setForm({ ...form, whatsapp: e.target.value })} placeholder="Same as phone" />
                    </div>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[var(--ink-2)]">Company / Brand</label>
                    <Input value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} placeholder="Optional" />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[var(--ink-2)]">Notes / Domain Name</label>
                    <Textarea value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Your project goals or existing domain..." />
                  </div>
                  <Button type="submit" disabled={submitting} className="w-full">
                    {submitting ? 'Submitting...' : `Confirm Order ($${cartTotal} / ${formatBDT(cartTotal)})`}
                  </Button>
                  <Button type="button" variant="ghost" size="sm" className="w-full" onClick={() => setStep('cart')}>
                    Back to Cart
                  </Button>
                </form>
              )}

              {step === 'success' && confirmation && (
                <div className="rounded-2xl border border-emerald-500/35 bg-emerald-500/10 p-6 text-center">
                  <CheckCircle2 className="mx-auto mb-3 h-11 w-11 text-emerald-500" />
                  <h4 className="mb-1 font-display text-xl font-bold text-[var(--ink)]">Request Received!</h4>
                  <p className="mb-4 font-mono text-xs font-semibold text-emerald-700 [.theme-dark_&]:text-emerald-200">Ref: {confirmation.order.orderCode}</p>
                  <p className="mb-5 text-sm text-[var(--ink-2)]">
                    Estimated Total: <strong>${confirmation.order.total}</strong> &bull; <span className="font-mono text-[#038568]">BDT {formatBDT(confirmation.order.total)}</span>.
                    Our team will follow up with your itemized invoice.
                  </p>
                  <div className="flex flex-col gap-2.5">
                    <Button onClick={() => handleCopy(summaryText, 'Order summary')}>
                      <Copy className="h-4 w-4" /> Copy Order Message
                    </Button>
                    <Button variant="secondary" onClick={() => handleCopy(settings.whatsappNumber, 'WhatsApp')}>
                      <Copy className="h-4 w-4" /> Copy WA: {settings.whatsappNumber}
                    </Button>
                    <Button asChild variant="secondary">
                      <a href={waHref} target="_blank" rel="noopener noreferrer">
                        <MessageCircle className="h-4 w-4 text-[var(--accent-icon)]" /> Open WhatsApp
                      </a>
                    </Button>
                    <Button asChild variant="ghost" size="sm">
                      <a href={mailHref}>
                        <Mail className="h-4 w-4" /> Open Email Copy
                      </a>
                    </Button>
                  </div>
                </div>
              )}
            </div>

            {step === 'cart' && cart.length > 0 && (
              <div className="border-t border-[var(--border)] bg-[var(--bg-soft)] px-6 py-5">
                <div className="mb-3 flex items-baseline justify-between">
                  <span className="text-sm text-[var(--ink-muted)]">Estimated Total</span>
                  <div className="text-right">
                    <div className="font-display text-2xl font-bold text-[var(--ink)]">${cartTotal}</div>
                    <div className="mt-1 inline-flex items-center gap-1 rounded bg-[#04B28F]/10 px-2 py-0.5 font-mono text-[11px] font-semibold text-[var(--accent-text)]">
                      <span>BDT</span> {formatBDT(cartTotal)}
                    </div>
                  </div>
                </div>
                <Button className="w-full" onClick={() => setStep('checkout')}>
                  Proceed to Order Request <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
