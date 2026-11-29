'use client';

import React from 'react';
import { motion } from 'framer-motion';

export interface ProcessStep {
  number: string;
  title: string;
  subtitle: string;
  description: string;
  action: string;
}

export const processStages: ProcessStep[] = [
  {
    number: '01',
    title: 'Understand',
    subtitle: 'Diagnostic Consultation & Light Analysis',
    description:
      'We inspect on-site substrate integrity, moisture equilibrium, and natural raking light angles across architectural planes before formulating coating specifications.',
    action: 'Plan Review & Moisture Audit',
  },
  {
    number: '02',
    title: 'Prepare',
    subtitle: 'Zero-Deflection Substrate Engineering',
    description:
      'The vast majority of finish quality is won in preparation. We execute multi-pass skim coating, joint bedding, and dual-axis HEPA sanding under inspection lights.',
    action: 'Micro-Skim & HEPA Sanding',
  },
  {
    number: '03',
    title: 'Apply',
    subtitle: 'Calibrated Formulation & Conversion',
    description:
      'Precision spray and hand-cut applications using mineral silicates, artisanal lime washes, or 2K polyurethanes with zero lap marks and surgical edge clarity.',
    action: 'Micron-Calibrated Coating',
  },
  {
    number: '04',
    title: 'Refine',
    subtitle: 'Raking Light Audit & Handover',
    description:
      'Final surfaces are audited against natural daylight transitions. Zero orange-peel, zero texture telegraphing, and complete touch-up archives handed over.',
    action: 'Daylight Sign-Off & Archive',
  },
];

export interface StrovynApproachProps {
  className?: string;
}

export const StrovynApproach: React.FC<StrovynApproachProps> = ({ className = '' }) => {
  return (
    <section
      id="approach"
      aria-label="The Strovyn Approach"
      className={`relative w-full bg-[#F7F5F2] dark:bg-[#131211] text-[#161413] dark:text-[#F5F3EF] py-20 md:py-28 border-b border-[#E2DFDA] dark:border-[#2F2D27] overflow-hidden ${className}`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between border-b border-[#E2DFDA] dark:border-[#2F2D27] pb-6 mb-12 gap-6">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-[0.26em] text-[#A70401] dark:text-[#F43125] block mb-3">
              The Manifesto
            </span>
            <h2 className="type-section-title text-4xl sm:text-5xl md:text-6xl uppercase text-[#161413] dark:text-[#F5F3EF]">
              The Strovyn Approach.
            </h2>
          </div>

          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#65625D] dark:text-[#A19E97]">
            4-Stage Architectural Protocol
          </p>
        </div>

        {/* Official strovyn.com 4-Column Hairline Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-px border border-[#E2DFDA] dark:border-[#2F2D27] bg-[#E2DFDA] dark:bg-[#2F2D27]">
          {processStages.map((step, idx) => (
            <motion.article
              key={step.number}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{
                duration: 0.5,
                ease: [0.16, 1, 0.3, 1],
                delay: idx * 0.06,
              }}
              className="group relative bg-[#F7F5F2] dark:bg-[#131211] p-7 sm:p-8 flex flex-col justify-between transition-colors duration-300 hover:bg-white dark:hover:bg-[#1B1A18]"
            >
              <div>
                <div className="flex items-center justify-between mb-6">
                  <span className="font-mono text-xs tracking-[0.22em] text-[#A70401] dark:text-[#F43125] font-bold">
                    {step.number}
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#65625D] dark:text-[#A19E97]">
                    {step.action}
                  </span>
                </div>

                <h3 className="type-card-title text-2xl sm:text-3xl uppercase text-[#161413] dark:text-[#F5F3EF] mb-2">
                  {step.title}
                </h3>

                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#65625D] dark:text-[#A19E97] mb-4">
                  {step.subtitle}
                </p>

                <p className="font-sans text-sm text-[#65625D] dark:text-[#A19E97] leading-relaxed">
                  {step.description}
                </p>
              </div>

              {/* Official expanding crimson accent bar */}
              <div className="mt-8 pt-2">
                <span
                  aria-hidden="true"
                  className="block h-[2px] w-10 bg-[#A70401] dark:bg-[#F43125] transition-all duration-500 ease-out group-hover:w-full"
                />
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default StrovynApproach;
