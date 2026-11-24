import { test } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { cli, scaffold, tmp, rm, read, exists } from './helpers.js';
import { writeFileSync, mkdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
const hasGit = spawnSync('git', ['--version']).status === 0;

test('--help lists every documented option', () => {
  const r = cli(['--help']);
  assert.equal(r.status, 0);
  for (const o of ['--template', '--yes', '--tagline', '--description', '--github', '--author', '--accent', '--no-git', '--help', '--version']) assert.match(r.stdout, new RegExp(o));
});
test('--version prints package version', () => {
  const r = cli(['-v']); assert.equal(r.status, 0);
  assert.equal(r.stdout.trim(), JSON.parse(read(join(import.meta.dirname, '..', 'package.json'))).version);
});
test('creates a project non-interactively with all options applied', () => {
  const { base, dir } = scaffold(['--tagline', 'Ship it', '--description', 'Desc here', '--github', 'https://github.com/acme/proj', '--author', 'Ann', '--accent', '#7C3AED']);
  try {
    const cfg = read(dir, 'config.js');
    assert.match(cfg, /tagline: "Ship it"/); assert.match(cfg, /description: "Desc here"/);
    assert.match(cfg, /github: "https:\/\/github.com\/acme\/proj"/); assert.match(cfg, /author: "Ann"/); assert.match(cfg, /accent: "#7c3aed"/);
    for (const f of ['index.html', 'dashboard.html', 'config.js', 'package.json', '.gitignore', 'css/main.css', 'js/main.js', 'scripts/dev.mjs', 'assets/README.txt']) assert.ok(exists(dir, f), f);
    assert.equal(JSON.parse(read(dir, 'package.json')).name, 'proj');
    assert.ok(!exists(dir, '_gitignore'), '_gitignore must be renamed');
  } finally { rm(base); }
});
test('github shorthand owner/repo is expanded', () => {
  const { base, dir } = scaffold(['--github', 'acme/proj']);
  try { assert.match(read(dir, 'config.js'), /github: "https:\/\/github.com\/acme\/proj"/); } finally { rm(base); }
});
test('--no-git skips git init, default initialises it', () => {
  const a = scaffold();
  const b = tmp(); const dirB = join(b, 'g');
  try {
    assert.ok(!exists(a.dir, '.git'));
    const r = cli([dirB, '--yes']); assert.equal(r.status, 0);
    if (hasGit) assert.ok(exists(dirB, '.git'), 'git init ran'); else assert.ok(!exists(dirB, '.git'));
  } finally { rm(a.base); rm(b); }
});
test('rejects bad input with exit 1 and a helpful message', () => {
  const d = join(tmp(), 'x');
  const cases = [
    [['--bogus'], /Unknown option/], [['--accent'], /requires a value/], [['--yes', '--accent', 'red'], /invalid accent/],
    [['--yes', '--accent', '#12345'], /invalid accent/], [['--yes', '--github', 'nope'], /invalid --github/],
    [['--yes', '-t', 'nope'], /unknown template/], [['--yes', '-t', 'react-next'], /coming soon/], [['--yes', '--no-git=1'], /does not take a value/],
  ];
  for (const [args, re] of cases) { const r = cli([d, ...args]); assert.equal(r.status, 1, args.join(' ')); assert.match(r.stderr, re, args.join(' ')); }
  assert.ok(!exists(d), 'nothing is created on failure');
  assert.equal(cli(['a', 'b']).status, 1);
  assert.equal(cli(['bad name!', '--yes']).status, 1);
});
test('refuses a non-empty directory in --yes mode and leaves it untouched', () => {
  const base = tmp(), dir = join(base, 'full'); mkdirSync(dir); writeFileSync(join(dir, 'keep.txt'), 'x');
  try { const r = cli([dir, '--yes', '--no-git']); assert.equal(r.status, 1); assert.match(r.stderr, /not empty/); assert.ok(!exists(dir, 'index.html')); } finally { rm(base); }
});
test('--template=spa-html and -t spa-html both work', () => {
  for (const a of [['--template=spa-html'], ['-t', 'spa-html']]) { const { base } = scaffold(a); rm(base); }
});
