"""Renders the production build in Chromium and checks anchors, local links, duplicate ids, console errors."""
import os, shutil, socket, subprocess, sys, tempfile, time
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
base = tempfile.mkdtemp(prefix='dol-dist-'); proj = os.path.join(base, 'site')
subprocess.run(['node', os.path.join(ROOT, 'bin/cli.js'), proj, '--yes', '--no-git'], check=True, capture_output=True)
subprocess.run(['node', 'scripts/build.mjs'], cwd=proj, check=True, capture_output=True)
s = socket.socket(); s.bind(('127.0.0.1', 0)); port = s.getsockname()[1]; s.close()
srv = subprocess.Popen(['node', 'scripts/dev.mjs', '--dir', 'dist', '--no-save', '--port', str(port)], cwd=proj, stdout=subprocess.DEVNULL); time.sleep(1)
ok = True
def check(n, c, d=''):
    global ok; ok &= bool(c); print(('PASS ' if c else 'FAIL ') + n + (f'  [{d}]' if d and not c else ''))
try:
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('requestfailed', lambda r: errs.append('REQFAIL ' + r.url) if f'127.0.0.1:{port}' in r.url else None)
        pg.goto(f'http://127.0.0.1:{port}/'); pg.wait_for_timeout(1000)
        ids = pg.evaluate("[...document.querySelectorAll('[id]')].map(e=>e.id)")
        check('no duplicate element ids', len(ids) == len(set(ids)), str([i for i in ids if ids.count(i) > 1]))
        anchors = pg.evaluate("[...new Set([...document.querySelectorAll('a[href^=\"#\"]')].map(a=>a.getAttribute('href')))]")
        missing = [a for a in anchors if a != '#' and a[1:] not in ids]
        check('every #anchor resolves to an element', not missing, str(missing))
        local = pg.evaluate("[...new Set([...document.querySelectorAll('a[href^=\"./\"], link[href^=\"./\"], script[src^=\"./\"]')].map(a=>a.getAttribute('href')||a.getAttribute('src')))]")
        bad = [l for l in local if not os.path.exists(os.path.join(proj, 'dist', urlparse(l).path))]
        check('every ./local link/script exists in dist', not bad, str(bad))
        check('dashboard is not served by production build', pg.request.get(f'http://127.0.0.1:{port}/dashboard.html').status == 404)
        ext = pg.evaluate("[...document.querySelectorAll('a[target=_blank]')].filter(a=>!/noopener/.test(a.rel)).length")
        check('external _blank links have rel=noopener', ext == 0)
        check('rendered sections match config (7)', pg.locator('section.section').count() == 7)
        check('no runtime/network errors', not errs, str(errs))
        b.close()
finally:
    srv.kill(); shutil.rmtree(base, ignore_errors=True)
sys.exit(0 if ok else 1)
