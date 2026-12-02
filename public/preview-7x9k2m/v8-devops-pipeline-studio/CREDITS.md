# Credits and sources

Prototype 8 for `teddschreiner.de`: the personal site with the Release-Trace-Lab as
its interactive highlight. The page runs from `file://` and over HTTP without any
request to another host. Everything third-party is vendored in this folder.

## Vendored code

| What | Version | License | Source | Files |
| --- | --- | --- | --- | --- |
| uPlot | 1.6.32 | MIT, © 2022 Leon Sorokin | `https://cdn.jsdelivr.net/npm/uplot@1.6.32/dist/` | `vendor/uPlot.iife.min.js`, `vendor/uPlot.min.css`, `vendor/uPlot.LICENSE` |
| Lucide (lucide-static) | 1.85.0 | ISC, © Lucide Contributors; parts derived from Feather (MIT, © Cole Bemis) | `https://cdn.jsdelivr.net/npm/lucide-static@1.85.0/icons/` | inlined as `<symbol>` elements in `index.html` |

SHA-256 of the vendored uPlot files:

- `vendor/uPlot.iife.min.js`: `19c8d4c6ad88929a79f4ae49d6f7161566dfd0ba3d15cc495e974f787eb78f1f`
- `vendor/uPlot.min.css`: `df630c6a8d6f8eeaff264b50f73ce5b114f646ffd9a0bb74f049b0a00135fa04`

Lucide icons in the sprite (27): activity, arrow-right, arrow-up-right, bell-ring, check,
chevron-down, circle-check, circle-pause, circle-x, command, copy, cpu, flag, info, mail,
moon, pause, play, printer, search, server, skip-back, skip-forward, sun, triangle-alert,
user, x. Only the path data is used; stroke and size come from `styles.css`.

## Fonts

| Family | Package | License | Source | Files |
| --- | --- | --- | --- | --- |
| Schibsted Grotesk (variable, latin) | `@fontsource-variable/schibsted-grotesk` 5.3.0 | SIL OFL 1.1, © 2023 The Schibsted-Grotesk Project Authors | `https://cdn.jsdelivr.net/npm/@fontsource-variable/schibsted-grotesk@5.3.0/files/schibsted-grotesk-latin-wght-normal.woff2` | `fonts/schibsted-grotesk-latin-wght-normal.woff2`, `fonts/schibsted-grotesk.LICENSE` |
| Martian Mono (variable, latin) | `@fontsource-variable/martian-mono` 5.3.0 | SIL OFL 1.1, © 2020 The Martian Mono Project Authors | `https://cdn.jsdelivr.net/npm/@fontsource-variable/martian-mono@5.3.0/files/martian-mono-latin-standard-normal.woff2` | `fonts/martian-mono-latin-standard-normal.woff2`, `fonts/martian-mono.LICENSE` |

SHA-256 of the font files:

- `fonts/schibsted-grotesk-latin-wght-normal.woff2`: `4c8b93f431d462c696e12b9d6a033feb3394d36e66e781357c496b95d8a75e05`
- `fonts/martian-mono-latin-standard-normal.woff2`: `f9c1655c2c9d1ed5bb8b301a57d1169a1123ffef1a588dc50a7a487810f7d732`

Schibsted Grotesk sets all text. Martian Mono is reserved for data inside the lab
(clock, readouts, manifest). Both are latin subsets: arrows and check marks are drawn
as icons, not typed as characters.

## Content and images

- Career stations, education, languages, the DRK section and both legal texts
  (Impressum, Datenschutzerklärung, German and English) are taken unchanged from the
  repository's verified site data: `prototypes-backup/v1-editorial-monograph/data.js`.
  German text sits in `index.html`; the English
  counterparts are in `js/content.js`. Both are generated from that data, so edit the
  source and regenerate instead of editing the generated regions by hand. The regions
  in `index.html` are marked with `<!-- begin:NAME -->` and `<!-- end:NAME -->`.
- The legal texts describe the live website. This prototype loads no analytics, sets
  no cookies and sends no form data; it only stores language and color scheme in
  `localStorage` (`v8_lang`, `v8_theme`).
- Images are referenced from the repository, not copied: `../../public/images/tedd-schreiner-hero.jpg`,
  `../../public/images/drk-engagement.jpg` and the five employer logos in
  `../../public/images/logos/`. The logos belong to their owners and are shown only to
  identify the career stations. The page therefore needs to stay at this path inside
  the repository.

## Release-Trace-Lab

The lab is a reference model. `js/sim.js` computes every number in the browser from a
fixed seed; nothing is measured on a real system. All identifiers are examples:
service `demo-api`, namespace `demo`, hosts under `example.com`, AWS account
`123456789012`. `argoproj.io` appears only as the API group of the Argo Rollouts
manifest.

## Own code

`index.html`, `styles.css`, `js/sim.js`, `js/lab.js`, `js/i18n.js`, `js/app.js` and
`js/content.js` were written for this prototype.
