'use client';

import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from './ThemeProvider';
import { cn } from '@/lib/utils';

export interface ThemeToggleProps {
  className?: string;
}

/**
 * Interactive STROVYN Light / Dark Mode toggle:
 * - Animated Sun <-> Moon morph with smooth rotation and sliding active indicator
 * - >= 44px touch target on mobile, tactile active press, clear keyboard focus ring
 * - Respects prefers-reduced-motion and avoids hydration mismatch
 */
export const ThemeToggle: React.FC<ThemeToggleProps> = ({ className }) => {
  const { theme, mounted, toggleTheme } = useTheme();
  const isDark = mounted ? theme === 'dark' : true;

  return (
    <button
      type="button"
      data-testid="theme-toggle"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      aria-pressed={isDark}
      title={isDark ? 'Dark mode active — switch to light mode' : 'Light mode active — switch to dark mode'}
      className={cn(
        'group relative inline-flex items-center justify-center rounded-full border cursor-pointer select-none',
        'min-w-[44px] h-11 sm:min-w-[84px] sm:h-9 px-1.5 sm:px-2',
        'border-black/15 dark:border-white/20 bg-[#ECE8E1]/90 dark:bg-[#181818]',
        'text-[#20211F] dark:text-[#F5F3EF]',
        'hover:border-[#CC0000] dark:hover:border-[#F43125]',
        'active:scale-[0.96] transition-all duration-200 motion-reduce:transition-none',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CC0000] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F5F3EF] dark:focus-visible:ring-offset-[#0A0A0A]',
        className
      )}
    >
      {/* Mobile single-icon morph (keeps 320px header clean) */}
      <span className="relative flex sm:hidden items-center justify-center w-5 h-5" aria-hidden="true">
        <Sun
          size={16}
          className={cn(
            'absolute transition-all duration-300 motion-reduce:transition-none',
            isDark ? 'opacity-100 scale-100 rotate-0 text-[#F5F3EF]' : 'opacity-0 scale-50 -rotate-90'
          )}
        />
        <Moon
          size={16}
          className={cn(
            'absolute transition-all duration-300 motion-reduce:transition-none',
            isDark ? 'opacity-0 scale-50 rotate-90' : 'opacity-100 scale-100 rotate-0 text-[#20211F]'
          )}
        />
      </span>

      {/* Desktop dual-state track with sliding active pill */}
      <span
        className="relative hidden sm:grid grid-cols-2 items-center w-full h-7"
        aria-hidden="true"
      >
        <span
          className={cn(
            'absolute top-0.5 bottom-0.5 left-0.5 w-[calc(50%-2px)] rounded-full transition-transform duration-300 ease-out motion-reduce:transition-none',
            'bg-white dark:bg-[#CC0000] shadow-xs',
            isDark ? 'translate-x-full' : 'translate-x-0'
          )}
        />
        <span
          className={cn(
            'relative z-10 flex items-center justify-center transition-all duration-200 motion-reduce:transition-none',
            !isDark
              ? 'text-[#CC0000] scale-105'
              : 'text-[#67645F] dark:text-zinc-400 group-hover:text-zinc-200'
          )}
        >
          <Sun size={13} className={cn('transition-transform duration-300 motion-reduce:transition-none', !isDark ? 'rotate-0' : '-rotate-45')} />
        </span>
        <span
          className={cn(
            'relative z-10 flex items-center justify-center transition-all duration-200 motion-reduce:transition-none',
            isDark
              ? 'text-white scale-105'
              : 'text-[#67645F] group-hover:text-[#20211F]'
          )}
        >
          <Moon size={13} className={cn('transition-transform duration-300 motion-reduce:transition-none', isDark ? 'rotate-0' : 'rotate-45')} />
        </span>
      </span>
    </button>
  );
};

export default ThemeToggle;
