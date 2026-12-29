import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const USD_TO_BDT = 120;

export function formatBDT(usd: number): string {
  return `৳${Math.round((Number(usd) || 0) * USD_TO_BDT).toLocaleString('en-US')}`;
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fallback below
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

export function buildWhatsAppUrl(phoneRaw?: string, messageText = ''): string {
  const digits = String(phoneRaw || '+8801779326282').replace(/[^0-9]/g, '');
  const intl = digits.startsWith('0') ? `88${digits}` : digits;
  const base = `https://api.whatsapp.com/send?phone=${intl}`;
  return messageText ? `${base}&text=${encodeURIComponent(messageText)}` : base;
}
