## Title
feat: implement create-dropoutlab project scaffolding system

## Body

### Objective

Implement `create-dropoutlab` — a reusable, configuration-driven project blueprint and scaffolding system built from the attached blueprint specification.

**Philosophy:** «Build the foundation once. Configure every project.»

**Core principle:** The Blueprint defines the foundation. The Template implements it. The CLI generates it. `config.js` defines project identity and content. `dashboard.html` provides visual configuration.

---

### Architecture (blueprint-based)

```
CLI
 │
 ├── Template Registry         src/templates.js
 ├── Template Engine           src/scaffold.js
 └── UI                        src/ui.js

Generated Project
 │
 ├── config.js                 Single customization entrypoint
 ├── dashboard.html            Visual configuration environment
 ├── index.html                Generated project site
 ├── Design Tokens             css/tokens.css + theme in config.js
 ├── Config Validation         js/validate.js
 ├── Sync Engine               scripts/sync.mjs
 └── Build System              scripts/build.mjs
```

---

### Required work

**CLI**
- `npm create dropoutlab@latest` and package-manager equivalents
- Interactive prompts: template, project name, tagline, description, GitHub, author, accent
- Non-interactive `--yes` mode with all options as flags
- Template registry (available/coming-soon; `spa-html` available, `react-next` coming soon)
- Argument validation with meaningful errors (exit 1 + message)
- `--help`, `--version`, `--no-git`, `--template`, `--accent`, `--github`, `--author`, `--tagline`, `--description`

**Template — `spa-html`**
- Config-driven HTML site, zero framework dependency
- `config.js` schema: project identity, site/SEO, brand, nav, hero (install tabs, actions, agent prompt), sections, footer, features, theme, custom CSS/JS
- 7 section types: features, accordion, table, prose, links, cards, newsletter
- Feature flags for every UI component
- One accent colour, full theme derived from it (light + dark)
- Native CSS nesting (SCSS-style without a compiler)

**Dashboard**
- Visual config editor for all schema fields
- Live preview in iframe with shared design tokens
- Responsive preview (Desktop / Tablet / Mobile)
- Theme toggle for preview
- Section management: add from preset, duplicate (unique ID), reorder, disable, delete
- Undo / Redo (bounded history)
- Draft recovery (localStorage, per-project key)
- Validation badge + error list; Save blocked while invalid
- Raw `config.js` editor with Apply
- Save via dev server (`config.js` + re-sync head/robots/sitemap/llms)
- Download fallback when dev server unreachable

**Config Validation — `js/validate.js`**
- Required fields, type checking, path-annotated errors
- Section ID format and uniqueness
- Table row width matches columns
- `hero.install.default` must be a registered manager ID
- `javascript:` / `vbscript:` / `data:` URL rejection
- CSS token values: no `< > { } ;` (style injection guard)
- Shared by sync, build, dev-server save, and dashboard

**Dev server — `scripts/dev.mjs`**
- Static file serving with live reload (SSE)
- Save endpoint (`POST /__dropoutlab/save`): CSRF header + localhost Host guard, DNS-rebinding protection, 422 on invalid config
- Path traversal blocked

**Build — `scripts/build.mjs`**
- CSS `@import` inlined to single file
- `assets/` copied to `dist/assets/`
- Dashboard excluded unless `--dashboard` flag
- Repeatable (dist replaced on each run)
- No absolute local paths in output

---

### Acceptance criteria

- [ ] `npm create dropoutlab@latest my-project --yes` scaffolds a working project
- [ ] All documented CLI options work and validate their input
- [ ] Errors exit 1 with a meaningful message; nothing is written on failure
- [ ] `npm run dev` serves the project and dashboard with live reload
- [ ] Dashboard save writes `config.js` and re-syncs head metadata
- [ ] Dashboard save is blocked when config is invalid
- [ ] `npm run build` produces a self-contained `dist/`
- [ ] All 37 node unit/integration tests pass
- [ ] All 40 dashboard browser E2E checks pass
- [ ] All 6 interactive CLI PTY checks pass
- [ ] All 7 production build link audit checks pass
- [ ] No `Co-authored-by` trailers in any commit
- [ ] Author and committer on every commit: Shaon Kabir <shaonkabir98@gmail.com>
