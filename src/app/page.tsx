import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import {
  Hero,
  ServicesGrid,
  CraftManifesto,
  SelectedWorkShowcase,
  ServiceAreasBand,
  QuoteConversionSection,
} from '@/components/home';
import { ClientExperiencesCarousel } from '@/components/home/ClientExperiencesCarousel';
import { HomeClientExperiencesSection } from '@/components/home/HomeClientExperiencesSection';

export const metadata: Metadata = {
  title: {
    absolute: 'Strovyn Painting Co. | Adelaide Residential & Commercial Painters',
  },
  description:
    'Interior, exterior, commercial, and heritage painting across Adelaide, South Australia — thorough surface preparation, quality paints, and lasting finishes.',
};

const tickerItems = [
  'INTERIOR',
  'EXTERIOR',
  'COMMERCIAL',
  'HERITAGE',
  'ADELAIDE',
  'SOUTH AUSTRALIA',
];

export default function HomePage() {
  return (
    <main className="w-full min-h-screen bg-[#0A0A0A] text-[#F5F3EF] flex flex-col selection:bg-[#CC0000] selection:text-white">
      {/* 1. HERO */}
      <Hero />

      {/* 2. MARQUEE STRIP */}
      <div
        aria-hidden="true"
        className="w-full overflow-hidden border-b border-white/10 bg-[#0A0A0A] py-4 select-none"
      >
        <div className="animate-marquee items-center gap-8 font-display text-3xl sm:text-4xl uppercase tracking-tight">
          {[...tickerItems, ...tickerItems].map((item, idx) => (
            <span key={idx} className="inline-flex items-center gap-8">
              <span className={idx % 2 === 1 ? 'text-outline' : 'text-white'}>
                {item}
              </span>
              <span className="text-[#CC0000] text-xl">&bull;</span>
            </span>
          ))}
        </div>
      </div>

      {/* 3. PAINTING SERVICES */}
      <ServicesGrid />

      {/* 4. CRAFTSMANSHIP & PREPARATION */}
      <CraftManifesto />

      {/* 5. SELECTED GENUINE WORK (Image-led, video removed) */}
      <SelectedWorkShowcase />

      {/* 6. SERVICE AREAS BAND */}
      <ServiceAreasBand />

      {/* 7. VERIFIED CLIENT EXPERIENCES (Supabase CMS-backed) */}
      <Suspense fallback={<ClientExperiencesCarousel isLoading />}>
        <HomeClientExperiencesSection />
      </Suspense>

      {/* 8. QUOTE & CONTACT CONVERSION */}
      <QuoteConversionSection />
    </main>
  );
}
