'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { StrovynWordmark } from '@/components/brand/StrovynWordmark';

export interface HeroProps {
  quoteHref?: string;
  className?: string;
}

export const Hero: React.FC<HeroProps> = ({
  quoteHref = '/#quote',
  className = '',
}) => {
  return (
    <section
      aria-label="Strovyn Painting Co. Hero"
      className={`relative w-full min-h-[92vh] sm:min-h-screen bg-[#0A0A0A] text-white flex flex-col justify-between pt-24 sm:pt-28 pb-8 sm:pb-10 border-b border-white/10 overflow-hidden ${className}`}
    >
      {/* Delicate Architectural Grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.055]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.45) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.45) 1px, transparent 1px)',
          backgroundSize: '72px 72px',
        }}
      />

      {/* Atmospheric Painting Background Visual (Balanced right-third focal point) */}
      <div className="absolute inset-0 pointer-events-none select-none">
        <Image
          src="/images/painting/hero-painting-craft.jpg"
          alt="Master painter cutting a crisp crimson edge against matte plaster wall in Adelaide"
          fill
          priority
          sizes="100vw"
          className="object-cover object-[72%_center] opacity-45 sm:opacity-55 lg:opacity-65"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0A0A0A] via-[#0A0A0A]/82 to-[#0A0A0A]/30" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-transparent to-[#0A0A0A]/65" />
      </div>

      {/* Main Art-Directed Composition: Brand -> Headline -> Description -> Action */}
      <div className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 my-auto py-10 sm:py-14">
        <div className="max-w-3xl motion-safe:animate-[fadeIn_0.75s_cubic-bezier(0.25,1,0.5,1)_both]">
          {/* 1. Brand Moment (~18% refined STROVYN wordmark + crimson rule + subtitle) */}
          <div data-testid="hero-brand-moment" className="mb-8 sm:mb-10">
            <StrovynWordmark variant="hero" showSublabel />
          </div>

          {/* 2. Art-Directed 3-Line Editorial Headline */}
          <div className="border-l-2 border-[#CC0000]/75 pl-4 sm:pl-6 mb-6 sm:mb-7">
            <h1
              data-testid="hero-headline"
              className="font-display uppercase flex flex-col items-start gap-y-1.5 sm:gap-y-2 select-none"
            >
              <span className="block text-[clamp(1.65rem,4.2vw,2.85rem)] leading-[1.0] tracking-[0.04em] text-[#F5F3EF]">
                A NEW
              </span>
              <span className="block text-[clamp(2.15rem,5.8vw,4rem)] leading-[0.96] tracking-[0.02em] text-outline-hero">
                STANDARD
              </span>
              <span className="block text-[clamp(1.75rem,4.6vw,3.15rem)] leading-[1.0] tracking-[0.02em] text-[#F5F3EF]">
                IN EVERY <span className="text-[#CC0000]">STROKE.</span>
              </span>
            </h1>
          </div>

          {/* 3. Refined Supporting Copy */}
          <p className="font-sans text-[15px] sm:text-base text-zinc-300/95 max-w-lg leading-[1.7] mb-8 sm:mb-9">
            Interior, exterior, heritage and cabinetry finishes across Adelaide &mdash;
            delivered with patient preparation, trade-grade coatings and clean execution.
          </p>

          {/* 4. Primary & Secondary Actions */}
          <div className="flex flex-wrap items-center gap-4">
            <Link
              href={quoteHref}
              className="inline-flex items-center gap-2.5 rounded-full bg-[#CC0000] hover:bg-white text-white hover:text-[#0A0A0A] px-7 py-3.5 font-mono text-xs uppercase tracking-[0.18em] transition-colors"
            >
              <span>Get a Free Quote</span>
              <span aria-hidden="true">&#8599;</span>
            </Link>
            <Link
              href="/services"
              className="inline-flex items-center gap-2 rounded-full border border-white/25 hover:border-white text-white px-7 py-3.5 font-mono text-xs uppercase tracking-[0.18em] transition-colors"
            >
              <span>Our Services</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Bottom Trust & Scroll Strip */}
      <div className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-5 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.22em] text-zinc-400">
          <div className="flex flex-wrap items-center gap-5 sm:gap-8">
            <span>SA Owned &amp; Operated</span>
            <span className="hidden sm:inline">Adelaide Metro &amp; Hills</span>
          </div>
          <a
            href="#services"
            className="inline-flex items-center gap-2 text-zinc-300 hover:text-white transition-colors"
          >
            <span>Scroll</span>
            <span aria-hidden="true">&darr;</span>
          </a>
        </div>
      </div>
    </section>
  );
};

export default Hero;
