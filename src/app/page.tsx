import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import {
  Hero,
  EditorialStatement,
  OurExpertise,
  FeaturedProjects,
  AdelaideTransformation,
  StrovynApproach,
  InsightsArticles,
  FinalContact,
  SearchableFAQ,
  FinishExplorer,
} from '@/components/home';
import { ClientExperiencesCarousel } from '@/components/home/ClientExperiencesCarousel';
import { HomeClientExperiencesSection } from '@/components/home/HomeClientExperiencesSection';
import { HomeInsightsSection } from '@/components/home/HomeInsightsSection';
import { HomeProjectsSection } from '@/components/home/HomeProjectsSection';

export const metadata: Metadata = {
  title: {
    absolute: 'Strovyn Painting Co. | Adelaide Residential & Commercial Painters',
  },
  description:
    'Careful preparation, crisp finishes, and reliable house and commercial painting across Adelaide, South Australia — interiors, exteriors, cabinetry, and heritage homes.',
};

export default function HomePage() {
  return (
    <main className="w-full min-h-screen bg-[#F7F5F2] dark:bg-[#131211] text-[#161413] dark:text-[#F5F3EF] flex flex-col selection:bg-[#A70401] selection:text-white">
      {/* HERO */}
      <Hero />

      {/* EDITORIAL BRAND STATEMENT */}
      <EditorialStatement />

      {/* ARCHITECTURAL DISCIPLINES */}
      <OurExpertise />

      {/* FEATURED COMMISSIONS */}
      <Suspense fallback={<FeaturedProjects />}>
        <HomeProjectsSection />
      </Suspense>

      {/* CINEMATIC BEFORE & AFTER TRANSFORMATION */}
      <AdelaideTransformation />

      {/* UNIFIED CLIENT EXPERIENCES (Single Deduplicated Testimonial Section) */}
      <Suspense fallback={<ClientExperiencesCarousel isLoading />}>
        <HomeClientExperiencesSection />
      </Suspense>

      {/* FINISH EXPLORER */}
      <FinishExplorer />

      {/* THE STROVYN APPROACH */}
      <StrovynApproach />

      {/* INSIGHTS AND ARTICLES WITH TICKER */}
      <Suspense fallback={<InsightsArticles isLoading />}>
        <HomeInsightsSection />
      </Suspense>

      {/* SEARCHABLE FAQ */}
      <SearchableFAQ />

      {/* FINAL CONTACT SECTION */}
      <FinalContact />
    </main>
  );
}
