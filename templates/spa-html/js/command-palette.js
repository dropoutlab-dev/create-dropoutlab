/* ⌘K / Ctrl+K / "/" docs search. Items = rail links, so it follows config automatically. */
export function initCommandPalette({ config, signal, reduced }) {
  const backdrop = document.getElementById('paletteBackdrop');
  const input = document.getElementById('paletteInput');
  const results = document.getElementById('paletteResults');
  if (!backdrop || !input || !results || config.features?.commandPalette === false) return;

  const seen = new Set(), items = [];
  document.querySelectorAll('.rail-list a').forEach((a) => {
    const href = a.getAttribute('href');
    if (!href || seen.has(href)) return;
    seen.add(href);
    items.push({ label: a.textContent.trim(), group: a.closest('.rail-group')?.querySelector('h4')?.textContent.trim() || 'Docs', href });
  });
  if (!items.length) return;

  let current = [], selected = 0;
  const empty = config.palette?.empty || 'No matches for';

  function label(text, q) {
    const f = document.createDocumentFragment(), i = q ? text.toLowerCase().indexOf(q) : -1;
    if (i < 0) { f.append(text); return f; }
    const m = document.createElement('mark'); m.textContent = text.slice(i, i + q.length);
    f.append(text.slice(0, i), m, text.slice(i + q.length));
    return f;
  }
  function paint() {
    [...results.children].forEach((li, i) => {
      if (li.getAttribute('role') !== 'option') return;
      i === selected ? li.setAttribute('aria-selected', 'true') : li.removeAttribute('aria-selected');
    });
  }
  function render(query) {
    const q = query.trim().toLowerCase();
    current = items.filter((it) => !q || (it.label + ' ' + it.group).toLowerCase().includes(q));
    selected = 0; results.textContent = '';
    if (!current.length) {
      const li = document.createElement('li'); li.className = 'palette-empty';
      li.textContent = `${empty} “${query.trim()}”`; results.append(li); return;
    }
    current.forEach((it, i) => {
      const li = document.createElement('li'); li.setAttribute('role', 'option');
      const a = document.createElement('span'); a.append(label(it.label, q));
      const b = document.createElement('span'); b.textContent = it.group;
      b.style.cssText = 'margin-left:auto;font-size:11px;color:var(--fg-subtle)';
      li.append(a, b);
      li.addEventListener('click', () => go(it.href));
      li.addEventListener('mousemove', () => { if (selected !== i) { selected = i; paint(); } });
      results.append(li);
    });
    paint();
  }
  function go(href) {
    close();
    const t = document.getElementById(href.slice(1));
    if (t) { t.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' }); history.replaceState(null, '', href); }
  }
  function open() { backdrop.hidden = false; requestAnimationFrame(() => backdrop.classList.add('open')); input.value = ''; render(''); input.focus(); }
  function close() { backdrop.classList.remove('open'); setTimeout(() => { backdrop.hidden = true; }, 170); }

  input.addEventListener('input', () => render(input.value), { signal });
  input.addEventListener('keydown', (e) => {
    const n = current.length;
    if (e.key === 'ArrowDown' && n) { e.preventDefault(); selected = (selected + 1) % n; paint(); }
    else if (e.key === 'ArrowUp' && n) { e.preventDefault(); selected = (selected - 1 + n) % n; paint(); }
    else if (e.key === 'Enter') { e.preventDefault(); if (current[selected]) go(current[selected].href); }
    else if (e.key === 'Escape') { e.preventDefault(); close(); }
  }, { signal });
  backdrop.addEventListener('mousedown', (e) => { if (e.target === backdrop) close(); }, { signal });
  document.addEventListener('keydown', (e) => {
    const tag = (e.target.tagName || '').toLowerCase();
    const typing = tag === 'input' || tag === 'textarea' || e.target.isContentEditable;
    if (e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); backdrop.hidden ? open() : close(); }
    else if (e.key === '/' && !typing && backdrop.hidden) { e.preventDefault(); open(); }
  }, { signal });
}
