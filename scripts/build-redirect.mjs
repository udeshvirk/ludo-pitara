// Build what GitHub Pages serves at the old address
// (udeshvirk.github.io/ludo-pitara) now that the game lives at
// ludopitara.starquill.org on Cloudflare Pages: `node scripts/build-redirect.mjs`
// → dist-redirect/. CI deploys it on every push to main.
//
// - index.html / 404.html send visitors to the new site, keeping the #/route.
// - sw.js replaces the old service worker: installed copies of the app pick it
//   up on their next update check, clear their caches, unregister and reload,
//   which lands them on the redirect.
// - Old og-image files stay so share cards already posted keep their picture.

import { cpSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const NEW_SITE = 'https://ludopitara.starquill.org/';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'dist-redirect');

const page = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Ludo Pitara has moved</title>
<meta name="robots" content="noindex">
<link rel="canonical" href="${NEW_SITE}">
<script>location.replace(${JSON.stringify(NEW_SITE)} + location.hash);</script>
<meta http-equiv="refresh" content="0; url=${NEW_SITE}">
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#190a2e;color:#fff8e7;font:16px system-ui,sans-serif}a{color:#ffd966}</style>
</head>
<body><p>Ludo Pitara has moved to <a href="${NEW_SITE}">ludopitara.starquill.org</a>.</p></body>
</html>
`;

const sw = `// Retired: the game moved to ${NEW_SITE}
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', event => event.waitUntil((async () => {
  for (const key of await caches.keys()) await caches.delete(key);
  await self.registration.unregister();
  for (const client of await self.clients.matchAll({ type: 'window' })) client.navigate(client.url);
})()));
`;

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
writeFileSync(join(out, 'index.html'), page);
writeFileSync(join(out, '404.html'), page);
writeFileSync(join(out, 'sw.js'), sw);
writeFileSync(join(out, '.nojekyll'), '');
for (const name of readdirSync(join(root, 'public'))) {
  if (name.startsWith('og-image')) cpSync(join(root, 'public', name), join(out, name));
}
console.log(`wrote ${out}`);
