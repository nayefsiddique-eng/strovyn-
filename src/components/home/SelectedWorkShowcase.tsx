'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import type { PublicProjectDetail } from '@/lib/cms/publicProjects';
import {
  ProjectTransformationComparison,
  type GalleryStageItem,
} from './ProjectTransformationComparison';

const showcaseStudies = [
  {
    label: 'Exterior Finish Study',
    title: 'Rendered Facade & Charcoal Trim',
    subtitle: 'Adelaide Metro Specification',
    image: '/images/painting/exterior-adelaide-painting.jpg',
    alt: 'Contemporary Adelaide rendered exterior painted in warm off-white and charcoal trim',
  },
  {
    label: 'Joinery & Enamel Study',
    title: 'Hand-Cut Timber Architraves',
    subtitle: 'Satin Waterborne Enamel',
    image: '/images/painting/brushwork-trim-craftsmanship.jpg',
    alt: 'Close-up of clean brush cut line on white timber window trim',
  },
  {
    label: 'Feature Finish Study',
    title: 'Matte Plaster & Lime Wash',
    subtitle: 'Natural Daylight Colour Testing',
    image: '/images/architectural-paint-swatch.jpg',
    alt: 'Warm matte architectural paint finish sample under natural daylight',
  },
  {
    label: 'Conceptual Roof Study · Illustrative',
    title: 'Monument & Heritage Roof Profiles',
    subtitle: 'Illustrative Tile & Metal Coating Study',
    image: '/images/roof/05-heritage-finished-roof.webp',
    alt: 'Illustrative conceptual roof finish study of a heritage Adelaide residence with charcoal tiled roof',
    href: '/services/roof-painting-adelaide',
  },
];

const ILLUSTRATIVE_RESIDENCE_STAGES: GalleryStageItem[] = [
  {
    label: '01 · Completed Living Room',
    tag: 'Completed Finish',
    src: '/images/projects/adelaide-luxury-residence/living-dining-2.jpg',
    alt: 'Illustrative architectural interior living room finish under natural daylight',
    caption:
      'Glare-free architectural finish inspected under natural Adelaide afternoon light.',
  },
  {
    label: '02 · Preparation & Masking',
    tag: 'Preparation Stage',
    src: '/images/projects/adelaide-luxury-residence/transformation/before-1-preparation.png',
    alt: 'Illustrative surface preparation stage with drop sheets and masking',
    caption:
      'Floor protection, taped architraves, and full substrate sanding prior to finish coats.',
  },
  {
    label: '03 · Primed Living Plane',
    tag: 'Preparation Stage',
    src: '/images/projects/adelaide-luxury-residence/transformation/before-2-primed-space.png',
    alt: 'Illustrative primed wall planes before final finish coats',
    caption:
      'Uniform undercoat sealing across living room and hallway planes for even sheen.',
  },
  {
    label: '04 · Completed Kitchen',
    tag: 'Completed Finish',
    src: '/images/projects/adelaide-luxury-residence/transformation/after-1-kitchen-dining.png',
    alt: 'Illustrative kitchen and dining finish specification after painting',
    caption:
      'Crisp low-sheen walls paired with durable satin doors, skirtings, and timber trim.',
  },
];

export interface SelectedWorkShowcaseProps {
  featuredProject?: PublicProjectDetail | null;
  className?: string;
}

export const SelectedWorkShowcase: React.FC<SelectedWorkShowcaseProps> = ({
  featuredProject,
  className = '',
}) => {
  const hasCmsProject = Boolean(featuredProject);
  const projectTitle =
    featuredProject?.title || 'Architectural Interior Finish Study';
  const projectLocation =
    featuredProject?.location || 'Adelaide Specification';
  const projectDescription =
    featuredProject?.description ||
    'Illustrative preparation-to-completion study across open-plan living, kitchen joinery, ceilings, and trim — demonstrating our glare-free natural daylight finish standard.';

  const matchingPair = featuredProject?.beforeAfterPairs?.[0];

  const galleryStages: GalleryStageItem[] = hasCmsProject
    ? [
        ...(featuredProject?.heroImage
          ? [
              {
                label: '01 · Completed Residence',
                tag: 'Completed Finish' as const,
                src: featuredProject.heroImage,
                alt: `${projectTitle} completed finish in ${projectLocation}`,
                caption: projectDescription,
              },
            ]
          : []),
        ...(featuredProject?.galleryImages ?? []).slice(0, 3).map((img, i) => ({
          label: `0${i + 2} · Site Gallery`,
          tag: 'Site Detail' as const,
          src: img,
          alt: `${projectTitle} detail view ${i + 1}`,
          caption: `${projectTitle} — ${projectLocation}`,
        })),
      ]
    : ILLUSTRATIVE_RESIDENCE_STAGES;

  const ctaHref = hasCmsProject
    ? `/projects/${featuredProject!.slug}`
    : '/projects';
  const ctaLabel = hasCmsProject ? 'Full Case Study' : 'Explore Project Portfolio';

  return (
    <section
      id="work"
      aria-label="Recent Work and Craft Showcase"
      className={`w-full bg-[#F5F3EF] dark:bg-[#0A0A0A] text-[#20211F] dark:text-white py-20 sm:py-28 border-b border-black/10 dark:border-white/10 transition-colors duration-200 ${className}`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <span className="h-[1.5px] w-7 bg-[#CC0000]" aria-hidden="true" />
              <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#CC0000] dark:text-[#F43125]">
                03 / Featured Work
              </span>
            </div>
            <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl uppercase tracking-tight">
              Recent Adelaide Craft
            </h2>
          </div>
          <Link
            href="/projects"
            className="font-mono text-xs uppercase tracking-[0.18em] text-[#20211F] dark:text-white hover:text-[#CC0000] dark:hover:text-[#F43125] transition-colors inline-flex items-center gap-2"
          >
            <span>View All Projects</span>
            <span aria-hidden="true">&rarr;</span>
          </Link>
        </div>

        {/* Large Image-Led Transformation Feature */}
        <div className="rounded-xl border border-black/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#141414] overflow-hidden mb-10 shadow-sm dark:shadow-none">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <ProjectTransformationComparison
                projectTitle={projectTitle}
                projectLocation={projectLocation}
                matchingBeforeImage={matchingPair?.beforeUrl}
                matchingAfterImage={matchingPair?.afterUrl}
                matchingBeforeAlt={matchingPair?.beforeAlt || undefined}
                matchingAfterAlt={matchingPair?.afterAlt || undefined}
                galleryStages={galleryStages}
              />
            </div>

            <div className="lg:col-span-4 p-6 sm:p-8 flex flex-col justify-between gap-6 border-t lg:border-t-0 lg:border-l border-black/10 dark:border-white/10">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#CC0000] dark:text-[#F43125] block mb-2">
                  {hasCmsProject
                    ? `Featured Project · ${projectLocation}`
                    : `Illustrative Finish Study · ${projectLocation}`}
                </span>
                <h3 className="font-display uppercase text-3xl sm:text-4xl text-[#20211F] dark:text-white tracking-tight mb-4">
                  {projectTitle}
                </h3>
                <p className="font-sans text-sm sm:text-base text-[#67645F] dark:text-zinc-300 leading-relaxed mb-6">
                  {projectDescription}
                </p>

                <div className="space-y-3 border-t border-black/10 dark:border-white/10 pt-5 text-xs">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-mono uppercase tracking-[0.16em] text-[#67645F] dark:text-zinc-400">
                      Documentation
                    </span>
                    <span className="font-mono text-[#20211F] dark:text-white text-right">
                      {matchingPair
                        ? 'Matched Before / After'
                        : 'Preparation & Completion'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-mono uppercase tracking-[0.16em] text-[#67645F] dark:text-zinc-400">
                      {hasCmsProject ? 'Location' : 'Category'}
                    </span>
                    <span className="font-mono text-[#20211F] dark:text-white text-right">
                      {hasCmsProject ? projectLocation : 'Illustrative Finish Study'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-5 border-t border-black/10 dark:border-white/10 flex flex-wrap items-center justify-between gap-4">
                <Link
                  href={ctaHref}
                  className="group inline-flex items-center gap-2 rounded-full bg-[#CC0000] hover:bg-[#20211F] dark:hover:bg-white text-white dark:hover:text-[#0A0A0A] px-6 py-3 font-mono text-xs uppercase tracking-[0.18em] transition-all duration-200 active:scale-[0.98]"
                >
                  <span>{ctaLabel}</span>
                  <span
                    aria-hidden="true"
                    className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  >
                    &#8599;
                  </span>
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Craft & Illustrative Finish Specification Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
          {showcaseStudies.map((item) => {
            const cardInner = (
              <>
                <Image
                  src={item.image}
                  alt={item.alt}
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  className="object-cover object-center transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
                <div className="absolute bottom-5 left-5 right-5">
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#F43125] block mb-1">
                    {item.label}
                  </span>
                  <h3 className="font-display uppercase text-xl sm:text-2xl text-white tracking-tight">
                    {item.title}
                  </h3>
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-300 mt-1">
                    {item.subtitle}
                  </p>
                </div>
              </>
            );
            return 'href' in item && item.href ? (
              <Link
                key={item.title}
                href={item.href}
                className="group relative aspect-[4/3] rounded-xl overflow-hidden border border-black/10 dark:border-white/10 hover:border-[#CC0000]/60 bg-[#141414] block"
              >
                {cardInner}
              </Link>
            ) : (
              <div
                key={item.title}
                className="group relative aspect-[4/3] rounded-xl overflow-hidden border border-black/10 dark:border-white/10 bg-[#141414]"
              >
                {cardInner}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default SelectedWorkShowcase;
