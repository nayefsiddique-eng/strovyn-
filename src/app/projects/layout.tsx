import React from 'react';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Painting Portfolio & Projects',
  description:
    'Selected Adelaide residential, commercial, and heritage painting projects, surface finishing studies, and coating schedules across Greater Adelaide, South Australia.',
  alternates: { canonical: '/projects' },
  openGraph: {
    title: 'Painting Portfolio & Projects | Strovyn Painting Co.',
    description:
      'Selected Adelaide residential, commercial, and heritage painting projects and surface finishing case studies across Greater Adelaide, South Australia.',
    images: ['/images/strovyn-logo.png'],
  },
};

export default function ProjectsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
