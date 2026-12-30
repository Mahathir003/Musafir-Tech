'use client';

import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl font-display text-sm font-semibold tracking-tight transition-all duration-200 cursor-pointer disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98]',
  {
    variants: {
      variant: {
        default: 'btn-sheen btn-brand-primary hover:-translate-y-0.5',
        secondary:
          'bg-[var(--btn-secondary-bg)] text-[var(--ink)] border border-[var(--border-strong)] hover:border-[#04B28F]/60 hover:bg-[var(--btn-secondary-hover)] hover:-translate-y-0.5',
        outline:
          'bg-transparent text-[var(--ink)] border border-[var(--border)] hover:border-[#04B28F] hover:bg-[#04B28F]/10',
        ghost:
          'bg-transparent text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--ghost-hover)]',
        destructive:
          'bg-red-500/15 text-red-500 border border-red-500/30 hover:bg-red-500 hover:text-white',
      },
      size: {
        default: 'h-11 px-5 py-2.5',
        sm: 'h-9 px-3.5 text-xs rounded-lg',
        lg: 'h-13 px-8 text-[15px] rounded-xl',
        icon: 'h-10 w-10 rounded-lg p-0',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    return <Comp ref={ref} className={cn(buttonVariants({ variant, size, className }))} {...props} />;
  }
);
Button.displayName = 'Button';
