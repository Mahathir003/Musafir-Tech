'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-[var(--border)] bg-[var(--card)] backdrop-blur-md transition-all duration-300 hover:border-[#04B28F]/45 hover:shadow-[var(--card-hover-shadow)]',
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
    default: 'bg-[var(--badge-default-bg)] border-[var(--border)] text-[var(--badge-default-text)]',
    accent: 'bg-[var(--accent-soft-bg)] border-[var(--accent-soft-border)] text-[var(--accent-text)]',
    success: 'bg-emerald-500/15 border-emerald-500/35 text-emerald-600 [.theme-dark_&]:text-emerald-300',
    muted: 'bg-[var(--badge-muted-bg)] border-[var(--border)] text-[var(--badge-muted-text)]',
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
        'flex h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--input-bg)] px-4 py-2 text-sm text-[var(--ink)] placeholder:text-[var(--input-placeholder)] outline-none transition-all focus:border-[#04B28F] focus:ring-2 focus:ring-[#04B28F]/20',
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
        'flex min-h-[110px] w-full resize-y rounded-xl border border-[var(--border)] bg-[var(--input-bg)] px-4 py-3 text-sm text-[var(--ink)] placeholder:text-[var(--input-placeholder)] outline-none transition-all focus:border-[#04B28F] focus:ring-2 focus:ring-[#04B28F]/20',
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
        'flex h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--input-bg)] px-3.5 py-2 text-sm text-[var(--ink)] outline-none transition-all focus:border-[#04B28F] focus:ring-2 focus:ring-[#04B28F]/20',
        className
      )}
      {...props}
    />
  )
);
Select.displayName = 'Select';
