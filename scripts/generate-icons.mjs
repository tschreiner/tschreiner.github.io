import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import sharp from 'sharp';

// Renders the app icons and favicon.ico from public/favicon.svg. Run after changing the favicon:
// npm run generate:icons
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.resolve(__dirname, '..', 'public');
const svg = await readFile(path.join(publicDir, 'favicon.svg'));
const viewBoxSize = 64;

// Rasterise at the target size instead of downscaling a large render, so small sizes stay crisp.
const renderPng = (size, source = svg, sourceSize = viewBoxSize) =>
  sharp(source, { density: (72 * size) / sourceSize })
    .resize(size, size)
    .png({ compressionLevel: 9 })
    .toBuffer();

// At 16 px the 3-unit frame would fall between pixels. This variant snaps the frame to pixel row 1 and
// enlarges the letters; colours and composition match favicon.svg.
const svg16 = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16">
  <rect width="16" height="16" fill="#0a0d12" />
  <rect x="1.5" y="1.5" width="13" height="13" fill="none" stroke="#f5b544" stroke-width="1" />
  <text x="8" y="11.2" fill="#f5b544" font-family="Segoe UI, Arial, Liberation Sans, DejaVu Sans, sans-serif"
    font-size="8.6" font-weight="700" text-anchor="middle">TS</text>
</svg>`);

const pngTargets = [
  ['apple-touch-icon.png', 180],
  ['icon-192.png', 192],
  ['icon-512.png', 512],
];

for (const [fileName, size] of pngTargets) {
  await writeFile(path.join(publicDir, fileName), await renderPng(size));
  console.log(`Generated public/${fileName} (${size}x${size})`);
}

// ICO container with PNG payloads: ICONDIR (6 bytes), one 16-byte ICONDIRENTRY per image, then the images.
const icoSizes = [16, 32];
const payloads = await Promise.all(icoSizes.map((size) => (size === 16 ? renderPng(16, svg16, 16) : renderPng(size))));
const header = Buffer.alloc(6 + 16 * icoSizes.length);
header.writeUInt16LE(0, 0); // reserved
header.writeUInt16LE(1, 2); // type: icon
header.writeUInt16LE(icoSizes.length, 4);

let offset = header.length;
icoSizes.forEach((size, index) => {
  const entry = 6 + index * 16;
  header.writeUInt8(size % 256, entry); // width (0 means 256)
  header.writeUInt8(size % 256, entry + 1); // height
  header.writeUInt8(0, entry + 2); // palette colours
  header.writeUInt8(0, entry + 3); // reserved
  header.writeUInt16LE(1, entry + 4); // colour planes
  header.writeUInt16LE(32, entry + 6); // bits per pixel
  header.writeUInt32LE(payloads[index].length, entry + 8);
  header.writeUInt32LE(offset, entry + 12);
  offset += payloads[index].length;
});

await writeFile(path.join(publicDir, 'favicon.ico'), Buffer.concat([header, ...payloads]));
console.log(`Generated public/favicon.ico (${icoSizes.join(' + ')} px)`);
