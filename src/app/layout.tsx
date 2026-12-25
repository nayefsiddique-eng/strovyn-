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

const THEME_INIT_SCRIPT = `(function(){try{var k='strovyn-theme';var s=localStorage.getItem(k);var t=(s==='light'||s==='dark')?s:(window.matchMedia('(prefers-color-scheme: light)').matches?'light':'dark');var r=document.documentElement;r.classList.toggle('dark',t==='dark');r.dataset.theme=t;r.style.colorScheme=t;if(location.pathname==='/'){var rm=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;if(!rm){r.setAttribute('data-intro-pending','true');setTimeout(function(){r.removeAttribute('data-intro-pending');},1500);}}}catch(e){document.documentElement.classList.add('dark');}})();`;

const CANONICAL_SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || COMPANY_INFO.websiteUrl || 'https://strovyn.com'
).replace(/\/+$/, '');

export const metadata: Metadata = {
  metadataBase: new URL(CANONICAL_SITE_URL),
  alternates: {
    canonical: '/',
  },
  icons: {
    icon: [
      { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/icon.svg', type: 'image/svg+xml' },
      { url: '/favicon.ico', sizes: 'any' },
    ],
    shortcut: [{ url: '/favicon.ico' }],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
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
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@graph': [
                {
                  '@type': 'WebSite',
                  '@id': `${CANONICAL_SITE_URL}/#website`,
                  url: CANONICAL_SITE_URL,
                  name: COMPANY_INFO.name,
                  inLanguage: 'en-AU',
                },
                {
                  '@type': ['HomeAndConstructionBusiness', 'LocalBusiness', 'Organization'],
                  '@id': `${CANONICAL_SITE_URL}/#business`,
                  name: COMPANY_INFO.name,
                  url: CANONICAL_SITE_URL,
                  logo: `${CANONICAL_SITE_URL}/images/logo/strovyn-logo-header.png`,
                  image: `${CANONICAL_SITE_URL}/images/painting/hero-painting-craft.jpg`,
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
                },
              ],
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
