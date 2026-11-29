/* Zero-dependency dev server: static files + live reload + dashboard save endpoint.
   node scripts/dev.mjs [--port 5173] [--dir dist] [--open] */
import http from 'node:http';
import { readFile, writeFile, stat } from 'node:fs/promises';
import { watch } from 'node:fs';
import { join, extname, normalize, resolve, sep } from 'node:path';
import { exec } from 'node:child_process';
import { sync } from './sync.mjs';
import { validateConfig } from '../js/validate.js';

const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > -1 ? process.argv[i + 1] : d; };
const flag = (n) => process.argv.includes('--' + n);
const ROOT = resolve(arg('dir', '.'));
const DEV = !flag('no-save') && ROOT === resolve('.');
let port = Number(arg('port', 5173));

const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml', '.woff2': 'font/woff2' };
const clients = new Set();
const RELOAD = '<script>new EventSource("/__dropoutlab/events").onmessage=function(){location.reload()}</script>';

/* config object → config.js source (plain data, unquoted keys) */
const serialize = (cfg) => `/** config.js — written by dashboard.html. Edit freely; see README. */\nexport default ${JSON.stringify(cfg, null, 2).replace(/^(\s*)"([A-Za-z_$][\w$]*)":/gm, '$1$2:')};\n`;

const localHost = (h = '') => /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(h);
const json = (res, code, body) => { res.writeHead(code, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(body)); };

async function save(req, res) {
  /* CSRF + DNS-rebinding guard: localhost host, custom header (forces CORS preflight), same origin */
  const origin = req.headers.origin;
  if (!localHost(req.headers.host) || req.headers['x-dropoutlab-dev'] !== '1' || (origin && new URL(origin).host !== req.headers.host)) return json(res, 403, { error: 'forbidden' });
  let size = 0; const chunks = [];
  for await (const ch of req) { size += ch.length; if (size > 2e6) return json(res, 413, { error: 'too large' }); chunks.push(ch); }
  try {
    const cfg = JSON.parse(Buffer.concat(chunks));
    const v = validateConfig(cfg);
    if (!v.ok) return json(res, 422, { error: v.errors.map((e) => `${e.path}: ${e.message}`).join('; ') });
    await writeFile(join(ROOT, 'config.js'), serialize(cfg));
    await sync(ROOT);
    json(res, 200, { ok: true });
  } catch (e) { json(res, 400, { error: e.message }); }
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://x');
    if (url.pathname === '/__dropoutlab/events') {
      res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' });
      res.write('\n'); clients.add(res); req.on('close', () => clients.delete(res)); return;
    }
    if (url.pathname === '/__dropoutlab/ping') return json(res, 200, { ok: true, save: DEV });
    if (url.pathname === '/__dropoutlab/save' && req.method === 'POST' && DEV) return save(req, res);

    let p = normalize(decodeURIComponent(url.pathname)).replace(/^(\.\.[/\\])+/, '');
    let file = join(ROOT, p);
    if (file !== ROOT && !file.startsWith(ROOT + sep)) { res.writeHead(403); return res.end('Forbidden'); }
    if ((await stat(file).catch(() => null))?.isDirectory()) file = join(file, 'index.html');
    let body = await readFile(file);
    const type = MIME[extname(file)] || 'application/octet-stream';
    if (DEV && file === join(ROOT, 'index.html')) body = Buffer.from(body.toString().replace('</body>', RELOAD + '</body>'));
    res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-store' });
    res.end(body);
  } catch { res.writeHead(404, { 'Content-Type': 'text/plain' }); res.end('Not found'); }
});

if (DEV) {
  let t;
  try {
    watch(ROOT, { recursive: true }, (_, name = '') => {
      if (/node_modules|dist|\.git/.test(name)) return;
      clearTimeout(t);
      t = setTimeout(async () => {
        if (/^(config\.js|js[/\\]head\.js)$/.test(name)) await sync(ROOT).catch((e) => console.error('sync:', e.message));
        if (name === 'dashboard.html') return;
        clients.forEach((c) => c.write('data: reload\n\n'));
      }, 80);
    });
  } catch { console.warn('live reload unavailable on this platform'); }
}

server.on('error', (e) => { if (e.code === 'EADDRINUSE') { server.listen(++port, '127.0.0.1'); } else throw e; });
server.on('listening', () => {
  const base = `http://localhost:${port}`;
  console.log(`\n  ${DEV ? 'dev' : 'preview'} server  ${base}`);
  if (DEV) console.log(`  dashboard     ${base}/dashboard.html\n`);
  if (flag('open')) exec(`${process.platform === 'darwin' ? 'open' : process.platform === 'win32' ? 'start ""' : 'xdg-open'} ${base}${DEV ? '/dashboard.html' : ''}`);
});
server.listen(port, '127.0.0.1');
