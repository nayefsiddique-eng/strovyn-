// Playwright verification against live Cloudflare Workers URL
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'fs';
import path from 'path';

const BASE_URL = 'https://strovyn-design-preview.nervous-system.workers.dev';
const OUT_DIR = 'C:\\Users\\Admin pc\\.gemini\\antigravity\\brain\\d8ea67bb-3355-48df-ab6c-007005d68ed5\\cloudflare_screenshots';

mkdirSync(OUT_DIR, { recursive: true });

const ROUTES = ['/', '/services', '/projects', '/about', '/contact', '/visualiser', '/insights', '/careers'];

const results = {
  routes: {},
  fonts: {},
  assets: {},
  consoleErrors: [],
  backendCalls: [],
  designPreview: {},
};

const browser = await chromium.launch({ headless: true });

// ---- 1. Check all routes HTTP status ----
console.log('\n=== Route Status ===');
const statusCtx = await browser.newContext({ ignoreHTTPSErrors: true });
const statusPage = await statusCtx.newPage();
for (const route of ROUTES) {
  const url = BASE_URL + route;
  try {
    const res = await statusPage.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
    results.routes[route] = res ? res.status() : 'no response';
    console.log(route, results.routes[route]);
  } catch (e) {
    results.routes[route] = `ERROR: ${e.message.slice(0, 80)}`;
    console.log(route, results.routes[route]);
  }
}
await statusCtx.close();

// ---- 2. Full visual check on homepage at 1440px ----
console.log('\n=== Desktop 1440px ====');
const dCtx = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  ignoreHTTPSErrors: true,
});
const dPage = await dCtx.newPage();

// Collect console errors and backend calls
const consoleErrs = [];
const networkReqs = [];
dPage.on('console', m => { if (m.type() === 'error') consoleErrs.push(m.text()); });
dPage.on('request', req => {
  const u = req.url();
  if (u.includes('supabase.co') || u.includes('gemini') || u.includes('resend.com')) {
    networkReqs.push(u);
  }
});

// Check asset loading on homepage
const assetStatuses = {};
dPage.on('response', async res => {
  const u = res.url();
  if (u.includes('/_next/static/') || u.includes('.woff2') || u.includes('.css')) {
    assetStatuses[u.replace(BASE_URL, '')] = res.status();
  }
});

await dPage.goto(BASE_URL + '/', { waitUntil: 'networkidle', timeout: 60000 });
await dPage.waitForTimeout(2000);

// Check fonts
const h1Font = await dPage.evaluate(() => {
  const h1 = document.querySelector('h1');
  if (!h1) return 'NO H1 FOUND';
  return window.getComputedStyle(h1).fontFamily;
});
const bodyFont = await dPage.evaluate(() => {
  return window.getComputedStyle(document.body).fontFamily;
});
const bodyBg = await dPage.evaluate(() => {
  return window.getComputedStyle(document.body).backgroundColor;
});

results.fonts = { h1: h1Font, body: bodyFont, bg: bodyBg };
console.log('h1 font:', h1Font);
console.log('body font:', bodyFont);
console.log('body bg:', bodyBg);

// Screenshot homepage full
await dPage.evaluate(() => window.scrollTo(0, 0));
await dPage.screenshot({ path: path.join(OUT_DIR, 'home-1440.png'), fullPage: true });
console.log('Screenshot: home-1440.png');

// Check design preview notice
const hasPreviewBanner = await dPage.evaluate(() => {
  const all = document.body.innerText;
  return all.includes('Design Preview') || all.includes('preview mode') || all.includes('Preview Mode');
});
results.designPreview.banner = hasPreviewBanner;
console.log('Design preview banner:', hasPreviewBanner);

results.consoleErrors = consoleErrs;
results.backendCalls = networkReqs;
results.assets = assetStatuses;

console.log('\nConsole errors:', consoleErrs.length, consoleErrs.slice(0, 5));
console.log('Backend calls:', networkReqs.length, networkReqs);
console.log('Asset statuses (sample):', Object.entries(assetStatuses).slice(0, 10));

// ---- Services page ----
await dPage.goto(BASE_URL + '/services', { waitUntil: 'networkidle', timeout: 30000 });
await dPage.waitForTimeout(1500);
await dPage.screenshot({ path: path.join(OUT_DIR, 'services-1440.png'), fullPage: true });
console.log('Screenshot: services-1440.png');

// ---- About page ----
await dPage.goto(BASE_URL + '/about', { waitUntil: 'networkidle', timeout: 30000 });
await dPage.waitForTimeout(1500);
await dPage.screenshot({ path: path.join(OUT_DIR, 'about-1440.png'), fullPage: true });
console.log('Screenshot: about-1440.png');

// ---- Contact page ----
await dPage.goto(BASE_URL + '/contact', { waitUntil: 'networkidle', timeout: 30000 });
await dPage.waitForTimeout(1500);
await dPage.screenshot({ path: path.join(OUT_DIR, 'contact-1440.png'), fullPage: true });
console.log('Screenshot: contact-1440.png');

await dCtx.close();

// ---- 3. Mobile 390px ----
console.log('\n=== Mobile 390px ===');
const mCtx = await browser.newContext({
  viewport: { width: 390, height: 844 },
  ignoreHTTPSErrors: true,
});
const mPage = await mCtx.newPage();
await mPage.goto(BASE_URL + '/', { waitUntil: 'networkidle', timeout: 60000 });
await mPage.waitForTimeout(2000);
await mPage.screenshot({ path: path.join(OUT_DIR, 'home-390.png'), fullPage: true });
console.log('Screenshot: home-390.png');

// Open mobile nav
try {
  const burger = mPage.locator('button[aria-label*="menu" i], button[aria-label*="nav" i], button[aria-label*="Menu" i]').first();
  if (await burger.count() > 0) {
    await burger.click({ force: true });
    await mPage.waitForTimeout(800);
    await mPage.screenshot({ path: path.join(OUT_DIR, 'home-390-menu.png'), fullPage: false });
    console.log('Screenshot: home-390-menu.png');
  } else {
    console.log('No mobile menu button found — skipping menu screenshot');
  }
} catch (e) {
  console.log('Mobile menu error:', e.message);
}
await mCtx.close();

// ---- Final summary ----
await browser.close();

const summary = {
  url: BASE_URL,
  routes: results.routes,
  fonts: results.fonts,
  assetSample: Object.entries(assetStatuses).slice(0, 15),
  consoleErrors: consoleErrs.slice(0, 10),
  backendCalls: networkReqs,
  designPreviewBanner: results.designPreview.banner,
  screenshotDir: OUT_DIR,
};

const summaryPath = path.join(OUT_DIR, 'verification-summary.json');
writeFileSync(summaryPath, JSON.stringify(summary, null, 2));
console.log('\n=== SUMMARY ===');
console.log(JSON.stringify(summary, null, 2));
console.log(`\nSummary written to: ${summaryPath}`);
