# STROVYN — Full Visual Staff Portal & Business CMS Acceptance Report

**Local Branch:** `local/parity-and-light-mode-audit`  
**Local Checkpoint:** `f90a6d4`  
**Local Preview URL:** `http://127.0.0.1:3106`  
**HTML Screenshot Gallery:** `docs/audits/screenshots/cms-visual-acceptance/index.html`  
**Screenshots Directory:** `docs/audits/screenshots/cms-visual-acceptance/`  
**Environment:** Configured Staging Supabase (Zero production DB changes, zero GitHub push, zero Netlify deploy)

---

## 1. Staff Sign In & Access Control Verification

| Check | Tested Action | Expected Result | Actual Result | Status | Evidence |
|---|---|---|---|---|---|
| **Desktop Login** | Visit `/admin` at `1440×900` signed out | `Staff Sign In` card renders cleanly | Rendered `Staff Sign In` with email, password, Forgot Password, Activate Invitation | **PASS** | `auth-desktop-login.png` |
| **Mobile Login** | Visit `/admin` at `390×844` signed out | Responsive sign-in card, 0 overflow | Rendered cleanly with 0 horizontal overflow | **PASS** | `auth-mobile-login.png` |
| **Empty-Field Validation** | Click `Sign In` with empty fields | Validation alert / blocks sign-in | Blocked submission | **PASS** | `auth-empty-validation.png` |
| **Password Visibility Toggle** | Click `Show password` eye toggle | Input `type` switches `password` → `text` | Switched cleanly (`passwordToggleWorked: true`) | **PASS** | Automated assertion |
| **Invalid Credentials** | Submit invalid email + password | Error alert shown without crash | `[role="alert"]` displayed (`invalidCredentialsRejected: true`) | **PASS** | `auth-invalid-credentials.png` |
| **Password Recovery** | Click `Forgot Password` | Prompts for email or sends recovery notice | Handled gracefully (`recoveryTriggered: true`) | **PASS** | `auth-password-recovery.png` |
| **Protected Route Gate** | Visit `/admin/quotes` signed out | Redirects/renders `Staff Sign In` gate | Rendered `Staff Sign In`, zero private data exposed | **PASS** | Automated assertion |
| **Access-Denied State** | Sign in as temporary `editor`, visit `/admin/staff` | `Editorial Access Denied` (`INSUFFICIENT_ROLE`) | Rendered `Editorial Access Denied` for `staff:manage` | **PASS** | `auth-access-denied-editor.png` |
| **Authorised Admin Login & Logout** | Sign in as temporary `admin`, later click `Sign Out` | Enters Dashboard; `Sign Out` returns to `Staff Sign In` | Entered Dashboard; `Sign Out` revoked session | **PASS** | `auth-success-dashboard.png` |

---

## 2. Module-by-Module CMS Visual & Functional Results (Desktop `1440×900` & Mobile `390×844`)

| # | Module | Route | Desktop | Mobile | Overflow (D/M) | Status | Screenshots |
|---|---|---|---|---|---|---|---|
| 1 | **Dashboard** | `/admin` | 200 OK, counters, Needs Attention, Quick Actions, Recent Activity | 200 OK, horizontal nav + stacked cards | `false` / `false` | **PASS** | `mod-overview-desktop.png`, `mod-overview-mobile.png` |
| 2 | **Articles** | `/admin/insights` | 200 OK, queue, search, status tabs, New Article modal | 200 OK | `false` / `false` | **PASS** | `mod-articles-desktop.png`, `mod-articles-mobile.png` |
| 3 | **Projects** | `/admin/projects` | 200 OK, search, visibility filter, New Project | 200 OK | `false` / `false` | **PASS** | `mod-projects-desktop.png`, `mod-projects-mobile.png` |
| 4 | **Testimonials** | `/admin/testimonials` | 200 OK, moderation & featured ordering | 200 OK | `false` / `false` | **PASS** | `mod-testimonials-desktop.png`, `mod-testimonials-mobile.png` |
| 5 | **Careers** | `/admin/careers` | 200 OK, vacancy management | 200 OK | `false` / `false` | **PASS** | `mod-careers-desktop.png`, `mod-careers-mobile.png` |
| 6 | **Quote Requests** | `/admin/quotes` | 200 OK, inbound quotes queue & details | 200 OK | `false` / `false` | **PASS** | `mod-quotes-desktop.png`, `mod-quotes-mobile.png` |
| 7 | **Job Applications** | `/admin/applications` | 200 OK, candidate submissions & private CVs | 200 OK | `false` / `false` | **PASS** | `mod-applications-desktop.png`, `mod-applications-mobile.png` |
| 8 | **Customer Feedback** | `/admin/feedback` | 200 OK, triage & testimonial promotion | 200 OK | `false` / `false` | **PASS** | `mod-feedback-desktop.png`, `mod-feedback-mobile.png` |
| 9 | **Media Library** | `/admin/photos` | 200 OK, portfolio photo overrides | 200 OK | `false` / `false` | **PASS** | `mod-photos-desktop.png`, `mod-photos-mobile.png` |
| 10 | **AI Content Studio** | `/admin/ai-studio` | 200 OK, 4 mode tabs & controls | 200 OK | `false` / `false` | **PASS (UI) / BLOCKED (Live Gen)** | `mod-ai-studio-desktop.png`, `mod-ai-studio-mobile.png` |
| 11 | **Historical Insurance** | `/admin/insurance` | 200 OK, admin-only policy/enquiry workspace | 200 OK | `false` / `false` | **PASS** | `mod-insurance-desktop.png`, `mod-insurance-mobile.png` |
| 12 | **Staff Management** | `/admin/staff` | 200 OK, staff directory & invite controls | 200 OK | `false` / `false` | **PASS** | `mod-staff-desktop.png`, `mod-staff-mobile.png` |

---

## 3. AI Content Studio Mode-by-Mode Results (`/admin/ai-studio`)
- **A. AI Article Writer:** UI, inputs & Generate button verified (`ai-mode-a.png`). Live generation: **BLOCKED** (no `STROVYN_AI_API_KEY` / `GEMINI_API_KEY` configured in local env).
- **B. Project Description Assistant:** UI, inputs & Generate button verified (`ai-mode-b.png`). Live generation: **BLOCKED** (missing provider key).
- **C. AI SEO Assistant:** UI, inputs & Generate button verified (`ai-mode-c.png`). Live generation: **BLOCKED** (missing provider key).
- **D. Social Content Assistant:** UI, inputs & Generate button verified (`ai-mode-d.png`). Live generation: **BLOCKED** (missing provider key).

---

## 4. End-to-End Staging Workflows (All Cleaned Up)
- **Project Workflow:** Created disposable project (`a5ea88d0-08c5-4265-a25e-5ee8f06a99f8`), published, verified HTTP `200` on public `/projects/[slug]`, and deleted disposable row. **PASS**
- **Article Workflow:** Created disposable article (`393b2eb7-6f25-44bb-8d6a-0c874fa62a7d`), transitioned `draft → review → approved → published`, verified HTTP `200` on public `/insights/[slug]`, and deleted disposable rows. **PASS**
- **Enquiry Workflow:** Submitted quote (`f4565a15-2b1e-4ad4-b1c2-5ee083bb7608`) via `/api/quotes`, verified visible in `/admin/quotes`, and deleted disposable row. **PASS**
- **Staff & Logout Workflow:** Verified temporary admin in `/admin/staff`, signed out cleanly to `Staff Sign In`, and removed temporary staging accounts. **PASS**

---

## 5. Defects & Blockers
- **Defects Discovered:** None across UI rendering, mobile overflow (`0` across all 12 modules), RBAC isolation, or persistence.
- **External Configuration Blocker:** Live AI generation in AI Content Studio requires `STROVYN_AI_API_KEY` or `GEMINI_API_KEY` in runtime environment variables.
