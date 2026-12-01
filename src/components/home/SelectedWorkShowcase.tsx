'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import type { PublicProjectDetail } from '@/lib/cms/publicProjects';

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
];

export interface SelectedWorkShowcaseProps {
  featuredProject?: PublicProjectDetail | null;
  className?: string;
}

export const SelectedWorkShowcase: React.FC<SelectedWorkShowcaseProps> = ({
  featuredProject,
  className = '',
}) => {
  const projectSlug = featuredProject?.slug || 'the-north-adelaide-residence';
  const projectTitle = featuredProject?.title || 'North Adelaide Villa Residence';
  const projectLocation = featuredProject?.location || 'North Adelaide, SA';
  const projectHero =
    featuredProject?.heroImage ||
    '/images/projects/adelaide-luxury-residence/living-dining-2.jpg';
  const projectDescription =
    featuredProject?.description ||
    'Full interior repaint across open-plan living, kitchen joinery, ceilings, and trim — finished for even, glare-free natural daylight across every wall plane.';
  const isNorthAdelaide = projectSlug === 'the-north-adelaide-residence';

  return (
    <section
      id="work"
      aria-label="Recent Work and Craft Showcase"
      className={`w-full bg-[#0A0A0A] text-white py-20 sm:py-28 border-b border-white/10 ${className}`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <span className="w-5 h-[2px] bg-[#CC0000]" aria-hidden="true" />
              <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-zinc-400">
                Selected Work
              </span>
            </div>
            <h2 className="font-display uppercase text-4xl sm:text-6xl lg:text-7xl leading-[0.9] tracking-[-0.02em]">
              <span className="block text-white">Fresh Coats,</span>
              <span className="block text-outline">Real Streets</span>
            </h2>
          </div>

          <Link
            href="/projects"
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-zinc-300 hover:text-white border-b border-white/20 hover:border-[#CC0000] pb-1.5 self-start md:self-end transition-colors"
          >
            <span>View All Projects</span>
            <span aria-hidden="true">&rarr;</span>
          </Link>
        </div>

        {/* Featured CMS-Backed Project Card */}
        <div className="rounded-xl border border-white/10 bg-[#141414] overflow-hidden mb-8">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <Link
              href={`/projects/${projectSlug}`}
              className="lg:col-span-7 relative aspect-[16/10] lg:aspect-auto lg:min-h-[420px] overflow-hidden group"
            >
              <Image
                src={projectHero}
                alt={`${projectTitle} painted by Strovyn Painting Co. in ${projectLocation}`}
                fill
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="object-cover object-center transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
              <span className="absolute top-5 left-5 bg-[#CC0000] text-white font-mono text-[10px] uppercase tracking-[0.2em] px-3 py-1">
                Completed Project &middot; {projectLocation}
              </span>
            </Link>

            <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div>
                <h3 className="font-display uppercase text-3xl sm:text-4xl text-white tracking-tight mb-3">
                  {projectTitle}
                </h3>
                <p className="font-sans text-sm sm:text-base text-zinc-400 leading-relaxed mb-6">
                  {projectDescription}
                </p>

                {isNorthAdelaide ? (
                  <div className="grid grid-cols-2 gap-3">
                    <div className="relative aspect-[4/3] rounded-lg overflow-hidden border border-white/10">
                      <Image
                        src="/images/projects/adelaide-luxury-residence/transformation/before-1-preparation.png"
                        alt="North Adelaide residence during surface preparation with drop sheets and masking"
                        fill
                        sizes="(max-width: 1024px) 45vw, 18vw"
                        className="object-cover"
                      />
                      <span className="absolute bottom-2 left-2 bg-black/80 px-2 py-0.5 font-mono text-[9px] uppercase tracking-widest text-zinc-200">
                        Before &middot; Prep
                      </span>
                    </div>
                    <div className="relative aspect-[4/3] rounded-lg overflow-hidden border border-white/10">
                      <Image
                        src="/images/projects/adelaide-luxury-residence/transformation/after-1-kitchen-dining.png"
                        alt="Completed North Adelaide residence kitchen and living space after painting"
                        fill
                        sizes="(max-width: 1024px) 45vw, 18vw"
                        className="object-cover"
                      />
                      <span className="absolute bottom-2 left-2 bg-[#CC0000] px-2 py-0.5 font-mono text-[9px] uppercase tracking-widest text-white">
                        After &middot; Finished
                      </span>
                    </div>
                  </div>
                ) : (
                  featuredProject &&
                  featuredProject.galleryImages.length > 0 && (
                    <div className="grid grid-cols-2 gap-3">
                      {featuredProject.galleryImages.slice(0, 2).map((img, i) => (
                        <div
                          key={img}
                          className="relative aspect-[4/3] rounded-lg overflow-hidden border border-white/10"
                        >
                          <Image
                            src={img}
                            alt={`${projectTitle} gallery view ${i + 1}`}
                            fill
                            sizes="(max-width: 1024px) 45vw, 18vw"
                            className="object-cover"
                          />
                        </div>
                      ))}
                    </div>
                  )
                )}
              </div>

              <div className="pt-4 border-t border-white/10 flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-400">
                  Authentic Site Photography
                </span>
                <Link
                  href={`/projects/${projectSlug}`}
                  className="font-mono text-xs uppercase tracking-[0.18em] text-[#F43125] hover:text-white transition-colors"
                >
                  Case Study &#8599;
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* 3 Craft & Finish Specification Cards (Illustrative studies, clearly labeled) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
          {showcaseStudies.map((item) => (
            <div
              key={item.title}
              className="group relative aspect-[4/3] rounded-xl overflow-hidden border border-white/10 bg-[#141414]"
            >
              <Image
                src={item.image}
                alt={item.alt}
                fill
                sizes="(max-width: 768px) 100vw, 33vw"
                className="object-cover object-center transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
              <div className="absolute bottom-5 left-5 right-5">
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#F43125] block mb-1">
                  {item.label}
                </span>
                <h3 className="font-display uppercase text-2xl text-white tracking-tight">
                  {item.title}
                </h3>
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-300 mt-1">
                  {item.subtitle}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default SelectedWorkShowcase;
