#!/usr/bin/env node
/**
 * scripts/preflight.mjs
 * Run by `npm prepublishOnly`. Blocks a publish if the package is not ready.
 */
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const red = (s) => `\x1b[31m${s}\x1b[0m`;
const green = (s) => `\x1b[32m${s}\x1b[0m`;
const bold = (s) => `\x1b[1m${s}\x1b[0m`;
const errors = [];
const warn = [];
const check = (label, ok, msg) => { ok ? null : errors.push(`${red('✖')} ${label}: ${msg}`); };
const soft = (label, ok, msg) => { ok ? null : warn.push(`${'\x1b[33m!!\x1b[0m'} ${label}: ${msg}`); };

// 1. package.json sanity
const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'));
check('name', pkg.name === 'create-dropoutlab', `expected "create-dropoutlab", got "${pkg.name}"`);
check('version', /^\d+\.\d+\.\d+(-[\w.]+)?$/.test(pkg.version), `"${pkg.version}" is not a valid semver`);
check('license', pkg.license === 'MIT', `license is "${pkg.license}"`);
check('engines.node', /^>=20/.test(pkg.engines?.node || ''), `engines.node "${pkg.engines?.node}" must be >=20`);
check('repository', !pkg.repository?.url?.includes('<owner>'), `repository.url still contains <owner> placeholder`);
check('publishConfig', pkg.publishConfig?.access === 'public', 'publishConfig.access must be "public"');
check('bin.create-dropoutlab', pkg.bin?.['create-dropoutlab'] === 'bin/cli.js', 'bin.create-dropoutlab is missing or wrong');

// 2. Required files shipped to npm
const FILES = ['bin/cli.js', 'src/ui.js', 'src/scaffold.js', 'src/templates.js', 'README.md', 'LICENSE', 'CHANGELOG.md', 'blueprint.md', 'design-system.lock.json', 'package-lock.json', 'examples/materna.html'];
for (const f of FILES) check(`file: ${f}`, existsSync(join(ROOT, f)), 'missing');

// 3. Template contract files
const CONTRACT = ['config.js', 'index.html', 'dashboard.html', 'scripts/sync.mjs', 'scripts/dev.mjs', 'scripts/build.mjs', 'js/validate.js', 'js/main.js', 'js/bind-config.js', 'package.json', 'css/components.css'];
const TPL = join(ROOT, 'templates/spa-html');
for (const f of CONTRACT) check(`template: spa-html/${f}`, existsSync(join(TPL, f)), 'missing');
check('template: _gitignore', existsSync(join(TPL, '_gitignore')), 'must be _gitignore, not .gitignore (would be ignored by npm pack)');
check('template: no .gitignore', !existsSync(join(TPL, '.gitignore')), 'rename to _gitignore so npm pack includes it');

// 4. No placeholder strings in shipped files
const PLACEHOLDER_FILES = ['templates/spa-html/config.js', 'templates/spa-html/index.html', 'templates/spa-html/package.json'];
for (const f of PLACEHOLDER_FILES) {
  if (!existsSync(join(ROOT, f))) continue;
  const src = readFileSync(join(ROOT, f), 'utf8');
  soft(`placeholder in ${f}`, !/\{\{[^}]+\}\}/.test(src), 'found {{ }} placeholder — these should be <dropoutlab:project> blocks');
  check(`<owner> in ${f}`, !src.includes('<owner>'), 'hardcoded <owner> placeholder not replaced');
}

// 5. bin is executable
const { statSync } = await import('node:fs');
const binPath = join(ROOT, 'bin/cli.js');
if (existsSync(binPath)) {
  const mode = statSync(binPath).mode;
  soft('bin/cli.js is executable', (mode & 0o111) !== 0, 'run: chmod +x bin/cli.js');
}

// 6. No test/e2e in npm pack (covered by .npmignore but double-check)
const { execSync } = await import('node:child_process');
let packList = '';
try { packList = execSync('npm pack --dry-run --json 2>/dev/null', { cwd: ROOT, encoding: 'utf8' }); } catch {}
if (packList) {
  try {
    const files = JSON.parse(packList)[0]?.files?.map((f) => f.path) || [];
    check('no test/ in pack', !files.some((f) => f.startsWith('test/')), 'test/ leaked into npm pack — check .npmignore');
    check('no .github/ in pack', !files.some((f) => f.startsWith('.github/')), '.github/ leaked into npm pack');
    check('no *.py in pack', !files.some((f) => f.endsWith('.py')), '.py files leaked into npm pack');
    soft('pack size', files.length < 400, `${files.length} files in pack — unexpectedly large`);
  } catch {}
}

// 7. Quick smoke test: CLI --version
try {
  const v = execSync(`node "${binPath}" --version`, { cwd: ROOT, encoding: 'utf8' }).trim();
  check('cli --version matches package.json', v === pkg.version, `cli says "${v}", package.json says "${pkg.version}"`);
} catch (e) {
  errors.push(`${red('✖')} cli --version: ${e.message}`);
}

// Report
if (warn.length) { console.log('\n' + bold('Warnings:')); warn.forEach((w) => console.log(' ' + w)); }
if (errors.length) {
  console.log('\n' + bold(red('Preflight FAILED — fix before publishing:'))); errors.forEach((e) => console.log(' ' + e));
  process.exit(1);
}
console.log('\n' + green('✔ Preflight passed — safe to publish\n'));
