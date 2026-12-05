'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { RotateCcw, Images, ArrowUpRight } from 'lucide-react';

interface ComparisonPair {
  id: string;
  stageLabel: string;
  before: {
    src: string;
    label: string;
    caption: string;
    alt: string;
  };
  after: {
    src: string;
    label: string;
    caption: string;
    alt: string;
  };
}

const COMPARISON_PAIRS: ComparisonPair[] = [
  {
    id: 'pair-prep-kitchen',
    stageLabel: '01 // Preparation to Kitchen & Dining',
    before: {
      src: '/images/projects/adelaide-luxury-residence/transformation/before-1-preparation.png',
      label: 'Before — Preparation',
      caption: 'Drop sheets, masking tape, trays, and substrate prep',
      alt: 'Adelaide Residence before painting — drop sheets, paint containers, masking tape, and preparation equipment on-site',
    },
    after: {
      src: '/images/projects/adelaide-luxury-residence/transformation/after-1-kitchen-dining.png',
      label: 'After — Finished Space',
      caption: 'Completed open-plan kitchen island, walls, and ceiling',
      alt: 'Adelaide Residence after painting — finished open-plan kitchen island, walls, and ceiling',
    },
  },
  {
    id: 'pair-primed-living',
    stageLabel: '02 // Primed Interior to Living Room',
    before: {
      src: '/images/projects/adelaide-luxury-residence/transformation/before-2-primed-space.png',
      label: 'Before — Empty Prepared Room',
      caption: 'Masked skirting boards and freshly prepared wall planes',
      alt: 'Adelaide Residence during preparation — empty room with masked skirting boards and primed walls',
    },
    after: {
      src: '/images/projects/adelaide-luxury-residence/transformation/after-2-living-room.png',
      label: 'After — Finished Living Room',
      caption: 'Completed matte interior walls and crisp window reveals',
      alt: 'Adelaide Residence after painting — completed living room with matte interior walls and crisp window trim',
    },
  },
];

export interface AdelaideTransformationProps {
  className?: string;
}

export const AdelaideTransformation: React.FC<AdelaideTransformationProps> = ({
  className = '',
}) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const galleryRef = useRef<HTMLDivElement | null>(null);

  const [allowVideo, setAllowVideo] = useState(false);
  const [isMobileViewport, setIsMobileViewport] = useState(false);
  const [showOriginalPhotos, setShowOriginalPhotos] = useState(true);
  const [videoFailed, setVideoFailed] = useState(false);

  useEffect(() => {
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const conn = (
      navigator as Navigator & {
        connection?: { saveData?: boolean; effectiveType?: string };
      }
    ).connection;
    const lowData =
      Boolean(conn?.saveData) ||
      conn?.effectiveType === 'slow-2g' ||
      conn?.effectiveType === '2g';

    const mq = window.matchMedia('(max-width: 767px)');
    const syncViewport = () => setIsMobileViewport(mq.matches);
    syncViewport();
    mq.addEventListener('change', syncViewport);

    if (!reducedMotion && !lowData) {
      setAllowVideo(true);
    }

    return () => {
      mq.removeEventListener('change', syncViewport);
    };
  }, []);

  // Play when visible, pause when scrolled away
  useEffect(() => {
    const el = sectionRef.current;
    const video = videoRef.current;
    if (!el || !video || !allowVideo || videoFailed) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            video.play().catch(() => {
              // Autoplay blocked by browser policy; poster remains visible
            });
          } else {
            video.pause();
          }
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [allowVideo, videoFailed]);

  const handleReplay = () => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = 0;
    video.play().catch(() => {});
  };

  const handleViewPhotos = () => {
    setShowOriginalPhotos(true);
    requestAnimationFrame(() => {
      galleryRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const videoSrc = isMobileViewport
    ? '/videos/adelaide-transformation-mobile.mp4'
    : '/videos/adelaide-transformation-desktop.mp4';

  return (
    <section
      ref={sectionRef}
      id="transformation"
      aria-label="Adelaide Residence Before and After Transformation"
      className={`relative w-full bg-[#EEEBE7] dark:bg-[#1B1A18] text-[#161413] dark:text-[#F5F3EF] py-20 md:py-28 border-b border-[#E2DFDA] dark:border-[#2F2D27] overflow-hidden transition-colors duration-300 ${className}`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between border-b border-[#E2DFDA] dark:border-[#2F2D27] pb-6 mb-10 gap-6">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-[0.26em] text-[#A70401] dark:text-[#F43125] block mb-3">
              Adelaide Residence &middot; Before &amp; After
            </span>
            <h2 className="type-section-title text-4xl sm:text-5xl md:text-6xl uppercase text-[#161413] dark:text-[#F5F3EF]">
              THE DIFFERENCE IS IN THE FINISH.
            </h2>
          </div>

          <p className="font-sans text-base text-[#65625D] dark:text-[#A19E97] max-w-md leading-relaxed">
            From careful preparation to beautifully finished spaces.
          </p>
        </div>

        {/* Inline Architectural Film */}
        <div className="border border-[#E2DFDA] dark:border-[#2F2D27] bg-[#161413] overflow-hidden">
          {allowVideo && !videoFailed ? (
            <div
              className={
                isMobileViewport
                  ? 'relative aspect-[9/16] max-w-sm mx-auto bg-[#161413]'
                  : 'relative aspect-video w-full bg-[#161413]'
              }
            >
              <video
                ref={videoRef}
                key={videoSrc}
                src={videoSrc}
                poster="/images/projects/adelaide-luxury-residence/living-dining-2.jpg"
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
                onError={() => setVideoFailed(true)}
                aria-label="Cinematic before and after transformation film of the Adelaide Residence painting project"
                className="w-full h-full object-cover"
              />
            </div>
          ) : (
            <div className="relative aspect-video w-full bg-[#161413]">
              <Image
                src="/images/projects/adelaide-luxury-residence/living-dining-2.jpg"
                alt="Completed Adelaide Residence living and dining space by Strovyn Painting Co."
                fill
                sizes="(max-width: 1280px) 100vw, 1200px"
                className="object-cover object-center"
              />
            </div>
          )}

          {/* Editorial Action Bar */}
          <div className="bg-[#F7F5F2] dark:bg-[#131211] border-t border-[#E2DFDA] dark:border-[#2F2D27] px-5 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              {allowVideo && !videoFailed && (
                <button
                  type="button"
                  onClick={handleReplay}
                  className="inline-flex items-center gap-2 border border-[#161413] dark:border-[#F5F3EF] hover:bg-[#A70401] hover:border-[#A70401] hover:text-white px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.18em] transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Replay Transformation</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleViewPhotos}
                aria-expanded={showOriginalPhotos}
                className="inline-flex items-center gap-2 border border-[#E2DFDA] dark:border-[#2F2D27] hover:border-[#A70401] dark:hover:border-[#F43125] px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.18em] transition-colors cursor-pointer"
              >
                <Images className="w-3.5 h-3.5" aria-hidden="true" />
                <span>View Original Photos</span>
              </button>
            </div>

            <Link
              href="/projects/the-north-adelaide-residence"
              className="inline-flex items-center gap-2 bg-[#A70401] hover:bg-[#161413] text-white dark:hover:bg-[#F5F3EF] dark:hover:text-[#131211] px-5 py-2.5 font-mono text-[11px] uppercase tracking-[0.18em] transition-colors"
            >
              <span>View Project</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Authentic Side-by-Side Original Photographs */}
        {showOriginalPhotos && (
          <div
            ref={galleryRef}
            className="mt-12 pt-10 border-t border-[#E2DFDA] dark:border-[#2F2D27]"
          >
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#A70401] dark:text-[#F43125] block mb-2">
                  Authentic Project Evidence
                </span>
                <h3 className="type-card-title text-2xl sm:text-3xl uppercase text-[#161413] dark:text-[#F5F3EF]">
                  Original Site Photographs
                </h3>
              </div>
              <p className="font-sans text-xs text-[#65625D] dark:text-[#A19E97] max-w-md">
                Side-by-side comparisons from the same Adelaide residence showing distinct room angles from preparation through completion.
              </p>
            </div>

            <div className="space-y-10">
              {COMPARISON_PAIRS.map((pair) => (
                <div
                  key={pair.id}
                  className="border border-[#E2DFDA] dark:border-[#2F2D27] bg-[#F7F5F2] dark:bg-[#131211] p-4 sm:p-6"
                >
                  <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#65625D] dark:text-[#A19E97] mb-4">
                    {pair.stageLabel}
                  </div>

                  <div className="max-w-3xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Before Photo */}
                    <figure className="border border-[#E2DFDA] dark:border-[#2F2D27] bg-white dark:bg-[#1B1A18]">
                      <div className="relative aspect-[3/4] w-full bg-[#EEEBE7] dark:bg-[#1B1A18] overflow-hidden">
                        <Image
                          src={pair.before.src}
                          alt={pair.before.alt}
                          fill
                          quality={88}
                          sizes="(max-width: 767px) 92vw, 360px"
                          className="object-cover object-center"
                        />
                        <span className="absolute top-3 left-3 bg-[#161413]/90 text-white font-mono text-[10px] uppercase tracking-[0.18em] px-2.5 py-1">
                          {pair.before.label}
                        </span>
                      </div>
                      <figcaption className="px-4 py-3 font-sans text-xs text-[#65625D] dark:text-[#A19E97] border-t border-[#E2DFDA] dark:border-[#2F2D27]">
                        {pair.before.caption}
                      </figcaption>
                    </figure>

                    {/* After Photo */}
                    <figure className="border border-[#E2DFDA] dark:border-[#2F2D27] bg-white dark:bg-[#1B1A18]">
                      <div className="relative aspect-[3/4] w-full bg-[#EEEBE7] dark:bg-[#1B1A18] overflow-hidden">
                        <Image
                          src={pair.after.src}
                          alt={pair.after.alt}
                          fill
                          quality={88}
                          sizes="(max-width: 767px) 92vw, 360px"
                          className="object-cover object-center"
                        />
                        <span className="absolute top-3 left-3 bg-[#A70401] text-white font-mono text-[10px] uppercase tracking-[0.18em] px-2.5 py-1">
                          {pair.after.label}
                        </span>
                      </div>
                      <figcaption className="px-4 py-3 font-sans text-xs text-[#65625D] dark:text-[#A19E97] border-t border-[#E2DFDA] dark:border-[#2F2D27]">
                        {pair.after.caption}
                      </figcaption>
                    </figure>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default AdelaideTransformation;
