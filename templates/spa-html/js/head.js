/* Pure string builders (no DOM) → shared by the browser (bind-config.js) and Node (scripts/sync-head.mjs). */
export const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const clean = (v) => String(v).replace(/[<>{};]/g, '');   // keep values inside their declaration / <style>
const varsBlock = (o = {}) => Object.entries(o).map(([k, v]) => `${clean(k.startsWith('--') ? k : '--' + k)}:${clean(v)};`).join('');

export function tokensCss(theme = {}) {
  const { shared = {}, light = {}, dark = {} } = theme;
  return `:root{${varsBlock(shared)}${varsBlock(light)}}html[data-theme="dark"]{${varsBlock(dark)}}`;
}

export function faviconHref(f = {}) {
  if (typeof f === 'string') return f;
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'><rect width='32' height='32' rx='8' fill='${f.bg || '#7c5cff'}'/><text x='16' y='22' font-family='monospace' font-size='14' font-weight='700' fill='${f.fg || '#fff'}' text-anchor='middle'>${esc(f.text || '')}</text></svg>`;
  return 'data:image/svg+xml,' + encodeURIComponent(svg).replace(/'/g, '%27');
}

export function headHtml(c) {
  const s = c.site, t = c.theme || {};
  const title = s.title || s.name;
  const ldBase = {
    '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: s.name,
    softwareVersion: s.version, applicationCategory: 'DeveloperApplication', description: s.description,
    license: s.licenseUrl, codeRepository: c.links?.github, url: s.url, offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  };
  const ld = s.jsonLd && typeof s.jsonLd === 'object' ? { ...ldBase, ...s.jsonLd } : ldBase;
  const ogLocale = (s.locale || 'en').replace('-', '_');
  const fonts = t.googleFontsUrl ? [
    `<link rel="preconnect" href="https://fonts.googleapis.com">`,
    `<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>`,
    `<link href="${esc(t.googleFontsUrl)}" rel="stylesheet">`] : [];
  const boot = `(function(){try{var k=${JSON.stringify(t.storageKey || 'dropoutlab-theme')},d=${JSON.stringify(t.defaultMode || 'system')},s=localStorage.getItem(k),m=s||d,dark=m==='dark'||(m==='system'&&matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.setAttribute('data-theme',dark?'dark':'light')}catch(e){}})();`;
  return [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(s.description)}">`,
    `<meta id="metaThemeColor" name="theme-color" content="${esc(s.themeColor?.light || '#fafafa')}">`,
    `<meta name="robots" content="${esc(s.robots || 'index, follow')}">`,
    s.url && `<link rel="canonical" href="${esc(s.url)}">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:locale" content="${esc(ogLocale)}">`,
    `<meta property="og:site_name" content="${esc(s.name)}">`,
    `<meta property="og:title" content="${esc(title)}">`,
    `<meta property="og:description" content="${esc(s.ogDescription || s.description)}">`,
    s.url && `<meta property="og:url" content="${esc(s.url)}">`,
    s.ogImage && `<meta property="og:image" content="${esc(s.ogImage)}">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:description" content="${esc(s.ogDescription || s.description)}">`,
    `<link rel="icon" href="${faviconHref(s.favicon)}">`,
    ...fonts,
    `<script>${boot}</script>`,
    s.jsonLd !== false && `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>`,
    `<style id="dropoutlab-tokens">${tokensCss(t)}</style>`,
  ].filter(Boolean).join('\n    ');
}
