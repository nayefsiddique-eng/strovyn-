'use client';

import React from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import Button from '@/components/ui/Button';

export interface EditorialStatementProps {
  className?: string;
}

export const EditorialStatement: React.FC<EditorialStatementProps> = ({ className = '' }) => {
  return (
    <section
      id="editorial-statement"
      aria-label="Editorial Brand Statement"
      className={`relative w-full bg-[#F7F5F2] dark:bg-[#131211] text-[#161413] dark:text-[#F5F3EF] py-20 md:py-32 border-b border-[#E2DFDA] dark:border-[#2F2D27] overflow-hidden ${className}`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left Column: Editorial Typography & Narrative */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 flex flex-col justify-between"
          >
            <div>
              <span className="font-mono text-[11px] uppercase tracking-[0.26em] text-[#A70401] dark:text-[#F43125] block mb-4">
                The Strovyn Principle
              </span>

              <h2 className="type-section-title text-4xl sm:text-5xl md:text-6xl text-[#161413] dark:text-[#F5F3EF] mb-6 uppercase">
                More Than A Coat Of Paint.
              </h2>

              <p className="font-sans text-lg sm:text-xl text-[#65625D] dark:text-[#A19E97] leading-relaxed mb-8">
                Great finishes begin long before the first brushstroke. Preparation,
                attention to detail, and the right finishing approach shape the result.
              </p>

              <div className="space-y-4 font-sans text-base text-[#161413]/85 dark:text-[#F5F3EF]/85 leading-relaxed border-l-2 border-[#A70401] dark:border-[#F43125] pl-6 my-8">
                <p>
                  At Strovyn Painting Co., we treat architectural coatings not as
                  cosmetic coverage, but as the critical tactile skin of a built
                  environment. Our craftsmen execute exacting finishes with zero
                  substrate deflection, laser-straight shadow lines, and
                  dust-controlled HEPA extraction on-site.
                </p>
                <p className="text-sm text-[#65625D] dark:text-[#A19E97]">
                  Calibrated against South Australian natural light transitions to
                  preserve visual clarity from morning through dusk.
                </p>
              </div>
            </div>

            <div className="pt-2">
              <Button variant="outline" size="md" href="/about">
                Our Standards &rarr;
              </Button>
            </div>
          </motion.div>

          {/* Right Column: Authentic Completed Architectural Interior */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 relative aspect-[4/3] lg:aspect-[5/4] w-full overflow-hidden bg-[#EEEBE7] dark:bg-[#1B1A18] border border-[#E2DFDA] dark:border-[#2F2D27] group"
          >
            <Image
              src="/images/projects/adelaide-luxury-residence/living-kitchen-1.jpg"
              alt="Completed Adelaide Residence interior wall and ceiling planes finished by Strovyn Painting Co."
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover object-center transition-transform duration-1000 ease-out group-hover:scale-[1.03]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />

            <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between text-white font-mono text-[11px] uppercase tracking-[0.2em] z-10">
              <span>Preparation Discipline</span>
              <span className="border border-white/35 bg-black/45 px-2.5 py-1 text-[10px]">
                Adelaide SA
              </span>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default EditorialStatement;
