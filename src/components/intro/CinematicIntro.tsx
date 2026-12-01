'use client';

import React, { useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import Image from 'next/image';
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
 * Original Marvel-inspired cinematic studio reveal for STROVYN Painting Co.
 * Duration ~1.75s, skips immediately on Escape, Skip button, or prefers-reduced-motion.
 */
export function CinematicIntro({ onEnter }: CinematicIntroProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const streakTopRef = useRef<HTMLDivElement>(null);
  const streakBottomRef = useRef<HTMLDivElement>(null);
  const plateRef = useRef<HTMLDivElement>(null);
  const sheenRef = useRef<HTMLDivElement>(null);
  const ruleRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLParagraphElement>(null);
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
      opacity: 0,
      scale: 1.02,
      duration: 0.42,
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

      // 1. Opening architectural light streaks
      tl.fromTo(
        [streakTopRef.current, streakBottomRef.current],
        { scaleX: 0, opacity: 0 },
        {
          scaleX: 1,
          opacity: 1,
          duration: 0.45,
          stagger: 0.08,
          ease: 'power3.out',
        }
      )
        // 2. Masked crimson STROVYN logo plate reveal
        .fromTo(
          plateRef.current,
          {
            clipPath: 'inset(0% 50% 0% 50%)',
            scale: 1.08,
            opacity: 0.4,
          },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            scale: 1,
            opacity: 1,
            duration: 0.52,
            ease: 'power4.out',
          },
          '-=0.22'
        )
        // 3. Crisp crimson-white light sweep across the logo plate
        .fromTo(
          sheenRef.current,
          { xPercent: -130, opacity: 0.9 },
          { xPercent: 230, opacity: 0, duration: 0.55, ease: 'power2.inOut' },
          '-=0.25'
        )
        // 4. Rule + brand moment lockup
        .fromTo(
          ruleRef.current,
          { scaleX: 0 },
          { scaleX: 1, duration: 0.35, ease: 'power2.out' },
          '-=0.35'
        )
        .fromTo(
          [titleRef.current, subtitleRef.current],
          { y: 10, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.35, stagger: 0.08, ease: 'power2.out' },
          '-=0.28'
        )
        // 5. Brief hold before clean resolve into hero
        .to({}, { duration: 0.32 });
    }, container);

    const safetyTimer = window.setTimeout(() => dismiss(true), 2600);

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
      aria-label="Strovyn Painting Co. brand introduction"
      data-testid="cinematic-intro"
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#0A0A0A] text-white px-6 select-none overflow-hidden"
    >
      {/* Subtle architectural grid lines */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.4) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.4) 1px, transparent 1px)',
          backgroundSize: '72px 72px',
        }}
      />

      {/* Crimson radial atmospheric glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(204,0,0,0.18)_0%,rgba(10,10,10,0)_60%)]"
      />

      <button
        type="button"
        data-testid="skip-intro-btn"
        aria-label="Skip brand introduction"
        onClick={() => dismiss(true)}
        className="absolute top-5 right-5 sm:top-7 sm:right-7 z-20 font-mono text-[11px] uppercase tracking-[0.22em] text-zinc-300 hover:text-white border border-white/20 hover:border-[#CC0000] bg-[#0A0A0A]/80 px-4 py-2 transition-colors cursor-pointer"
      >
        Skip Intro
      </button>

      <div ref={frameRef} className="relative z-10 flex flex-col items-center text-center max-w-xl w-full">
        {/* Top architectural light streak */}
        <div
          ref={streakTopRef}
          aria-hidden="true"
          className="w-48 sm:w-72 h-[1px] bg-gradient-to-r from-transparent via-[#CC0000] to-transparent origin-center mb-6"
        />

        {/* STROVYN Crimson Plate Reveal */}
        <div
          ref={plateRef}
          className="relative w-56 sm:w-72 aspect-[2.05/1] bg-[#CC0000] border border-white/20 shadow-[0_0_50px_rgba(204,0,0,0.35)] overflow-hidden mb-6"
        >
          <Image
            src="/images/strovyn-logo.png"
            alt="STROVYN"
            fill
            priority
            sizes="288px"
            className="object-cover object-center scale-[1.06]"
          />
          <div
            ref={sheenRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/45 to-transparent -skew-x-12"
          />
        </div>

        <div
          ref={ruleRef}
          aria-hidden="true"
          className="w-24 h-[2px] bg-[#CC0000] origin-center mb-4"
        />

        <p
          ref={titleRef}
          className="font-mono text-xs sm:text-sm uppercase tracking-[0.32em] text-white mb-1.5"
        >
          STROVYN PAINTING CO.
        </p>

        <p
          ref={subtitleRef}
          className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.24em] text-zinc-400"
        >
          Adelaide &middot; South Australia
        </p>

        {/* Bottom architectural light streak */}
        <div
          ref={streakBottomRef}
          aria-hidden="true"
          className="w-48 sm:w-72 h-[1px] bg-gradient-to-r from-transparent via-white/45 to-transparent origin-center mt-6"
        />
      </div>
    </div>
  );
}

export default CinematicIntro;
