import type { MetadataRoute } from 'next';
import { resolveDeploymentEnvironment } from '@/lib/config/envIsolation';

export default function robots(): MetadataRoute.Robots {
  const siteUrl = (
    process.env.NEXT_PUBLIC_SITE_URL || 'https://strovyn.com'
  ).replace(/\/+$/, '');
  const isProductionHost =
    resolveDeploymentEnvironment() === 'production' &&
    siteUrl === 'https://strovyn.com';

  if (!isProductionHost) {
    return {
      rules: {
        userAgent: '*',
        disallow: '/',
      },
    };
  }

  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/admin', '/api/'],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
