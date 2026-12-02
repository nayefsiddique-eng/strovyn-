'use client';

import React from 'react';
import Image from 'next/image';

const chapters = [
  {
    number: '01',
    title: 'South Australian, Through and Through',
    description:
      'Strovyn serves Adelaide and greater South Australia with pride. From sandstone villas and character cottages to modern coastal builds, we turn up when we say we will and stand behind every finish.',
  },
  {
    number: '02',
    title: 'Written Quotes & Clear Accountability',
    description:
      'Every project starts with an on-site walkthrough, a clear written scope, and honest timeframes. You know what is being prepped, which paints are specified, and when rooms will be handed back.',
  },
  {
    number: '03',
    title: 'Paint, Taken Seriously',
    description:
      'We use proven low-VOC interior acrylics, hard-wearing trim enamels, and weather-tested exterior coatings suited to Adelaide heat, UV, and coastal air — with colour advice in your home’s real light.',
  },
  {
    number: '04',
    title: 'Prep First, Finish Lasts',
    description:
      'Most of a paint job’s longevity is won before the first topcoat. We mask cleanly, patch cracks, spot-prime, and sand with HEPA dust extraction so walls look even years after the last brush is cleaned.',
  },
];

export const CraftManifesto: React.FC = () => {
  return (
    <section
      id="about"
      aria-label="The Strovyn Standard"
      className="w-full bg-[#ECE8E1] dark:bg-[#0A0A0A] text-[#20211F] dark:text-white py-20 sm:py-28 border-b border-black/10 dark:border-white/10 transition-colors duration-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Sticky Column */}
          <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-6">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <span className="w-5 h-[2px] bg-[#CC0000]" aria-hidden="true" />
                <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#67645F] dark:text-zinc-400">
                  Who We Are
                </span>
              </div>
              <h2 className="font-display uppercase text-4xl sm:text-5xl leading-[0.94] tracking-[-0.02em] mb-4">
                <span className="block text-[#20211F] dark:text-white">The Strovyn</span>
                <span className="block text-[#CC0000]">Approach</span>
              </h2>
              <p className="font-sans text-sm sm:text-base text-[#67645F] dark:text-zinc-400 leading-relaxed">
                How we quote, how we prepare every surface, and how we leave your
                home at the end of each day.
              </p>
            </div>

            <div className="relative aspect-[16/10] w-full rounded-xl overflow-hidden border border-black/10 dark:border-white/10 bg-[#141414]">
              <Image
                src="/images/painting/brushwork-trim-craftsmanship.jpg"
                alt="Painter cutting a crisp white satin enamel edge along a timber window frame"
                fill
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
              <span className="absolute bottom-4 left-4 font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-200">
                Hand-Cut Precision &mdash; Adelaide, SA
              </span>
            </div>
          </div>

          {/* Right 4-Chapter Craft Column */}
          <div className="lg:col-span-7 divide-y divide-black/10 dark:divide-white/10 border-t border-b border-black/10 dark:border-white/10">
            {chapters.map((chapter) => (
              <div key={chapter.number} className="py-8 sm:py-10">
                <span className="font-mono text-xs text-[#CC0000] dark:text-[#F43125] block mb-2">
                  {chapter.number}
                </span>
                <h3 className="font-sans font-semibold text-2xl sm:text-3xl text-[#20211F] dark:text-white tracking-tight mb-3">
                  {chapter.title}
                </h3>
                <p className="font-sans text-sm sm:text-base text-[#67645F] dark:text-zinc-400 leading-relaxed">
                  {chapter.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default CraftManifesto;
