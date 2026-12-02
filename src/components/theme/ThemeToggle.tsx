'use client';

import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from './ThemeProvider';
import { cn } from '@/lib/utils';

export interface ThemeToggleProps {
  className?: string;
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({ className }) => {
  const { theme, mounted, toggleTheme } = useTheme();
  const isDark = mounted ? theme === 'dark' : true;

  return (
    <button
      type="button"
      data-testid="theme-toggle"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      aria-pressed={!isDark}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      className={cn(
        'relative inline-flex items-center justify-center w-9 h-9 rounded-full border transition-all duration-200 cursor-pointer',
        'border-black/15 dark:border-white/20 bg-black/[0.04] dark:bg-white/[0.06]',
        'text-[#20211F] dark:text-[#F5F3EF] hover:border-[#CC0000] hover:text-[#CC0000] dark:hover:border-[#CC0000] dark:hover:text-white',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CC0000]',
        className
      )}
    >
      <Sun
        size={15}
        aria-hidden="true"
        className={cn(
          'absolute transition-all duration-200',
          isDark ? 'opacity-100 scale-100 rotate-0' : 'opacity-0 scale-75 -rotate-45'
        )}
      />
      <Moon
        size={15}
        aria-hidden="true"
        className={cn(
          'absolute transition-all duration-200',
          isDark ? 'opacity-0 scale-75 rotate-45' : 'opacity-100 scale-100 rotate-0'
        )}
      />
    </button>
  );
};

export default ThemeToggle;
