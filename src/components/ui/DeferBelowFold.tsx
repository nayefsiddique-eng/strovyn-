'use client';

import React, { useEffect, useRef, useState } from 'react';

interface DeferBelowFoldProps {
  children: React.ReactNode;
  minHeight?: string;
  id?: string;
}

/**
 * Defers mounting heavy below-the-fold client sections until they approach
 * the viewport or the browser reaches idle, reducing initial hydration TBT
 * without altering layout or CLS.
 */
export function DeferBelowFold({
  children,
  minHeight = '320px',
  id,
}: DeferBelowFoldProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (mounted) return;
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setMounted(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setMounted(true);
          observer.disconnect();
        }
      },
      { rootMargin: '600px 0px' }
    );
    observer.observe(el);

    const w = window as unknown as {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    let idleId: number | undefined;
    let timerId: number | undefined;
    if (w.requestIdleCallback) {
      idleId = w.requestIdleCallback(() => setMounted(true), { timeout: 3500 });
    } else {
      timerId = window.setTimeout(() => setMounted(true), 2500);
    }

    return () => {
      observer.disconnect();
      if (idleId !== undefined) w.cancelIdleCallback?.(idleId);
      if (timerId !== undefined) window.clearTimeout(timerId);
    };
  }, [mounted]);

  return (
    <div id={id} ref={ref} style={mounted ? undefined : { minHeight }}>
      {mounted ? children : null}
    </div>
  );
}
