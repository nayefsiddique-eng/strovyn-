'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  FileText,
  Heart,
  Layers,
  MessageCircle,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  CURATED_COLLECTIONS,
  ILLUSTRATIVE_PALETTE,
  MATTE_COLLECTIONS,
  PALETTE_FAMILIES,
  PAINT_FINISHES,
  getHarmonyRecommendations,
  type CuratedCollectionName,
  type IllustrativePaletteSwatch,
  type MatteCollectionName,
  type PaintFinishSpec,
  type PaletteFamily,
  type UndertoneType,
} from './palette';

export interface SavedDesignerPalette {
  id: string;
  name: string;
  swatchIds: string[];
  isFavourite?: boolean;
}

export interface ColourStudioPanelProps {
  activeRegionId: 1 | 2 | 3 | 4;
  selectedSwatch: IllustrativePaletteSwatch;
  selectedFinish: PaintFinishSpec;
  recentSwatches: IllustrativePaletteSwatch[];
  favouriteIds: string[];
  savedPalettes: SavedDesignerPalette[];
  compareLooksEnabled: boolean;
  compareSwatch: IllustrativePaletteSwatch;
  compareFinish: PaintFinishSpec;
  onToggleCompareLooks: () => void;
  onSelectCompareSwatch: (swatch: IllustrativePaletteSwatch) => void;
  onSelectCompareFinish: (finish: PaintFinishSpec) => void;
  onSelectSwatch: (swatch: IllustrativePaletteSwatch) => void;
  onSelectFinish: (finish: PaintFinishSpec) => void;
  onToggleFavourite: (id: string) => void;
  onSavePalette: (name: string, swatchIds: string[]) => void;
  onApplyPalette: (swatchIds: string[]) => void;
  onTogglePaletteFavourite: (paletteId: string) => void;
  onDeletePalette: (paletteId: string) => void;
  quoteHref: string;
  whatsappUrl: string;
}

type StudioTab = 'matte' | 'heritage' | 'browse' | 'harmony' | 'palettes';
type ToneFilter = 'all' | 'light' | 'mid' | 'dark';
type UndertoneFilter = 'all' | UndertoneType;

const HERITAGE_QUICK_FILTERS: Array<{ label: string; collection: 'All' | CuratedCollectionName }> = [
  { label: 'The Heritage Red Edit', collection: 'All' },
  { label: 'Indian Red & Oxides', collection: 'Indian Red & Oxides' },
  { label: 'Luxury Matte Reds', collection: 'Luxury Matte Reds' },
  { label: 'Burgundy & Wine', collection: 'Burgundy & Wine' },
  { label: 'Terracotta & Clay', collection: 'Terracotta & Clay' },
  { label: 'Dark Luxury Matte', collection: 'Dark Luxury Matte' },
  { label: 'Australian Earth Tones', collection: 'Australian Earth Tones' },
];

export const ColourStudioPanel: React.FC<ColourStudioPanelProps> = ({
  activeRegionId,
  selectedSwatch,
  selectedFinish,
  recentSwatches,
  favouriteIds,
  savedPalettes,
  compareLooksEnabled,
  compareSwatch,
  compareFinish,
  onToggleCompareLooks,
  onSelectCompareSwatch,
  onSelectCompareFinish,
  onSelectSwatch,
  onSelectFinish,
  onToggleFavourite,
  onSavePalette,
  onApplyPalette,
  onTogglePaletteFavourite,
  onDeletePalette,
  quoteHref,
  whatsappUrl,
}) => {
  const [studioTab, setStudioTab] = useState<StudioTab>('matte');
  const [activeFamily, setActiveFamily] = useState<'All' | 'Favourites' | PaletteFamily>('All');
  const [activeCollection, setActiveCollection] = useState<'All' | CuratedCollectionName>('All');
  const [activeMatteCollection, setActiveMatteCollection] = useState<'All' | MatteCollectionName>('All');
  const [activeHeritageFilter, setActiveHeritageFilter] = useState<'All' | CuratedCollectionName>('All');
  const [toneFilter, setToneFilter] = useState<ToneFilter>('all');
  const [undertoneFilter, setUndertoneFilter] = useState<UndertoneFilter>('all');
  const [colourSearch, setColourSearch] = useState('');
  const [visibleLimit, setVisibleLimit] = useState(48);
  const [assignToCompare, setAssignToCompare] = useState(false);

  const [paletteDraftName, setPaletteDraftName] = useState('');
  const [paletteDraftIds, setPaletteDraftIds] = useState<string[]>([selectedSwatch.id]);

  const matteEditCount = useMemo(
    () => ILLUSTRATIVE_PALETTE.filter((s) => s.isMatteEdit).length,
    []
  );
  const heritageRedCount = useMemo(
    () => ILLUSTRATIVE_PALETTE.filter((s) => s.isHeritageRedEdit).length,
    []
  );

  const filteredSwatches = useMemo(() => {
    const q = colourSearch.trim().toLowerCase();
    return ILLUSTRATIVE_PALETTE.filter((s) => {
      if (studioTab === 'matte') {
        if (!s.isMatteEdit) return false;
        if (activeMatteCollection !== 'All' && s.matteCollection !== activeMatteCollection) {
          return false;
        }
      } else if (studioTab === 'heritage') {
        if (activeHeritageFilter === 'All') {
          if (!s.isHeritageRedEdit) return false;
        } else if (!s.collections.includes(activeHeritageFilter)) {
          return false;
        }
      } else {
        if (activeFamily === 'Favourites' && !favouriteIds.includes(s.id)) return false;
        if (
          activeFamily !== 'All' &&
          activeFamily !== 'Favourites' &&
          s.family !== activeFamily
        ) {
          return false;
        }
        if (activeCollection !== 'All' && !s.collections.includes(activeCollection)) {
          return false;
        }
      }
      if (toneFilter !== 'all' && s.tone !== toneFilter) return false;
      if (undertoneFilter !== 'all' && s.undertone !== undertoneFilter) return false;
      if (q) {
        const hit =
          s.name.toLowerCase().includes(q) ||
          s.hex.toLowerCase().includes(q) ||
          s.family.toLowerCase().includes(q) ||
          (s.matteCollection && s.matteCollection.toLowerCase().includes(q)) ||
          (s.searchKeywords && s.searchKeywords.some((kw) => kw.toLowerCase().includes(q))) ||
          s.collections.some((c) => c.toLowerCase().includes(q));
        if (!hit) return false;
      }
      return true;
    });
  }, [
    studioTab,
    activeMatteCollection,
    activeHeritageFilter,
    activeFamily,
    activeCollection,
    favouriteIds,
    toneFilter,
    undertoneFilter,
    colourSearch,
  ]);

  const displayedSwatches = filteredSwatches.slice(0, visibleLimit);
  const harmony = useMemo(() => getHarmonyRecommendations(selectedSwatch), [selectedSwatch]);

  const handlePickSwatch = (swatch: IllustrativePaletteSwatch) => {
    if (compareLooksEnabled && assignToCompare) {
      onSelectCompareSwatch(swatch);
    } else {
      onSelectSwatch(swatch);
    }
  };

  const handleAddToPaletteDraft = (id: string) => {
    setPaletteDraftIds((prev) => {
      if (prev.includes(id) || prev.length >= 5) return prev;
      return [...prev, id];
    });
  };

  return (
    <div className="space-y-5">
      {/* Active Swatch Detail Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-bronze dark:text-[#C9B28F] font-semibold block mb-1">
            WALL {activeRegionId} &middot; COLOUR STUDIO 3.0 ({ILLUSTRATIVE_PALETTE.length} SHADES)
          </span>
          <h2 className="type-card-title text-2xl sm:text-3xl text-charcoal dark:text-white leading-tight">
            {selectedSwatch.name}
          </h2>
          <p className="font-mono text-[11px] text-warm-grey-dark dark:text-[#B5B2AA] mt-1">
            {selectedSwatch.family} &middot; {selectedSwatch.hex} &middot; LRV {selectedSwatch.lrv}% &middot;{' '}
            {selectedSwatch.undertone.toUpperCase()}
          </p>
          {selectedSwatch.matteCollection && (
            <span className="inline-block mt-1.5 px-2 py-0.5 bg-[#1D1D1B] text-[#F5F3EF] dark:bg-white/10 font-mono text-[9px] uppercase tracking-[0.18em]">
              The Matte Edit &middot; {selectedSwatch.matteCollection}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onToggleFavourite(selectedSwatch.id)}
            aria-label={
              favouriteIds.includes(selectedSwatch.id)
                ? `Remove ${selectedSwatch.name} from favourites`
                : `Save ${selectedSwatch.name} to favourites`
            }
            aria-pressed={favouriteIds.includes(selectedSwatch.id)}
            className={`p-2 border transition-colors cursor-pointer ${
              favouriteIds.includes(selectedSwatch.id)
                ? 'border-[#CC0000] bg-[#CC0000]/15 text-[#CC0000]'
                : 'border-black/20 dark:border-white/20 text-[#67645F] dark:text-zinc-400 hover:text-[#20211F] dark:hover:text-white'
            }`}
          >
            <Heart
              size={15}
              fill={favouriteIds.includes(selectedSwatch.id) ? 'currentColor' : 'none'}
              aria-hidden="true"
            />
          </button>
          <span
            className="w-11 h-11 shrink-0 border border-warm-grey/60 dark:border-white/25"
            style={{ backgroundColor: selectedSwatch.hex }}
            aria-hidden="true"
          />
        </div>
      </div>

      {/* Side-by-Side Colour / Finish Comparison Control */}
      <div className="p-3 border border-warm-grey/40 dark:border-white/15 bg-ivory/70 dark:bg-[#1A1B19] space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Layers className="w-3.5 h-3.5 text-bronze dark:text-[#C9B28F]" aria-hidden="true" />
            <span className="font-mono text-[10px] uppercase tracking-wider text-charcoal dark:text-white font-semibold">
              Side-by-Side Comparison
            </span>
          </div>
          <button
            type="button"
            onClick={onToggleCompareLooks}
            aria-pressed={compareLooksEnabled}
            data-testid="toggle-compare-looks"
            className={`px-2.5 py-1 border font-mono text-[10px] uppercase tracking-wider cursor-pointer transition-colors ${
              compareLooksEnabled
                ? 'bg-[#CC0000] text-white border-[#CC0000]'
                : 'bg-white dark:bg-[#141414] text-charcoal dark:text-zinc-200 border-black/20 dark:border-white/20'
            }`}
          >
            {compareLooksEnabled ? 'Comparing A vs B' : 'Compare 2 Looks'}
          </button>
        </div>

        {compareLooksEnabled && (
          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              type="button"
              onClick={() => setAssignToCompare(false)}
              className={`p-2 border text-left cursor-pointer ${
                !assignToCompare
                  ? 'border-[#CC0000] bg-white dark:bg-[#141414]'
                  : 'border-black/15 dark:border-white/15 opacity-80'
              }`}
            >
              <span className="font-mono text-[9px] uppercase text-bronze block">Look A (Left)</span>
              <span className="flex items-center gap-1.5 mt-0.5">
                <span className="w-3 h-3 shrink-0 border border-black/20" style={{ backgroundColor: selectedSwatch.hex }} />
                <span className="font-sans text-[11px] font-medium truncate text-charcoal dark:text-white">
                  {selectedSwatch.name}
                </span>
              </span>
              <span className="font-mono text-[9px] text-warm-grey-dark block mt-0.5">
                {selectedFinish.label}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setAssignToCompare(true)}
              className={`p-2 border text-left cursor-pointer ${
                assignToCompare
                  ? 'border-[#CC0000] bg-white dark:bg-[#141414]'
                  : 'border-black/15 dark:border-white/15 opacity-80'
              }`}
            >
              <span className="font-mono text-[9px] uppercase text-bronze block">Look B (Right)</span>
              <span className="flex items-center gap-1.5 mt-0.5">
                <span className="w-3 h-3 shrink-0 border border-black/20" style={{ backgroundColor: compareSwatch.hex }} />
                <span className="font-sans text-[11px] font-medium truncate text-charcoal dark:text-white">
                  {compareSwatch.name}
                </span>
              </span>
              <span className="font-mono text-[9px] text-warm-grey-dark block mt-0.5">
                {compareFinish.label}
              </span>
            </button>
          </div>
        )}
      </div>

      {/* Finish Studio (7 Finishes) */}
      <div>
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="font-mono text-[10px] uppercase tracking-widest text-warm-grey-dark dark:text-[#B5B2AA]">
            Finish Studio ({compareLooksEnabled && assignToCompare ? compareFinish.label : selectedFinish.label}):
          </span>
        </div>
        <div
          className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-3 gap-1.5"
          role="radiogroup"
          aria-label="Paint finish sheen"
        >
          {PAINT_FINISHES.map((fin) => {
            const currentFin =
              compareLooksEnabled && assignToCompare ? compareFinish : selectedFinish;
            const active = fin.id === currentFin.id;
            return (
              <button
                key={fin.id}
                type="button"
                role="radio"
                aria-checked={active}
                data-testid={`finish-${fin.id}`}
                onClick={() =>
                  compareLooksEnabled && assignToCompare
                    ? onSelectCompareFinish(fin)
                    : onSelectFinish(fin)
                }
                className={`px-2 py-1.5 border text-[10px] font-mono uppercase tracking-wider cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#CC0000] text-white border-[#CC0000] font-semibold'
                    : 'bg-[#FAF8F4] dark:bg-[#141414] text-[#20211F] dark:text-zinc-200 border-black/15 dark:border-white/15 hover:border-black/40 dark:hover:border-white/40'
                }`}
              >
                {fin.label}
              </button>
            );
          })}
        </div>
        <p className="text-[11px] font-sans text-warm-grey-dark dark:text-[#B5B2AA] mt-1.5 leading-snug">
          {(compareLooksEnabled && assignToCompare ? compareFinish : selectedFinish).summary}{' '}
          <span className="opacity-80">Actual sheen varies by paint formulation, surface prep &amp; lighting.</span>
        </p>
      </div>

      {/* Studio Navigation Tabs */}
      <div className="grid grid-cols-5 gap-1 border-t border-warm-grey/30 dark:border-white/10 pt-3">
        {(
          [
            { id: 'matte', label: 'Matte Edit' },
            { id: 'heritage', label: 'Heritage Red' },
            { id: 'browse', label: `All ${ILLUSTRATIVE_PALETTE.length}` },
            { id: 'harmony', label: 'Harmony' },
            { id: 'palettes', label: 'Palettes' },
          ] as const
        ).map((tab) => {
          const active = studioTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              data-testid={`studio-tab-${tab.id}`}
              onClick={() => {
                setStudioTab(tab.id);
                setVisibleLimit(48);
              }}
              className={`py-2 px-1 border font-mono text-[9px] uppercase tracking-wider cursor-pointer transition-colors ${
                active
                  ? tab.id === 'heritage'
                    ? 'bg-[#8F383C] text-white border-[#8F383C] font-semibold'
                    : 'bg-[#20211F] dark:bg-[#F5F3EF] text-[#F5F3EF] dark:text-[#0A0A0A] border-[#20211F] dark:border-[#F5F3EF] font-semibold'
                  : 'bg-[#FAF8F4] dark:bg-[#141414] text-[#20211F] dark:text-zinc-300 border-black/15 dark:border-white/15'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB: THE MATTE EDIT, HERITAGE RED EDIT & ALL BROWSE */}
      {(studioTab === 'matte' || studioTab === 'heritage' || studioTab === 'browse') && (
        <div className="space-y-3">
          {studioTab === 'heritage' && (
            <div className="p-3 bg-[#4B1D26] text-[#F5F3EF] border border-[#CD5C5C]/40 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#E8A598]">
                  THE HERITAGE RED EDIT ({heritageRedCount} SHADES)
                </span>
              </div>
              <p className="font-sans text-[11px] text-rose-100/90 italic">
                Earth. Pigment. Heritage. Depth.
              </p>
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                {HERITAGE_QUICK_FILTERS.map((hf) => (
                  <button
                    key={hf.label}
                    type="button"
                    onClick={() => {
                      setActiveHeritageFilter(hf.collection);
                      setVisibleLimit(48);
                    }}
                    className={`px-2 py-1 border font-mono text-[9px] uppercase tracking-wider whitespace-nowrap cursor-pointer ${
                      activeHeritageFilter === hf.collection
                        ? 'bg-[#CD5C5C] text-white border-[#CD5C5C]'
                        : 'border-white/25 text-rose-100 hover:border-white/60'
                    }`}
                  >
                    {hf.label}
                  </button>
                ))}
              </div>
            </div>
          )}
          {studioTab === 'matte' && (
            <div className="p-3 bg-[#1D1D1B] text-[#F5F3EF] border border-white/10 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#C9B28F]">
                  THE MATTE EDIT ({matteEditCount} SHADES)
                </span>
              </div>
              <p className="font-sans text-[11px] text-zinc-300">
                Quiet Luxury. Rich Pigment. Timeless Finishes.
              </p>
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                <button
                  type="button"
                  onClick={() => {
                    setActiveMatteCollection('All');
                    setVisibleLimit(48);
                  }}
                  className={`px-2 py-1 border font-mono text-[9px] uppercase tracking-wider whitespace-nowrap cursor-pointer ${
                    activeMatteCollection === 'All'
                      ? 'bg-[#CC0000] text-white border-[#CC0000]'
                      : 'border-white/20 text-zinc-200 hover:border-white/50'
                  }`}
                >
                  All Matte ({matteEditCount})
                </button>
                {MATTE_COLLECTIONS.map((mc) => (
                  <button
                    key={mc.name}
                    type="button"
                    onClick={() => {
                      setActiveMatteCollection(mc.name);
                      setVisibleLimit(48);
                    }}
                    className={`px-2 py-1 border font-mono text-[9px] uppercase tracking-wider whitespace-nowrap cursor-pointer ${
                      activeMatteCollection === mc.name
                        ? 'bg-[#CC0000] text-white border-[#CC0000]'
                        : 'border-white/20 text-zinc-200 hover:border-white/50'
                    }`}
                  >
                    {mc.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Search Input */}
          <label htmlFor="visualiser-colour-search" className="sr-only">
            Search illustrative paint colours by name, hex, or collection
          </label>
          <input
            id="visualiser-colour-search"
            type="search"
            value={colourSearch}
            onChange={(e) => {
              setColourSearch(e.target.value);
              setVisibleLimit(48);
            }}
            placeholder={`Search ${ILLUSTRATIVE_PALETTE.length} shades by name, HEX, or collection...`}
            className="w-full bg-ivory-light dark:bg-[#1A1B19] border border-warm-grey/60 dark:border-white/20 px-3 py-2 text-xs font-sans text-charcoal dark:text-[#F4F1EA] placeholder:text-charcoal/50 dark:placeholder:text-[#A8A59E]"
          />

          {/* Collection & Family Dropdowns (Browse tab) */}
          {studioTab === 'browse' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <select
                aria-label="Filter by curated collection"
                value={activeCollection}
                onChange={(e) => {
                  setActiveCollection(e.target.value as 'All' | CuratedCollectionName);
                  setVisibleLimit(48);
                }}
                className="w-full bg-[#FAF8F4] dark:bg-[#1A1B19] border border-black/20 dark:border-white/20 px-2.5 py-2 text-[11px] font-mono uppercase tracking-wider text-[#20211F] dark:text-white"
              >
                <option value="All">All Collections ({CURATED_COLLECTIONS.length})</option>
                {CURATED_COLLECTIONS.map((col) => (
                  <option key={col} value={col}>
                    {col}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by colour family"
                value={activeFamily}
                onChange={(e) => {
                  setActiveFamily(e.target.value as 'All' | 'Favourites' | PaletteFamily);
                  setVisibleLimit(48);
                }}
                className="w-full bg-[#FAF8F4] dark:bg-[#1A1B19] border border-black/20 dark:border-white/20 px-2.5 py-2 text-[11px] font-mono uppercase tracking-wider text-[#20211F] dark:text-white"
              >
                <option value="All">All Families ({ILLUSTRATIVE_PALETTE.length})</option>
                <option value="Favourites">Favourites ({favouriteIds.length})</option>
                {PALETTE_FAMILIES.map((fam) => (
                  <option key={fam} value={fam}>
                    {fam}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Tone & Undertone Filters */}
          <div className="grid grid-cols-2 gap-2">
            <div className="flex items-center gap-1" role="group" aria-label="Tone filter">
              {(['all', 'light', 'mid', 'dark'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  aria-pressed={toneFilter === t}
                  onClick={() => setToneFilter(t)}
                  className={`flex-1 py-1.5 border text-[9px] font-mono uppercase cursor-pointer ${
                    toneFilter === t
                      ? 'bg-[#CC0000] text-white border-[#CC0000]'
                      : 'bg-[#FAF8F4] dark:bg-[#1A1B19] text-[#20211F] dark:text-zinc-300 border-black/15 dark:border-white/15'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-1" role="group" aria-label="Undertone filter">
              {(['all', 'warm', 'cool', 'neutral'] as const).map((u) => (
                <button
                  key={u}
                  type="button"
                  aria-pressed={undertoneFilter === u}
                  onClick={() => setUndertoneFilter(u)}
                  className={`flex-1 py-1.5 border text-[9px] font-mono uppercase cursor-pointer ${
                    undertoneFilter === u
                      ? 'bg-[#20211F] dark:bg-[#F5F3EF] text-[#F5F3EF] dark:text-[#0A0A0A] border-[#20211F]'
                      : 'bg-[#FAF8F4] dark:bg-[#1A1B19] text-[#20211F] dark:text-zinc-300 border-black/15 dark:border-white/15'
                  }`}
                >
                  {u === 'neutral' ? 'neut' : u}
                </button>
              ))}
            </div>
          </div>

          {/* Recently Used Swatches */}
          {recentSwatches.length > 1 && (
            <div>
              <span className="font-mono text-[10px] uppercase tracking-widest text-warm-grey-dark dark:text-[#B5B2AA] block mb-1.5">
                Recently Previewed:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {recentSwatches.map((rs) => (
                  <button
                    key={rs.id}
                    type="button"
                    title={`${rs.name} (${rs.hex})`}
                    aria-label={`Select recent colour ${rs.name}`}
                    onClick={() => handlePickSwatch(rs)}
                    className={`w-6 h-6 border cursor-pointer ${
                      rs.id === selectedSwatch.id
                        ? 'ring-2 ring-bronze border-charcoal dark:border-white'
                        : 'border-black/25 dark:border-white/25'
                    }`}
                    style={{ backgroundColor: rs.hex }}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Swatch Cards Grid */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="font-mono text-[10px] uppercase tracking-widest text-warm-grey-dark dark:text-[#B5B2AA]">
                Showing {displayedSwatches.length} of {filteredSwatches.length} shades
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-72 overflow-y-auto pr-1">
              {displayedSwatches.map((swatch) => {
                const activeTarget =
                  compareLooksEnabled && assignToCompare ? compareSwatch : selectedSwatch;
                const isSelected = swatch.id === activeTarget.id;
                const isFav = favouriteIds.includes(swatch.id);
                return (
                  <div
                    key={swatch.id}
                    className={`border transition-colors ${
                      isSelected
                        ? 'border-[#CC0000] ring-1 ring-[#CC0000] bg-[#FAF8F4] dark:bg-[#1E1E1C]'
                        : 'border-black/15 dark:border-white/15 bg-[#FAF8F4] dark:bg-[#141414] hover:border-black/40 dark:hover:border-white/40'
                    }`}
                  >
                    <button
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => handlePickSwatch(swatch)}
                      className="w-full text-left cursor-pointer"
                    >
                      <div
                        className="h-10 w-full border-b border-black/10 dark:border-white/10"
                        style={{ backgroundColor: swatch.hex }}
                      />
                      <div className="p-2">
                        <div className="flex items-start justify-between gap-1">
                          <span className="font-sans text-[11px] font-semibold text-[#20211F] dark:text-white leading-tight truncate">
                            {swatch.name}
                          </span>
                          {swatch.isMatteEdit && (
                            <span className="font-mono text-[8px] uppercase px-1 py-0.5 bg-black/10 dark:bg-white/15 text-[#20211F] dark:text-zinc-200 shrink-0">
                              Matte
                            </span>
                          )}
                        </div>
                        <span className="font-mono text-[9px] text-[#67645F] dark:text-zinc-400 block mt-0.5 truncate">
                          {swatch.hex} &middot; {swatch.family}
                        </span>
                      </div>
                    </button>
                    <div className="px-2 pb-1.5 flex items-center justify-between border-t border-black/5 dark:border-white/5 pt-1">
                      <button
                        type="button"
                        onClick={() => onToggleFavourite(swatch.id)}
                        aria-label={`Toggle favourite for ${swatch.name}`}
                        className={`text-[10px] font-mono inline-flex items-center gap-1 cursor-pointer ${
                          isFav ? 'text-[#CC0000]' : 'text-warm-grey-dark hover:text-charcoal dark:hover:text-white'
                        }`}
                      >
                        <Heart size={11} fill={isFav ? 'currentColor' : 'none'} />
                        <span>{isFav ? 'Saved' : 'Save'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAddToPaletteDraft(swatch.id)}
                        className="text-[9px] font-mono uppercase text-bronze dark:text-[#C9B28F] hover:underline cursor-pointer"
                      >
                        + Palette
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {displayedSwatches.length < filteredSwatches.length && (
              <button
                type="button"
                onClick={() => setVisibleLimit((v) => v + 60)}
                className="w-full mt-2 py-2 border border-black/20 dark:border-white/20 font-mono text-[10px] uppercase tracking-wider text-charcoal dark:text-zinc-200 hover:border-[#CC0000] cursor-pointer"
              >
                Load More Shades ({filteredSwatches.length - displayedSwatches.length} remaining)
              </button>
            )}
          </div>
        </div>
      )}

      {/* TAB: COLOUR HARMONY ASSISTANT */}
      {studioTab === 'harmony' && (
        <div className="space-y-3" data-testid="harmony-assistant-panel">
          <div className="flex items-center gap-2 text-xs text-charcoal dark:text-zinc-200">
            <Sparkles className="w-4 h-4 text-[#CC0000]" aria-hidden="true" />
            <span>
              Curated pairings for <strong>{selectedSwatch.name}</strong>:
            </span>
          </div>
          {(
            [
              { label: 'Analogous Harmony', items: harmony.analogous },
              { label: 'Complementary Contrast', items: harmony.complementary },
              { label: 'Monochromatic Family', items: harmony.monochromatic },
              { label: 'Tonal Alternatives', items: harmony.tonal },
              { label: 'Warm / Cool Contrast', items: harmony.undertoneAlternative },
              { label: 'Light & Dark Variations', items: harmony.depthVariation },
            ] as const
          ).map(
            (group) =>
              group.items.length > 0 && (
                <div key={group.label} className="space-y-1.5">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-warm-grey-dark dark:text-[#B5B2AA] block">
                    {group.label}
                  </span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {group.items.map((item) => (
                      <button
                        key={`${group.label}-${item.id}`}
                        type="button"
                        onClick={() => handlePickSwatch(item)}
                        className="border border-black/15 dark:border-white/15 bg-[#FAF8F4] dark:bg-[#141414] hover:border-[#CC0000] text-left cursor-pointer"
                      >
                        <div className="h-7 w-full" style={{ backgroundColor: item.hex }} />
                        <span className="block p-1.5 font-sans text-[10px] font-medium truncate text-[#20211F] dark:text-white">
                          {item.name}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )
          )}
        </div>
      )}

      {/* TAB: DESIGNER PALETTES */}
      {studioTab === 'palettes' && (
        <div className="space-y-4" data-testid="designer-palettes-panel">
          <div className="p-3 border border-warm-grey/40 dark:border-white/15 bg-ivory/70 dark:bg-[#1A1B19] space-y-2.5">
            <span className="font-mono text-[10px] uppercase tracking-wider text-charcoal dark:text-white font-semibold block">
              Build a 2&ndash;5 Colour Designer Palette
            </span>
            <div className="flex flex-wrap gap-1.5">
              {paletteDraftIds.map((id) => {
                const sw = ILLUSTRATIVE_PALETTE.find((s) => s.id === id);
                if (!sw) return null;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() =>
                      setPaletteDraftIds((prev) => prev.filter((x) => x !== id))
                    }
                    title={`Remove ${sw.name}`}
                    className="inline-flex items-center gap-1.5 px-2 py-1 border border-black/20 dark:border-white/20 bg-white dark:bg-[#141414] text-[10px] cursor-pointer"
                  >
                    <span className="w-3 h-3 border border-black/20" style={{ backgroundColor: sw.hex }} />
                    <span className="truncate max-w-[90px]">{sw.name}</span>
                    <span aria-hidden="true">&times;</span>
                  </button>
                );
              })}
              {paletteDraftIds.length < 5 && (
                <button
                  type="button"
                  onClick={() => handleAddToPaletteDraft(selectedSwatch.id)}
                  className="inline-flex items-center gap-1 px-2 py-1 border border-dashed border-bronze text-[10px] font-mono uppercase text-bronze cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                  <span>Add {selectedSwatch.name}</span>
                </button>
              )}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={paletteDraftName}
                onChange={(e) => setPaletteDraftName(e.target.value)}
                placeholder="Palette name (e.g. Adelaide Villa)"
                className="flex-1 bg-white dark:bg-[#141414] border border-black/20 dark:border-white/20 px-2.5 py-1.5 text-xs"
              />
              <button
                type="button"
                disabled={paletteDraftIds.length < 2}
                onClick={() => {
                  onSavePalette(
                    paletteDraftName.trim() || `Custom Palette ${savedPalettes.length + 1}`,
                    paletteDraftIds
                  );
                  setPaletteDraftName('');
                }}
                className="px-3 py-1.5 bg-[#20211F] dark:bg-[#F5F3EF] text-[#F5F3EF] dark:text-[#0A0A0A] font-mono text-[10px] uppercase tracking-wider disabled:opacity-40 cursor-pointer"
              >
                Save
              </button>
            </div>
          </div>

          <div className="space-y-2 max-h-60 overflow-y-auto">
            {savedPalettes.length === 0 ? (
              <p className="text-xs text-warm-grey-dark dark:text-zinc-400">
                No saved palettes yet. Add 2&ndash;5 colours above or click &ldquo;+ Palette&rdquo; on any colour card.
              </p>
            ) : (
              savedPalettes.map((pal) => (
                <div
                  key={pal.id}
                  className="p-2.5 border border-black/15 dark:border-white/15 bg-[#FAF8F4] dark:bg-[#141414] space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-sans text-xs font-semibold text-[#20211F] dark:text-white truncate">
                      {pal.name}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onTogglePaletteFavourite(pal.id)}
                        aria-label={`Favourite palette ${pal.name}`}
                        className={pal.isFavourite ? 'text-[#CC0000] cursor-pointer' : 'text-zinc-400 cursor-pointer'}
                      >
                        <Heart size={13} fill={pal.isFavourite ? 'currentColor' : 'none'} />
                      </button>
                      <button
                        type="button"
                        onClick={() => onApplyPalette(pal.swatchIds)}
                        className="px-2 py-0.5 bg-[#CC0000] text-white font-mono text-[9px] uppercase cursor-pointer"
                      >
                        Apply
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeletePalette(pal.id)}
                        aria-label={`Delete palette ${pal.name}`}
                        className="text-zinc-400 hover:text-[#CC0000] cursor-pointer"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                  <div className="flex h-5 border border-black/10 dark:border-white/10 overflow-hidden">
                    {pal.swatchIds.map((sid) => {
                      const sw = ILLUSTRATIVE_PALETTE.find((x) => x.id === sid);
                      return sw ? (
                        <div
                          key={`${pal.id}-${sid}`}
                          title={`${sw.name} (${sw.hex})`}
                          className="flex-1 h-full"
                          style={{ backgroundColor: sw.hex }}
                        />
                      ) : null;
                    })}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Substrate & Lighting Notes */}
      <div className="space-y-2.5 pt-2 border-t border-warm-grey/30 dark:border-white/10 text-xs">
        <div className="p-2.5 bg-ivory dark:bg-[#1A1B19] border border-warm-grey/30 dark:border-white/10">
          <span className="font-mono text-[9px] uppercase tracking-wider text-bronze dark:text-[#C9B28F] block mb-0.5 font-semibold">
            Recommended Interior Application
          </span>
          <p className="text-charcoal/85 dark:text-[#F4F1EA]/85 leading-snug">
            {selectedSwatch.recommendedSubstrate}
          </p>
        </div>
        <div className="p-2.5 bg-ivory dark:bg-[#1A1B19] border border-warm-grey/30 dark:border-white/10">
          <span className="font-mono text-[9px] uppercase tracking-wider text-bronze dark:text-[#C9B28F] block mb-0.5 font-semibold">
            Daylight Behaviour
          </span>
          <p className="text-charcoal/85 dark:text-[#F4F1EA]/85 leading-snug">
            {selectedSwatch.lightingBehavior}
          </p>
        </div>
      </div>

      {/* Enquiry Integration */}
      <div className="space-y-2.5 pt-2 border-t border-warm-grey/30 dark:border-white/10">
        <Link
          href={quoteHref}
          className="w-full py-3 px-4 bg-bronze hover:bg-bronze-hover text-white font-mono text-xs uppercase tracking-[0.16em] flex items-center justify-center gap-2 transition-colors"
        >
          <FileText size={14} aria-hidden="true" />
          <span>Get a Quote for This Look</span>
        </Link>

        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full py-3 px-4 bg-[#1B7A43] hover:bg-[#156336] text-white font-mono text-xs uppercase tracking-[0.16em] flex items-center justify-center gap-2 transition-colors"
        >
          <MessageCircle size={14} aria-hidden="true" />
          <span>Discuss via WhatsApp</span>
        </a>
      </div>

      <p className="text-[11px] text-warm-grey-dark dark:text-[#B5B2AA] leading-relaxed italic pt-1">
        All STROVYN shades and lighting simulations are illustrative digital previews. Confirm final colour and sheen with physical samples under your property&apos;s lighting.
      </p>
    </div>
  );
};
