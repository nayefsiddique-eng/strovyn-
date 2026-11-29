'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import type { PublicProjectDetail } from '@/lib/cms/publicProjects';
import Button from '@/components/ui/Button';

export interface VerifiedProjectGalleryItem {
  id: string;
  viewTitle: string;
  aspectLabel: string;
  image: string;
  alt: string;
}

export const VERIFIED_PROJECT = {
  id: 'adelaide-residence',
  title: 'Adelaide Residence',
  subtitle: 'Comprehensive Interior Architectural Painting',
  slug: 'the-north-adelaide-residence',
  category: 'Architectural Residential',
  location: 'Adelaide, South Australia',
  overview:
    'A completed private residential commission executed across open-plan living, kitchen, and dining spaces. Built around meticulous substrate preparation, dust-controlled surface sanding, and clean planar finishes capturing natural light without flash or raking defects.',
  views: [
    {
      id: 'view-living-dining',
      viewTitle: 'Living & Dining Gallery',
      aspectLabel: 'OPEN-PLAN LIVING & DINING',
      image: '/images/projects/adelaide-luxury-residence/living-dining-2.jpg',
      alt: 'Adelaide Residence — Living and dining view showcasing finished walls and ceilings by Strovyn Painting Co.',
    },
    {
      id: 'view-living-kitchen',
      viewTitle: 'Living Suite & Transition',
      aspectLabel: 'LIVING SUITE & KITCHEN TRANSITION',
      image: '/images/projects/adelaide-luxury-residence/living-kitchen-1.jpg',
      alt: 'Adelaide Residence — Living suite and kitchen junction with precision ceiling cut-in lines by Strovyn Painting Co.',
    },
    {
      id: 'view-kitchen-patio',
      viewTitle: 'Kitchen Island & Patio Aspect',
      aspectLabel: 'KITCHEN ISLAND & PATIO ASPECT',
      image: '/images/projects/adelaide-luxury-residence/kitchen-island-patio-3.jpg',
      alt: 'Adelaide Residence — Kitchen island looking toward sliding patio doors with seamless daylight reflection by Strovyn Painting Co.',
    },
  ] as VerifiedProjectGalleryItem[],
};

function mapFeaturedProject(featured?: PublicProjectDetail | null) {
  if (!featured) return VERIFIED_PROJECT;

  const isLegacyNorthAdelaide = featured.slug === VERIFIED_PROJECT.slug;
  const views: VerifiedProjectGalleryItem[] =
    featured.galleryImages.length >= 2
      ? [
          {
            id: 'view-cover',
            viewTitle: isLegacyNorthAdelaide ? VERIFIED_PROJECT.views[0].viewTitle : 'Primary View',
            aspectLabel: isLegacyNorthAdelaide
              ? VERIFIED_PROJECT.views[0].aspectLabel
              : 'ARCHITECTURAL PRIMARY',
            image: featured.heroImage,
            alt: featured.title,
          },
          ...featured.galleryImages
            .filter((img, idx) => img !== featured.heroImage || idx > 0)
            .slice(0, 2)
            .map((img, idx) => ({
              id: `view-${idx + 2}`,
              viewTitle:
                isLegacyNorthAdelaide && VERIFIED_PROJECT.views[idx + 1]
                  ? VERIFIED_PROJECT.views[idx + 1].viewTitle
                  : `Surface Detail 0${idx + 2}`,
              aspectLabel:
                isLegacyNorthAdelaide && VERIFIED_PROJECT.views[idx + 1]
                  ? VERIFIED_PROJECT.views[idx + 1].aspectLabel
                  : `COMMISSION ARCHIVE 0${idx + 2}`,
              image: img,
              alt: `${featured.title} — View ${idx + 2}`,
            })),
        ]
      : [
          {
            id: 'view-cover',
            viewTitle: 'Primary View',
            aspectLabel: 'ARCHITECTURAL PRIMARY',
            image: featured.heroImage,
            alt: featured.title,
          },
        ];

  return {
    id: featured.slug,
    title: isLegacyNorthAdelaide ? VERIFIED_PROJECT.title : featured.title,
    subtitle: featured.finishes || VERIFIED_PROJECT.subtitle,
    slug: featured.slug,
    category: featured.category,
    location: featured.location,
    overview: featured.description,
    views,
  };
}

export interface FeaturedProjectsProps {
  className?: string;
  featuredProject?: PublicProjectDetail | null;
}

export const FeaturedProjects: React.FC<FeaturedProjectsProps> = ({
  className = '',
  featuredProject,
}) => {
  const activeProject = mapFeaturedProject(featuredProject);

  if (featuredProject === null) {
    return (
      <section
        id="projects"
        aria-label="Featured Architectural Projects"
        className={`relative w-full bg-[#F7F5F2] dark:bg-[#131211] text-[#161413] dark:text-[#F5F3EF] py-20 md:py-28 border-b border-[#E2DFDA] dark:border-[#2F2D27] overflow-hidden ${className}`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
          <span className="font-mono text-[11px] uppercase tracking-[0.26em] text-[#A70401] dark:text-[#F43125] block">
            Selected Work
          </span>
          <p className="font-sans text-sm text-[#65625D] dark:text-[#A19E97]">
            Architectural commission case studies are currently being updated.
          </p>
          <Button variant="outline" size="md" href="/projects">
            View Portfolio
          </Button>
        </div>
      </section>
    );
  }

  return (
    <section
      id="projects"
      aria-label="Featured Architectural Projects"
      className={`relative w-full bg-[#F7F5F2] dark:bg-[#131211] text-[#161413] dark:text-[#F5F3EF] py-20 md:py-28 border-b border-[#E2DFDA] dark:border-[#2F2D27] overflow-hidden ${className}`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col md:flex-row md:items-end justify-between border-b border-[#E2DFDA] dark:border-[#2F2D27] pb-6 mb-12 gap-6"
        >
          <div>
            <span className="font-mono text-[11px] uppercase tracking-[0.26em] text-[#A70401] dark:text-[#F43125] block mb-3">
              Selected Work
            </span>
            <h2 className="type-section-title text-4xl sm:text-5xl md:text-6xl uppercase text-[#161413] dark:text-[#F5F3EF] max-w-2xl">
              Featured Commissions.
            </h2>
          </div>

          <Button variant="outline" size="md" href="/projects">
            View All Projects &rarr;
          </Button>
        </motion.div>

        {/* Hairline Architectural Commission Card */}
        <div className="border border-[#E2DFDA] dark:border-[#2F2D27] bg-white dark:bg-[#1B1A18] overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 border-b border-[#E2DFDA] dark:border-[#2F2D27]">
            {/* Primary View */}
            <div className="lg:col-span-7 relative aspect-[16/10] lg:aspect-auto lg:min-h-[420px] overflow-hidden bg-[#161413] group">
              <Link
                href={`/projects/${activeProject.slug}`}
                className="relative block w-full h-full cursor-pointer"
                aria-label={`${activeProject.title} - ${activeProject.views[0].viewTitle}`}
              >
                <Image
                  src={activeProject.views[0].image}
                  alt={activeProject.views[0].alt}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 60vw"
                  className="object-cover object-center transition-transform duration-1000 ease-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

                <div className="absolute top-4 left-4 z-10 flex items-center gap-2">
                  <span className="font-mono text-[10px] bg-[#A70401] text-white px-2.5 py-1 tracking-[0.18em] uppercase">
                    {activeProject.category}
                  </span>
                </div>

                <div className="absolute bottom-4 left-4 right-4 z-10 font-mono text-[10px] text-white/90 uppercase tracking-[0.18em] flex items-center justify-between pointer-events-none">
                  <span>{activeProject.views[0].aspectLabel}</span>
                  <span>{activeProject.location}</span>
                </div>
              </Link>
            </div>

            {/* Project Narrative Column */}
            <div className="lg:col-span-5 p-6 sm:p-10 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-[#65625D] dark:text-[#A19E97] mb-3">
                  <span>{activeProject.location}</span>
                  <span className="text-[#A70401] dark:text-[#F43125] font-bold">Completed</span>
                </div>

                <h3 className="type-card-title text-3xl sm:text-4xl uppercase text-[#161413] dark:text-[#F5F3EF] mb-2">
                  <Link
                    href={`/projects/${activeProject.slug}`}
                    className="hover:text-[#A70401] dark:hover:text-[#F43125] transition-colors"
                  >
                    {activeProject.title}
                  </Link>
                </h3>

                <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#A70401] dark:text-[#F43125] block mb-4">
                  {activeProject.subtitle}
                </span>

                <p className="font-sans text-sm text-[#65625D] dark:text-[#A19E97] leading-relaxed mb-6">
                  {activeProject.overview}
                </p>

                <div className="space-y-2.5 border-t border-[#E2DFDA] dark:border-[#2F2D27] pt-4 text-xs font-mono">
                  <div className="flex justify-between gap-4">
                    <span className="text-[#65625D] dark:text-[#A19E97] uppercase">Scope</span>
                    <span className="text-[#161413] dark:text-[#F5F3EF] text-right">Living, Dining &amp; Kitchen Interior</span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-[#65625D] dark:text-[#A19E97] uppercase">Surface Prep</span>
                    <span className="text-[#161413] dark:text-[#F5F3EF] text-right">Planar Skim &amp; Dustless Sanding</span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-[#65625D] dark:text-[#A19E97] uppercase">Finish</span>
                    <span className="text-[#161413] dark:text-[#F5F3EF] text-right">Light-Responsive Wall &amp; Ceiling</span>
                  </div>
                </div>
              </div>

              <div className="pt-6 border-t border-[#E2DFDA] dark:border-[#2F2D27] mt-6 flex items-center justify-between">
                <span className="font-mono text-[11px] text-[#65625D] dark:text-[#A19E97] uppercase tracking-widest">
                  {activeProject.views.length} Gallery Views
                </span>
                <Link
                  href={`/projects/${activeProject.slug}`}
                  className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#A70401] dark:text-[#F43125] hover:text-[#161413] dark:hover:text-white font-bold transition-colors inline-flex items-center gap-2"
                >
                  <span>Explore Case Study</span>
                  <span aria-hidden="true">&nearr;</span>
                </Link>
              </div>
            </div>
          </div>

          {/* Secondary Views Hairline Grid */}
          {activeProject.views.length > 1 && (
            <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[#E2DFDA] dark:divide-[#2F2D27]">
              {activeProject.views.slice(1).map((view) => (
                <div
                  key={view.id}
                  className="group flex flex-col justify-between p-6 sm:p-8"
                >
                  <Link
                    href={`/projects/${activeProject.slug}`}
                    className="relative aspect-[16/10] w-full overflow-hidden bg-[#161413] block cursor-pointer mb-4"
                    aria-label={`${activeProject.title} - ${view.viewTitle}`}
                  >
                    <Image
                      src={view.image}
                      alt={view.alt}
                      fill
                      sizes="(max-width: 768px) 100vw, 50vw"
                      className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                    <div className="absolute bottom-3 left-3 right-3 font-mono text-[10px] text-white uppercase tracking-[0.16em] bg-black/60 px-2.5 py-1 pointer-events-none">
                      {view.aspectLabel}
                    </div>
                  </Link>

                  <div className="flex items-center justify-between">
                    <span className="type-card-title text-lg uppercase text-[#161413] dark:text-[#F5F3EF]">
                      {view.viewTitle}
                    </span>
                    <Link
                      href={`/projects/${activeProject.slug}`}
                      className="font-mono text-[11px] text-[#A70401] dark:text-[#F43125] hover:text-[#161413] dark:hover:text-white uppercase tracking-[0.16em] font-bold transition-colors inline-flex items-center gap-1"
                    >
                      <span>View Detail</span>
                      <span aria-hidden="true">&rarr;</span>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default FeaturedProjects;
