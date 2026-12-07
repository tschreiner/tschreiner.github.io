# teddschreiner.de

Statische Personal-Brand-Website für Tedd Schreiner im Designsystem **Flagship WebGL Studio** (Cinema Obsidian / Daylight Gallery) mit Fokus auf AWS Cloud, Automatisierung, Netzwerkautomatisierung, Network Source of Truth und AI-assisted Software Engineering.

## Stack

- Astro 7 (statischer Build nach `dist` für Cloudflare Pages)
- TypeScript, MDX, Astro Content Collections (`src/content/`)
- Three.js (dynamisch nur auf der Startseite geladen), GSAP + ScrollTrigger, Lenis
- Selbst gehostete Variable-WOFF2-Schriften unter `public/fonts/` (`Space Grotesk`, `IBM Plex Sans`, `JetBrains Mono`)
- Consent-basiertes Google Analytics 4 (`G-W6T1TJ8W7N`, Consent Mode v2, Opt-in)

## Routen & Weiterleitungen

- `/` & `/en/`: Fünf-Akte-Monografie (Auftakt, System mit interaktiver 3D-Architekturskulptur, Praxis mit gestuften Case-Study-Schemata, Werdegang mit Filter & A4-Druck-CV, Kontakt-Entwurf)
- `/projects/[slug]/` & `/en/projects/[slug]/`: Dedizierte Case-Study-Monografien mit serverseitig gerenderten Architektur-Schemata und `TechArticle`-JSON-LD
- `/impressum/`, `/datenschutz/`, `/en/impressum/`, `/en/datenschutz/`: Rechtliche Pflichtseiten (`noindex`)
- `/404.html`, `/en/404/`, `/sitemap.xml`, `/rss.xml`
- `public/_redirects`: 301-Weiterleitungen für Legacy-Pfade (`/about`, `/cv`, `/projects`, `/contact`, `/blog`, `/mentoring` in DE/EN) sowie `www`/HTTP → `https://teddschreiner.de`

## Lokale Entwicklung

```bash
npm ci
npm run dev
npm run check
npm run build
npm run quality
npm run preview
```

`npm run quality` ist das Quality Gate vor PR, Push oder Deployment-relevanten Änderungen. Der GitHub-Actions-Workflow `.github/workflows/quality.yml` führt denselben Check mit `npm ci` aus.

## Cloudflare Pages

- Production Branch: `main`
- Build Command: `npm run build`
- Output Directory: `dist`
- Node.js: `22.12.0` oder neuer (`NODE_VERSION=22.12.0`)
- Kein Wrangler erforderlich; die Seite bleibt ein statischer Astro-Build.

`public/CNAME` enthält die Custom Domain. `public/_headers` setzt Security-Header, langes Caching für `/fonts/*` und hält `*.pages.dev`-Preview-URLs per `X-Robots-Tag` auf `noindex`.

## Inhalte

- Case Studies: `src/content/projects/de/` und `src/content/projects/en/`
- Experience-Daten: `src/content/experience/`
- Blog-Entwürfe (`draft: true`): `src/content/blog/`
- Site-Daten: `src/content/site/main.json` und `src/lib/site.ts`
- Studio-Datenmodell & SVG-Schemata: `src/lib/v6-data.ts`, `src/lib/v6-ui.ts`, `src/lib/v6-case-visuals.ts`

## Analytics & Datenschutz

Google Analytics 4 (`G-W6T1TJ8W7N`) ist per Opt-in über `src/components/AnalyticsConsent.astro` eingebunden. Ohne aktive Einwilligung bleibt `analytics_storage` auf `denied`, das Google-Skript wird nicht geladen und es werden keine Analytics-Cookies gesetzt. Die Auswahl lässt sich jederzeit über die Schaltfläche „Cookie-Einstellungen“ am unteren linken Seitenrand, im Footer oder über die Befehlspalette (`Ctrl+K`) ändern oder widerrufen.
