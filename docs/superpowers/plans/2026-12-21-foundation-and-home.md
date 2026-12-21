# Foundation and Home page implementation plan

**Goal:** the shared layout, accessibility tools and Home page, on desktop and mobile.
**Architecture:** static Astro pages; one small script each for tools, menu and newsletter. Text lives in `src/data`.
**Spec:** `docs/superpowers/specs/2026-12-21-dleep-website-design.md`

## Global constraints
- WCAG 2.2 AA. Body text at least 16px, small print at least 14px. All sizes in `rem` so text resizing works.
- Colours: ink `#1e2433`, green `#336821`, light green `#86be73`, blue `#2f7790`, tint `#dcebf1`. Font: Comfortaa.
- Unsupplied content is visibly marked as placeholder and the site stays `noindex` while `site.preview` is true.

## Review focus
- Saved settings are corrupt or storage is blocked: the page still works with defaults.
- Text at the largest size on a 320px screen: no sideways scrolling.
- The browser has no speech support: the Read aloud button is not shown.
- JavaScript is off: the menu is still reachable.
- Someone submits the newsletter form before it is connected: they are told nothing was sent.

## Tasks
- [x] 1. Tests for layout, tools and Home (`tests/home.spec.ts`)
- [x] 2. Styles and layout (`src/styles/global.css`, `src/layouts/Base.astro`, `Header`, `Footer`)
- [x] 3. Accessibility tools (`src/scripts/tools.ts`), stored as `dleep-tools` = `{"size":0-3,"contrast":boolean}`
- [x] 4. Home page (`src/pages/index.astro`) and holding pages for the rest (`src/pages/[page].astro`)
