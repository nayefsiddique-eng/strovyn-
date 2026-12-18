'use client';

import React, { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import dynamic from 'next/dynamic';
import { FloatingContact } from './FloatingContact';

const AIAssistant = dynamic(
  () => import('./AIAssistant').then((m) => m.AIAssistant),
  { ssr: false }
);

/**
 * Renders customer-facing conversion widgets (WhatsApp, mobile sticky bar,
 * and STRO Finish Guide) strictly on public routes, keeping `/admin/**`
 * workspaces completely unobstructed. AIAssistant is deferred until idle so
 * initial page hydration remains fast.
 */
export const PublicConversionWidgets: React.FC = () => {
  const pathname = usePathname();
  const [mountAi, setMountAi] = useState(false);

  useEffect(() => {
    if (pathname === '/admin' || pathname?.startsWith('/admin/')) return;
    if (typeof window === 'undefined') return;
    const w = window as unknown as {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (w.requestIdleCallback) {
      const id = w.requestIdleCallback(() => setMountAi(true), { timeout: 2500 });
      return () => w.cancelIdleCallback?.(id);
    }
    const timer = window.setTimeout(() => setMountAi(true), 1500);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  if (pathname === '/admin' || pathname?.startsWith('/admin/')) {
    return null;
  }

  return (
    <>
      <FloatingContact />
      {mountAi && <AIAssistant />}
    </>
  );
};
