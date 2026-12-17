import React from 'react';
import type { Metadata } from 'next';
import { plusJakartaSans, anton, spaceMono } from '@/styles/fonts';
import { Header, Footer } from '@/components/layout';
import { PublicConversionWidgets } from '@/components/floating/PublicConversionWidgets';
import { IntroWrapper } from '@/components/intro';
import { ThemeProvider } from '@/components/theme/ThemeProvider';
import { GoogleAnalytics } from '@/components/analytics/GoogleAnalytics';
import { COMPANY_INFO, WHATSAPP_DETAILS } from '@/lib/constants';
import './globals.css';

const THEME_INIT_SCRIPT = `(function(){try{var k='strovyn-theme';var s=localStorage.getItem(k);var t=(s==='light'||s==='dark')?s:(window.matchMedia('(prefers-color-scheme: light)').matches?'light':'dark');var r=document.documentElement;r.classList.toggle('dark',t==='dark');r.dataset.theme=t;r.style.colorScheme=t;if(location.pathname==='/'&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){r.dataset.strovynIntroState='eligible';r.classList.add('strovyn-intro-active');var f=function(){if(r.dataset.strovynIntroState==='eligible'){r.dataset.strovynIntroState='timed-out';r.classList.remove('strovyn-intro-active');}};document.addEventListener('DOMContentLoaded',function(){setTimeout(f,4000);},{once:true});setTimeout(f,10000);}}catch(e){document.documentElement.classList.add('dark');}})();`;

const CANONICAL_SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || COMPANY_INFO.websiteUrl || 'https://strovyn.com'
).replace(/\/+$/, '');

export const metadata: Metadata = {
  metadataBase: new URL(CANONICAL_SITE_URL),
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
  twitter: {
    card: 'summary_large_image',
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
        <style
          dangerouslySetInnerHTML={{
            __html:
              'html.strovyn-intro-active{overflow:hidden}html.strovyn-intro-active::after{content:"";position:fixed;inset:0;z-index:9998;background:#F5F3EF;pointer-events:none}html.dark.strovyn-intro-active::after{background:#0A0A0A}',
          }}
        />
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'PaintingContractor',
              name: COMPANY_INFO.name,
              url: CANONICAL_SITE_URL,
              telephone: WHATSAPP_DETAILS.internationalRaw,
              email: COMPANY_INFO.contact.email,
              sameAs: [
                COMPANY_INFO.socialMedia.facebook,
                COMPANY_INFO.socialMedia.instagram,
              ].filter(Boolean),
              areaServed: [
                {
                  '@type': 'City',
                  name: 'Adelaide',
                  containedInPlace: {
                    '@type': 'State',
                    name: 'South Australia',
                  },
                },
                ...[
                  'North Adelaide',
                  'Norwood',
                  'Unley',
                  'Burnside',
                  'Glenelg',
                  'Prospect',
                  'Mitcham',
                  'Adelaide Hills',
                  'Marion',
                ].map((suburb) => ({
                  '@type': 'Place',
                  name: `${suburb}, SA`,
                })),
              ],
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
          <GoogleAnalytics />
        </ThemeProvider>
      </body>
    </html>
  );
}
