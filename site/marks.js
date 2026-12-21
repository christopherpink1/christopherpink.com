// Each highlight lights up once, as it is reached.
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const all = [...document.querySelectorAll('.marks article')]; all.forEach(a => a.classList.add('wait'));
  const io = new IntersectionObserver(es => es.filter(e => e.isIntersecting).forEach((e, i) => { io.unobserve(e.target); setTimeout(() => e.target.classList.remove('wait'), i * 220); }), { threshold: .45 });
  all.forEach(a => io.observe(a));
})();
