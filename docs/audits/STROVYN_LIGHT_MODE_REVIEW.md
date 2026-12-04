# STROVYN — Light Mode Visual & Contrast Review

**Branch:** `local/parity-and-light-mode-audit`  
**Audit Date:** 2026-12-03

## Defects Identified
1. **`Hero.tsx`:** Background image (`hero-painting-craft.jpg`) used `opacity-25 sm:opacity-35 lg:opacity-45` combined with full-width `#F5F3EF` gradient overlays (`via-[#F5F3EF]/85 to-[#F5F3EF]/25` and `to-[#F5F3EF]/65`), causing the painter and crimson brush edge to look washed out in Light Mode.
2. **`PageHero.tsx`:** Background photos used `opacity-15` with `via-[#F5F3EF]/90 to-[#F5F3EF]/75`, making secondary-page hero photography barely visible.
3. **`VisualiserBanner.tsx`:** Right-column swatch photo carried a heavy `from-[#0A0A0A]/80` / `from-black/60` dark gradient even in Light Mode.

## Fixes Applied
- **`Hero.tsx`:** Increased Light Mode image opacity to `opacity-70 sm:opacity-85 lg:opacity-95` and narrowed the `#F5F3EF` text scrim to the left 45% (`via-[#F5F3EF]/88 via-45% to-[#F5F3EF]/5`), preserving natural photography on the right while keeping `#20211F` text high-contrast on the left.
- **`PageHero.tsx`:** Increased Light Mode image opacity to `opacity-55 sm:opacity-65` with a localized left scrim (`via-55% to-[#F5F3EF]/20`).
- **`VisualiserBanner.tsx`:** Softened Light Mode image scrim to `from-black/20` / `lg:from-black/25` while preserving `dark:from-[#0A0A0A]/75` / `dark:lg:from-black/60` in Dark Mode.

## Matched Screenshot Evidence
- Light Mode Hero (`1440×900`): `docs/audits/screenshots/local_qa/hero-light-1440.png`
- Dark Mode Hero (`1440×900`): `docs/audits/screenshots/local_qa/hero-dark-1440.png`
- Light Mode Hero (`390×844`): `docs/audits/screenshots/local_qa/hero-light-390.png`
- Dark Mode Hero (`390×844`): `docs/audits/screenshots/local_qa/hero-dark-390.png`
- Light Mode Footer (`1440×900`): `docs/audits/screenshots/local_qa/footer-light-1440.png`
- Light Mode Visualiser (`1440×900`): `docs/audits/screenshots/local_qa/visualiser-light-1440.png`
