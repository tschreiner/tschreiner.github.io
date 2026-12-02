# Credits — Prototype 6 "Flagship WebGL Studio"

Everything this prototype needs at runtime is stored in this folder. There are no CDN
requests, no remote fonts and no tracking; the page runs from `file://` and over local HTTP.
The only files loaded from outside this folder are the repository's own images under
`../../public/images/` and `../../public/favicon.svg`.

## JavaScript libraries (`vendor/`)

| File | Library | Version | Licence | Source |
| --- | --- | --- | --- | --- |
| `vendor/three.min.js` | Three.js (classic UMD build, global `THREE`) | 0.149.0 (r149) | MIT — `vendor/three.LICENSE.txt` | `three@0.149.0/build/three.min.js` (npm) |
| `vendor/gsap.min.js` | GSAP core | 3.15.1 | GSAP Standard "no charge" licence, <https://gsap.com/standard-license> | `gsap@3.15.1/dist/gsap.min.js` (npm) |
| `vendor/ScrollTrigger.min.js` | GSAP ScrollTrigger | 3.15.1 | GSAP Standard "no charge" licence, <https://gsap.com/standard-license> | `gsap@3.15.1/dist/ScrollTrigger.min.js` (npm) |
| `vendor/lenis.min.js`, `vendor/lenis.min.js.map` | Lenis smooth scroll (global `Lenis`) | 1.3.30 | MIT — `vendor/lenis.LICENSE.txt` | `lenis@1.3.30/dist/lenis.min.js` (npm) |
| `vendor/lucide-icons.js` | Lucide icons, subset of 61 icons | lucide-static 1.85.0 | ISC, some icons derived from Feather (MIT) — `vendor/lucide.LICENSE.txt` | `lucide-static@1.85.0/icons/*.svg` (npm) |

Notes

- **Three.js r149** is the pinned version on purpose: it is a release that still ships the
  classic UMD build without a deprecation warning, so the scene loads through a plain
  `<script defer>` and no ES module is needed (modules fail with CORS errors on `file://`).
- **GSAP** is not an OSI open-source licence. The files are unmodified and keep their licence
  banner; the terms at the URL above apply.
- **Lucide** is not shipped as the full library. `vendor/lucide-icons.js` is a generated file
  that holds the unmodified inner SVG markup of the 61 icons the interface uses, exposed as
  `window.TS_ICONS`. `app.js` wraps each one in an inline `<svg>` element.

## Typefaces (`fonts/`)

All three are variable WOFF2 files, Latin subset, weight axis only, taken from the Fontsource
packages and referenced with `@font-face` in `styles.css`.

| File | Typeface | Role | Package | Licence |
| --- | --- | --- | --- | --- |
| `fonts/space-grotesk-latin-wght-normal.woff2` | Space Grotesk (300–700) | Display, headings | `@fontsource-variable/space-grotesk@5.3.0` | SIL OFL 1.1 — `fonts/space-grotesk.LICENSE.txt` |
| `fonts/ibm-plex-sans-latin-wght-normal.woff2` | IBM Plex Sans (100–700) | Body copy | `@fontsource-variable/ibm-plex-sans@5.3.0` | SIL OFL 1.1 — `fonts/ibm-plex-sans.LICENSE.txt` |
| `fonts/jetbrains-mono-latin-wght-normal.woff2` | JetBrains Mono (100–800) | Labels, telemetry, keys | `@fontsource-variable/jetbrains-mono@5.3.0` | SIL OFL 1.1 — `fonts/jetbrains-mono.LICENSE.txt` |

## Shader code

- `webgl-scene.js` contains a GLSL 3D simplex noise function by Ian McEwan (Ashima Arts) and
  Stefan Gustavson, from <https://github.com/ashima/webgl-noise>, MIT licence. Copyright (C)
  2011 Ashima Arts, maintained by Stefan Gustavson.
- All other shaders, the scene and the choreography are written for this prototype.

## Content and images

- Text, CV stations, case studies, legal pages and contact data in `data.js` are generated
  from this repository's own content sources under `src/`. Nothing is invented; blog posts
  marked `draft: true` are not listed.
- Photographs and company logos are the repository's own files in `../../public/images/`.
  The logos belong to their respective owners and are shown as they are on the production
  site.
