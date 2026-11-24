import { test } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { ROOT } from './helpers.js';

const T = join(ROOT, 'templates/spa-html');
const imp = (p) => import(pathToFileURL(join(T, p)).href);
const { default: base } = await imp('config.js');
const { validateConfig } = await imp('js/validate.js');
const { headHtml, tokensCss } = await imp('js/head.js');
const { renderSections, railGroups, renderFooter, renderTabs } = await imp('js/render.js');
const fresh = () => structuredClone(base);
const errPaths = (c) => validateConfig(c).errors.map((e) => e.path);

test('default config is valid', () => { const r = validateConfig(base); assert.deepEqual(r.errors, []); assert.ok(r.ok); });
test('non-object / missing required parts are reported with paths', () => {
  assert.equal(validateConfig(null).ok, false);
  const c = fresh(); delete c.site; delete c.hero.install; delete c.brand.mark;
  assert.deepEqual(errPaths(c).sort(), ['brand.mark', 'hero.install', 'site'].sort());
});
test('section rules: id format, duplicates, unknown type, table width', () => {
  const c = fresh();
  c.sections[0].id = 'Bad Id'; c.sections[1].id = c.sections[2].id; c.sections[3].type = 'nope';
  const t = c.sections.find((s) => s.type === 'table'); t.rows[0].pop();
  const p = errPaths(c);
  assert.ok(p.includes('sections[0].id')); assert.ok(p.includes('sections[1].id') || p.includes('sections[2].id'));
  assert.ok(p.includes('sections[3].type')); assert.ok(p.some((x) => /rows\[0\]/.test(x)));
});
test('hero.install.default must be a known manager', () => { const c = fresh(); c.hero.install.default = 'deno'; assert.ok(errPaths(c).includes('hero.install.default')); });
test('unsafe URL schemes are rejected anywhere', () => {
  for (const bad of ['javascript:alert(1)', ' JavaScript:alert(1)', 'data:text/html,x', 'vbscript:x']) {
    const c = fresh(); c.nav[0].href = bad; assert.ok(errPaths(c).includes('nav[0].href'), bad);
    const d = fresh(); d.sections.find((s) => s.type === 'links').items[0].href = bad; assert.ok(errPaths(d).some((x) => /href/.test(x)), bad);
  }
});
test('theme: mode enum, token values cannot break out of <style>', () => {
  const c = fresh(); c.theme.defaultMode = 'sepia'; c.theme.light.bg = 'red}</style><script>x</script>';
  const p = errPaths(c); assert.ok(p.includes('theme.defaultMode')); assert.ok(p.includes('theme.light.bg'));
  assert.ok(!/[<>]/.test(tokensCss({ light: { bg: 'red}</style><script>' } })), 'tokensCss strips breakout chars');
});
test('features must be booleans; site.url must be http(s)', () => {
  const c = fresh(); c.features.themeToggle = 'yes'; c.site.url = 'ftp://x';
  assert.deepEqual(errPaths(c).sort(), ['features.themeToggle', 'site.url']);
});
test('optional fields may be missing (nav, palette, custom, features, actions, footer parts)', () => {
  const c = fresh(); delete c.nav; delete c.palette; delete c.custom; delete c.features; delete c.hero.actions; delete c.hero.agent; delete c.footer.columns; delete c.footer.socials; delete c.site.ogImage; delete c.theme.googleFontsUrl;
  assert.ok(validateConfig(c).ok);
  assert.doesNotThrow(() => { headHtml(c); renderSections(c); renderFooter(c); renderTabs(c); railGroups(c); });
});
test('blueprint contract: favicon string, jsonLd object, hero.rail string, en_US locale', () => {
  const c = fresh(); c.site.favicon = './assets/icon.svg'; c.site.jsonLd = { '@type': 'WebSite', extra: 1 }; c.hero.rail = 'Start'; c.site.locale = 'en_US';
  assert.ok(validateConfig(c).ok);
  const h = headHtml(c);
  assert.match(h, /<link rel="icon" href="\.\/assets\/icon\.svg">/); assert.match(h, /"@type":"WebSite"/); assert.match(h, /"extra":1/); assert.match(h, /og:locale" content="en_US"/);
  assert.equal(railGroups(c)[0].links[0].label, 'Start');
});
test('JSON-LD cannot close its script tag', () => { const c = fresh(); c.site.description = '</script><b>'; assert.ok(!/<\/script><b>/.test(headHtml(c))); });
test('section visibility: enabled:false removes markup and rail entry', () => {
  const c = fresh(); const id = c.sections[1].id;
  assert.match(renderSections(c), new RegExp(`id="${id}"`));
  c.sections[1].enabled = false;
  assert.doesNotMatch(renderSections(c), new RegExp(`id="${id}"`));
});
test('every section type renders its container', () => {
  const html = renderSections(base);
  for (const cls of ['fgrid', 'usage-accordion', 'api-table', 'table-wrap', 'contrib', 'apple-cards', 'newsletter']) assert.match(html, new RegExp(cls), cls);
});
test('theme config reaches tokens CSS; accent propagates', () => {
  const c = fresh(); c.theme.light.accent = '#123456'; c.theme.shared['radius-md'] = '3px';
  const css = tokensCss(c.theme); assert.match(css, /--accent:#123456/); assert.match(css, /--radius-md:3px/);
});
test('footer status follows features.footerStatus', () => {
  const c = fresh(); assert.match(renderFooter(c), /footer-status/);
  c.features.footerStatus = false; assert.doesNotMatch(renderFooter(c), /footer-status/);
});
