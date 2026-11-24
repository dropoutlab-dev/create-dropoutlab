/* light/dark toggle · localStorage · <meta theme-color>. Key + default mode come from config.theme. */
export function initTheme({ config, signal }) {
  const root = document.documentElement;
  const key = config.theme?.storageKey || 'dropoutlab-theme';
  const colors = config.site?.themeColor || { light: '#fafafa', dark: '#08080c' };
  const btn = document.getElementById('themeToggle');
  const mq = matchMedia('(prefers-color-scheme: dark)');
  const read = () => { try { return localStorage.getItem(key); } catch { return null; } };

  function apply(t) {
    root.setAttribute('data-theme', t);
    document.getElementById('metaThemeColor')?.setAttribute('content', colors[t] || colors.light);
    btn?.setAttribute('aria-label', t === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
  }
  const mode = config.theme?.defaultMode || 'system';
  apply(read() || (mode === 'system' ? (mq.matches ? 'dark' : 'light') : mode));

  btn?.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    apply(next);
    try { localStorage.setItem(key, next); } catch {}
  }, { signal });
  mq.addEventListener('change', (e) => { if (!read()) apply(e.matches ? 'dark' : 'light'); }, { signal });
}
