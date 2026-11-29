#!/usr/bin/env node
/**
 * scripts/stamp-version.mjs
 * Called by `npm version <bump>` via the "version" lifecycle hook.
 * Stamps the new version into the spa-html template's config.js default.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'));
const cfgPath = join(ROOT, 'templates/spa-html/config.js');
const cfg = readFileSync(cfgPath, 'utf8');
const next = cfg.replace(/version: '[^']*'/, `version: '${pkg.version}'`);

// Also restamp design-system.lock.json with today's date + new version
import { createRequire } from 'node:module';
const tokensPath = join(ROOT, 'templates/spa-html/css/tokens.css');
if (existsSync(tokensPath)) {
  const { readFileSync: rf2 } = await import('node:fs');
  const src2 = rf2(tokensPath, 'utf8');
  const pv = (block) => {
    const v = {};
    for (const m of block.matchAll(/\s*(--[\w-]+)\s*:\s*([^;]+);/g)) v[m[1].trim()] = m[2].trim();
    return v;
  };
  const light2 = pv((src2.match(/:root\s*\{([^}]+)\}/) || ['',''])[1]);
  const dark2  = pv((src2.match(/html\[data-theme="dark"\]\s*\{([^}]+)\}/) || ['',''])[1]);
  const lockPath = join(ROOT, 'design-system.lock.json');
  const lock2 = { _meta: { generated: new Date().toISOString().slice(0,10), source: 'templates/spa-html/css/tokens.css', description: 'Snapshot of CSS design tokens. Do not edit by hand.', version: pkg.version }, shared: light2, dark: dark2 };
  writeFileSync(lockPath, JSON.stringify(lock2, null, 2) + '\n');
  console.log(`✔ restamped design-system.lock.json`);
}

if (next !== cfg) { writeFileSync(cfgPath, next); console.log(`✔ stamped version ${pkg.version} → templates/spa-html/config.js`); }
