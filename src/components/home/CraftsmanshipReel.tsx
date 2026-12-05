'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { Pause, Play } from 'lucide-react';

interface ReelFrame {
  src: string;
  alt: string;
  caption: string;
  motionClass: string;
}

const REEL_FRAMES: ReelFrame[] = [
  {
    src: '/images/painting/brushwork-trim-craftsmanship.jpg',
    alt: 'Painter cutting a crisp white satin enamel edge along a timber window frame',
    caption: 'Hand-Cut Precision — Adelaide, SA',
    motionClass: 'scale-[1.06] translate-x-[-1%] translate-y-[-0.5%]',
  },
  {
    src: '/images/painting/heritage-plaster-prep.jpg',
    alt: 'Surface preparation and heritage plaster repair prior to priming and finishing',
    caption: 'Substrate & Plaster Preparation',
    motionClass: 'scale-[1.07] translate-x-[1%] translate-y-[0.5%]',
  },
  {
    src: '/images/painting/painter-interior-roller.jpg',
    alt: 'Interior roller application achieving an even, stipple-free architectural finish',
    caption: 'Uniform Low-Sheen Coverage',
    motionClass: 'scale-[1.06] translate-x-[-0.8%] translate-y-[0.8%]',
  },
  {
    src: '/images/architectural-paint-swatch.jpg',
    alt: 'Architectural paint colour swatch inspected under natural South Australian light',
    caption: 'Natural Daylight Colour Testing',
    motionClass: 'scale-[1.07] translate-x-[0.8%] translate-y-[-0.8%]',
  },
  {
    src: '/images/projects/adelaide-luxury-residence/living-dining-2.jpg',
    alt: 'Completed Adelaide residence living and dining space under natural daylight',
    caption: 'Completed Adelaide Residence',
    motionClass: 'scale-[1.05] translate-x-[0%] translate-y-[-0.5%]',
  },
];

export const CraftsmanshipReel: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [isInView, setIsInView] = useState(false);
  const [hasEnteredView, setHasEnteredView] = useState(false);
  const [isUserPaused, setIsUserPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [kenBurnsActive, setKenBurnsActive] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = () => setReducedMotion(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInView(entry.isIntersecting);
        if (entry.isIntersecting) {
          setHasEnteredView(true);
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const isPlaying = isInView && !isUserPaused && !reducedMotion;

  useEffect(() => {
    if (!isPlaying) {
      setKenBurnsActive(false);
      return;
    }
    setKenBurnsActive(false);
    const raf = requestAnimationFrame(() => setKenBurnsActive(true));
    const timer = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % REEL_FRAMES.length);
    }, 4800);
    return () => {
      cancelAnimationFrame(raf);
      window.clearInterval(timer);
    };
  }, [isPlaying, activeIdx]);

  const currentFrame = REEL_FRAMES[activeIdx] ?? REEL_FRAMES[0];

  return (
    <div
      ref={containerRef}
      data-testid="craftsmanship-reel"
      className="relative aspect-[4/5] sm:aspect-[16/10] w-full rounded-xl overflow-hidden border border-black/10 dark:border-white/10 bg-[#141414]"
    >
      {REEL_FRAMES.map((frame, idx) => {
        // Lazy-mount subsequent frames only after the reel enters the viewport
        if (idx > 0 && !hasEnteredView) return null;
        const isActive = idx === activeIdx;
        return (
          <div
            key={frame.src}
            aria-hidden={!isActive}
            className={`absolute inset-0 transition-opacity duration-1000 ease-out ${
              isActive ? 'opacity-100 z-[1]' : 'opacity-0 z-0 pointer-events-none'
            }`}
          >
            <Image
              src={frame.src}
              alt={frame.alt}
              fill
              loading="lazy"
              quality={85}
              sizes="(max-width: 1024px) 100vw, 40vw"
              className={`object-cover object-center transition-transform duration-[4800ms] ease-linear ${
                isActive && kenBurnsActive && !reducedMotion
                  ? frame.motionClass
                  : 'scale-100 translate-x-0 translate-y-0'
              }`}
            />
          </div>
        );
      })}

      <div className="absolute inset-0 z-[2] bg-gradient-to-t from-black/80 via-black/15 to-black/20 pointer-events-none" />

      {/* Top Caption & Play/Pause Control */}
      <div className="absolute top-3.5 left-3.5 right-3.5 z-[3] flex items-center justify-between gap-2">
        <span className="bg-[#0A0A0A]/80 border border-white/15 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-200 backdrop-blur-sm">
          Craftsmanship Reel &middot; {String(activeIdx + 1).padStart(2, '0')}/{String(REEL_FRAMES.length).padStart(2, '0')}
        </span>

        {!reducedMotion && (
          <button
            type="button"
            onClick={() => setIsUserPaused((p) => !p)}
            aria-pressed={isUserPaused}
            aria-label={isUserPaused ? 'Play craftsmanship reel' : 'Pause craftsmanship reel'}
            data-testid="craftsmanship-reel-toggle"
            className="inline-flex items-center gap-1.5 bg-[#0A0A0A]/80 hover:bg-[#CC0000] border border-white/20 text-white px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.15em] backdrop-blur-sm transition-colors cursor-pointer"
          >
            {isUserPaused ? (
              <>
                <Play className="w-3 h-3" aria-hidden="true" />
                <span>Play</span>
              </>
            ) : (
              <>
                <Pause className="w-3 h-3" aria-hidden="true" />
                <span>Pause</span>
              </>
            )}
          </button>
        )}
      </div>

      {/* Bottom Caption & Frame Dots */}
      <div className="absolute bottom-3.5 left-3.5 right-3.5 z-[3] flex items-end justify-between gap-3">
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-100">
          {currentFrame.caption}
        </span>

        <div className="flex items-center gap-1.5" role="group" aria-label="Craftsmanship reel frames">
          {REEL_FRAMES.map((frame, idx) => (
            <button
              key={frame.src}
              type="button"
              onClick={() => setActiveIdx(idx)}
              aria-label={`Show frame ${idx + 1}: ${frame.caption}`}
              aria-current={idx === activeIdx ? 'true' : undefined}
              className={`h-1.5 rounded-full transition-all cursor-pointer ${
                idx === activeIdx
                  ? 'w-5 bg-[#CC0000]'
                  : 'w-1.5 bg-white/40 hover:bg-white/75'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default CraftsmanshipReel;
