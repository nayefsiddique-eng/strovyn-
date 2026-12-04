# STROVYN Painting Co. — Client Handover & Operations Guide

**Release Candidate Branch:** `local/parity-and-light-mode-audit` (Local Commit `e943675`)  
**Stack:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, Supabase (Auth, Postgres, Storage), Resend, Gemini AI, Netlify.

---

## 1. Customer-Facing Feature Inventory
- **Header & Mobile Drawer:** 7-link desktop nav (`Home`, `Services`, `Our Work`, `Visualiser`, `About`, `Insights`, `Contact`), `ThemeToggle` (Light/Dark persisted to `strovyn-theme`), `Get a Quote` CTA; 8-item mobile drawer (`Home` → `Careers`) plus separated `For Strovyn Staff → Staff Portal` utility link.
- **Public Routes:** `/`, `/services`, `/services/[slug]`, `/projects`, `/projects/[slug]`, `/about`, `/insights`, `/insights/[slug]`, `/careers`, `/contact`, `/feedback`, `/visualiser`.
- **Wall Colour Visualiser (`/visualiser`):** 248 illustrative colours across 24 families, 4 independent wall regions, Smart Fill (`+ Add` / `− Subtract`), Brush/Eraser, Undo/Redo, Before/After slider, PNG export, and local browser photo processing (no automatic server upload).
- **STRO AI Assistant:** Customer-facing finish, colour, and preparation assistant with guided `Quote Brief` submission (`/api/quotes` + `Idempotency-Key`), WhatsApp handoff (`+61 406 646 061`), and strict pricing/licensing/insurance refusal guardrails.

---

## 2. Business CMS User Guide (`/admin`)
Access via Footer **FOR STROVYN STAFF → Staff Portal → Sign In** or mobile drawer **For Strovyn Staff → Staff Portal**.

### Staff Login & Onboarding
1. **Invitation-Only Onboarding:** Admins invite staff in `/admin/staff`; invited users open their activation link (`/admin/activate`), set a ≥12-character password, and are enrolled in `staff_users`.
2. **Sign In & Recovery:** Staff sign in with email/password (`StaffSignInCard`), can toggle password visibility, request password resets (`Forgot Password`), or update passwords from the workspace header (`Change Password`).
3. **Roles (RBAC):**
   - `editor`: Create/edit drafts and submit for review (`Articles`, `Projects`, `Testimonials`, `Careers`, `AI Content Studio`).
   - `publisher`: Approve, publish, unpublish, and manage `Quote Requests`, `Job Applications`, `Customer Feedback`, and `Media Library`.
   - `admin`: Full access including `Staff & Onboarding` (role changes, deactivation) and `Historical Insurance Administration`.

### Core CMS Workflows
- **Project Publishing (`/admin/projects`):** Create project → upload gallery & before/after images → preview → set visibility to `Published` → syncs to `/projects` and homepage `SelectedWorkShowcase`.
- **Article Publishing (`/admin/insights`):** Create draft (manually or via AI Studio) → `Submit for Review` → Publisher/Admin `Approve` → `Publish` (or schedule) → syncs to `/insights`.
- **Quote Management (`/admin/quotes`):** Review inbound enquiries (from `/#quote`, `/contact`, and STRO `Quote Brief`), inspect private attachments via signed server routes, update status (`pending` → `reviewed` → `quoted` → `closed`), and add internal notes.
- **AI Content Studio (`/admin/ai-studio`):** 4 modes (`AI Article Writer`, `Project Description Assistant`, `AI SEO Assistant`, `Social Content Assistant`). Generates editable drafts only — human approval is mandatory before publishing.

---

## 3. Environment Configuration Checklist (Production Cutover)
Before deploying to production, verify these environment variables in Netlify / hosting:
- `NEXT_PUBLIC_SUPABASE_URL` & `NEXT_PUBLIC_SUPABASE_ANON_KEY` (Production Supabase project)
- `SUPABASE_SERVICE_ROLE_KEY` (**server-only**, never expose with `NEXT_PUBLIC_`)
- `NEXT_PUBLIC_SITE_URL` (`https://strovynpaints.com` or canonical production domain)
- `STROVYN_AI_API_KEY` or `GEMINI_API_KEY` (for live STRO AI & AI Content Studio)
- `RESEND_API_KEY` & `RESEND_FROM_EMAIL` (verified sending domain for quote/application alerts)
- `CRON_SECRET` (for scheduled publishing, email outbox, and upload cleanup functions)
- `STROVYN_DESIGN_PREVIEW` (`false` or unset in production so live AI and forms are active)

---

## 4. Backup, Recovery & Third-Party Dependencies
- **Database & Storage:** Hosted on Supabase Postgres + private Storage buckets (`customer-documents`, editorial media). Enable daily automated Supabase backups / Point-in-Time Recovery (PITR) before production launch.
- **Third-Party Services:** Supabase (Auth/DB/Storage), Netlify (hosting & scheduled functions), Google Gemini API (STRO AI & AI Studio), Resend (transactional email).
- **Known Limitations:**
  - Wall Colour Visualiser uses client-side heuristic colour/luminance segmentation; sharp shadows or low-contrast trim may require Brush/Eraser refinement.
  - Public Liability Insurance & ABN (`50 847 246 528` / `M ISLAM & A SYED`) remain unpublished until a current Certificate of Currency is verified and uploaded.
  - Built-in Supabase Auth mailer enforces `2 emails/hour` without custom SMTP.

---

## 5. Final QA Evidence Summary
- `npx tsc --noEmit`, `npm run lint`, `npm run build`: Passed (`0` errors)
- `npm run test:cms` (all 8 suites), `test-ai-studio.mjs` (`16/16`), `test-stro-formatting.mjs` (`17/17`), `test-staging-auth-flows.mjs`: Passed
- Multi-viewport Light & Dark Playwright QA (`320`–`1920px`): Passed (`0` horizontal overflow, `0` console errors)
