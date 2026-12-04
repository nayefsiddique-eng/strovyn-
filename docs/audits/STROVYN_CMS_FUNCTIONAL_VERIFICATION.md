# STROVYN — CMS Functional & Security Verification Report

**Local Branch:** `local/parity-and-light-mode-audit`  
**Local Server:** `http://localhost:3106`

## Browser Functional Workflows (`verify-desktop-final.mjs`)
- **W1 (Homepage → Desktop Hamburger → Staff Portal → `/admin`):** **PASS** (`staff-login.png`)
- **W2 (Staff Sign In → CMS Dashboard & Sidebar):** **PASS** (`cms-dashboard-sidebar.png`)
- **W3 (Articles Editor):** Verified in `run-cms-visual-acceptance.mjs` + `test:cms-stage2` (`articles-editor.png`); note `verify-desktop-final.mjs` draft button selector matched a secondary control, so W3 relies on the dedicated `stage2` + `run-cms-visual-acceptance.mjs` pass.
- **W4 (Careers Editor `/admin/careers/new`):** **PASS** (`careers-editor.png`) + `test-business-cms-phase-d.mjs`
- **W5 (Projects Management `/admin/projects`):** **PASS** (`projects-management.png`) + `test-business-cms-phase-a-b.mjs`
- **W6 (AI Content Studio Modes A–D):** **PASS** (`ai-studio-a.png` .. `ai-studio-d.png`) + live Gemini (`gemini-2.5-flash`) verified across all 4 modes
- **W7 (Media Library `/admin/photos`):** **PASS** (`media-library.png`)
- **W8 (Quote Requests `/admin/quotes`):** **PASS** (submitted quote persisted & rendered in CMS, cleaned up)
- **W9 (Logout → Protected Route `/admin/quotes` Denied):** **PASS**
- **W10 (Wall Colour Visualiser `/visualiser`):** **PASS** (`248` colours, `WALL 1`–`WALL 4`)
- **W11 (STRO AI Live Query):** **PASS** (`gemini-2.5-flash` reply rendered cleanly)
- **Editor RBAC Negative Check (`/admin/staff`):** **PASS** (`Editorial Access Denied`)

## Security & Regression Suites
- `npm run test:cms` (PGlite RLS, RBAC, 108-case transition matrix, private bucket isolation, zero secrets in 48 client chunks): **PASS**
- `node scripts/test-ai-studio.mjs`: **PASS (16/16)**
- `node scripts/test-stro-formatting.mjs`: **PASS (17/17)**
- `node scripts/test-staging-auth-flows.mjs`: **PASS**
