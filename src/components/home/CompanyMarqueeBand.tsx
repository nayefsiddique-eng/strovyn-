import React from 'react';
import type { PublicFeaturedCompany } from '@/lib/cms/featuredCompaniesTypes';

export const DEFAULT_COMPANY_MARQUEE_ITEMS: PublicFeaturedCompany[] = [
  { name: 'Master Painters Australia', href: 'https://www.mpa.org.au/', logoUrl: null },
  { name: 'Architecture SA', href: 'https://www.architecture.com.au/', logoUrl: null },
  { name: 'Dulux Trade', href: 'https://www.duluxtrade.com.au/', logoUrl: null },
  { name: 'Haymes Paint', href: 'https://www.haymespaint.com.au/', logoUrl: null },
  { name: "Porter's Paints", href: 'https://www.porterspaints.com/', logoUrl: null },
];

export function CompanyMarqueeBand({
  items = DEFAULT_COMPANY_MARQUEE_ITEMS,
  previewTheme,
  isPreview = false,
}: {
  items?: PublicFeaturedCompany[];
  previewTheme?: 'light' | 'dark';
  isPreview?: boolean;
}) {
  if (items.length === 0) {
    return null;
  }

  const themeBg =
    previewTheme === 'dark'
      ? 'bg-[#0D0D0D] text-white border-white/10'
      : previewTheme === 'light'
        ? 'bg-[#ECE8E1]/75 text-[#20211F] border-black/10'
        : 'bg-[#ECE8E1]/75 dark:bg-[#0D0D0D] text-[#20211F] dark:text-white border-black/10 dark:border-white/10';

  const mutedText =
    previewTheme === 'dark'
      ? 'text-zinc-400'
      : previewTheme === 'light'
        ? 'text-[#67645F]'
        : 'text-[#67645F] dark:text-zinc-400';

  const renderEntryVisual = (company: PublicFeaturedCompany, isOdd: boolean) => {
    if (company.logoUrl) {
      return (
        <span className="inline-flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={company.logoUrl}
            alt={company.name}
            loading="lazy"
            className="h-9 sm:h-11 lg:h-12 w-auto max-w-[160px] sm:max-w-[200px] object-contain"
          />
          <span className="sr-only">{company.name}</span>
        </span>
      );
    }

    const toneClass = isOdd
      ? 'text-outline'
      : previewTheme === 'dark'
        ? 'text-white'
        : previewTheme === 'light'
          ? 'text-[#20211F]'
          : 'text-[#20211F] dark:text-white';

    return <span className={toneClass}>{company.name}</span>;
  };

  return (
    <section
      aria-labelledby={isPreview ? undefined : 'trusted-companies-heading'}
      aria-label={isPreview ? 'Homepage Featured Companies Carousel Preview' : undefined}
      className={`w-full border-b ${themeBg} ${isPreview ? 'py-8 sm:py-10 rounded-none border' : 'py-12 sm:py-16'} select-none transition-colors duration-200`}
    >
      <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center mb-8 sm:mb-10">
        <h2
          id={isPreview ? undefined : 'trusted-companies-heading'}
          className={`font-display text-2xl sm:text-3xl uppercase tracking-wide ${
            previewTheme === 'dark'
              ? 'text-white'
              : previewTheme === 'light'
                ? 'text-[#20211F]'
                : 'text-[#20211F] dark:text-white'
          }`}
        >
          Trusted Companies We&rsquo;ve Worked With
        </h2>
        <p className={`font-sans text-sm sm:text-base ${mutedText} mt-3 leading-relaxed`}>
          We&rsquo;re proud to work alongside respected builders, suppliers, and industry names
          connected to the spaces we help transform.
        </p>
      </div>

      <div className="w-full overflow-x-auto sm:overflow-hidden py-2">
        <div className="animate-marquee hover:[animation-play-state:paused] focus-within:[animation-play-state:paused] motion-reduce:animate-none items-center gap-10 sm:gap-12 font-display text-2xl sm:text-3xl lg:text-4xl uppercase tracking-tight">
          {[...items, ...items].map((company, idx) => {
            const isDuplicate = idx >= items.length;
            const isOdd = idx % 2 === 1;
            const content = renderEntryVisual(company, isOdd);

            return (
              <span
                key={`${company.id ?? company.name}-${idx}`}
                aria-hidden={isDuplicate || undefined}
                className="inline-flex items-center gap-10 sm:gap-12 shrink-0"
              >
                {company.href && !isPreview ? (
                  <a
                    href={company.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    tabIndex={isDuplicate ? -1 : undefined}
                    aria-label={
                      isDuplicate
                        ? undefined
                        : `${company.name} — official website (opens in new tab)`
                    }
                    className="inline-flex items-center hover:text-[#CC0000] dark:hover:text-[#F43125] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CC0000]"
                  >
                    {content}
                  </a>
                ) : (
                  <span className="inline-flex items-center">{content}</span>
                )}
                <span className="text-[#CC0000] text-lg sm:text-xl" aria-hidden="true">
                  &bull;
                </span>
              </span>
            );
          })}
        </div>
      </div>
    </section>
  );
}
