'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

export type ThemePreference = 'light' | 'dark';

interface ThemeContextValue {
  theme: ThemePreference;
  mounted: boolean;
  setTheme: (next: ThemePreference) => void;
  toggleTheme: () => void;
}

export const THEME_STORAGE_KEY = 'strovyn-theme';

const ThemeContext = createContext<ThemeContextValue>({
  theme: 'dark',
  mounted: false,
  setTheme: () => {},
  toggleTheme: () => {},
});

function applyThemeToDom(theme: ThemePreference) {
  const root = document.documentElement;
  root.classList.toggle('dark', theme === 'dark');
  root.dataset.theme = theme;
  root.style.colorScheme = theme;
}

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<ThemePreference>('dark');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    let initial: ThemePreference = 'dark';
    try {
      const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (stored === 'light' || stored === 'dark') {
        initial = stored;
      } else if (window.matchMedia('(prefers-color-scheme: light)').matches) {
        initial = 'light';
      }
    } catch {
      // Fallback to DOM state set by head script
      initial = document.documentElement.classList.contains('dark') ? 'dark' : 'light';
    }
    applyThemeToDom(initial);
    setThemeState(initial);
    setMounted(true);

    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const onSystemChange = (e: MediaQueryListEvent) => {
      try {
        const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
        if (stored === 'light' || stored === 'dark') return;
      } catch {
        // Ignore
      }
      const next: ThemePreference = e.matches ? 'dark' : 'light';
      applyThemeToDom(next);
      setThemeState(next);
    };
    media.addEventListener('change', onSystemChange);
    return () => media.removeEventListener('change', onSystemChange);
  }, []);

  const setTheme = useCallback((next: ThemePreference) => {
    setThemeState(next);
    applyThemeToDom(next);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Ignore storage errors in private browsing
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  }, [theme, setTheme]);

  return (
    <ThemeContext.Provider value={{ theme, mounted, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export function useTheme() {
  return useContext(ThemeContext);
}
