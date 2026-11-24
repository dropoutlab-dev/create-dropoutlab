/* Config validation — pure, browser + Node safe. Used by sync, build, dev-server save and the dashboard. */
export const SECTION_TYPES = ['features', 'accordion', 'table', 'prose', 'links', 'cards', 'newsletter'];
const MODES = ['system', 'light', 'dark'];
const ICONS = ['github', 'npm', 'discussions', 'mail', 'link', 'rss'];
const TOP = ['site', 'brand', 'links', 'nav', 'hero', 'sections', 'footer', 'palette', 'features', 'theme', 'custom'];
const URL_KEYS = /^(href|action|url|authorUrl|github|npm|discussions|licenseUrl|ogImage|eyebrowLink)$/;
const BAD_SCHEME = /^\s*(javascript|vbscript|data):/i;
const ID = /^[a-z][a-z0-9-]*$/;

export class ConfigError extends Error {
  constructor(errors) {
    super(`Invalid config.js:\n` + errors.map((e) => `  • ${e.path}: ${e.message}`).join('\n'));
    this.name = 'ConfigError'; this.errors = errors;
  }
}

export function validateConfig(c) {
  const errors = [], warnings = [];
  const err = (path, message) => errors.push({ path, message });
  const warn = (path, message) => warnings.push({ path, message });
  const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
  const str = (path, v, { required = false } = {}) => {
    if (v === undefined || v === '') { if (required) err(path, 'required string'); return; }
    if (typeof v !== 'string') err(path, `expected string, got ${Array.isArray(v) ? 'array' : typeof v}`);
  };
  const arr = (path, v) => { if (!Array.isArray(v)) { err(path, 'expected array'); return false; } return true; };

  if (!isObj(c)) { err('(root)', 'config must be an object'); return { ok: false, errors, warnings }; }
  for (const k of Object.keys(c)) if (!TOP.includes(k)) warn(k, 'unknown top-level key (ignored)');

  /* site */
  if (!isObj(c.site)) err('site', 'required object'); else {
    str('site.name', c.site.name, { required: true });
    str('site.description', c.site.description);
    if (!c.site.description) warn('site.description', 'empty — recommended for SEO');
    if (c.site.url && !/^https?:\/\//i.test(c.site.url)) err('site.url', 'must start with http:// or https://');
    if (c.site.locale && !/^[a-z]{2,3}([-_][A-Za-z]{2,4})?$/.test(c.site.locale)) err('site.locale', 'expected e.g. en or en_US');
    if (c.site.jsonLd !== undefined && typeof c.site.jsonLd !== 'boolean' && !isObj(c.site.jsonLd)) err('site.jsonLd', 'expected boolean or object');
    if (c.site.favicon !== undefined && typeof c.site.favicon !== 'string' && !isObj(c.site.favicon)) err('site.favicon', 'expected string (URL) or { text, bg, fg }');
    if (c.site.themeColor !== undefined && !isObj(c.site.themeColor)) err('site.themeColor', 'expected { light, dark }');
  }
  /* brand + hero */
  if (!isObj(c.brand)) err('brand', 'required object'); else { str('brand.name', c.brand.name, { required: true }); str('brand.mark', c.brand.mark, { required: true }); }
  if (!isObj(c.hero)) err('hero', 'required object'); else {
    str('hero.title', c.hero.title, { required: true });
    const ins = c.hero.install;
    if (!isObj(ins)) err('hero.install', 'required object'); else {
      str('hero.install.package', ins.package, { required: true });
      if (arr('hero.install.managers', ins.managers)) {
        const ids = new Set();
        ins.managers.forEach((m, i) => {
          if (!isObj(m) || !m.id || !m.cmd) return err(`hero.install.managers[${i}]`, 'needs id and cmd');
          if (ids.has(m.id)) err(`hero.install.managers[${i}].id`, `duplicate "${m.id}"`); ids.add(m.id);
        });
        if (ins.managers.length && !ids.has(ins.default)) err('hero.install.default', `"${ins.default}" is not one of: ${[...ids].join(', ')}`);
      }
    }
    if (c.hero.actions !== undefined && arr('hero.actions', c.hero.actions)) c.hero.actions.forEach((a, i) => {
      str(`hero.actions[${i}].label`, a?.label, { required: true }); str(`hero.actions[${i}].href`, a?.href, { required: true });
      if (a?.variant && !['primary', 'secondary'].includes(a.variant)) err(`hero.actions[${i}].variant`, 'primary | secondary');
    });
    if (c.hero.rail !== undefined && typeof c.hero.rail !== 'string' && !isObj(c.hero.rail)) err('hero.rail', 'expected string label or { group, label }');
  }
  /* nav */
  if (c.nav !== undefined && arr('nav', c.nav)) c.nav.forEach((n, i) => { str(`nav[${i}].label`, n?.label, { required: true }); str(`nav[${i}].href`, n?.href, { required: true }); });

  /* sections */
  if (arr('sections', c.sections)) {
    const seen = new Set();
    c.sections.forEach((s, i) => {
      const p = `sections[${i}]`;
      if (!isObj(s)) return err(p, 'expected object');
      if (!ID.test(s.id || '')) err(`${p}.id`, 'required; lowercase letters, digits, hyphens; must start with a letter');
      else if (seen.has(s.id)) err(`${p}.id`, `duplicate id "${s.id}"`); else seen.add(s.id);
      if (!SECTION_TYPES.includes(s.type)) return err(`${p}.type`, `unknown type "${s.type}" (${SECTION_TYPES.join(' | ')})`);
      if (s.enabled !== undefined && typeof s.enabled !== 'boolean') err(`${p}.enabled`, 'expected boolean');
      str(`${p}.title`, s.title, { required: true });
      if (['features', 'accordion', 'links', 'cards'].includes(s.type)) arr(`${p}.items`, s.items);
      if (s.type === 'table' && arr(`${p}.columns`, s.columns) && arr(`${p}.rows`, s.rows))
        s.rows.forEach((r, j) => { if (!Array.isArray(r) || r.length !== s.columns.length) err(`${p}.rows[${j}]`, `needs ${s.columns.length} cells`); });
      if (s.type === 'prose') arr(`${p}.blocks`, s.blocks);
      if (s.type === 'newsletter' && !isObj(s.card)) err(`${p}.card`, 'required object');
    });
  }
  /* footer */
  if (!isObj(c.footer)) err('footer', 'required object'); else {
    if (c.footer.columns !== undefined && arr('footer.columns', c.footer.columns)) c.footer.columns.forEach((col, i) => {
      str(`footer.columns[${i}].title`, col?.title, { required: true });
      if (arr(`footer.columns[${i}].links`, col?.links)) col.links.forEach((l, j) => { str(`footer.columns[${i}].links[${j}].label`, l?.label, { required: true }); str(`footer.columns[${i}].links[${j}].href`, l?.href, { required: true }); });
    });
    if (c.footer.socials !== undefined && arr('footer.socials', c.footer.socials)) c.footer.socials.forEach((s, i) => {
      str(`footer.socials[${i}].href`, s?.href, { required: true });
      if (!ICONS.includes(s?.icon)) err(`footer.socials[${i}].icon`, `one of: ${ICONS.join(', ')}`);
    });
  }
  /* features / theme / custom */
  if (c.features !== undefined) { if (!isObj(c.features)) err('features', 'expected object'); else for (const [k, v] of Object.entries(c.features)) if (typeof v !== 'boolean') err(`features.${k}`, 'expected boolean'); }
  if (c.theme !== undefined) {
    if (!isObj(c.theme)) err('theme', 'expected object'); else {
      if (c.theme.defaultMode && !MODES.includes(c.theme.defaultMode)) err('theme.defaultMode', MODES.join(' | '));
      if (c.theme.storageKey !== undefined && !/^[\w.-]+$/.test(c.theme.storageKey || '')) err('theme.storageKey', 'letters, digits, . _ - only');
      for (const g of ['shared', 'light', 'dark']) if (c.theme[g] !== undefined) {
        if (!isObj(c.theme[g])) err(`theme.${g}`, 'expected object');
        else for (const [k, v] of Object.entries(c.theme[g])) { if (typeof v !== 'string') err(`theme.${g}.${k}`, 'expected string'); else if (/[<>{};]/.test(v)) err(`theme.${g}.${k}`, 'must not contain < > { } ;'); if (!/^[\w-]+$/.test(k.replace(/^--/, ''))) err(`theme.${g}.${k}`, 'invalid token name'); }
      }
    }
  }
  if (c.custom !== undefined) { if (!isObj(c.custom)) err('custom', 'expected object'); else { str('custom.css', c.custom.css); str('custom.js', c.custom.js); } }

  /* unsafe URL schemes anywhere in the tree */
  (function walk(v, path) {
    if (Array.isArray(v)) return v.forEach((x, i) => walk(x, `${path}[${i}]`));
    if (!isObj(v)) return;
    for (const [k, x] of Object.entries(v)) {
      if (typeof x === 'string' && URL_KEYS.test(k) && BAD_SCHEME.test(x)) err(`${path}.${k}`.replace(/^\./, ''), 'javascript:, vbscript: and data: URLs are not allowed');
      else walk(x, path ? `${path}.${k}` : k);
    }
  })(c, '');

  return { ok: errors.length === 0, errors, warnings };
}

export function assertValid(c) {
  const r = validateConfig(c);
  if (!r.ok) throw new ConfigError(r.errors);
  return r;
}
