import React from 'react';
import type { Metadata } from 'next';
import { WallColourVisualiser } from '@/components/visualiser/WallColourVisualiser';

export const metadata: Metadata = {
  title: 'Wall Colour Visualiser (Preview)',
  description:
    'Preview illustrative interior paint finishes on your own room photographs locally in your browser.',
  alternates: { canonical: '/visualiser' },
};

export default function VisualiserPage() {
  return (
    <main className="w-full min-h-screen bg-ivory text-charcoal pt-20">
      <React.Suspense
        fallback={
          <section
            aria-label="Strovyn Wall Colour Visualiser"
            className="py-16 md:py-24 px-4 sm:px-8 lg:px-12 max-w-7xl mx-auto"
          >
            <div className="border-b border-warm-grey/40 dark:border-white/15 pb-6 mb-8">
              <span className="font-mono text-[11px] uppercase tracking-[0.26em] text-[#A70401] dark:text-[#F43125] block mb-2">
                Interactive Wall Colour Visualiser
              </span>
              <h1 className="type-page-title text-3xl sm:text-4xl lg:text-5xl text-charcoal dark:text-white">
                Preview Finishes On Your Own Walls
              </h1>
              <p className="font-mono text-xs uppercase tracking-widest text-warm-grey-dark mt-4">
                Loading Wall Colour Visualiser...
              </p>
            </div>
          </section>
        }
      >
        <WallColourVisualiser />
      </React.Suspense>
    </main>
  );
}
