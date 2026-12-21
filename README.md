# Dleep website

The website for Dleep, which promotes the legal rights of people with disabilities in Nigeria. Built with [Astro](https://astro.build).

```sh
npm install
npm run dev     # work on the site at http://localhost:4321
npm run check   # type checks
npm test        # builds the site, then runs browser and accessibility tests
```

Tests need a browser: run `npx playwright install chromium` once, or set `PW_CHANNEL=chrome` to use an installed Chrome.

- `src/data`: text, menu and contact details
- `src/pages`: pages; `[page].astro` makes holding pages for those not built yet
- `src/scripts/tools.ts`: text size, high contrast, read aloud, menu and newsletter form

Before launch, replace the placeholder content and set `preview` to `false` in `src/data/site.ts`.
