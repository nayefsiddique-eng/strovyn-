'use client';

import React from 'react';
import Link from 'next/link';

const serviceAreas = [
  'Adelaide Metro',
  'North Adelaide',
  'Norwood',
  'Unley',
  'Glenelg & The Coast',
  'Adelaide Hills',
  'Mount Barker',
  'Barossa Valley',
  'McLaren Vale',
  'Fleurieu Peninsula',
];

export const ServiceAreasBand: React.FC = () => {
  return (
    <section
      id="areas"
      aria-label="South Australia Service Areas"
      className="w-full bg-gradient-to-br from-[#7E0D06] via-[#A31900] to-[#C20A04] text-white py-20 sm:py-28 border-b border-white/10"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3 mb-5">
          <span className="w-5 h-[2px] bg-white" aria-hidden="true" />
          <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-white">
            Where We Work
          </span>
        </div>

        <h2 className="font-display uppercase text-5xl sm:text-7xl lg:text-8xl leading-[0.88] tracking-[-0.025em] text-white mb-6">
          South Australia,
          <br />
          Covered.
        </h2>

        <p className="font-sans text-base sm:text-lg text-white/90 max-w-2xl leading-relaxed mb-8">
          From city terraces and heritage stone villas to Hills homes and coastal
          render, every coating system we specify is chosen for South Australian
          sun, salt air, and seasonal temperature swings.
        </p>

        <div className="flex flex-wrap gap-2.5 mb-10 max-w-4xl">
          {serviceAreas.map((area) => (
            <span
              key={area}
              className="border border-white/30 bg-black/15 px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.18em] text-white"
            >
              {area}
            </span>
          ))}
        </div>

        <Link
          href="/#quote"
          className="inline-flex items-center gap-2.5 rounded-full bg-[#FFFFFF] hover:bg-[#0A0A0A] text-[#0A0A0A] hover:text-[#FFFFFF] px-7 py-3.5 font-mono text-xs uppercase tracking-[0.18em] transition-colors"
          style={{ backgroundColor: '#FFFFFF', color: '#0A0A0A' }}
        >
          <span>Book a Free Measure &amp; Quote</span>
          <span aria-hidden="true">&#8599;</span>
        </Link>
      </div>
    </section>
  );
};

export default ServiceAreasBand;
