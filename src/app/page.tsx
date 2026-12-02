import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import {
  Hero,
  ServicesGrid,
  CraftManifesto,
  SelectedWorkShowcase,
  ConfidenceInEveryCoat,
  FinishExplorer,
  VisualiserBanner,
  ServiceAreasBand,
  InsightsArticles,
  SearchableFAQ,
  QuoteConversionSection,
} from '@/components/home';
import { ClientExperiencesCarousel } from '@/components/home/ClientExperiencesCarousel';
import { HomeClientExperiencesSection } from '@/components/home/HomeClientExperiencesSection';
import { HomeProjectsSection } from '@/components/home/HomeProjectsSection';
import { HomeInsightsSection } from '@/components/home/HomeInsightsSection';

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
    <main className="w-full min-h-screen bg-[#F5F3EF] dark:bg-[#0A0A0A] text-[#20211F] dark:text-[#F5F3EF] flex flex-col selection:bg-[#CC0000] selection:text-white transition-colors duration-200">
      {/* 1. HERO & STROVYN BRANDING */}
      <Hero />

      {/* MARQUEE STRIP */}
      <div
        aria-hidden="true"
        className="w-full overflow-hidden border-b border-black/10 dark:border-white/10 bg-[#ECE8E1] dark:bg-[#0A0A0A] py-4 select-none transition-colors duration-200"
      >
        <div className="animate-marquee items-center gap-8 font-display text-3xl sm:text-4xl uppercase tracking-tight">
          {[...tickerItems, ...tickerItems].map((item, idx) => (
            <span key={idx} className="inline-flex items-center gap-8">
              <span className={idx % 2 === 1 ? 'text-outline' : 'text-[#20211F] dark:text-white'}>
                {item}
              </span>
              <span className="text-[#CC0000] text-xl">&bull;</span>
            </span>
          ))}
        </div>
      </div>

      {/* 2. PAINTING SERVICES */}
      <ServicesGrid />

      {/* 3. CRAFTSMANSHIP & PREPARATION */}
      <CraftManifesto />

      {/* 4. SELECTED CMS-BACKED PROJECTS */}
      <Suspense fallback={<SelectedWorkShowcase />}>
        <HomeProjectsSection />
      </Suspense>

      {/* 4B. TRUST & STANDARDS */}
      <ConfidenceInEveryCoat />

      {/* 5. INTERACTIVE FINISH EXPLORER */}
      <FinishExplorer />

      {/* 6. WALL COLOUR VISUALISER CTA */}
      <VisualiserBanner />

      {/* SERVICE AREAS BAND */}
      <ServiceAreasBand />

      {/* 7. GENUINE CLIENT TESTIMONIALS (CMS-backed) */}
      <Suspense fallback={<ClientExperiencesCarousel isLoading />}>
        <HomeClientExperiencesSection />
      </Suspense>

      {/* 8. INSIGHTS HIGHLIGHTS (CMS-backed) */}
      <Suspense fallback={<InsightsArticles isLoading />}>
        <HomeInsightsSection />
      </Suspense>

      {/* 9. SEARCHABLE FAQS */}
      <SearchableFAQ />

      {/* 10. QUOTE REQUEST */}
      <QuoteConversionSection />
    </main>
  );
}
