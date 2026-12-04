'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';

export const VisualiserBanner: React.FC = () => {
  return (
    <section
      id="visualiser-cta"
      aria-label="Wall Colour Visualiser"
      className="w-full bg-[#ECE8E1] dark:bg-[#141414] text-[#20211F] dark:text-white py-20 sm:py-28 border-b border-black/10 dark:border-white/10 transition-colors duration-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-xl border border-black/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#0A0A0A] overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-center">
          <div className="lg:col-span-7 p-8 sm:p-12 space-y-5">
            <div className="flex items-center gap-3">
              <span className="w-5 h-[2px] bg-[#CC0000]" aria-hidden="true" />
              <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#67645F] dark:text-zinc-400">
                Interactive Room Preview
              </span>
            </div>

            <h2 className="font-display uppercase text-3xl sm:text-4xl lg:text-5xl leading-[0.94] tracking-[-0.02em] text-[#20211F] dark:text-white">
              See Your Space in a <span className="text-[#CC0000]">New Colour</span>
            </h2>

            <p className="font-sans text-sm sm:text-base text-[#67645F] dark:text-zinc-400 max-w-xl leading-relaxed">
              Upload a photograph of your room and test STROVYN wall colours directly
              in your browser. Photos stay private on your device, and you can send
              your chosen shade straight into a quote request.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                href="/visualiser"
                className="group inline-flex items-center gap-2.5 rounded-full bg-[#CC0000] hover:bg-[#20211F] dark:hover:bg-white text-white dark:hover:text-[#0A0A0A] px-7 py-3.5 font-mono text-xs uppercase tracking-[0.18em] transition-all duration-200 active:scale-[0.98]"
              >
                <span>Try Wall Colour Visualiser</span>
                <span aria-hidden="true" className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">&#8599;</span>
              </Link>
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#67645F] dark:text-zinc-400">
                Browser-Based &middot; Private &middot; Free
              </span>
            </div>
          </div>

          <div className="lg:col-span-5 relative aspect-[16/10] lg:aspect-auto lg:h-full min-h-[260px] bg-[#18181B]">
            <Image
              src="/images/architectural-paint-swatch.jpg"
              alt="Wall colour sample swatches and matte paint test on an interior wall"
              fill
              sizes="(max-width: 1024px) 100vw, 42vw"
              className="object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-black/20 via-transparent to-transparent dark:from-[#0A0A0A]/75 lg:bg-gradient-to-t lg:from-black/25 dark:lg:from-black/60 lg:via-transparent lg:to-transparent" />
          </div>
        </div>
      </div>
    </section>
  );
};

export default VisualiserBanner;
