import { test } from 'node:test';
import assert from 'node:assert/strict';
import { join, dirname, resolve } from 'node:path';
import { writeFileSync, readFileSync } from 'node:fs';
import { scaffold, rm, read, exists, node, walk } from './helpers.js';

test('scaffolded project: head is baked from config (title, accent, canonical, robots/sitemap/llms)', () => {
  const { base, dir } = scaffold(['--accent', '#e11d48', '--tagline', 'Ship fast', '--github', 'acme/proj']);
  try {
    const html = read(dir, 'index.html');
    assert.match(html, /<title>proj — Ship fast<\/title>/);
    assert.match(html, /--accent:#e11d48/); assert.match(html, /og:title/); assert.match(html, /application\/ld\+json/);
    assert.match(read(dir, 'robots.txt'), /Sitemap: https:\/\/example\.com\/sitemap\.xml/);
    assert.match(read(dir, 'sitemap.xml'), /<loc>https:\/\/example\.com\/<\/loc>/);
    assert.match(read(dir, 'llms.txt'), /# proj/);
  } finally { rm(base); }
});

test('sync is idempotent and reflects config edits', () => {
  const { base, dir } = scaffold();
  try {
    const a = node(dir, ['scripts/sync.mjs']); assert.match(a.stdout, /already in sync/);
    writeFileSync(join(dir, 'config.js'), read(dir, 'config.js').replace('name: "proj"', 'name: "renamed"'));
    const b = node(dir, ['scripts/sync.mjs']); assert.equal(b.status, 0); assert.match(b.stdout, /synced/);
    assert.match(read(dir, 'index.html'), /<title>renamed — /);
  } finally { rm(base); }
});

test('sync/build fail loudly on invalid config and leave dist absent', () => {
  const { base, dir } = scaffold();
  try {
    writeFileSync(join(dir, 'config.js'), read(dir, 'config.js').replace("{ label: 'Features', href: '#features' }", "{ label: 'x', href: 'javascript:alert(1)' }"));
    const s = node(dir, ['scripts/sync.mjs']); assert.notEqual(s.status, 0); assert.match(s.stderr, /nav\[0\]\.href/);
    const b = node(dir, ['scripts/build.mjs']); assert.notEqual(b.status, 0); assert.ok(!exists(dir, 'dist'));
  } finally { rm(base); }
});

test('build output is self-contained: files exist, CSS inlined, every local reference resolves', () => {
  const { base, dir } = scaffold();
  try {
    const r = node(dir, ['scripts/build.mjs']); assert.equal(r.status, 0, r.stderr);
    const dist = join(dir, 'dist');
    for (const f of ['index.html', 'config.js', 'css/main.css', 'js/main.js', 'js/bind-config.js', 'robots.txt', 'sitemap.xml', 'llms.txt', 'assets/README.txt']) assert.ok(exists(dist, f), f);
    assert.ok(!exists(dist, 'dashboard.html'), 'dashboard is not shipped by default');
    assert.ok(!exists(dist, 'scripts'));
    const css = read(dist, 'css/main.css'); assert.ok(!/@import\s+["']/.test(css), 'no @import left'); assert.match(css, /\.site-header/);
    const html = read(dist, 'index.html');
    assert.equal((html.match(/<title>/g) || []).length, 1); assert.match(html, /<!DOCTYPE html>/i); assert.match(html, /<html lang="en"/);
    for (const m of html.matchAll(/(?:href|src)="(\.\/[^"]+)"/g)) assert.ok(exists(dist, m[1]), `index.html → ${m[1]}`);
    for (const f of walk(join(dist, 'js')).concat(join(dist, 'config.js'))) for (const m of read(f).matchAll(/from\s+'(\.[^']+)'/g)) assert.ok(exists(dirname(f), m[1]) || exists(resolve(dirname(f), m[1])), `${f} → ${m[1]}`);
    for (const f of walk(dist).filter((x) => /\.(html|js|css)$/.test(x))) assert.ok(!/\/home\/|\/tmp\/|file:\/\//.test(read(f)), `no absolute local paths in ${f}`);
    assert.match(html, /--accent:#7c5cff/, 'head tokens baked into production html');
  } finally { rm(base); }
});

test('build --dashboard ships dashboard.html; build is repeatable (dist is replaced)', () => {
  const { base, dir } = scaffold();
  try {
    assert.equal(node(dir, ['scripts/build.mjs', '--dashboard']).status, 0); assert.ok(exists(dir, 'dist/dashboard.html'));
    assert.equal(node(dir, ['scripts/build.mjs']).status, 0); assert.ok(!exists(dir, 'dist/dashboard.html'));
  } finally { rm(base); }
});

test('generated project has no leftover template placeholders or internal paths', () => {
  const { base, dir } = scaffold();
  try { for (const f of walk(dir).filter((x) => /\.(html|js|json|md|txt|xml|mjs)$/.test(x))) assert.ok(!/\{\{|starter-scaffold|<owner>/.test(read(f)), f); } finally { rm(base); }
});
