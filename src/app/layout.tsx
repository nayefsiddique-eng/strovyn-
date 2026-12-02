import React from 'react';
import type { Metadata } from 'next';
import Script from 'next/script';
import { plusJakartaSans, anton, spaceMono } from '@/styles/fonts';
import { Header, Footer } from '@/components/layout';
import { PublicConversionWidgets } from '@/components/floating/PublicConversionWidgets';
import { IntroWrapper } from '@/components/intro';
import { ThemeProvider } from '@/components/theme/ThemeProvider';
import './globals.css';

const THEME_INIT_SCRIPT = `(function(){try{var k='strovyn-theme';var s=localStorage.getItem(k);var t=(s==='light'||s==='dark')?s:(window.matchMedia('(prefers-color-scheme: light)').matches?'light':'dark');var r=document.documentElement;r.classList.toggle('dark',t==='dark');r.dataset.theme=t;r.style.colorScheme=t;}catch(e){document.documentElement.classList.add('dark');}})();`;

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
    'Interior, exterior, commercial, and heritage painting across Adelaide, South Australia — delivered with thorough surface preparation, quality paints, and clean finishes.',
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
      'Interior, exterior, commercial, and heritage painting across Adelaide, South Australia.',
    images: ['/images/painting/hero-painting-craft.jpg'],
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
      <body className="min-h-full bg-[var(--background)] text-[var(--foreground)] font-sans antialiased flex flex-col transition-colors duration-200">
        <Script id="strovyn-theme-init" strategy="beforeInteractive">
          {THEME_INIT_SCRIPT}
        </Script>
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
        <ThemeProvider>
          <Header />
          <div className="flex-1">
            <IntroWrapper>{children}</IntroWrapper>
          </div>
          <Footer />
          <PublicConversionWidgets />
        </ThemeProvider>
      </body>
    </html>
  );
}
