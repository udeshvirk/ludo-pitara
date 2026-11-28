// Build the itch.io cover image (630×500, itch's recommended size) from the
// gameplay screenshots: node scripts/gen-itch-cover.mjs → itch/cover.png
// Run by hand after refreshing public/screenshots/, like gen-og.mjs.

import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const W = 630, H = 500;

const bg = Buffer.from(`
<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="g" cx="25%" cy="20%" r="95%">
      <stop offset="0" stop-color="#3a1a5e"/><stop offset="1" stop-color="#190a2e"/>
    </radialGradient>
  </defs>
  <rect width="100%" height="100%" fill="url(#g)"/>
  <text x="30" y="150" font-family="Arial Rounded MT Bold, Helvetica, Arial" font-size="46" font-weight="700" fill="#fff8e7">Ludo</text>
  <text x="30" y="202" font-family="Arial Rounded MT Bold, Helvetica, Arial" font-size="46" font-weight="700" fill="#fff8e7">Pitara</text>
  <text x="31" y="240" font-family="Helvetica, Arial" font-size="14.5" fill="rgba(255,248,231,0.75)">Ludo · Snakes &amp; Ladders · Dice</text>
  <g font-family="Helvetica, Arial" font-size="18" font-weight="700" fill="#ffd966">
    <text x="31" y="300">✓ Free, no ads</text>
    <text x="31" y="330">✓ Plays offline</text>
    <text x="31" y="360">✓ Friends or bots</text>
  </g>
</svg>`);

async function phone(file, h) {
  const w = Math.round(h * 585 / 1266);
  const r = Math.round(w * 0.09);
  const mask = Buffer.from(`<svg width="${w}" height="${h}"><rect width="${w}" height="${h}" rx="${r}" fill="#fff"/></svg>`);
  const shot = await sharp(resolve(root, 'public/screenshots', file)).resize(w, h)
    .composite([{ input: mask, blend: 'dest-in' }]).png().toBuffer();
  const pad = 5;
  const rim = Buffer.from(`<svg width="${w + pad * 2}" height="${h + pad * 2}"><rect width="100%" height="100%" rx="${r + pad}" fill="#d4a017"/></svg>`);
  return sharp(rim).composite([{ input: shot, left: pad, top: pad }]).png().toBuffer();
}

const snl = await phone('snakes-and-ladders.png', 400);
const ludo = await phone('ludo.png', 440);

await mkdir(resolve(root, 'itch'), { recursive: true });
await sharp(bg)
  .composite([
    { input: snl, left: 280, top: 60 },
    { input: ludo, left: 405, top: 25 },
  ])
  .png({ compressionLevel: 9 })
  .toFile(resolve(root, 'itch/cover.png'));
console.log('wrote itch/cover.png');
