import { cp, readFile, writeFile, rename, readdir, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';

const HERE = dirname(fileURLToPath(import.meta.url));
export const TEMPLATES = join(HERE, '..', 'templates');

export const toPkgName = (s) => s.trim().toLowerCase().replace(/[^a-z0-9._~-]+/g, '-').replace(/^[-._]+|[-._]+$/g, '') || 'my-project';
export const isEmptyDir = async (d) => !existsSync(d) || (await readdir(d)).filter((f) => f !== '.git').length === 0;
export const githubUrl = (v) => (/^https?:\/\//.test(v) ? v.replace(/\/$/, '') : `https://github.com/${v.replace(/^\/|\/$/g, '')}`);

export function detectPM() {
  const ua = process.env.npm_config_user_agent || '';
  return ['pnpm', 'yarn', 'bun'].find((p) => ua.startsWith(p)) || 'npm';
}

/** answers → the `const project = {…}` block in config.js */
function projectBlock(a) {
  const q = JSON.stringify;
  return `// <dropoutlab:project> — filled by create-dropoutlab; safe to edit
const project = {
  name: ${q(a.name)},
  tagline: ${q(a.tagline)},
  description: ${q(a.description)},
  pkg: ${q(a.pkg)},
  github: ${q(a.github)},
  npm: ${q(`https://www.npmjs.com/package/${a.pkg}`)},
  author: ${q(a.author)},
  authorUrl: ${q(a.authorUrl)},
  url: ${q(a.url)},
  version: '1.0.0',
  accent: ${q(a.accent)},
  year: ${new Date().getFullYear()},
};
// </dropoutlab:project>`;
}

export async function scaffold({ template, dir, answers }) {
  const src = join(TEMPLATES, template);
  if (!existsSync(src)) throw new Error(`template "${template}" not found`);
  await mkdir(dir, { recursive: true });
  await cp(src, dir, { recursive: true });
  if (existsSync(join(dir, '_gitignore'))) await rename(join(dir, '_gitignore'), join(dir, '.gitignore'));

  const pj = join(dir, 'package.json');
  const pkg = JSON.parse(await readFile(pj, 'utf8'));
  Object.assign(pkg, { name: answers.pkg, description: answers.description });
  await writeFile(pj, JSON.stringify(pkg, null, 2) + '\n');

  const cf = join(dir, 'config.js');
  const cfg = await readFile(cf, 'utf8');
  const re = /\/\/ <dropoutlab:project>[^\n]*\n[\s\S]*?\/\/ <\/dropoutlab:project>/;
  if (!re.test(cfg)) throw new Error('config.js: <dropoutlab:project> markers missing');
  await writeFile(cf, cfg.replace(re, () => projectBlock(answers)));

  const { sync } = await import(pathToFileURL(join(dir, 'scripts/sync.mjs')).href);
  await sync(dir);
}

export function gitInit(dir) {
  if (existsSync(join(dir, '.git'))) return false;
  return spawnSync('git', ['init', '-q'], { cwd: dir, stdio: 'ignore' }).status === 0;
}
