import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import dynamic from 'next/dynamic';
import { Hero, ServicesGrid } from '@/components/home';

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

const companyMarqueeItems: Array<{ name: string; href?: string }> = [
  { name: 'Master Painters Australia', href: 'https://www.mpa.org.au/' },
  { name: 'Adelaide Heritage Trust' },
  { name: 'Architecture SA', href: 'https://www.architecture.com.au/' },
  { name: 'MS BUIlD' },
  { name: 'Dulux Trade', href: 'https://www.duluxtrade.com.au/' },
  { name: 'Haymes Paint', href: 'https://www.haymespaint.com.au/' },
  { name: "Porter's Paints", href: 'https://www.porterspaints.com/' },
];

export default function HomePage() {
  return (
    <main className="w-full min-h-screen bg-[#F5F3EF] dark:bg-[#0A0A0A] text-[#20211F] dark:text-[#F5F3EF] flex flex-col selection:bg-[#CC0000] selection:text-white transition-colors duration-200">
      {/* 1. HERO & STROVYN BRANDING */}
      <Hero />

      {/* COMPANY TRUST BAND */}
      <section
        aria-labelledby="trusted-companies-heading"
        className="w-full border-b border-black/10 dark:border-white/10 bg-[#ECE8E1]/75 dark:bg-[#0D0D0D] py-12 sm:py-16 select-none transition-colors duration-200"
      >
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center mb-8 sm:mb-10">
          <h2
            id="trusted-companies-heading"
            className="font-display text-2xl sm:text-3xl uppercase tracking-wide text-[#20211F] dark:text-white"
          >
            Trusted Companies We&rsquo;ve Worked With
          </h2>
          <p className="font-sans text-sm sm:text-base text-[#67645F] dark:text-zinc-400 mt-3 leading-relaxed">
            We&rsquo;re proud to work alongside respected builders, suppliers, and industry names
            connected to the spaces we help transform.
          </p>
        </div>

        <div className="w-full overflow-x-auto sm:overflow-hidden py-2">
          <div className="animate-marquee hover:[animation-play-state:paused] focus-within:[animation-play-state:paused] motion-reduce:animate-none items-center gap-10 sm:gap-12 font-display text-2xl sm:text-3xl lg:text-4xl uppercase tracking-tight">
            {[...companyMarqueeItems, ...companyMarqueeItems].map((company, idx) => {
              const isDuplicate = idx >= companyMarqueeItems.length;
              const toneClass =
                idx % 2 === 1
                  ? 'text-outline'
                  : 'text-[#20211F] dark:text-white';
              return (
                <span
                  key={`${company.name}-${idx}`}
                  aria-hidden={isDuplicate || undefined}
                  className="inline-flex items-center gap-10 sm:gap-12 shrink-0"
                >
                  {company.href ? (
                    <a
                      href={company.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      tabIndex={isDuplicate ? -1 : undefined}
                      aria-label={isDuplicate ? undefined : `${company.name} — official website (opens in new tab)`}
                      className={`${toneClass} hover:text-[#CC0000] dark:hover:text-[#F43125] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CC0000]`}
                    >
                      {company.name}
                    </a>
                  ) : (
                    <span className={toneClass}>{company.name}</span>
                  )}
                  <span className="text-[#CC0000] text-lg sm:text-xl" aria-hidden="true">&bull;</span>
                </span>
              );
            })}
          </div>
        </div>
      </section>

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

      {/* 4C. GENUINE CLIENT TESTIMONIALS (CMS-backed, moved higher) */}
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
        <FinishExplorer />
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
        <SearchableFAQ />
      </div>

      {/* 10. QUOTE REQUEST */}
      <div className="cv-section">
        <QuoteConversionSection />
      </div>
    </main>
  );
}
