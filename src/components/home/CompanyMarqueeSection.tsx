import React from 'react';
import { listPublishedFeaturedConnections } from '@/lib/cms/featuredConnectionsService';

export interface CompanyMarqueeItem {
  name: string;
  href: string;
}

export const DEFAULT_COMPANY_MARQUEE_ITEMS: CompanyMarqueeItem[] = [
  { name: 'Master Painters Australia', href: 'https://www.mpa.org.au/' },
  { name: 'Architecture SA', href: 'https://www.architecture.com.au/' },
  { name: 'Dulux Trade', href: 'https://www.duluxtrade.com.au/' },
  { name: 'Haymes Paint', href: 'https://www.haymespaint.com.au/' },
  { name: "Porter's Paints", href: 'https://www.porterspaints.com/' },
];

export function CompanyMarqueeBand({
  items = DEFAULT_COMPANY_MARQUEE_ITEMS,
}: {
  items?: CompanyMarqueeItem[];
}) {
  return (
    <section
      aria-labelledby="trusted-companies-heading"
      className="w-full border-b border-black/10 dark:border-white/10 bg-[#ECE8E1]/75 dark:bg-[#0D0D0D] py-12 sm:py-16 select-none transition-colors duration-200"
    >
      <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center mb-8 sm:mb-10">
        <h2
          id="trusted-companies-heading"
          className="font-display text-2xl sm:text-3xl uppercase tracking-wide text-[#20211F] dark:text-white"
        >
          Trusted Companies We&rsquo;ve Worked With
        </h2>
        <p className="font-sans text-sm sm:text-base text-[#67645F] dark:text-zinc-400 mt-3 leading-relaxed">
          We&rsquo;re proud to work alongside respected builders, suppliers, and industry names
          connected to the spaces we help transform.
        </p>
      </div>

      <div className="w-full overflow-x-auto sm:overflow-hidden py-2">
        <div className="animate-marquee hover:[animation-play-state:paused] focus-within:[animation-play-state:paused] motion-reduce:animate-none items-center gap-10 sm:gap-12 font-display text-2xl sm:text-3xl lg:text-4xl uppercase tracking-tight">
          {[...items, ...items].map((company, idx) => {
            const isDuplicate = idx >= items.length;
            const toneClass =
              idx % 2 === 1 ? 'text-outline' : 'text-[#20211F] dark:text-white';
            return (
              <span
                key={`${company.name}-${idx}`}
                aria-hidden={isDuplicate || undefined}
                className="inline-flex items-center gap-10 sm:gap-12 shrink-0"
              >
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
                  className={`${toneClass} hover:text-[#CC0000] dark:hover:text-[#F43125] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CC0000]`}
                >
                  {company.name}
                </a>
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

export async function CompanyMarqueeSection() {
  const cmsConnections = await listPublishedFeaturedConnections();
  const merged = [...DEFAULT_COMPANY_MARQUEE_ITEMS];
  const seen = new Set(merged.map((c) => c.name.trim().toLowerCase()));

  for (const conn of cmsConnections) {
    const url = conn.website_url?.trim();
    const name = conn.display_name?.trim();
    if (!url || !name) continue;
    const key = name.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    merged.push({ name, href: url });
  }

  return <CompanyMarqueeBand items={merged} />;
}
