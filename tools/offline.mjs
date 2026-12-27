/* Writes the list of files in sw.js, so the game can be played without a signal. Run it last, before every commit: node tools/offline.mjs
   test/check.mjs fails if the list is behind, because people would then keep the old version. */
import { createHash } from 'crypto'; import { readFileSync, readdirSync, writeFileSync } from 'fs'; import { fileURLToPath } from 'url';
const ROOT = fileURLToPath(new URL('..', import.meta.url)), walk = d => readdirSync(ROOT + d, { withFileTypes: true }).flatMap(f => f.isDirectory() ? walk(`${d}/${f.name}`) : [`${d}/${f.name}`]);
export const list = () => Object.fromEntries(['index.html', 'manifest.webmanifest', ...['lib', 'src', 'assets'].flatMap(walk).filter(f => !/LICENSE|\.txt$|\.md$/.test(f)).sort()].map(f => [f, createHash('sha256').update(readFileSync(ROOT + f)).digest('hex').slice(0, 16)]));
export const line = () => 'const FILES = ' + JSON.stringify(list()) + ';';
export const written = () => readFileSync(ROOT + 'sw.js', 'utf8').match(/^const FILES = .*$/m)[0];
if (process.argv[1] == fileURLToPath(import.meta.url)) { const was = written(), now = line(); if (was != now) writeFileSync(ROOT + 'sw.js', readFileSync(ROOT + 'sw.js', 'utf8').replace(was, () => now)); console.log(Object.keys(list()).length, 'files', was == now ? 'already listed' : 'listed'); }
