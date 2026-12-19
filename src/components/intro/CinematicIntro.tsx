'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';

export interface CinematicIntroProps {
  onEnter: () => void;
  isMobile?: boolean;
}

function isReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}

/**
 * Restored STROVYN architectural studio reveal (~1.1s desktop / ~0.75s mobile)
 * using pure GPU-composited CSS transforms and opacity.
 * - Displays the official transparent STROVYN logo (light & dark variants).
 * - Never blocks Hero image preloading or page navigation (pointer-events-none backdrop).
 * - Accessible "Skip Intro" button + Escape key dismissal.
 */
export function CinematicIntro({ onEnter, isMobile = false }: CinematicIntroProps) {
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
    }, 340);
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

  useEffect(() => {
    if (isReducedMotion()) {
      onEnterRef.current();
      return;
    }

    const playDuration = isMobile ? 550 : 850;
    const safetyDuration = isMobile ? 1200 : 1600;

    const playTimer = window.setTimeout(() => dismiss(false), playDuration);
    const safetyTimer = window.setTimeout(() => dismiss(true), safetyDuration);

    return () => {
      window.clearTimeout(playTimer);
      window.clearTimeout(safetyTimer);
      if (exitTimerRef.current !== null) {
        window.clearTimeout(exitTimerRef.current);
      }
    };
  }, [dismiss, isMobile]);

  return (
    <div
      role="status"
      aria-label="Strovyn Painting Co. introduction"
      data-testid="cinematic-intro"
      className={`pointer-events-none fixed inset-0 z-[60] flex flex-col items-center justify-center bg-[#F5F3EF]/96 dark:bg-[#0A0A0A]/96 backdrop-blur-[2px] text-[#20211F] dark:text-white px-6 sm:px-10 select-none overflow-hidden transition-opacity duration-300 ease-out ${
        exiting ? 'opacity-0' : 'opacity-100'
      }`}
    >
      {/* Subtle architectural grid (desktop/tablet only for mobile lightness) */}
      {!isMobile && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.06] dark:opacity-[0.055]"
          style={{
            backgroundImage:
              'linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)',
            backgroundSize: '72px 72px',
          }}
        />
      )}

      {/* Restrained crimson radial depth (desktop/tablet) */}
      {!isMobile && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(204,0,0,0.08)_0%,rgba(245,243,239,0)_60%)] dark:bg-[radial-gradient(circle_at_center,rgba(204,0,0,0.14)_0%,rgba(10,10,10,0)_60%)]"
        />
      )}

      <div
        className="relative z-10 flex flex-col items-center text-center max-w-3xl w-full origin-center px-4"
        style={
          isMobile
            ? undefined
            : { animation: 'introCameraIn 750ms cubic-bezier(0.22,1,0.36,1) both' }
        }
      >
        <div
          aria-hidden="true"
          className="w-full max-w-xs sm:max-w-md h-[1px] bg-gradient-to-r from-transparent via-[#CC0000] to-transparent origin-center mb-6 sm:mb-8"
          style={{ animation: 'introStreakIn 300ms cubic-bezier(0.22,1,0.36,1) both' }}
        />

        <div
          className="w-full flex justify-center"
          style={{ animation: 'introWordmarkIn 380ms cubic-bezier(0.16,1,0.3,1) 80ms both' }}
        >
          <img
            src="/images/logo/strovyn-wordmark-light.png"
            alt="Strovyn Painting Co."
            width={420}
            height={64}
            className="block dark:hidden w-64 sm:w-80 md:w-[26rem] h-auto object-contain"
          />
          <img
            src="/images/logo/strovyn-wordmark-dark.png"
            alt="Strovyn Painting Co."
            width={420}
            height={64}
            className="hidden dark:block w-64 sm:w-80 md:w-[26rem] h-auto object-contain"
          />
        </div>

        <div
          aria-hidden="true"
          className="w-20 sm:w-28 h-[2px] bg-[#CC0000] origin-center mt-5 sm:mt-6 mb-4"
          style={{ animation: 'introStreakIn 240ms ease-out 220ms both' }}
        />

        <p
          className="font-mono text-[10px] sm:text-xs uppercase tracking-[0.28em] text-[#67645F] dark:text-zinc-300"
          style={{ animation: 'introSubIn 240ms ease-out 260ms both' }}
        >
          ADELAIDE &middot; SOUTH AUSTRALIA
        </p>
      </div>

      <button
        type="button"
        onClick={() => dismiss(true)}
        aria-label="Skip intro"
        className="pointer-events-auto absolute bottom-6 right-6 z-20 px-3.5 py-2 border border-black/20 dark:border-white/25 hover:border-[#CC0000] dark:hover:border-[#CC0000] bg-[#F5F3EF]/90 dark:bg-[#0A0A0A]/90 font-mono text-[10px] uppercase tracking-[0.18em] text-[#20211F] dark:text-zinc-200 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CC0000]"
      >
        Skip Intro
      </button>
    </div>
  );
}

export default CinematicIntro;
