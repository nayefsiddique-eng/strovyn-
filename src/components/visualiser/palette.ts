import {
  ILLUSTRATIVE_PALETTE,
  PALETTE_FAMILIES,
  MATTE_COLLECTIONS,
  CURATED_COLLECTIONS,
  hexToRgbTuple,
  type PaletteFamily,
  type MatteCollectionName,
  type CuratedCollectionName,
  type PaintFinishId,
  type UndertoneType,
  type IllustrativePaletteSwatch,
} from './paletteLibrary';

export {
  ILLUSTRATIVE_PALETTE,
  PALETTE_FAMILIES,
  MATTE_COLLECTIONS,
  CURATED_COLLECTIONS,
  type PaletteFamily,
  type MatteCollectionName,
  type CuratedCollectionName,
  type PaintFinishId,
  type UndertoneType,
  type IllustrativePaletteSwatch,
};

export interface PaintFinishSpec {
  id: PaintFinishId;
  label: string;
  sheenRange: string;
  specBoost: number;
  diffuseSoftness: number;
  isVisualisationPreset?: boolean;
  summary: string;
}

export const PAINT_FINISHES: PaintFinishSpec[] = [
  {
    id: 'ultra-matte',
    label: 'Ultra Matte',
    sheenRange: 'Visualisation Preset · Very Low Sheen',
    specBoost: 0.0,
    diffuseSoftness: 0.14,
    isVisualisationPreset: true,
    summary:
      'Very low-sheen diffused light response suited for exploring quiet, contemporary interior aesthetics.',
  },
  {
    id: 'matte',
    label: 'Matte',
    sheenRange: '2–5% illustrative sheen',
    specBoost: 0.012,
    diffuseSoftness: 0.08,
    summary:
      'Rich pigment appearance with minimal reflection and restrained architectural depth.',
  },
  {
    id: 'velvet-matte',
    label: 'Velvet Matte',
    sheenRange: 'Visualisation Preset · Soft Velvet',
    specBoost: 0.026,
    diffuseSoftness: 0.04,
    isVisualisationPreset: true,
    summary:
      'Soft, luxurious visual impression with gentle surface depth, slightly more luminous than Ultra Matte.',
  },
  {
    id: 'eggshell',
    label: 'Eggshell',
    sheenRange: '7–12% illustrative sheen',
    specBoost: 0.045,
    diffuseSoftness: 0.0,
    summary:
      'Subtle low sheen balancing cleanability with understated warmth in living areas.',
  },
  {
    id: 'satin',
    label: 'Satin',
    sheenRange: '15–25% illustrative sheen',
    specBoost: 0.082,
    diffuseSoftness: 0.0,
    summary:
      'Soft reflective appearance suited to hallways, kitchens, and high-traffic family spaces.',
  },
  {
    id: 'semi-gloss',
    label: 'Semi-Gloss',
    sheenRange: '35–50% illustrative sheen',
    specBoost: 0.135,
    diffuseSoftness: 0.0,
    summary:
      'More pronounced reflection ideal for doors, architraves, skirtings, and wet zones.',
  },
  {
    id: 'gloss',
    label: 'Gloss',
    sheenRange: '65–80% illustrative sheen',
    specBoost: 0.185,
    diffuseSoftness: 0.0,
    summary:
      'High-sheen illustrative effect for bespoke joinery, feature doors, and heritage trim.',
  },
];

export type LightingModeId =
  | 'original'
  | 'morning-daylight'
  | 'bright-afternoon'
  | 'warm-evening'
  | 'soft-artificial';

export interface LightingModeSpec {
  id: LightingModeId;
  label: string;
  description: string;
  tempShift: number; // + warm, - cool
  exposureScale: number;
}

export const LIGHTING_MODES: LightingModeSpec[] = [
  {
    id: 'original',
    label: 'Original Room Light',
    description: 'Uses the lighting already captured in your room photograph.',
    tempShift: 0,
    exposureScale: 1,
  },
  {
    id: 'morning-daylight',
    label: 'Morning Daylight',
    description: 'Illustrative cool-crisp early morning daylight simulation.',
    tempShift: -0.045,
    exposureScale: 1.03,
  },
  {
    id: 'bright-afternoon',
    label: 'Bright Afternoon',
    description: 'Illustrative high-sunlight Adelaide afternoon simulation.',
    tempShift: 0.025,
    exposureScale: 1.08,
  },
  {
    id: 'warm-evening',
    label: 'Warm Evening',
    description: 'Illustrative 2700K–3000K warm architectural lamp simulation.',
    tempShift: 0.075,
    exposureScale: 0.94,
  },
  {
    id: 'soft-artificial',
    label: 'Soft Artificial',
    description: 'Illustrative diffused interior downlight simulation.',
    tempShift: 0.035,
    exposureScale: 0.98,
  },
];

export function resolvePaletteSwatch(
  colorParam?: string | null,
  finishParam?: string | null
): IllustrativePaletteSwatch {
  const query = (colorParam || finishParam || '').trim().toLowerCase();
  if (query) {
    const exactId = ILLUSTRATIVE_PALETTE.find((s) => s.id === query);
    if (exactId) return exactId;

    const byName = ILLUSTRATIVE_PALETTE.find((s) =>
      s.name.toLowerCase().includes(query)
    );
    if (byName) return byName;

    const byHex = ILLUSTRATIVE_PALETTE.find(
      (s) => s.hex.toLowerCase() === query || s.hex.toLowerCase() === `#${query}`
    );
    if (byHex) return byHex;
  }

  // Default to Cashmere Taupe (signature Luxury Matte neutral)
  return (
    ILLUSTRATIVE_PALETTE.find((s) => s.id === 'cashmere-taupe') ??
    ILLUSTRATIVE_PALETTE[0]
  );
}

export function resolvePaintFinish(finishParam?: string | null): PaintFinishSpec {
  const query = (finishParam || '').trim().toLowerCase();
  if (query) {
    const match = PAINT_FINISHES.find(
      (f) => f.id === query || f.label.toLowerCase() === query
    );
    if (match) return match;
  }
  // Default to Matte
  return PAINT_FINISHES.find((f) => f.id === 'matte') ?? PAINT_FINISHES[0];
}

// ---------- Colour Harmony Assistant ----------

function hexToHueDeg(hex: string): [number, number, number] {
  const [r8, g8, b8] = hexToRgbTuple(hex);
  const r = r8 / 255;
  const g = g8 / 255;
  const b = b8 / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  return [h * 60, s * 100, l * 100];
}

function hueDiff(a: number, b: number): number {
  const d = Math.abs(a - b) % 360;
  return d > 180 ? 360 - d : d;
}

export interface HarmonyRecommendations {
  analogous: IllustrativePaletteSwatch[];
  complementary: IllustrativePaletteSwatch[];
  monochromatic: IllustrativePaletteSwatch[];
  tonal: IllustrativePaletteSwatch[];
  undertoneAlternative: IllustrativePaletteSwatch[];
  depthVariation: IllustrativePaletteSwatch[];
}

export function getHarmonyRecommendations(
  swatch: IllustrativePaletteSwatch
): HarmonyRecommendations {
  const [h0, s0] = hexToHueDeg(swatch.hex);
  const candidates = ILLUSTRATIVE_PALETTE.filter((s) => s.id !== swatch.id);

  const scored = candidates.map((c) => {
    const [ch, cs] = hexToHueDeg(c.hex);
    return { item: c, ch, cs, hd: hueDiff(h0, ch), lrvDiff: Math.abs(c.lrv - swatch.lrv) };
  });

  const analogous = scored
    .filter((x) => x.hd >= 18 && x.hd <= 52)
    .sort((a, b) => a.lrvDiff - b.lrvDiff || Math.abs(a.cs - s0) - Math.abs(b.cs - s0))
    .slice(0, 3)
    .map((x) => x.item);

  const complementary = scored
    .filter((x) => x.hd >= 145 && x.hd <= 180)
    .sort((a, b) => a.lrvDiff - b.lrvDiff)
    .slice(0, 3)
    .map((x) => x.item);

  const monochromatic = scored
    .filter((x) => x.item.family === swatch.family && x.lrvDiff >= 8)
    .sort((a, b) => a.lrvDiff - b.lrvDiff)
    .slice(0, 3)
    .map((x) => x.item);

  const tonal = scored
    .filter((x) => x.lrvDiff <= 7 && x.hd >= 12)
    .sort((a, b) => a.hd - b.hd)
    .slice(0, 3)
    .map((x) => x.item);

  const targetUndertone: UndertoneType =
    swatch.undertone === 'warm' ? 'cool' : 'warm';
  const undertoneAlternative = scored
    .filter((x) => x.item.undertone === targetUndertone && x.lrvDiff <= 12)
    .sort((a, b) => a.lrvDiff - b.lrvDiff)
    .slice(0, 3)
    .map((x) => x.item);

  const lighter = scored
    .filter((x) => x.item.lrv >= swatch.lrv + 12)
    .sort((a, b) => a.hd - b.hd || a.lrvDiff - b.lrvDiff)[0]?.item;
  const darker = scored
    .filter((x) => x.item.lrv <= swatch.lrv - 12)
    .sort((a, b) => a.hd - b.hd || a.lrvDiff - b.lrvDiff)[0]?.item;
  const depthVariation = [lighter, darker].filter(
    (x): x is IllustrativePaletteSwatch => Boolean(x)
  );

  return {
    analogous,
    complementary,
    monochromatic,
    tonal,
    undertoneAlternative,
    depthVariation,
  };
}
