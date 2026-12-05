# Half-Past

HALF PAST. is a fictional specialty coffee house and all-day kitchen in Fort Kochi. This static portfolio site includes the reference homepage, a dedicated Find Us page and a printable two-page menu.

## Local development

Use Node.js 24 and npm.

```sh
npm ci
npm run dev
```

## Build and verify

```sh
npm run lint
npm run build
npx playwright install chromium firefox webkit
npm test
npm run preview
```

The tests start a production preview on port 4173 or reuse one running there. With the preview running, `node scripts/capture.mjs` saves desktop and mobile screenshots, five menu states per layout, a motion recording and Chromium timing observations in `artifacts/`.

When ready to publish, serve `dist/` at the root of a static host. Serve `index.html` for `/` and `find-us/index.html` for `/find-us` and `/find-us/`. Hosts with directory-index resolution handle this directly. On hosts with rewrite rules, match the Find Us document before a general fallback. Both HTML entries carry route-specific metadata before JavaScript runs.

## Content and configuration

- `src/data/menu.ts` holds the 32 items, five category names and rupee prices. Run `npm run menu` after a menu change, then rebuild. The generator uses Playwright Chromium, the traced logo and locally installed Piazzolla.
- `src/data/site.ts` contains the address, hours, sample phone number, destinations and route metadata. Directions opens an area search for Bastian Street. Social names and the example phone number render as text until real destinations are configured.
- Indexing defaults to `noindex,nofollow`. Set `VITE_ALLOW_INDEXING=true` at build time to enable it. Set `VITE_SITE_ORIGIN` to the public origin to emit absolute social image URLs.
- The app uses React, strict TypeScript, Vite, React Router, GSAP and ScrollTrigger. Shared layout and media components live in `src/components/`, route content in `src/pages/`, and the palette and responsive rules in `src/styles.css`.

## Artwork and typography

The original PNGs are in `assets/`. The static WebP paper tile uses fixed-seed periodic noise at several scales. SVG branding follows thresholded silhouettes from the supplied logo and plain wordmark. The cream variations use Oat Milk. Transparent line art and responsive photography ship alongside them in `public/art/`.

To regenerate the artwork with Python 3.13 in an isolated environment, install Pillow 13.0.0, NumPy 2.5.5 and vtracer 1.0.0, then run `python scripts/prepare-art.py`. The generated assets and menu PDF are included for ordinary builds.

Piazzolla regular and italic are locally served WOFF2 files from Fontsource. The site uses the system Helvetica, Helvetica Neue and Arial stack. The mobile menu uses a vertical accordion with keyboard-operable category tabs. Reduced-motion preferences bypass the splash, masks and decorative reveals.

## Creative refinement verification

The homepage keeps the PDF’s copy, colours, identity and sequence. At 1280 × 720 the hero photograph is 446 px tall, compared with 685 px initially, and the menu accordion measures 996 × 353 px. Both routes were inspected from 320 to 1920 CSS pixels across ten viewport sizes. Neither route showed horizontal overflow.

The paper generator combines short directional fibres with fine grain around the Oat Milk base. Run `python scripts/generate-paper.py` with NumPy and Pillow to rebuild the 22 KB tile independently of the photos and logos. The reference screenshot appears only in the local comparison proof. In 256-pixel crops, the brightness variation between 16 × 16 blocks measured 1.70 in the old paper, 0.34 in the new paper and 0.38 in the reference on an 8-bit scale.

Our Story scrolls naturally. Words brighten in reading order, reverse on upward scroll and inherit full Oat Milk with reduced motion. The starting ink measures 4.89:1 against Olive. The paragraphs retain ordinary selectable text and a JavaScript-disabled reading fallback.

The production build and lint passed. Playwright ran 24 functional cases across Chromium, Firefox and WebKit on Windows, plus one Chromium accessibility scan. Coverage includes transient navigation underlines, contiguous panels during rapid switches, keyboard operation, all menu items and prices, PDF downloads, reading progress in both directions and motion cleanup after leaving a route.

| Simulated mobile · Lighthouse 13.7 | Performance | Accessibility | Best practices | LCP | CLS | Total blocking time |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Homepage | 96 | 100 | 100 | 0.8 s | 0 | 150 ms |
| Find Us | 99 | 100 | 100 | 2.3 s | 0 | 60 ms |

The previous homepage performance score was 98 with 0.8 s LCP. Find Us previously scored 96 with 2.8 s LCP. These are local lab runs. Field INP and performance on physical devices remain unmeasured.

The delivery workspace contains the comparison images, per-section and per-category screenshots, Lighthouse reports and `editorial-walkthrough.webm` in `artifacts/task-002/`. Set `CAPTURE_DIR` when running the capture script to choose the output directory.
