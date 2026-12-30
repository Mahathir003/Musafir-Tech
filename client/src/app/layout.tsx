import type { Metadata } from 'next';
import './globals.css';
import AppShell from '@/components/AppShell';

export const metadata: Metadata = {
  title: 'Musafir Tech — Full-Stack Websites Crafted to Impress & Sell',
  description:
    'Musafir Tech builds complete, ready-to-use full-stack websites with Next.js, Express, MongoDB, Better Auth RBAC, and Gemini AI. Transparent USD & BDT pricing.',
  icons: { icon: '/images/logo-musafir.svg' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-white text-[#0F172A] antialiased">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
