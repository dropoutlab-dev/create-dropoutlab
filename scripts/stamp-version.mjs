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
if (next !== cfg) { writeFileSync(cfgPath, next); console.log(`✔ stamped version ${pkg.version} → templates/spa-html/config.js`); }
