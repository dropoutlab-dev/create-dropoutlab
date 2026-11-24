import { spawnSync, spawn } from 'node:child_process';
import { mkdtempSync, rmSync, readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import net from 'node:net';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const CLI = join(ROOT, 'bin/cli.js');
export const tmp = () => mkdtempSync(join(tmpdir(), 'dol-'));
export const rm = (d) => rmSync(d, { recursive: true, force: true });
export const cli = (args, opts = {}) => spawnSync(process.execPath, [CLI, ...args], { encoding: 'utf8', timeout: 30000, ...opts });
export const read = (...p) => readFileSync(join(...p), 'utf8');
export const exists = (...p) => existsSync(join(...p));
export const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
export const node = (cwd, args) => spawnSync(process.execPath, args, { cwd, encoding: 'utf8', timeout: 30000 });

/** scaffold with defaults into a fresh tmp dir; returns project dir */
export function scaffold(extra = [], name = 'proj') {
  const base = tmp(), dir = join(base, name);
  const r = cli([dir, '--yes', '--no-git', ...extra]);
  if (r.status !== 0) throw new Error(`scaffold failed: ${r.stderr}${r.stdout}`);
  return { base, dir };
}
export const freePort = () => new Promise((res) => { const s = net.createServer().listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => res(p)); }); });

export async function startDev(dir) {
  const port = await freePort();
  const child = spawn(process.execPath, ['scripts/dev.mjs', '--port', String(port)], { cwd: dir, stdio: ['ignore', 'pipe', 'pipe'] });
  await new Promise((res, rej) => { const t = setTimeout(() => rej(new Error('dev server did not start')), 8000); child.stdout.on('data', (d) => { if (String(d).includes('dev server')) { clearTimeout(t); res(); } }); child.on('exit', (c) => rej(new Error('dev exited ' + c))); });
  return { port, base: `http://127.0.0.1:${port}`, stop: () => child.kill() };
}
