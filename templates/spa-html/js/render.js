/* config → markup strings. Same DOM the original page shipped. Strings in config are trusted HTML (you own the file);
   code samples are escaped + highlighted. */
import { icon } from './icons.js';
import { highlight } from './highlight.js';
import { esc } from './head.js';

const ext = (href = '') => (/^https?:\/\//.test(href) ? ' target="_blank" rel="noopener noreferrer"' : '');
const link = (l, cls = '') => `<a${cls ? ` class="${cls}"` : ''} href="${esc(l.href)}"${ext(l.href)}>${l.label}</a>`;

export const renderNav = (c) => (c.nav || []).map((n) => link(n)).join('');

export function renderTabs(c) {
  const { install } = c.hero;
  return (install.managers || []).map((m) => {
    const on = m.id === install.default;
    return `<button class="pkg-tab" id="tab-${esc(m.id)}" role="tab" aria-selected="${on}" aria-controls="terminal-body" data-cmd="${esc(m.cmd.replaceAll('{pkg}', install.package))}" tabindex="${on ? 0 : -1}">${esc(m.label || m.id)}</button>`;
  }).join('');
}

export const renderHeroActions = (c) =>
  (c.hero.actions || []).map((a) => link(a, `button button-${a.variant === 'secondary' ? 'secondary' : 'primary'}`)).join('\n');

/* ── rail: auto-built from sections[].rail = { group, label } ── */
export function railGroups(c) {
  const groups = new Map();
  const add = (g, l) => { if (!groups.has(g)) groups.set(g, []); groups.get(g).push(l); };
  if (c.hero.rail) {
    const r = typeof c.hero.rail === 'string' ? { group: 'Getting started', label: c.hero.rail } : c.hero.rail;
    add(r.group, { label: r.label, href: '#intro' });
  }
  for (const s of c.sections || []) if (s.rail && s.id) add(s.rail.group, { label: s.rail.label, href: '#' + s.id });
  return [...groups].map(([title, links]) => ({ title, links }));
}
export const renderRail = (c) => railGroups(c).map((g) =>
  `<div class="rail-group"><h4>${g.title}</h4><ul class="rail-list">${g.links.map((l) => `<li><a href="${esc(l.href)}">${l.label}</a></li>`).join('')}</ul></div>`).join('');

/* ── sections ── */
const head = (s) => `${s.meta ? `<div class="sec-meta">${s.meta}</div>` : ''}<h2>${s.title}</h2>${s.lead ? `<p class="sec-lead">${s.lead}</p>` : ''}`;
const callout = (k) => k && k.html ? `<div class="callout"${k.spaced ? ' style="margin-top:1rem"' : ''}><span class="ic">${k.icon || '✓'}</span><div>${k.html}</div></div>` : '';
const table = (cols = [], rows = [], cls = 'api-table') =>
  `<table${cls ? ` class="${cls}"` : ''}><thead><tr>${cols.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((d) => `<td>${d}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
const wrap = (id, inner, cls = 'section') => `<section class="${cls}" id="${esc(id)}" data-section>${inner}</section>`;

const T = {
  features: (s) => wrap(s.id, head(s) + `<div class="fgrid">${(s.items || []).map((i) =>
    `<div class="fcard"><div class="fcard-head"><span class="ico">${i.icon || ''}</span><h3>${i.title}</h3></div><p>${i.text}</p></div>`).join('')}</div>`),

  accordion: (s) => wrap(s.id, head(s).replace(/<p class="sec-lead">/, '<p class="usage-intro">') +
    `<div class="usage-accordion" data-accordion="single" role="region" aria-label="${esc(s.ariaLabel || s.title)}">${(s.items || []).map((it, i) => {
      const n = i + 1, open = i === 0, t = `${s.id}-t-${n}`, p = `${s.id}-p-${n}`, code = `code-${s.id}-${n}`;
      return `<div class="usage-item"><button class="usage-trigger" type="button" id="${t}" aria-expanded="${open}" aria-controls="${p}"><span class="usage-num">${String(n).padStart(2, '0')}</span><span class="usage-title">${it.title}</span><span class="usage-desc">${it.desc || ''}</span>${icon('chevron')}</button>` +
        `<div class="usage-panel${open ? ' open' : ''}" id="${p}" role="region" aria-labelledby="${t}"><div class="usage-panel-inner"><div class="usage-panel-content"><div class="canvas"><div class="canvas-window"><div class="canvas-chrome"><div class="canvas-dots" aria-hidden="true"><span></span><span></span><span></span></div><span class="canvas-filename">${esc(it.filename || '')}</span>` +
        `<button class="canvas-copy" data-copy-target="${code}" aria-label="Copy ${esc(it.title)} example">${icon('copy')}${icon('check')}</button></div><pre class="canvas-code"><code id="${code}">${highlight(it.code || '')}</code></pre></div></div></div></div></div></div>`;
    }).join('')}</div>`),

  table: (s) => wrap(s.id, head(s) + table(s.columns, s.rows) + callout(s.callout)),

  prose: (s) => wrap(s.id, head(s) + (s.blocks || []).map((b) => ({
    paragraph: () => `<p>${b.text}</p>`,
    heading: () => `<h3>${b.text}</h3>`,
    list: () => `<ul>${(b.items || []).map((x) => `<li>${x}</li>`).join('')}</ul>`,
    table: () => `<div class="table-wrap">${table(b.columns, b.rows, '')}</div>`,
    callout: () => callout(b),
  }[b.type] || (() => ''))()).join('')),

  links: (s) => wrap(s.id, head(s) + `<div class="contrib">${(s.items || []).map((i) =>
    `<a href="${esc(i.href)}"${ext(i.href)}><span class="ico">${i.icon || ''}</span> ${i.label}</a>`).join('')}</div>` + callout(s.callout && { ...s.callout, spaced: true })),

  cards: (s) => wrap(s.id, head(s) + `<div class="apple-cards" data-accordion="cards">${(s.items || []).map((i) =>
    `<div class="apple-card${i.negative ? ' no' : ''}"><button class="apple-card-trigger" type="button" aria-expanded="false"><span class="apple-card-icon" aria-hidden="true">${i.icon || (i.negative ? '✕' : '✓')}</span><code class="apple-card-name">${i.name}</code><span class="apple-card-status">${i.status || ''}</span>${icon('appleChevron')}</button>` +
    `<div class="apple-card-body"><div class="apple-card-body-inner"><div class="apple-card-content">${i.delivery ? `<p class="apple-card-delivery">${i.delivery}</p>` : ''}${i.value ? `<code class="apple-card-value">${esc(i.value)}</code>` : ''}</div></div></div></div>`).join('')}</div>`),

  newsletter: (s) => {
    const k = s.card || {};
    const action = k.action || `https://buttondown.com/api/emails/embed-subscribe/${k.buttondownUsername || 'BUTTONDOWN_USERNAME'}`;
    return wrap(s.id, head(s) + `<div class="newsletter"><div class="nl-head"><span class="nl-badge" aria-hidden="true">${icon('mail')}</span><div><h3>${k.title || ''}</h3><p>${k.text || ''}</p></div></div>` +
      `<form class="nl-form" id="nlForm" action="${esc(action)}" method="post" target="_blank" novalidate data-demo="${esc(k.demoMessage || '')}" data-ok="${esc(k.pendingMessage || 'Opening…')}">` +
      `<div class="nl-field"><input class="nl-input" id="nlEmail" name="email" type="email" inputmode="email" autocomplete="email" placeholder=" " required aria-describedby="nlStatus"><label class="nl-label" for="nlEmail">${k.placeholder || 'you@example.com'}</label></div>` +
      `<button class="nl-submit" id="nlSubmit" type="submit"><span>${k.button || 'Subscribe'}</span>${icon('send')}${icon('sent')}</button></form>` +
      `<p class="nl-status" id="nlStatus" role="status" aria-live="polite"></p><ul class="nl-trust">${(k.trust || []).map((t) => `<li>${icon('tick')}${t}</li>`).join('')}</ul></div>`, 'section newsletter-section');
  },
};

export const renderSections = (c) => (c.sections || []).filter((s) => s.enabled !== false).map((s) => (T[s.type] ? T[s.type](s) : '')).join('\n');

/* ── footer ── */
export function renderFooter(c) {
  const f = c.footer, b = c.brand;
  return `<div class="footer-main"><div class="footer-brand"><a class="brand" href="#top" aria-label="${esc(b.name)} home"><span class="brand-mark" aria-hidden="true">${esc(b.mark)}</span><span>${esc(b.name)}</span></a>` +
    `<p class="footer-tagline">${f.tagline || ''}</p><div class="footer-socials">${(f.socials || []).map((x) => `<a href="${esc(x.href)}"${ext(x.href)} aria-label="${esc(x.label)}">${icon(x.icon)}</a>`).join('')}</div></div>` +
    (f.columns || []).map((col) => `<nav class="footer-col" aria-label="${esc(col.title)}"><h4>${col.title}</h4><ul>${(col.links || []).map((l) => `<li>${link(l)}</li>`).join('')}</ul></nav>`).join('') +
    `</div><div class="footer-bottom"><p>${f.bottomHtml || ''}</p>` +
    (c.features?.footerStatus !== false && f.status ? `<div class="footer-status"><span class="footer-status-dot" aria-hidden="true"></span><span>${f.status}</span></div>` : '') + `</div>`;
}
