'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import { prefersReducedMotion } from '@/lib/motion/gsapConfig';

const CinematicIntro = dynamic(
  () => import('./CinematicIntro').then((m) => m.CinematicIntro),
  { ssr: false }
);

/**
 * Restored STROVYN cinematic intro on homepage loads.
 * - Plays on every initial visit, normal refresh, hard refresh, and new tab.
 * - Never replays during ordinary internal client-side navigation (evaluated once per RootLayout mount).
 * - Never blocks Hero image loading, hydration, or navigation.
 * - Automatically bypassed when `prefers-reduced-motion: reduce` is active.
 */
export const IntroWrapper = ({ children }: { children: React.ReactNode }) => {
  const pathname = usePathname();
  const [showIntro, setShowIntro] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const hasEvaluatedRef = useRef(false);

  useEffect(() => {
    if (hasEvaluatedRef.current) return;
    hasEvaluatedRef.current = true;

    if (
      pathname !== '/' ||
      prefersReducedMotion() ||
      typeof window === 'undefined'
    ) {
      return;
    }

    const mobile = window.innerWidth < 768;
    const rafId = window.requestAnimationFrame(() => {
      setIsMobile(mobile);
      setShowIntro(true);
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [pathname]);

  const handleEnter = useCallback(() => {
    setShowIntro(false);
  }, []);

  return (
    <>
      {showIntro && <CinematicIntro onEnter={handleEnter} isMobile={isMobile} />}
      {children}
    </>
  );
};

export default IntroWrapper;
