# Changelog

<<<<<<< HEAD
All notable changes to `create-dropoutlab` are documented here.

Format: [Keep a Changelog](https://keepachangelog.com/en/1.0.0/) · Versioning: [Semantic Versioning](https://semver.org/spec/v2.0.0.html)

---

## [0.1.0] — 2026-11-25

### Added

**CLI (`bin/cli.js`, `src/`)**
- `npm create dropoutlab@latest` and `create-dl` alias entry points
- Interactive prompts: template, project name, tagline, description, GitHub repo, author, accent colour
- Non-interactive `--yes` mode; all prompts overridable as flags
- `--template`, `--tagline`, `--description`, `--github`, `--author`, `--accent`, `--no-git`, `--help`, `--version`
- Strict argument validation — unknown flags, missing values, bad GitHub URLs, invalid hex colours all exit 1 with a precise message, leaving the filesystem untouched
- Template registry (`src/templates.js`) — `spa-html` available, `react-next` listed as coming soon
- Zero-dependency terminal UI: text, select (arrow keys), confirm
- Package-manager detection; completion message adapts to npm / pnpm / yarn / bun

**Template — `spa-html`**
- Config-driven HTML site, zero framework dependency
- `config.js` schema: project identity, site/SEO, brand, navigation, hero (install tabs, actions, agent-copy prompt), seven section types, footer, feature flags, theme tokens, custom CSS/JS
- Section types: `features`, `accordion`, `table`, `prose`, `links`, `cards`, `newsletter`
- One `accent` colour; full light + dark palette derived automatically
- Native CSS nesting (SCSS-style without a compiler)
- `⌘K` command palette, mobile rail drawer, scroll spy, scroll CTA, accessibility (skip link, ARIA tabs/accordion, focus rings)

**Dashboard (`dashboard.html`)**
- Visual editor for all config fields: live preview (iframe), responsive breakpoints, theme preview toggle
- Section management: add from preset, duplicate (auto-unique ID), reorder, disable, delete
- Undo / redo (bounded history), draft recovery (localStorage, per-project key)
- Validation badge; Save blocked while config is invalid
- Raw `config.js` editor with Apply
- Save via dev server (re-syncs `index.html`, `robots.txt`, `sitemap.xml`, `llms.txt`)
- Offline download fallback when dev server unreachable

**Config validation (`js/validate.js`)**
- Path-annotated errors for required fields, type mismatches, duplicate IDs, table width, enum values
- `javascript:` / `vbscript:` / `data:` URL rejection anywhere in the tree
- CSS token values stripped of `< > { } ;` to prevent style-block injection
- Shared by sync, build, dev-server save, and dashboard save gate

**Dev server (`scripts/dev.mjs`)**
- Static file serving with Server-Sent Event live reload
- Save endpoint (`POST /__dropoutlab/save`): localhost Host guard + `X-Dropoutlab-Dev` CSRF header; DNS-rebinding protection; 422 on invalid config
- Path traversal blocked

**Build (`scripts/build.mjs`)**
- CSS `@import` inlined to a single file; no `@import` left in output
- `assets/` directory copied to `dist/assets/`
- Dashboard excluded from production output unless `--dashboard` flag is passed
- Repeatable: `dist/` is fully replaced on each run; no stale files

**Repo tooling**
- `scripts/preflight.mjs` — `prepublishOnly` gate: verifies contract files, engine range, `<owner>` placeholder removal
- `scripts/stamp-version.mjs` — `npm version` hook: stamps version into `config.js` template default
- GitHub Actions workflows: CI (Node 20/22/24, test + build), Release (npm publish on `v*` tag), CodeQL security analysis, Dependabot (weekly, Actions only)
- `SECURITY.md`, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `.npmignore`, `.editorconfig`
- Issue templates (bug, feature), PR template
- Repo-level `robots.txt`, `sitemap.xml`, `llms.txt`

**Tests**
- 37 Node built-in unit + integration tests (CLI, config, registry, build, dev server)
- 40 Playwright dashboard browser E2E checks
- 6 PTY interactive CLI checks
- 7 production build link audit checks

[0.1.0]: https://github.com/shaonkabir8/create-dropoutlab/releases/tag/v0.1.0
=======
## [Unreleased]
>>>>>>> upstream/main
