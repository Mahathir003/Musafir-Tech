'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useSpring, useInView } from 'framer-motion';

/* Top razor-thin glowing scroll progress hairline */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 180, damping: 28, restDelta: 0.001 });
  return (
    <motion.div
      style={{ scaleX }}
      className="fixed left-0 right-0 top-0 z-[120] h-[2.5px] origin-left bg-gradient-to-r from-[#FF5500] via-[#FF7733] to-[#FF9B5A] shadow-[0_0_14px_rgba(255,85,0,0.75)]"
      aria-hidden="true"
    />
  );
}

/* Luxury Framer Motion scroll-reveal wrapper */
export function Reveal({
  children,
  className = '',
  delay = 0,
  y = 28,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{ duration: 0.65, delay, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/* Animated count-up statistic triggered on viewport entry */
export function CountUp({
  end,
  prefix = '',
  suffix = '',
  duration = 1200,
}: {
  end: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
}) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const [val, setVal] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const start = performance.now();
    let raf = 0;
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      setVal(Math.round((1 - Math.pow(1 - t, 3)) * end));
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [inView, end, duration]);

  return (
    <span ref={ref}>
      {prefix}
      {val}
      {suffix}
    </span>
  );
}

/* Infinite classy capabilities marquee */
export function MarqueeStrip({ items }: { items: string[] }) {
  const doubled = [...items, ...items];
  return (
    <div className="overflow-hidden border-y border-[#1E293B] bg-[#0D1524]/70 py-4 backdrop-blur-sm" aria-hidden="true">
      <div className="animate-marquee flex w-max items-center gap-10">
        {doubled.map((item, i) => (
          <div key={i} className="flex items-center gap-4 whitespace-nowrap font-display text-xs font-bold uppercase tracking-[0.18em] text-slate-300">
            <span className="h-1.5 w-1.5 rounded-full bg-[#FF5500]" />
            <span>{item}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
