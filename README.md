<<<<<<< HEAD
# create-dropoutlab

> Build the foundation once. Configure every project.

[![GitHub Pages](https://img.shields.io/badge/docs-GitHub%20Pages-blue?logo=github)](https://dropoutlab-dev.github.io/create-dropoutlab/)

A reusable, configuration-driven project blueprint and scaffolding system.

```
npm create dropoutlab@latest my-project
pnpm create dropoutlab my-project
yarn create dropoutlab my-project
bun create dropoutlab my-project
```

---

## Quick start

```sh
npm create dropoutlab@latest my-project
cd my-project
npm run dev          # dev server + live reload + dashboard save
```

Open `/dashboard.html` in your browser. Edit. Save. Done.

---

## Templates

| Template | Status | Description |
|---|---|---|
| `spa-html` | Available | Framework-free HTML, CSS and JavaScript project foundation |
| `react-next` | Coming soon | Planned React / Next.js foundation |

---

## CLI reference

```
npm create dropoutlab@latest [dir] [options]
```

| Option | Description |
|---|---|
| `-t, --template <id>` | Select a template (`spa-html`) |
| `-y, --yes` | Skip all interactive prompts, accept defaults |
| `--tagline <text>` | Hero headline |
| `--description <text>` | One-line project description |
| `--github <url\|owner/repo>` | GitHub repository URL or `owner/repo` shorthand |
| `--author <name>` | Project author name |
| `--accent <#rrggbb>` | Primary brand accent colour |
| `--no-git` | Skip `git init` |
| `-h, --help` | Display help |
| `-v, --version` | Display version |

**Non-interactive example:**

```sh
npm create dropoutlab@latest my-project -- \
  --yes \
  --tagline "A better way to build things" \
  --description "Project description" \
  --github "owner/my-project" \
  --author "Your Name" \
  --accent "#7C3AED"
```

---

## Configuration

Every generated project has one customization entrypoint:

```
config.js
```

Edit it by hand or use `dashboard.html` (GUI). Both paths write identical output.

### Project identity

```js
const project = {
  name: 'my-project',
  tagline: 'A better way to build things',
  description: 'A concise project description.',
  pkg: 'my-project',
  github: 'https://github.com/example/my-project',
  npm: 'https://www.npmjs.com/package/my-project',
  author: 'Your Name',
  authorUrl: 'https://example.com',
  url: 'https://example.com',
  version: '1.0.0',
  accent: '#7C3AED',
  year: 2026,
};
```

One accent colour drives the entire theme. The design system derives all accent variants from this value.

### Sections

The website is composed of configurable sections. Supported types:

| Type | Description |
|---|---|
| `features` | Icon + title + text feature grid |
| `accordion` | Expandable code examples with canvas |
| `table` | Column/row reference table |
| `prose` | Paragraphs, headings, lists, nested tables, callouts |
| `links` | Icon link list with optional callout |
| `cards` | Expandable detail cards (Apple-card style) |
| `newsletter` | Subscription form with trust items |

Sections can be enabled/disabled, reordered, duplicated, and deleted — from `config.js` or the dashboard.

```js
sections: [
  {
    id: 'features',
    type: 'features',
    enabled: true,
    rail: { group: 'Getting started', label: 'Features' },
    meta: '01 · Capabilities',
    title: 'Why this project?',
    lead: 'A concise explanation.',
    items: [ /* ... */ ],
  }
]
```

### Feature flags

```js
features: {
  themeToggle: true,
  commandPalette: true,
  scrollCta: true,
  typing: true,
  terminal: true,
  agentCopy: true,
  starBadge: true,
  npmLink: true,
  footerStatus: true,
}
```

### Theme

```js
theme: {
  defaultMode: 'system',       // 'system' | 'light' | 'dark'
  storageKey: 'my-project-theme',
  googleFontsUrl: 'https://fonts.googleapis.com/...',
  shared: { 'radius-sm': '8px', /* ... */ },
  light:  { bg: '#fafafa', accent: '#7C3AED', /* ... */ },
  dark:   { bg: '#08080c', accent: '#9f7fff', /* ... */ },
}
```

### Custom CSS / JS

```js
custom: {
  css: '/* overrides */',
  js: '',            // runs once on page load in production
}
```

---

## Dashboard

Every generated project ships with:

```
dashboard.html
```

Capabilities:

- Site & SEO configuration
- Brand, navigation, hero editing
- Section management (add, duplicate, reorder, disable, delete)
- Footer and palette configuration
- Feature flags
- Theme token editor with live colour pickers
- Custom CSS / JS editor with "Run JS" button
- Raw `config.js` editor with Apply
- Live preview (iframe, shared design tokens)
- Responsive preview (Desktop / Tablet / Mobile)
- Theme toggle for the preview
- Undo / Redo (bounded history)
- Draft recovery (survives page close)
- Validation badge — cannot save an invalid config
- Save (writes `config.js` via dev server)
- Download (offline fallback: downloads `config.js`)

**Save behaviour:** when connected to `npm run dev`, the dashboard writes `config.js` directly and re-synchronizes `index.html`, `robots.txt`, `sitemap.xml`, and `llms.txt`. When the dev server is unreachable, Save downloads the file instead.

---

## Scripts (generated project)

| Script | Description |
|---|---|
| `npm run dev` | Dev server on `http://localhost:5173` with live reload and dashboard save |
| `npm run build` | Static site → `dist/` |
| `npm run build -- --dashboard` | Also ships `dashboard.html` to `dist/` |
| `npm run preview` | Serve `dist/` locally |
| `npm run sync` | Regenerate `index.html` head, `robots.txt`, `sitemap.xml`, `llms.txt` from `config.js` |

---

## Production build

```sh
npm run build
```

Output: `dist/`

- `index.html` — head fully baked from config (no JS needed for SEO)
- `css/main.css` — all `@import`s inlined into one file
- `js/` — ES modules, paths relative
- `assets/` — static files (images, fonts, favicons)
- `robots.txt`, `sitemap.xml`, `llms.txt` — synchronized from config

`dashboard.html` and `scripts/` are not included unless `--dashboard` is passed.

---

## Config validation

The `js/validate.js` module validates every config object before sync, build, or dashboard save:

- Required fields with correct types
- Section `id` format and uniqueness
- Table row width matches column count
- `hero.install.default` must match a registered manager `id`
- `theme.defaultMode` must be `system`, `light`, or `dark`
- `site.url` must be `http://` or `https://`
- Feature flags must be booleans
- CSS token values must not contain `< > { } ;`
- URLs are rejected for `javascript:`, `vbscript:`, and `data:` schemes

Validation errors carry the config path (`sections[2].id`, `nav[0].href`, …) for precise debugging.

---

## Architecture

```
create-dropoutlab/
│
├── bin/cli.js              Entry point; argument parsing, interactive prompts, scaffold call
├── src/
│   ├── ui.js               Zero-dependency terminal UI (text / select / confirm)
│   ├── scaffold.js         Template copy, project-block replacement, sync call, git init
│   └── templates.js        Registry — available/coming-soon, disk presence enforced by test
│
└── templates/
    └── spa-html/           The spa-html template
        ├── config.js       <dropoutlab:project> block replaced at scaffold time
        ├── index.html      Markup; <dropoutlab:head> block baked by sync
        ├── dashboard.html  Visual configuration environment
        ├── css/            Tokens, base, layout, components (native CSS nesting)
        ├── js/
        │   ├── main.js          Boot — imports config, calls bind-config
        │   ├── bind-config.js   config → DOM (slots, data-bind, features, head, theme)
        │   ├── render.js        Config object → HTML strings (sections, rail, footer, …)
        │   ├── head.js          headHtml(), tokensCss(), faviconHref() — Node + browser safe
        │   ├── validate.js      validateConfig(), assertValid() — shared by all entry points
        │   ├── theme.js         Light/dark toggle, localStorage, meta theme-color
        │   ├── terminal.js      Install tabs, typing animation, copy
        │   ├── accordion.js     Usage accordion + apple-cards
        │   ├── clipboard.js     copyText() with legacy fallback
        │   ├── scroll-spy.js    Rail active-link sync via IntersectionObserver
        │   ├── scroll-cta.js    Scroll-to-top/bottom pill
        │   ├── rail-drawer.js   Mobile rail open/close
        │   ├── newsletter.js    Form validation, Buttondown integration
        │   ├── command-palette.js  ⌘K / / search
        │   ├── highlight.js     Regex code highlighter → .tok-* spans
        │   └── icons.js         SVG registry
        ├── scripts/
        │   ├── sync.mjs    config.js → head, robots, sitemap, llms (validates first)
        │   ├── dev.mjs     Static dev server, live reload, save endpoint, DNS-rebinding guard
        │   └── build.mjs   Static build → dist/, CSS @import inline, assets copy
        └── assets/         Static files; copied to dist/assets/ on build
```

**Shared design system:** `dashboard.html` and the generated site use the same CSS custom properties. Editing a theme token in the dashboard immediately updates both the preview iframe and the dashboard chrome.

---

## Development

```sh
git clone <repository-url>
cd create-dropoutlab
npm test                     # Node built-in test runner
python3 test/e2e/dashboard.py         # Browser E2E (requires playwright)
python3 test/e2e/cli-interactive.py  # Interactive CLI through a PTY
python3 test/e2e/dist-links.py       # Production build link audit
```

**Requirements:**
- Node.js ≥ 20 for running the CLI
- Node.js ≥ 22 is recommended for generated projects (matches blueprint)
- Python 3 + `pip install playwright && playwright install chromium` for E2E

---

## Contribution

1. Fork and clone
2. Run `npm test` — all 37 tests must pass before opening a PR
3. Add tests for new behaviour
4. Use conventional commits (`feat:`, `fix:`, `test:`, `docs:`, `refactor:`)
5. Do not add AI co-author attribution to commits

---

## License

See the `LICENSE` file in the repository.

---

*DropOutLab — One foundation. Many projects. Zero unnecessary repetition.*
=======
# Project

Placeholder README.
>>>>>>> upstream/main
