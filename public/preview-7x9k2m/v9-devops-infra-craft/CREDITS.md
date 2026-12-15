# Credits: Prototype 9 "Schnittbild"

Everything the page needs at runtime is vendored in this folder. The page
loads no remote resource; it works from `file://` and over HTTP alike.

## Scripts (`vendor/`)

| File | Package | Version | Source | License |
| --- | --- | --- | --- | --- |
| `rough.js` | roughjs | 4.6.6 | `https://cdn.jsdelivr.net/npm/roughjs@4.6.6/bundled/rough.js` | MIT, `vendor/LICENSE-roughjs.txt` |
| `prism-core.min.js` | prismjs | 1.30.0 | `https://cdn.jsdelivr.net/npm/prismjs@1.30.0/components/prism-core.min.js` | MIT, `vendor/LICENSE-prismjs.txt` |
| `prism-bash.min.js` | prismjs | 1.30.0 | `.../components/prism-bash.min.js` | MIT |
| `prism-shell-session.min.js` | prismjs | 1.30.0 | `.../components/prism-shell-session.min.js` | MIT |
| `prism-yaml.min.js` | prismjs | 1.30.0 | `.../components/prism-yaml.min.js` | MIT |
| `prism-hcl.min.js` | prismjs | 1.30.0 | `.../components/prism-hcl.min.js` | MIT |
| `prism-json.min.js` | prismjs | 1.30.0 | `.../components/prism-json.min.js` | MIT |
| `prism-ini.min.js` | prismjs | 1.30.0 | `.../components/prism-ini.min.js` | MIT |
| `prism-promql.min.js` | prismjs | 1.30.0 | `.../components/prism-promql.min.js` | MIT |
| `prism-sql.min.js` | prismjs | 1.30.0 | `.../components/prism-sql.min.js` | MIT |
| `prism-diff.min.js` | prismjs | 1.30.0 | `.../components/prism-diff.min.js` | MIT |

Loading: classic `<script defer>` in document order, no ES modules, no
`fetch()` of local files. `window.Prism = { manual: true }` is set before the
core loads; highlighting runs through `Prism.highlightElement`. `prism-bash`
is loaded before `prism-shell-session`, which depends on it. No Prism theme
CSS is used; the token colours live in `styles.css`.

rough.js draws only the grease-pencil marks of an active finding (two rings
and one linking stroke) with fixed seeds, so the marks do not jitter between
renders.

## Fonts (`fonts/`)

| File | Package | Version | Source | License |
| --- | --- | --- | --- | --- |
| `atkinson-hyperlegible-next-latin-wght-normal.woff2` | @fontsource-variable/atkinson-hyperlegible-next | 5.3.0 | `https://cdn.jsdelivr.net/npm/@fontsource-variable/atkinson-hyperlegible-next@5.3.0/files/atkinson-hyperlegible-next-latin-wght-normal.woff2` | SIL OFL 1.1, `fonts/LICENSE-atkinson-hyperlegible-next.txt` |
| `atkinson-hyperlegible-mono-latin-wght-normal.woff2` | @fontsource-variable/atkinson-hyperlegible-mono | 5.3.0 | `https://cdn.jsdelivr.net/npm/@fontsource-variable/atkinson-hyperlegible-mono@5.3.0/files/atkinson-hyperlegible-mono-latin-wght-normal.woff2` | SIL OFL 1.1, `fonts/LICENSE-atkinson-hyperlegible-mono.txt` |

Atkinson Hyperlegible Next and Atkinson Hyperlegible Mono are typefaces of
the Braille Institute of America, Inc. Only the Latin subset is vendored, so
the page avoids glyphs outside it (arrows and icons are inline SVG).

## Personal content (`profile.js`)

`profile.js` holds everything about the person: key facts, competency areas,
case studies, background, career stations, education, languages, volunteering
and the legal texts. It mirrors the published content model of the site
(`prototypes-backup/v1-editorial-monograph/data.js`, which in turn follows
`src/content/` and `src/lib/site.ts`). Imprint and privacy policy are verbatim
copies in German and English. The first-person wording of the introduction,
the five competency areas and the case-study parts "Mein Beitrag", "Umsetzung"
and "Ergebnis" was written for this page; it adds no facts, numbers or names
to the published case studies.

## Images (not copied)

The portrait, the volunteering photo and the five employer logos are loaded
by relative path from `../../public/images/` and `../../public/images/logos/`.
They are assets of the site repository and are not duplicated in this folder,
so the prototype has to stay at `prototypes/v9-devops-infra-craft/` inside the
repository for the images to resolve. The logos are trademarks of their
owners and appear only next to the matching career station.

## Reference architecture (`data.js`)

The cutaway is an interactive reference architecture, not a description of a
real network. All snippets, addresses and command outputs are illustrative and
were authored offline. Addresses come from the documentation ranges
`192.0.2.0/24`, `198.51.100.0/24`, `203.0.113.0/24` (RFC 5737) and from
RFC 1918 space; names use `example.com`; the AWS account is `123456789012`.
No command was run against a real system.
