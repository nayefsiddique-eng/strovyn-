import React from 'react';
import { connection } from 'next/server';
import { getProjectsWithOverridesAsync } from '@/lib/projectPhotos';
import SelectedWorkShowcase from './SelectedWorkShowcase';

export async function HomeProjectsSection({ className }: { className?: string }) {
  await connection();
  const projects = await getProjectsWithOverridesAsync();
  const featured =
    projects.find((p) => p.isFeatured) ??
    projects[0] ??
    null;

  if (!featured) {
    return null;
  }

  return <SelectedWorkShowcase featuredProject={featured} className={className} />;
}
