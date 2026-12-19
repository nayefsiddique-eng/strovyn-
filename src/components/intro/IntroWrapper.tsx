'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import { prefersReducedMotion } from '@/lib/motion/gsapConfig';

const INTRO_SESSION_KEY = 'strovyn-intro-seen';

const CinematicIntro = dynamic(
  () => import('./CinematicIntro').then((m) => m.CinematicIntro),
  { ssr: false }
);

/**
 * Restored non-blocking STROVYN cinematic intro on homepage loads.
 * - Plays once per browsing session (or when `?intro=1` is passed).
 * - Never replays on internal route navigation.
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

    const params = new URLSearchParams(window.location.search);
    const forceIntro = params.get('intro') === '1';

    try {
      if (!forceIntro && window.sessionStorage.getItem(INTRO_SESSION_KEY) === '1') {
        return;
      }
      window.sessionStorage.setItem(INTRO_SESSION_KEY, '1');
    } catch {
      // Ignore storage access errors in restricted browsing modes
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
