/**
 * Client-side Canvas 2D multi-region wall selection & luminance-preserving colour rendering engine.
 * Runs 100% in browser memory; zero image data leaves the client device.
 */

export interface DecodedRoomImage {
  width: number;
  height: number;
  originalPixels: Uint8ClampedArray;
  sobelEdges: Uint8Array;
}

export interface RegionRenderConfig {
  hex: string;
  specBoost: number;
  diffuseSoftness?: number;
}

export interface LightingSimulationConfig {
  tempShift?: number;
  exposureScale?: number;
}

const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
export const MAX_RAW_FILE_BYTES = 20 * 1024 * 1024; // 20 MB

export function validateRoomImageFile(file: File): { valid: boolean; error?: string } {
  if (!ALLOWED_TYPES.has(file.type)) {
    return {
      valid: false,
      error: 'Unsupported format. Please select a JPEG, PNG, or WebP photograph.',
    };
  }
  if (file.size > MAX_RAW_FILE_BYTES) {
    return {
      valid: false,
      error: 'Photograph exceeds the 20 MB limit. Please choose a smaller image.',
    };
  }
  return { valid: true };
}

/**
 * Computes normalized Sobel edge magnitude (0..255) on luminance to stop flood-fill
 * cleanly at window frames, cabinetry, skirting boards, artwork, and furniture boundaries.
 */
export function computeSobelEdges(
  pixels: Uint8ClampedArray,
  width: number,
  height: number
): Uint8Array {
  const len = width * height;
  const lum = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    const p = i * 4;
    lum[i] = (pixels[p] * 77 + pixels[p + 1] * 150 + pixels[p + 2] * 29) >> 8;
  }

  const edges = new Uint8Array(len);
  for (let y = 1; y < height - 1; y++) {
    const row = y * width;
    for (let x = 1; x < width - 1; x++) {
      const idx = row + x;
      const tl = lum[idx - width - 1];
      const tc = lum[idx - width];
      const tr = lum[idx - width + 1];
      const ml = lum[idx - 1];
      const mr = lum[idx + 1];
      const bl = lum[idx + width - 1];
      const bc = lum[idx + width];
      const br = lum[idx + width + 1];

      const gx = -tl + tr - 2 * ml + 2 * mr - bl + br;
      const gy = -tl - 2 * tc - tr + bl + 2 * bc + br;
      edges[idx] = Math.min(255, Math.abs(gx) + Math.abs(gy));
    }
  }
  return edges;
}

/**
 * Decodes an image File or URL locally and downscales proportionally to maxEdge
 * to protect browser memory on mobile devices.
 */
export async function decodeImageSource(
  source: File | string,
  maxEdge: number
): Promise<DecodedRoomImage> {
  let bitmap: ImageBitmap;
  if (typeof source === 'string') {
    const res = await fetch(source);
    if (!res.ok) throw new Error('Failed to load sample room photograph.');
    const blob = await res.blob();
    bitmap = await createImageBitmap(blob);
  } else {
    bitmap = await createImageBitmap(source);
  }

  try {
    const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) throw new Error('Canvas 2D context unavailable in this browser.');

    ctx.drawImage(bitmap, 0, 0, width, height);
    const imgData = ctx.getImageData(0, 0, width, height);
    const originalPixels = new Uint8ClampedArray(imgData.data);
    const sobelEdges = computeSobelEdges(originalPixels, width, height);

    return { width, height, originalPixels, sobelEdges };
  } finally {
    bitmap.close();
  }
}

/**
 * Perceptual YCbCr distance weighted toward chroma separation so shadows/highlights
 * on the same wall stay connected while differently coloured furniture/trim/artwork stop cleanly.
 */
function perceptualYCbCrDist(
  r0: number,
  g0: number,
  b0: number,
  r1: number,
  g1: number,
  b1: number
): number {
  const y0 = 0.299 * r0 + 0.587 * g0 + 0.114 * b0;
  const cb0 = -0.1687 * r0 - 0.3313 * g0 + 0.5 * b0;
  const cr0 = 0.5 * r0 - 0.4187 * g0 - 0.0813 * b0;

  const y1 = 0.299 * r1 + 0.587 * g1 + 0.114 * b1;
  const cb1 = -0.1687 * r1 - 0.3313 * g1 + 0.5 * b1;
  const cr1 = 0.5 * r1 - 0.4187 * g1 - 0.0813 * b1;

  const dy = y1 - y0;
  const dcb = cb1 - cb0;
  const dcr = cr1 - cr0;
  // Weight chroma shifts higher than pure luminance gradients to protect non-wall objects
  return Math.sqrt(0.42 * dy * dy + 1.65 * dcb * dcb + 1.65 * dcr * dcr);
}

/**
 * Edge-aware perceptual flood-fill supporting both adding (regionValue 1..4 or 255)
 * and subtracting (regionValue = 0) from wall regions.
 */
export function floodFillMask(
  originalPixels: Uint8ClampedArray,
  sobelEdges: Uint8Array,
  mask: Uint8Array,
  width: number,
  height: number,
  seedX: number,
  seedY: number,
  tolerance: number,
  regionValue = 1
): boolean {
  const sx = Math.max(0, Math.min(width - 1, Math.round(seedX)));
  const sy = Math.max(0, Math.min(height - 1, Math.round(seedY)));
  const seedIdx = sy * width + sx;
  const sp = seedIdx * 4;

  const sr = originalPixels[sp];
  const sg = originalPixels[sp + 1];
  const sb = originalPixels[sp + 2];

  const total = width * height;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const maxColorDist = tolerance * 1.45;
  const edgeStop = Math.min(205, 54 + tolerance * 1.6);
  const maxStepJump = 18 + tolerance * 0.5;
  const isSubtract = regionValue === 0;

  queue[tail++] = seedIdx;
  visited[seedIdx] = 1;
  let changed = false;

  while (head < tail) {
    const idx = queue[head++];
    if (isSubtract) {
      if (mask[idx] !== 0) {
        mask[idx] = 0;
        changed = true;
      }
    } else if (mask[idx] !== regionValue) {
      mask[idx] = regionValue;
      changed = true;
    }

    const cp = idx * 4;
    const cr = originalPixels[cp];
    const cg = originalPixels[cp + 1];
    const cb = originalPixels[cp + 2];

    const x = idx % width;
    const y = (idx - x) / width;

    const neighbors: number[] = [];
    if (x > 0) neighbors.push(idx - 1);
    if (x < width - 1) neighbors.push(idx + 1);
    if (y > 0) neighbors.push(idx - width);
    if (y < height - 1) neighbors.push(idx + width);

    for (let n = 0; n < neighbors.length; n++) {
      const nIdx = neighbors[n];
      if (visited[nIdx]) continue;
      visited[nIdx] = 1;

      if (sobelEdges[nIdx] > edgeStop) continue;

      const np = nIdx * 4;
      const nr = originalPixels[np];
      const ng = originalPixels[np + 1];
      const nb = originalPixels[np + 2];

      const stepDist = perceptualYCbCrDist(cr, cg, cb, nr, ng, nb);
      if (stepDist > maxStepJump) continue;

      const dist = perceptualYCbCrDist(sr, sg, sb, nr, ng, nb);
      if (dist <= maxColorDist) {
        queue[tail++] = nIdx;
      }
    }
  }

  return changed;
}

/**
 * Interpolated circular brush or eraser stroke on maskBuffer.
 * value = 0 erases; 1..4 (or 255) paints the target wall region.
 */
export function paintBrushStroke(
  mask: Uint8Array,
  width: number,
  height: number,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  radius: number,
  value: number
): void {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const dist = Math.hypot(dx, dy);
  const steps = Math.max(1, Math.ceil(dist / Math.max(2, radius * 0.35)));
  const rSq = radius * radius;
  const rInt = Math.ceil(radius);

  for (let s = 0; s <= steps; s++) {
    const t = s / steps;
    const cx = Math.round(x0 + dx * t);
    const cy = Math.round(y0 + dy * t);

    const minY = Math.max(0, cy - rInt);
    const maxY = Math.min(height - 1, cy + rInt);
    const minX = Math.max(0, cx - rInt);
    const maxX = Math.min(width - 1, cx + rInt);

    for (let y = minY; y <= maxY; y++) {
      const oy = y - cy;
      const row = y * width;
      for (let x = minX; x <= maxX; x++) {
        const ox = x - cx;
        if (ox * ox + oy * oy <= rSq) {
          mask[row + x] = value;
        }
      }
    }
  }
}

export function clearRegionFromMask(mask: Uint8Array, regionId: number): boolean {
  let changed = false;
  for (let i = 0; i < mask.length; i++) {
    if (mask[i] === regionId) {
      mask[i] = 0;
      changed = true;
    }
  }
  return changed;
}

function hexToHsl(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;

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
  h /= 6;
  return [h, s, l];
}

function hue2rgb(p: number, q: number, t: number): number {
  let tt = t;
  if (tt < 0) tt += 1;
  if (tt > 1) tt -= 1;
  if (tt < 1 / 6) return p + (q - p) * 6 * tt;
  if (tt < 1 / 2) return q;
  if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
  return p;
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  if (s === 0) {
    const v = Math.round(l * 255);
    return [v, v, v];
  }
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  return [
    Math.round(hue2rgb(p, q, h + 1 / 3) * 255),
    Math.round(hue2rgb(p, q, h) * 255),
    Math.round(hue2rgb(p, q, h - 1 / 3) * 255),
  ];
}

const REGION_OVERLAY_COLORS: Record<number, [number, number, number]> = {
  1: [204, 0, 0], // Crimson
  2: [37, 99, 235], // Cobalt
  3: [16, 185, 129], // Emerald
  4: [217, 119, 6], // Amber
};

/**
 * Multi-region luminance-aware compositing preserving wall texture, shadows,
 * highlights, and gradients across both light-to-dark and dark-to-light recolouring.
 */
export function renderMultiRegionComposite(
  originalPixels: Uint8ClampedArray,
  mask: Uint8Array,
  width: number,
  height: number,
  regionConfigs: Record<number, RegionRenderConfig>,
  outPixels: Uint8ClampedArray,
  showMaskOverlay = false,
  lighting?: LightingSimulationConfig
): void {
  const total = width * height;
  const lumSum = new Float64Array(5);
  const lumCount = new Int32Array(5);

  for (let i = 0; i < total; i += 3) {
    const rawId = mask[i];
    if (rawId === 0) continue;
    const rid = rawId === 255 ? 1 : Math.min(4, rawId);
    const p = i * 4;
    const r0 = originalPixels[p] / 255;
    const g0 = originalPixels[p + 1] / 255;
    const b0 = originalPixels[p + 2] / 255;
    lumSum[rid] += (Math.max(r0, g0, b0) + Math.min(r0, g0, b0)) * 0.5;
    lumCount[rid]++;
  }

  const parsedTargets: Record<
    number,
    {
      h: number;
      s: number;
      l: number;
      specBoost: number;
      diffuseSoftness: number;
      meanLum: number;
    }
  > = {};
  for (const key of Object.keys(regionConfigs)) {
    const rid = Number(key);
    const cfg = regionConfigs[rid];
    if (!cfg) continue;
    const [h, s, l] = hexToHsl(cfg.hex);
    parsedTargets[rid] = {
      h,
      s,
      l,
      specBoost: cfg.specBoost,
      diffuseSoftness: cfg.diffuseSoftness ?? 0,
      meanLum: lumCount[rid] > 0 ? lumSum[rid] / lumCount[rid] : 0.55,
    };
  }

  const tempShift = lighting?.tempShift ?? 0;
  const exposureScale = lighting?.exposureScale ?? 1;

  for (let y = 0; y < height; y++) {
    const row = y * width;
    for (let x = 0; x < width; x++) {
      const idx = row + x;
      const p = idx * 4;
      const rawId = mask[idx];

      // Weighted 3x3 neighborhood for soft anti-aliased boundary feathering
      let alpha = rawId > 0 ? 1 : 0;
      let activeRid = rawId === 255 ? 1 : rawId;

      if (x > 0 && x < width - 1 && y > 0 && y < height - 1) {
        let weighted = rawId > 0 ? 2 : 0;
        let fallbackRid = activeRid;
        for (let dy = -1; dy <= 1; dy++) {
          const nRow = (y + dy) * width;
          for (let dx = -1; dx <= 1; dx++) {
            const v = mask[nRow + x + dx];
            if (v > 0) {
              weighted++;
              if (fallbackRid === 0) fallbackRid = v === 255 ? 1 : v;
            }
          }
        }
        if (weighted > 0 && weighted < 11) {
          alpha = weighted / 11;
          if (activeRid === 0) activeRid = fallbackRid;
        }
      }

      if (alpha === 0 || !parsedTargets[activeRid]) {
        let rOut = originalPixels[p] * exposureScale;
        let gOut = originalPixels[p + 1] * exposureScale;
        let bOut = originalPixels[p + 2] * exposureScale;
        if (tempShift !== 0) {
          rOut += tempShift * 140;
          gOut += tempShift * 40;
          bOut -= tempShift * 130;
        }
        outPixels[p] = Math.max(0, Math.min(255, Math.round(rOut)));
        outPixels[p + 1] = Math.max(0, Math.min(255, Math.round(gOut)));
        outPixels[p + 2] = Math.max(0, Math.min(255, Math.round(bOut)));
        outPixels[p + 3] = 255;
        continue;
      }

      const target = parsedTargets[activeRid];
      const r0 = originalPixels[p] / 255;
      const g0 = originalPixels[p + 1] / 255;
      const b0 = originalPixels[p + 2] / 255;
      const l0 = (Math.max(r0, g0, b0) + Math.min(r0, g0, b0)) * 0.5;

      const shadingDelta = l0 - target.meanLum;
      // Rich dark-pigment & matte-diffusion luminance preservation
      const shadowScale = target.l < 0.35 ? 0.56 : 0.78;
      const highlightScale =
        (target.l > 0.7 ? 0.55 : 0.68) * (1 - target.diffuseSoftness);
      const deltaScaled =
        shadingDelta < 0 ? shadingDelta * shadowScale : shadingDelta * highlightScale;

      const sheenLift =
        target.specBoost > 0 && shadingDelta > 0.035
          ? Math.min(0.2, (shadingDelta - 0.035) * target.specBoost * 4.2)
          : 0;

      const lOut = Math.max(
        0.03,
        Math.min(0.97, (target.l + deltaScaled + sheenLift) * exposureScale)
      );
      const [tr, tg, tb] = hslToRgb(target.h, target.s, lOut);

      // Preserve fine plaster grain naturally without washing out dark pigments
      const grainRetention = target.l < 0.28 ? 0.96 : 0.94;
      const paintAlpha = alpha * grainRetention;
      let outR = originalPixels[p] * exposureScale * (1 - paintAlpha) + tr * paintAlpha;
      let outG = originalPixels[p + 1] * exposureScale * (1 - paintAlpha) + tg * paintAlpha;
      let outB = originalPixels[p + 2] * exposureScale * (1 - paintAlpha) + tb * paintAlpha;

      if (tempShift !== 0) {
        outR += tempShift * 140;
        outG += tempShift * 40;
        outB -= tempShift * 130;
      }

      if (showMaskOverlay) {
        const oc = REGION_OVERLAY_COLORS[activeRid] || REGION_OVERLAY_COLORS[1];
        outR = outR * 0.68 + oc[0] * 0.32;
        outG = outG * 0.68 + oc[1] * 0.32;
        outB = outB * 0.68 + oc[2] * 0.32;
      }

      outPixels[p] = Math.max(0, Math.min(255, Math.round(outR)));
      outPixels[p + 1] = Math.max(0, Math.min(255, Math.round(outG)));
      outPixels[p + 2] = Math.max(0, Math.min(255, Math.round(outB)));
      outPixels[p + 3] = 255;
    }
  }
}

/**
 * Legacy single-region wrapper preserved for compatibility.
 */
export function renderTintedComposite(
  originalPixels: Uint8ClampedArray,
  mask: Uint8Array,
  width: number,
  height: number,
  targetHex: string,
  outPixels: Uint8ClampedArray,
  specBoost = 0,
  showMaskOverlay = false
): void {
  renderMultiRegionComposite(
    originalPixels,
    mask,
    width,
    height,
    { 1: { hex: targetHex, specBoost } },
    outPixels,
    showMaskOverlay
  );
}
