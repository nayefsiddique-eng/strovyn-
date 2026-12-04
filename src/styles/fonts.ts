import localFont from 'next/font/local';

// Plus Jakarta Sans — variable font, weights 300–700 + italic, latin subset
// Source: Google Fonts / tokotype/PlusJakartaSans (SIL OFL 1.1)
export const plusJakartaSans = localFont({
  src: [
    {
      path: '../../public/fonts/plus-jakarta-sans-latin-variable-normal.woff2',
      style: 'normal',
      weight: '300 700',
    },
    {
      path: '../../public/fonts/plus-jakarta-sans-latin-400-italic.woff2',
      style: 'italic',
      weight: '400',
    },
  ],
  variable: '--font-next-sans',
  display: 'swap',
  fallback: ['system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
});

// Anton — condensed heavy architectural display face, single black-weight cut (400), latin subset
// Source: @fontsource/anton v5.3.0 (SIL OFL 1.1)
export const anton = localFont({
  src: [
    {
      path: '../../public/fonts/anton-latin-400-normal.woff2',
      style: 'normal',
      weight: '400',
    },
  ],
  variable: '--font-next-display',
  display: 'swap',
  weight: '400',
  fallback: ['Arial Narrow', 'Impact', 'sans-serif'],
});

// Space Mono — technical architectural monospace face, weights 400 & 700, latin subset
// Source: Google Fonts / googlefonts/spacemono (SIL OFL 1.1)
export const spaceMono = localFont({
  src: [
    {
      path: '../../public/fonts/space-mono-latin-400-normal.woff2',
      style: 'normal',
      weight: '400',
    },
    {
      path: '../../public/fonts/space-mono-latin-700-normal.woff2',
      style: 'normal',
      weight: '700',
    },
  ],
  variable: '--font-next-mono',
  display: 'swap',
  fallback: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
});
