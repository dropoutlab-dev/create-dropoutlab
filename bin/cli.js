#!/usr/bin/env node
import { resolve, basename, relative } from 'node:path';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { c, text, select, confirm, Cancel, interactive } from '../src/ui.js';
import { scaffold, toPkgName, isEmptyDir, githubUrl, detectPM, gitInit } from '../src/scaffold.js';

const pkg = JSON.parse(readFileSync(fileURLToPath(new URL('../package.json', import.meta.url)), 'utf8'));
const BOOL = new Set(['yes', 'no-git', 'help', 'version']);
const argv = process.argv.slice(2), flags = {}, pos = [];
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a.startsWith('--')) {
    const [k, v] = a.slice(2).split('=');
    flags[k] = v ?? (BOOL.has(k) ? true : argv[++i]);
  } else if (a === '-y') flags.yes = true;
  else if (a === '-t') flags.template = argv[++i];
  else if (a === '-h') flags.help = true;
  else if (a === '-v') flags.version = true;
  else pos.push(a);
}

if (flags.version) { console.log(pkg.version); process.exit(0); }
if (flags.help) {
  console.log(`
  ${c.bold('create-dropoutlab')} ${c.dim('v' + pkg.version)}

  ${c.bold('Usage')}
    npm create dropoutlab@latest [dir] [options]
    pnpm create dropoutlab   yarn create dropoutlab   bun create dropoutlab

  ${c.bold('Options')}
    -t, --template <id>      spa-html | react-next ${c.dim('(soon)')}
    -y, --yes                accept defaults, no prompts
        --tagline <text>     hero headline
        --description <txt>  one-line description
        --github <user/repo>
        --author <name>
        --accent <#rrggbb>   brand colour
        --no-git             skip git init
    -h, --help    -v, --version
`);
  process.exit(0);
}

const TEMPLATES = [
  { value: 'spa-html', label: 'SPA HTML', hint: 'config-driven landing / docs site, no framework' },
  { value: 'react-next', label: 'React / Next.js', hint: 'coming soon', disabled: true },
];
const ACCENTS = [
  { value: '#7c5cff', label: 'Violet', hint: '#7c5cff' }, { value: '#2563eb', label: 'Blue', hint: '#2563eb' },
  { value: '#10b981', label: 'Emerald', hint: '#10b981' }, { value: '#e11d48', label: 'Rose', hint: '#e11d48' },
  { value: '#f97316', label: 'Orange', hint: '#f97316' }, { value: 'custom', label: 'Custom hex…' },
];
const HEX = /^#[0-9a-f]{6}$/i;

async function main() {
  console.log(`\n${c.bold(c.magenta('  dropoutlab'))} ${c.dim('v' + pkg.version)}\n`);
  const yes = Boolean(flags.yes) || !interactive;

  let template = flags.template;
  if (template === 'react-next') { console.log(`${c.yellow('!')} React / Next.js template is coming soon. Use ${c.bold('spa-html')} for now.`); process.exit(1); }
  if (!template) template = yes ? 'spa-html' : await select({ message: 'Which template?', options: TEMPLATES });
  if (template !== 'spa-html') throw new Error(`unknown template "${template}"`);

  const nameOk = (v) => (/^[a-z0-9][a-z0-9._-]*$/i.test(v) ? '' : 'Use letters, numbers, - _ .');
  const dirArg = pos[0] || (yes ? 'my-project' : await text({ message: 'Project name', initial: 'my-project', validate: nameOk }));
  const dir = resolve(process.cwd(), dirArg);
  const name = basename(dir);
  const pkgName = toPkgName(name);

  if (!(await isEmptyDir(dir))) {
    if (yes) throw new Error(`${relative(process.cwd(), dir) || '.'} is not empty`);
    if (!(await confirm({ message: `${c.yellow(name)} is not empty. Continue and merge files?`, initial: false }))) throw new Cancel();
  }

  const ask = (key, message, initial) => (flags[key] ? String(flags[key]) : yes ? initial : text({ message, initial }));
  const tagline = await ask('tagline', 'Tagline (hero headline)', 'Build something people love');
  const description = await ask('description', 'One-line description', 'A fast, accessible documentation landing page — configured from one file.');
  const ghRaw = await ask('github', 'GitHub repo (user/repo)', `your-name/${pkgName}`);
  const author = await ask('author', 'Author', 'Your Name');

  let accent = flags.accent;
  if (!accent) accent = yes ? '#7c5cff' : await select({ message: 'Accent colour', options: ACCENTS });
  if (accent === 'custom') accent = await text({ message: 'Hex colour', initial: '#7c5cff', validate: (v) => (HEX.test(v) ? '' : 'Expected #rrggbb') });
  if (!HEX.test(accent)) throw new Error(`invalid accent "${accent}" (expected #rrggbb)`);

  const github = githubUrl(ghRaw);
  const answers = { name, pkg: pkgName, tagline, description, github, author, authorUrl: github.split('/').slice(0, 4).join('/'), url: 'https://example.com/', accent: accent.toLowerCase() };

  process.stdout.write(`\n${c.dim('  scaffolding…')} `);
  await scaffold({ template, dir, answers });
  const git = flags['no-git'] ? false : gitInit(dir);
  console.log(c.green('done'));

  const pm = detectPM();
  const run = (s) => (pm === 'npm' ? `npm run ${s}` : `${pm} ${s}`);
  const rel = relative(process.cwd(), dir);
  const cd = rel && !rel.startsWith('..') ? rel : dir;
  console.log(`
  ${c.green('✔')} ${c.bold(name)} ready${git ? c.dim('  (git initialised)') : ''}

  ${c.bold('Next')}
    ${cd !== process.cwd() ? `cd ${cd}\n    ` : ''}${run('dev')}           ${c.dim('# dev server + live reload')}
    ${c.dim('then open')} ${c.cyan('/dashboard.html')} ${c.dim('to customise from the GUI')}

  ${c.bold('Files')}
    config.js        ${c.dim('single customisation entrypoint')}
    dashboard.html   ${c.dim('GUI for config.js (html · css · js)')}
    ${run('build')}       ${c.dim('static site → dist/')}
`);
}

main().catch((e) => {
  if (e instanceof Cancel) { console.log(`\n${c.yellow('✖')} cancelled`); process.exit(130); }
  console.error(`\n${c.red('✖')} ${e.message}`); process.exit(1);
});
