/* Floating scroll-to-top / bottom pill. */
export function initScrollCta({ signal, reduced }) {
  const cta = document.getElementById('scrollCta');
  if (!cta) return;
  let ticking = false;
  const go = (top) => scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' });
  const update = () => {
    const show = (scrollY || pageYOffset) > 400;
    cta.classList.toggle('visible', show);
    cta.setAttribute('aria-hidden', String(!show));
    ticking = false;
  };
  addEventListener('scroll', () => { if (!ticking) { requestAnimationFrame(update); ticking = true; } }, { passive: true, signal });
  document.getElementById('scrollUp')?.addEventListener('click', () => go(0), { signal });
  document.getElementById('scrollDown')?.addEventListener('click', () => go(document.documentElement.scrollHeight), { signal });
  update();
}
