# Security Policy

## Supported versions

| Version | Supported |
|---------|-----------|
| 0.x     | ✅        |

## Reporting a vulnerability

**Do not open a public GitHub issue for a security vulnerability.**

Email: shaonkabir98@gmail.com

Include:
- Description of the vulnerability
- Steps to reproduce
- Impact assessment
- Any suggested fix

You will receive a response within 72 hours.

## Scope

Security bugs we care about in this project:

- Path traversal in the generated project's dev server (`scripts/dev.mjs`)
- DNS-rebinding or CSRF on the save endpoint
- CSS or script injection via config values (`js/validate.js`)
- `javascript:` / `vbscript:` / `data:` URL injection in generated HTML
- Supply-chain issues in the scaffolding process

Out of scope: bugs in user-supplied code inside `custom.js` or `custom.css` — the user owns their own configuration.
