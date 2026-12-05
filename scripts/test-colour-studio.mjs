import assert from 'node:assert/strict';
import path from 'node:path';

const REPO_ROOT = process.cwd();

async function run() {
  const { createJiti } = await import('jiti');
  const jiti = createJiti(process.cwd() + '/package.json', {
    alias: { '@': path.join(REPO_ROOT, 'src') },
  });

  const libMod = await jiti.import(
    path.join(REPO_ROOT, 'src', 'components', 'visualiser', 'paletteLibrary.ts')
  );
  const expMod = await jiti.import(
    path.join(REPO_ROOT, 'src', 'components', 'visualiser', 'heritageExpansionData.ts')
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
  const { HERITAGE_AND_CURATED_134 } = expMod;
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

  console.log('=== STROVYN Colour Studio 3.1 Unit Test Suite ===');

  // 1. Exactly 1,000 canonical colours, 1,000 unique IDs, 1,000 unique names, 1,000 unique hexes
  assert.equal(ILLUSTRATIVE_PALETTE.length, 1000, `Expected exactly 1,000 colours, got ${ILLUSTRATIVE_PALETTE.length}`);
  const ids = new Set(ILLUSTRATIVE_PALETTE.map((s) => s.id));
  const names = new Set(ILLUSTRATIVE_PALETTE.map((s) => s.name));
  const hexes = new Set(ILLUSTRATIVE_PALETTE.map((s) => s.hex));
  assert.equal(ids.size, 1000, 'All 1,000 shade IDs must be unique');
  assert.equal(names.size, 1000, 'All 1,000 shade names must be unique');
  assert.equal(hexes.size, 1000, 'All 1,000 hex values must be unique');
  console.log('[PASS] Exact 1,000 unique shades, IDs, names & hex values verified');

  // 2. Exact 134 net-new records & exact bucket allocation
  assert.equal(HERITAGE_AND_CURATED_134.length, 134, 'Expected exactly 134 expansion records');
  const expectedBuckets = {
    'Heritage Red & Indian Red': 30,
    'Burgundy, Oxblood & Wine': 20,
    'Terracotta, Rust & Mineral Reds': 20,
    'Luxury Matte Neutrals': 20,
    'Dark Luxury Matte': 16,
    'Botanical Matte': 12,
    'Australian Heritage Earth': 10,
    'Premium Accent Colours': 6,
  };
  for (const [bucket, count] of Object.entries(expectedBuckets)) {
    const actual = ILLUSTRATIVE_PALETTE.filter((s) => s.expansionBucket === bucket).length;
    assert.equal(actual, count, `Bucket ${bucket}: expected ${count}, got ${actual}`);
  }
  console.log('[PASS] Exact 134 net-new expansion allocation verified');

  // 3. Indian Red #CD5C5C & Heritage Red Edit categories
  const indianRed = ILLUSTRATIVE_PALETTE.find((s) => s.name === 'Indian Red');
  assert.ok(indianRed, 'Indian Red must be present');
  assert.equal(indianRed.hex, '#CD5C5C', 'Indian Red must be #CD5C5C');
  for (const term of ['indian red', 'indianred', '#cd5c5c', 'oxide red']) {
    const hit =
      indianRed.name.toLowerCase().includes(term) ||
      indianRed.hex.toLowerCase().includes(term) ||
      (indianRed.searchKeywords ?? []).some((k) => k.toLowerCase().includes(term));
    assert.ok(hit, `Indian Red must be searchable by "${term}"`);
  }
  for (const col of [
    'The Heritage Red Edit',
    'Indian Red & Oxides',
    'Luxury Matte Reds',
    'Burgundy & Wine',
    'Terracotta & Clay',
    'Dark Luxury Matte',
    'Australian Earth Tones',
  ]) {
    const count = ILLUSTRATIVE_PALETTE.filter((s) => s.collections.includes(col)).length;
    assert.ok(count >= 10, `Collection "${col}" must have >=10 shades (got ${count})`);
  }
  console.log('[PASS] Indian Red #CD5C5C & Heritage Red Edit collections verified');

  // 4. Matte Edit & Curated Collections
  const matteShades = ILLUSTRATIVE_PALETTE.filter((s) => s.isMatteEdit);
  assert.ok(matteShades.length >= 250, `Expected >=250 Matte Edit shades, got ${matteShades.length}`);
  assert.equal(MATTE_COLLECTIONS.length, 8);
  assert.ok(CURATED_COLLECTIONS.length >= 40, `Expected >=40 collections, got ${CURATED_COLLECTIONS.length}`);
  console.log(`[PASS] Matte Edit (${matteShades.length} shades) & ${CURATED_COLLECTIONS.length} collections verified`);

  // 5. White & near-white removal with perceptual light luxury neutral allowance
  for (const forbidden of ['Warm Whites', 'Cool Whites', 'Creams & Ivories', 'Pure Whites']) {
    assert.ok(!PALETTE_FAMILIES.includes(forbidden), `Forbidden white family present: ${forbidden}`);
  }
  const maxLrv = Math.max(...ILLUSTRATIVE_PALETTE.map((s) => s.lrv));
  assert.ok(maxLrv <= 80, `Expected max LRV <= 80, got ${maxLrv}`);
  assert.ok(ILLUSTRATIVE_PALETTE.some((s) => s.name === 'Light Mushroom'), 'Light Mushroom must be included');
  assert.ok(ILLUSTRATIVE_PALETTE.some((s) => s.name === 'Limestone Veil'), 'Limestone Veil must be included');
  console.log(`[PASS] Perceptual non-white library verified (max LRV: ${maxLrv}%)`);

  // 6. 7 Finishes, 5 Lighting Modes & Harmony
  assert.equal(PAINT_FINISHES.length, 7);
  assert.equal(LIGHTING_MODES.length, 5);
  assert.equal(resolvePaletteSwatch('indian-red').hex, '#CD5C5C');
  assert.equal(resolvePaintFinish('Ultra Matte').id, 'ultra-matte');
  const harmony = getHarmonyRecommendations(indianRed);
  assert.ok(harmony.analogous.length > 0 && harmony.complementary.length > 0);
  console.log('[PASS] 7 finishes, 5 lighting modes & harmony recommendations verified');

  // 7. Heritage Red & Dark Matte compositing
  const w = 16;
  const h = 16;
  const orig = new Uint8ClampedArray(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    const p = i * 4;
    orig[p] = 212 + (i % 14);
    orig[p + 1] = 207 + (i % 12);
    orig[p + 2] = 200 + (i % 10);
    orig[p + 3] = 255;
  }
  const origCopy = new Uint8ClampedArray(orig);
  const edges = computeSobelEdges(orig, w, h);
  const mask = new Uint8Array(w * h);
  assert.ok(floodFillMask(orig, edges, mask, w, h, 8, 8, 26, 1));
  paintBrushStroke(mask, w, h, 4, 4, 2, 2);

  const out = new Uint8ClampedArray(orig.length);
  renderMultiRegionComposite(
    orig,
    mask,
    w,
    h,
    {
      1: { hex: '#CD5C5C', specBoost: 0.012, diffuseSoftness: 0.08 }, // Indian Red Matte
      2: { hex: '#542024', specBoost: 0, diffuseSoftness: 0.14 }, // Oxblood Ultra Matte
    },
    out
  );
  assert.deepEqual(orig, origCopy, 'Original pixel buffer must never be mutated');
  const cIdx = (8 * w + 8) * 4;
  assert.ok(out[cIdx] > out[cIdx + 1] && out[cIdx] > out[cIdx + 2], 'Indian Red matte must preserve warm red pigment');
  console.log('[PASS] Indian Red Matte & Oxblood Ultra Matte rendering verified');
  console.log('=== ALL COLOUR STUDIO 3.1 UNIT TESTS PASSED ===');
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
