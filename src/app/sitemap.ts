import type { MetadataRoute } from 'next';
import { SERVICES_DATA } from '@/data/servicesData';
import { listPublishedProjectsFromDb } from '@/lib/cms/publicProjects';
import { listPublishedArticles } from '@/lib/cms/publicArticles';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = (
    process.env.NEXT_PUBLIC_SITE_URL || 'https://strovyn.com'
  ).replace(/\/+$/, '');

  const staticRoutes = [
    '',
    '/about',
    '/services',
    '/projects',
    '/insights',
    '/careers',
    '/contact',
    '/feedback',
    '/visualiser',
    '/privacy',
    '/terms',
  ];

  const serviceRoutes = SERVICES_DATA.map((s) => `/services/${s.slug}`);

  let projectRoutes: string[] = [];
  let articleRoutes: string[] = [];
  try {
    const [projects, articles] = await Promise.all([
      listPublishedProjectsFromDb(),
      listPublishedArticles(),
    ]);
    projectRoutes = projects.map((p: { slug: string }) => `/projects/${p.slug}`);
    articleRoutes = articles.map((a: { slug: string }) => `/insights/${a.slug}`);
  } catch {
    // Graceful fallback when database is unreachable during offline build
  }

  return [...staticRoutes, ...serviceRoutes, ...projectRoutes, ...articleRoutes].map((route) => ({
    url: `${siteUrl}${route}`,
    changeFrequency: route === '' || route === '/insights' ? 'weekly' : 'monthly',
    priority:
      route === ''
        ? 1.0
        : route === '/services' || route === '/projects'
          ? 0.9
          : route === '/privacy' || route === '/terms'
            ? 0.4
            : 0.8,
  }));
}
