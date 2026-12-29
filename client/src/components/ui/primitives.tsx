'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-[#1E293B] bg-[#0D1524]/90 backdrop-blur-md transition-all duration-300 hover:border-[#FF5500]/40 hover:shadow-[0_24px_60px_rgba(0,0,0,0.5)]',
        className
      )}
      {...props}
    />
  );
}

export function Badge({
  className,
  variant = 'default',
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & { variant?: 'default' | 'accent' | 'success' | 'muted' }) {
  const styles = {
    default: 'bg-[#060B14] border-[#1E293B] text-[#94A3B8]',
    accent: 'bg-[#FF5500]/15 border-[#FF5500]/40 text-[#FF7733]',
    success: 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300',
    muted: 'bg-white/5 border-white/10 text-slate-300',
  };
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-widest',
        styles[variant],
        className
      )}
      {...props}
    />
  );
}

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        'flex h-11 w-full rounded-xl border border-[#1E293B] bg-[#060B14] px-4 py-2 text-sm text-white placeholder:text-[#64748B] outline-none transition-all focus:border-[#FF5500] focus:ring-2 focus:ring-[#FF5500]/20',
        className
      )}
      {...props}
    />
  )
);
Input.displayName = 'Input';

export const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className, ...props }, ref) => (
    <textarea
      ref={ref}
      className={cn(
        'flex min-h-[110px] w-full resize-y rounded-xl border border-[#1E293B] bg-[#060B14] px-4 py-3 text-sm text-white placeholder:text-[#64748B] outline-none transition-all focus:border-[#FF5500] focus:ring-2 focus:ring-[#FF5500]/20',
        className
      )}
      {...props}
    />
  )
);
Textarea.displayName = 'Textarea';

export const Select = React.forwardRef<HTMLSelectElement, React.SelectHTMLAttributes<HTMLSelectElement>>(
  ({ className, ...props }, ref) => (
    <select
      ref={ref}
      className={cn(
        'flex h-11 w-full rounded-xl border border-[#1E293B] bg-[#060B14] px-3.5 py-2 text-sm text-white outline-none transition-all focus:border-[#FF5500] focus:ring-2 focus:ring-[#FF5500]/20',
        className
      )}
      {...props}
    />
  )
);
Select.displayName = 'Select';
