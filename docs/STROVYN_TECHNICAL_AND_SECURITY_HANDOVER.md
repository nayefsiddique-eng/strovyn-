# STROVYN Painting Co. — Technical, Security & Launch Handover Manual

**Target Domain:** `https://strovyn.com`  
**Hosted Preview:** `https://strovyn-painting-co.netlify.app`  
**Repository:** `nayefsiddique-eng/strovyn-` (`migration/netlify-rehan`)  
**Prepared:** December 2026  

---

## 1. Security Audit & Remediation Evidence

### 1.1 Secrets Scanning (Gitleaks v8.30.1)
- **`src/` & `docs/`:** **0 findings** (`0` secrets).
- **`scripts/`:** **8 findings**, all verified to be **synthetic test fixtures** (`AIzaSyTestQuotedKey1234567890`, `netlify-cron-secret-at-least-24-chars`, and synthetic `eyJhbGci...` test JWTs in `test-ai-studio.mjs`, `test-netlify-resend.mjs`, `test-cms-phase1.mjs`, `test-cms-phase2.mjs`). Zero real credentials exist in the working tree.
- **Git History (`158` commits):** `36` historical findings across old `.open-next/` build artifacts (`27`) and test scripts (`9`). Production keys should be rotated prior to public commercial launch as standard hygiene.
- **Backup Archives (`strovyn-backups/supabase-rc1-20261205/`):** `123` findings representing exported database rows (`staff_invitations`, `staff_users`, `email_notification_outbox`, `quote_requests`, `customer_document_uploads`, `insurance_enquiries`). **Never include `strovyn-backups/` or `.env*` in distributable source archives.**

### 1.2 Dependency Vulnerabilities (`npm audit`)
- **Production Runtime (`npm audit --omit=dev`):** **0 vulnerabilities** (`critical: 0`, `high: 0`, `moderate: 0`, `low: 0`).
- **Development Toolchain (`npm audit`):** `12` dev-only transitive vulnerabilities (`1` high in `tar <=8.0.1`, `11` moderate in `minimatch`/`glob`/`@netlify/*`) nested inside `netlify-cli` (`devDependencies`), not shipped in the Next.js runtime bundle.

### 1.3 Application & Infrastructure Controls
- **HTTP Headers & CSP (`next.config.ts`, `netlify.toml`):** `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`, `Content-Security-Policy` (`frame-ancestors 'self'; object-src 'none'; base-uri 'self'; form-action 'self'`), and `Content-Security-Policy-Report-Only` (updated to allow Google Analytics when `NEXT_PUBLIC_GA_MEASUREMENT_ID` is configured).
- **Admin & Cron Protection:** `/admin/*` and `/api/admin/*` return `X-Robots-Tag: noindex, nofollow, noarchive` and `Cache-Control: private, no-store, no-cache, must-revalidate, max-age=0`; all `/api/admin/*` routes enforce `401` unauthenticated and RBAC role checks (`admin`, `publisher`, `editor`). Cron routes (`/api/cron/*`) enforce `Bearer` secret verification (`401`/`503`).
- **AI Abuse & Timeout Controls:** `/api/ai-assistant` enforces `32 KB` JSON body limit, honeypot field, repetition spam guard, cross-instance rate limiting, conversation history truncation, and Gemini provider timeouts.
- **Upload Security & Malware/Quarantine Assessment:** `/api/upload` enforces `10` uploads / `5 min` per IP, `15 MB` cap, strict magic-byte verification (`JPEG`, `PNG`, `WebP`, `PDF`, `DOC`, `DOCX`), cryptographic random filenames, private Supabase bucket (`customer-documents`), and automatic 2-hour expiry for unclaimed uploads.  
  *Malware Scanning & Quarantine Feasibility:* Netlify serverless functions are ephemeral and cannot run ClamAV locally; if client compliance requires active AV scanning, route uploaded objects to an external scanning webhook (e.g. Cloudflare/AWS S3 + ClamAV or VirusTotal/Cloudmersive API) holding objects in a `quarantine/` prefix until marked clean before linking to staff downloads.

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

---

## 3. External Dependencies & Launch Runbook (Client Action Required)

| Dependency | Exact Action Required |
| :--- | :--- |
| **1. Netlify Credits** | Top up or resolve billing/credits on the `strovyn-painting-co` Netlify team (`https://strovyn-painting-co.netlify.app` currently returns `503` due to credit restriction). Once resolved, trigger one production deploy from `migration/netlify-rehan`. |
| **2. Resend Domain Verification** | Add `strovyn.com` in Resend → *Domains*, publish the generated `SPF` (`TXT`), `DKIM` (`TXT`/`CNAME`), and `DMARC` records in Hostinger DNS, verify status is **Verified**, and set `RESEND_API_KEY` + `RESEND_FROM_EMAIL` (`noreply@strovyn.com` or `enquiries@strovyn.com`) in Netlify production env vars. |
| **3. Supabase Custom SMTP** | In Supabase Dashboard → *Authentication → SMTP Settings*, configure Resend SMTP (`smtp.resend.com`, port `465` or `587`, username `resend`, password `<RESEND_API_KEY>`) so staff invitations and password resets deliver reliably. |
| **4. Hostinger DNS & HTTPS** | Point `strovyn.com` (`A` / `ALIAS` to Netlify load balancer `75.2.60.5`) and `www.strovyn.com` (`CNAME` to `strovyn-painting-co.netlify.app`). Add `strovyn.com` in Netlify → *Domain management* and provision the Let's Encrypt TLS certificate. |
| **5. Google Analytics 4** | Create a GA4 property for `strovyn.com`, copy the Measurement ID (`G-XXXXXXXXXX`), and set `NEXT_PUBLIC_GA_MEASUREMENT_ID` in Netlify production env vars. Conversion events (`generate_lead`, `feedback_submit`) are already wired. |
| **6. Google Search Console** | Add `https://strovyn.com` as a URL-prefix or Domain property in Google Search Console, verify via DNS `TXT` record in Hostinger, and submit `https://strovyn.com/sitemap.xml` once `NEXT_PUBLIC_SITE_URL=https://strovyn.com` and `CONTEXT=production` are active. |

---

## 4. Third-Party Operating Costs (Estimated Monthly Baseline)

| Service | Tier | Estimated Cost | Notes |
| :--- | :--- | :--- | :--- |
| **Netlify** | Free / Pro | \$0 – \$19/mo | Pro recommended for commercial SLA & build minutes |
| **Supabase** | Free / Pro | \$0 – \$25/mo | Pro recommended to prevent free-tier project pausing |
| **Resend** | Free / Pro | \$0 – \$20/mo | Free covers up to 3,000 transactional emails/month |
| **Google Gemini API** | Pay-as-you-go | ~\$1 – \$10/mo | Usage-based for STRO AI & Admin AI Studio |
| **Hostinger Domain (`strovyn.com`)** | Annual | ~\$15 – \$20/yr | Domain registration & DNS |
