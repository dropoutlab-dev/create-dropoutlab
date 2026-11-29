/**
 * config.js — the ONE file that customizes this site.
 *
 *  • Edit by hand, or run `npm run dev` and open /dashboard.html (GUI → writes this file).
 *  • Every string inside `sections`, `hero`, `footer` is trusted HTML (<code>, <strong>, <a> are fine).
 *  • Head tags (title, meta, tokens) are baked into index.html by `npm run sync`
 *    (dev server + dashboard save do it for you) so crawlers see them without JS.
 *
 * The dashboard rewrites this file as plain data (comments are not preserved).
 */

// <dropoutlab:project> — filled by create-dropoutlab; safe to edit
const project = {
  name: 'my-project',
  tagline: 'Build something people love',
  description: 'A fast, accessible documentation landing page — configured from one file.',
  pkg: 'my-project',
  github: 'https://github.com/your-name/my-project',
  npm: 'https://www.npmjs.com/package/my-project',
  author: 'Your Name',
  authorUrl: 'https://github.com/your-name',
  url: 'https://example.com/',
  version: '1.0.0',
  accent: '#7c5cff',
  year: 2026,
};
// </dropoutlab:project>

/* tiny colour helpers → accent drives the whole palette */
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.replace('#', '').slice(i - 1, i + 1), 16));
const hex = (a) => '#' + a.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
const mix = (h, to, t) => hex(rgb(h).map((v, i) => v + (rgb(to)[i] - v) * t));
const rgba = (h, a) => `rgba(${rgb(h).join(', ')}, ${a})`;
const accentDark = mix(project.accent, '#ffffff', 0.12);

export default {
  /* ───────── <head> / SEO ───────── */
  site: {
    name: project.name,
    title: `${project.name} — ${project.tagline}`,
    description: project.description,
    ogDescription: project.description,
    url: project.url,
    locale: 'en',
    version: project.version,
    licenseUrl: 'https://opensource.org/licenses/MIT',
    robots: 'index, follow, max-image-preview:large, max-snippet:-1',
    ogImage: '',
    jsonLd: true,
    themeColor: { light: '#fafafa', dark: '#08080c' },
    favicon: { text: project.name.slice(0, 2).toLowerCase(), bg: project.accent, fg: '#ffffff' },
  },

  /* ───────── identity & links ───────── */
  brand: { name: project.name, mark: project.name.slice(0, 2).toLowerCase() },
  links: { github: project.github, npm: project.npm, discussions: `${project.github}/discussions` },

  /* header nav */
  nav: [
    { label: 'Features', href: '#features' },
    { label: 'Usage', href: '#usage' },
    { label: 'API', href: '#api' },
    { label: 'Guide', href: '#guide' },
  ],

  /* ───────── hero ───────── */
  hero: {
    eyebrow: `v${project.version} · MIT`,
    title: project.tagline,
    lede: `<strong>${project.description}</strong> Swap this copy in config.js — layout, theme and behaviour stay untouched.`,
    rail: { group: 'Getting started', label: 'Introduction' },
    install: {
      package: project.pkg,
      default: 'npm',
      managers: [
        { id: 'bun', label: 'bun', cmd: 'bun add {pkg}' },
        { id: 'npm', label: 'npm', cmd: 'npm install {pkg}' },
        { id: 'pnpm', label: 'pnpm', cmd: 'pnpm add {pkg}' },
        { id: 'yarn', label: 'yarn', cmd: 'yarn add {pkg}' },
      ],
    },
    actions: [
      { label: 'Get Started', href: '#usage', variant: 'primary' },
      { label: 'Browse API', href: '#api', variant: 'secondary' },
    ],
    agent: {
      label: 'Copy prompt for your agent',
      copiedLabel: 'Copied to clipboard',
      prompt: `Use the npm package \`${project.pkg}\`. Read its README before writing code and never hand-roll what the package already provides.`,
    },
  },

  /* ───────── content sections (order = page order; rail + palette auto-follow) ─────────
     types: features | accordion | table | prose | links | cards | newsletter
     set  enabled:false  to hide a section without deleting it */
  sections: [
    {
      id: 'features', type: 'features', rail: { group: 'Getting started', label: 'Features' },
      meta: '01 · Capabilities', title: '✦ Features',
      lead: 'Everything the project needs — nothing it doesn’t.',
      items: [
        { icon: '📦', title: 'Zero dependencies', text: 'Nothing to audit beyond the source you can read.' },
        { icon: '🛡️', title: 'Secure by default', text: 'Strict CSP, no inline event handlers, safe forms.' },
        { icon: '🚀', title: 'Fast', text: 'Plain ES modules, native CSS nesting, no build step required.' },
        { icon: '🎨', title: 'Themeable', text: 'Light / dark, tokens and fonts live in <code>config.js</code>.' },
        { icon: '⌘', title: 'Command palette', text: 'Press <code>⌘K</code> or <code>/</code> to jump anywhere.' },
        { icon: '♿', title: 'Accessible', text: 'Skip link, focus rings, ARIA tabs and accordions.' },
      ],
    },
    {
      id: 'usage', type: 'accordion', rail: { group: 'Examples', label: 'Usage' },
      meta: '02 · Examples', title: '⌨ Usage',
      lead: 'Pick the entry point that fits your runtime, expand it, and copy the snippet.',
      items: [
        { title: 'ESM', desc: 'import · tree-shakeable', filename: 'index.mjs',
          code: `import { hello } from '${project.pkg}';\n\n// say hi\nconsole.log(hello('world'));` },
        { title: 'CommonJS', desc: 'require() · Node 20+', filename: 'index.js',
          code: `const { hello } = require('${project.pkg}');\n\nconsole.log(hello('world'));` },
        { title: 'Fetch', desc: 'any runtime', filename: 'fetch.js',
          code: `const res = await fetch('https://example.com/api', {\n  headers: { Accept: 'application/json' }\n});\nconsole.log(await res.json());` },
      ],
    },
    {
      id: 'api', type: 'table', rail: { group: 'Reference', label: 'API' },
      meta: '03 · API', title: 'ƒ API reference',
      lead: 'Every export in one table.',
      columns: ['Method', 'Returns'],
      rows: [
        ['hello(name)', 'A greeting string'],
        ['configure(options?)', 'The resolved options object'],
        ['version', 'The installed version, as a <code>string</code>'],
      ],
      callout: { icon: '✓', html: '<strong>Safe by design.</strong> Invalid input throws a <code>TypeError</code> instead of failing silently.' },
    },
    {
      id: 'guide', type: 'prose', rail: { group: 'Reference', label: 'Guide' },
      meta: '04 · Upgrade', title: '⇄ Migration guide',
      blocks: [
        { type: 'paragraph', text: 'Moving from v0? The public surface is unchanged — only packaging moved.' },
        { type: 'table', columns: ['Aspect', 'v0', 'v1'], rows: [
          ['Install', '<code>npm i old-name</code>', `<code>npm i ${project.pkg}</code>`],
          ['Import (ESM)', '—', `<code>import { hello } from '${project.pkg}'</code>`],
          ['TypeScript', 'None', '<code>index.d.ts</code> shipped'],
        ] },
        { type: 'heading', text: 'Checklist' },
        { type: 'list', items: ['Replace the old dependency.', 'Update every <code>require</code> / <code>import</code> path.', 'Node ≥ 20 is required.'] },
      ],
    },
    {
      id: 'checks', type: 'cards', rail: { group: 'Reference', label: 'Hardening' },
      meta: '05 · Hosting', title: '🛡 Hardening',
      lead: 'Tap a card to expand.',
      items: [
        { name: 'Content-Security-Policy', status: 'enabled', delivery: 'Delivered via <meta> in index.html — prefer a real header in production.', value: "default-src 'self'; script-src 'self' 'unsafe-inline'" },
        { name: 'Referrer-Policy', status: 'enabled', delivery: 'Meta tag.', value: 'strict-origin-when-cross-origin' },
        { name: 'X-Frame-Options', status: 'header only', negative: true, delivery: 'Cannot be set from HTML. Add it at your host / CDN.', value: 'DENY' },
      ],
    },
    {
      id: 'community', type: 'links', rail: { group: 'Community', label: 'Community' },
      meta: '06 · Community', title: '💬 Discussion forum',
      lead: 'GitHub Discussions is the support channel.',
      items: [
        { icon: '📣', label: 'Announcements', href: `${project.github}/discussions/categories/announcements` },
        { icon: '❓', label: 'Q&amp;A', href: `${project.github}/discussions/categories/q-a` },
        { icon: '💡', label: 'Ideas', href: `${project.github}/discussions/categories/ideas` },
        { icon: '🚀', label: 'Show &amp; tell', href: `${project.github}/discussions/categories/show-and-tell` },
      ],
      callout: { icon: '⚙', html: '<strong>Maintainer note.</strong> Enable Discussions under <strong>Settings → General → Features</strong>.' },
    },
    {
      id: 'newsletter', type: 'newsletter', rail: { group: 'Community', label: 'Newsletter' },
      meta: '07 · Newsletter', title: '✉ Release notes',
      lead: 'One email per release. Nothing else.',
      card: {
        title: 'Get the release notes',
        text: 'No spam — just releases and the occasional note from the maintainers. One-click unsubscribe.',
        placeholder: 'you@example.com',
        button: 'Subscribe',
        buttondownUsername: '',            // set to go live (needs a Buttondown account)
        action: '',                         // or a full custom form action (also edit CSP form-action in index.html)
        demoMessage: 'Demo only — set newsletter username in config.js to go live.',
        pendingMessage: 'Opening Buttondown…',
        trust: ['No spam, ever', 'One-click unsubscribe', 'Never sold or shared'],
      },
    },
  ],

  /* ───────── footer ───────── */
  footer: {
    tagline: project.description,
    status: 'All systems operational',
    socials: [
      { label: 'GitHub repository', icon: 'github', href: project.github },
      { label: 'npm package', icon: 'npm', href: project.npm },
      { label: 'GitHub Discussions', icon: 'discussions', href: `${project.github}/discussions` },
    ],
    columns: [
      { title: 'Product', links: [
        { label: 'Features', href: '#features' }, { label: 'Usage examples', href: '#usage' },
        { label: 'API reference', href: '#api' }, { label: 'Migration guide', href: '#guide' } ] },
      { title: 'Resources', links: [
        { label: 'llms.txt', href: './llms.txt' }, { label: 'robots.txt', href: './robots.txt' },
        { label: 'sitemap.xml', href: './sitemap.xml' }, { label: 'Hardening', href: '#checks' } ] },
      { title: 'Community', links: [
        { label: 'Discussions', href: '#community' }, { label: 'Newsletter', href: '#newsletter' },
        { label: 'Issues', href: `${project.github}/issues` }, { label: 'Pull requests', href: `${project.github}/pulls` } ] },
    ],
    bottomHtml: `© ${project.year} ${project.name} · Built by <a href="${project.authorUrl}" target="_blank" rel="noopener noreferrer">${project.author}</a> · MIT licensed.`,
  },

  palette: { placeholder: 'Search docs… (⌘K)', empty: 'No matches for' },

  /* feature switches — false hides it everywhere (markup + behaviour) */
  features: {
    rail: true, themeToggle: true, commandPalette: true, scrollCta: true, typing: true,
    terminal: true, agentCopy: true, starBadge: true, npmLink: true, footerStatus: true,
  },

  /* ───────── theme: CSS custom properties (see css/tokens.css) ───────── */
  theme: {
    defaultMode: 'system',               // system | light | dark
    storageKey: `${project.pkg}-theme`,
    googleFontsUrl: 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Mono:wght@400;700&display=swap',
    shared: {
      font: '"Inter", ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      mono: '"Space Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
      'radius-sm': '8px', 'radius-md': '12px', 'radius-lg': '16px',
      'header-h': '56px', 'rail-w': '264px', container: '1200px',
    },
    light: {
      bg: '#fafafa', 'bg-elev': '#ffffff', fg: '#0a0a0a', 'fg-muted': '#525252', 'fg-subtle': '#a3a3a3',
      border: '#e5e5e5', 'border-strong': '#d4d4d4', muted: '#f3f3f5', 'code-bg': '#f7f7f8',
      accent: project.accent, 'accent-soft': rgba(project.accent, 0.1), 'accent-strong': mix(project.accent, '#000000', 0.14),
      'accent-fg': '#131313', 'accent-contrast': '#ffffff',
      success: '#16a34a', danger: '#dc2626', green: '#16a34a', blue: '#2563eb', pink: '#ec4899',
      'brand-a': project.accent, 'brand-b': '#ec4899',
    },
    dark: {
      bg: '#08080c', 'bg-elev': '#0f0f15', fg: '#f5f5f7', 'fg-muted': '#a1a1aa', 'fg-subtle': '#71717a',
      border: '#1e1e26', 'border-strong': '#2e2e38', muted: '#15151c', 'code-bg': '#0c0c12',
      accent: accentDark, 'accent-soft': rgba(accentDark, 0.14), 'accent-strong': mix(project.accent, '#ffffff', 0.3),
      'accent-fg': '#fafafa', 'accent-contrast': '#131313',
      success: '#4ade80', danger: '#f87171', green: '#4ade80', blue: '#60a5fa',
      'brand-a': accentDark, 'brand-b': '#f472b6',
    },
  },

  /* ───────── escape hatches ───────── */
  custom: {
    css: '/* your overrides */',
    js: '',   // runs once on page load (dashboard: use "Run JS")
  },
};
