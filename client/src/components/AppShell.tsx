'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';
import { AppProvider, useApp } from '@/context/AppContext';
import { ScrollProgress } from './Motion';
import Navbar from './Navbar';
import Footer from './Footer';
import CartDrawer from './CartDrawer';
import ProjectModal from './ProjectModal';
import FloatingChatWidget from './ChatWidget';

function InnerShell({ children }: { children: React.ReactNode }) {
  const { toast } = useApp();
  const pathname = usePathname();
  const isAdminRoute = pathname?.startsWith('/admin');

  return (
    <div
      className={`flex min-h-screen flex-col transition-colors duration-200 ${
        isAdminRoute ? 'theme-dark bg-[#060B14] text-white' : 'bg-white text-[#0F172A]'
      }`}
    >
      <ScrollProgress />
      <Navbar />
      <div className="flex-1">{children}</div>
      <Footer />
      <CartDrawer />
      <ProjectModal />
      {!isAdminRoute && <FloatingChatWidget />}

      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: -12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8 }}
            className="fixed right-6 top-24 z-[300] flex items-center gap-2.5 rounded-xl border border-[#04B28F]/50 bg-[var(--card)] px-4 py-3 text-sm font-medium text-[var(--ink)] shadow-2xl backdrop-blur-xl"
          >
            <CheckCircle2 className="h-4 w-4 text-[#04B28F]" />
            <span>{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <AppProvider>
      <InnerShell>{children}</InnerShell>
    </AppProvider>
  );
}
