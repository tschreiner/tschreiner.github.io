# teddschreiner.de

Statische Personal-Brand-Website für Tedd Schreiner im Designsystem **Leitstand** (dunkle Leitwarte mit einem Amber-Akzent, helle Variante) mit Fokus auf AWS Cloud, Automatisierung, Netzwerkautomatisierung, Network Source of Truth und AI-assisted Software Engineering.

## Stack

- Astro 7 (statischer Build nach `dist` für Cloudflare Pages)
- TypeScript, MDX, Astro Content Collections (`src/content/projects`, `src/content/experience`)
- Cloudflare Pages Function `functions/api/contact.ts` (Resend-Versand, geteilter Handler `src/lib/contact-handler.ts` für Dev, Preview und Production)
- Client-Runtime mit striktem Code-Splitting: leichtgewichtige Chrome-Schicht (`src/scripts/v6-chrome.ts`) auf allen Routen; Home-Logik (`src/scripts/v6-home.ts`, ohne Animationsbibliothek, Canvas-2D-Belegnetz) ausschließlich auf `/` und `/en/`; kein 3D, kein WebGL, kein GSAP, kein Lenis
- Selbst gehostete Variable-WOFF2-Schriften unter `public/fonts/` (`Space Grotesk`, `IBM Plex Sans`, `JetBrains Mono`)
- Consent-basiertes Google Analytics 4 (`G-W6T1TJ8W7N`, Consent Mode v2, Opt-in)

## Routen & Weiterleitungen

- `/` & `/en/`: Fünf Akte (Auftakt mit SSR-Hero und Lesemodus-Schalter, System mit Domänen-Tabs und Canvas-2D-Belegnetz, Praxis als Case Master–Detail Problem → Vorgehen → Lösung → Ergebnis, Werdegang als Gantt mit Domänen-/Technologie-Filter & A4-Druck-CV, Kontaktformular via Resend). `?reading=brief` öffnet direkt die 2-Min.-Kurzfassung; ohne JavaScript bleibt alles als Vollansicht lesbar.
- `/projects/[slug]/` & `/en/projects/[slug]/`: Dedizierte Case-Study-Monografien mit serverseitig gerenderten Architektur-Schemata und `TechArticle`-JSON-LD
- `/impressum/`, `/datenschutz/`, `/en/impressum/`, `/en/datenschutz/`: Rechtliche Pflichtseiten (`noindex`)
- `/kontakt/gesendet/`, `/kontakt/fehler/`, `/en/contact/sent/`, `/en/contact/error/`: Statische Bestätigungs-/Fehlerseiten für den No-JS-Kontakt-Fallback (`noindex`)
- `/404.html`, `/en/404/`, `/sitemap.xml` (mit `xhtml:link`-Alternates für DE/EN)
- `public/_redirects`: 301-Weiterleitungen für Legacy-Pfade (`/about`, `/cv`, `/projects`, `/contact`, `/blog`, `/mentoring` in DE/EN). Domain-/HTTPS-Weiterleitungen (`www` / HTTP → `https://teddschreiner.de`) erfolgen auf Cloudflare-Zonenebene.

## Lokale Entwicklung

```bash
npm ci
npm run dev
npm run check
npm run build
npm run quality
npm run preview
```

`npm run quality` (`astro check && astro build && check:og`) ist das Quality Gate vor PR, Push oder Deployment-relevanten Änderungen. Der GitHub-Actions-Workflow `.github/workflows/quality.yml` führt denselben Check mit `npm ci` aus. Im Dev-Modus (`npm run dev`) stellt das Vite-Plugin in `astro.config.ts` `/api/contact` lokal bereit; für einen lokalen Test des fertigen Builds inkl. Pages Functions kann `npx wrangler pages dev dist` genutzt werden.

## Cloudflare Pages & Kontaktformular (Resend)

- Production Branch: `main`
- Build Command: `npm run build`
- Output Directory: `dist`
- Node.js: `22.12.0` oder neuer (`NODE_VERSION=22.12.0`)
- Umgebungsvariablen in Cloudflare Pages (siehe `.env.example`):
  - `RESEND_API_KEY` (erforderlich)
  - `CONTACT_FROM_EMAIL` (erforderlich, z. B. `Website Kontakt <kontakt@teddschreiner.de>`)
  - `CONTACT_TO_EMAIL` (optional, Standard `info@teddschreiner.de`)
- Empfehlung für Cloudflare-Zonenebene: zusätzlich eine WAF-Rate-Limit-Regel für `POST /api/contact` aktivieren (ergänzend zu Origin-Prüfung, Honeypot, In-Memory-Rate-Limit und Magic-Byte-Anhangprüfung).

`public/CNAME` enthält die Custom Domain. `public/_headers` setzt Security-Header (HSTS, CSP, `X-Frame-Options: DENY`), langes Caching für `/_astro/*` und `/fonts/*` und hält `*.pages.dev`-Preview-URLs per `X-Robots-Tag` auf `noindex`.

## Inhalte

- Case Studies: `src/content/projects/de/` und `src/content/projects/en/`
- Experience-Daten: `src/content/experience/`
- Blog-Entwürfe (Archiv, nicht veröffentlicht): `src/content/blog/`
- Studio-Datenmodell & SVG-Schemata: `src/lib/v6-data.ts`, `src/lib/v6-ui.ts`, `src/lib/v6-case-visuals.ts`

## Analytics & Datenschutz

Google Analytics 4 (`G-W6T1TJ8W7N`) ist per Opt-in über `src/components/AnalyticsConsent.astro` eingebunden. Ohne aktive Einwilligung bleibt `analytics_storage` auf `denied`, das Google-Skript wird nicht geladen und es werden keine Analytics-Cookies gesetzt. Die Auswahl lässt sich jederzeit über die Schaltfläche „Cookie-Einstellungen“ im Footer oder über die Befehlspalette (`Ctrl+K`) ändern oder widerrufen.
