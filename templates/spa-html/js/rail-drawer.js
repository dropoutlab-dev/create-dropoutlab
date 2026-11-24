/* Mobile docs rail: open/close drawer. */
export function initRailDrawer({ signal }) {
  const toggle = document.getElementById('menuToggle');
  const rail = document.getElementById('rail');
  const backdrop = document.getElementById('railBackdrop');
  if (!toggle || !rail || !backdrop) return;
  const mobile = () => matchMedia('(max-width: 960px)').matches;

  function set(open) {
    if (!mobile()) return;
    rail.classList.toggle('open', open);
    backdrop.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close documentation navigation' : 'Open documentation navigation');
    document.body.style.overflow = open ? 'hidden' : '';
  }
  toggle.addEventListener('click', () => set(!rail.classList.contains('open')), { signal });
  backdrop.addEventListener('click', () => set(false), { signal });
  rail.addEventListener('click', (e) => { if (e.target.closest('a') && mobile()) set(false); }, { signal });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && rail.classList.contains('open')) set(false); }, { signal });
  window.addEventListener('resize', () => {
    if (!mobile() && rail.classList.contains('open')) {
      rail.classList.remove('open'); backdrop.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false'); document.body.style.overflow = '';
    }
  }, { signal });
  signal.addEventListener('abort', () => { document.body.style.overflow = ''; });
}
