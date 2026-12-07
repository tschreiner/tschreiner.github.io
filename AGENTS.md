# AGENTS.md

## Projektüberblick

Dieses Repository enthält die statische Personal-Brand-Website `teddschreiner.de`. Die Seite ist ein Astro-Projekt mit TypeScript, MDX und Astro Content Collections. Der Build erzeugt reine statische Dateien im Verzeichnis `dist` für Cloudflare Pages. Design und Architektur folgen dem System **Flagship WebGL Studio** (Cinema Obsidian als dunkler Standard, Daylight Gallery als helle Variante; Akzente: Champagner-Messing `--brass` und Gletscherblau `--blue`). Alle Schriften liegen selbst gehostet als Variable WOFF2 unter `public/fonts/`; Google Analytics 4 (`G-W6T1TJ8W7N`) wird ausschließlich nach explizitem Opt-in über Consent Mode v2 geladen.

## Stack Und Commands

- Runtime: Node.js `>=22.12.0`, npm `>=10.0.0`; `.nvmrc` ist die lokale Referenz.
- Framework: Astro 7, TypeScript, MDX, Astro Content Collections.
- Client-Interaktion: `src/scripts/v6-studio.ts` (GSAP + ScrollTrigger + Lenis), `src/scripts/v6-webgl.ts` (Three.js + Custom GLSL, per dynamischem Import ausschließlich auf `/` und `/en/` geladen).
- Styling: Zentrale Design-Tokens und Komponenten-Styles in `src/styles/global.css`.
- Build-Ziel: statischer Astro-Build nach `dist`.

Wichtige Commands:

```bash
npm ci
npm run dev
npm run check
npm run build
npm run quality
npm run preview
```

`npm run quality` (`astro check && astro build && check:og`) ist der Standard-Vorflug vor Commit, Push oder Deployment-relevanten Änderungen.

## Repository-Struktur

- `src/pages`: Dateibasiertes Routing für `/` & `/en/`, Case-Study-Monografien `/projects/[slug]/` & `/en/projects/[slug]/`, Rechtliches (`/impressum/`, `/datenschutz/` in DE/EN), `404`, `sitemap.xml.ts` und `rss.xml.ts`.
- `src/layouts/BaseLayout.astro`: Globales Seitengerüst mit Pre-Paint-Theme/Motion-Boot, `hreflang`, GA4-Consent-Default, `SEOHead.astro`, SSR-Header/Footer, Dialogen (`menu`, `palette`, `case`) und `AnalyticsConsent.astro`.
- `src/components/views`: Seiten-Views (`V6HomeView.astro`, `V6ProjectView.astro`, `V6LegalView.astro`).
- `src/components`: `SEOHead.astro`, `AnalyticsConsent.astro`.
- `src/lib`: `v6-data.ts` (Content-Collection-Loader), `v6-ui.ts` (DE/EN UI-Texte), `v6-case-visuals.ts` (12 abstrahierte Architektur-SVG-Schemata für SSR & Client), `v6-icons.ts`, `site.ts`, `seo.ts`, `i18n.ts`, `analytics.ts`, `content.ts`.
- `src/scripts`: `v6-studio.ts` und `v6-webgl.ts`.
- `src/content`: Content Collections für Projekte (`projects`, `projectsEn`), `experience`, `blog` (Drafts) und `site`.
- `public`: `fonts/` (WOFF2 + Lizenzen), `images/`, `CNAME`, `_headers`, `_redirects`, `robots.txt`, Icons.

## Content-Regeln

- Projektseiten gehören nach `src/content/projects/de` und `src/content/projects/en`; `slug` muss mit `/projects/{slug}/` und `/en/projects/{slug}/` funktionieren.
- Experience-Daten gehören als JSON nach `src/content/experience`.
- Draft-Blogposts bleiben über `draft: true` aus Sitemap, RSS und statischen Routen heraus.
- Vertrauliche Projektdetails dürfen nicht rekonstruiert werden. Nutze anonymisierte, allgemein beschreibende Formulierungen.
- Keine personenbezogenen Daten, Kundennamen, internen Systeme oder erfundenen Metriken ergänzen.
- Deutsche Ansprache bleibt durchgängig beim förmlichen **Sie**.

## Styling & Barrierefreiheit

- Nutze ausschließlich die Design-Tokens in `src/styles/global.css` (`--bg`, `--surface-1..3`, `--ink`, `--ink-2`, `--ink-3`, `--line`, `--line-strong`, `--brass`, `--brass-text`, `--on-brass`, `--blue`, `--danger`, `--ok`).
- Beide Farbschemata (`[data-theme="dark"]` und `[data-theme="light"]`) müssen WCAG-AA-Kontrast einhalten.
- Alle interaktiven Elemente sind per Tastatur bedienbar (`Ctrl+K`, Tab/Pfeile, Escape), respektieren `prefers-reduced-motion` (Eco-Modus) und funktionieren ohne horizontalen Overflow von 320 px bis 1440 px+.
- Subpages (`/projects/[slug]/`, `/impressum/`, `/datenschutz/`, `/404`) dürfen keinen Three.js/WebGL-Chunk laden.

## Assets, SEO & Deployment

- Das Hero- und Social-Preview-Bild ist `/images/tedd-schreiner-hero.jpg`; OG-Preview via `npm run generate:og` (`public/images/social-preview.jpg`).
- Canonical URLs zeigen auf `https://teddschreiner.de`.
- `public/_headers` schützt Preview-/Branch-Deployments (`*.pages.dev`) per `X-Robots-Tag: noindex, nofollow`.
- `public/_redirects` hält Legacy-Routen per 301 dauerhaft erreichbar.
- Keine externen Webfonts und kein ungefragtes Tracking; GA4 (`G-W6T1TJ8W7N`) darf erst nach Opt-in geladen werden.

## Qualitäts-Gates & Git-Regeln

- Vor Commit, Push oder PR immer `npm run quality` ausführen und Ergebnis verifizieren.
- Keine generierten Ordner (`dist`, `.astro`, `node_modules`) oder temporären Logs committen.
- Rechtliche Seiten (`impressum`, `datenschutz`) nur mit besonderer Vorsicht ändern.
