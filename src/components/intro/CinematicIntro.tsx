'use client';

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

export interface CinematicIntroProps {
  onEnter: () => void;
}

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;

function isReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}

/**
 * Oversized typographic STROVYN studio reveal (~1.5s total) using pure
 * GPU-composited CSS transforms and opacity (no GSAP or layout-thrashing
 * clip-path animations). Plays on full homepage load/refresh, dismissible
 * via Escape or Skip Intro, bypassed automatically for prefers-reduced-motion.
 */
export function CinematicIntro({ onEnter }: CinematicIntroProps) {
  const [exiting, setExiting] = useState(false);
  const isExitingRef = useRef(false);
  const exitTimerRef = useRef<number | null>(null);
  const onEnterRef = useRef(onEnter);

  useEffect(() => {
    onEnterRef.current = onEnter;
  }, [onEnter]);

  const dismiss = useCallback((instant = false) => {
    if (isExitingRef.current && !instant) return;
    isExitingRef.current = true;
    document.documentElement.dataset.strovynIntroState = 'exiting';

    if (exitTimerRef.current !== null) {
      window.clearTimeout(exitTimerRef.current);
      exitTimerRef.current = null;
    }

    if (instant || isReducedMotion()) {
      onEnterRef.current();
      return;
    }

    setExiting(true);
    exitTimerRef.current = window.setTimeout(() => {
      onEnterRef.current();
    }, 420);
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
    if (isReducedMotion()) {
      onEnterRef.current();
      return;
    }

    document.documentElement.classList.remove('strovyn-intro-active');

    const playTimer = window.setTimeout(() => dismiss(false), 1150);
    const safetyTimer = window.setTimeout(() => dismiss(true), 2200);

    return () => {
      window.clearTimeout(playTimer);
      window.clearTimeout(safetyTimer);
      if (exitTimerRef.current !== null) {
        window.clearTimeout(exitTimerRef.current);
      }
    };
  }, [dismiss]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Strovyn Painting Co. introduction"
      data-testid="cinematic-intro"
      onClick={() => dismiss(true)}
      className={`fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#F5F3EF] dark:bg-[#0A0A0A] text-[#20211F] dark:text-white px-6 sm:px-10 select-none overflow-hidden cursor-pointer transition-opacity duration-[420ms] ease-in-out ${
        exiting ? 'opacity-0' : 'opacity-100'
      }`}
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
        className="relative z-10 flex flex-col items-center text-center max-w-4xl w-full origin-center px-4"
        style={{ animation: 'introCameraIn 950ms cubic-bezier(0.22,1,0.36,1) both' }}
      >
        <div
          aria-hidden="true"
          className="w-full max-w-md h-[1px] bg-gradient-to-r from-transparent via-[#CC0000] to-transparent origin-center mb-6 sm:mb-8"
          style={{ animation: 'introStreakIn 350ms cubic-bezier(0.22,1,0.36,1) both' }}
        />

        <div
          className="w-full flex justify-center"
          style={{ animation: 'introWordmarkIn 450ms cubic-bezier(0.16,1,0.3,1) 120ms both' }}
        >
          <span className="font-display uppercase text-[clamp(3.75rem,15.5vw,9.75rem)] leading-[0.88] tracking-[0.03em] text-[#20211F] dark:text-white">
            STROVYN
          </span>
        </div>

        <div
          aria-hidden="true"
          className="w-20 sm:w-28 h-[2px] bg-[#CC0000] origin-center mt-5 sm:mt-6 mb-4"
          style={{ animation: 'introStreakIn 280ms ease-out 320ms both' }}
        />

        <p
          className="font-mono text-[10px] sm:text-xs uppercase tracking-[0.32em] text-[#67645F] dark:text-zinc-300"
          style={{ animation: 'introSubIn 280ms ease-out 380ms both' }}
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
