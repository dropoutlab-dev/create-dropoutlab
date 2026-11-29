/* config.js → page.
   1. [data-bind="a.b.c"]  → textContent   (+ data-bind-html → innerHTML, data-bind-attr="href" → attribute)
   2. [data-feature="x"]   → hidden when config.features.x === false
   3. [data-slot="x"]      → rendered markup (render.js)
   4. tokens / head / custom css+js
   Re-runnable: the dashboard posts a draft config and the whole page re-applies live. */
import { headHtml, tokensCss } from './head.js';
import { renderNav, renderTabs, renderHeroActions, renderRail, renderSections, renderFooter } from './render.js';
import { initTheme } from './theme.js';
import { initRailDrawer } from './rail-drawer.js';
import { initAccordion } from './accordion.js';
import { initClipboard } from './clipboard.js';
import { initScrollSpy } from './scroll-spy.js';
import { initTerminal } from './terminal.js';
import { initScrollCta } from './scroll-cta.js';
import { initNewsletter } from './newsletter.js';
import { initCommandPalette } from './command-palette.js';

const get = (o, path) => path.split('.').reduce((a, k) => (a == null ? a : a[k]), o);
const $$ = (s) => [...document.querySelectorAll(s)];
let ctl = null, lastJs = null;

function bindData(c) {
  $$('[data-bind]').forEach((el) => {
    const v = get(c, el.dataset.bind);
    if (v == null) return;
    if (el.dataset.bindAttr) el.setAttribute(el.dataset.bindAttr, v);
    else if ('bindHtml' in el.dataset) el.innerHTML = v;
    else el.textContent = v;
  });
  $$('[data-feature]').forEach((el) => { el.hidden = c.features?.[el.dataset.feature] === false; });
  const layout = document.querySelector('.layout');
  if (layout) layout.dataset.rail = c.features?.rail === false ? 'off' : 'on';
}

function bindSlots(c) {
  const out = {
    nav: renderNav(c), 'pkg-tabs': renderTabs(c), 'hero-actions': renderHeroActions(c),
    rail: renderRail(c), sections: renderSections(c), footer: renderFooter(c),
  };
  $$('[data-slot]').forEach((el) => { el.innerHTML = out[el.dataset.slot] ?? ''; });
}

/* head: merge fresh nodes into the existing <head> (keyed by name/property/rel/id) */
function bindHead(c) {
  const t = document.createElement('template');
  t.innerHTML = headHtml(c);
  for (const n of t.content.children) {
    if (n.tagName === 'SCRIPT' && n.type !== 'application/ld+json') continue;
    const sel = n.tagName === 'TITLE' ? 'title'
      : n.id ? `#${n.id}`
      : n.getAttribute('name') ? `meta[name="${n.getAttribute('name')}"]`
      : n.getAttribute('property') ? `meta[property="${n.getAttribute('property')}"]`
      : n.rel === 'canonical' || n.rel === 'icon' ? `link[rel="${n.rel}"]`
      : n.type === 'application/ld+json' ? 'script[type="application/ld+json"]' : null;
    if (!sel) continue;
    const cur = document.head.querySelector(sel);
    if (!cur) { if (n.tagName !== 'LINK' || n.rel === 'canonical') document.head.append(n.cloneNode(true)); continue; }
    if (n.tagName === 'META') cur.setAttribute('content', n.getAttribute('content'));
    else if (n.tagName === 'LINK') cur.setAttribute('href', n.getAttribute('href'));
    else cur.textContent = n.textContent;
  }
  document.documentElement.lang = (c.site.locale || 'en').replace('_', '-');
}

function bindCustom(c, runJs) {
  let st = document.getElementById('dropoutlab-custom-css');
  if (!st) { st = document.createElement('style'); st.id = 'dropoutlab-custom-css'; document.head.append(st); }
  st.textContent = c.custom?.css || '';
  const js = c.custom?.js || '';
  if (runJs && js && js !== lastJs) {
    lastJs = js;
    const s = document.createElement('script'); s.textContent = js; document.body.append(s); s.remove();
  }
}

export function applyConfig(c, { runJs = true } = {}) {
  ctl?.abort();
  ctl = new AbortController();
  const ctx = { config: c, signal: ctl.signal, reduced: matchMedia('(prefers-reduced-motion: reduce)').matches };

  bindHead(c);
  document.getElementById('dropoutlab-tokens').textContent = tokensCss(c.theme);
  bindSlots(c);
  bindData(c);
  bindCustom(c, runJs);

  [initTheme, initRailDrawer, initAccordion, initClipboard, initScrollSpy, initTerminal, initScrollCta, initNewsletter, initCommandPalette]
    .forEach((init) => { try { init(ctx); } catch (e) { console.error(`[dropoutlab] ${init.name}`, e); } });
}

export function boot(config) {
  applyConfig(config);
  /* dashboard live-preview bridge (same-origin only) */
  addEventListener('message', (e) => {
    if (e.origin !== location.origin || e.data?.type !== 'dropoutlab:config') return;
    applyConfig(e.data.config, { runJs: !!e.data.runJs });
  });
  if (parent !== window) parent.postMessage({ type: 'dropoutlab:ready' }, location.origin);
}
