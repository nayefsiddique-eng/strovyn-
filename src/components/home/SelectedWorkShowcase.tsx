'use client';

import React from 'react';
import Link from 'next/link';
import type { PublicProjectDetail } from '@/lib/cms/publicProjects';
import {
  ProjectTransformationComparison,
  type GalleryStageItem,
} from './ProjectTransformationComparison';

export interface SelectedWorkShowcaseProps {
  featuredProject?: PublicProjectDetail | null;
  className?: string;
}

export const SelectedWorkShowcase: React.FC<SelectedWorkShowcaseProps> = ({
  featuredProject,
  className = '',
}) => {
  if (!featuredProject) {
    return (
      <section
        id="work"
        aria-label="Recent Work and Craft Showcase"
        className={`w-full bg-[#F5F3EF] dark:bg-[#0A0A0A] text-[#20211F] dark:text-white py-20 sm:py-28 border-b border-black/10 dark:border-white/10 transition-colors duration-200 ${className}`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#CC0000] dark:text-[#F43125] block mb-3">
                03 / Featured Work
              </span>
              <h2 className="font-display text-4xl sm:text-5xl uppercase tracking-tight">
                Recent Adelaide Craft
              </h2>
            </div>
            <Link
              href="/projects"
              className="font-mono text-xs uppercase tracking-[0.18em] text-[#20211F] dark:text-white hover:text-[#CC0000] dark:hover:text-[#F43125] transition-colors inline-flex items-center gap-2"
            >
              <span>View Project Portfolio</span>
              <span aria-hidden="true">&rarr;</span>
            </Link>
          </div>
          <div className="border border-black/10 dark:border-white/15 bg-white/70 dark:bg-[#141513] p-8 sm:p-12 flex flex-col md:flex-row md:items-center justify-between gap-8">
            <div className="max-w-2xl">
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#7E6340] dark:text-[#C9B28F] mb-3">
                Portfolio Curation in Progress
              </p>
              <h3 className="font-display text-2xl sm:text-3xl uppercase tracking-tight mb-3">
                Verified Completed Projects Coming Soon
              </h3>
              <p className="font-sans text-sm sm:text-base text-[#67645F] dark:text-zinc-400 leading-relaxed">
                We only publish verified Adelaide residential, heritage, and commercial commissions photographed with homeowner and client approval. Request an on-site consultation to view relevant finish samples in person.
              </p>
            </div>
            <Link
              href="/#quote"
              className="shrink-0 inline-flex items-center justify-center px-6 py-3.5 bg-[#CC0000] hover:bg-[#AA0000] text-white font-mono text-xs uppercase tracking-[0.18em] transition-colors"
            >
              Request Site Visit
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const projectSlug = featuredProject.slug;
  const projectTitle = featuredProject.title;
  const projectLocation = featuredProject.location;
  const projectDescription = featuredProject.description;

  // Only use interactive split comparison when CMS provides a verified matching before/after pair
  const matchingPair = featuredProject.beforeAfterPairs?.[0];

  const galleryStages: GalleryStageItem[] = [
    ...(featuredProject.heroImage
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
    ...(featuredProject.galleryImages ?? []).slice(0, 3).map((img, i) => ({
      label: `0${i + 2} · Site Gallery`,
      tag: 'Site Detail' as const,
      src: img,
      alt: `${projectTitle} detail view ${i + 1}`,
      caption: `${projectTitle} — ${projectLocation}`,
    })),
  ];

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
              <span className="w-5 h-[2px] bg-[#CC0000]" aria-hidden="true" />
              <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#67645F] dark:text-zinc-400">
                Selected Works
              </span>
            </div>
            <h2 className="font-display uppercase text-4xl sm:text-5xl lg:text-6xl leading-[0.94] tracking-[-0.02em]">
              <span className="block text-[#20211F] dark:text-white">Crafted Spaces,</span>
              <span className="block text-outline">Real Streets</span>
            </h2>
          </div>

          <Link
            href="/projects"
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-[#20211F] dark:text-zinc-300 hover:text-[#CC0000] dark:hover:text-white border-b border-black/20 dark:border-white/20 hover:border-[#CC0000] pb-1.5 self-start md:self-end transition-colors"
          >
            <span>View All Projects</span>
            <span aria-hidden="true">&rarr;</span>
          </Link>
        </div>

        {/* Large Image-Led Transformation Feature (~67% width, 500–580px tall) */}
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
                  Featured Project &middot; {projectLocation}
                </span>
                <h3 className="font-display uppercase text-3xl sm:text-4xl text-[#20211F] dark:text-white tracking-tight mb-4">
                  {projectTitle}
                </h3>
                <p className="font-sans text-sm sm:text-base text-[#67645F] dark:text-zinc-300 leading-relaxed mb-6">
                  {projectDescription}
                </p>

                <div className="space-y-3 border-t border-black/10 dark:border-white/10 pt-5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-mono uppercase tracking-[0.16em] text-[#67645F] dark:text-zinc-400">
                      Documentation
                    </span>
                    <span className="font-mono text-[#20211F] dark:text-white">
                      {matchingPair ? 'Matched Before / After' : 'Preparation & Completion'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono uppercase tracking-[0.16em] text-[#67645F] dark:text-zinc-400">
                      Location
                    </span>
                    <span className="font-mono text-[#20211F] dark:text-white">{projectLocation}</span>
                  </div>
                </div>
              </div>

              <div className="pt-5 border-t border-black/10 dark:border-white/10 flex flex-wrap items-center justify-between gap-4">
                <Link
                  href={`/projects/${projectSlug}`}
                  className="group inline-flex items-center gap-2 rounded-full bg-[#CC0000] hover:bg-[#20211F] dark:hover:bg-white text-white dark:hover:text-[#0A0A0A] px-6 py-3 font-mono text-xs uppercase tracking-[0.18em] transition-all duration-200 active:scale-[0.98]"
                >
                  <span>Full Case Study</span>
                  <span aria-hidden="true" className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">&#8599;</span>
                </Link>
              </div>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
};

export default SelectedWorkShowcase;
