# STROVYN — Business CMS Feature Parity Audit

**Reference Branch:** `main`  
**Audited Branch:** `local/parity-and-light-mode-audit` (from `design/strovyn-official-brand-blend`)  
**Structural Diff:** `git diff --name-status main..HEAD -- src/components/cms src/app/admin` confirmed only `src/components/cms/AdminOverviewDashboard.tsx` changed (adding `Recent Activity`).

| # | CMS Module | Route | Auth & RBAC | Parity vs `main` | Verification Evidence |
|---|---|---|---|---|---|
| 1 | **Business Dashboard** | `/admin` | `editor`, `publisher`, `admin` | Full parity + `Recent Activity` feed | `test:cms-stage1` + live inspect |
| 2 | **Articles & Insights** | `/admin/insights` | `editor` (draft/review), `publisher`/`admin` (approve/publish/archive) | 100% parity | `test:cms-stage1..4`, `test:cms-phase2` |
| 3 | **Projects & Portfolio** | `/admin/projects` | `editor`, `publisher`, `admin` | 100% parity | `test-business-cms-phase-a-b.mjs`, `test:cms-hardening` |
| 4 | **Testimonials** | `/admin/testimonials` | `editor`, `publisher`, `admin` | 100% parity | `test-business-cms-phase-c.mjs` |
| 5 | **Careers** | `/admin/careers` | `editor`, `publisher`, `admin` | 100% parity | `test-business-cms-phase-d.mjs` |
| 6 | **Quote Requests** | `/admin/quotes` | `publisher`, `admin` | 100% parity | `test-business-cms-phase-e.mjs` + Playwright E2E |
| 7 | **Job Applications** | `/admin/applications` | `publisher`, `admin` | 100% parity | `test-business-cms-phase-e.mjs` |
| 8 | **Customer Feedback** | `/admin/feedback` | `publisher`, `admin` | 100% parity | `test-business-cms-phase-c.mjs` & `phase-e.mjs` |
| 9 | **Media Library** | `/admin/photos` | `publisher`, `admin` | 100% parity | `test:cms-phase2`, `test-business-cms-phase-a-b.mjs` |
| 10 | **AI Content Studio** | `/admin/ai-studio` | `editor`, `publisher`, `admin` | 100% parity (Modes A–D, quota, draft save, no auto-publish) | `test-ai-studio.mjs` (16/16), `test-business-cms-phase-f.mjs` |
| 11 | **Historical Insurance** | `/admin/insurance` | `admin` only | 100% parity (public intake retired) | `test-insurance-enquiries.mjs` |
| 12 | **Staff & Onboarding** | `/admin/staff`, `/admin/activate` | `admin` only | 100% parity (invite-only, recovery, deactivation) | `test-staging-auth-flows.mjs` |

## Provider Blocker Note (AI Content Studio)
Live AI generation in AI Content Studio requires `STROVYN_AI_API_KEY` or `GEMINI_API_KEY` in the runtime environment. Without live credentials, the workspace cleanly reports an unavailable provider status (`503`) rather than fabricating outputs.
