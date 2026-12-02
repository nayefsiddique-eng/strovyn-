import React from 'react';
import { ClipboardCheck, Layers, MapPin, ShieldCheck } from 'lucide-react';

const TRUST_PILLARS = [
  {
    icon: Layers,
    title: 'Methodical Preparation',
    detail:
      'Every project begins with full surface masking, floor protection, patching, sanding, and raking-light inspection before finish coats.',
  },
  {
    icon: ShieldCheck,
    title: 'Trade-Grade Coatings',
    detail:
      'Low-VOC interior paints, UV-resilient exterior systems, and fine waterborne enamels specified for South Australian conditions.',
  },
  {
    icon: ClipboardCheck,
    title: 'Walkthrough Sign-Off',
    detail:
      'Clean daily site standards, crisp cut lines around trim and glazing, and a structured final inspection with the homeowner or builder.',
  },
  {
    icon: MapPin,
    title: 'Adelaide & Greater SA',
    detail:
      'South Australian owned and operated across Adelaide Metro, inner suburbs, coastal residences, and the Adelaide Hills.',
  },
];

export const ConfidenceInEveryCoat: React.FC<{ className?: string }> = ({
  className = '',
}) => {
  return (
    <section
      aria-labelledby="confidence-heading"
      className={`w-full bg-[#ECE8E1] dark:bg-[#111111] text-[#20211F] dark:text-white py-20 sm:py-24 border-b border-black/10 dark:border-white/10 transition-colors duration-200 ${className}`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <span className="w-5 h-[2px] bg-[#CC0000]" aria-hidden="true" />
              <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#67645F] dark:text-zinc-400">
                Standards &amp; Accountability
              </span>
            </div>
            <h2
              id="confidence-heading"
              className="font-display uppercase text-3xl sm:text-4xl lg:text-5xl leading-[0.96] tracking-[-0.015em] text-[#20211F] dark:text-white"
            >
              Confidence in <span className="text-[#CC0000]">Every Coat</span>
            </h2>
          </div>

          <p className="font-sans text-sm sm:text-base text-[#67645F] dark:text-zinc-400 max-w-md leading-relaxed">
            Clear written scopes, documented surface preparation, and disciplined site
            execution from initial walkthrough to final handover.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {TRUST_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="bg-[#FFFFFF] dark:bg-[#0A0A0A] border border-black/10 dark:border-white/10 hover:border-[#CC0000]/45 p-6 flex flex-col gap-4 transition-colors duration-200"
              >
                <div className="w-10 h-10 border border-black/10 dark:border-white/15 bg-[#F5F3EF] dark:bg-[#141414] flex items-center justify-center text-[#CC0000]">
                  <Icon size={18} aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-sans font-semibold text-lg tracking-tight text-[#20211F] dark:text-white mb-2">
                    {pillar.title}
                  </h3>
                  <p className="font-sans text-xs sm:text-sm text-[#67645F] dark:text-zinc-400 leading-relaxed">
                    {pillar.detail}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default ConfidenceInEveryCoat;
