/* Highlight the rail link for the section in view. */
export function initScrollSpy({ signal }) {
  const links = [...document.querySelectorAll('.rail-list a')];
  if (!links.length || !('IntersectionObserver' in window)) return;
  const byId = {};
  links.forEach((a) => { const id = a.getAttribute('href').slice(1); if (id) byId[id] = a; });
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      const active = byId[en.target.id];
      if (!en.isIntersecting || !active) return;
      links.forEach((a) => a.classList.toggle('active', a === active));
    });
  }, { rootMargin: '-72px 0px -60% 0px', threshold: 0 });
  Object.keys(byId).forEach((id) => { const el = document.getElementById(id); if (el) io.observe(el); });
  signal.addEventListener('abort', () => io.disconnect());
}
