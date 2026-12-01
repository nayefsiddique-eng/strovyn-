'use client';

import React, { useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import {
  ensureGsapRegistered,
  gsap,
  prefersReducedMotion,
} from '@/lib/motion/gsapConfig';

export interface CinematicIntroProps {
  onEnter: () => void;
}

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;

/**
 * Lightweight, painting-studio STROVYN wordmark opening.
 * Plays smoothly for ~1.6s on initial homepage load, skips immediately for
 * reduced-motion users, and transitions cleanly into the Hero.
 */
export function CinematicIntro({ onEnter }: CinematicIntroProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const badgeRef = useRef<HTMLDivElement>(null);
  const ruleRef = useRef<HTMLDivElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const isExitingRef = useRef(false);
  const onEnterRef = useRef(onEnter);

  useEffect(() => {
    onEnterRef.current = onEnter;
  }, [onEnter]);

  const dismiss = useCallback((instant = false) => {
    if (isExitingRef.current && !instant) return;
    isExitingRef.current = true;

    const container = containerRef.current;
    if (instant || !container || prefersReducedMotion()) {
      onEnterRef.current();
      return;
    }

    gsap.to(container, {
      yPercent: -6,
      opacity: 0,
      duration: 0.45,
      ease: 'power3.inOut',
      onComplete: () => onEnterRef.current(),
    });
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        dismiss(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [dismiss]);

  useIsomorphicLayoutEffect(() => {
    if (prefersReducedMotion()) {
      onEnterRef.current();
      return;
    }

    ensureGsapRegistered();
    const container = containerRef.current;
    if (!container) {
      onEnterRef.current();
      return;
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => dismiss(false),
      });

      tl.fromTo(
        badgeRef.current,
        { y: 18, opacity: 0, scale: 0.96 },
        { y: 0, opacity: 1, scale: 1, duration: 0.55, ease: 'power3.out' }
      )
        .fromTo(
          ruleRef.current,
          { scaleX: 0 },
          { scaleX: 1, duration: 0.45, ease: 'power2.inOut' },
          '-=0.2'
        )
        .fromTo(
          subtitleRef.current,
          { y: 8, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.4, ease: 'power2.out' },
          '-=0.2'
        )
        .to({}, { duration: 0.45 });
    }, container);

    // Hard safety fallback in case timers or animations stall
    const safetyTimer = window.setTimeout(() => dismiss(true), 3200);

    return () => {
      window.clearTimeout(safetyTimer);
      ctx.revert();
    };
  }, [dismiss]);

  return (
    <div
      ref={containerRef}
      role="dialog"
      aria-label="Strovyn Painting Co. introduction"
      data-testid="cinematic-intro"
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#F7F5F2] dark:bg-[#131211] text-[#161413] dark:text-[#F5F3EF] px-6 select-none"
    >
      <button
        type="button"
        onClick={() => dismiss(true)}
        className="absolute top-6 right-6 font-mono text-[11px] uppercase tracking-[0.22em] text-[#65625D] dark:text-[#A19E97] hover:text-[#A70401] dark:hover:text-[#F43125] border border-[#E2DFDA] dark:border-[#2F2D27] px-3.5 py-1.5 transition-colors"
      >
        Skip
      </button>

      <div className="flex flex-col items-center text-center max-w-lg">
        <div
          ref={badgeRef}
          className="inline-flex items-center justify-center bg-[#A70401] text-white font-display text-4xl sm:text-6xl uppercase tracking-[-0.02em] px-6 py-2.5 leading-none mb-6 shadow-sm"
        >
          STROVYN
        </div>

        <div
          ref={ruleRef}
          className="w-28 h-[2px] bg-[#A70401] dark:bg-[#F43125] origin-center mb-4"
        />

        <p
          ref={subtitleRef}
          className="font-mono text-[11px] sm:text-xs uppercase tracking-[0.28em] text-[#65625D] dark:text-[#A19E97]"
        >
          Adelaide Residential &amp; Commercial Painters
        </p>
      </div>
    </div>
  );
}

export default CinematicIntro;
