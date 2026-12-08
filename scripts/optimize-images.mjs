import { stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import sharp from 'sharp';

// Derives the WebP delivery variants from the JPEG originals (which stay as fallback and OG source)
// and palette-compresses oversized logo PNGs. Safe to re-run: npm run optimize:images
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const imagesDir = path.resolve(__dirname, '..', 'public', 'images');

const webpTargets = [
  { source: 'tedd-schreiner-hero.jpg', width: 1200, quality: 82 },
  // Grainy source: quality 70 keeps it near 115 KB without visible loss (82 would be ~140 KB). Native width,
  // because 1122x1402 has no smaller integer size with the same aspect ratio and the img uses it for its height.
  { source: 'drk-engagement.jpg', width: 1122, quality: 70 },
  { source: 'profile.jpg', width: 1000, quality: 82 },
];

const formatKb = (bytes) => `${(bytes / 1024).toFixed(1)} KB`;

for (const { source, width, quality } of webpTargets) {
  const sourcePath = path.join(imagesDir, source);
  const targetPath = sourcePath.replace(/\.jpe?g$/i, '.webp');
  const output = await sharp(sourcePath)
    .resize({ width, withoutEnlargement: true })
    .webp({ quality, effort: 6 })
    .toBuffer({ resolveWithObject: true });

  await writeFile(targetPath, output.data);
  console.log(
    `${path.basename(targetPath)}: ${output.info.width}x${output.info.height}, ${formatKb((await stat(sourcePath)).size)} -> ${formatKb(output.data.length)}`,
  );
}

// Logos render at most ~110 CSS px wide; 360 px covers 3x density. Palette PNGs are skipped, so
// re-running does not quantise an already optimised file a second time.
const logoTargets = [{ source: 'logos/wunschgutschein.png', width: 360 }];

for (const { source, width } of logoTargets) {
  const sourcePath = path.join(imagesDir, source);
  const metadata = await sharp(sourcePath).metadata();

  if (metadata.isPalette) {
    console.log(`${source}: already palette-optimised, skipped`);
    continue;
  }

  const before = (await stat(sourcePath)).size;
  const output = await sharp(sourcePath)
    .resize({ width, withoutEnlargement: true })
    .png({ palette: true, colours: 64, dither: 1, effort: 10, compressionLevel: 9 })
    .toBuffer();

  await writeFile(sourcePath, output);
  console.log(`${source}: ${formatKb(before)} -> ${formatKb(output.length)}`);
}
