'use client';

import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  ensureGsapRegistered,
  gsap,
  prefersReducedMotion,
} from '@/lib/motion/gsapConfig';

export interface HeroProps {
  quoteHref?: string;
  heroVideoSrc?: string;
  className?: string;
}

export const Hero: React.FC<HeroProps> = ({
  quoteHref = '/contact',
  heroVideoSrc,
  className = '',
}) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const showcaseRef = useRef<HTMLDivElement | null>(null);
  const [allowMotionVideo, setAllowMotionVideo] = React.useState(false);

  useEffect(() => {
    if (!heroVideoSrc) return;
    if (prefersReducedMotion()) return;
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    if (conn?.saveData || conn?.effectiveType === 'slow-2g' || conn?.effectiveType === '2g') {
      return;
    }
    setAllowMotionVideo(true);
  }, [heroVideoSrc]);

  useEffect(() => {
    ensureGsapRegistered();
    const section = sectionRef.current;
    if (!section) return;

    const isReduced = prefersReducedMotion();

    const ctx = gsap.context(() => {
      if (isReduced) {
        gsap.set(['.hero-reveal', '.hero-showcase'], {
          clearProps: 'all',
          opacity: 1,
        });
        return;
      }

      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.fromTo(
        '.hero-reveal',
        { y: 18, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.65, stagger: 0.08 }
      ).fromTo(
        '.hero-showcase',
        { y: 20, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.75 },
        0.18
      );
    }, section);

    const rxQuick = showcaseRef.current
      ? gsap.quickTo(showcaseRef.current, 'rotateX', { duration: 0.6, ease: 'power3.out' })
      : null;
    const ryQuick = showcaseRef.current
      ? gsap.quickTo(showcaseRef.current, 'rotateY', { duration: 0.6, ease: 'power3.out' })
      : null;

    if (showcaseRef.current && !isReduced) {
      gsap.set(showcaseRef.current, {
        transformPerspective: 1200,
        transformStyle: 'preserve-3d',
      });
    }

    const handlePointerMove = (e: PointerEvent) => {
      if (isReduced) return;
      const rect = section.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
      rxQuick?.(-ny * 2.5);
      ryQuick?.(nx * 2.5);
    };

    const handlePointerLeave = () => {
      rxQuick?.(0);
      ryQuick?.(0);
    };

    section.addEventListener('pointermove', handlePointerMove, { passive: true });
    section.addEventListener('pointerleave', handlePointerLeave, { passive: true });

    return () => {
      section.removeEventListener('pointermove', handlePointerMove);
      section.removeEventListener('pointerleave', handlePointerLeave);
      ctx.revert();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-label="Strovyn Painting Co. Hero"
      className={`relative w-full min-h-screen bg-[#F7F5F2] dark:bg-[#131211] text-[#161413] dark:text-[#F5F3EF] flex flex-col justify-between pt-24 sm:pt-28 pb-10 sm:pb-12 border-b border-[#E2DFDA] dark:border-[#2F2D27] overflow-hidden transition-colors duration-300 ${className}`}
    >
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 my-auto py-6 sm:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left 7 Columns: Official Stacked Anton Hero Typography */}
          <div className="lg:col-span-7 flex flex-col items-start">
            <span className="hero-reveal font-mono text-[11px] uppercase tracking-[0.28em] text-[#A70401] dark:text-[#F43125] mb-5 block">
              STROVYN &mdash; Adelaide Residential &amp; Commercial Painters
            </span>

            <h1 className="hero-reveal type-hero uppercase text-[3.5rem] sm:text-[5rem] md:text-[5.75rem] xl:text-[6.5rem] leading-[0.94] tracking-[-0.025em] text-[#161413] dark:text-[#F5F3EF] mb-6 select-none">
              <span className="block">PAINTING</span>
              <span className="block text-outline">SPACES.</span>
              <span className="block">ELEVATING</span>
              <span className="block text-[#A70401] dark:text-[#F43125]">HOMES.</span>
            </h1>

            <p className="hero-reveal font-sans text-base sm:text-lg text-[#65625D] dark:text-[#A19E97] max-w-xl leading-relaxed mb-8">
              Interior and exterior painting across Adelaide. Careful surface
              preparation, colour consultation, and lasting finishes for modern and
              heritage homes.
            </p>

            <div className="hero-reveal flex items-center">
              <Link
                href={quoteHref}
                className="inline-flex items-center gap-3 bg-[#A70401] hover:bg-[#161413] text-white dark:hover:bg-[#F5F3EF] dark:hover:text-[#131211] px-8 py-4 font-mono text-xs uppercase tracking-[0.2em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A70401]"
              >
                <span>Request a Quote</span>
                <span aria-hidden="true">&#8599;</span>
              </Link>
            </div>
          </div>

          {/* Right 5 Columns: Official Crisp Square Architectural Showcase */}
          <div className="lg:col-span-5">
            <div
              ref={showcaseRef}
              className="hero-showcase relative aspect-square w-full max-w-[500px] mx-auto lg:ml-auto border border-[#E2DFDA] dark:border-[#2F2D27] bg-[#EEEBE7] dark:bg-[#1B1A18] overflow-hidden group"
            >
              <Image
                src="/images/projects/adelaide-luxury-residence/living-dining-2.jpg"
                alt="Completed Adelaide Residence interior walls and ceilings finished by Strovyn Painting Co."
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 42vw"
                className="object-cover object-center transition-transform duration-1000 ease-out group-hover:scale-[1.03]"
              />
              {allowMotionVideo && heroVideoSrc && (
                <video
                  src={heroVideoSrc}
                  poster="/images/projects/adelaide-luxury-residence/living-dining-2.jpg"
                  autoPlay
                  muted
                  loop
                  playsInline
                  aria-hidden="true"
                  className="absolute inset-0 w-full h-full object-cover object-center"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent pointer-events-none" />

              <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4 z-10 text-white">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-white/80 block mb-1">
                    Adelaide Residence
                  </span>
                  <span className="font-sans text-sm font-medium text-white">
                    Interior Walls, Ceilings &amp; Joinery
                  </span>
                </div>
                <span className="font-display text-2xl sm:text-3xl tracking-tight text-white/95 leading-none">
                  N&deg;01
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Scroll Anchor */}
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-4">
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E2DFDA] dark:border-[#2F2D27] pt-4 md:pr-60 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.24em] text-[#65625D] dark:text-[#A19E97]">
          <a
            href="#editorial-statement"
            className="inline-flex items-center gap-2 hover:text-[#A70401] dark:hover:text-[#F43125] transition-colors"
          >
            <span aria-hidden="true">&darr;</span>
            <span>Scroll</span>
          </a>
          <span className="hidden sm:inline">Residential &middot; Heritage &middot; Commercial</span>
        </div>
      </div>
    </section>
  );
};

export default Hero;
