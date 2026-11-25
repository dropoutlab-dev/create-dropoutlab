# Contributing to create-dropoutlab

Thank you for your interest in contributing.

## Quick start

```sh
git clone https://github.com/shaonkabir8/create-dropoutlab.git
cd create-dropoutlab
node --version   # must be >= 20
npm test         # 37 tests, all must pass
```

## Development workflow

1. **Fork** the repository.
2. Create a branch: `git checkout -b feat/your-change`.
3. Make your change.
4. Add tests that cover the new behaviour.
5. Run `npm test` — all tests must pass.
6. Open a pull request against `main`.

## Commits

Use [Conventional Commits](https://www.conventionalcommits.org/):

```
feat(cli): add --dry-run flag
fix(template): correct sitemap URL encoding
test: add edge case for empty sections array
docs: update CLI reference table
refactor(scaffold): extract git-init helper
chore: bump dependency x
```

**Do not add AI co-author attribution to commits.** Commits must be authored and committed by a real person with a real Git identity.

## Adding a template

1. Create `templates/<id>/` with these contract files: `config.js`, `index.html`, `dashboard.html`, `package.json`, `scripts/sync.mjs`, `scripts/dev.mjs`, `scripts/build.mjs`, `js/validate.js`, `js/main.js`, `js/bind-config.js`.
2. Add an entry to `src/templates.js` with `status: 'available'`.
3. The registry test (`test/registry.test.js`) will enforce disk presence automatically.

## Tests

| Suite | Runner | Command |
|-------|--------|---------|
| Unit + integration | Node built-in | `npm test` |
| Dashboard E2E | Playwright | `python3 test/e2e/dashboard.py` |
| Interactive CLI | PTY | `python3 test/e2e/cli-interactive.py` |
| Build audit | Playwright | `python3 test/e2e/dist-links.py` |

E2E tests require `pip install playwright && playwright install chromium`.

## Code style

- ES modules throughout (`type: "module"`)
- No external runtime dependencies in `bin/` or `src/`
- Templates may import Node built-ins only
- Two spaces, LF line endings (`.editorconfig` enforces this)

## License

By contributing, you agree that your contributions will be licensed under the MIT License.
