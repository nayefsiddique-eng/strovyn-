import React from 'react';
import Link from 'next/link';
import Image from 'next/image';

export interface PageHeroBreadcrumb {
  label: string;
  href?: string;
}

export interface PageHeroProps {
  eyebrow: string;
  title: React.ReactNode;
  description: string;
  breadcrumbs?: PageHeroBreadcrumb[];
  backgroundImage?: string;
  backgroundAlt?: string;
  actions?: React.ReactNode;
  className?: string;
}

export const PageHero: React.FC<PageHeroProps> = ({
  eyebrow,
  title,
  description,
  breadcrumbs,
  backgroundImage,
  backgroundAlt = '',
  actions,
  className = '',
}) => {
  return (
    <section
      className={`relative w-full bg-[#F5F3EF] dark:bg-[#0A0A0A] text-[#20211F] dark:text-white pt-28 sm:pt-32 pb-12 sm:pb-16 border-b border-black/10 dark:border-white/10 overflow-hidden transition-colors duration-200 ${className}`}
    >
      {/* Subtle Architectural Grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.06] dark:opacity-[0.04]"
        style={{
          backgroundImage:
            'linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)',
          backgroundSize: '72px 72px',
        }}
      />

      {backgroundImage && (
        <div className="absolute inset-0 pointer-events-none select-none">
          <Image
            src={backgroundImage}
            alt={backgroundAlt}
            fill
            priority
            sizes="100vw"
            className="object-cover object-center opacity-55 sm:opacity-65 dark:opacity-30 transition-opacity duration-300"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#F5F3EF] via-[#F5F3EF]/85 via-55% to-[#F5F3EF]/20 dark:from-[#0A0A0A] dark:via-[#0A0A0A]/88 dark:to-[#0A0A0A]/55" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#F5F3EF]/85 via-transparent to-[#F5F3EF]/45 dark:from-[#0A0A0A] dark:via-transparent dark:to-[#0A0A0A]/60" />
        </div>
      )}

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {breadcrumbs && breadcrumbs.length > 0 && (
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#67645F] dark:text-zinc-400 mb-5"
          >
            {breadcrumbs.map((crumb, idx) => (
              <React.Fragment key={crumb.label + idx}>
                {idx > 0 && <span aria-hidden="true">/</span>}
                {crumb.href ? (
                  <Link href={crumb.href} className="hover:text-[#20211F] dark:hover:text-white transition-colors">
                    {crumb.label}
                  </Link>
                ) : (
                  <span className="text-[#20211F] dark:text-zinc-200">{crumb.label}</span>
                )}
              </React.Fragment>
            ))}
          </nav>
        )}

        <div className="flex items-center gap-3 mb-4">
          <span className="w-5 h-[2px] bg-[#CC0000]" aria-hidden="true" />
          <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#67645F] dark:text-zinc-400">
            {eyebrow}
          </span>
        </div>

        <h1 className="font-display uppercase text-4xl sm:text-5xl lg:text-6xl leading-[0.95] tracking-[-0.02em] text-[#20211F] dark:text-white max-w-4xl mb-4">
          {title}
        </h1>

        <p className="font-sans text-sm sm:text-base text-[#67645F] dark:text-zinc-300 max-w-2xl leading-relaxed">
          {description}
        </p>

        {actions && <div className="mt-6 flex flex-wrap items-center gap-3">{actions}</div>}
      </div>
    </section>
  );
};

export default PageHero;
