// Underline the section being read, and show the name once the cover is behind you.
(() => {
  const links = [...document.querySelectorAll('.links a[href^="#"]')], parts = links.map(a => document.querySelector(a.getAttribute('href')));
  const bar = document.querySelector('.bar'), next = document.querySelector('.marks');
  const mark = () => {
    bar.classList.toggle('top', next.getBoundingClientRect().top > innerHeight * .35);
    const y = scrollY + innerHeight * .35, end = innerHeight + scrollY >= document.documentElement.scrollHeight - 4; let k = -1;
    parts.forEach((p, i) => { if (p.getBoundingClientRect().top + scrollY <= y) k = i; }); if (end) k = links.length - 1;
    links.forEach((a, i) => { a.classList.toggle('here', i === k); i === k ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); });
  };
  addEventListener('scroll', mark, { passive: true }); mark();
})();
