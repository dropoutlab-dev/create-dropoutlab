/* config.js → static head in index.html (+ robots.txt, sitemap.xml, llms.txt).
   Run: npm run sync   (dev server + dashboard "Save" run it automatically) */
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const write = async (file, next) => {
  const prev = await readFile(file, 'utf8').catch(() => null);
  if (prev !== next) await writeFile(file, next);
  return prev !== next;
};

export async function sync(root = process.cwd()) {
  const { default: c } = await import(pathToFileURL(join(root, 'config.js')).href + '?t=' + Date.now());
  const { assertValid } = await import(pathToFileURL(join(root, 'js/validate.js')).href + '?t=' + Date.now());
  assertValid(c);
  const { headHtml } = await import(pathToFileURL(join(root, 'js/head.js')).href + '?t=' + Date.now());

  const file = join(root, 'index.html');
  const html = await readFile(file, 'utf8');
  const re = /(<!-- dropoutlab:head[^>]*-->)[\s\S]*?(\s*<!-- \/dropoutlab:head -->)/;
  if (!re.test(html)) throw new Error('index.html: <!-- dropoutlab:head --> markers missing');
  const changed = [await write(file, html.replace(re, (_, a, b) => `${a}\n    ${headHtml(c)}${b}`))];

  const base = (c.site.url || '').replace(/\/?$/, '/');
  changed.push(
    await write(join(root, 'robots.txt'), `User-agent: *\nAllow: /\n${c.site.url ? `Sitemap: ${base}sitemap.xml\n` : ''}`),
    await write(join(root, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${base}</loc></url>\n</urlset>\n`),
    await write(join(root, 'llms.txt'), `# ${c.site.name}\n\n> ${c.site.description}\n\n- Repository: ${c.links?.github || ''}\n- Package: ${c.hero?.install?.package || ''}\n`),
  );
  return changed.some(Boolean);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  sync().then((ch) => console.log(ch ? '✔ synced head, robots.txt, sitemap.xml, llms.txt' : '✔ already in sync'))
    .catch((e) => { console.error('✖', e.message); process.exit(1); });
}
