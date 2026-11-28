// Rasterize public/favicon.svg to the PNG sizes the manifest + iOS need.
// Run with: node scripts/gen-icons.mjs

import sharp from 'sharp';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..');
const src = resolve(root, 'public/favicon.svg');

const targets = [
  { out: 'public/pwa-192x192.png', size: 192 },
  { out: 'public/pwa-512x512.png', size: 512 },
  { out: 'public/apple-touch-icon.png', size: 180 },
];

const svg = await readFile(src);

for (const { out, size } of targets) {
  const png = await sharp(svg, { density: 384 })
    .resize(size, size, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();
  await writeFile(resolve(root, out), png);
  console.log(`wrote ${out}`);
}

// Maskable icon for Android (adaptive icons crop it to a circle, squircle,
// etc.): square full-bleed background, artwork shrunk into the 80% safe zone.
const BG = '<rect width="512" height="512" rx="112" ry="112" fill="url(#bg)"/>';
const text = svg.toString();
if (!text.includes(BG)) throw new Error('favicon.svg background rect changed; update gen-icons.mjs');
const maskable = text
  .replace(BG, '<rect width="512" height="512" fill="url(#bg)"/><g transform="translate(256 256) scale(0.78) translate(-256 -256)">')
  .replace('</svg>', '</g></svg>');
await sharp(Buffer.from(maskable), { density: 384 }).resize(512, 512).png()
  .toFile(resolve(root, 'public/pwa-maskable-512x512.png'));
console.log('wrote public/pwa-maskable-512x512.png');
