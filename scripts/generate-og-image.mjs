import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const portraitPath = path.join(rootDir, 'public', 'images', 'tedd-schreiner-hero.jpg');

const width = 1200;
const height = 630;

// Leitstand tokens (dark scheme). Kept literal here because the image is rendered outside the browser.
const color = {
  paper: '#0a0d12',
  surface: '#10151d',
  ink: '#e8edf2',
  ink2: '#a9b4c0',
  accent: '#f5b544',
};

// librsvg only renders installed system fonts. The stacks end in fonts that exist on the Linux build
// images (Cloudflare Pages, GitHub Actions), and every line keeps ~15 % horizontal slack for wider fallbacks.
const sans = "'Segoe UI', 'Helvetica Neue', Arial, 'Liberation Sans', 'DejaVu Sans', sans-serif";
const mono = "Consolas, 'Courier New', 'Liberation Mono', 'DejaVu Sans Mono', monospace";

const locales = {
  de: {
    outputPath: path.join(rootDir, 'public', 'images', 'social-preview.jpg'),
    headline: ['Systeme bauen,', 'die im Betrieb tragen.'],
    subline: 'DevOps Engineer · Cloud, Automation & AI Engineering',
    footer: 'teddschreiner.de · Hamburg / Brilon',
  },
  en: {
    outputPath: path.join(rootDir, 'public', 'images', 'social-preview-en.jpg'),
    headline: ['Systems built', 'to hold in operations.'],
    subline: 'DevOps Engineer · Cloud, Automation & AI Engineering',
    footer: 'teddschreiner.de/en/ · Hamburg / Brilon, Germany',
  },
};

const shared = {
  name: 'Tedd Schreiner',
  kicker: '01 · DEVOPS · AWS CLOUD · AUTOMATION',
};

const escapeXml = (value) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Left column geometry.
const left = 64;
const columnRight = 680;

// Right column: framed portrait, 60 px from the top, bottom and right edge.
const frame = { x: 740, y: 60, w: 400, h: 510 };
const mat = 8;
const photo = { x: frame.x + mat, y: frame.y + mat, w: frame.w - 2 * mat, h: frame.h - 2 * mat };
const bracket = { len: 26, stroke: 3 };

const cornerBrackets = () => {
  const { x, y, w, h } = frame;
  const l = bracket.len;
  const o = bracket.stroke / 2;
  const x2 = x + w;
  const y2 = y + h;

  return [
    `M${x + o} ${y + l}V${y + o}H${x + l}`,
    `M${x2 - l} ${y + o}H${x2 - o}V${y + l}`,
    `M${x + o} ${y2 - l}V${y2 - o}H${x + l}`,
    `M${x2 - l} ${y2 - o}H${x2 - o}V${y2 - l}`,
  ]
    .map(
      (d) =>
        `<path d="${d}" fill="none" stroke="${color.accent}" stroke-width="${bracket.stroke}" stroke-linecap="square" />`,
    )
    .join('\n  ');
};

// Layer 1: background, grid, typography and the frame surface. The portrait is composited on top of it.
const renderBase = (copy) => `
<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse">
      <path d="M 48 0 L 0 0 0 48" fill="none" stroke="${color.ink}" stroke-opacity="0.045" stroke-width="1" />
    </pattern>
  </defs>
  <rect width="${width}" height="${height}" fill="${color.paper}" />
  <rect width="${width}" height="${height}" fill="url(#grid)" />

  <g transform="translate(${left - 1} ${frame.y - 1})">
    <rect x="1" y="1" width="70" height="70" fill="${color.surface}" stroke="${color.accent}" stroke-width="2" />
    <text x="36" y="47" font-family="${sans}" font-size="30" font-weight="700" letter-spacing="1" text-anchor="middle" fill="${color.accent}">TS</text>
  </g>

  <text x="${left}" y="200" font-family="${mono}" font-size="18" font-weight="700" letter-spacing="2.5" fill="${color.accent}">${escapeXml(shared.kicker)}</text>
  <text x="${left - 3}" y="276" font-family="${sans}" font-size="70" font-weight="700" letter-spacing="-1" fill="${color.ink}">${escapeXml(shared.name)}</text>
  <text x="${left}" y="346" font-family="${sans}" font-size="42" font-weight="700" fill="${color.ink}">${escapeXml(copy.headline[0])}</text>
  <text x="${left}" y="398" font-family="${sans}" font-size="42" font-weight="700" fill="${color.accent}">${escapeXml(copy.headline[1])}</text>
  <text x="${left}" y="458" font-family="${sans}" font-size="21" font-weight="400" fill="${color.ink2}">${escapeXml(copy.subline)}</text>

  <line x1="${left}" y1="522.5" x2="${columnRight}" y2="522.5" stroke="${color.ink}" stroke-opacity="0.16" stroke-width="1" />
  <text x="${left}" y="562" font-family="${mono}" font-size="17" letter-spacing="0.5" fill="${color.ink2}">${escapeXml(copy.footer)}</text>

  <rect x="${frame.x}" y="${frame.y}" width="${frame.w}" height="${frame.h}" fill="${color.surface}" />
</svg>`;

// Layer 2: frame hairlines and corner brackets, drawn above the portrait (analog .feed-frame on the site).
const chrome = `
<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
  <rect x="${frame.x + 0.5}" y="${frame.y + 0.5}" width="${frame.w - 1}" height="${frame.h - 1}" fill="none" stroke="${color.ink}" stroke-opacity="0.18" stroke-width="1" />
  <rect x="${photo.x - 0.5}" y="${photo.y - 0.5}" width="${photo.w + 1}" height="${photo.h + 1}" fill="none" stroke="${color.ink}" stroke-opacity="0.14" stroke-width="1" />
  ${cornerBrackets()}
</svg>`;

// Head and upper body: a portrait crop around the face, which sits centred in the top fifth of the square source.
const portraitCrop = { left: 360, top: 40, width: 880 };
portraitCrop.height = Math.round((portraitCrop.width * photo.h) / photo.w);

const portrait = await sharp(portraitPath)
  .extract(portraitCrop)
  .resize(photo.w, photo.h, { fit: 'cover' })
  .toBuffer();

const renderImage = async (copy) => {
  const base = await sharp(Buffer.from(renderBase(copy))).png().toBuffer();

  return sharp(base)
    .composite([
      { input: portrait, top: photo.y, left: photo.x },
      { input: Buffer.from(chrome), top: 0, left: 0 },
    ])
    .jpeg({ quality: 88, mozjpeg: true })
    .toBuffer();
};

const checkOnly = process.argv.includes('--check');
const checkBytes = process.argv.includes('--check-bytes');
let outdated = false;

for (const [locale, copy] of Object.entries(locales)) {
  const relativePath = path.relative(rootDir, copy.outputPath);

  if (checkOnly) {
    const currentImage = await readFile(copy.outputPath).catch(() => null);
    if (!currentImage) {
      console.error(`${relativePath} (${locale}) is missing. Run npm run generate:og.`);
      outdated = true;
      continue;
    }

    const meta = await sharp(currentImage).metadata().catch(() => null);
    if (!meta || meta.format !== 'jpeg' || meta.width !== width || meta.height !== height || currentImage.length < 10_000) {
      console.error(`${relativePath} (${locale}) is invalid (expected ${width}x${height} JPEG). Run npm run generate:og.`);
      outdated = true;
      continue;
    }

    if (checkBytes) {
      const expected = await renderImage(copy);
      if (!currentImage.equals(expected)) {
        console.error(`${relativePath} (${locale}) bytes differ from local render. Run npm run generate:og.`);
        outdated = true;
        continue;
      }
    }

    console.log(`${relativePath} (${locale}) is valid (${meta.width}x${meta.height}, ${Math.round(currentImage.length / 1024)} KB).`);
  } else {
    const image = await renderImage(copy);
    await mkdir(path.dirname(copy.outputPath), { recursive: true });
    await writeFile(copy.outputPath, image);
    console.log(`Generated ${relativePath} (${locale}, ${width}x${height})`);
  }
}

if (outdated) {
  process.exit(1);
}
