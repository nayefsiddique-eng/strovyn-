'use client';

import Script from 'next/script';
import { usePathname } from 'next/navigation';

const GA_MEASUREMENT_ID = (process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || '').trim();
const IS_VALID_GA_ID = /^G-[A-Z0-9]+$/i.test(GA_MEASUREMENT_ID);

export function GoogleAnalytics() {
  const pathname = usePathname();

  if (!IS_VALID_GA_ID || pathname?.startsWith('/admin')) {
    return null;
  }

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
        strategy="afterInteractive"
      />
      <Script id="strovyn-ga4-init" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_MEASUREMENT_ID}',{anonymize_ip:true,page_path:window.location.pathname});`}
      </Script>
    </>
  );
}
