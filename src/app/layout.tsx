import React from 'react';
import type { Metadata } from 'next';
import { plusJakartaSans, anton, spaceMono } from '@/styles/fonts';
import { Header, Footer } from '@/components/layout';
import { PublicConversionWidgets } from '@/components/floating/PublicConversionWidgets';
import { IntroWrapper } from '@/components/intro';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || 'https://strovynpaints.com'
  ),
  alternates: {
    canonical: '/',
  },
  title: {
    default: 'Strovyn Painting Co. | Adelaide Residential & Commercial Painters',
    template: '%s | Strovyn Painting Co. Adelaide',
  },
  description:
    'Strovyn Painting Co. provides residential and commercial painting across Adelaide, South Australia — careful preparation, crisp finishes, interior, exterior, and heritage home painting.',
  keywords: [
    'Adelaide painters',
    'residential painters Adelaide',
    'interior painting Adelaide',
    'exterior painting Adelaide',
    'heritage home painting Adelaide',
    'commercial painters Adelaide SA',
    'house painters Adelaide',
  ],
  openGraph: {
    type: 'website',
    siteName: 'Strovyn Painting Co.',
    title: 'Strovyn Painting Co. | Adelaide Residential & Commercial Painters',
    description:
      'Careful preparation, crisp finishes, and reliable residential, exterior, and heritage painting across Adelaide, South Australia.',
    images: ['/images/strovyn-logo.png'],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en-AU"
      suppressHydrationWarning
      className={`${plusJakartaSans.variable} ${anton.variable} ${spaceMono.variable} h-full`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){
              try {
                var key = 'strovyn-theme';
                var saved = localStorage.getItem(key);
                var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
                var isDark = saved === 'dark' || (!saved && prefersDark);
                if (isDark) {
                  document.documentElement.classList.add('dark');
                } else {
                  document.documentElement.classList.remove('dark');
                }
              } catch(e) {}
            })();`,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'PaintingContractor',
              name: 'Strovyn Painting Co.',
              url: (process.env.NEXT_PUBLIC_SITE_URL || 'https://strovynpaints.com').replace(/\/+$/, ''),
              telephone: '+61406646061',
              areaServed: {
                '@type': 'City',
                name: 'Adelaide',
                containedInPlace: {
                  '@type': 'State',
                  name: 'South Australia',
                },
              },
              address: {
                '@type': 'PostalAddress',
                addressLocality: 'Adelaide',
                addressRegion: 'SA',
                addressCountry: 'AU',
              },
            }),
          }}
        />
      </head>
      <body className="min-h-full bg-ivory text-charcoal font-sans antialiased flex flex-col">
        <React.Suspense fallback={null}>
          <Header />
        </React.Suspense>
        <div className="flex-1">
          <IntroWrapper>{children}</IntroWrapper>
        </div>
        <Footer />
        <PublicConversionWidgets />
      </body>
    </html>
  );
}
