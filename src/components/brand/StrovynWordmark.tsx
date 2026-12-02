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
        <span className="font-display uppercase text-[clamp(4rem,15vw,9.5rem)] leading-[0.88] tracking-[0.02em] text-white">
          STROVYN
        </span>
        <div className="mt-4 sm:mt-5 flex items-center gap-3.5 w-full">
          <span className="w-12 sm:w-16 h-[2px] bg-[#CC0000] shrink-0" aria-hidden="true" />
          {showSublabel && (
            <span className="font-mono text-[10px] sm:text-xs uppercase tracking-[0.28em] text-zinc-300">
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
          <span className="font-display uppercase text-3xl sm:text-4xl leading-none tracking-[0.04em] text-white">
            STROVYN
          </span>
          <span className="w-2 h-2 bg-[#CC0000] inline-block shrink-0" aria-hidden="true" />
        </div>
        {showSublabel && (
          <span className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.26em] text-zinc-400">
            PAINTING CO.
          </span>
        )}
      </div>
    );
  }

  // Header & default compact lockup
  return (
    <span className={cn('inline-flex items-center gap-2.5 select-none', className)}>
      <span className="font-display uppercase text-2xl sm:text-[1.75rem] leading-none tracking-[0.04em] text-white transition-colors group-hover:text-zinc-200">
        STROVYN
      </span>
      <span className="w-1.5 h-1.5 bg-[#CC0000] inline-block shrink-0" aria-hidden="true" />
      {showSublabel && (
        <span className="hidden sm:inline font-mono text-[10px] uppercase tracking-[0.24em] text-zinc-400 border-l border-white/15 pl-2.5">
          PAINTING CO.
        </span>
      )}
    </span>
  );
};

export default StrovynWordmark;
