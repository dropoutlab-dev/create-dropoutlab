"""Browser E2E for dashboard.html + preview. Optional: needs `pip install playwright && playwright install chromium`.
Run: python3 test/e2e/dashboard.py   (scaffolds a temp project, starts its dev server, exits non-zero on any failure)"""
import json, os, re, shutil, signal, socket, subprocess, sys, tempfile, time
from playwright.sync_api import sync_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
base = tempfile.mkdtemp(prefix='dol-e2e-'); proj = os.path.join(base, 'e2e')
subprocess.run(['node', os.path.join(ROOT, 'bin/cli.js'), proj, '--yes', '--no-git'], check=True, capture_output=True)
s = socket.socket(); s.bind(('127.0.0.1', 0)); port = s.getsockname()[1]; s.close()
srv = subprocess.Popen(['node', 'scripts/dev.mjs', '--port', str(port)], cwd=proj, stdout=subprocess.PIPE, stderr=subprocess.STDOUT)
time.sleep(1.2)
URL = f'http://127.0.0.1:{port}/dashboard.html'
results = []
def check(name, cond, detail=''):
    results.append((name, bool(cond))); print(('PASS ' if cond else 'FAIL ') + name + (f'  [{detail}]' if detail and not cond else ''))
def field(pg, path): return pg.locator(f'#panel .f:has(code:text-is("{path}")) :is(input[type=text],textarea,select)').first
SEC = '#panel > div > details.item'   # top-level section cards only (items nest more details.item)
def tab(pg, label): pg.click(f'#tabs button:has-text("{label}")'); pg.wait_for_timeout(120)

try:
    with sync_playwright() as p:
        b = p.chromium.launch(); ctx = b.new_context(viewport={'width': 1500, 'height': 900}, accept_downloads=True); pg = ctx.new_page()
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(URL); pg.wait_for_timeout(1200)
        fr = pg.frame_locator('#frame')
        check('dashboard loads, dev server detected', 'dev server' in pg.inner_text('#conn'))
        check('config renders into form (site tab)', field(pg, 'site.name').input_value() == 'e2e')
        check('preview shows the configured site', fr.locator('.hero-title').inner_text() == 'Build something people love')
        check('initial state is valid and clean', pg.inner_text('#valid') == 'valid' and pg.locator('#dirty').is_hidden())

        tab(pg, 'Hero'); field(pg, 'hero.title').fill('Edited <em>live</em>'); pg.wait_for_timeout(400)
        check('editing updates preview live (HTML allowed)', fr.locator('.hero-title em').count() == 1)
        check('dirty badge appears', pg.locator('#dirty').is_visible())

        pg.wait_for_timeout(500); pg.click('#undo'); pg.wait_for_timeout(300)
        check('undo restores previous value', field(pg, 'hero.title').input_value() == 'Build something people love')
        check('undo reflected in preview', fr.locator('.hero-title').inner_text() == 'Build something people love')
        pg.click('#redo'); pg.wait_for_timeout(300)
        check('redo re-applies edit', field(pg, 'hero.title').input_value() == 'Edited <em>live</em>')

        # responsive + theme preview
        pg.click('#devices button:has-text("Mobile")'); pg.wait_for_timeout(400)
        check('mobile preview width = 390px', abs(pg.evaluate("document.getElementById('frame').getBoundingClientRect().width") - 390) < 2)
        pg.click('#devices button:has-text("Tablet")'); pg.wait_for_timeout(400)
        check('tablet preview width = 820px', abs(pg.evaluate("document.getElementById('frame').getBoundingClientRect().width") - 820) < 2)
        pg.click('#devices button:has-text("Desktop")')
        before = pg.frame_locator('#frame').locator('html').get_attribute('data-theme'); pg.click('#previewTheme'); pg.wait_for_timeout(200)
        check('preview theme toggles', pg.frame_locator('#frame').locator('html').get_attribute('data-theme') != before)

        # theme tokens live
        if pg.frame_locator('#frame').locator('html').get_attribute('data-theme') == 'dark': pg.click('#previewTheme'); pg.wait_for_timeout(200)
        tab(pg, 'Theme'); pg.click('#panel summary:text-is("Light")'); field(pg, 'theme.light.accent').fill('#ff0066'); pg.wait_for_timeout(300)
        check('theme accent reaches preview CSS variable', pg.frame_locator('#frame').locator('html').evaluate("e=>getComputedStyle(e).getPropertyValue('--accent').trim()") == '#ff0066')
        acc = pg.frame_locator('#frame').locator('body').evaluate("()=>document.getElementById('dropoutlab-tokens').textContent")
        check('theme accent reaches preview tokens style', '--accent:#ff0066' in acc)

        # sections: add / duplicate / disable / reorder / delete
        tab(pg, 'Sections'); n0 = fr.locator('section.section').count()
        pg.select_option('#panel select >> nth=-1', 'cards'); pg.click('button:has-text("+ Add section")'); pg.wait_for_timeout(400)
        check('add section from preset', fr.locator('section.section').count() == n0 + 1)
        pg.locator(SEC).last.locator('> summary button[title="Duplicate"]').click(); pg.wait_for_timeout(400)
        check('duplicate section (unique id)', fr.locator('section.section').count() == n0 + 2 and pg.inner_text('#valid') == 'valid')
        pg.locator(SEC).last.locator('> summary button[title="Delete"]').click(); pg.wait_for_timeout(400)
        check('delete section', fr.locator('section.section').count() == n0 + 1)
        first = pg.locator(SEC).first; first.evaluate('d => { d.open = true }')
        first.locator('> .body > .tog:has-text("enabled") input').uncheck(); pg.wait_for_timeout(400)
        check('disable section hides it in preview', fr.locator('section.section').count() == n0)
        ids_before = fr.locator('section.section').evaluate_all("els=>els.map(e=>e.id)")
        pg.locator(SEC).nth(2).locator('> summary button[title="Up"]').click(); pg.wait_for_timeout(400)
        ids_after = fr.locator('section.section').evaluate_all("els=>els.map(e=>e.id)")
        check('reorder changes preview order', ids_before != ids_after and sorted(ids_before) == sorted(ids_after))

        # features toggle
        tab(pg, 'Features'); pg.locator('#panel .tog:has-text("themeToggle") input').uncheck(); pg.wait_for_timeout(300)
        check('feature flag hides toggle in preview', fr.locator('#themeToggle').is_hidden())

        # custom css / js
        tab(pg, 'Custom'); field(pg, 'custom.css').fill('.hero-title{color:rgb(1,2,3)!important}'); pg.wait_for_timeout(300)
        check('custom CSS applied live', fr.locator('.hero-title').evaluate("e=>getComputedStyle(e).color") == 'rgb(1, 2, 3)')
        field(pg, 'custom.js').fill('window.__ran=42'); pg.wait_for_timeout(300)
        check('custom JS does NOT run while typing', pg.frames[1].evaluate('window.__ran') is None)
        pg.click('button:has-text("Run JS")'); pg.wait_for_timeout(300)
        check('custom JS runs on "Run JS"', pg.frames[1].evaluate('window.__ran') == 42)

        # validation gate
        tab(pg, 'Brand'); 
        tab(pg, 'Site'); field(pg, 'site.url').fill('ftp://bad'); pg.wait_for_timeout(300)
        check('invalid value shows error badge + banner', 'error' in pg.inner_text('#valid') and pg.locator('#problems').is_visible())
        disk = open(os.path.join(proj, 'config.js')).read()
        pg.click('#save'); pg.wait_for_timeout(500)
        check('save blocked while invalid (disk untouched)', open(os.path.join(proj, 'config.js')).read() == disk)
        field(pg, 'site.url').fill('https://example.org/'); pg.wait_for_timeout(300)

        # raw editor
        tab(pg, 'config.js'); raw = pg.locator('textarea.raw'); txt = raw.input_value()
        check('raw editor shows config source', txt.startswith('/**') and 'export default' in txt)
        raw.fill(txt.replace('"Edited <em>live</em>"', '"Raw edit"').replace("title: 'Edited <em>live</em>'", "title: 'Raw edit'")); pg.click('button:has-text("Apply")'); pg.wait_for_timeout(500)
        tab(pg, 'Hero'); check('raw editor Apply updates form', field(pg, 'hero.title').input_value() == 'Raw edit')
        check('raw editor Apply updates preview', fr.locator('.hero-title').inner_text() == 'Raw edit')
        tab(pg, 'config.js'); pg.locator('textarea.raw').fill('export default {'); pg.click('button:has-text("Apply")'); pg.wait_for_timeout(300)
        check('raw editor syntax error is reported, draft kept', 'Error' in pg.locator('#panel .hint').inner_text())
        pg.locator('textarea.raw').fill(txt.replace('Edited <em>live</em>', 'Raw edit')); pg.click('button:has-text("Apply")'); pg.wait_for_timeout(300)

        # draft recovery
        pg.reload(); pg.wait_for_timeout(1200)
        check('draft recovery banner offered after reload', pg.locator('#restore').is_visible())
        pg.click('#restoreYes'); pg.wait_for_timeout(500); tab(pg, 'Hero')
        check('restore brings back unsaved edits', field(pg, 'hero.title').input_value() == 'Raw edit')
        pg.reload(); pg.wait_for_timeout(1000); pg.click('#restoreNo'); tab(pg, 'Hero')
        check('discard keeps saved config', field(pg, 'hero.title').input_value() == 'Build something people love' and pg.locator('#restore').is_hidden())
        pg.reload(); pg.wait_for_timeout(800)
        check('discarded draft does not come back', pg.locator('#restore').is_hidden())

        # save with dev server
        tab(pg, 'Hero'); field(pg, 'hero.title').fill('Saved via dashboard'); tab(pg, 'Site'); field(pg, 'site.title').fill('Saved Title E2E'); pg.wait_for_timeout(300)
        pg.click('#save'); pg.wait_for_timeout(1500)
        cfg = open(os.path.join(proj, 'config.js')).read(); idx = open(os.path.join(proj, 'index.html')).read()
        check('save writes config.js', 'Saved via dashboard' in cfg)
        check('save syncs <title> into index.html', '<title>Saved Title E2E</title>' in idx)
        check('dirty badge cleared after save', pg.locator('#dirty').is_hidden())
        check('saved site renders at /', 'Saved via dashboard' in (lambda c: (c.goto(f'http://127.0.0.1:{port}/'), c.wait_for_timeout(800), c.inner_text('.hero-title'))[2])(ctx.new_page()))

        # offline download
        srv.send_signal(signal.SIGTERM); srv.wait(); time.sleep(0.3)
        off = ctx.new_page(); off.route('**/__dropoutlab/ping', lambda r: r.abort())
        off.goto(f'http://127.0.0.1:{port}/dashboard.html') if False else None
        # dev server is gone -> serve dashboard statically instead
        st = subprocess.Popen(['node', 'scripts/dev.mjs', '--dir', '.', '--no-save', '--port', str(port)], cwd=proj, stdout=subprocess.DEVNULL); time.sleep(1)
        off.goto(URL); off.wait_for_timeout(1200)
        check('offline mode detected (no save endpoint)', 'offline' in off.inner_text('#conn'))
        with off.expect_download() as dl: off.click('#save')
        d = dl.value; path = d.path()
        dl_txt = open(path).read()
        check('offline Save downloads config.js', d.suggested_filename == 'config.js' and 'export default' in dl_txt)
        st.terminate()
        check('no page errors in dashboard', not errs, str(errs))
        b.close()
finally:
    try: srv.kill()
    except Exception: pass
    shutil.rmtree(base, ignore_errors=True)
fails = [n for n, ok in results if not ok]
print(f'\n{len(results) - len(fails)}/{len(results)} passed'); sys.exit(1 if fails else 0)
