'use client';

import React, { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { prefersReducedMotion } from '@/lib/motion/gsapConfig';
import { CinematicIntro } from './CinematicIntro';

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;

/**
 * In-memory per-document flag: resets on every full browser load/refresh,
 * while preventing replay during client-side Next.js route transitions.
 */
let hasCompletedIntroInDocument = false;

export const IntroWrapper = ({ children }: { children: React.ReactNode }) => {
  const pathname = usePathname();
  const isHomepage = pathname === '/';

  const [showIntro, setShowIntro] = useState<boolean>(false);

  useIsomorphicLayoutEffect(() => {
    if (!isHomepage || hasCompletedIntroInDocument || prefersReducedMotion()) {
      document.documentElement.removeAttribute('data-intro-pending');
      setShowIntro(false);
      return;
    }

    setShowIntro(true);
  }, [isHomepage]);

  const handleEnter = useCallback(() => {
    hasCompletedIntroInDocument = true;
    document.documentElement.removeAttribute('data-intro-pending');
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
