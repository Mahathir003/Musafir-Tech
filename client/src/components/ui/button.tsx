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
        default:
          'btn-sheen bg-[#FF5500] text-white shadow-[0_8px_28px_rgba(255,85,0,0.3)] hover:bg-[#FF7733] hover:shadow-[0_14px_36px_rgba(255,85,0,0.42)] hover:-translate-y-0.5',
        secondary:
          'bg-[#0D1524] text-white border border-[#2C3C55] hover:border-[#FF5500]/60 hover:bg-[#142038] hover:-translate-y-0.5',
        outline:
          'bg-transparent text-white border border-[#1E293B] hover:border-[#FF5500] hover:bg-[#FF5500]/10',
        ghost:
          'bg-transparent text-[#94A3B8] hover:text-white hover:bg-white/5',
        destructive:
          'bg-red-500/15 text-red-300 border border-red-500/30 hover:bg-red-500 hover:text-white',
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
