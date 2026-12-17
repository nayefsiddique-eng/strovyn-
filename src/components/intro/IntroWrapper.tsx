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
 * Non-blocking studio reveal accent on desktop homepage loads.
 * Hero, primary CTA, and navigation remain immediately visible and interactive.
 * Skipped on mobile (< 768px) and when prefers-reduced-motion is enabled.
 */
export const IntroWrapper = ({ children }: { children: React.ReactNode }) => {
  const pathname = usePathname();
  const [showIntro, setShowIntro] = useState(false);
  const hasEvaluatedRef = useRef(false);

  useEffect(() => {
    if (hasEvaluatedRef.current) return;
    hasEvaluatedRef.current = true;

    if (
      pathname !== '/' ||
      prefersReducedMotion() ||
      typeof window === 'undefined' ||
      window.innerWidth < 768
    ) {
      return;
    }

    const rafId = window.requestAnimationFrame(() => setShowIntro(true));
    return () => window.cancelAnimationFrame(rafId);
  }, [pathname]);

  const handleEnter = useCallback(() => {
    setShowIntro(false);
  }, []);

  return (
    <>
      {showIntro && <CinematicIntro onEnter={handleEnter} />}
      {children}
    </>
  );
};

export default IntroWrapper;
