'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { Maximize2, MoveHorizontal, X } from 'lucide-react';

export interface GalleryStageItem {
  label: string;
  tag: 'Preparation Stage' | 'Completed Finish' | 'Site Detail';
  src: string;
  alt: string;
  caption: string;
}

export interface ProjectTransformationComparisonProps {
  projectTitle: string;
  projectLocation: string;
  matchingBeforeImage?: string | null;
  matchingAfterImage?: string | null;
  matchingBeforeAlt?: string;
  matchingAfterAlt?: string;
  galleryStages: GalleryStageItem[];
}

export const ProjectTransformationComparison: React.FC<
  ProjectTransformationComparisonProps
> = ({
  projectTitle,
  projectLocation,
  matchingBeforeImage,
  matchingAfterImage,
  matchingBeforeAlt,
  matchingAfterAlt,
  galleryStages,
}) => {
  const hasMatchingPair = Boolean(matchingBeforeImage && matchingAfterImage);
  const [splitPct, setSplitPct] = useState(52);
  const [activeStageIdx, setActiveStageIdx] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const isDraggingRef = useRef(false);

  const updateSplitFromClientX = useCallback((clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSplitPct(Math.max(4, Math.min(96, Math.round(pct))));
  }, []);

  useEffect(() => {
    if (!isFullscreen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsFullscreen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isFullscreen]);

  const currentStage = galleryStages[activeStageIdx] || galleryStages[0];

  const comparisonBody = hasMatchingPair ? (
    <div
      ref={containerRef}
      data-testid="before-after-comparison"
      onPointerDown={(e) => {
        isDraggingRef.current = true;
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        updateSplitFromClientX(e.clientX);
      }}
      onPointerMove={(e) => {
        if (!isDraggingRef.current) return;
        updateSplitFromClientX(e.clientX);
      }}
      onPointerUp={() => {
        isDraggingRef.current = false;
      }}
      onPointerCancel={() => {
        isDraggingRef.current = false;
      }}
      className="relative w-full max-w-[380px] mx-auto aspect-[3/4] bg-[#0A0A0A] select-none overflow-hidden touch-pan-y cursor-ew-resize"
    >
      {/* After Image (Full Background) */}
      <Image
        src={matchingAfterImage!}
        alt={matchingAfterAlt || `${projectTitle} after painting`}
        fill
        quality={88}
        sizes="(max-width: 640px) 92vw, 380px"
        className="object-cover object-center pointer-events-none"
      />

      {/* Before Image (Clipped Foreground) */}
      <div
        className="absolute inset-0 overflow-hidden pointer-events-none"
        style={{ clipPath: `inset(0 ${100 - splitPct}% 0 0)` }}
      >
        <Image
          src={matchingBeforeImage!}
          alt={matchingBeforeAlt || `${projectTitle} before painting`}
          fill
          quality={88}
          sizes="(max-width: 640px) 92vw, 380px"
          className="object-cover object-center"
        />
      </div>

      {/* Labels */}
      <span className="absolute top-4 left-4 z-10 bg-[#0A0A0A]/90 border border-white/20 text-white font-mono text-[10px] uppercase tracking-[0.2em] px-3 py-1.5 pointer-events-none">
        BEFORE
      </span>
      <span className="absolute top-4 right-4 z-10 bg-[#CC0000] text-white font-mono text-[10px] uppercase tracking-[0.2em] px-3 py-1.5 pointer-events-none">
        AFTER
      </span>

      {/* Divider Line & Draggable Handle */}
      <div
        aria-hidden="true"
        className="absolute top-0 bottom-0 z-10 w-[2px] bg-white shadow-[0_0_12px_rgba(0,0,0,0.6)] pointer-events-none"
        style={{ left: `${splitPct}%` }}
      >
        <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-[#CC0000] border-2 border-white text-white flex items-center justify-center shadow-lg">
          <MoveHorizontal size={18} />
        </div>
      </div>

      {/* Keyboard Accessible Range Slider */}
      <div className="absolute bottom-4 left-4 right-4 z-20 flex items-center justify-between gap-4 bg-[#0A0A0A]/80 backdrop-blur-sm border border-white/15 px-4 py-2.5">
        <label
          htmlFor="project-before-after-range"
          className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-300 shrink-0"
        >
          Compare {splitPct}%
        </label>
        <input
          id="project-before-after-range"
          data-testid="before-after-slider-input"
          type="range"
          min={4}
          max={96}
          value={splitPct}
          aria-label={`Before and after comparison for ${projectTitle}`}
          onChange={(e) => setSplitPct(Number(e.target.value))}
          onPointerDown={(e) => e.stopPropagation()}
          className="w-full accent-[#CC0000] cursor-pointer"
        />
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setIsFullscreen(true);
          }}
          aria-label="Open full-screen transformation view"
          className="p-1.5 text-zinc-300 hover:text-white border border-white/15 hover:border-[#CC0000] transition-colors cursor-pointer shrink-0"
        >
          <Maximize2 size={14} aria-hidden="true" />
        </button>
      </div>
    </div>
  ) : (
    <div
      data-testid="transformation-gallery"
      className="flex flex-col bg-[#0A0A0A]"
    >
      <div className="relative w-full h-[380px] sm:h-[480px] lg:h-[520px] overflow-hidden bg-[#0A0A0A] flex items-center justify-center">
        {currentStage.src.includes('/transformation/') ? (
          <div className="relative w-full max-w-[364px] h-full max-h-[482px]">
            <Image
              src={currentStage.src}
              alt={currentStage.alt}
              fill
              quality={88}
              sizes="(max-width: 640px) 92vw, 364px"
              className="object-contain object-center transition-opacity duration-300"
            />
          </div>
        ) : (
          <Image
            src={currentStage.src}
            alt={currentStage.alt}
            fill
            quality={88}
            sizes="(max-width: 1024px) 100vw, 68vw"
            className="object-cover object-center transition-opacity duration-300"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30 pointer-events-none" />

        <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-3">
          <span
            className={`px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-white ${
              currentStage.tag === 'Completed Finish'
                ? 'bg-[#CC0000]'
                : 'bg-[#0A0A0A]/90 border border-white/20'
            }`}
          >
            {currentStage.tag} &middot; {projectLocation}
          </span>

          <button
            type="button"
            onClick={() => setIsFullscreen(true)}
            aria-label="Open full-screen project photograph"
            className="p-2 bg-[#0A0A0A]/80 text-zinc-200 hover:text-white border border-white/20 hover:border-[#CC0000] transition-colors cursor-pointer"
          >
            <Maximize2 size={15} aria-hidden="true" />
          </button>
        </div>

        <div className="absolute bottom-4 left-4 right-4 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-300">
              {currentStage.label}
            </p>
            <p className="font-sans text-sm text-white/95 max-w-xl">
              {currentStage.caption}
            </p>
          </div>
        </div>
      </div>

      {/* Stage Switcher Bar */}
      <div
        role="tablist"
        aria-label="Project transformation stages"
        className="grid grid-cols-2 sm:grid-cols-4 border-t border-white/10 bg-[#111111]"
      >
        {galleryStages.map((stage, idx) => {
          const active = idx === activeStageIdx;
          return (
            <button
              key={stage.src + stage.label}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveStageIdx(idx)}
              className={`px-3 py-3 text-left border-r border-white/10 last:border-r-0 transition-colors cursor-pointer ${
                active
                  ? 'bg-[#CC0000] text-white'
                  : 'text-zinc-300 hover:bg-white/5 hover:text-white'
              }`}
            >
              <span className="font-mono text-[9px] uppercase tracking-[0.18em] block text-white/95">
                {stage.tag}
              </span>
              <span className="font-sans text-xs font-medium block truncate mt-0.5">
                {stage.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <>
      {comparisonBody}

      {isFullscreen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${projectTitle} full-screen transformation view`}
          className="fixed inset-0 z-[110] bg-black/95 flex flex-col justify-center p-4 sm:p-8"
        >
          <div className="max-w-6xl w-full mx-auto">
            <div className="flex items-center justify-between mb-4">
              <span className="font-mono text-xs uppercase tracking-[0.2em] text-zinc-300">
                {projectTitle} &mdash; {currentStage.label}
              </span>
              <button
                type="button"
                onClick={() => setIsFullscreen(false)}
                aria-label="Close full-screen view"
                className="inline-flex items-center gap-2 border border-white/25 hover:border-[#CC0000] px-3 py-1.5 font-mono text-xs uppercase tracking-wider text-white cursor-pointer"
              >
                <X size={14} aria-hidden="true" />
                <span>Close</span>
              </button>
            </div>
            <div className="relative w-full h-[75vh] bg-[#0A0A0A] border border-white/15 overflow-hidden">
              <Image
                src={hasMatchingPair ? matchingAfterImage! : currentStage.src}
                alt={hasMatchingPair ? matchingAfterAlt || projectTitle : currentStage.alt}
                fill
                sizes="100vw"
                className="object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ProjectTransformationComparison;
