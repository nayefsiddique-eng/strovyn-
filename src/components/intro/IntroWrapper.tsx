'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { prefersReducedMotion } from '@/lib/motion/gsapConfig';
import { CinematicIntro } from './CinematicIntro';

const INTRO_SESSION_KEY = 'strovyn_intro_seen_v1';

export const IntroWrapper = ({ children }: { children: React.ReactNode }) => {
  const pathname = usePathname();
  const [showIntro, setShowIntro] = useState(false);

  useEffect(() => {
    if (pathname !== '/') return;
    if (prefersReducedMotion()) return;
    try {
      if (window.sessionStorage.getItem(INTRO_SESSION_KEY) === '1') {
        return;
      }
      window.sessionStorage.setItem(INTRO_SESSION_KEY, '1');
      setShowIntro(true);
    } catch {
      // If sessionStorage is blocked, skip rather than blocking navigation repeatedly
    }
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
