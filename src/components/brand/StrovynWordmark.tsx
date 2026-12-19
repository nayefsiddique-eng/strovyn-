import React from 'react';
import { cn } from '@/lib/utils';

export interface StrovynWordmarkProps {
  variant?: 'header' | 'footer' | 'hero' | 'intro';
  showSublabel?: boolean;
  className?: string;
}

export const StrovynWordmark: React.FC<StrovynWordmarkProps> = ({
  variant = 'header',
  showSublabel = false,
  className,
}) => {
  if (variant === 'hero') {
    return (
      <div className={cn('inline-flex flex-col items-start select-none', className)}>
        <span className="font-display uppercase text-[clamp(3.25rem,11.5vw,7.75rem)] leading-[0.9] tracking-[0.03em] text-[#20211F] dark:text-white transition-colors duration-200">
          STROVYN
        </span>
        <div className="mt-3.5 sm:mt-4 flex items-center gap-3.5 w-full">
          <span className="w-14 sm:w-20 h-[2px] bg-[#CC0000] shrink-0" aria-hidden="true" />
          {showSublabel && (
            <span className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.28em] text-[#67645F] dark:text-zinc-300 transition-colors duration-200">
              PAINTING CO. &middot; ADELAIDE &amp; SOUTH AUSTRALIA
            </span>
          )}
        </div>
      </div>
    );
  }

  if (variant === 'footer') {
    return (
      <div className={cn('inline-flex flex-col items-start select-none', className)}>
        <div className="inline-flex items-baseline gap-2">
          <span className="font-display uppercase text-3xl sm:text-4xl leading-none tracking-[0.04em] text-[#20211F] dark:text-white transition-colors duration-200">
            STROVYN
          </span>
          <span className="w-2 h-2 bg-[#CC0000] inline-block shrink-0" aria-hidden="true" />
        </div>
        {showSublabel && (
          <span className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.26em] text-[#67645F] dark:text-zinc-400">
            PAINTING CO.
          </span>
        )}
      </div>
    );
  }

  // Header & default compact lockup — original 543x177 transparent STROVYN artwork (light & dark variants)
  return (
    <span className={cn('inline-flex items-center select-none', className)}>
      <img
        src="/images/logo/strovyn-logo-light.png"
        alt="Strovyn Painting Co. — A New Standard In Innovation"
        width={543}
        height={177}
        loading="eager"
        decoding="sync"
        className="block dark:hidden h-8 min-[410px]:h-9 sm:h-11 lg:h-12 w-auto object-contain"
      />
      <img
        src="/images/logo/strovyn-logo-dark.png"
        alt="Strovyn Painting Co. — A New Standard In Innovation"
        width={543}
        height={177}
        loading="eager"
        decoding="sync"
        className="hidden dark:block h-8 min-[410px]:h-9 sm:h-11 lg:h-12 w-auto object-contain"
      />
    </span>
  );
};

export default StrovynWordmark;
