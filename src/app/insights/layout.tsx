import React from 'react';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Painting Insights & Coatings Science',
  description:
    'Technical field notes on Level 5 plaster preparation, mineral silicate chemistry, decorative lime plasters, and premium painting finishes.',
  alternates: { canonical: '/insights' },
  openGraph: {
    title: 'Painting Insights & Coatings Science | Strovyn Painting Co.',
    description:
      'Technical papers and substrate analyses on residential, commercial, and heritage painting craftsmanship by Strovyn Painting Co.',
    images: ['/images/strovyn-logo.png'],
  },
};

export default function InsightsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
