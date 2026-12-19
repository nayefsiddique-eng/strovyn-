# STROVYN Painting Co. — Content Audit Report & Client Content Collection Checklist

**Date:** 2026-12-19  
**Branch:** `release/netlify-v1.0.0`  
**Business:** Strovyn Painting Co. · Adelaide, South Australia · ABN `50 847 246 528`  
**Domain:** `https://strovyn.com` · Email: `strovyn@gmail.com` · Phone/WhatsApp: `+61 406 646 061` (`https://wa.me/61406646061`)

---

## 1. Dummy & Unverified Content Identified and Removed

| Location | Removed / Updated Item |
|---|---|
| `src/app/page.tsx` | Removed unverified `"Trusted Companies We’ve Worked With"` marquee (`Master Painters Australia`, `Adelaide Heritage Trust`, `Architecture SA`, `MS BUIlD`, `Dulux Trade`, `Haymes Paint`, `Porter's Paints`). |
| `src/app/page.tsx` & `BeforeAfterSection` | Removed standalone stock/demonstration `BeforeAfterSection` from the homepage. Before/After sliders now render **only** when a CMS-published project includes verified matching `before` and `after` image pairs. |
| `src/components/home/SelectedWorkShowcase.tsx` | Removed hardcoded `'North Adelaide Villa Residence'` (`the-north-adelaide-residence`) fallback, `ADELAIDE_RESIDENCE_STAGES` stock photos, and 3 stock `showcaseStudies` finish cards. Returns `null` when no CMS project is published. |
| `src/lib/cms/publicProjects.ts` | Removed `PROJECTS_DATA` fallback when Supabase is empty or unavailable, and removed hardcoded `/images/projects/adelaide-luxury-residence/living-dining-2.jpg` fallback. |
| `src/components/home/HomeProjectsSection.tsx`, `HomeClientExperiencesSection.tsx`, `HomeInsightsSection.tsx` | Updated all three optional homepage sections to return `null` when 0 published records exist, matching `FeaturedConnectionsSection` and `HomeInsuranceSection`. |
| `src/components/projects/PublicProjectsCatalog.tsx` & `src/components/insights/PublicInsightsCatalog.tsx` | Replaced `"No matching ... Reset Filters"` fallback with dedicated empty-state panels (`Portfolio Under Curation` / `Insights & Coatings Guides Coming Soon`) and hid filter bars when 0 items exist. |
| `src/lib/constants.ts` | Replaced project photo `ogImage` with decorative craft image `/images/painting/hero-painting-craft.jpg`. |
| `src/data/servicesData.ts` | Replaced `"Anti-Microbial & Food-Safe Certified Surfaces"` with `"Anti-Microbial & Food-Safe Surface Specifications"` so no unverified third-party certification is implied. |

---

## 2. Genuine Content Retained

- **Legal & Contact Details:** `Strovyn Painting Co.`, `https://strovyn.com`, `strovyn@gmail.com`, `0406 646 061` / `+61 406 646 061`, `https://wa.me/61406646061`, Adelaide, South Australia, ABN `50 847 246 528`.
- **Social Links:** Official Facebook and Instagram links in `src/lib/constants.ts`.
- **Core Service Descriptions, Colour Studio (1,000 shades), STRO AI Assistant, and Craftsmanship Standards:** Retained without fabricated project counts, years in business, awards, or unverified licences.
- **Automated Test Fixtures:** Retained strictly inside isolated test scripts (`scripts/test-*.mjs`, `src/data/projectsData.ts`, `src/data/articlesData.ts` for migration integrity verification) and disconnected from public production fallbacks.

---

## 3. Empty-State & Optional Section Behavior

When the production database has zero records in optional content tables:
- **Homepage:** Automatically hides Projects Showcase, Community Spotlight / Featured Connections, Public Liability Insurance badge, Client Testimonials, and Insights & Guides. Hero, Services Grid, Craftsmanship Manifesto, Confidence in Every Coat, Finish Explorer, Colour Studio Banner, Service Areas, FAQ, and Quote Request remain active and visually balanced.
- **`/projects`:** Displays `"Verified Project Case Studies Coming Soon"` with a Consultation CTA.
- **`/insights`:** Displays `"Insights & Coatings Guides Coming Soon"` with Colour Studio & Consultation CTAs.
- **`/careers`:** Displays open general expression-of-interest application flow without fake vacancies.

---

## 4. Database Audit & Proposed Deletion Targets

### Staging Supabase (`euhgtzblwyogmqdldmni`) — Audit Summary
*(Never transfer staging records to production.)*
- `projects` (`5`): `the-north-adelaide-residence` (seeded), 3 demonstration specs (`draft`), 1 archived QA (`cms4b-phaseb-*`).
- `articles` (`33`): 7 seeded + 26 QA/draft/archived test articles (`qa-*`, `uxfin-*`, `phaseg-*`, `audit-article-*`).
- `testimonials` (`2`): `MS Builds` (sample), `QA Feedback Client` (`draft`).
- `job_openings` (`1`): `qa-painter-role-*` (`draft`).
- `quote_requests` (`8`): All `qa-quote*` test submissions.
- `staff_users` (`29`): 28 `*-staging.invalid` / `*-test.invalid` / `example.invalid` QA accounts + 1 staff admin.

### Production Supabase (`qktgxxbmdvmpyipltamo`)
- **Rule:** Take a verified logical backup (`pg_dump`) before any production cleanup or migration.
- **Proposed Deletion Targets (upon production DB inspection & approval):** Any seeded sample projects/articles, any QA/test submissions, and any non-production test accounts—retaining only genuine client-approved records and legitimate staff accounts.

---

## 5. CMS Instructions for Adding Genuine Content

Sign in at `https://strovyn.com/admin` with your authorised staff account:
1. **Projects (`/admin/projects`):** Click **New Project**, upload real site photography (`cover`, `gallery`, and optional matched `before`/`after` pairs), set `is_featured` if desired, and change status to **Published**.
2. **Client Testimonials (`/admin/testimonials`):** Add genuine client reviews (or promote verified `/feedback` submissions), confirm `consent_verified`, and **Publish**.
3. **Insights (`/admin/insights`):** Draft and publish genuine Adelaide painting guides or schedule publication dates.
4. **Careers (`/admin/careers`):** Create and publish real job openings; expired deadlines hide automatically.
5. **Public Liability Insurance (`/admin/insurance`):** Upload the current Certificate of Currency PDF and policy expiry date; the homepage trust badge appears automatically while the policy is active and non-expired.
6. **Featured Connections / Partnerships (`/admin/connections`):** Add verified builders, architects, or trade partners with permission.

---

## 6. Client Content Collection Checklist

Please provide the following genuine assets when ready:
- [ ] **Completed Project Photography:** High-res landscape/portrait photos of actual STROVYN jobs (with suburb, scope, finishes used, and client permission).
- [ ] **Matched Before & After Pairs:** Same-angle before-prep and completed photos for interactive comparison.
- [ ] **Client Testimonials:** Customer name/initials, suburb, project type, quote, and written/recorded publication consent.
- [ ] **Public Liability Insurance:** Current Certificate of Currency PDF, insurer name, policy number, coverage amount, and expiry date.
- [ ] **South Australian Trade Licence:** BLD / trade contractor licence number (currently blank in `COMPANY_INFO.licenseNumber`).
- [ ] **Verified Partnerships / Suppliers:** Written confirmation of any builders, architects, or paint suppliers approved to display.
- [ ] **Privacy Policy & Terms Sign-Off:** Review and approve `/privacy` and `/terms` wording (removing `// Subject to Client Approval` once approved).
- [ ] **Team / Community Spotlight Profiles (Optional):** Genuine team bios and portraits if desired on homepage.
