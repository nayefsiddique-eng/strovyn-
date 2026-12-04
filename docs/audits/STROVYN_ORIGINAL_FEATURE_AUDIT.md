# STROVYN — Original Website Feature Audit

**Audit Date:** 2026-12-03  
**Original Reference URL:** `https://strovynpainting.netlify.app`  
**Original Reference Branch:** `main`  
**Redesigned Branch Audited:** `design/strovyn-official-brand-blend` (at `b6a3ce0`, branched locally to `local/parity-and-light-mode-audit`)  
**Evidence:** Browser walkthrough (`docs/audits/screenshots/original/walkthrough.json`), original screenshots (`orig-home-desktop-1440.png`, `orig-home-tablet-768.png`, `orig-home-mobile-390.png`), and `git diff --name-status main..HEAD`.

---

## 1. Original Public Routes Verified (HTTP 200)
- `/` — Homepage (Hero, Editorial Statement, Our Expertise, Featured Projects, Client Experiences, Finish Explorer, Strovyn Approach, Testimonials, Insights & Articles, Searchable FAQ, Final Contact)
- `/services` & `/services/[slug]` — *Architectural Finishing Disciplines* (6 services)
- `/projects` & `/projects/[slug]` — *Architectural Portfolio* (DB-backed + static fallback)
- `/about` — *Quiet luxury achieved through unrelenting surface discipline*
- `/insights` & `/insights/[slug]` — *Architectural Insights & Coatings Science*
- `/careers` — *Careers in Architectural Craftsmanship*
- `/contact` — *Request a Quotation & Site Assessment*
- `/visualiser` — *Preview Finishes On Your Own Walls* (248 colours, 24 categories, 4 wall regions, Smart Fill, Brush/Eraser, upload/camera, comparison slider, PNG export)
- `/feedback` — *Client Feedback & Project Evaluation*
- `/admin` — *Staff Sign In* & 12-module Business CMS

---

## 2. Structural & Functional Comparison (`main` vs `design/strovyn-official-brand-blend`)

### A. Navigation & Footer
| Area | Original (`main` / `strovynpainting.netlify.app`) | Redesigned (`b6a3ce0`) | Finding / Gap |
|---|---|---|---|
| Desktop Header | `STROVYN \| Home \| Services \| Projects \| Approach \| About \| Insights \| Careers \| Contact \| Theme \| GET A QUOTE` | `STROVYN \| Home \| Services \| Our Work \| Visualiser \| About \| Insights \| Contact \| Theme \| Get a Quote` | Visualiser is restored in desktop header (`Our Work` = `/projects`, `Careers` in Footer/Mobile). |
| Mobile Header | `☰ STROVYN \| Theme` (Quote CTA in bottom sticky bar) | `☰ STROVYN \| Theme \| Quote / Get Quote` | Fixed `320px` CTA overflow; `CinematicIntro` tap-to-dismiss added. |
| Mobile Drawer | Nav links + Quote CTA | 8-item customer nav (`Home`, `Services`, `Our Work`, `Wall Colour Visualiser`, `About`, `Insights`, `Contact`, `Careers`) + `Get a Quote` | **Gap:** Missing a visually separated `For Strovyn Staff` utility section (`Staff Portal → /admin`) in mobile drawer. |
| Footer | Top Action Bar + `Wall Visualiser` & `Wall Colour Visualiser` under Services + Company links + Legal notices (`Privacy`, `Terms`, `Cookies`) | Services column (6 services only) + Company column + Contact + small `Staff Portal` link in bottom legal row | **Gaps:** (1) `Wall Colour Visualiser` link missing from Footer Services/Tools; (2) `Staff Portal` is buried in bottom legal row instead of a clear `FOR STROVYN STAFF` block. |

### B. Homepage Sections
| Original Section (`main`) | Redesigned Equivalent (`design/strovyn-official-brand-blend`) | Status |
|---|---|---|
| `Hero` | `Hero` (`StrovynWordmark`, 3-line Anton headline, CTA) | **Defect in Light Mode:** `opacity-25 sm:opacity-35 lg:opacity-45` + heavy full-width `#F5F3EF` gradient makes hero photo washed out. |
| `EditorialStatement` | `CraftManifesto` | Replaced cleanly with restrained architectural manifesto + photo. |
| `OurExpertise` | `ServicesGrid` | Replaced cleanly with 6-service grid linking to `/services/[slug]`. |
| `FeaturedProjects` (`HomeProjectsSection`) | `SelectedWorkShowcase` (`HomeProjectsSection`) | Preserved CMS-backed projects + `ProjectTransformationComparison`. |
| `ClientExperiencesCarousel` | `ClientExperiencesCarousel` (`HomeClientExperiencesSection`) | Preserved CMS-backed verified testimonials. |
| `FinishExplorer` | `FinishExplorer` (`CircularColourWheel` + `ArchitecturalSurfaceStudio` 3D) | Preserved with direct `/visualiser` handoff. |
| `StrovynApproach` | `ConfidenceInEveryCoat` | Preserved trust pillars (no unverified insurance claim). |
| *No dedicated Visualiser section* | `VisualiserBanner` (`#visualiser-cta`) | **Improvement:** Dedicated homepage section *"See Your Space in a New Colour"* → `/visualiser`. |
| `InsightsArticles` (`HomeInsightsSection`) | `InsightsArticles` (`HomeInsightsSection`) | Preserved CMS-backed articles. |
| `SearchableFAQ` | `SearchableFAQ` | Preserved searchable FAQ accordion. |
| `FinalContact` | `QuoteConversionSection` + `ServiceAreasBand` | Preserved inline quote submission (`/api/quotes`). |
| `FloatingContact` + `AIAssistant` (STRO) | `PublicConversionWidgets` (`FloatingContact` + `AIAssistant`) | Preserved WhatsApp, mobile sticky bar, and STRO AI. |

### C. Business CMS (`src/app/admin/**`, `src/components/cms/**`)
- `git diff --name-status main..HEAD -- src/components/cms src/app/admin` shows **all 12 modules and all admin routes are preserved intact** from `main`, with `AdminOverviewDashboard.tsx` adding a `Recent Activity` feed.
- **Unverified Insurance:** Staging `public_liability_insurance` has `0` rows and `main` has no ABN `50 847 246 528` / `M ISLAM & A SYED` documentation; insurance claim remains unpublished per compliance rule.
