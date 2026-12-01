'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';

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
      {/* Atmospheric Painting Background Visual */}
      <div className="absolute inset-0 pointer-events-none select-none">
        <Image
          src="/images/painting/hero-painting-craft.jpg"
          alt="Master painter cutting a crisp crimson edge against matte plaster wall in Adelaide"
          fill
          priority
          sizes="100vw"
          className="object-cover object-right opacity-45 sm:opacity-55 lg:opacity-65"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0A0A0A] via-[#0A0A0A]/85 to-[#0A0A0A]/35" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-transparent to-[#0A0A0A]/60" />
      </div>

      {/* Main Content */}
      <div className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 my-auto py-8 sm:py-12">
        <div className="max-w-4xl">
          {/* Prominent STROVYN Brand Moment + Adelaide Positioning */}
          <div className="flex flex-wrap items-center gap-3.5 sm:gap-4 mb-6 sm:mb-7">
            <div className="relative h-8 sm:h-9 aspect-[2.05/1] bg-[#CC0000] overflow-hidden border border-white/15 shadow-sm shrink-0">
              <Image
                src="/images/strovyn-logo.png"
                alt="STROVYN"
                fill
                priority
                sizes="96px"
                className="object-cover object-center scale-[1.06]"
              />
            </div>
            <span className="w-5 h-[1.5px] bg-[#CC0000]" aria-hidden="true" />
            <span className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.24em] text-zinc-300">
              Strovyn Painting Co. &middot; Adelaide &amp; South Australia
            </span>
          </div>

          <h1
            data-testid="hero-headline"
            className="font-display uppercase text-[clamp(2.75rem,11.5vw,7.5rem)] leading-[1.02] tracking-[-0.02em] flex flex-col gap-y-2 sm:gap-y-2.5 md:gap-y-3 mb-7 sm:mb-8 select-none"
          >
            <span className="block leading-[0.98] text-white">A NEW</span>
            <span className="block leading-[0.98] text-outline-hero">STANDARD</span>
            <span className="block leading-[0.98] text-[#CC0000]">IN PAINTING</span>
          </h1>

          <p className="font-sans text-base sm:text-lg text-zinc-300 max-w-xl leading-relaxed mb-8 sm:mb-9">
            Interior, exterior, commercial and heritage painting &mdash; delivered
            with thorough surface preparation, quality paints and a finish that
            holds up to South Australian conditions.
          </p>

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
