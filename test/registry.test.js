import { test } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { existsSync } from 'node:fs';
import { REGISTRY, available } from '../src/templates.js';
import { TEMPLATES } from '../src/scaffold.js';

test('every "available" template exists on disk with the required contract files', () => {
  for (const t of REGISTRY.filter((x) => x.status === 'available'))
    for (const f of ['package.json', 'config.js', 'index.html', 'dashboard.html', 'scripts/sync.mjs'])
      assert.ok(existsSync(join(TEMPLATES, t.id, f)), `${t.id}/${f}`);
});
test('coming-soon templates are never offered as available', () => {
  assert.ok(!available().some((t) => t.id === 'react-next'));
  assert.ok(available().some((t) => t.id === 'spa-html'));
});
