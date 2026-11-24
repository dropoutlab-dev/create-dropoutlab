/* Static build → dist/. No bundler: ES modules ship as-is, CSS @imports are inlined into one file.
   node scripts/build.mjs [--dashboard] */
import { readFile, writeFile, mkdir, cp, rm, readdir } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { sync } from './sync.mjs';

const OUT = 'dist';
await sync();
await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });

const inline = async (file) => (await readFile(file, 'utf8')).replace(/@import\s+["'](.+?)["'];?/g, '\u0000$1\u0000')
  .split('\u0000').reduce(async (accP, part, i) => (i % 2 ? (await accP) + (await inline(join(dirname(file), part))) : (await accP) + part), Promise.resolve(''));

await mkdir(join(OUT, 'css'), { recursive: true });
await writeFile(join(OUT, 'css/main.css'), (await inline('css/main.css')).replace(/\n{3,}/g, '\n\n'));
await cp('js', join(OUT, 'js'), { recursive: true });
for (const f of ['index.html', 'config.js', 'robots.txt', 'sitemap.xml', 'llms.txt']) await cp(f, join(OUT, f));
if (process.argv.includes('--dashboard')) await cp('dashboard.html', join(OUT, 'dashboard.html'));
if ((await readdir('.')).includes('assets')) await cp('assets', join(OUT, 'assets'), { recursive: true });
console.log(`✔ built → ${OUT}/  (preview: npm run preview)`);
