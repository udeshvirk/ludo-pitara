// Build the itch.io HTML5 upload: `npm run build:itch`
// → dist-itch/ (relative paths, no service worker) zipped to ludo-pitara-itch.zip.
// Upload the zip on itch.io as an HTML game ("This file will be played in the
// browser"); index.html sits at the zip root as itch requires.

import { execFileSync } from 'node:child_process';
import { rmSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'dist-itch');
const zip = join(root, 'ludo-pitara-itch.zip');

execFileSync('npx', ['vite', 'build', '--mode', 'itch', '--outDir', out, '--emptyOutDir'], { cwd: root, stdio: 'inherit' });

// Social-card and store images are for the website, not the game.
for (const name of readdirSync(out)) {
  if (name.startsWith('og-image')) rmSync(join(out, name));
}
rmSync(join(out, 'screenshots'), { recursive: true, force: true });

rmSync(zip, { force: true });
execFileSync('zip', ['-rq', '-X', zip, '.'], { cwd: out, stdio: 'inherit' });

const files = execFileSync('zipinfo', ['-1', zip], { encoding: 'utf8' }).trim().split('\n');
if (!files.includes('index.html')) throw new Error('index.html must be at the zip root');
console.log(`wrote ${zip} (${files.length} files, ${(statSync(zip).size / 1024).toFixed(0)} KB)`);
