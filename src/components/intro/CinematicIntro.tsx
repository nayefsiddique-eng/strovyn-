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
 * Oversized typographic STROVYN studio reveal (~2.0s total).
 * Plays on full homepage load/refresh, dismissible via Escape,
 * bypassed automatically for prefers-reduced-motion.
 */
export function CinematicIntro({ onEnter }: CinematicIntroProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const cameraRef = useRef<HTMLDivElement>(null);
  const streakRef = useRef<HTMLDivElement>(null);
  const wordmarkRef = useRef<HTMLDivElement>(null);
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
    document.documentElement.dataset.strovynIntroState = 'exiting';

    const container = containerRef.current;
    if (instant || !container || prefersReducedMotion()) {
      onEnterRef.current();
      return;
    }

    gsap.to(container, {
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

    document.documentElement.classList.remove('strovyn-intro-active');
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

      // 1. Fine crimson light streak crosses the architectural canvas
      tl.fromTo(
        streakRef.current,
        { scaleX: 0, opacity: 0 },
        { scaleX: 1, opacity: 1, duration: 0.35, ease: 'power3.out' }
      )
        // 2. Oversized STROVYN wordmark masked reveal
        .fromTo(
          wordmarkRef.current,
          { clipPath: 'inset(0% 50% 0% 50%)', opacity: 0.3 },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            opacity: 1,
            duration: 0.45,
            ease: 'power4.out',
          },
          '-=0.18'
        )
        // 3. Subtle cinematic camera push-in (wordmark stays fully within viewport)
        .fromTo(
          cameraRef.current,
          { scale: 0.95 },
          { scale: 1.01, duration: 0.85, ease: 'power2.out' },
          '-=0.45'
        )
        // 4. Crimson rule + subtle tagline settle
        .fromTo(
          ruleRef.current,
          { scaleX: 0 },
          { scaleX: 1, duration: 0.28, ease: 'power2.out' },
          '-=0.5'
        )
        .fromTo(
          subtitleRef.current,
          { y: 6, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.28, ease: 'power2.out' },
          '-=0.4'
        )
        // 5. Brief settle (~1.5s total with exit fade)
        .to({}, { duration: 0.18 });
    }, container);

    const safetyTimer = window.setTimeout(() => dismiss(true), 2200);

    return () => {
      window.clearTimeout(safetyTimer);
      ctx.revert();
    };
  }, [dismiss]);

  return (
    <div
      ref={containerRef}
      role="dialog"
      aria-modal="true"
      aria-label="Strovyn Painting Co. introduction"
      data-testid="cinematic-intro"
      onClick={() => dismiss(true)}
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#F5F3EF] dark:bg-[#0A0A0A] text-[#20211F] dark:text-white px-6 sm:px-10 select-none overflow-hidden cursor-pointer"
    >
      {/* Subtle architectural grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.07] dark:opacity-[0.06]"
        style={{
          backgroundImage:
            'linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)',
          backgroundSize: '72px 72px',
        }}
      />

      {/* Restrained crimson radial depth */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(204,0,0,0.08)_0%,rgba(245,243,239,0)_60%)] dark:bg-[radial-gradient(circle_at_center,rgba(204,0,0,0.14)_0%,rgba(10,10,10,0)_60%)]"
      />

      <div
        ref={cameraRef}
        className="relative z-10 flex flex-col items-center text-center max-w-4xl w-full origin-center px-4"
      >
        <div
          ref={streakRef}
          aria-hidden="true"
          className="w-full max-w-md h-[1px] bg-gradient-to-r from-transparent via-[#CC0000] to-transparent origin-center mb-6 sm:mb-8"
        />

        <div ref={wordmarkRef} className="w-full flex justify-center">
          <span className="font-display uppercase text-[clamp(3.75rem,15.5vw,9.75rem)] leading-[0.88] tracking-[0.03em] text-[#20211F] dark:text-white">
            STROVYN
          </span>
        </div>

        <div
          ref={ruleRef}
          aria-hidden="true"
          className="w-20 sm:w-28 h-[2px] bg-[#CC0000] origin-center mt-5 sm:mt-6 mb-4"
        />

        <p
          ref={subtitleRef}
          className="font-mono text-[10px] sm:text-xs uppercase tracking-[0.32em] text-[#67645F] dark:text-zinc-300"
        >
          PAINTING CO. &middot; ADELAIDE
        </p>
      </div>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          dismiss(true);
        }}
        aria-label="Skip intro"
        className="absolute bottom-[72px] right-6 z-20 px-3.5 py-2 border border-black/20 dark:border-white/25 hover:border-[#CC0000] dark:hover:border-[#CC0000] bg-[#F5F3EF]/85 dark:bg-[#0A0A0A]/85 font-mono text-[10px] uppercase tracking-[0.18em] text-[#20211F] dark:text-zinc-200 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CC0000]"
      >
        Skip Intro
      </button>
    </div>
  );
}

export default CinematicIntro;
