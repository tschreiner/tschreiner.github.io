# AGENTS.md

## Projektüberblick

Dieses Repository enthält die Personal-Brand-Website `teddschreiner.de`. Die Seite ist ein statisches Astro-7-Projekt mit TypeScript, MDX, Astro Content Collections und einer einzelnen Cloudflare Pages Function (`functions/api/contact.ts`) für das Kontaktformular via Resend. Design und Architektur folgen dem System **Leitstand** (dunkle Leitwarte `#0a0d12` als Standard, helle Variante über `data-theme="light"`; genau ein Signalakzent Amber `--acc`). Die Seite nutzt kein 3D, kein WebGL, kein GSAP und kein Lenis. Alle Schriften liegen selbst gehostet als Variable WOFF2 unter `public/fonts/`; Google Analytics 4 (`G-W6T1TJ8W7N`) wird ausschließlich nach explizitem Opt-in über Consent Mode v2 geladen.

## Stack Und Commands

- Runtime: Node.js `>=22.23.4`, npm `>=10.0.0`; `.nvmrc` ist die lokale Referenz.
- Framework: Astro 7, TypeScript, MDX, Astro Content Collections (`projects`, `projectsEn`, `experience`).
- Client-Interaktion:
  - `src/scripts/v6-chrome.ts`: schlanke gemeinsame Chrome-Schicht für alle Routen (in-place Hydration von SSR-Header/-Footer, `<dialog closedby="any">`, Command Palette, Theme/Cross-Tab-Sync, Sprachhinweis, Monograph-ToC-Spy).
  - `src/scripts/v6-home.ts`: dynamisch nur auf `/` und `/en/` geladen, ohne Animationsbibliothek (Domänen-Tabs, Canvas-2D-Belegnetz, Case Master–Detail, Gantt-Filter, 2-Min.-Kurzfassung, Resend-Kontaktformular).
  - `src/scripts/v6-types.ts`: typisierter Vertrag zwischen Chrome- und Home-Schicht.
- Kontakt-Backend: `functions/api/contact.ts` + `src/lib/contact-handler.ts` + `src/lib/contact-attachments.ts` (Origin-Check, Honeypot, Best-Effort-Rate-Limit, Magic-Byte- & 10-MB-Anhangprüfung, No-JS-Statusseiten).
- Styling: Zentrale Design-Tokens und Komponenten-Styles in `src/styles/global.css` (reines CSS ohne Tailwind).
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

- `functions/api/contact.ts`: Cloudflare Pages Function für `POST /api/contact` (Resend).
- `src/pages`: Dateibasiertes Routing für `/` & `/en/`, Case-Study-Monografien `/projects/[slug]/` & `/en/projects/[slug]/`, Rechtliches (`/impressum/`, `/datenschutz/` in DE/EN), No-JS-Kontakt-Statusseiten (`/kontakt/gesendet/`, `/kontakt/fehler/`, `/en/contact/sent/`, `/en/contact/error/`), `404` und `sitemap.xml.ts`.
- `src/layouts/BaseLayout.astro`: Globales Seitengerüst mit Font-Preload, Pre-Paint-Boot (Theme, `.js`-Klasse, `?reading=brief`), `hreflang` (nur indexierbare Seiten), GA4-Consent-Default, `SEOHead.astro`, SSR-Header/-Footer, optionalem Sprachhinweis, `<dialog closedby="any">`-Overlays, schlanker `#v6-data`-Payload (`getV6ClientPayload`) und `AnalyticsConsent.astro`.
- `src/components/views`: Seiten-Views (`V6HomeView.astro`, `V6ProjectView.astro`, `V6LegalView.astro`, `V6ContactResultView.astro`).
- `src/components`: `SEOHead.astro`, `AnalyticsConsent.astro`.
- `src/lib`: `v6-data.ts` (Content-Collection-Loader mit harten Build-Checks für EN-Übersetzungen & Logos + routenspezifische Client-Payload), `v6-ui.ts`, `v6-case-visuals.ts`, `v6-icons.ts`, `contact-handler.ts`, `contact-attachments.ts`, `site.ts`, `seo.ts`, `i18n.ts`, `analytics.ts`, `content.ts`.
- `src/scripts`: `v6-types.ts`, `v6-chrome.ts`, `v6-home.ts`.
- `src/content`: Aktive Collections `projects`, `projectsEn`, `experience` (plus `blog/` als unveröffentlichte Entwürfe).
- `public`: `fonts/` (WOFF2 + Lizenzen), `images/`, `CNAME`, `_headers`, `_redirects`, `robots.txt`, `site.webmanifest`, Icons.

## Content-Regeln

- Projektseiten gehören nach `src/content/projects/de` und `src/content/projects/en`; jede DE-Case-Study braucht eine passende EN-Übersetzung mit identischem `translationKey` (fehlendes EN bricht den Build).
- Experience-Daten gehören als JSON nach `src/content/experience`; jede Station braucht eine EN-Übersetzung und einen Eintrag in `EXPERIENCE_LOGOS` in `src/lib/v6-data.ts`.
- Vertrauliche Projektdetails dürfen nicht rekonstruiert werden. Nutze anonymisierte, allgemein beschreibende Formulierungen.
- Keine personenbezogenen Daten, Kundennamen, internen Systeme oder erfundenen Metriken ergänzen.
- Deutsche Ansprache bleibt durchgängig beim förmlichen **Sie**.

## Styling & Barrierefreiheit

- Nutze ausschließlich die Design-Tokens in `src/styles/global.css` (`--bg`, `--s1..3`, `--ink`, `--ink-2`, `--ink-3`, `--line`, `--line-strong`, `--grid`, `--acc`, `--on-acc`, `--acc-wash`, `--ok`, `--bad`). Jedes Farb-Token ist ein `light-dark()`-Paar; `data-theme` auf `<html>` setzt `color-scheme`. Die alten Namen (`--surface-*`, `--brass*`, `--blue*`, `--danger`) bleiben nur als Aliase für Unterseiten bestehen – keinen zweiten Farbton einführen.
- Zurückgestufte Zustände (Filter, Belegnetz) tauschen Farb-Tokens statt `opacity`; Canvas-Labels liegen auf einer deckenden `--s1`-Plakette (Kontrast ≥ 5,8:1).
- Beide Farbschemata (`[data-theme="dark"]` und `[data-theme="light"]`) müssen WCAG-AA-Kontrast einhalten.
- Alle interaktiven Elemente sind per Tastatur bedienbar (`Ctrl+K`, Tab/Pfeile, Escape), respektieren `prefers-reduced-motion` (Eco-Modus) und funktionieren ohne horizontalen Overflow von 320 px bis 1440 px+.
- Progressive Enhancement: Alle Inhalte (Domänen, Stationen, alle vier Case-Phasen) stehen im SSR-HTML. Nur skriptabhängige Bedienelemente tragen `.js-only`/`hidden` und erscheinen erst mit `html.js`.
- Lesemodus „2-Min.-Kurzfassung“: `data-reading="brief"` auf `<html>`, umschaltbar in Hero, Kopfzeile (≥ 1400 px) und Menü, teilbar über `?reading=brief`, nicht gespeichert. Markup-Vertrag: `data-brief-hide` (ausblenden), `data-brief-only` (nur in der Kurzfassung), `data-brief-scope` + `data-brief-secondary` + `data-brief-expand` (einklappbar), `data-brief-key` (hervorgehoben).
- Das Belegnetz (Canvas 2D) rotiert nie im Leerlauf, stoppt außerhalb des Viewports und zeichnet bei `prefers-reduced-motion` nur statische Frames.
- Subpages (`/projects/[slug]/`, `/impressum/`, `/datenschutz/`, `/kontakt/*`, `/404`) dürfen keinen `v6-home`-Chunk laden. three, gsap und lenis sind keine Abhängigkeiten mehr und werden nicht wieder eingeführt.

## Assets, SEO & Deployment

- Das Hero- und Social-Preview-Bild ist `/images/tedd-schreiner-hero.jpg`; OG-Preview via `npm run generate:og` (`public/images/social-preview.jpg`).
- OG-Preview gibt es je Sprache (`social-preview.jpg` DE, `social-preview-en.jpg` EN); `npm run check:og` prüft beide. librsvg rendert nur installierte Systemschriften, daher Font-Stacks mit Linux-Fallbacks und Breitenreserve beibehalten.
- Favicon-Quelle ist `public/favicon.svg`; `npm run generate:icons` rendert daraus `apple-touch-icon.png`, `icon-192.png`, `icon-512.png` und `favicon.ico`.
- Fotos werden als WebP (`<picture>` mit JPG-Fallback) ausgeliefert; nach Änderung eines Original-JPGs `npm run optimize:images` ausführen.
- Canonical URLs zeigen auf `https://teddschreiner.de`; keine `hreflang`-Links auf `noindex`-Seiten und kein automatischer Sprach-Redirect.
- `public/_headers` setzt Security-Header und schützt Preview-/Branch-Deployments (`*.pages.dev`) per `X-Robots-Tag: noindex, nofollow`.
- `public/_redirects` hält Legacy-Routen per 301 dauerhaft erreichbar; Domain-/HTTPS-Weiterleitungen liegen in Cloudflare.
- Keine externen Webfonts und kein ungefragtes Tracking; GA4 (`G-W6T1TJ8W7N`) darf erst nach Opt-in geladen werden.

## Qualitäts-Gates & Git-Regeln

- Vor Commit, Push oder PR immer `npm run quality` ausführen und Ergebnis verifizieren.
- Keine generierten Ordner (`dist`, `.astro`, `node_modules`) oder temporären Logs committen.
- Rechtliche Seiten (`impressum`, `datenschutz`) nur mit besonderer Vorsicht ändern.
