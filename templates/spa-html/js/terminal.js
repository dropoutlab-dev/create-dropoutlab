/* Install terminal: package-manager tabs, typing animation, copy button. */
import { copyText } from './clipboard.js';

export function initTerminal({ config, signal, reduced }) {
  const tabs = [...document.querySelectorAll('.pkg-tab')];
  const typed = document.getElementById('typed');
  const panel = document.getElementById('terminal-body');
  if (!typed || !tabs.length) return;
  const animate = config.features?.typing !== false && !reduced;
  let timer = null;

  const type = (cmd, anim) => {
    clearTimeout(timer); typed.textContent = '';
    if (!anim || !animate) { typed.textContent = cmd; return; }
    let i = 0;
    (function step() { typed.textContent = cmd.slice(0, ++i); if (i < cmd.length) timer = setTimeout(step, 26); })();
  };
  const select = (tab, anim) => {
    tabs.forEach((t) => { const on = t === tab; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; });
    panel?.setAttribute('aria-labelledby', tab.id);
    type(tab.dataset.cmd, anim);
  };
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => select(tab, true), { signal });
    tab.addEventListener('keydown', (e) => {
      const next = { ArrowRight: tabs[(i + 1) % tabs.length], ArrowLeft: tabs[(i - 1 + tabs.length) % tabs.length], Home: tabs[0], End: tabs.at(-1) }[e.key];
      if (next) { e.preventDefault(); next.focus(); select(next, true); }
    }, { signal });
  });
  select(tabs.find((t) => t.getAttribute('aria-selected') === 'true') || tabs[0], true);
  signal.addEventListener('abort', () => clearTimeout(timer));

  const wrap = document.getElementById('copyWrap');
  const btn = document.getElementById('copyInstall');
  const status = document.getElementById('copyStatus');
  btn?.addEventListener('click', () => {
    const text = document.querySelector('.pkg-tab[aria-selected="true"]')?.dataset.cmd || typed.textContent;
    if (!text) return;
    copyText(text).then(() => {
      wrap.classList.add('copied'); if (status) status.textContent = 'Install command copied to clipboard';
      setTimeout(() => wrap.classList.remove('copied'), 1800);
    }).catch(() => { if (status) status.textContent = 'Copy failed — select the command manually'; });
  }, { signal });
}
