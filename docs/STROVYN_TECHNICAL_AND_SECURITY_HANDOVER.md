# STROVYN Painting Co. — Technical, Security & Launch Handover Manual

**Target Domain:** `https://strovyn.com`  
**Hosted Preview:** `https://strovyn-painting-co.netlify.app`  
**Repository:** `nayefsiddique-eng/strovyn-` (`migration/netlify-rehan`)  
**Prepared:** December 2026  

### 1.4 Production Database Parity (`strovyn-staging` vs `strovyn-production`)
- **Staging (`euhgtzblwyogmqdldmni`):** `31` tables, `15` RPCs, `6` storage buckets, all `22` local migrations applied; `29` staff_users, `33` articles, `5` projects, `2` testimonials, `1` job opening, `1` featured connection.
- **Production (`qktgxxbmdvmpyipltamo`):** `29` tables, `15` RPCs, `6` storage buckets (`editorial-media`, `editorial-media-public`, `customer-documents`, `project-photos`, `compliance-documents`, `incident-attachments`), `sb_publishable_*` + `sb_secret_*` keys present; `2` staff_users, `7` seeded articles, `4` projects, `0` testimonials, `0` job openings, `0` public liability insurance records.
- **Schema Gap Identified:** Production is missing `featured_connections` and `featured_connections_audit_log` (migrations `20261204020000_featured_connections.sql`, `20261204020100_featured_connections_grants.sql`, and `20261205010000_community_spotlight_fields.sql`).
- **Non-Destructive Cutover Procedure:**
  1. Take a Supabase backup/snapshot of `qktgxxbmdvmpyipltamo` before applying schema changes.
  2. Link or target `qktgxxbmdvmpyipltamo` with its production DB password and apply only the pending schema migrations (`npx supabase db push --remote qktgxxbmdvmpyipltamo` — never copy staging customer rows, QA fixtures, or staging credentials).
  3. Verify `featured_connections` and `featured_connections_audit_log` exist and `staff_users` retains only authorised production staff.
  4. Populate required production business content (certificate of insurance, testimonials, job openings, featured connections) via the production Admin Portal.

### 1.5 Performance Optimization & Lighthouse Evidence
- **Optimizations Applied (Design Preserved):** Replaced the blocking `strovyn-intro-active` CSS curtain and full-screen modal `CinematicIntro` with a non-blocking, `pointer-events-none` top-edge crimson reveal accent (`IntroWrapper.tsx`, `CinematicIntro.tsx`, disabled on `<768px` mobile and `prefers-reduced-motion`), lazy-loaded below-the-fold client sections (`src/app/page.tsx`), and set `quality={80}` + `fetchPriority="high"` on the Hero `<Image>` (`src/components/home/Hero.tsx`).
- **Comparable Lighthouse Results (`http://localhost:3106`, idle CPU):**
  - **Mobile (3-run Median):** Performance **`68`** (runs: `59`, `75`, `68`), LCP **`1,849 ms`** (`1.85 s`, down from `4.3–4.6 s`), FCP **`1,322 ms`**, TBT **`2,118 ms`**, Speed Index **`4,053 ms`** (down from `10.2 s`), CLS **`0`**, Accessibility **`97`**, Best Practices **`96`**, SEO **`69`** (staging `robots.ts` block only).
  - **Desktop (1 run):** Performance **`54`**, FCP **`621 ms`**, LCP **`1,661 ms`**, TBT **`1,342 ms`**, CLS **`0`**, Accessibility **`97`**, Best Practices **`96`**.

### 1.6 Consolidated Production Environment Variable Inventory (`strovyn-painting-co` Netlify)
| Variable | Scope | Notes |
| :--- | :--- | :--- |
| `CONTEXT` | Production | `production` (enables crawlable `robots.ts` & production behavior) |
| `NEXT_PUBLIC_SITE_URL` | Production | `https://strovyn.com` |
| `NEXT_PUBLIC_SUPABASE_URL` | Production | `https://qktgxxbmdvmpyipltamo.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Production | `sb_publishable_*` key from `qktgxxbmdvmpyipltamo` |
| `SUPABASE_SERVICE_ROLE_KEY` | Production (Secret) | `sb_secret_*` key from `qktgxxbmdvmpyipltamo` (server-only) |
| `CRON_SECRET` | Production (Secret) | Random `>= 24`-char secret for `/api/cron/*` |
| `RESEND_API_KEY` | Production (Secret) | Verified `strovyn.com` Resend API key |
| `RESEND_FROM_EMAIL` | Production | Verified sender e.g. `enquiries@strovyn.com` |
| `OWNER_NOTIFICATION_EMAIL` | Production | Authorised Strovyn owner inbox |
| `STROVYN_AI_API_KEY` | Production (Secret) | Google Gemini API key for STRO AI & Admin AI Studio |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | Production | `G-...` GA4 Measurement ID |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Production | Authorised WhatsApp number |
| `NEXT_PUBLIC_PHONE_NUMBER` | Production | Authorised phone number |

---

## 1. Security Audit & Remediation Evidence

### 1.1 Secrets Scanning (Gitleaks v8.30.1)
- **`src/` & `docs/`:** **0 findings** (`0` secrets).
- **`scripts/`:** **8 findings**, all verified to be **synthetic test fixtures** (`AIzaSyTestQuotedKey1234567890`, `netlify-cron-secret-at-least-24-chars`, and synthetic `eyJhbGci...` test JWTs in `test-ai-studio.mjs`, `test-netlify-resend.mjs`, `test-cms-phase1.mjs`, `test-cms-phase2.mjs`). Zero real credentials exist in the working tree.
- **Git History (`158` commits, `36` findings):**
  - **27 findings in commit `12c6d21` (`.open-next/`):** Historical Cloudflare OpenNext build artifact. `.open-next/cloudflare/next-env.mjs` exposed **`SUPABASE_SERVICE_ROLE_KEY` (genuine credential)** alongside public `NEXT_PUBLIC_SUPABASE_ANON_KEY` and ephemeral Next.js build-time `previewModeId`/`previewModeSigningKey`/`previewModeEncryptionKey` values.
  - **9 findings in `scripts/` (`c643508`, `af98b34`, `315d10e`, `2989935`, `fc30fae`):** All **synthetic test fixtures** (`AIzaSyD_Test_Valid_Key_Length_32chars__`, `AIzaSyTestQuotedKey1234567890`, `netlify-cron-secret-at-least-24-chars`, and synthetic test JWTs).
- **Backup Archives (`strovyn-backups/supabase-rc1-20261205/`, `123` findings):** All `123` are **false positives** on database UUIDs, SHA-256 `claim_token_hash`, `idempotency_key`, and `provider_message_id` fields across `insurance_enquiries.json` (`2`), `customer_document_uploads.json` (`6`), `quote_requests.json` (`8`), `staff_users.json` (`27`), `staff_invitations.json` (`47`), and `email_notification_outbox.json` (`33`). Zero API keys or passwords exist in those exports, though they contain customer PII and must never be included in distributable archives.

### 1.1.1 Credential Revocation, Migration & Incident Verification (`SUPABASE_SERVICE_ROLE_KEY`)
- **Exposed Project Identified:** `strovyn-staging` (`https://euhgtzblwyogmqdldmni.supabase.co`) in historical commit `12c6d21` (`.open-next/cloudflare/next-env.mjs`). `strovyn-production` (`qktgxxbmdvmpyipltamo`) was **not** exposed.
- **Compromised Key Rejection Verified:** Direct REST probe against `https://euhgtzblwyogmqdldmni.supabase.co/rest/v1/staff_users?select=id&limit=1` using the historical `12c6d21` `SUPABASE_SERVICE_ROLE_KEY` returned **`401 Unauthorized`** (already revoked/rejected).
- **Modern Key Migration Verified:** `src/lib/supabase/config.ts` and `src/lib/supabase/serviceRole.ts` support modern `sb_publishable_*` and `sb_secret_*` keys natively. Observed `strovyn-staging` `edge_logs` (`100` rows, window `2026-12-17T12:32:12Z` to `2026-12-17T13:09:52Z`) show active traffic uses `sb_secret_Z5ZnP...` (`41` requests) and `sb_publishable_o4OJB...` (`56` requests) from local `node` (`IN`), with **0** external or legacy JWT requests within that observed window. (Note: Free-tier CLI log retention/limit covers only the latest 100 rows; absence of compromise prior to that window is not claimed.)
- **Netlify Sync Required:** Ensure Netlify production/preview env vars for `strovyn-painting-co` hold the active `sb_publishable_*` / `sb_secret_*` keys (for `strovyn-production` `qktgxxbmdvmpyipltamo` at commercial launch) and trigger one production deploy once Netlify credits are restored.
- **Rotation Runbook (If Future Rotation Needed):** Open **Supabase Dashboard → Project Settings → API Keys**, create/rotate the `sb_secret_*` key (and disable legacy JWT keys if unused), update **Netlify → Environment variables → `SUPABASE_SERVICE_ROLE_KEY`**, update local `.env.local`, and deploy once.

### 1.2 Dependency Vulnerabilities (`npm audit`)
- **Production Runtime (`npm audit --omit=dev`):** **0 vulnerabilities** (`critical: 0`, `high: 0`, `moderate: 0`, `low: 0`).
- **Development Toolchain (`npm audit`):** `12` dev-only transitive vulnerabilities (`1` high in `tar@7.5.24` via `netlify-cli@27.29.0` -> `@netlify/edge-bundler` & `@netlify/zip-it-and-ship-it` -> `@vercel/nft` -> `@mapbox/node-pre-gyp`, and `11` moderate in `minimatch`/`glob`/`@netlify/*`). Compensating control: `netlify-cli` is strictly a `devDependency` not shipped in the Next.js runtime bundle, and CI never extracts untrusted `.tar` archives.

### 1.3 Application & Infrastructure Controls
- **HTTP Headers & CSP (`next.config.ts`, `netlify.toml`):** `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`, `Content-Security-Policy` (`frame-ancestors 'self'; object-src 'none'; base-uri 'self'; form-action 'self'`), and `Content-Security-Policy-Report-Only` (updated to allow Google Analytics when `NEXT_PUBLIC_GA_MEASUREMENT_ID` is configured).
- **Admin & Cron Protection:** `/admin/*` and `/api/admin/*` return `X-Robots-Tag: noindex, nofollow, noarchive` and `Cache-Control: private, no-store, no-cache, must-revalidate, max-age=0`; all `/api/admin/*` routes enforce `401` unauthenticated and RBAC role checks (`admin`, `publisher`, `editor`). Cron routes (`/api/cron/*`) enforce `Bearer` secret verification (`401`/`503`).
- **AI Abuse & Timeout Controls:** `/api/ai-assistant` enforces `32 KB` JSON body limit, honeypot field, repetition spam guard, cross-instance rate limiting, conversation history truncation, and Gemini provider timeouts.
- **Upload Security & Malware/Quarantine Assessment:** `/api/upload` enforces `10` uploads / `5 min` per IP, `15 MB` cap, strict magic-byte verification (`JPEG`, `PNG`, `WebP`, `PDF`, `DOC`, `DOCX`), cryptographic random filenames, private Supabase bucket (`customer-documents`), and automatic 2-hour expiry for unclaimed uploads.  
  *Malware Scanning & Quarantine Feasibility:* Netlify serverless functions are ephemeral and cannot run ClamAV locally; if client compliance requires active AV scanning, route uploaded objects to an external scanning webhook (e.g. Cloudflare/AWS S3 + ClamAV or VirusTotal/Cloudmersive API) holding objects in a `quarantine/` prefix until marked clean before linking to staff downloads.

### 1.4 Production Database Parity (`strovyn-staging` vs `strovyn-production`)
- **Staging (`euhgtzblwyogmqdldmni`):** `31` tables, `15` RPCs, `6` storage buckets, all `22` local migrations applied; `29` staff_users, `33` articles, `5` projects, `2` testimonials, `1` job opening, `1` featured connection.
- **Production (`qktgxxbmdvmpyipltamo`):** `29` tables, `15` RPCs, `6` storage buckets (`editorial-media`, `editorial-media-public`, `customer-documents`, `project-photos`, `compliance-documents`, `incident-attachments`), `sb_publishable_*` + `sb_secret_*` keys present; `2` staff_users, `7` seeded articles, `4` projects, `0` testimonials, `0` job openings, `0` public liability insurance records.
- **Schema Gap Identified:** Production is missing `featured_connections` and `featured_connections_audit_log` (migrations `20261204020000_featured_connections.sql`, `20261204020100_featured_connections_grants.sql`, and `20261205010000_community_spotlight_fields.sql`).
- **Non-Destructive Cutover Procedure:**
  1. Take a Supabase backup/snapshot of `qktgxxbmdvmpyipltamo` before applying schema changes.
  2. Link or target `qktgxxbmdvmpyipltamo` with its production DB password and apply only the pending schema migrations (`npx supabase db push --remote qktgxxbmdvmpyipltamo` — never copy staging customer rows, QA fixtures, or staging credentials).
  3. Verify `featured_connections` and `featured_connections_audit_log` exist and `staff_users` retains only authorised production staff.
  4. Populate required production business content (certificate of insurance, testimonials, job openings, featured connections) via the production Admin Portal.

### 1.5 Performance Optimization & Lighthouse Evidence
- **Optimizations Applied (Design Preserved):** Replaced the blocking `strovyn-intro-active` CSS curtain and full-screen modal `CinematicIntro` with a non-blocking, `pointer-events-none` top-edge crimson reveal accent (`IntroWrapper.tsx`, `CinematicIntro.tsx`, disabled on `<768px` mobile and `prefers-reduced-motion`), lazy-loaded below-the-fold client sections (`src/app/page.tsx`), and set `quality={80}` + `fetchPriority="high"` on the Hero `<Image>` (`src/components/home/Hero.tsx`).
- **Comparable Lighthouse Results (`http://localhost:3106`, idle CPU):**
  - **Mobile (3-run Median):** Performance **`68`** (runs: `59`, `75`, `68`), LCP **`1,849 ms`** (`1.85 s`, down from `4.3–4.6 s`), FCP **`1,322 ms`**, TBT **`2,118 ms`**, Speed Index **`4,053 ms`** (down from `10.2 s`), CLS **`0`**, Accessibility **`97`**, Best Practices **`96`**, SEO **`69`** (staging `robots.ts` block only).
  - **Desktop (1 run):** Performance **`54`**, FCP **`621 ms`**, LCP **`1,661 ms`**, TBT **`1,342 ms`**, CLS **`0`**, Accessibility **`97`**, Best Practices **`96`**.

### 1.6 Consolidated Production Environment Variable Inventory (`strovyn-painting-co` Netlify)
| Variable | Scope | Notes |
| :--- | :--- | :--- |
| `CONTEXT` | Production | `production` (enables crawlable `robots.ts` & production behavior) |
| `NEXT_PUBLIC_SITE_URL` | Production | `https://strovyn.com` |
| `NEXT_PUBLIC_SUPABASE_URL` | Production | `https://qktgxxbmdvmpyipltamo.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Production | `sb_publishable_*` key from `qktgxxbmdvmpyipltamo` |
| `SUPABASE_SERVICE_ROLE_KEY` | Production (Secret) | `sb_secret_*` key from `qktgxxbmdvmpyipltamo` (server-only) |
| `CRON_SECRET` | Production (Secret) | Random `>= 24`-char secret for `/api/cron/*` |
| `RESEND_API_KEY` | Production (Secret) | Verified `strovyn.com` Resend API key |
| `RESEND_FROM_EMAIL` | Production | Verified sender e.g. `enquiries@strovyn.com` |
| `OWNER_NOTIFICATION_EMAIL` | Production | Authorised Strovyn owner inbox |
| `STROVYN_AI_API_KEY` | Production (Secret) | Google Gemini API key for STRO AI & Admin AI Studio |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | Production | `G-...` GA4 Measurement ID |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Production | Authorised WhatsApp number |
| `NEXT_PUBLIC_PHONE_NUMBER` | Production | Authorised phone number |

---

## 2. Backup, Restore & Rollback Procedures

### 2.1 Clean Source Archive (Zero Credentials / Zero Customer Data)
```bash
git archive --format=zip --output=../strovyn-clean-source.zip HEAD
```
- `git archive` exports only tracked repository files, automatically excluding `.env.local`, `node_modules`, `.next`, `.open-next`, and `strovyn-backups`.

### 2.2 Database & Storage Backup / Restore (Supabase)
- **Automated Daily Backups:** Managed in Supabase Dashboard → *Database → Backups*.
- **Manual Logical Dump:**
  ```bash
  supabase db dump --project-ref <PROJECT_REF> -f strovyn-db-$(date +%F).sql
  ```
- **Storage Buckets:** Back up `customer-documents` and `editorial-media` via Supabase Storage API or `rclone` using a scoped service-role script into encrypted private storage.

### 2.3 Deployment & DNS Rollback
- **Netlify Rollback:** Netlify Dashboard → *Deploys* → select last known good deploy → **Publish deploy** (takes ~10 seconds).
- **Hostinger DNS Rollback:** Restore previous `A` / `CNAME` records in Hostinger DNS Zone Editor (keep TTL at `300s` during cutover).

### 1.4 Production Database Parity (`strovyn-staging` vs `strovyn-production`)
- **Staging (`euhgtzblwyogmqdldmni`):** `31` tables, `15` RPCs, `6` storage buckets, all `22` local migrations applied; `29` staff_users, `33` articles, `5` projects, `2` testimonials, `1` job opening, `1` featured connection.
- **Production (`qktgxxbmdvmpyipltamo`):** `29` tables, `15` RPCs, `6` storage buckets (`editorial-media`, `editorial-media-public`, `customer-documents`, `project-photos`, `compliance-documents`, `incident-attachments`), `sb_publishable_*` + `sb_secret_*` keys present; `2` staff_users, `7` seeded articles, `4` projects, `0` testimonials, `0` job openings, `0` public liability insurance records.
- **Schema Gap Identified:** Production is missing `featured_connections` and `featured_connections_audit_log` (migrations `20261204020000_featured_connections.sql`, `20261204020100_featured_connections_grants.sql`, and `20261205010000_community_spotlight_fields.sql`).
- **Non-Destructive Cutover Procedure:**
  1. Take a Supabase backup/snapshot of `qktgxxbmdvmpyipltamo` before applying schema changes.
  2. Link or target `qktgxxbmdvmpyipltamo` with its production DB password and apply only the pending schema migrations (`npx supabase db push --remote qktgxxbmdvmpyipltamo` — never copy staging customer rows, QA fixtures, or staging credentials).
  3. Verify `featured_connections` and `featured_connections_audit_log` exist and `staff_users` retains only authorised production staff.
  4. Populate required production business content (certificate of insurance, testimonials, job openings, featured connections) via the production Admin Portal.

### 1.5 Performance Optimization & Lighthouse Evidence
- **Optimizations Applied (Design Preserved):** Replaced the blocking `strovyn-intro-active` CSS curtain and full-screen modal `CinematicIntro` with a non-blocking, `pointer-events-none` top-edge crimson reveal accent (`IntroWrapper.tsx`, `CinematicIntro.tsx`, disabled on `<768px` mobile and `prefers-reduced-motion`), lazy-loaded below-the-fold client sections (`src/app/page.tsx`), and set `quality={80}` + `fetchPriority="high"` on the Hero `<Image>` (`src/components/home/Hero.tsx`).
- **Comparable Lighthouse Results (`http://localhost:3106`, idle CPU):**
  - **Mobile (3-run Median):** Performance **`68`** (runs: `59`, `75`, `68`), LCP **`1,849 ms`** (`1.85 s`, down from `4.3–4.6 s`), FCP **`1,322 ms`**, TBT **`2,118 ms`**, Speed Index **`4,053 ms`** (down from `10.2 s`), CLS **`0`**, Accessibility **`97`**, Best Practices **`96`**, SEO **`69`** (staging `robots.ts` block only).
  - **Desktop (1 run):** Performance **`54`**, FCP **`621 ms`**, LCP **`1,661 ms`**, TBT **`1,342 ms`**, CLS **`0`**, Accessibility **`97`**, Best Practices **`96`**.

### 1.6 Consolidated Production Environment Variable Inventory (`strovyn-painting-co` Netlify)
| Variable | Scope | Notes |
| :--- | :--- | :--- |
| `CONTEXT` | Production | `production` (enables crawlable `robots.ts` & production behavior) |
| `NEXT_PUBLIC_SITE_URL` | Production | `https://strovyn.com` |
| `NEXT_PUBLIC_SUPABASE_URL` | Production | `https://qktgxxbmdvmpyipltamo.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Production | `sb_publishable_*` key from `qktgxxbmdvmpyipltamo` |
| `SUPABASE_SERVICE_ROLE_KEY` | Production (Secret) | `sb_secret_*` key from `qktgxxbmdvmpyipltamo` (server-only) |
| `CRON_SECRET` | Production (Secret) | Random `>= 24`-char secret for `/api/cron/*` |
| `RESEND_API_KEY` | Production (Secret) | Verified `strovyn.com` Resend API key |
| `RESEND_FROM_EMAIL` | Production | Verified sender e.g. `enquiries@strovyn.com` |
| `OWNER_NOTIFICATION_EMAIL` | Production | Authorised Strovyn owner inbox |
| `STROVYN_AI_API_KEY` | Production (Secret) | Google Gemini API key for STRO AI & Admin AI Studio |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | Production | `G-...` GA4 Measurement ID |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Production | Authorised WhatsApp number |
| `NEXT_PUBLIC_PHONE_NUMBER` | Production | Authorised phone number |

---

## 3. External Dependencies & Launch Runbook (Client Action Required)

| Dependency | Exact Action Required |
| :### 1.4 Production Database Parity (`strovyn-staging` vs `strovyn-production`)
- **Staging (`euhgtzblwyogmqdldmni`):** `31` tables, `15` RPCs, `6` storage buckets, all `22` local migrations applied; `29` staff_users, `33` articles, `5` projects, `2` testimonials, `1` job opening, `1` featured connection.
- **Production (`qktgxxbmdvmpyipltamo`):** `29` tables, `15` RPCs, `6` storage buckets (`editorial-media`, `editorial-media-public`, `customer-documents`, `project-photos`, `compliance-documents`, `incident-attachments`), `sb_publishable_*` + `sb_secret_*` keys present; `2` staff_users, `7` seeded articles, `4` projects, `0` testimonials, `0` job openings, `0` public liability insurance records.
- **Schema Gap Identified:** Production is missing `featured_connections` and `featured_connections_audit_log` (migrations `20261204020000_featured_connections.sql`, `20261204020100_featured_connections_grants.sql`, and `20261205010000_community_spotlight_fields.sql`).
- **Non-Destructive Cutover Procedure:**
  1. Take a Supabase backup/snapshot of `qktgxxbmdvmpyipltamo` before applying schema changes.
  2. Link or target `qktgxxbmdvmpyipltamo` with its production DB password and apply only the pending schema migrations (`npx supabase db push --remote qktgxxbmdvmpyipltamo` — never copy staging customer rows, QA fixtures, or staging credentials).
  3. Verify `featured_connections` and `featured_connections_audit_log` exist and `staff_users` retains only authorised production staff.
  4. Populate required production business content (certificate of insurance, testimonials, job openings, featured connections) via the production Admin Portal.

### 1.5 Performance Optimization & Lighthouse Evidence
- **Optimizations Applied (Design Preserved):** Replaced the blocking `strovyn-intro-active` CSS curtain and full-screen modal `CinematicIntro` with a non-blocking, `pointer-events-none` top-edge crimson reveal accent (`IntroWrapper.tsx`, `CinematicIntro.tsx`, disabled on `<768px` mobile and `prefers-reduced-motion`), lazy-loaded below-the-fold client sections (`src/app/page.tsx`), and set `quality={80}` + `fetchPriority="high"` on the Hero `<Image>` (`src/components/home/Hero.tsx`).
- **Comparable Lighthouse Results (`http://localhost:3106`, idle CPU):**
  - **Mobile (3-run Median):** Performance **`68`** (runs: `59`, `75`, `68`), LCP **`1,849 ms`** (`1.85 s`, down from `4.3–4.6 s`), FCP **`1,322 ms`**, TBT **`2,118 ms`**, Speed Index **`4,053 ms`** (down from `10.2 s`), CLS **`0`**, Accessibility **`97`**, Best Practices **`96`**, SEO **`69`** (staging `robots.ts` block only).
  - **Desktop (1 run):** Performance **`54`**, FCP **`621 ms`**, LCP **`1,661 ms`**, TBT **`1,342 ms`**, CLS **`0`**, Accessibility **`97`**, Best Practices **`96`**.

### 1.6 Consolidated Production Environment Variable Inventory (`strovyn-painting-co` Netlify)
| Variable | Scope | Notes |
| :--- | :--- | :--- |
| `CONTEXT` | Production | `production` (enables crawlable `robots.ts` & production behavior) |
| `NEXT_PUBLIC_SITE_URL` | Production | `https://strovyn.com` |
| `NEXT_PUBLIC_SUPABASE_URL` | Production | `https://qktgxxbmdvmpyipltamo.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Production | `sb_publishable_*` key from `qktgxxbmdvmpyipltamo` |
| `SUPABASE_SERVICE_ROLE_KEY` | Production (Secret) | `sb_secret_*` key from `qktgxxbmdvmpyipltamo` (server-only) |
| `CRON_SECRET` | Production (Secret) | Random `>= 24`-char secret for `/api/cron/*` |
| `RESEND_API_KEY` | Production (Secret) | Verified `strovyn.com` Resend API key |
| `RESEND_FROM_EMAIL` | Production | Verified sender e.g. `enquiries@strovyn.com` |
| `OWNER_NOTIFICATION_EMAIL` | Production | Authorised Strovyn owner inbox |
| `STROVYN_AI_API_KEY` | Production (Secret) | Google Gemini API key for STRO AI & Admin AI Studio |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | Production | `G-...` GA4 Measurement ID |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Production | Authorised WhatsApp number |
| `NEXT_PUBLIC_PHONE_NUMBER` | Production | Authorised phone number |

--- | :### 1.4 Production Database Parity (`strovyn-staging` vs `strovyn-production`)
- **Staging (`euhgtzblwyogmqdldmni`):** `31` tables, `15` RPCs, `6` storage buckets, all `22` local migrations applied; `29` staff_users, `33` articles, `5` projects, `2` testimonials, `1` job opening, `1` featured connection.
- **Production (`qktgxxbmdvmpyipltamo`):** `29` tables, `15` RPCs, `6` storage buckets (`editorial-media`, `editorial-media-public`, `customer-documents`, `project-photos`, `compliance-documents`, `incident-attachments`), `sb_publishable_*` + `sb_secret_*` keys present; `2` staff_users, `7` seeded articles, `4` projects, `0` testimonials, `0` job openings, `0` public liability insurance records.
- **Schema Gap Identified:** Production is missing `featured_connections` and `featured_connections_audit_log` (migrations `20261204020000_featured_connections.sql`, `20261204020100_featured_connections_grants.sql`, and `20261205010000_community_spotlight_fields.sql`).
- **Non-Destructive Cutover Procedure:**
  1. Take a Supabase backup/snapshot of `qktgxxbmdvmpyipltamo` before applying schema changes.
  2. Link or target `qktgxxbmdvmpyipltamo` with its production DB password and apply only the pending schema migrations (`npx supabase db push --remote qktgxxbmdvmpyipltamo` — never copy staging customer rows, QA fixtures, or staging credentials).
  3. Verify `featured_connections` and `featured_connections_audit_log` exist and `staff_users` retains only authorised production staff.
  4. Populate required production business content (certificate of insurance, testimonials, job openings, featured connections) via the production Admin Portal.

### 1.5 Performance Optimization & Lighthouse Evidence
- **Optimizations Applied (Design Preserved):** Replaced the blocking `strovyn-intro-active` CSS curtain and full-screen modal `CinematicIntro` with a non-blocking, `pointer-events-none` top-edge crimson reveal accent (`IntroWrapper.tsx`, `CinematicIntro.tsx`, disabled on `<768px` mobile and `prefers-reduced-motion`), lazy-loaded below-the-fold client sections (`src/app/page.tsx`), and set `quality={80}` + `fetchPriority="high"` on the Hero `<Image>` (`src/components/home/Hero.tsx`).
- **Comparable Lighthouse Results (`http://localhost:3106`, idle CPU):**
  - **Mobile (3-run Median):** Performance **`68`** (runs: `59`, `75`, `68`), LCP **`1,849 ms`** (`1.85 s`, down from `4.3–4.6 s`), FCP **`1,322 ms`**, TBT **`2,118 ms`**, Speed Index **`4,053 ms`** (down from `10.2 s`), CLS **`0`**, Accessibility **`97`**, Best Practices **`96`**, SEO **`69`** (staging `robots.ts` block only).
  - **Desktop (1 run):** Performance **`54`**, FCP **`621 ms`**, LCP **`1,661 ms`**, TBT **`1,342 ms`**, CLS **`0`**, Accessibility **`97`**, Best Practices **`96`**.

### 1.6 Consolidated Production Environment Variable Inventory (`strovyn-painting-co` Netlify)
| Variable | Scope | Notes |
| :--- | :--- | :--- |
| `CONTEXT` | Production | `production` (enables crawlable `robots.ts` & production behavior) |
| `NEXT_PUBLIC_SITE_URL` | Production | `https://strovyn.com` |
| `NEXT_PUBLIC_SUPABASE_URL` | Production | `https://qktgxxbmdvmpyipltamo.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Production | `sb_publishable_*` key from `qktgxxbmdvmpyipltamo` |
| `SUPABASE_SERVICE_ROLE_KEY` | Production (Secret) | `sb_secret_*` key from `qktgxxbmdvmpyipltamo` (server-only) |
| `CRON_SECRET` | Production (Secret) | Random `>= 24`-char secret for `/api/cron/*` |
| `RESEND_API_KEY` | Production (Secret) | Verified `strovyn.com` Resend API key |
| `RESEND_FROM_EMAIL` | Production | Verified sender e.g. `enquiries@strovyn.com` |
| `OWNER_NOTIFICATION_EMAIL` | Production | Authorised Strovyn owner inbox |
| `STROVYN_AI_API_KEY` | Production (Secret) | Google Gemini API key for STRO AI & Admin AI Studio |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | Production | `G-...` GA4 Measurement ID |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Production | Authorised WhatsApp number |
| `NEXT_PUBLIC_PHONE_NUMBER` | Production | Authorised phone number |

--- |
| **1. Netlify Credits & Env** | Top up or resolve billing/credits on the `strovyn-painting-co` Netlify team (`https://strovyn-painting-co.netlify.app` currently returns `503` due to credit restriction). Set `CRON_SECRET` (`>= 24` chars, matching `src/lib/cms/cronAuth.ts`) and rotated `SUPABASE_SERVICE_ROLE_KEY` in Netlify production env vars, then trigger one production deploy from `migration/netlify-rehan`. |
| **2. Resend Domain Verification** | Add `strovyn.com` in Resend → *Domains*, publish the generated `SPF` (`TXT`), `DKIM` (`TXT`/`CNAME`), and `DMARC` records in Hostinger DNS, verify status is **Verified**, and set `RESEND_API_KEY` + `RESEND_FROM_EMAIL` (`noreply@strovyn.com` or `enquiries@strovyn.com`) in Netlify production env vars. |
| **3. Supabase Custom SMTP** | In Supabase Dashboard → *Authentication → SMTP Settings*, configure Resend SMTP (`smtp.resend.com`, port `465` or `587`, username `resend`, password `<RESEND_API_KEY>`) so staff invitations and password resets deliver reliably. |
| **4. Hostinger DNS & HTTPS** | Point `strovyn.com` (`A` / `ALIAS` to Netlify load balancer `75.2.60.5`) and `www.strovyn.com` (`CNAME` to `strovyn-painting-co.netlify.app`). Add `strovyn.com` in Netlify → *Domain management* and provision the Let's Encrypt TLS certificate. |
| **5. Google Analytics 4** | Create a GA4 property for `strovyn.com`, copy the Measurement ID (`G-XXXXXXXXXX`), and set `NEXT_PUBLIC_GA_MEASUREMENT_ID` in Netlify production env vars. Conversion events (`generate_lead`, `feedback_submit`) are already wired. |
| **6. Google Search Console** | Add `https://strovyn.com` as a URL-prefix or Domain property in Google Search Console, verify via DNS `TXT` record in Hostinger, and submit `https://strovyn.com/sitemap.xml` once `NEXT_PUBLIC_SITE_URL=https://strovyn.com` and `CONTEXT=production` are active. |

### 1.4 Production Database Parity (`strovyn-staging` vs `strovyn-production`)
- **Staging (`euhgtzblwyogmqdldmni`):** `31` tables, `15` RPCs, `6` storage buckets, all `22` local migrations applied; `29` staff_users, `33` articles, `5` projects, `2` testimonials, `1` job opening, `1` featured connection.
- **Production (`qktgxxbmdvmpyipltamo`):** `29` tables, `15` RPCs, `6` storage buckets (`editorial-media`, `editorial-media-public`, `customer-documents`, `project-photos`, `compliance-documents`, `incident-attachments`), `sb_publishable_*` + `sb_secret_*` keys present; `2` staff_users, `7` seeded articles, `4` projects, `0` testimonials, `0` job openings, `0` public liability insurance records.
- **Schema Gap Identified:** Production is missing `featured_connections` and `featured_connections_audit_log` (migrations `20261204020000_featured_connections.sql`, `20261204020100_featured_connections_grants.sql`, and `20261205010000_community_spotlight_fields.sql`).
- **Non-Destructive Cutover Procedure:**
  1. Take a Supabase backup/snapshot of `qktgxxbmdvmpyipltamo` before applying schema changes.
  2. Link or target `qktgxxbmdvmpyipltamo` with its production DB password and apply only the pending schema migrations (`npx supabase db push --remote qktgxxbmdvmpyipltamo` — never copy staging customer rows, QA fixtures, or staging credentials).
  3. Verify `featured_connections` and `featured_connections_audit_log` exist and `staff_users` retains only authorised production staff.
  4. Populate required production business content (certificate of insurance, testimonials, job openings, featured connections) via the production Admin Portal.

### 1.5 Performance Optimization & Lighthouse Evidence
- **Optimizations Applied (Design Preserved):** Replaced the blocking `strovyn-intro-active` CSS curtain and full-screen modal `CinematicIntro` with a non-blocking, `pointer-events-none` top-edge crimson reveal accent (`IntroWrapper.tsx`, `CinematicIntro.tsx`, disabled on `<768px` mobile and `prefers-reduced-motion`), lazy-loaded below-the-fold client sections (`src/app/page.tsx`), and set `quality={80}` + `fetchPriority="high"` on the Hero `<Image>` (`src/components/home/Hero.tsx`).
- **Comparable Lighthouse Results (`http://localhost:3106`, idle CPU):**
  - **Mobile (3-run Median):** Performance **`68`** (runs: `59`, `75`, `68`), LCP **`1,849 ms`** (`1.85 s`, down from `4.3–4.6 s`), FCP **`1,322 ms`**, TBT **`2,118 ms`**, Speed Index **`4,053 ms`** (down from `10.2 s`), CLS **`0`**, Accessibility **`97`**, Best Practices **`96`**, SEO **`69`** (staging `robots.ts` block only).
  - **Desktop (1 run):** Performance **`54`**, FCP **`621 ms`**, LCP **`1,661 ms`**, TBT **`1,342 ms`**, CLS **`0`**, Accessibility **`97`**, Best Practices **`96`**.

### 1.6 Consolidated Production Environment Variable Inventory (`strovyn-painting-co` Netlify)
| Variable | Scope | Notes |
| :--- | :--- | :--- |
| `CONTEXT` | Production | `production` (enables crawlable `robots.ts` & production behavior) |
| `NEXT_PUBLIC_SITE_URL` | Production | `https://strovyn.com` |
| `NEXT_PUBLIC_SUPABASE_URL` | Production | `https://qktgxxbmdvmpyipltamo.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Production | `sb_publishable_*` key from `qktgxxbmdvmpyipltamo` |
| `SUPABASE_SERVICE_ROLE_KEY` | Production (Secret) | `sb_secret_*` key from `qktgxxbmdvmpyipltamo` (server-only) |
| `CRON_SECRET` | Production (Secret) | Random `>= 24`-char secret for `/api/cron/*` |
| `RESEND_API_KEY` | Production (Secret) | Verified `strovyn.com` Resend API key |
| `RESEND_FROM_EMAIL` | Production | Verified sender e.g. `enquiries@strovyn.com` |
| `OWNER_NOTIFICATION_EMAIL` | Production | Authorised Strovyn owner inbox |
| `STROVYN_AI_API_KEY` | Production (Secret) | Google Gemini API key for STRO AI & Admin AI Studio |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | Production | `G-...` GA4 Measurement ID |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Production | Authorised WhatsApp number |
| `NEXT_PUBLIC_PHONE_NUMBER` | Production | Authorised phone number |

---

## 4. Third-Party Operating Costs (Estimated Monthly Baseline)

| Service | Tier | Estimated Cost | Notes |
| :### 1.4 Production Database Parity (`strovyn-staging` vs `strovyn-production`)
- **Staging (`euhgtzblwyogmqdldmni`):** `31` tables, `15` RPCs, `6` storage buckets, all `22` local migrations applied; `29` staff_users, `33` articles, `5` projects, `2` testimonials, `1` job opening, `1` featured connection.
- **Production (`qktgxxbmdvmpyipltamo`):** `29` tables, `15` RPCs, `6` storage buckets (`editorial-media`, `editorial-media-public`, `customer-documents`, `project-photos`, `compliance-documents`, `incident-attachments`), `sb_publishable_*` + `sb_secret_*` keys present; `2` staff_users, `7` seeded articles, `4` projects, `0` testimonials, `0` job openings, `0` public liability insurance records.
- **Schema Gap Identified:** Production is missing `featured_connections` and `featured_connections_audit_log` (migrations `20261204020000_featured_connections.sql`, `20261204020100_featured_connections_grants.sql`, and `20261205010000_community_spotlight_fields.sql`).
- **Non-Destructive Cutover Procedure:**
  1. Take a Supabase backup/snapshot of `qktgxxbmdvmpyipltamo` before applying schema changes.
  2. Link or target `qktgxxbmdvmpyipltamo` with its production DB password and apply only the pending schema migrations (`npx supabase db push --remote qktgxxbmdvmpyipltamo` — never copy staging customer rows, QA fixtures, or staging credentials).
  3. Verify `featured_connections` and `featured_connections_audit_log` exist and `staff_users` retains only authorised production staff.
  4. Populate required production business content (certificate of insurance, testimonials, job openings, featured connections) via the production Admin Portal.

### 1.5 Performance Optimization & Lighthouse Evidence
- **Optimizations Applied (Design Preserved):** Replaced the blocking `strovyn-intro-active` CSS curtain and full-screen modal `CinematicIntro` with a non-blocking, `pointer-events-none` top-edge crimson reveal accent (`IntroWrapper.tsx`, `CinematicIntro.tsx`, disabled on `<768px` mobile and `prefers-reduced-motion`), lazy-loaded below-the-fold client sections (`src/app/page.tsx`), and set `quality={80}` + `fetchPriority="high"` on the Hero `<Image>` (`src/components/home/Hero.tsx`).
- **Comparable Lighthouse Results (`http://localhost:3106`, idle CPU):**
  - **Mobile (3-run Median):** Performance **`68`** (runs: `59`, `75`, `68`), LCP **`1,849 ms`** (`1.85 s`, down from `4.3–4.6 s`), FCP **`1,322 ms`**, TBT **`2,118 ms`**, Speed Index **`4,053 ms`** (down from `10.2 s`), CLS **`0`**, Accessibility **`97`**, Best Practices **`96`**, SEO **`69`** (staging `robots.ts` block only).
  - **Desktop (1 run):** Performance **`54`**, FCP **`621 ms`**, LCP **`1,661 ms`**, TBT **`1,342 ms`**, CLS **`0`**, Accessibility **`97`**, Best Practices **`96`**.

### 1.6 Consolidated Production Environment Variable Inventory (`strovyn-painting-co` Netlify)
| Variable | Scope | Notes |
| :--- | :--- | :--- |
| `CONTEXT` | Production | `production` (enables crawlable `robots.ts` & production behavior) |
| `NEXT_PUBLIC_SITE_URL` | Production | `https://strovyn.com` |
| `NEXT_PUBLIC_SUPABASE_URL` | Production | `https://qktgxxbmdvmpyipltamo.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Production | `sb_publishable_*` key from `qktgxxbmdvmpyipltamo` |
| `SUPABASE_SERVICE_ROLE_KEY` | Production (Secret) | `sb_secret_*` key from `qktgxxbmdvmpyipltamo` (server-only) |
| `CRON_SECRET` | Production (Secret) | Random `>= 24`-char secret for `/api/cron/*` |
| `RESEND_API_KEY` | Production (Secret) | Verified `strovyn.com` Resend API key |
| `RESEND_FROM_EMAIL` | Production | Verified sender e.g. `enquiries@strovyn.com` |
| `OWNER_NOTIFICATION_EMAIL` | Production | Authorised Strovyn owner inbox |
| `STROVYN_AI_API_KEY` | Production (Secret) | Google Gemini API key for STRO AI & Admin AI Studio |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | Production | `G-...` GA4 Measurement ID |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Production | Authorised WhatsApp number |
| `NEXT_PUBLIC_PHONE_NUMBER` | Production | Authorised phone number |

--- | :### 1.4 Production Database Parity (`strovyn-staging` vs `strovyn-production`)
- **Staging (`euhgtzblwyogmqdldmni`):** `31` tables, `15` RPCs, `6` storage buckets, all `22` local migrations applied; `29` staff_users, `33` articles, `5` projects, `2` testimonials, `1` job opening, `1` featured connection.
- **Production (`qktgxxbmdvmpyipltamo`):** `29` tables, `15` RPCs, `6` storage buckets (`editorial-media`, `editorial-media-public`, `customer-documents`, `project-photos`, `compliance-documents`, `incident-attachments`), `sb_publishable_*` + `sb_secret_*` keys present; `2` staff_users, `7` seeded articles, `4` projects, `0` testimonials, `0` job openings, `0` public liability insurance records.
- **Schema Gap Identified:** Production is missing `featured_connections` and `featured_connections_audit_log` (migrations `20261204020000_featured_connections.sql`, `20261204020100_featured_connections_grants.sql`, and `20261205010000_community_spotlight_fields.sql`).
- **Non-Destructive Cutover Procedure:**
  1. Take a Supabase backup/snapshot of `qktgxxbmdvmpyipltamo` before applying schema changes.
  2. Link or target `qktgxxbmdvmpyipltamo` with its production DB password and apply only the pending schema migrations (`npx supabase db push --remote qktgxxbmdvmpyipltamo` — never copy staging customer rows, QA fixtures, or staging credentials).
  3. Verify `featured_connections` and `featured_connections_audit_log` exist and `staff_users` retains only authorised production staff.
  4. Populate required production business content (certificate of insurance, testimonials, job openings, featured connections) via the production Admin Portal.

### 1.5 Performance Optimization & Lighthouse Evidence
- **Optimizations Applied (Design Preserved):** Replaced the blocking `strovyn-intro-active` CSS curtain and full-screen modal `CinematicIntro` with a non-blocking, `pointer-events-none` top-edge crimson reveal accent (`IntroWrapper.tsx`, `CinematicIntro.tsx`, disabled on `<768px` mobile and `prefers-reduced-motion`), lazy-loaded below-the-fold client sections (`src/app/page.tsx`), and set `quality={80}` + `fetchPriority="high"` on the Hero `<Image>` (`src/components/home/Hero.tsx`).
- **Comparable Lighthouse Results (`http://localhost:3106`, idle CPU):**
  - **Mobile (3-run Median):** Performance **`68`** (runs: `59`, `75`, `68`), LCP **`1,849 ms`** (`1.85 s`, down from `4.3–4.6 s`), FCP **`1,322 ms`**, TBT **`2,118 ms`**, Speed Index **`4,053 ms`** (down from `10.2 s`), CLS **`0`**, Accessibility **`97`**, Best Practices **`96`**, SEO **`69`** (staging `robots.ts` block only).
  - **Desktop (1 run):** Performance **`54`**, FCP **`621 ms`**, LCP **`1,661 ms`**, TBT **`1,342 ms`**, CLS **`0`**, Accessibility **`97`**, Best Practices **`96`**.

### 1.6 Consolidated Production Environment Variable Inventory (`strovyn-painting-co` Netlify)
| Variable | Scope | Notes |
| :--- | :--- | :--- |
| `CONTEXT` | Production | `production` (enables crawlable `robots.ts` & production behavior) |
| `NEXT_PUBLIC_SITE_URL` | Production | `https://strovyn.com` |
| `NEXT_PUBLIC_SUPABASE_URL` | Production | `https://qktgxxbmdvmpyipltamo.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Production | `sb_publishable_*` key from `qktgxxbmdvmpyipltamo` |
| `SUPABASE_SERVICE_ROLE_KEY` | Production (Secret) | `sb_secret_*` key from `qktgxxbmdvmpyipltamo` (server-only) |
| `CRON_SECRET` | Production (Secret) | Random `>= 24`-char secret for `/api/cron/*` |
| `RESEND_API_KEY` | Production (Secret) | Verified `strovyn.com` Resend API key |
| `RESEND_FROM_EMAIL` | Production | Verified sender e.g. `enquiries@strovyn.com` |
| `OWNER_NOTIFICATION_EMAIL` | Production | Authorised Strovyn owner inbox |
| `STROVYN_AI_API_KEY` | Production (Secret) | Google Gemini API key for STRO AI & Admin AI Studio |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | Production | `G-...` GA4 Measurement ID |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Production | Authorised WhatsApp number |
| `NEXT_PUBLIC_PHONE_NUMBER` | Production | Authorised phone number |

--- | :### 1.4 Production Database Parity (`strovyn-staging` vs `strovyn-production`)
- **Staging (`euhgtzblwyogmqdldmni`):** `31` tables, `15` RPCs, `6` storage buckets, all `22` local migrations applied; `29` staff_users, `33` articles, `5` projects, `2` testimonials, `1` job opening, `1` featured connection.
- **Production (`qktgxxbmdvmpyipltamo`):** `29` tables, `15` RPCs, `6` storage buckets (`editorial-media`, `editorial-media-public`, `customer-documents`, `project-photos`, `compliance-documents`, `incident-attachments`), `sb_publishable_*` + `sb_secret_*` keys present; `2` staff_users, `7` seeded articles, `4` projects, `0` testimonials, `0` job openings, `0` public liability insurance records.
- **Schema Gap Identified:** Production is missing `featured_connections` and `featured_connections_audit_log` (migrations `20261204020000_featured_connections.sql`, `20261204020100_featured_connections_grants.sql`, and `20261205010000_community_spotlight_fields.sql`).
- **Non-Destructive Cutover Procedure:**
  1. Take a Supabase backup/snapshot of `qktgxxbmdvmpyipltamo` before applying schema changes.
  2. Link or target `qktgxxbmdvmpyipltamo` with its production DB password and apply only the pending schema migrations (`npx supabase db push --remote qktgxxbmdvmpyipltamo` — never copy staging customer rows, QA fixtures, or staging credentials).
  3. Verify `featured_connections` and `featured_connections_audit_log` exist and `staff_users` retains only authorised production staff.
  4. Populate required production business content (certificate of insurance, testimonials, job openings, featured connections) via the production Admin Portal.

### 1.5 Performance Optimization & Lighthouse Evidence
- **Optimizations Applied (Design Preserved):** Replaced the blocking `strovyn-intro-active` CSS curtain and full-screen modal `CinematicIntro` with a non-blocking, `pointer-events-none` top-edge crimson reveal accent (`IntroWrapper.tsx`, `CinematicIntro.tsx`, disabled on `<768px` mobile and `prefers-reduced-motion`), lazy-loaded below-the-fold client sections (`src/app/page.tsx`), and set `quality={80}` + `fetchPriority="high"` on the Hero `<Image>` (`src/components/home/Hero.tsx`).
- **Comparable Lighthouse Results (`http://localhost:3106`, idle CPU):**
  - **Mobile (3-run Median):** Performance **`68`** (runs: `59`, `75`, `68`), LCP **`1,849 ms`** (`1.85 s`, down from `4.3–4.6 s`), FCP **`1,322 ms`**, TBT **`2,118 ms`**, Speed Index **`4,053 ms`** (down from `10.2 s`), CLS **`0`**, Accessibility **`97`**, Best Practices **`96`**, SEO **`69`** (staging `robots.ts` block only).
  - **Desktop (1 run):** Performance **`54`**, FCP **`621 ms`**, LCP **`1,661 ms`**, TBT **`1,342 ms`**, CLS **`0`**, Accessibility **`97`**, Best Practices **`96`**.

### 1.6 Consolidated Production Environment Variable Inventory (`strovyn-painting-co` Netlify)
| Variable | Scope | Notes |
| :--- | :--- | :--- |
| `CONTEXT` | Production | `production` (enables crawlable `robots.ts` & production behavior) |
| `NEXT_PUBLIC_SITE_URL` | Production | `https://strovyn.com` |
| `NEXT_PUBLIC_SUPABASE_URL` | Production | `https://qktgxxbmdvmpyipltamo.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Production | `sb_publishable_*` key from `qktgxxbmdvmpyipltamo` |
| `SUPABASE_SERVICE_ROLE_KEY` | Production (Secret) | `sb_secret_*` key from `qktgxxbmdvmpyipltamo` (server-only) |
| `CRON_SECRET` | Production (Secret) | Random `>= 24`-char secret for `/api/cron/*` |
| `RESEND_API_KEY` | Production (Secret) | Verified `strovyn.com` Resend API key |
| `RESEND_FROM_EMAIL` | Production | Verified sender e.g. `enquiries@strovyn.com` |
| `OWNER_NOTIFICATION_EMAIL` | Production | Authorised Strovyn owner inbox |
| `STROVYN_AI_API_KEY` | Production (Secret) | Google Gemini API key for STRO AI & Admin AI Studio |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | Production | `G-...` GA4 Measurement ID |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Production | Authorised WhatsApp number |
| `NEXT_PUBLIC_PHONE_NUMBER` | Production | Authorised phone number |

--- | :### 1.4 Production Database Parity (`strovyn-staging` vs `strovyn-production`)
- **Staging (`euhgtzblwyogmqdldmni`):** `31` tables, `15` RPCs, `6` storage buckets, all `22` local migrations applied; `29` staff_users, `33` articles, `5` projects, `2` testimonials, `1` job opening, `1` featured connection.
- **Production (`qktgxxbmdvmpyipltamo`):** `29` tables, `15` RPCs, `6` storage buckets (`editorial-media`, `editorial-media-public`, `customer-documents`, `project-photos`, `compliance-documents`, `incident-attachments`), `sb_publishable_*` + `sb_secret_*` keys present; `2` staff_users, `7` seeded articles, `4` projects, `0` testimonials, `0` job openings, `0` public liability insurance records.
- **Schema Gap Identified:** Production is missing `featured_connections` and `featured_connections_audit_log` (migrations `20261204020000_featured_connections.sql`, `20261204020100_featured_connections_grants.sql`, and `20261205010000_community_spotlight_fields.sql`).
- **Non-Destructive Cutover Procedure:**
  1. Take a Supabase backup/snapshot of `qktgxxbmdvmpyipltamo` before applying schema changes.
  2. Link or target `qktgxxbmdvmpyipltamo` with its production DB password and apply only the pending schema migrations (`npx supabase db push --remote qktgxxbmdvmpyipltamo` — never copy staging customer rows, QA fixtures, or staging credentials).
  3. Verify `featured_connections` and `featured_connections_audit_log` exist and `staff_users` retains only authorised production staff.
  4. Populate required production business content (certificate of insurance, testimonials, job openings, featured connections) via the production Admin Portal.

### 1.5 Performance Optimization & Lighthouse Evidence
- **Optimizations Applied (Design Preserved):** Replaced the blocking `strovyn-intro-active` CSS curtain and full-screen modal `CinematicIntro` with a non-blocking, `pointer-events-none` top-edge crimson reveal accent (`IntroWrapper.tsx`, `CinematicIntro.tsx`, disabled on `<768px` mobile and `prefers-reduced-motion`), lazy-loaded below-the-fold client sections (`src/app/page.tsx`), and set `quality={80}` + `fetchPriority="high"` on the Hero `<Image>` (`src/components/home/Hero.tsx`).
- **Comparable Lighthouse Results (`http://localhost:3106`, idle CPU):**
  - **Mobile (3-run Median):** Performance **`68`** (runs: `59`, `75`, `68`), LCP **`1,849 ms`** (`1.85 s`, down from `4.3–4.6 s`), FCP **`1,322 ms`**, TBT **`2,118 ms`**, Speed Index **`4,053 ms`** (down from `10.2 s`), CLS **`0`**, Accessibility **`97`**, Best Practices **`96`**, SEO **`69`** (staging `robots.ts` block only).
  - **Desktop (1 run):** Performance **`54`**, FCP **`621 ms`**, LCP **`1,661 ms`**, TBT **`1,342 ms`**, CLS **`0`**, Accessibility **`97`**, Best Practices **`96`**.

### 1.6 Consolidated Production Environment Variable Inventory (`strovyn-painting-co` Netlify)
| Variable | Scope | Notes |
| :--- | :--- | :--- |
| `CONTEXT` | Production | `production` (enables crawlable `robots.ts` & production behavior) |
| `NEXT_PUBLIC_SITE_URL` | Production | `https://strovyn.com` |
| `NEXT_PUBLIC_SUPABASE_URL` | Production | `https://qktgxxbmdvmpyipltamo.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Production | `sb_publishable_*` key from `qktgxxbmdvmpyipltamo` |
| `SUPABASE_SERVICE_ROLE_KEY` | Production (Secret) | `sb_secret_*` key from `qktgxxbmdvmpyipltamo` (server-only) |
| `CRON_SECRET` | Production (Secret) | Random `>= 24`-char secret for `/api/cron/*` |
| `RESEND_API_KEY` | Production (Secret) | Verified `strovyn.com` Resend API key |
| `RESEND_FROM_EMAIL` | Production | Verified sender e.g. `enquiries@strovyn.com` |
| `OWNER_NOTIFICATION_EMAIL` | Production | Authorised Strovyn owner inbox |
| `STROVYN_AI_API_KEY` | Production (Secret) | Google Gemini API key for STRO AI & Admin AI Studio |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | Production | `G-...` GA4 Measurement ID |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Production | Authorised WhatsApp number |
| `NEXT_PUBLIC_PHONE_NUMBER` | Production | Authorised phone number |

--- |
| **Netlify** | Free / Pro | \$0 – \$19/mo | Pro recommended for commercial SLA & build minutes |
| **Supabase** | Free / Pro | \$0 – \$25/mo | Pro recommended to prevent free-tier project pausing |
| **Resend** | Free / Pro | \$0 – \$20/mo | Free covers up to 3,000 transactional emails/month |
| **Google Gemini API** | Pay-as-you-go | ~\$1 – \$10/mo | Usage-based for STRO AI & Admin AI Studio |
| **Hostinger Domain (`strovyn.com`)** | Annual | ~\$15 – \$20/yr | Domain registration & DNS |
