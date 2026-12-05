'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  Camera,
  Upload,
  Paintbrush,
  Eraser,
  Wand2,
  Undo2,
  Redo2,
  RotateCcw,
  Trash2,
  Download,
  Eye,
  AlertTriangle,
  ShieldCheck,
  Sun,
} from 'lucide-react';
import { WHATSAPP_DETAILS } from '@/lib/constants';
import {
  DecodedRoomImage,
  decodeImageSource,
  floodFillMask,
  paintBrushStroke,
  clearRegionFromMask,
  renderMultiRegionComposite,
  validateRoomImageFile,
} from '@/lib/visualiser/imageProcessing';
import {
  ILLUSTRATIVE_PALETTE,
  PAINT_FINISHES,
  LIGHTING_MODES,
  resolvePaletteSwatch,
  resolvePaintFinish,
  type IllustrativePaletteSwatch,
  type PaintFinishSpec,
  type LightingModeId,
} from './palette';
import {
  ColourStudioPanel,
  type SavedDesignerPalette,
} from './ColourStudioPanel';

type ToolMode = 'smart-fill' | 'brush' | 'eraser';
type WallRegionId = 1 | 2 | 3 | 4;

interface RegionAssignment {
  swatch: IllustrativePaletteSwatch;
  finish: PaintFinishSpec;
}

const WALL_REGION_IDS: WallRegionId[] = [1, 2, 3, 4];
const SAMPLE_IMAGE_URL = '/images/projects/adelaide-luxury-residence/living-dining-2.jpg';
const MAX_HISTORY = 12;
const RECENTS_STORAGE_KEY = 'strovyn_visualiser_recents_v1';
const FAVS_STORAGE_KEY = 'strovyn_visualiser_favs_v1';
const PALETTES_STORAGE_KEY = 'strovyn_visualiser_palettes_v1';

export const WallColourVisualiser: React.FC = () => {
  const searchParams = useSearchParams();
  const requestedColor = searchParams.get('color');
  const requestedFinish = searchParams.get('finish');
  const initialSwatch = resolvePaletteSwatch(requestedColor, requestedFinish);
  const initialFinish = resolvePaintFinish(requestedFinish);

  const [activeRegionId, setActiveRegionId] = useState<WallRegionId>(1);
  const [regionAssignments, setRegionAssignments] = useState<Record<WallRegionId, RegionAssignment>>({
    1: { swatch: initialSwatch, finish: initialFinish },
    2: { swatch: ILLUSTRATIVE_PALETTE[0], finish: PAINT_FINISHES[0] },
    3: { swatch: ILLUSTRATIVE_PALETTE[5], finish: PAINT_FINISHES[0] },
    4: { swatch: ILLUSTRATIVE_PALETTE[7], finish: PAINT_FINISHES[0] },
  });
  const selectedSwatch = regionAssignments[activeRegionId].swatch;
  const selectedFinish = regionAssignments[activeRegionId].finish;

  const [smartFillMode, setSmartFillMode] = useState<'add' | 'subtract'>('add');
  const [mobilePaletteOpen, setMobilePaletteOpen] = useState<boolean>(true);
  const [recentSwatches, setRecentSwatches] = useState<IllustrativePaletteSwatch[]>([initialSwatch]);
  const [favouriteIds, setFavouriteIds] = useState<string[]>([]);
  const [savedPalettes, setSavedPalettes] = useState<SavedDesignerPalette[]>([]);
  const [lightingMode, setLightingMode] = useState<LightingModeId>('original');
  const [compareLooksEnabled, setCompareLooksEnabled] = useState<boolean>(false);
  const [compareSwatch, setCompareSwatch] = useState<IllustrativePaletteSwatch>(
    ILLUSTRATIVE_PALETTE[8] ?? ILLUSTRATIVE_PALETTE[1]
  );
  const [compareFinish, setCompareFinish] = useState<PaintFinishSpec>(PAINT_FINISHES[1]);
  const [activeTool, setActiveTool] = useState<ToolMode>('smart-fill');
  const [brushRadius, setBrushRadius] = useState<number>(22);
  const [fillTolerance, setFillTolerance] = useState<number>(26);
  const [compareSplit, setCompareSplit] = useState<number>(50);
  const [holdingOriginal, setHoldingOriginal] = useState<boolean>(false);
  const [showMaskOverlay, setShowMaskOverlay] = useState<boolean>(false);

  const [hasCustomPhoto, setHasCustomPhoto] = useState<boolean>(false);
  const [hasMaskEdits, setHasMaskEdits] = useState<boolean>(false);
  const [isLoadingImage, setIsLoadingImage] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [dimensions, setDimensions] = useState<{ w: number; h: number }>({ w: 0, h: 0 });

  // Undo / Redo state flags for button disabled states
  const [historyMeta, setHistoryMeta] = useState<{ index: number; total: number }>({
    index: 0,
    total: 1,
  });

  // Unfinished session discard confirmation
  const [pendingAction, setPendingAction] = useState<
    | { type: 'upload'; file: File }
    | { type: 'reset-sample' }
    | null
  >(null);

  // Refs for mutable pixel buffers (avoids React state overhead on every stroke)
  const roomRef = useRef<DecodedRoomImage | null>(null);
  const maskRef = useRef<Uint8Array | null>(null);
  const historyRef = useRef<Uint8Array[]>([]);
  const historyIndexRef = useRef<number>(0);

  const originalCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const tintedCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const tintedPixelsRef = useRef<Uint8ClampedArray | null>(null);

  const isDrawingRef = useRef<boolean>(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);

  const uploadInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);

  // Warn before closing tab if user has custom photo + unsaved edits
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasCustomPhoto && hasMaskEdits) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [hasCustomPhoto, hasMaskEdits]);

  const checkMaskHasEdits = (mask: Uint8Array): boolean => {
    for (let i = 0; i < mask.length; i += 16) {
      if (mask[i] > 0) return true;
    }
    return false;
  };

  const redrawCanvases = useCallback(
    (
      assignmentsOverride?: Record<WallRegionId, RegionAssignment>,
      maskOverlay = false
    ) => {
      const room = roomRef.current;
      const mask = maskRef.current;
      const origCanvas = originalCanvasRef.current;
      const tintCanvas = tintedCanvasRef.current;
      if (!room || !mask || !origCanvas || !tintCanvas) return;

      const { width, height, originalPixels } = room;
      const lightingSpec = LIGHTING_MODES.find((l) => l.id === lightingMode) ?? LIGHTING_MODES[0];

      if (origCanvas.width !== width || origCanvas.height !== height) {
        origCanvas.width = width;
        origCanvas.height = height;
      }

      if (tintCanvas.width !== width || tintCanvas.height !== height) {
        tintCanvas.width = width;
        tintCanvas.height = height;
      }

      if (!tintedPixelsRef.current || tintedPixelsRef.current.length !== originalPixels.length) {
        tintedPixelsRef.current = new Uint8ClampedArray(originalPixels.length);
      }

      const activeMap = assignmentsOverride || regionAssignments;
      const renderMap: Record<number, { hex: string; specBoost: number; diffuseSoftness: number }> = {
        1: { hex: activeMap[1].swatch.hex, specBoost: activeMap[1].finish.specBoost, diffuseSoftness: activeMap[1].finish.diffuseSoftness },
        2: { hex: activeMap[2].swatch.hex, specBoost: activeMap[2].finish.specBoost, diffuseSoftness: activeMap[2].finish.diffuseSoftness },
        3: { hex: activeMap[3].swatch.hex, specBoost: activeMap[3].finish.specBoost, diffuseSoftness: activeMap[3].finish.diffuseSoftness },
        4: { hex: activeMap[4].swatch.hex, specBoost: activeMap[4].finish.specBoost, diffuseSoftness: activeMap[4].finish.diffuseSoftness },
      };

      const oCtx = origCanvas.getContext('2d');
      if (compareLooksEnabled && !holdingOriginal) {
        const leftPixels = new Uint8ClampedArray(originalPixels.length);
        renderMultiRegionComposite(
          originalPixels,
          mask,
          width,
          height,
          renderMap,
          leftPixels,
          maskOverlay,
          lightingSpec
        );
        if (oCtx) {
          oCtx.putImageData(new ImageData(leftPixels, width, height), 0, 0);
        }

        const rightMap = {
          ...renderMap,
          [activeRegionId]: {
            hex: compareSwatch.hex,
            specBoost: compareFinish.specBoost,
            diffuseSoftness: compareFinish.diffuseSoftness,
          },
        };
        renderMultiRegionComposite(
          originalPixels,
          mask,
          width,
          height,
          rightMap,
          tintedPixelsRef.current,
          maskOverlay,
          lightingSpec
        );
      } else {
        if (oCtx) {
          oCtx.putImageData(new ImageData(new Uint8ClampedArray(originalPixels), width, height), 0, 0);
        }
        renderMultiRegionComposite(
          originalPixels,
          mask,
          width,
          height,
          renderMap,
          tintedPixelsRef.current,
          maskOverlay,
          lightingSpec
        );
      }

      const tCtx = tintCanvas.getContext('2d');
      if (tCtx) {
        tCtx.putImageData(new ImageData(new Uint8ClampedArray(tintedPixelsRef.current), width, height), 0, 0);
      }
    },
    [regionAssignments, lightingMode, compareLooksEnabled, compareSwatch, compareFinish, holdingOriginal, activeRegionId]
  );

  // Re-render smoothly via requestAnimationFrame when finishes, lighting, or compare mode changes
  useEffect(() => {
    const rafId = requestAnimationFrame(() => {
      redrawCanvases(regionAssignments, showMaskOverlay);
    });
    return () => cancelAnimationFrame(rafId);
  }, [redrawCanvases, regionAssignments, showMaskOverlay]);

  // Load persisted recent colours, favourites & designer palettes safely on client
  useEffect(() => {
    try {
      const rawFavs = window.localStorage.getItem(FAVS_STORAGE_KEY);
      if (rawFavs) {
        const parsed = JSON.parse(rawFavs);
        if (Array.isArray(parsed)) {
          setFavouriteIds(parsed.filter((id): id is string => typeof id === 'string'));
        }
      }
      const rawRecents = window.localStorage.getItem(RECENTS_STORAGE_KEY);
      if (rawRecents) {
        const parsed = JSON.parse(rawRecents);
        if (Array.isArray(parsed)) {
          const restored = parsed
            .map((id) => ILLUSTRATIVE_PALETTE.find((s) => s.id === id))
            .filter((s): s is IllustrativePaletteSwatch => Boolean(s));
          if (restored.length > 0) {
            setRecentSwatches([
              initialSwatch,
              ...restored.filter((s) => s.id !== initialSwatch.id),
            ].slice(0, 8));
          }
        }
      }
      const rawPalettes = window.localStorage.getItem(PALETTES_STORAGE_KEY);
      if (rawPalettes) {
        const parsed = JSON.parse(rawPalettes);
        if (Array.isArray(parsed)) {
          setSavedPalettes(parsed);
        }
      }
    } catch {
      // Safe fallback when storage is unavailable
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selectSwatch = useCallback(
    (swatch: IllustrativePaletteSwatch) => {
      setRegionAssignments((prev) => ({
        ...prev,
        [activeRegionId]: { ...prev[activeRegionId], swatch },
      }));
      setRecentSwatches((prev) => {
        const next = [swatch, ...prev.filter((s) => s.id !== swatch.id)].slice(0, 8);
        try {
          window.localStorage.setItem(
            RECENTS_STORAGE_KEY,
            JSON.stringify(next.map((s) => s.id))
          );
        } catch {
          // Ignore storage quota / privacy mode errors
        }
        return next;
      });
    },
    [activeRegionId]
  );

  const selectFinishForActiveRegion = useCallback(
    (finish: PaintFinishSpec) => {
      setRegionAssignments((prev) => ({
        ...prev,
        [activeRegionId]: { ...prev[activeRegionId], finish },
      }));
    },
    [activeRegionId]
  );

  const toggleFavourite = useCallback((id: string) => {
    setFavouriteIds((prev) => {
      const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      try {
        window.localStorage.setItem(FAVS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  const pushHistorySnapshot = useCallback((mask: Uint8Array) => {
    const truncated = historyRef.current.slice(0, historyIndexRef.current + 1);
    truncated.push(new Uint8Array(mask));
    if (truncated.length > MAX_HISTORY) {
      truncated.shift();
    }
    historyRef.current = truncated;
    historyIndexRef.current = truncated.length - 1;
    setHistoryMeta({ index: historyIndexRef.current, total: truncated.length });
    setHasMaskEdits(checkMaskHasEdits(mask));
  }, []);

  const loadRoomSource = useCallback(
    async (source: File | string, isCustom: boolean) => {
      setIsLoadingImage(true);
      setErrorMsg('');
      try {
        const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
        const maxEdge = isMobile ? 1200 : 1600;
        const decoded = await decodeImageSource(source, maxEdge);

        const blankMask = new Uint8Array(decoded.width * decoded.height);

        // Pre-seed a clean initial wall tap on the default sample so visitors immediately see the effect
        if (!isCustom) {
          floodFillMask(
            decoded.originalPixels,
            decoded.sobelEdges,
            blankMask,
            decoded.width,
            decoded.height,
            Math.round(decoded.width * 0.22),
            Math.round(decoded.height * 0.26),
            24
          );
        }

        roomRef.current = decoded;
        maskRef.current = blankMask;
        historyRef.current = [new Uint8Array(blankMask)];
        historyIndexRef.current = 0;

        setDimensions({ w: decoded.width, h: decoded.height });
        setHasCustomPhoto(isCustom);
        setHasMaskEdits(isCustom ? false : checkMaskHasEdits(blankMask));
        setHistoryMeta({ index: 0, total: 1 });

        // Force original canvas redraw on next frame
        if (originalCanvasRef.current) {
          originalCanvasRef.current.width = 0;
        }
        redrawCanvases(regionAssignments, showMaskOverlay);
      } catch (err: unknown) {
        setErrorMsg(
          err instanceof Error ? err.message : 'Unable to decode this photograph. Please try a JPEG, PNG, or WebP image.'
        );
      } finally {
        setIsLoadingImage(false);
      }
    },
    [redrawCanvases, regionAssignments, showMaskOverlay]
  );

  // Initial mount: load sample room
  useEffect(() => {
    loadRoomSource(SAMPLE_IMAGE_URL, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Re-render tinted layer whenever region colours, finishes, or mask overlay changes
  useEffect(() => {
    if (roomRef.current && maskRef.current) {
      redrawCanvases(regionAssignments, showMaskOverlay);
    }
  }, [regionAssignments, showMaskOverlay, redrawCanvases]);

  const handleFileChosen = (file: File | undefined) => {
    if (!file) return;
    const check = validateRoomImageFile(file);
    if (!check.valid) {
      setErrorMsg(check.error || 'Invalid image file.');
      return;
    }

    if (hasCustomPhoto && hasMaskEdits) {
      setPendingAction({ type: 'upload', file });
      return;
    }
    loadRoomSource(file, true);
  };

  const handleResetToSample = () => {
    if (hasCustomPhoto && hasMaskEdits) {
      setPendingAction({ type: 'reset-sample' });
      return;
    }
    loadRoomSource(SAMPLE_IMAGE_URL, false);
  };

  const confirmPendingAction = () => {
    if (!pendingAction) return;
    const action = pendingAction;
    setPendingAction(null);
    if (action.type === 'upload') {
      loadRoomSource(action.file, true);
    } else if (action.type === 'reset-sample') {
      loadRoomSource(SAMPLE_IMAGE_URL, false);
    }
  };

  const handleClearSelection = () => {
    const room = roomRef.current;
    if (!room) return;
    const empty = new Uint8Array(room.width * room.height);
    maskRef.current = empty;
    pushHistorySnapshot(empty);
    redrawCanvases(regionAssignments, showMaskOverlay);
  };

  const handleClearActiveRegion = () => {
    const mask = maskRef.current;
    if (!mask) return;
    const changed = clearRegionFromMask(mask, activeRegionId);
    if (changed) {
      pushHistorySnapshot(mask);
      redrawCanvases(regionAssignments, showMaskOverlay);
    }
  };

  const handleUndo = () => {
    if (historyIndexRef.current <= 0) return;
    historyIndexRef.current -= 1;
    const snapshot = new Uint8Array(historyRef.current[historyIndexRef.current]);
    maskRef.current = snapshot;
    setHistoryMeta({ index: historyIndexRef.current, total: historyRef.current.length });
    setHasMaskEdits(checkMaskHasEdits(snapshot));
    redrawCanvases(regionAssignments, showMaskOverlay);
  };

  const handleRedo = () => {
    if (historyIndexRef.current >= historyRef.current.length - 1) return;
    historyIndexRef.current += 1;
    const snapshot = new Uint8Array(historyRef.current[historyIndexRef.current]);
    maskRef.current = snapshot;
    setHistoryMeta({ index: historyIndexRef.current, total: historyRef.current.length });
    setHasMaskEdits(checkMaskHasEdits(snapshot));
    redrawCanvases(regionAssignments, showMaskOverlay);
  };

  const getCanvasCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = tintedCanvasRef.current;
    const room = roomRef.current;
    if (!canvas || !room) return null;
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * room.width;
    const y = ((e.clientY - rect.top) / rect.height) * room.height;
    return { x, y };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (isLoadingImage || holdingOriginal) return;
    const room = roomRef.current;
    const mask = maskRef.current;
    const coords = getCanvasCoords(e);
    if (!room || !mask || !coords) return;

    if (activeTool === 'smart-fill') {
      const targetRegion = smartFillMode === 'subtract' ? 0 : activeRegionId;
      const changed = floodFillMask(
        room.originalPixels,
        room.sobelEdges,
        mask,
        room.width,
        room.height,
        coords.x,
        coords.y,
        fillTolerance,
        targetRegion
      );
      if (changed) {
        pushHistorySnapshot(mask);
        redrawCanvases(regionAssignments, showMaskOverlay);
      }
      return;
    }

    e.currentTarget.setPointerCapture(e.pointerId);
    isDrawingRef.current = true;
    lastPointRef.current = coords;

    const val = activeTool === 'brush' ? activeRegionId : 0;
    paintBrushStroke(
      mask,
      room.width,
      room.height,
      coords.x,
      coords.y,
      coords.x,
      coords.y,
      brushRadius,
      val
    );
    redrawCanvases(regionAssignments, showMaskOverlay);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || activeTool === 'smart-fill') return;
    const room = roomRef.current;
    const mask = maskRef.current;
    const coords = getCanvasCoords(e);
    const prev = lastPointRef.current;
    if (!room || !mask || !coords || !prev) return;

    const val = activeTool === 'brush' ? activeRegionId : 0;
    paintBrushStroke(
      mask,
      room.width,
      room.height,
      prev.x,
      prev.y,
      coords.x,
      coords.y,
      brushRadius,
      val
    );
    lastPointRef.current = coords;
    redrawCanvases(regionAssignments, showMaskOverlay);
  };

  const handlePointerUp = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    lastPointRef.current = null;
    if (maskRef.current) {
      pushHistorySnapshot(maskRef.current);
    }
  };

  const handleDownloadPreview = () => {
    const canvas = tintedCanvasRef.current;
    if (!canvas) return;
    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `strovyn-preview-${selectedSwatch.id}.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }, 'image/png');
  };

  const persistPalettes = useCallback((next: SavedDesignerPalette[]) => {
    setSavedPalettes(next);
    try {
      window.localStorage.setItem(PALETTES_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  }, []);

  const handleSavePalette = useCallback(
    (name: string, swatchIds: string[]) => {
      const next: SavedDesignerPalette[] = [
        { id: `pal-${Date.now()}`, name, swatchIds: swatchIds.slice(0, 5), isFavourite: false },
        ...savedPalettes,
      ];
      persistPalettes(next);
    },
    [savedPalettes, persistPalettes]
  );

  const handleApplyPalette = useCallback((swatchIds: string[]) => {
    setRegionAssignments((prev) => {
      const next = { ...prev };
      WALL_REGION_IDS.forEach((rid, idx) => {
        const sw = ILLUSTRATIVE_PALETTE.find((s) => s.id === swatchIds[idx % swatchIds.length]);
        if (sw) next[rid] = { ...next[rid], swatch: sw };
      });
      return next;
    });
  }, []);

  const handleTogglePaletteFavourite = useCallback(
    (paletteId: string) => {
      persistPalettes(
        savedPalettes.map((p) => (p.id === paletteId ? { ...p, isFavourite: !p.isFavourite } : p))
      );
    },
    [savedPalettes, persistPalettes]
  );

  const handleDeletePalette = useCallback(
    (paletteId: string) => {
      persistPalettes(savedPalettes.filter((p) => p.id !== paletteId));
    },
    [savedPalettes, persistPalettes]
  );

  const whatsappText = encodeURIComponent(
    `Hello Strovyn Painting Co. I previewed "${selectedSwatch.name}" (${selectedSwatch.hex}, ${selectedFinish.label} — Illustrative Colour Studio) in the Wall Colour Visualiser and would like to discuss my Adelaide project.`
  );
  const whatsappUrl = `${WHATSAPP_DETAILS.chatUrl}?text=${whatsappText}`;
  const regionSummary = WALL_REGION_IDS.map(
    (rid) => `Wall ${rid}: ${regionAssignments[rid].swatch.name} (${regionAssignments[rid].swatch.hex}, ${regionAssignments[rid].finish.label})`
  ).join(' | ');
  const quoteHref = `/contact?finish=${encodeURIComponent(`${selectedSwatch.name} · ${selectedFinish.label}`)}&hex=${encodeURIComponent(selectedSwatch.hex)}&scope=${encodeURIComponent(`Colour Studio 3.0 selection — ${regionSummary}`)}`;

  const effectiveSplit = holdingOriginal ? 100 : compareSplit;

  return (
    <section
      aria-label="Strovyn Wall Colour Visualiser"
      className="py-16 md:py-24 px-4 sm:px-8 lg:px-12 max-w-7xl mx-auto"
    >
      {/* Header & Privacy Assurance */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between border-b border-warm-grey/40 dark:border-white/15 pb-6 mb-8 gap-6">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-[0.26em] text-[#A70401] dark:text-[#F43125] block mb-2">
            Interactive Wall Colour Visualiser
          </span>
          <h1 className="type-page-title text-3xl sm:text-4xl lg:text-5xl text-charcoal dark:text-white">
            Preview Finishes On Your Own Walls
          </h1>
          <p className="font-sans text-sm sm:text-base text-charcoal/80 dark:text-[#F4F1EA]/80 max-w-2xl mt-3 leading-relaxed">
            Upload a room photograph or capture one directly from your mobile camera. Tap any wall to select it, refine edges with the brush or eraser, and compare finishes before requesting an on-site Adelaide assessment.
          </p>
        </div>

        <div className="flex items-start gap-2.5 bg-white dark:bg-[#242523] border border-warm-grey/50 dark:border-white/15 px-4 py-3 text-xs text-charcoal dark:text-[#F4F1EA] max-w-sm shrink-0">
          <ShieldCheck className="w-4 h-4 text-bronze dark:text-[#C9B28F] shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            <strong className="font-medium">Private &amp; Local:</strong> Photos are processed entirely inside your browser and are never uploaded automatically.
          </span>
        </div>
      </div>

      {/* Unfinished Session Discard Confirmation */}
      {pendingAction && (
        <div
          role="alertdialog"
          aria-label="Discard current visualiser edits"
          className="scroll-mt-24 mb-6 p-4 bg-amber-50 dark:bg-amber-950/40 border border-amber-700/40 dark:border-amber-500/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-charcoal dark:text-[#F4F1EA]"
        >
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-800 dark:text-amber-300 shrink-0" aria-hidden="true" />
            <span>
              You have wall selections on your current photograph. Replacing it will discard your current mask edits.
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setPendingAction(null)}
              className="px-3 py-1.5 border border-warm-grey/60 bg-white dark:bg-[#242523] text-charcoal dark:text-white font-mono uppercase tracking-wider cursor-pointer"
            >
              Keep Editing
            </button>
            <button
              type="button"
              onClick={confirmPendingAction}
              className="px-3 py-1.5 bg-brand-red text-white font-mono uppercase tracking-wider cursor-pointer"
            >
              Discard &amp; Continue
            </button>
          </div>
        </div>
      )}

      {errorMsg && (
        <div
          role="alert"
          className="mb-6 p-4 bg-rose-50 dark:bg-rose-950/30 border border-rose-700/40 text-xs text-rose-900 dark:text-rose-200"
        >
          {errorMsg}
        </div>
      )}

      {/* Main Workspace Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left 8 Cols: Canvas Editing Workspace */}
        <div className="lg:col-span-8 space-y-4">
          {/* Top Action Toolbar: Camera / Upload / History / Reset */}
          <div className="bg-white dark:bg-[#242523] border border-warm-grey/40 dark:border-white/15 p-3 sm:p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <input
                ref={uploadInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                aria-label="Upload room photograph"
                onChange={(e) => {
                  handleFileChosen(e.target.files?.[0]);
                  e.target.value = '';
                }}
              />
              <input
                ref={cameraInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                capture="environment"
                className="sr-only"
                aria-label="Take room photograph with camera"
                onChange={(e) => {
                  handleFileChosen(e.target.files?.[0]);
                  e.target.value = '';
                }}
              />

              <button
                type="button"
                onClick={() => uploadInputRef.current?.click()}
                className="inline-flex items-center gap-2 px-3.5 py-2 bg-[#CC0000] hover:bg-[#20211F] dark:hover:bg-white text-white dark:hover:text-[#0A0A0A] border border-[#CC0000] text-xs font-mono uppercase tracking-wider cursor-pointer transition-colors"
              >
                <Upload size={14} aria-hidden="true" />
                <span>Upload Photo</span>
              </button>

              <button
                type="button"
                onClick={() => cameraInputRef.current?.click()}
                className="inline-flex items-center gap-2 px-3.5 py-2 bg-ivory dark:bg-[#1A1B19] text-charcoal dark:text-[#F4F1EA] border border-warm-grey/60 dark:border-white/20 hover:border-bronze text-xs font-mono uppercase tracking-wider cursor-pointer transition-colors"
              >
                <Camera size={14} aria-hidden="true" />
                <span>Use Camera</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={handleUndo}
                disabled={historyMeta.index <= 0}
                aria-label="Undo last selection"
                className="p-2 border border-warm-grey/40 dark:border-white/15 text-charcoal dark:text-[#F4F1EA] disabled:opacity-35 hover:border-bronze cursor-pointer disabled:cursor-not-allowed"
              >
                <Undo2 size={15} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handleRedo}
                disabled={historyMeta.index >= historyMeta.total - 1}
                aria-label="Redo selection"
                className="p-2 border border-warm-grey/40 dark:border-white/15 text-charcoal dark:text-[#F4F1EA] disabled:opacity-35 hover:border-bronze cursor-pointer disabled:cursor-not-allowed"
              >
                <Redo2 size={15} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handleClearSelection}
                disabled={!hasMaskEdits}
                className="inline-flex items-center gap-1.5 px-2.5 py-2 border border-warm-grey/40 dark:border-white/15 text-charcoal dark:text-[#F4F1EA] disabled:opacity-35 hover:border-bronze text-[11px] font-mono uppercase cursor-pointer disabled:cursor-not-allowed"
              >
                <Trash2 size={13} aria-hidden="true" />
                <span>Clear</span>
              </button>
              {hasCustomPhoto && (
                <button
                  type="button"
                  onClick={handleResetToSample}
                  className="inline-flex items-center gap-1.5 px-2.5 py-2 border border-warm-grey/40 dark:border-white/15 text-charcoal dark:text-[#F4F1EA] hover:border-bronze text-[11px] font-mono uppercase cursor-pointer"
                >
                  <RotateCcw size={13} aria-hidden="true" />
                  <span>Sample</span>
                </button>
              )}
            </div>
          </div>

          {/* Selection Tools Bar */}
          <div className="bg-ivory-light dark:bg-[#1E1F1D] border border-warm-grey/40 dark:border-white/15 p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2" role="radiogroup" aria-label="Wall selection tool">
              {[
                { id: 'smart-fill' as ToolMode, label: 'Tap Wall (Smart Fill)', icon: Wand2 },
                { id: 'brush' as ToolMode, label: 'Brush', icon: Paintbrush },
                { id: 'eraser' as ToolMode, label: 'Eraser', icon: Eraser },
              ].map((tool) => {
                const Icon = tool.icon;
                const active = activeTool === tool.id;
                return (
                  <button
                    key={tool.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setActiveTool(tool.id)}
                    className={`inline-flex items-center gap-2 px-3 py-2 text-xs font-mono uppercase tracking-wider border transition-colors cursor-pointer ${
                      active
                        ? 'bg-bronze text-white border-bronze'
                        : 'bg-white dark:bg-[#242523] text-charcoal dark:text-[#F4F1EA] border-warm-grey/50 dark:border-white/15 hover:border-bronze'
                    }`}
                  >
                    <Icon size={14} aria-hidden="true" />
                    <span>{tool.label}</span>
                  </button>
                );
              })}
            </div>

            {activeTool === 'smart-fill' ? (
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center border border-black/15 dark:border-white/15" role="group" aria-label="Smart fill mode">
                  <button
                    type="button"
                    aria-pressed={smartFillMode === 'add'}
                    onClick={() => setSmartFillMode('add')}
                    className={`px-2.5 py-1.5 text-[10px] font-mono uppercase tracking-wider cursor-pointer ${
                      smartFillMode === 'add' ? 'bg-[#CC0000] text-white' : 'bg-white dark:bg-[#242523] text-[#20211F] dark:text-zinc-300'
                    }`}
                  >
                    + Add
                  </button>
                  <button
                    type="button"
                    aria-pressed={smartFillMode === 'subtract'}
                    onClick={() => setSmartFillMode('subtract')}
                    className={`px-2.5 py-1.5 text-[10px] font-mono uppercase tracking-wider cursor-pointer ${
                      smartFillMode === 'subtract' ? 'bg-[#CC0000] text-white' : 'bg-white dark:bg-[#242523] text-[#20211F] dark:text-zinc-300'
                    }`}
                  >
                    &minus; Subtract
                  </button>
                </div>
                <label className="flex items-center gap-2.5 text-xs font-mono text-charcoal dark:text-[#F4F1EA]">
                  <span className="uppercase tracking-wider text-warm-grey-dark dark:text-[#B5B2AA]">
                    Sensitivity: {fillTolerance}
                  </span>
                  <input
                    type="range"
                    min={10}
                    max={55}
                    value={fillTolerance}
                    onChange={(e) => setFillTolerance(Number(e.target.value))}
                    className="w-24 sm:w-28 accent-bronze cursor-pointer"
                  />
                </label>
              </div>
            ) : (
              <label className="flex items-center gap-3 text-xs font-mono text-charcoal dark:text-[#F4F1EA]">
                <span className="uppercase tracking-wider text-warm-grey-dark dark:text-[#B5B2AA]">
                  Size: {brushRadius}px
                </span>
                <input
                  type="range"
                  min={8}
                  max={48}
                  value={brushRadius}
                  onChange={(e) => setBrushRadius(Number(e.target.value))}
                  className="w-28 accent-bronze cursor-pointer"
                />
              </label>
            )}
          </div>

          {/* Multi-Wall Region Selector */}
          <div className="bg-[#FAF8F4] dark:bg-[#181917] border border-black/15 dark:border-white/15 p-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Wall regions">
              {WALL_REGION_IDS.map((rid) => {
                const active = activeRegionId === rid;
                const assigned = regionAssignments[rid];
                return (
                  <button
                    key={rid}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveRegionId(rid)}
                    className={`inline-flex items-center gap-2 px-3 py-1.5 border text-[11px] font-mono uppercase tracking-wider cursor-pointer transition-colors ${
                      active
                        ? 'bg-[#CC0000] text-white border-[#CC0000]'
                        : 'bg-white dark:bg-[#242523] text-[#20211F] dark:text-zinc-200 border-black/15 dark:border-white/15 hover:border-black/40 dark:hover:border-white/40'
                    }`}
                  >
                    <span
                      className="w-3 h-3 border border-black/25 dark:border-white/40 shrink-0"
                      style={{ backgroundColor: assigned.swatch.hex }}
                      aria-hidden="true"
                    />
                    <span>Wall {rid}</span>
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={handleClearActiveRegion}
              disabled={!hasMaskEdits}
              className="px-2.5 py-1.5 border border-black/15 dark:border-white/15 text-[10px] font-mono uppercase tracking-wider text-[#67645F] dark:text-zinc-300 hover:border-[#CC0000] hover:text-[#20211F] dark:hover:text-white disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
            >
              Clear Wall {activeRegionId}
            </button>
          </div>

          {/* Concise Homeowner Guidance */}
          <p className="text-[11px] font-sans text-warm-grey-dark dark:text-[#B5B2AA]">
            Tip: Tap any wall to fill it. Use <strong className="font-medium text-charcoal dark:text-[#F4F1EA]">Brush</strong> or <strong className="font-medium text-charcoal dark:text-[#F4F1EA]">Eraser</strong> to refine around white trim, curtains, or furniture.
          </p>

          {/* Interactive Dual-Layer Comparison Canvas */}
          <div className="relative bg-charcoal border border-warm-grey/50 dark:border-white/15 overflow-hidden select-none">
            {isLoadingImage && (
              <div className="absolute inset-0 z-20 flex items-center justify-center bg-charcoal/80 text-white font-mono text-xs uppercase tracking-widest">
                Preparing room canvas...
              </div>
            )}

            <div className="w-full bg-[#141513] flex items-center justify-center overflow-hidden">
              <div
                className="relative max-w-full overflow-hidden"
                style={{
                  aspectRatio: dimensions.w && dimensions.h ? `${dimensions.w} / ${dimensions.h}` : '16 / 10',
                  width: '100%',
                  maxHeight: '560px',
                }}
              >
                {/* Layer 1 (Full interactive surface): Tinted Wall Preview */}
                <canvas
                  ref={tintedCanvasRef}
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerCancel={handlePointerUp}
                  style={{ touchAction: 'none' }}
                  className={`w-full h-full block ${
                    activeTool === 'smart-fill' ? 'cursor-crosshair' : 'cursor-cell'
                  }`}
                  aria-label="Interactive wall selection canvas. Tap or brush walls to apply selected paint finish."
                />

                {/* Layer 2 (Left of Split, non-interactive overlay): Original Unmodified Photograph */}
                <canvas
                  ref={originalCanvasRef}
                  className="absolute inset-0 w-full h-full block pointer-events-none"
                  style={{ clipPath: `inset(0 ${100 - effectiveSplit}% 0 0)` }}
                  aria-hidden="true"
                />

                {/* Split Line Indicator */}
                {!holdingOriginal && (
                  <div
                    aria-hidden="true"
                    className="absolute top-0 bottom-0 w-0.5 bg-white shadow-[0_0_8px_rgba(0,0,0,0.7)] pointer-events-none z-10"
                    style={{ left: `${effectiveSplit}%` }}
                  >
                    <span className="absolute top-3 right-2 bg-[#141414]/90 text-white font-mono text-[10px] uppercase tracking-widest px-2 py-0.5 whitespace-nowrap">
                      {compareLooksEnabled ? `Look A (${selectedSwatch.name})` : 'Before (Original)'}
                    </span>
                    <span className="absolute top-3 left-2 bg-bronze/95 text-white font-mono text-[10px] uppercase tracking-widest px-2 py-0.5 whitespace-nowrap">
                      {compareLooksEnabled ? `Look B (${compareSwatch.name})` : `After (${selectedSwatch.name})`}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Bottom Comparison Controls */}
            <div className="bg-white dark:bg-[#242523] border-t border-warm-grey/40 dark:border-white/15 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <label className="flex items-center gap-3 flex-1 text-xs font-mono text-charcoal dark:text-[#F4F1EA]">
                <span className="uppercase tracking-wider shrink-0">Before / After</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={compareSplit}
                  onChange={(e) => setCompareSplit(Number(e.target.value))}
                  aria-label="Before and after comparison split"
                  className="w-full accent-bronze cursor-pointer"
                />
              </label>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setCompareSplit(50);
                    loadRoomSource(SAMPLE_IMAGE_URL, false);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-warm-grey/60 dark:border-white/20 bg-white dark:bg-[#242523] text-charcoal dark:text-[#F4F1EA] hover:border-bronze text-[11px] font-mono uppercase tracking-wider cursor-pointer"
                >
                  <RotateCcw size={13} aria-hidden="true" />
                  <span>Reset</span>
                </button>

                <button
                  type="button"
                  aria-pressed={showMaskOverlay}
                  onClick={() => setShowMaskOverlay((v) => !v)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 border text-[11px] font-mono uppercase tracking-wider cursor-pointer transition-colors ${
                    showMaskOverlay
                      ? 'bg-[#CC0000] text-white border-[#CC0000]'
                      : 'border-warm-grey/60 dark:border-white/20 bg-ivory dark:bg-[#1A1B19] text-charcoal dark:text-[#F4F1EA]'
                  }`}
                >
                  <span>{showMaskOverlay ? 'Hide Mask' : 'Show Mask'}</span>
                </button>

                <button
                  type="button"
                  onPointerDown={() => setHoldingOriginal(true)}
                  onPointerUp={() => setHoldingOriginal(false)}
                  onPointerLeave={() => setHoldingOriginal(false)}
                  onKeyDown={(e) => {
                    if (e.key === ' ' || e.key === 'Enter') setHoldingOriginal(true);
                  }}
                  onKeyUp={() => setHoldingOriginal(false)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-warm-grey/60 dark:border-white/20 bg-ivory dark:bg-[#1A1B19] text-charcoal dark:text-[#F4F1EA] text-[11px] font-mono uppercase tracking-wider cursor-pointer"
                >
                  <Eye size={13} aria-hidden="true" />
                  <span>Hold for Original</span>
                </button>

                <button
                  type="button"
                  onClick={handleDownloadPreview}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-warm-grey/60 dark:border-white/20 bg-white dark:bg-[#242523] text-charcoal dark:text-[#F4F1EA] hover:border-bronze text-[11px] font-mono uppercase tracking-wider cursor-pointer"
                >
                  <Download size={13} aria-hidden="true" />
                  <span>Save PNG</span>
                </button>
              </div>
            </div>

            {/* Illustrative Lighting Preview Bar */}
            <div className="bg-[#FAF8F4] dark:bg-[#181917] border-t border-warm-grey/40 dark:border-white/15 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-warm-grey-dark dark:text-[#B5B2AA]">
                <Sun className="w-3.5 h-3.5 text-bronze dark:text-[#C9B28F]" aria-hidden="true" />
                <span>Lighting Simulation:</span>
              </div>
              <div className="flex flex-wrap items-center gap-1" role="radiogroup" aria-label="Lighting preview simulation">
                {LIGHTING_MODES.map((lm) => {
                  const active = lightingMode === lm.id;
                  return (
                    <button
                      key={lm.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      title={lm.description}
                      data-testid={`lighting-${lm.id}`}
                      onClick={() => setLightingMode(lm.id)}
                      className={`px-2 py-1 border text-[10px] font-mono uppercase tracking-wider cursor-pointer transition-colors ${
                        active
                          ? 'bg-[#20211F] dark:bg-[#F5F3EF] text-[#F5F3EF] dark:text-[#0A0A0A] border-[#20211F]'
                          : 'bg-white dark:bg-[#242523] text-[#20211F] dark:text-zinc-300 border-black/15 dark:border-white/15'
                      }`}
                    >
                      {lm.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Right 4 Cols: Colour Studio 3.0 Panel */}
        <div className="lg:col-span-4 space-y-5 bg-white dark:bg-[#242523] border border-warm-grey/40 dark:border-white/15 p-5 sm:p-6">
          <div className="flex items-center justify-between lg:hidden pb-2 border-b border-black/10 dark:border-white/10">
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#67645F] dark:text-zinc-300">
              Wall {activeRegionId} &middot; {selectedSwatch.name}
            </span>
            <button
              type="button"
              onClick={() => setMobilePaletteOpen((v) => !v)}
              className="px-3 py-1.5 border border-black/20 dark:border-white/20 font-mono text-[10px] uppercase tracking-wider text-[#20211F] dark:text-white cursor-pointer"
            >
              {mobilePaletteOpen ? 'Collapse Studio' : 'Open Colour Studio'}
            </button>
          </div>

          <div className={mobilePaletteOpen ? 'block' : 'hidden lg:block'}>
            <ColourStudioPanel
              activeRegionId={activeRegionId}
              selectedSwatch={selectedSwatch}
              selectedFinish={selectedFinish}
              recentSwatches={recentSwatches}
              favouriteIds={favouriteIds}
              savedPalettes={savedPalettes}
              compareLooksEnabled={compareLooksEnabled}
              compareSwatch={compareSwatch}
              compareFinish={compareFinish}
              onToggleCompareLooks={() => setCompareLooksEnabled((v) => !v)}
              onSelectCompareSwatch={setCompareSwatch}
              onSelectCompareFinish={setCompareFinish}
              onSelectSwatch={selectSwatch}
              onSelectFinish={selectFinishForActiveRegion}
              onToggleFavourite={toggleFavourite}
              onSavePalette={handleSavePalette}
              onApplyPalette={handleApplyPalette}
              onTogglePaletteFavourite={handleTogglePaletteFavourite}
              onDeletePalette={handleDeletePalette}
              quoteHref={quoteHref}
              whatsappUrl={whatsappUrl}
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default WallColourVisualiser;
