function legacyCopy(text) {
  return new Promise((resolve, reject) => {
    const ta = document.createElement('textarea');
    ta.value = text; ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;top:-9999px';
    document.body.appendChild(ta); ta.select();
    try { const ok = document.execCommand('copy'); ta.remove(); ok ? resolve() : reject(new Error('copy failed')); }
    catch (e) { ta.remove(); reject(e); }
  });
}
export function copyText(text) {
  if (navigator.clipboard?.writeText) return navigator.clipboard.writeText(text).catch(() => legacyCopy(text));
  return legacyCopy(text);
}

/* Copy buttons: code canvases + hero "copy prompt for your agent" */
export function initClipboard({ config, signal }) {
  document.querySelectorAll('.canvas-copy').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = document.getElementById(btn.dataset.copyTarget);
      if (!target) return;
      copyText(target.textContent).then(() => {
        btn.classList.add('copied');
        setTimeout(() => btn.classList.remove('copied'), 1600);
      }).catch(() => {});
    }, { signal });
  });

  const btn = document.getElementById('agentCopy');
  const agent = config.hero?.agent;
  if (!btn || !agent) return;
  const label = btn.querySelector('[data-agent-label]');
  btn.addEventListener('click', () => {
    copyText(agent.prompt).then(() => {
      const original = agent.label;
      label.textContent = agent.copiedLabel || 'Copied';
      btn.classList.add('copied');
      setTimeout(() => { label.textContent = original; btn.classList.remove('copied'); }, 1800);
    }).catch(() => {});
  }, { signal });
}
