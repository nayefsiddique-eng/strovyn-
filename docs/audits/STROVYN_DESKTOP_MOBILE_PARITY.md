# STROVYN — Desktop & Mobile Feature Parity Matrix

**Branch:** `local/parity-and-light-mode-audit` (from `design/strovyn-official-brand-blend`)  
**Policy:** Responsive layouts may adapt, but responsive functionality must never disappear.

| Feature | Original Desktop | Original Mobile | New Desktop (`b6a3ce0`) | New Mobile (`b6a3ce0`) | Action Required |
|---|---|---|---|---|---|
| **Header Navigation** | Visible (`Home`, `Services`, `Projects`, `Approach`, `About`, `Insights`, `Careers`, `Contact`, `GET A QUOTE`) | Accessible via hamburger drawer; sticky bottom quote bar | Visible (`Home`, `Services`, `Our Work`, `Visualiser`, `About`, `Insights`, `Contact`, `Get a Quote`) | Visible (`☰`, `STROVYN`, `Theme`, `Quote / Get Quote`); 8-item drawer | Add separated `Staff Portal` utility link inside mobile drawer |
| **Theme Toggle** | Visible (Moon/Sun button) | Visible in header | Visible (`[data-testid="theme-toggle"]`) | Visible in header & drawer | None |
| **Services & Detail Pages** | Accessible via nav & cards | Accessible via drawer & cards | Accessible via nav, `ServicesGrid`, Footer | Accessible via drawer, `ServicesGrid`, Footer | Verify Light Mode card image contrast |
| **Projects / Our Work** | Accessible via nav (`Projects`) | Accessible via drawer | Accessible via nav (`Our Work` → `/projects`) | Accessible via drawer (`Our Work` → `/projects`) | Verify Light Mode card image contrast |
| **Wall Colour Visualiser** | Accessible via Footer (2 links), Finish Explorer | Accessible via Footer, Finish Explorer | Visible in Desktop Nav (`Visualiser`), `VisualiserBanner`, `FinishExplorer`, STRO AI | Visible in Mobile Drawer (`Wall Colour Visualiser`), `VisualiserBanner`, `FinishExplorer`, STRO AI | **Restore** `Wall Colour Visualiser` link in Footer |
| **STRO AI Assistant** | Accessible via bottom-right launcher | Accessible via bottom-right launcher above sticky bar | Accessible via bottom-right launcher | Accessible via bottom-right launcher (`hidden md:block` when open) | Verify zero overlap with sticky bar & WhatsApp at 320–430px |
| **Contact & Quote Forms** | Accessible via nav, `/contact`, homepage form, STRO Quote Brief | Accessible via sticky bar, `/contact`, homepage form, STRO Quote Brief | Accessible via `Contact`, `Get a Quote`, `/#quote`, `/contact`, STRO | Accessible via header `Quote`, drawer `Get a Quote`, `/#quote`, `/contact`, STRO | Verify zero clipping at 320px |
| **Testimonials** | Visible (`ClientExperiencesCarousel`) | Visible (`ClientExperiencesCarousel`) | Visible (`ClientExperiencesCarousel`) | Visible (`ClientExperiencesCarousel`) | None |
| **Careers** | Accessible via nav & Footer | Accessible via drawer & Footer | Accessible via Footer | Accessible via drawer (`08 Careers`) & Footer | None |
| **Staff Portal (`/admin`)** | Direct route `/admin` | Direct route `/admin` | Hidden in small legal footer link (`Staff Portal`) | Hidden in small legal footer link (`Staff Portal`) | **Add** clear `FOR STROVYN STAFF` footer block + separated mobile drawer utility section |
| **Light Mode Photography** | Warm ivory editorial with crisp full-opacity project/hero photos | Crisp full-opacity photos | **Broken / Washed Out** (`Hero` at 25%–45% opacity + heavy white gradient) | **Broken / Washed Out** (`Hero` at 25% opacity) | **Fix** Light Mode image opacities and use localized text scrims |
