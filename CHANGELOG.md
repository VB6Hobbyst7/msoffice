# Changelog

All notable changes to **Office by bittuhere — Web Edition** are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/), and the project uses
[Semantic Versioning](https://semver.org/).

## [1.1.0] - 2026-12-24

### Added

- **Production infrastructure**
  - `assets/` brand set: `favicon.svg`, `favicon.png`, `og-image.png` (1200×630 social card),
    `preview.png` (dashboard mockup) and a generator script (`tools/make-assets.py`).
  - `robots.txt` and `sitemap.xml` pointing at the canonical domain
    `https://msoffice-bittuhere.pages.dev`.
  - `manifest.json` web app manifest with app shortcuts.
  - Branded `404.html` not-found page.
  - `_headers` with Cloudflare Pages cache rules (immutable assets, revalidated HTML,
    range-enabled model binaries).
- **SEO & social**
  - Descriptive `<title>`, meta description, keywords, canonical URL, author/copyright,
    theme-color on every page.
  - Full Open Graph and Twitter/X cards on the dashboard, all four apps and all docs.
  - `WebApplication` JSON-LD structured data on the dashboard (brand, features, license,
    screenshot, source).
- **Documentation**
  - New `docs/` suite: getting-started, architecture, deployment, seo, testing, faq, privacy
    (HTML for the site, plus this changelog and contributing/security guides).
- **Navigation**
  - "Back to Office" link in every app title bar; it prefers a local dashboard when one is
    served next to the app and falls back to the live site otherwise.
- **Dashboard improvements**
  - Live search filtering, `/` to focus search, `Esc` to blur.
  - Editable, persisted display name on the dashboard.
  - `<noscript>` fallback explaining the suite needs JavaScript.
  - Footer with links to the source, docs and license.
  - Accessibility touch-ups (labels, `aria-label`, `<main>`/`<section>` landmarks).
- **Heavy-asset strategy**
  - `onenote/transcribe.js` now resolves the speech-model base automatically: local model
    files on GitHub Pages, the active GitHub Pages copy otherwise, with a
    `window.MSOFFICE_MODELS_BASE` override. The ONNX Runtime Web wasm binaries (each < 10 MB)
    stay local under `./vendor/transformers/` and ship with the app.
  - The oversized decoder (~30 MB, the only file over 25 MB) is loaded from the Hugging Face
    Spaces CDN (`https://bittuhere-msoffice-cdn.static.hf.space/decoder_model_merged_quantized.onnx`)
    via a fetch redirect, keeping it off the main deploy. Override with
    `window.MSOFFICE_HF_DECODER_URL`.
  - **Bug fix:** corrected the ONNX wasm `wasmPaths` to `./vendor/transformers/` — the wasm
    binaries live in that subfolder; the previous default path caused the WASM backend to fail
    and transcription to report "Unsupported model type: whisper".
  - Added the Google Search Console site-verification file (`google0dace5d4b8997fda.html`)
    at the repository root for production domain verification.

### Changed

- README rewritten for production readiness (features, docs index, SEO, deployment,
  heavy-asset notes).
- Brand wordmark on the dashboard now reads `Office · by bittuhere`.

### Fixed

- All four app `index.html` files now reference the shared `assets/favicon.*` instead of
  inline data-URI icons.
- Dashboard search now also filters recent document cards (previously only tiles).

## [1.0.0] - Initial release

- Office dashboard with app tiles, IndexedDB-backed Recent documents and dashboard-synced
  dark mode.
- Excel: 265+ functions, charts, print engine, `.xlsx`/`.xls`/`.csv` round-trips.
- Word: print-layout editing, styles, footnotes, `.docx`/`.doc` import/export.
- PowerPoint: slides, designer, transitions, slideshow, `.pptx`/`.ppt`.
- OneNote: notebooks, ink, tags, search, offline WASM speech-to-text.
- ~1,140 automated end-to-end checks across the four apps.
