import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import dynamic from 'next/dynamic';
import { Hero, ServicesGrid } from '@/components/home';
import { DeferBelowFold } from '@/components/ui/DeferBelowFold';
import {
  CompanyMarqueeBand,
  CompanyMarqueeSection,
} from '@/components/home/CompanyMarqueeSection';

const CraftManifesto = dynamic(() =>
  import('@/components/home/CraftManifesto').then((m) => m.CraftManifesto)
);
const SelectedWorkShowcase = dynamic(() =>
  import('@/components/home/SelectedWorkShowcase').then((m) => m.SelectedWorkShowcase)
);
const ConfidenceInEveryCoat = dynamic(() =>
  import('@/components/home/ConfidenceInEveryCoat').then((m) => m.ConfidenceInEveryCoat)
);
const VisualiserBanner = dynamic(() =>
  import('@/components/home/VisualiserBanner').then((m) => m.VisualiserBanner)
);
const ServiceAreasBand = dynamic(() =>
  import('@/components/home/ServiceAreasBand').then((m) => m.ServiceAreasBand)
);
const HomeInsuranceSection = dynamic(() =>
  import('@/components/home/HomeInsuranceSection').then((m) => m.HomeInsuranceSection)
);
const HomeClientExperiencesSection = dynamic(() =>
  import('@/components/home/HomeClientExperiencesSection').then((m) => m.HomeClientExperiencesSection)
);
const HomeProjectsSection = dynamic(() =>
  import('@/components/home/HomeProjectsSection').then((m) => m.HomeProjectsSection)
);
const HomeInsightsSection = dynamic(() =>
  import('@/components/home/HomeInsightsSection').then((m) => m.HomeInsightsSection)
);
const FeaturedConnectionsSection = dynamic(() =>
  import('@/components/home/FeaturedConnectionsSection').then((m) => m.FeaturedConnectionsSection)
);
const ClientExperiencesCarousel = dynamic(() =>
  import('@/components/home/ClientExperiencesCarousel').then((m) => m.ClientExperiencesCarousel)
);
const InsightsArticles = dynamic(() =>
  import('@/components/home/InsightsArticles').then((m) => m.InsightsArticles)
);
const BeforeAfterSection = dynamic(() =>
  import('@/components/home/BeforeAfterSection').then((m) => m.BeforeAfterSection)
);
const FinishExplorer = dynamic(() =>
  import('@/components/home/FinishExplorer').then((m) => m.FinishExplorer)
);
const SearchableFAQ = dynamic(() =>
  import('@/components/home/SearchableFAQ').then((m) => m.SearchableFAQ)
);
const QuoteConversionSection = dynamic(() =>
  import('@/components/home/QuoteConversionSection').then((m) => m.QuoteConversionSection)
);

export const metadata: Metadata = {
  title: {
    absolute: 'Strovyn Painting Co. | Adelaide Residential & Commercial Painters',
  },
  description:
    'Interior, exterior, commercial, and heritage painting across Adelaide, South Australia — thorough surface preparation, quality paints, and lasting finishes.',
};

export default function HomePage() {
  return (
    <main className="w-full min-h-screen bg-[#F5F3EF] dark:bg-[#0A0A0A] text-[#20211F] dark:text-[#F5F3EF] flex flex-col selection:bg-[#CC0000] selection:text-white transition-colors duration-200">
      {/* 1. HERO & STROVYN BRANDING */}
      <Hero />

      {/* COMPANY TRUST MARQUEE */}
      <Suspense fallback={<CompanyMarqueeBand />}>
        <CompanyMarqueeSection />
      </Suspense>

      {/* 2. PAINTING SERVICES */}
      <div className="cv-section">
        <ServicesGrid />
      </div>

      {/* 3. CRAFTSMANSHIP & PREPARATION */}
      <div className="cv-section">
        <CraftManifesto />
      </div>

      {/* 4. SELECTED CMS-BACKED PROJECTS */}
      <div className="cv-section">
        <Suspense fallback={<SelectedWorkShowcase />}>
          <HomeProjectsSection />
        </Suspense>
      </div>

      {/* 4A. BEFORE & AFTER TRANSFORMATION SHOWCASE */}
      <div className="cv-section">
        <BeforeAfterSection />
      </div>

      {/* 4B. COMMUNITY SPOTLIGHT ("People Behind Great Work.") */}
      <div className="cv-section">
        <Suspense fallback={null}>
          <FeaturedConnectionsSection />
        </Suspense>
      </div>

      {/* 4C. PUBLIC LIABILITY INSURANCE & TRUST (CMS-verified only) */}
      <div className="cv-section">
        <Suspense fallback={null}>
          <HomeInsuranceSection />
        </Suspense>
      </div>

      {/* 4D. GENUINE CLIENT TESTIMONIALS (CMS-backed) */}
      <div className="cv-section">
        <Suspense fallback={<ClientExperiencesCarousel isLoading />}>
          <HomeClientExperiencesSection />
        </Suspense>
      </div>

      <div className="cv-section">
        <ConfidenceInEveryCoat />
      </div>

      {/* 5. INTERACTIVE FINISH EXPLORER */}
      <div className="cv-section">
        <DeferBelowFold minHeight="520px">
          <FinishExplorer />
        </DeferBelowFold>
      </div>

      {/* 6. WALL COLOUR VISUALISER CTA */}
      <div className="cv-section">
        <VisualiserBanner />
      </div>

      {/* SERVICE AREAS BAND */}
      <div className="cv-section">
        <ServiceAreasBand />
      </div>

      {/* 8. INSIGHTS HIGHLIGHTS (CMS-backed) */}
      <div className="cv-section">
        <Suspense fallback={<InsightsArticles isLoading />}>
          <HomeInsightsSection />
        </Suspense>
      </div>

      {/* 9. SEARCHABLE FAQS */}
      <div className="cv-section">
        <DeferBelowFold minHeight="420px">
          <SearchableFAQ />
        </DeferBelowFold>
      </div>

      {/* 10. QUOTE REQUEST */}
      <div className="cv-section">
        <DeferBelowFold id="quote" minHeight="560px">
          <QuoteConversionSection />
        </DeferBelowFold>
      </div>
    </main>
  );
}
