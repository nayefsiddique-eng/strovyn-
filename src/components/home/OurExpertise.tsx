'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';

export interface ExpertiseItem {
  number: string;
  title: string;
  slug: string;
  shortDescription: string;
  spec: string;
  image: string;
}

export const expertiseServices: ExpertiseItem[] = [
  {
    number: '01',
    title: 'Interior Architectural Painting',
    slug: 'interior-architectural-painting',
    shortDescription:
      'High-specification finish standards, precision shadow line junctions, and light-responsive pigment depths engineered for raking daylight.',
    spec: 'Full Surface Skim & HEPA Dust-Controlled Sanding',
    image: '/images/projects/adelaide-luxury-residence/living-dining-2.jpg',
  },
  {
    number: '02',
    title: 'Exterior Facade Restoration & Coatings',
    slug: 'exterior-facade-restoration',
    shortDescription:
      'Breathable mineral silicates and protective elastomeric barrier systems formulated specifically for South Australian UV extremes.',
    spec: 'Potassium Silicate Masonry & Micro-Porous Weatherproofing',
    image: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80',
  },
  {
    number: '03',
    title: 'Fine Cabinetry & Millwork Lacquering',
    slug: 'fine-cabinetry-millwork',
    shortDescription:
      'Factory-grade spray finishing, 2K polyurethanes, and velvet satin cabinetry finishes for bespoke architectural joinery.',
    spec: 'Catalyzed 2K Polyurethanes & Zero Orange-Peel Spraying',
    image: '/images/projects/adelaide-luxury-residence/kitchen-island-patio-3.jpg',
  },
  {
    number: '04',
    title: 'Artisanal Plasters & Lime Washes',
    slug: 'artisanal-plasters-lime-washes',
    shortDescription:
      'Hand-trowelled Italian Venetian plaster, slaked lime washes, and organic marmorino textures that patina gracefully over decades.',
    spec: 'Grassello di Calce & Carrara Marble Blends',
    image: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1200&q=80',
  },
  {
    number: '05',
    title: 'Historic & Heritage Conservation',
    slug: 'historic-heritage-conservation',
    shortDescription:
      'Substrate repair, precision planar skim-coating, and advanced remediation for weathered or degraded interior and exterior architectural surfaces.',
    spec: 'Substrate Consolidation & High-Adhesion Bonding Matrix',
    image: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1200&q=80',
  },
  {
    number: '06',
    title: 'Commercial & Hospitality Finishes',
    slug: 'commercial-hospitality-finishes',
    shortDescription:
      'High-scuff ceramic and zero-VOC coatings for flagship retail, boutique hotels, and cultural galleries with accelerated project milestones.',
    spec: 'High-Scuff Ceramic Epoxy & Zero-VOC Formulations',
    image: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80',
  },
];

export interface OurExpertiseProps {
  className?: string;
}

export const OurExpertise: React.FC<OurExpertiseProps> = ({ className = '' }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeService = expertiseServices[activeIndex] ?? expertiseServices[0];

  return (
    <section
      id="expertise"
      aria-label="Our Expertise & Services"
      className={`relative w-full bg-[#EEEBE7] dark:bg-[#1B1A18] text-[#161413] dark:text-[#F5F3EF] py-20 md:py-28 border-b border-[#E2DFDA] dark:border-[#2F2D27] overflow-hidden transition-colors duration-300 ${className}`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between border-b border-[#E2DFDA] dark:border-[#2F2D27] pb-6 mb-12 gap-6">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-[0.26em] text-[#A70401] dark:text-[#F43125] block mb-3">
              What We Do
            </span>
            <h2 className="type-section-title text-4xl sm:text-5xl md:text-6xl uppercase text-[#161413] dark:text-[#F5F3EF]">
              Architectural Disciplines.
            </h2>
          </div>

          <Link
            href="/services"
            className="inline-flex items-center gap-2 border border-[#161413] dark:border-[#2F2D27] hover:bg-[#A70401] hover:border-[#A70401] hover:text-white px-6 py-3 font-mono text-[11px] uppercase tracking-[0.2em] transition-colors self-start md:self-auto"
          >
            <span>View All Disciplines</span>
            <span aria-hidden="true">&rarr;</span>
          </Link>
        </div>

        {/* Official strovyn.com Interactive Discipline Ledger + Chamfered Preview */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left 7 Columns: Interactive Ledger Rows */}
          <div className="lg:col-span-7 border-t border-[#E2DFDA] dark:border-[#2F2D27]">
            {expertiseServices.map((service, idx) => {
              const isSelected = idx === activeIndex;
              return (
                <div
                  key={service.slug}
                  onMouseEnter={() => setActiveIndex(idx)}
                  className={`border-b border-[#E2DFDA] dark:border-[#2F2D27] transition-colors duration-200 ${
                    isSelected ? 'bg-[#F7F5F2] dark:bg-[#131211]' : ''
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-expanded={isSelected}
                    className="w-full py-5 px-3 sm:px-4 text-left flex items-center justify-between gap-4 cursor-pointer"
                  >
                    <div className="flex items-baseline gap-4 sm:gap-6 min-w-0">
                      <span
                        className={`font-mono text-xs tracking-[0.2em] shrink-0 ${
                          isSelected
                            ? 'text-[#A70401] dark:text-[#F43125] font-bold'
                            : 'text-[#65625D] dark:text-[#A19E97]'
                        }`}
                      >
                        {service.number}
                      </span>
                      <span className="font-display text-2xl sm:text-3xl uppercase tracking-tight text-[#161413] dark:text-[#F5F3EF] truncate">
                        {service.title}
                      </span>
                    </div>
                    <span
                      className={`font-mono text-xs uppercase tracking-widest shrink-0 transition-transform duration-200 ${
                        isSelected
                          ? 'text-[#A70401] dark:text-[#F43125] translate-x-1'
                          : 'text-[#65625D] dark:text-[#A19E97]'
                      }`}
                    >
                      &rarr;
                    </span>
                  </button>

                  {isSelected && (
                    <div className="px-3 sm:px-4 pb-5 pl-11 sm:pl-14 space-y-3">
                      <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#A70401] dark:text-[#F43125]">
                        {service.spec}
                      </p>
                      <p className="font-sans text-sm text-[#65625D] dark:text-[#A19E97] leading-relaxed">
                        {service.shortDescription}
                      </p>
                      <Link
                        href={`/services/${service.slug}`}
                        className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-[#161413] dark:text-[#F5F3EF] hover:text-[#A70401] dark:hover:text-[#F43125] font-bold pt-1"
                      >
                        <span>Explore Specifications</span>
                        <span aria-hidden="true">&nearr;</span>
                      </Link>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Right 5 Columns: Chamfered Architectural Preview */}
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <Link
              href={`/services/${activeService.slug}`}
              className="block group"
            >
              <div className="relative aspect-[16/11] w-full overflow-hidden bg-[#161413] clip-chamfer-br border border-[#E2DFDA] dark:border-[#2F2D27]">
                <Image
                  src={activeService.image}
                  alt={`${activeService.title} by Strovyn Painting Co.`}
                  fill
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent pointer-events-none" />
                <span className="absolute top-4 left-4 font-mono text-[11px] uppercase tracking-[0.2em] bg-[#A70401] text-white px-2.5 py-1">
                  {activeService.number}
                </span>
              </div>

              <div className="mt-4 flex items-center justify-between gap-4">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#A70401] dark:text-[#F43125] block">
                    Active Specification
                  </span>
                  <p className="font-display text-xl uppercase text-[#161413] dark:text-[#F5F3EF]">
                    {activeService.title}
                  </p>
                </div>
                <span className="font-mono text-xs uppercase tracking-widest text-[#65625D] dark:text-[#A19E97] group-hover:text-[#A70401] dark:group-hover:text-[#F43125]">
                  Specs &nearr;
                </span>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default OurExpertise;
