import assert from 'node:assert/strict';
import path from 'node:path';

const REPO_ROOT = process.cwd();

async function run() {
  const { createJiti } = await import('jiti');
  const jiti = createJiti(import.meta.url, {
    alias: { '@': path.join(REPO_ROOT, 'src') },
  });

  const libMod = await jiti.import(
    path.join(REPO_ROOT, 'src', 'components', 'visualiser', 'paletteLibrary.ts')
  );
  const palMod = await jiti.import(
    path.join(REPO_ROOT, 'src', 'components', 'visualiser', 'palette.ts')
  );
  const imgMod = await jiti.import(
    path.join(REPO_ROOT, 'src', 'lib', 'visualiser', 'imageProcessing.ts')
  );

  const {
    ILLUSTRATIVE_PALETTE,
    PALETTE_FAMILIES,
    MATTE_COLLECTIONS,
    CURATED_COLLECTIONS,
  } = libMod;
  const {
    PAINT_FINISHES,
    LIGHTING_MODES,
    resolvePaletteSwatch,
    resolvePaintFinish,
    getHarmonyRecommendations,
  } = palMod;
  const {
    renderMultiRegionComposite,
    floodFillMask,
    paintBrushStroke,
    computeSobelEdges,
  } = imgMod;

  console.log('=== STROVYN Colour Studio 3.0 Unit Test Suite ===');

  // 1. Total unique shades 800-1000
  assert.ok(
    ILLUSTRATIVE_PALETTE.length >= 800 && ILLUSTRATIVE_PALETTE.length <= 1000,
    `Expected 800-1000 shades, got ${ILLUSTRATIVE_PALETTE.length}`
  );
  const ids = new Set(ILLUSTRATIVE_PALETTE.map((s) => s.id));
  const names = new Set(ILLUSTRATIVE_PALETTE.map((s) => s.name));
  assert.equal(ids.size, ILLUSTRATIVE_PALETTE.length, 'Shade IDs must be unique');
  assert.equal(names.size, ILLUSTRATIVE_PALETTE.length, 'Shade names must be unique');
  console.log(`[PASS] Unique shades: ${ILLUSTRATIVE_PALETTE.length}`);

  // 2. Matte Edit 200-300 shades & 8 Matte Collections
  const matteShades = ILLUSTRATIVE_PALETTE.filter((s) => s.isMatteEdit);
  assert.ok(
    matteShades.length >= 200 && matteShades.length <= 300,
    `Expected 200-300 Matte Edit shades, got ${matteShades.length}`
  );
  assert.equal(MATTE_COLLECTIONS.length, 8, 'Expected 8 Matte Collections');
  for (const mc of MATTE_COLLECTIONS) {
    const count = matteShades.filter((s) => s.matteCollection === mc.name).length;
    assert.ok(count >= 8, `Matte collection ${mc.name} has ${count} shades`);
  }
  console.log(`[PASS] Matte Edit shades: ${matteShades.length} across ${MATTE_COLLECTIONS.length} collections`);

  // 3. >= 30 curated collections
  assert.ok(CURATED_COLLECTIONS.length >= 30, `Expected >=30 collections, got ${CURATED_COLLECTIONS.length}`);
  console.log(`[PASS] Curated collections: ${CURATED_COLLECTIONS.length}`);

  // 4. White & near-white removal
  for (const forbidden of ['Warm Whites', 'Cool Whites', 'Creams & Ivories', 'Pure Whites']) {
    assert.ok(!PALETTE_FAMILIES.includes(forbidden), `Forbidden white family present: ${forbidden}`);
  }
  const maxLrv = Math.max(...ILLUSTRATIVE_PALETTE.map((s) => s.lrv));
  assert.ok(maxLrv <= 70, `Expected max LRV <= 70 (no near-whites), got ${maxLrv}`);
  console.log(`[PASS] Non-white library verified (max LRV: ${maxLrv}%)`);

  // 5. 7 Finishes & 5 Lighting Modes
  assert.equal(PAINT_FINISHES.length, 7, 'Expected 7 paint finishes');
  assert.equal(LIGHTING_MODES.length, 5, 'Expected 5 lighting modes');
  assert.equal(resolvePaintFinish('Ultra Matte').id, 'ultra-matte');
  assert.equal(resolvePaintFinish('Velvet Matte').id, 'velvet-matte');
  assert.equal(resolvePaletteSwatch('obsidian-charcoal').id, 'obsidian-charcoal');
  assert.equal(resolvePaletteSwatch('non-existent-legacy-white').id, 'cashmere-taupe');
  console.log('[PASS] 7 finishes, 5 lighting modes & backward-compatible resolvers verified');

  // 6. Harmony assistant
  const harmony = getHarmonyRecommendations(resolvePaletteSwatch('cashmere-taupe'));
  assert.ok(harmony.analogous.length > 0, 'Analogous harmony missing');
  assert.ok(harmony.complementary.length > 0, 'Complementary harmony missing');
  assert.ok(harmony.monochromatic.length > 0, 'Monochromatic harmony missing');
  assert.ok(harmony.depthVariation.length > 0, 'Depth variations missing');
  console.log('[PASS] Colour harmony recommendations verified');

  // 7. Image processing: dark matte pigment preservation, non-masked preservation, flood-fill & brush
  const w = 16;
  const h = 16;
  const orig = new Uint8ClampedArray(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    const p = i * 4;
    orig[p] = 210 + (i % 15);
    orig[p + 1] = 205 + (i % 12);
    orig[p + 2] = 198 + (i % 10);
    orig[p + 3] = 255;
  }
  const origCopy = new Uint8ClampedArray(orig);
  const edges = computeSobelEdges(orig, w, h);
  const mask = new Uint8Array(w * h);
  const filled = floodFillMask(orig, edges, mask, w, h, 8, 8, 26, 1);
  assert.ok(filled, 'Flood fill should fill uniform region');
  paintBrushStroke(mask, w, h, 4, 4, 2, 2);

  const out = new Uint8ClampedArray(orig.length);
  renderMultiRegionComposite(
    orig,
    mask,
    w,
    h,
    {
      1: { hex: '#27292B', specBoost: 0, diffuseSoftness: 0.14 },
      2: { hex: '#4E6553', specBoost: 0.012, diffuseSoftness: 0.08 },
    },
    out,
    false,
    { tempShift: 0.075, exposureScale: 0.94 }
  );

  assert.deepEqual(orig, origCopy, 'Original pixel buffer must never be mutated');
  const centerIdx = (8 * w + 8) * 4;
  assert.ok(out[centerIdx] > 5 && out[centerIdx] < 120, 'Dark luxury matte must preserve pigment & depth');
  console.log('[PASS] Multi-region composite, dark matte pigment & buffer immutability verified');
  console.log('=== ALL COLOUR STUDIO 3.0 UNIT TESTS PASSED ===');
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
