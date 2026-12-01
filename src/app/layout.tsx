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
    default: 'Strovyn Painting Co. | Premium Architectural Painting — Adelaide SA',
    template: '%s | Strovyn Painting Co.',
  },
  description:
    'Strovyn Painting Co. delivers premium architectural painting, heritage restoration and bespoke surface treatments across Adelaide, South Australia. A new standard in innovation.',
  keywords: [
    'painting services Adelaide',
    'interior painting',
    'exterior painting',
    'architectural finishes',
    'heritage restoration',
    'Adelaide painter',
    'premium painting Adelaide SA',
  ],
  openGraph: {
    type: 'website',
    siteName: 'Strovyn Painting Co.',
    title: 'Strovyn Painting Co. | Premium Architectural Painting — Adelaide SA',
    description:
      'Premium architectural painting, heritage restoration and bespoke surface treatments across Adelaide, South Australia.',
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
