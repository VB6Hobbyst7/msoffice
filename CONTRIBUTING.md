# Contributing to Office by bittuhere

Thanks for helping make the suite better. This is a zero-dependency, zero-build project —
the apps are plain HTML/CSS/JS, so contributions stay simple.

## House rules

1. **Zero dependencies, zero build.** The apps must remain openable from any static server. No frameworks, no bundlers, no `npm install` for the apps.
2. **IndexedDB only.** No `localStorage`. Storage goes through each app's `XKV` engine (`idb.js`).
3. **Dark mode everywhere.** New UI must work in both themes (the CSS uses CSS variables).
4. **Trackers or it didn't happen.** A behaviour change without a check in one of the batteries is a future regression.

## Before you start

- Serve the suite: `python3 -m http.server 8002 --bind 0.0.0.0` and open `http://localhost:8002/`.
- Read the relevant app README (`excel/README.md`, `word/README.md`, `powerpoint/README.md`, `onenote/README.md`) — each documents its architecture and known gaps.
- For heavy OneNote assets, remember the > 25 MB model is loaded from the active GitHub Pages copy; keep that fallback working or update `onenote/transcribe.js` + `docs/deployment.html` if you change it.

## The workflow

1. **Reproduce against real Office.** Fidelity is the brand. If the behaviour doesn't match the real application, don't ship it.
2. **Drive the fix through the public namespace.** Every app exposes a debug surface — `X` (Excel), `W` (Word), `PP` (PowerPoint), `ON` (OneNote). Probe the behaviour there first, then wire it into the UI.
3. **Leave a tracker.** Add or update a check in the relevant Playwright battery so the behaviour is covered end-to-end. The batteries drive the real app and fail on any uncaught `pageerror` — a single undefined identifier anywhere fails the run.
4. **Keep SEO intact.** New pages need `<title>`, meta description, canonical, Open Graph + Twitter tags. New crawlable pages belong in `sitemap.xml`.
5. **Update the docs.** New features go in the app README and, if user-facing, in `docs/`.

## Commit message format

```
<area>: <short summary>

<optional body explaining the change and how it was verified>
```

Areas: `excel`, `word`, `powerpoint`, `onenote`, `dashboard`, `docs`, `seo`, `assets`, `ci`.

## Adding a new app or page

- Create a self-contained folder with its own `index.html`, `*.css`, `idb.js`, `icons.js`, `app*.js`, `boot.js`.
- Add the SEO meta block (copy from an existing app) with the correct canonical URL.
- Add a tile on the dashboard and a `APPMETA` entry so it appears in Recent.
- Add the page to `sitemap.xml`.

## Reporting bugs

Open an issue with: the app, the browser, the exact steps, what you expected vs. what happened,
and (if possible) a reproduction through the public namespace. Attach console output — the
batteries treat `pageerror` as a hard failure, so an uncaught error is a strong signal.

## Code of conduct

Be kind and constructive. This is a personal project built for the joy of fidelity engineering.
