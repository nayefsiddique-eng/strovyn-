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

  // Header & default compact lockup
  return (
    <span className={cn('inline-flex items-center gap-2.5 select-none', className)}>
      <span className="font-display uppercase text-2xl sm:text-[1.75rem] leading-none tracking-[0.04em] text-[#20211F] dark:text-white transition-colors duration-200 group-hover:text-[#CC0000] dark:group-hover:text-zinc-200">
        STROVYN
      </span>
      <span className="w-1.5 h-1.5 bg-[#CC0000] inline-block shrink-0" aria-hidden="true" />
      {showSublabel && (
        <span className="hidden sm:inline lg:hidden xl:inline font-mono text-[10px] uppercase tracking-[0.24em] text-[#67645F] dark:text-zinc-400 border-l border-black/15 dark:border-white/15 pl-2.5">
          PAINTING CO.
        </span>
      )}
    </span>
  );
};

export default StrovynWordmark;
