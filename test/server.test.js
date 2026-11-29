import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { scaffold, startDev, rm, read } from './helpers.js';
import { join } from 'node:path';
import http from 'node:http';
const rawPost = (port, host, body) => new Promise((res, rej) => { const r = http.request({ host: '127.0.0.1', port, path: '/__dropoutlab/save', method: 'POST', headers: { Host: host, 'Content-Type': 'application/json', 'X-Dropoutlab-Dev': '1' } }, (x) => { x.resume(); res(x.statusCode); }); r.on('error', rej); r.end(JSON.stringify(body)); });

let ctx, dev;
before(async () => { ctx = scaffold(); dev = await startDev(ctx.dir); });
after(() => { dev?.stop(); ctx && rm(ctx.base); });

const save = (body, headers = {}) => fetch(`${dev.base}/__dropoutlab/save`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Dropoutlab-Dev': '1', ...headers }, body: JSON.stringify(body) });
const loadCfg = async () => (await import(join(ctx.dir, 'config.js') + '?t=' + Date.now())).default;

test('serves index (with live-reload snippet), dashboard (without) and static assets', async () => {
  const i = await fetch(dev.base + '/'); assert.equal(i.status, 200); assert.match(await i.text(), /__dropoutlab\/events/);
  const d = await fetch(dev.base + '/dashboard.html'); assert.equal(d.status, 200); assert.doesNotMatch(await d.text(), /__dropoutlab\/events/);
  const c = await fetch(dev.base + '/css/main.css'); assert.match(c.headers.get('content-type'), /text\/css/);
  assert.equal((await fetch(dev.base + '/nope.xyz')).status, 404);
});
test('ping reports save capability', async () => { assert.deepEqual(await (await fetch(dev.base + '/__dropoutlab/ping')).json(), { ok: true, save: true }); });
test('path traversal is blocked', async () => {
  for (const p of ['/..%2f..%2f..%2fetc%2fpasswd', '/%2e%2e/%2e%2e/etc/passwd', '/..\\..\\etc\\passwd']) { const r = await fetch(dev.base + p); assert.ok([403, 404].includes(r.status), `${p} → ${r.status}`); assert.doesNotMatch(await r.text(), /root:/); }
});
test('save: valid config is written, head re-synced, round-trips as importable module', async () => {
  const cfg = await loadCfg(); cfg.site.name = 'SavedName'; cfg.site.title = 'Saved Title'; cfg.theme.light.accent = '#112233';
  const r = await save(cfg); assert.equal(r.status, 200);
  assert.match(read(ctx.dir, 'index.html'), /<title>Saved Title<\/title>/); assert.match(read(ctx.dir, 'index.html'), /--accent:#112233/);
  const back = await loadCfg(); assert.deepEqual(back, cfg);
});
test('save: invalid config → 422, file unchanged', async () => {
  const before = read(ctx.dir, 'config.js'); const cfg = await loadCfg(); cfg.nav[0].href = 'javascript:alert(1)';
  const r = await save(cfg); assert.equal(r.status, 422); assert.match((await r.json()).error, /nav\[0\]\.href/);
  assert.equal(read(ctx.dir, 'config.js'), before);
});
test('save: garbage body → 400; missing CSRF header → 403; foreign origin → 403; oversized → 413', async () => {
  const before = read(ctx.dir, 'config.js');
  const g = await fetch(`${dev.base}/__dropoutlab/save`, { method: 'POST', headers: { 'X-Dropoutlab-Dev': '1' }, body: '{nope' }); assert.equal(g.status, 400);
  const cfg = await loadCfg();
  assert.equal((await fetch(`${dev.base}/__dropoutlab/save`, { method: 'POST', body: JSON.stringify(cfg) })).status, 403);
  assert.equal((await save(cfg, { Origin: 'https://evil.example' })).status, 403);
  assert.equal(await rawPost(dev.port, 'evil.example', cfg), 403, 'DNS-rebinding: foreign Host header rejected');
  assert.equal(await rawPost(dev.port, `localhost:${dev.port}`, cfg), 200, 'control: localhost Host accepted');
  cfg.custom.css = 'x'.repeat(2.1e6); assert.equal((await save(cfg)).status, 413);
  assert.equal(read(ctx.dir, 'config.js'), before);
});
test('save endpoint is disabled on GET', async () => { assert.equal((await fetch(`${dev.base}/__dropoutlab/save`)).status, 404); });
