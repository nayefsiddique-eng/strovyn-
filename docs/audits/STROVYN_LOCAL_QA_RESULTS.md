# STROVYN — Local Quality Assurance Results

**Branch:** `local/parity-and-light-mode-audit` (Local Only — NOT pushed, NOT deployed)  
**Test Date:** 2026-12-03

## Build & Static Checks
- `npx tsc --noEmit`: Passed (`exit code 0`)
- `npm run lint`: Passed (`exit code 0`)
- `npm run build`: Passed (`exit code 0`, 68 static/SSG/dynamic routes)

## Automated CMS, AI & Auth Suites
- `npm run test:cms` (`test:cms-db`, `test:cms-rbac`, `test:cms-phase2`, `test:cms-hardening`, `test:cms-stage1..4`): Passed (`exit code 0`)
- `node scripts/test-ai-studio.mjs`: Passed (`16/16`)
- `node scripts/test-stro-formatting.mjs`: Passed (`17/17`)
- `node scripts/test-staging-auth-flows.mjs`: Passed (`exit code 0`)

## 8-Viewport Local Playwright QA (`docs/audits/local_qa_report.json`)
Tested in **both Light Mode and Dark Mode** across `320×700`, `360×800`, `390×844`, `430×932`, `768×1024`, `1280×800`, `1440×900`, `1920×1080`:
- Horizontal overflow: `false` across all 16 viewport/theme runs
- Header CTA right edge (`ctaRight <= viewportWidth`): `304px` (`320`), `344px` (`360`), `374px` (`390`), `414px` (`430`), `744px` (`768`), `1168px` (`1280`), `1328px` (`1440`), `1568px` (`1920`)
- Sticky/fixed header top during `scrollY=500`: `0` across all 16 runs
- Console / runtime errors: `0`
- Public routes (`/`, `/services`, `/projects`, `/visualiser`, `/about`, `/insights`, `/careers`, `/contact`): all HTTP `200`, zero overflow
- Visualiser (`/visualiser`): `248` colours, `WALL 1`–`WALL 4`, footer link visible
- Staff Portal: Footer `Staff Portal → Sign In` visible and navigates to `/admin` (`Staff Sign In`); mobile drawer includes separated `For Strovyn Staff` → `Staff Portal`
- STRO AI (mobile `390×844`): Visualiser query answered, Quote Brief submitted & verified in staging `quote_requests`, disposable record cleaned up
- Reduced motion (`prefers-reduced-motion: reduce`): `CinematicIntro` bypassed (`introCount === 0`)
