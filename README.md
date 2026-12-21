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
- `src/content`: one file for each story, project and event
- `src/pages`: pages; `[page].astro` makes holding pages for those waiting for approved text
- `src/scripts/tools.ts`: text size, high contrast, read aloud, menu and newsletter form
- `src/scripts/forms.ts`: error messages for the contact, story and volunteer forms, which do not send yet

## Deploying

The site deploys to Netlify. In Netlify, choose **Add new project**, import this repository from GitHub and deploy. `netlify.toml` already holds the build settings, so nothing needs filling in.

Event pages are built ahead of time, so a past event leaves the site at the next deploy.

Before launch, replace the placeholder content and set `preview` to `false` in `src/data/site.ts`.
