'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';

export const VisualiserBanner: React.FC = () => {
  return (
    <section
      id="visualiser-cta"
      aria-label="Wall Colour Visualiser"
      className="w-full bg-[#141414] text-white py-20 sm:py-28 border-b border-white/10"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-xl border border-white/10 bg-[#0A0A0A] overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-center">
          <div className="lg:col-span-7 p-8 sm:p-12 space-y-5">
            <div className="flex items-center gap-3">
              <span className="w-5 h-[2px] bg-[#CC0000]" aria-hidden="true" />
              <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-zinc-400">
                Interactive Room Preview
              </span>
            </div>

            <h2 className="font-display uppercase text-4xl sm:text-5xl lg:text-6xl leading-[0.9] tracking-[-0.02em] text-white">
              Visualise Your <span className="text-[#CC0000]">Space</span>
            </h2>

            <p className="font-sans text-sm sm:text-base text-zinc-400 max-w-xl leading-relaxed">
              Upload a photograph of your room and test STROVYN wall colours directly
              in your browser. Photos stay private on your device, and you can send
              your chosen shade straight into a quote request.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                href="/visualiser"
                className="inline-flex items-center gap-2.5 rounded-full bg-[#CC0000] hover:bg-white text-white hover:text-[#0A0A0A] px-7 py-3.5 font-mono text-xs uppercase tracking-[0.18em] transition-colors"
              >
                <span>Launch Wall Colour Visualiser</span>
                <span aria-hidden="true">&#8599;</span>
              </Link>
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500">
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
            <div className="absolute inset-0 bg-gradient-to-r from-[#0A0A0A]/80 via-transparent to-transparent lg:bg-gradient-to-t lg:from-black/60 lg:via-transparent lg:to-transparent" />
          </div>
        </div>
      </div>
    </section>
  );
};

export default VisualiserBanner;
