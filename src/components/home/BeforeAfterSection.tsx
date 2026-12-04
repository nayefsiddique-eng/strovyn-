'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';

export interface TransformationCardItem {
  id: string;
  label: string;
  caption: string;
  imageSrc: string;
  imageAlt: string;
  tag?: string;
}

export interface BeforeAfterSectionProps {
  items?: [TransformationCardItem, TransformationCardItem];
  className?: string;
}

const DEFAULT_TRANSFORMATION_ITEMS: [TransformationCardItem, TransformationCardItem] = [
  {
    id: 'before',
    label: 'BEFORE STROVYN',
    caption: 'Painting and preparation in progress',
    imageSrc: '/images/before-after/before-strovyn.webp',
    imageAlt:
      'Interior residential wall and timber floor masked with painter tape and drop sheets during surface preparation',
    tag: '01 / PREPARATION',
  },
  {
    id: 'after',
    label: 'AFTER STROVYN',
    caption: 'A beautifully finished living space',
    imageSrc: '/images/before-after/after-strovyn.webp',
    imageAlt:
      'Completed residential living room with crisp matte white walls, clean trim lines, and finished styling',
    tag: '02 / COMPLETION',
  },
];

export const BeforeAfterSection: React.FC<BeforeAfterSectionProps> = ({
  items = DEFAULT_TRANSFORMATION_ITEMS,
  className = '',
}) => {
  return (
    <section
      id="transformation"
      aria-labelledby="transformation-heading"
      className={`w-full py-20 sm:py-24 px-4 sm:px-6 lg:px-8 bg-[#F5F3EF] dark:bg-[#0A0A0A] border-b border-black/10 dark:border-white/10 transition-colors duration-200 ${className}`}
    >
      <div className="max-w-6xl mx-auto">
        <div className="max-w-2xl mb-12 sm:mb-14">
          <div className="flex items-center gap-3 mb-3">
            <span className="h-[1.5px] w-7 bg-[#CC0000]" aria-hidden="true" />
            <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#CC0000] dark:text-[#F43125]">
              THE STROVYN TRANSFORMATION
            </span>
          </div>
          <h2
            id="transformation-heading"
            className="font-display text-4xl sm:text-5xl lg:text-6xl uppercase tracking-tight leading-[0.98] text-[#20211F] dark:text-[#F5F3EF]"
          >
            Before STROVYN. After STROVYN.
          </h2>
          <p className="font-sans text-sm sm:text-base text-[#67645F] dark:text-zinc-300 mt-4 leading-relaxed">
            Discover the difference thoughtful preparation, precise painting and a beautifully
            finished space can make.
          </p>
        </div>

        <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
          {items.map((card, index) => (
            <motion.article
              key={card.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: index * 0.08 }}
              className="group flex flex-col bg-[#ECE8E1]/65 dark:bg-[#141414] border border-black/10 dark:border-white/10 overflow-hidden transition-colors duration-200 hover:border-[#CC0000]/50 dark:hover:border-[#CC0000]/60"
            >
              <div className="relative w-full aspect-[3/4] overflow-hidden bg-[#E3DED5] dark:bg-zinc-900">
                <Image
                  src={card.imageSrc}
                  alt={card.imageAlt}
                  fill
                  sizes="(max-width: 767px) 92vw, 400px"
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                />
                {card.tag && (
                  <span className="absolute top-3 left-3 px-2.5 py-1 bg-[#0A0A0A]/80 text-white font-mono text-[10px] uppercase tracking-[0.18em] backdrop-blur-sm">
                    {card.tag}
                  </span>
                )}
              </div>

              <div className="p-5 sm:p-6 border-t border-black/10 dark:border-white/10 flex flex-col gap-1.5">
                <h3 className="font-display text-xl sm:text-2xl uppercase tracking-wide text-[#20211F] dark:text-white">
                  {card.label}
                </h3>
                <p className="font-sans text-sm text-[#67645F] dark:text-zinc-400">
                  {card.caption}
                </p>
              </div>
            </motion.article>
          ))}
        </div>

        <div className="mt-10 flex justify-center">
          <Link
            href="/projects"
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-[#20211F] dark:text-zinc-200 hover:text-[#CC0000] dark:hover:text-[#F43125] border-b border-black/20 dark:border-white/20 hover:border-[#CC0000] pb-1 transition-colors"
          >
            <span>Explore Completed Projects</span>
            <span aria-hidden="true">&#8599;</span>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default BeforeAfterSection;
