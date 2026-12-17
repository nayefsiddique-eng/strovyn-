'use client';

import React, { useEffect, useRef, useState } from 'react';

export interface CinematicIntroProps {
  onEnter: () => void;
}

/**
 * Lightweight, non-blocking studio signature accent (~900ms).
 * Uses pointer-events-none so the hero, CTA, and navigation are immediately
 * interactive without any modal or full-screen overlay.
 */
export function CinematicIntro({ onEnter }: CinematicIntroProps) {
  const [fading, setFading] = useState(false);
  const onEnterRef = useRef(onEnter);

  useEffect(() => {
    onEnterRef.current = onEnter;
  }, [onEnter]);

  useEffect(() => {
    const fadeTimer = window.setTimeout(() => setFading(true), 650);
    const doneTimer = window.setTimeout(() => onEnterRef.current(), 950);
    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(doneTimer);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      data-testid="cinematic-intro"
      className={`pointer-events-none fixed inset-x-0 top-0 z-[60] transition-opacity duration-300 ${
        fading ? 'opacity-0' : 'opacity-100'
      }`}
    >
      <div className="h-[2px] w-full bg-[#CC0000] origin-left motion-safe:animate-[fadeIn_0.45s_ease-out_both]" />
    </div>
  );
}

export default CinematicIntro;
