import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import vm from 'node:vm';
import { PGlite } from '@electric-sql/pglite';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const sharp = require('sharp');

const REPO_ROOT = path.resolve(import.meta.dirname, '..');
const MIGRATIONS_DIR = path.join(REPO_ROOT, 'supabase', 'migrations');

function transpileTsFile(relPath) {
  const fullPath = path.join(REPO_ROOT, relPath);
  const source = fs.readFileSync(fullPath, 'utf8');
  return ts.transpileModule(source, {
    fileName: fullPath,
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
      strict: true,
    },
  }).outputText;
}

function loadProjectTsModule(relPath, customModules = {}, cache = new Map()) {
  const candidates = [relPath, `${relPath}.ts`, `${relPath}.tsx`, `${relPath}/index.ts`].map((p) =>
    p.replace(/\\/g, '/')
  );
  const resolved = candidates.find((p) => fs.existsSync(path.join(REPO_ROOT, p))) ?? relPath;
  if (cache.has(resolved)) return cache.get(resolved).exports;

  const mod = { exports: {} };
  cache.set(resolved, mod);
  const code = transpileTsFile(resolved);
  const dir = path.dirname(resolved);

  const localRequire = (specifier) => {
    if (Object.prototype.hasOwnProperty.call(customModules, specifier)) {
      return customModules[specifier];
    }
    if (specifier === 'server-only') return {};
    if (specifier.startsWith('@/')) {
      return loadProjectTsModule(`src/${specifier.slice(2)}`, customModules, cache);
    }
    if (specifier.startsWith('./') || specifier.startsWith('../')) {
      const joined = path.posix.normalize(path.posix.join(dir.replace(/\\/g, '/'), specifier));
      return loadProjectTsModule(joined, customModules, cache);
    }
    return require(specifier);
  };

  new vm.Script(`(function(exports, require, module, __filename, __dirname) {\n${code}\n})`, {
    filename: path.join(REPO_ROOT, resolved),
  }).runInThisContext()(
    mod.exports,
    localRequire,
    mod,
    path.join(REPO_ROOT, resolved),
    path.join(REPO_ROOT, dir)
  );
  return mod.exports;
}

async function run() {
  console.log('=== Featured Companies Migration, RLS, RBAC & Upload Test Suite ===');

  // 1. PGlite PostgreSQL Migration & RLS Isolation Verification
  const db = new PGlite();
  await db.exec(`
    CREATE SCHEMA IF NOT EXISTS auth;
    CREATE OR REPLACE FUNCTION auth.uid() RETURNS UUID LANGUAGE sql STABLE AS $$ SELECT NULL::uuid; $$;
    DO $$ BEGIN
      IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN CREATE ROLE anon NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE; END IF;
      IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN CREATE ROLE authenticated NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE; END IF;
      IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'service_role') THEN CREATE ROLE service_role NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE BYPASSRLS; END IF;
    END $$;
    GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
  `);

  const sqlInitial = fs.readFileSync(path.join(MIGRATIONS_DIR, '20261113212535_initial_schema.sql'), 'utf8');
  const sqlEditorial = fs.readFileSync(path.join(MIGRATIONS_DIR, '20261119191815_editorial_cms.sql'), 'utf8');
  const sqlCompanies = fs.readFileSync(path.join(MIGRATIONS_DIR, '20261225010000_featured_companies.sql'), 'utf8');

  await db.exec(sqlInitial);
  await db.exec(sqlEditorial);
  await db.exec(sqlCompanies);
  // Idempotent re-execution must not duplicate seeded rows
  await db.exec(sqlCompanies);

  const seeded = (
    await db.query(`SELECT name, website_url, is_visible, sort_order FROM public.featured_companies ORDER BY sort_order ASC`)
  ).rows;
  assert.equal(seeded.length, 5, 'Should seed exactly 5 default featured companies without duplicates');
  assert.deepEqual(
    seeded.map((r) => r.name),
    ['Master Painters Australia', 'Architecture SA', 'Dulux Trade', 'Haymes Paint', "Porter's Paints"]
  );
  assert.ok(seeded.every((r) => r.is_visible === true));
  console.log('[PASS] Migration idempotently seeds all 5 existing companies in exact order.');

  for (const role of ['anon', 'authenticated']) {
    let denied = false;
    try {
      await db.transaction(async (tx) => {
        await tx.exec(`SET LOCAL ROLE ${role}`);
        await tx.query(`SELECT * FROM public.featured_companies`);
      });
    } catch {
      denied = true;
    }
    assert.equal(denied, true, `Role ${role} must be denied direct SELECT on featured_companies`);
  }
  console.log('[PASS] RLS & REVOKE ALL isolation verified for anon and authenticated roles.');
  await db.close();

  // 2. Service Layer, RBAC, Reorder, Hide/Show & Upload Magic-Byte Validation
  const prevUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const prevSvc = process.env.SUPABASE_SERVICE_ROLE_KEY;
  delete process.env.NEXT_PUBLIC_SUPABASE_URL;
  delete process.env.SUPABASE_SERVICE_ROLE_KEY;

  const storeFile = path.join(REPO_ROOT, '.next', 'local-cms-data', 'featured-companies.json');
  const backupExisted = fs.existsSync(storeFile);
  const backupContent = backupExisted ? fs.readFileSync(storeFile, 'utf8') : null;
  if (fs.existsSync(storeFile)) fs.unlinkSync(storeFile);

  try {
    const svc = loadProjectTsModule('src/lib/cms/featuredCompaniesService.ts', {
      '@/lib/supabase/serviceRole': {
        isServiceRoleConfigured: () => false,
        createServiceRoleClient: () => {
          throw new Error('Not configured in isolated unit mode');
        },
      },
      'next/cache': { revalidatePath: () => {} },
    });

    const editorStaff = {
      id: '11111111-1111-4111-8111-111111111111',
      auth_user_id: '21111111-1111-4111-8111-111111111111',
      email: 'editor@strovyn-qa.invalid',
      full_name: 'QA Editor',
      role: 'editor',
      is_active: true,
      last_login_at: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    const adminStaff = {
      ...editorStaff,
      id: '31111111-1111-4111-8111-111111111111',
      email: 'admin@strovyn-qa.invalid',
      full_name: 'QA Admin',
      role: 'admin',
    };

    const initialVisible = await svc.listVisibleFeaturedCompanies();
    assert.equal(initialVisible.length, 5);

    // Editor cannot directly publish visible company
    await assert.rejects(
      () =>
        svc.createFeaturedCompany(editorStaff, {
          name: 'Unauthorized Direct Visible Co',
          is_visible: true,
          approval_confirmed: true,
        }),
      (err) => err.status === 403
    );

    // Editor creates hidden draft
    const created = await svc.createFeaturedCompany(editorStaff, {
      name: 'Adelaide Coatings Test Co',
      website_url: 'https://adelaide-coatings-qa.example.com.au',
      is_visible: false,
      approval_confirmed: true,
    });
    assert.equal(created.is_visible, false);

    // Reject disguised HTML/SVG upload even if MIME claims image/png
    const fakePng = new File(
      [Buffer.from('<html><script>alert(1)</script></html>')],
      'malicious.png',
      { type: 'image/png' }
    );
    await assert.rejects(
      () => svc.uploadFeaturedCompanyLogo(editorStaff, created.id, fakePng),
      (err) => err.status === 400
    );

    // Upload valid transparent 64x32 PNG logo
    const pngBuf = await sharp({
      create: { width: 64, height: 32, channels: 4, background: { r: 204, g: 0, b: 0, alpha: 0 } },
    })
      .png()
      .toBuffer();
    const validPngFile = new File([pngBuf], 'transparent-logo.png', { type: 'image/png' });
    const withLogo = await svc.uploadFeaturedCompanyLogo(editorStaff, created.id, validPngFile);
    assert.ok(withLogo.logo_url && withLogo.logo_url.startsWith('/api/company-logos/'));

    // Editor cannot toggle visibility or delete; Admin can
    await assert.rejects(
      () => svc.updateFeaturedCompany(editorStaff, created.id, { is_visible: true }),
      (err) => err.status === 403
    );
    const shown = await svc.updateFeaturedCompany(adminStaff, created.id, { is_visible: true });
    assert.equal(shown.is_visible, true);

    const visibleNow = await svc.listVisibleFeaturedCompanies();
    assert.equal(visibleNow.length, 6);
    assert.equal(visibleNow[5].name, 'Adelaide Coatings Test Co');
    assert.equal(visibleNow[5].logoUrl, withLogo.logo_url);

    // Reorder new item to top (index 0)
    const allIds = visibleNow.map((c) => c.id);
    const reorderedIds = [allIds[5], ...allIds.slice(0, 5)];
    await svc.reorderFeaturedCompanies(adminStaff, { orderedIds: reorderedIds });
    const afterReorder = await svc.listVisibleFeaturedCompanies();
    assert.equal(afterReorder[0].name, 'Adelaide Coatings Test Co');

    // Toggle hidden -> excluded from homepage carousel
    await svc.updateFeaturedCompany(adminStaff, created.id, { is_visible: false });
    const afterHide = await svc.listVisibleFeaturedCompanies();
    assert.equal(afterHide.length, 5);
    assert.ok(!afterHide.some((c) => c.id === created.id));

    // Delete test company
    await svc.deleteFeaturedCompany(adminStaff, created.id);
    const finalVisible = await svc.listVisibleFeaturedCompanies();
    assert.equal(finalVisible.length, 5);

    console.log('[PASS] RBAC, transparent PNG upload validation, add/edit/hide/reorder/remove verified.');
    console.log('ALL FEATURED COMPANIES TESTS PASSED');
  } finally {
    if (backupExisted && backupContent !== null) {
      fs.writeFileSync(storeFile, backupContent, 'utf8');
    } else if (fs.existsSync(storeFile)) {
      fs.unlinkSync(storeFile);
    }
    if (prevUrl !== undefined) process.env.NEXT_PUBLIC_SUPABASE_URL = prevUrl;
    if (prevSvc !== undefined) process.env.SUPABASE_SERVICE_ROLE_KEY = prevSvc;
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
