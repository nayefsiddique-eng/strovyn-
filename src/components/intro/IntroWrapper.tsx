'use client';

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import { prefersReducedMotion } from '@/lib/motion/gsapConfig';

const CinematicIntro = dynamic(
  () => import('./CinematicIntro').then((m) => m.CinematicIntro),
  { ssr: false }
);

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;

/**
 * Plays the cinematic intro immediately on eligible first-visit homepage loads
 * (coordinated with the pre-paint `strovyn-intro-active` class in layout.tsx so
 * the homepage never flashes before the intro appears), and skips returning visits.
 */
export const IntroWrapper = ({ children }: { children: React.ReactNode }) => {
  const pathname = usePathname();
  const [showIntro, setShowIntro] = useState(false);
  const hasEvaluatedRef = useRef(false);

  useIsomorphicLayoutEffect(() => {
    if (hasEvaluatedRef.current) return;
    hasEvaluatedRef.current = true;

    const root = document.documentElement;
    const state = root.dataset.strovynIntroState;

    if (
      pathname !== '/' ||
      prefersReducedMotion() ||
      state === 'timed-out' ||
      state === 'completed' ||
      state !== 'eligible'
    ) {
      root.classList.remove('strovyn-intro-active');
      return;
    }

    root.dataset.strovynIntroState = 'intro-visible';
    setShowIntro(true);
  }, [pathname]);

  const handleEnter = useCallback(() => {
    const root = document.documentElement;
    root.dataset.strovynIntroState = 'completed';
    root.classList.remove('strovyn-intro-active');
    document.body.style.overflow = '';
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
