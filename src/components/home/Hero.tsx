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
      className={`relative w-full min-h-[78vh] sm:min-h-[92vh] lg:min-h-screen bg-[#F5F3EF] dark:bg-[#0D0A0A] text-[#20211F] dark:text-white flex flex-col justify-between pt-24 sm:pt-28 lg:pt-32 pb-20 sm:pb-10 border-b border-black/10 dark:border-white/10 overflow-hidden transition-colors duration-200 ${className}`}
    >
      {/* Delicate Architectural Grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.055] dark:opacity-[0.045]"
        style={{
          backgroundImage:
            'linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)',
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
          fetchPriority="high"
          quality={85}
          sizes="100vw"
          className="object-cover object-[68%_center] sm:object-[72%_center] opacity-85 sm:opacity-95 lg:opacity-100 dark:opacity-60 dark:sm:opacity-72 dark:lg:opacity-80 transition-opacity duration-300"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#F5F3EF]/98 via-[#F5F3EF]/84 sm:via-[#F5F3EF]/66 via-55% sm:via-42% to-[#F5F3EF]/10 sm:to-transparent dark:from-[#0D0A0A] dark:via-[#140B0B]/78 dark:via-48% dark:to-[#0D0A0A]/22" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#F5F3EF]/80 via-transparent to-[#F5F3EF]/25 dark:from-[#0D0A0A]/90 dark:via-transparent dark:to-[#0D0A0A]/60" />
        {/* Restrained STROVYN Deep Burgundy Atmospheric Radial Depth */}
        <div
          aria-hidden="true"
          className="hidden dark:block absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 68% 62% at 24% 44%, rgba(163, 25, 0, 0.24) 0%, rgba(92, 12, 8, 0.12) 45%, rgba(13, 10, 10, 0) 76%)',
          }}
        />
        <div
          aria-hidden="true"
          className="block dark:hidden absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 64% 58% at 20% 42%, rgba(163, 25, 0, 0.055) 0%, rgba(245, 243, 239, 0) 72%)',
          }}
        />
      </div>

      {/* Main Art-Directed Composition: Brand -> Headline -> Description -> Action */}
      <div className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 my-auto py-6 sm:py-8">
        <div className="max-w-3xl motion-safe:animate-[fadeIn_0.75s_cubic-bezier(0.25,1,0.5,1)_both]">
          {/* 1. Brand Moment */}
          <div data-testid="hero-brand-moment" className="mb-4 sm:mb-5">
            <StrovynWordmark variant="hero" showSublabel />
          </div>

          {/* 2. Art-Directed 3-Line Editorial Headline */}
          <h1
            data-testid="hero-headline"
            className="font-display uppercase flex flex-col items-start gap-y-1 sm:gap-y-1.5 select-none mb-4 sm:mb-5"
          >
            <span className="block text-[clamp(1.85rem,4.3vw,3rem)] leading-[0.98] tracking-[0.03em] text-[#20211F] dark:text-[#F5F3EF]">
              A NEW
            </span>
            <span className="block text-[clamp(2.45rem,6.2vw,4.25rem)] leading-[0.93] tracking-[0.02em] text-outline-hero">
              STANDARD
            </span>
            <span className="block text-[clamp(1.95rem,4.8vw,3.25rem)] leading-[0.98] tracking-[0.02em] text-[#20211F] dark:text-[#F5F3EF]">
              IN EVERY <span className="text-[#CC0000]">STROKE.</span>
            </span>
          </h1>

          {/* 3. Refined Supporting Copy */}
          <p className="font-sans text-[15px] sm:text-base text-[#67645F] dark:text-zinc-300/95 max-w-lg leading-[1.68] mb-6 sm:mb-7">
            Interior, exterior, heritage and commercial painting across Adelaide,
            delivered with patient preparation, trade-grade coatings and clean execution.
          </p>

          {/* 4. Primary & Secondary Actions */}
          <div className="flex flex-wrap items-center gap-3.5 sm:gap-4">
            <Link
              href={quoteHref}
              className="group inline-flex items-center gap-2.5 rounded-full bg-[#CC0000] hover:bg-[#20211F] dark:hover:bg-white text-white dark:hover:text-[#0A0A0A] px-7 py-3.5 font-mono text-xs uppercase tracking-[0.18em] transition-all duration-200 active:scale-[0.98]"
            >
              <span>Get a Free Quote</span>
              <span aria-hidden="true" className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">&#8599;</span>
            </Link>
            <Link
              href="/services"
              className="inline-flex items-center gap-2 rounded-full border border-black/25 dark:!border-white/45 bg-black/[0.02] dark:bg-white/[0.06] hover:border-[#20211F] dark:hover:!border-white hover:bg-black/[0.06] dark:hover:bg-white/15 text-[#20211F] dark:!text-[#F5F3EF] px-7 py-3.5 font-mono text-xs uppercase tracking-[0.18em] transition-all duration-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CC0000]"
            >
              <span>Our Services</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Bottom Trust & Scroll Strip */}
      <div className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-black/10 dark:border-white/15 pt-4 sm:pt-5 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.2em] sm:tracking-[0.22em] text-[#67645F] dark:text-zinc-400">
          <div className="flex flex-wrap items-center gap-4 sm:gap-8">
            <span>SA Owned &amp; Operated</span>
            <span className="hidden sm:inline">Adelaide Metro &amp; Hills</span>
          </div>
          <a
            href="#services"
            className="hidden sm:inline-flex items-center gap-2 text-[#20211F] dark:text-zinc-300 hover:text-[#CC0000] dark:hover:text-white transition-colors"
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
