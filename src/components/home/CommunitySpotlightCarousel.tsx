'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowUpRight, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import {
  ensureGsapRegistered,
  gsap,
  prefersReducedMotion,
} from '@/lib/motion/gsapConfig';
import type { PublicFeaturedConnection } from '@/lib/cms/featuredConnectionsTypes';

function isNextOptimizableUrl(url: string): boolean {
  if (url.startsWith('/')) return true;
  try {
    const parsed = new URL(url);
    return (
      parsed.protocol === 'https:' &&
      (parsed.hostname.endsWith('.supabase.co') ||
        parsed.hostname === 'images.unsplash.com')
    );
  } catch {
    return false;
  }
}

function SafeSpotlightImage({
  src,
  alt,
  sizes,
  className,
}: {
  src: string;
  alt: string;
  sizes: string;
  className?: string;
}) {
  if (isNextOptimizableUrl(src)) {
    return (
      <Image
        src={src}
        alt={alt}
        fill
        quality={85}
        sizes={sizes}
        className={className}
      />
    );
  }
  return (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      src={src}
      alt={alt}
      loading="lazy"
      className={`absolute inset-0 w-full h-full ${className ?? 'object-cover'}`}
    />
  );
}

export interface CommunitySpotlightCarouselProps {
  connections: PublicFeaturedConnection[];
}

export const CommunitySpotlightCarousel: React.FC<
  CommunitySpotlightCarouselProps
> = ({ connections }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [activeWorkPhotoIdx, setActiveWorkPhotoIdx] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const [isUserPaused, setIsUserPaused] = useState(false);

  const sectionRef = useRef<HTMLElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  const total = connections.length;
  const safeIndex = total > 0 ? ((activeIndex % total) + total) % total : 0;
  const current = total > 0 ? connections[safeIndex] : null;
  const canNavigate = total > 1;
  const isPaused = isHovered || isFocused || isUserPaused || reducedMotion || !isInView;

  useEffect(() => {
    setReducedMotion(prefersReducedMotion());
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReducedMotion(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    setActiveWorkPhotoIdx(0);
  }, [safeIndex]);

  useEffect(() => {
    if (!cardRef.current || reducedMotion || total <= 1) return;
    ensureGsapRegistered();
    gsap.fromTo(
      cardRef.current,
      { x: direction * 24, opacity: 0.78, scale: 0.99 },
      {
        x: 0,
        opacity: 1,
        scale: 1,
        duration: 0.42,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      }
    );
  }, [safeIndex, direction, reducedMotion, total]);

  const goNext = useCallback(() => {
    if (!canNavigate) return;
    setDirection(1);
    setActiveIndex((prev) => (prev + 1) % total);
  }, [canNavigate, total]);

  const goPrev = useCallback(() => {
    if (!canNavigate) return;
    setDirection(-1);
    setActiveIndex((prev) => (prev - 1 + total) % total);
  }, [canNavigate, total]);

  const goTo = useCallback(
    (idx: number) => {
      if (!canNavigate || idx === safeIndex) return;
      setDirection(idx > safeIndex ? 1 : -1);
      setActiveIndex(idx);
    },
    [canNavigate, safeIndex]
  );

  useEffect(() => {
    if (!canNavigate || isPaused) return;
    const timer = window.setInterval(() => {
      setDirection(1);
      setActiveIndex((prev) => (prev + 1) % total);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [canNavigate, isPaused, total]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!canNavigate) return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      goNext();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goPrev();
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (!canNavigate || e.touches.length !== 1) return;
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!canNavigate || touchStartX.current === null || touchStartY.current === null) {
      return;
    }
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    const dy = e.changedTouches[0].clientY - touchStartY.current;
    touchStartX.current = null;
    touchStartY.current = null;
    if (Math.abs(dx) >= 42 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      if (dx < 0) goNext();
      else goPrev();
    }
  };

  const workGallery = current ? (current.work_images ?? []).slice(0, 6) : [];
  const heroVisual = current
    ? workGallery[activeWorkPhotoIdx] ?? workGallery[0] ?? current.image_url ?? null
    : null;
  const exploreHref = current
    ? current.website_url ||
      current.social_url ||
      (current.linked_project_slug ? `/projects/${current.linked_project_slug}` : null)
    : null;
  const exploreExternal = Boolean(current && (current.website_url || current.social_url));

  return (
    <section
      ref={sectionRef}
      id="featured-connections"
      aria-labelledby="featured-connections-heading"
      aria-roledescription={canNavigate ? 'carousel' : undefined}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocusCapture={() => setIsFocused(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setIsFocused(false);
        }
      }}
      onKeyDown={handleKeyDown}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="w-full py-20 sm:py-28 px-4 sm:px-6 lg:px-8 bg-[#F5F3EF] dark:bg-[#0A0A0A] border-b border-black/10 dark:border-white/10 transition-colors duration-200 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between border-b border-black/10 dark:border-white/10 pb-6 mb-10 sm:mb-14 gap-6">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3 mb-3">
              <span className="h-[1.5px] w-7 bg-[#CC0000]" aria-hidden="true" />
              <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#CC0000] dark:text-[#FF7A70]">
                STROVYN COMMUNITY
              </span>
            </div>
            <h2
              id="featured-connections-heading"
              className="font-display text-3xl sm:text-5xl uppercase tracking-tight leading-[0.98] text-[#20211F] dark:text-[#F5F3EF]"
            >
              Great Work Deserves Recognition.
            </h2>
          </div>

          <div className="max-w-md flex flex-col items-start md:items-end gap-3">
            <p className="font-sans text-sm sm:text-base text-[#67645F] dark:text-zinc-300 leading-relaxed md:text-right">
              A spotlight on talented builders, craftspeople and creative professionals.
            </p>
            {canNavigate && (
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#67645F] dark:text-zinc-300 border border-black/15 dark:border-white/15 bg-white dark:bg-[#141414] px-2.5 py-1">
                  {String(safeIndex + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
                </span>
                <button
                  type="button"
                  onClick={() => setIsUserPaused((p) => !p)}
                  aria-pressed={isUserPaused}
                  aria-label={isUserPaused ? 'Resume spotlight rotation' : 'Pause spotlight rotation'}
                  className="inline-flex items-center gap-1.5 border border-black/15 dark:border-white/15 bg-white dark:bg-[#141414] px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.15em] text-[#20211F] dark:text-zinc-200 hover:border-[#CC0000] transition-colors cursor-pointer"
                >
                  {isUserPaused ? (
                    <>
                      <Play className="w-3 h-3" aria-hidden="true" />
                      <span>Play</span>
                    </>
                  ) : (
                    <>
                      <Pause className="w-3 h-3" aria-hidden="true" />
                      <span>Pause</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Active Spotlight Card */}
        {!current ? (
          <div
            data-testid="community-spotlight-empty"
            className="bg-white dark:bg-[#141414] border border-black/10 dark:border-white/10 p-8 sm:p-12 shadow-sm dark:shadow-none flex flex-col lg:flex-row lg:items-center justify-between gap-8"
          >
            <div className="max-w-2xl">
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#CC0000] dark:text-[#FF7A70] mb-3">
                Community Spotlight · Curated Profiles
              </p>
              <h3 className="font-display text-2xl sm:text-3xl uppercase tracking-tight text-[#20211F] dark:text-[#F5F3EF] mb-3">
                Featured Trade &amp; Design Profiles Coming Soon
              </h3>
              <p className="font-sans text-sm sm:text-base text-[#67645F] dark:text-zinc-300 leading-relaxed">
                We only feature verified Adelaide builders, architects, and craftspeople with their explicit permission. Approved profiles published through the STROVYN CMS appear here automatically with their profile photo, work gallery, and direct links.
              </p>
            </div>
            <Link
              href="/contact"
              className="shrink-0 inline-flex items-center justify-center rounded-full bg-[#CC0000] hover:bg-[#20211F] dark:hover:bg-white text-white dark:hover:text-[#0A0A0A] px-6 py-3 font-mono text-xs uppercase tracking-[0.18em] transition-colors"
            >
              Connect With Strovyn
            </Link>
          </div>
        ) : (
        <div
          ref={cardRef}
          data-testid="community-spotlight-card"
          aria-live={canNavigate ? 'polite' : undefined}
          className="bg-white dark:bg-[#141414] border border-black/10 dark:border-white/10 overflow-hidden shadow-sm dark:shadow-none"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Visual Showcase */}
            <div className="lg:col-span-6 relative aspect-[4/3] lg:aspect-auto lg:min-h-[420px] bg-[#ECE8E1] dark:bg-[#191919] overflow-hidden border-b lg:border-b-0 lg:border-r border-black/10 dark:border-white/10">
              {heroVisual ? (
                <SafeSpotlightImage
                  src={heroVisual}
                  alt={`${current.display_name} — ${current.connection_type}`}
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover object-center transition-transform duration-500"
                />
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center">
                  <span className="font-display text-6xl text-[#20211F]/25 dark:text-white/20 uppercase">
                    {current.display_name.slice(0, 2)}
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#67645F] dark:text-zinc-400 mt-3">
                    {current.connection_type}
                  </span>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent pointer-events-none" />
              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-2 pointer-events-none">
                <span className="bg-[#0A0A0A]/85 border border-white/15 text-white font-mono text-[10px] uppercase tracking-[0.2em] px-2.5 py-1">
                  {current.connection_type}
                </span>
                {workGallery.length > 1 && (
                  <span className="bg-[#0A0A0A]/85 border border-white/15 text-zinc-200 font-mono text-[10px] uppercase tracking-[0.16em] px-2.5 py-1">
                    {workGallery.length} Work Photos
                  </span>
                )}
              </div>
            </div>

            {/* Profile Details & Work Gallery */}
            <div className="lg:col-span-6 p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-6">
              <div className="space-y-5">
                <div className="flex items-center gap-4">
                  {current.image_url ? (
                    <div className="relative w-16 h-16 border border-black/10 dark:border-white/15 bg-[#F5F3EF] dark:bg-zinc-900 overflow-hidden shrink-0">
                      <SafeSpotlightImage
                        src={current.image_url}
                        alt={current.display_name}
                        sizes="64px"
                        className="object-cover object-center"
                      />
                    </div>
                  ) : (
                    <div
                      aria-hidden="true"
                      className="w-16 h-16 bg-[#F5F3EF] dark:bg-zinc-900 border border-black/10 dark:border-white/15 flex items-center justify-center font-display text-xl text-[#20211F] dark:text-[#F5F3EF] shrink-0"
                    >
                      {current.display_name.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0">
                    <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#CC0000] dark:text-[#FF7A70] block mb-1">
                      {current.connection_type}
                    </span>
                    <h3 className="font-display text-2xl sm:text-3xl uppercase tracking-tight leading-tight text-[#20211F] dark:text-white">
                      {current.display_name}
                    </h3>
                  </div>
                </div>

                <p className="font-sans text-sm sm:text-base text-[#4A4742] dark:text-zinc-300 leading-relaxed">
                  {current.relationship_description}
                </p>

                {workGallery.length > 0 && (
                  <div className="space-y-2 pt-1">
                    <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#67645F] dark:text-zinc-400 block">
                      Selected Work
                    </span>
                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                      {workGallery.map((workUrl, idx) => {
                        const active = idx === activeWorkPhotoIdx;
                        return (
                          <button
                            key={`${current.id}-work-${idx}`}
                            type="button"
                            onClick={() => setActiveWorkPhotoIdx(idx)}
                            aria-label={`View ${current.display_name} work photo ${idx + 1}`}
                            aria-pressed={active}
                            className={`relative h-14 overflow-hidden border transition-all cursor-pointer ${
                              active
                                ? 'border-[#CC0000] ring-1 ring-[#CC0000]'
                                : 'border-black/10 dark:border-white/15 opacity-80 hover:opacity-100'
                            }`}
                          >
                            <SafeSpotlightImage
                              src={workUrl}
                              alt={`${current.display_name} work example ${idx + 1}`}
                              sizes="120px"
                              className="object-cover"
                            />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Actions & Links */}
              <div className="pt-5 border-t border-black/10 dark:border-white/10 flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-4 font-mono text-[11px] uppercase tracking-[0.14em]">
                  {current.website_url && (
                    <a
                      href={current.website_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-[#20211F] dark:text-[#F5F3EF] hover:text-[#CC0000] dark:hover:text-[#FF7A70] transition-colors"
                    >
                      <span>Website</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  )}
                  {current.social_url && (
                    <a
                      href={current.social_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-[#20211F] dark:text-[#F5F3EF] hover:text-[#CC0000] dark:hover:text-[#FF7A70] transition-colors"
                    >
                      <span>Social</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  )}
                  {current.linked_project_slug && current.linked_project_title && (
                    <Link
                      href={`/projects/${current.linked_project_slug}`}
                      className="inline-flex items-center gap-1.5 text-[#67645F] dark:text-zinc-300 hover:text-[#CC0000] dark:hover:text-[#FF7A70] transition-colors"
                    >
                      <span>Project: {current.linked_project_title}</span>
                    </Link>
                  )}
                </div>

                {exploreHref && (
                  exploreExternal ? (
                    <a
                      href={exploreHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 bg-[#20211F] dark:bg-[#F5F3EF] text-[#F5F3EF] dark:text-[#0A0A0A] hover:bg-[#CC0000] dark:hover:bg-[#CC0000] dark:hover:text-white px-5 py-2.5 font-mono text-[11px] uppercase tracking-[0.18em] transition-colors"
                    >
                      <span>Explore Their Work</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  ) : (
                    <Link
                      href={exploreHref}
                      className="inline-flex items-center gap-2 bg-[#20211F] dark:bg-[#F5F3EF] text-[#F5F3EF] dark:text-[#0A0A0A] hover:bg-[#CC0000] dark:hover:bg-[#CC0000] dark:hover:text-white px-5 py-2.5 font-mono text-[11px] uppercase tracking-[0.18em] transition-colors"
                    >
                      <span>Explore Their Work</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </Link>
                  )
                )}
              </div>
            </div>
          </div>
        </div>
        )}

        {/* Carousel Navigation Controls (only when 2+ profiles are published) */}
        {canNavigate && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2" role="tablist" aria-label="Spotlight profiles">
              {connections.map((item, idx) => {
                const active = idx === safeIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-label={`Show ${item.display_name}`}
                    onClick={() => goTo(idx)}
                    className={`h-2 rounded-full transition-all cursor-pointer ${
                      active
                        ? 'w-8 bg-[#CC0000]'
                        : 'w-2.5 bg-black/20 dark:bg-white/25 hover:bg-black/40 dark:hover:bg-white/45'
                    }`}
                  />
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous spotlight profile"
                data-testid="spotlight-prev"
                className="w-10 h-10 border border-black/15 dark:border-white/20 bg-white dark:bg-[#141414] text-[#20211F] dark:text-[#F5F3EF] hover:border-[#CC0000] hover:text-[#CC0000] flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next spotlight profile"
                data-testid="spotlight-next"
                className="w-10 h-10 border border-black/15 dark:border-white/20 bg-white dark:bg-[#141414] text-[#20211F] dark:text-[#F5F3EF] hover:border-[#CC0000] hover:text-[#CC0000] flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default CommunitySpotlightCarousel;
