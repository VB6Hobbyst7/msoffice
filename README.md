<div align="center">

<img alt="Office by bittuhere" src="assets/favicon.svg" width="72" height="72">

# Office by bittuhere — Web Edition

**A pixel-faithful office suite in the browser** — Office.com-style dashboard plus **all four apps:
Excel, Word, PowerPoint, OneNote** — built from **plain HTML/CSS/JS with zero dependencies and zero
build tooling**, saved into **IndexedDB**, and guarded by **~1,140 automated end-to-end checks**.

**Live:** <https://msoffice-bittuhere.pages.dev> · **Source:** <https://github.com/bittuhere/msoffice>

![license](https://img.shields.io/badge/license-Apache--2.0-blue) ![deps](https://img.shields.io/badge/dependencies-zero-success) ![build](https://img.shields.io/badge/build-none-brightgreen) ![storage](https://img.shields.io/badge/storage-IndexedDB-0F6CBD)

</div>

---

## Start here

```bash
cd msoffice                       # the suite root
python3 -m http.server 8002 --bind 0.0.0.0
# open http://localhost:8002/   → the Office dashboard
```

The dashboard is the front door: app tiles, **Recent documents** gathered live from every
app's IndexedDB, and one **dark-mode switch that syncs into every app** (it writes each
app's IndexedDB theme key, so every app boots in the same mode).

| Port | What | Root |
|---:|---|---|
| **8002** | ⭐ Office dashboard + all apps under one origin | suite root (`msoffice/`) |
| 8001 | Excel alone (test server) | `excel/` |
| 8003 | OneNote alone (test server) | `onenote/` |
| 8004 | Word alone (test server) | `word/` |
| 8005 | PowerPoint alone (test server) | `powerpoint/` |

Serving the suite root is all you need for daily use; the per-app ports exist so each
app's tracker battery can point at a stable URL.

## The apps

| App | Folder | Status |
|---|---|---|
| **Excel** | [`excel/`](excel/README.md) | Flagship. 265+ formula functions, charts, `.xlsx` **and legacy `.xls` round-trip** (BIFF8 reader + SpreadsheetML-2003 writer), print engine, dark mode — stable |
| **Word** | [`word/`](word/README.md) | Stable: print-layout pages, styles, footnotes, `.docx`/`.doc` **import + export**, real tab stops, drag & drop, exact-sheet printing, dark mode incl. backstage, IndexedDB |
| **PowerPoint** | [`powerpoint/`](powerpoint/README.md) | Stable: slides, designer, transitions, slideshow, `.pptx` **and legacy `.ppt` import** (slide text from the CFB stream), `.pptx` round-trip, dark mode, IndexedDB |
| **OneNote** | [`onenote/`](onenote/README.md) | Stable: notebooks, ink, tags, search, **offline speech-to-text** (WASM Whisper), dark mode, IndexedDB (OneNote has no OOXML/legacy open format — Microsoft never defined one — so there is nothing to round-trip; HTML/JSON export provided) |

All four apps follow the same house rules and sit behind the dashboard's live tiles.

## House rules

1. **Zero dependencies, zero build.** Open `index.html` from any static server; there's no `npm install` for the apps.
2. **IndexedDB only.** No `localStorage` anywhere — every app carries a tiny `idb.js` engine (`XKV`) that hydrates the store into memory at boot and flushes writes asynchronously. Keys are namespaced: `xc.*` (Excel), `oc.*` (OneNote), `wc.*` (Word), `pc.*` (PowerPoint).
3. **Dark mode everywhere**, persisted and dashboard-synced.
4. **Trackers or it didn't happen.** Behaviors get Playwright batteries that drive the real app through its public namespace (`X`, `ON`, `W`, `PP`) and treat any `pageerror` as failure.

## Repository map

```
index.html          ⭐ Office dashboard (serve the root: python3 -m http.server 8002)
excel/              the Excel app + its file/format engines + README
word/               the Word app + .docx engine + README
powerpoint/         the PowerPoint app + .pptx engine + README
onenote/            the OneNote app + offline speech-to-text + README
  models/           Whisper-tiny ONNX model (~45 MB)
  vendor/           @xenova/transformers + ONNX Runtime Web (MIT)
assets/             favicon, Open Graph image, preview (brand assets)
docs/               getting-started · architecture · deployment · seo · testing · faq · privacy
tools/              asset generation scripts
robots.txt          crawl directives (canonical domain)
sitemap.xml         SEO sitemap
manifest.json       web app manifest
404.html            branded not-found page
_headers            Cloudflare Pages cache rules
LICENSE / NOTICE    Apache 2.0 attribution
```

## Documentation

| Doc | What it covers |
|---|---|
| [Getting Started](docs/getting-started.html) | Open the suite, create/save/export, run locally |
| [Architecture](docs/architecture.html) | Layout, XKV storage engine, file-format engines, test surface |
| [Deployment](docs/deployment.html) | Cloudflare Pages, heavy assets, GitHub Pages fallback, checklist |
| [SEO](docs/seo.html) | Canonical domain, OG/Twitter, structured data, crawl files |
| [Testing](docs/testing.html) | Playwright batteries and the pageerror tripwire |
| [FAQ](docs/faq.html) | Pricing, privacy, formats, offline use |
| [Privacy](docs/privacy.html) | Local-only storage, microphone, network requests |

## SEO & sharing

The suite is wired so searches for **"Office by bittuhere"** surface the right pages:
canonical domain `https://msoffice-bittuhere.pages.dev`, Open Graph + Twitter cards on every
page, a `WebApplication` JSON-LD block on the dashboard, `robots.txt` and `sitemap.xml`, and
brand assets in `assets/` (favicon, `og-image.png` 1200×630, `preview.png`). See [docs/seo.html](docs/seo.html).

## Heavy assets (> 25 MB)

One asset exceeds 25 MB: `onenote/models/Xenova/whisper-tiny/onnx/decoder_model_merged_quantized.onnx` (~30 MB).
`onenote/transcribe.js` loads each piece from the lightest source: the oversized **decoder** is
fetched from the Hugging Face Spaces CDN (`https://bittuhere-msoffice-cdn.static.hf.space/...`),
the rest of the model from the active GitHub Pages copy (`https://bittuhere.github.io/msoffice/...`),
and the ONNX Runtime Web wasm binaries (each < 10 MB) stay local under `./vendor/transformers/`.
Override with `window.MSOFFICE_HF_DECODER_URL` / `window.MSOFFICE_MODELS_BASE`.
Details in [docs/deployment.html](docs/deployment.html).

## Deploy

Static files only — any static host works. The live instance is on **Cloudflare Pages**
(build: none, output: root) with the `_headers` cache rules in the repository. Full guide:
[docs/deployment.html](docs/deployment.html).

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). In short: reproduce against real Office, drive your fix
through the app's public namespace in a probe first, and leave a tracker with the change.

## License

[Apache License 2.0](LICENSE) — Copyright 2026 bittuhere.
