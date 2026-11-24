/* Generic [data-accordion]. "single" = usage list (one open, arrow-key nav). "cards" = independent toggles. */
export function initAccordion({ signal }) {
  document.querySelectorAll('[data-accordion="single"]').forEach((box) => {
    const items = [...box.querySelectorAll('.usage-item')];
    items.forEach((item, i) => {
      const trigger = item.querySelector('.usage-trigger');
      const panel = item.querySelector('.usage-panel');
      trigger.addEventListener('click', () => {
        const wasOpen = trigger.getAttribute('aria-expanded') === 'true';
        items.forEach((o) => {
          o.querySelector('.usage-trigger').setAttribute('aria-expanded', 'false');
          o.querySelector('.usage-panel').classList.remove('open');
        });
        if (!wasOpen) { trigger.setAttribute('aria-expanded', 'true'); panel.classList.add('open'); }
      }, { signal });
      trigger.addEventListener('keydown', (e) => {
        const next = { ArrowDown: items[(i + 1) % items.length], ArrowUp: items[(i - 1 + items.length) % items.length], Home: items[0], End: items.at(-1) }[e.key];
        if (next) { e.preventDefault(); next.querySelector('.usage-trigger').focus(); }
      }, { signal });
    });
  });

  document.querySelectorAll('[data-accordion="cards"] .apple-card').forEach((card) => {
    const trigger = card.querySelector('.apple-card-trigger');
    trigger.addEventListener('click', () => {
      trigger.setAttribute('aria-expanded', String(card.classList.toggle('is-open')));
    }, { signal });
  });
}
