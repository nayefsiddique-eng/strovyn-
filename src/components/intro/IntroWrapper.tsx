'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { prefersReducedMotion } from '@/lib/motion/gsapConfig';
import { CinematicIntro } from './CinematicIntro';

/**
 * Plays the cinematic intro on every full homepage load or browser refresh,
 * while skipping replay on ordinary client-side internal navigation back to `/`.
 */
export const IntroWrapper = ({ children }: { children: React.ReactNode }) => {
  const pathname = usePathname();
  const [showIntro, setShowIntro] = useState(false);
  const hasEvaluatedInitialLoadRef = useRef(false);

  useEffect(() => {
    if (hasEvaluatedInitialLoadRef.current) {
      return;
    }
    hasEvaluatedInitialLoadRef.current = true;

    if (pathname !== '/') return;
    if (prefersReducedMotion()) return;

    setShowIntro(true);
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
