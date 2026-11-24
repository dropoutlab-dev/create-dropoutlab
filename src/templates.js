/* Template registry. Add a template = add a folder in templates/<id>/ and one entry here.
   status "available" → must exist on disk (enforced by test/registry.test.js). "coming-soon" → listed but not selectable. */
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { TEMPLATES } from './scaffold.js';

export const REGISTRY = [
  { id: 'spa-html', label: 'SPA HTML', description: 'Framework-free HTML, CSS and JavaScript project foundation', status: 'available' },
  { id: 'react-next', label: 'React / Next.js', description: 'Planned React / Next.js foundation', status: 'coming-soon' },
];

export const available = () => REGISTRY.filter((t) => t.status === 'available' && existsSync(join(TEMPLATES, t.id)));
export const find = (id) => REGISTRY.find((t) => t.id === id);
