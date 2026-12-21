// A dark network in disorder. Order spreads outward from Chris, then holds. Plays once.
(() => {
  const cover = document.querySelector('.cover'), cv = cover.querySelector('canvas'), g = cv.getContext('2d'), fig = cover.querySelector('.person');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, FH = .86, HEAD = .4446, STEP = .054, K = .2;
  const T0 = 1700, SPREAD = 2900, SETTLE = 1150, DONE = T0 + SPREAD + SETTLE + 300;
  let W, H, hx, small, nodes, links, rooms, routes, still = null, start = null, on = true, gs, attacks = [], mouse = null, tries = 0, rest = 0;
  const rng = s => () => (s = Math.imul(s ^ s >>> 15, 2246822519) + 0x9e3779b9 | 0, ((s ^ s >>> 13) >>> 0) / 4294967296);
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v, ease = v => { v = clamp(v); return v < .5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2; };
  const project = (X, Y) => { const s = 1 / (1 + K * X); return [hx + X * s * H, H * .47 + Y * s * H, s]; };   // a wall seen at a slight angle
  const glow = c => { const o = document.createElement('canvas'); o.width = o.height = 64; const x = o.getContext('2d'), r = x.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, `rgba(${c},.75)`); r.addColorStop(.22, `rgba(${c},.26)`); r.addColorStop(1, `rgba(${c},0)`); x.fillStyle = r; x.fillRect(0, 0, 64, 64); return o; };
  const RED = '255,72,48', COOL = '142,205,222', redGlow = glow(RED), coolGlow = glow(COOL);
  const dim = (x, y) => {                                 // keep his face and the words clear
    const f = Math.hypot((x - hx) / (.2 * H), (y - .36 * H) / (.27 * H)); let a = .25 + .75 * clamp((f - .6) / 1.1);
    if (!small) a *= 1 - .72 * clamp((x - W * .56) / (W * .08)) * clamp((y - H * .42) / (H * .12));
    return a;
  };
  function build() {
    const d = Math.min(devicePixelRatio || 1, 2), b = cv.getBoundingClientRect(); W = b.width; H = b.height; if (W < 50 || H < 50) return false; small = W < 861; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0);
    hx = W * (small ? .47 : .36); fig.style.height = FH * H + 'px'; fig.style.width = FH * H * 1500 / 1372 + 'px'; fig.style.left = hx - .475 * FH * H * 1500 / 1372 + 'px'; fig.style.top = (1 - FH) * H + 'px';
    const r = rng(20261), st = small ? .068 : STEP, inv = sx => { const u = (sx - hx) / H; return u / (1 - K * u); };
    gs = st; attacks = []; const c0 = Math.floor(inv(-30) / st), c1 = Math.ceil(inv(W + 30) / st), R = Math.ceil(.72 / st), at = {}; nodes = []; links = []; rooms = []; still = null;
    for (let c = c0; c <= c1; c++) for (let q = -R; q <= R; q++) if (r() < .66) {
      const [x, y, s] = project(c * st, q * st); if (y < -40 || y > H + 40) continue;
      const an = r() * 6.283, m = (.05 + r() * r() * .3) * H;
      at[c + ',' + q] = nodes.length;
      nodes.push({ c, q, x, y, s, dx: Math.cos(an) * m, dy: Math.sin(an) * m * .8, f: r() * 6.283, v: 1 + r() * 2.2, big: r() < .11, a: dim(x, y), hit: 1e9, near: [], ex: 0, ey: 0, heat: 0, wake: 0, when: T0 + SPREAD * Math.pow(Math.hypot(x - hx, y - H * .5) / Math.hypot(Math.max(hx, W - hx), H * .5), .8) });
    }
    const join = (i, j) => { links.push([i, j]); nodes[i].near.push(j); nodes[j].near.push(i); };
    nodes.forEach((n, i) => { for (const [a, b, p] of [[1, 0, .74], [0, 1, .62], [1, 1, .1], [1, -1, .1]]) for (let k = 1; k <= 3; k++) { const j = at[(n.c + a * k) + ',' + (n.q + b * k)]; if (j !== undefined) { if (r() < p) join(i, j); break; } } });
    // trouble starts in a few places and moves along the connections
    const seeds = small ? 7 : 15, queue = []; for (let k = 0; k < seeds; k++) { const i = Math.floor(r() * nodes.length); nodes[i].hit = -r() * 500; queue.push(i); }
    while (queue.length) { const i = queue.shift(); if (nodes[i].hit > 1500) continue; nodes[i].near.forEach(j => { if (nodes[j].hit === 1e9 && r() < .8) { nodes[j].hit = nodes[i].hit + 160 + r() * 330; queue.push(j); } }); }
    for (let t = 0; t < 400 && rooms.length < (small ? 7 : 15); t++) {   // boundaries that close as order arrives
      const w = 2 + Math.floor(r() * 4), h = 2 + Math.floor(r() * 3), c = c0 + Math.floor(r() * (c1 - c0 - w)), q = -R + Math.floor(r() * (2 * R - h));
      if (rooms.some(o => c <= o.c + o.w && c + w >= o.c && q <= o.q + o.h && q + h >= o.q)) continue;
      const P = [[0, 0], [w, 0], [w, h], [0, h]].map(([a, b]) => project((c + a - .5) * st, (q + b - .5) * st)), mx = (P[0][0] + P[2][0]) / 2, my = (P[0][1] + P[2][1]) / 2;
      rooms.push({ c, q, w, h, P, a: Math.min(...P.map(p => dim(p[0], p[1])), dim(mx, my)), when: T0 + SPREAD * Math.pow(Math.hypot(mx - hx, my - H * .5) / Math.hypot(Math.max(hx, W - hx), H * .5), .8) });
    }
    routes = []; for (let t = 0; t < 300 && routes.length < (small ? 9 : 22); t++) {    // steady traffic for the calm state
      let i = Math.floor(r() * nodes.length), path = [i]; for (let k = 0; k < 9; k++) { const o = nodes[i].near.filter(j => !path.includes(j)); if (!o.length) break; i = o[Math.floor(r() * o.length)]; path.push(i); }
      if (path.length > 5) routes.push({ path, off: r(), dur: 6500 + r() * 5000 });
    }
    return true;
  }
  const spot = (img, x, y, r, a) => { g.globalAlpha = a; g.drawImage(img, x - r, y - r, r * 2, r * 2); };
  function network(t, c = g) {
    const s = t / 1000, bucket = {};
    for (const n of nodes) {
      const o = ease((t - n.when) / SETTLE), k = 1 - o; n.o = o;
      n.px = n.x + k * (n.dx + Math.sin(s * n.v + n.f) * .014 * H); n.py = n.y + k * (n.dy + Math.cos(s * n.v * 1.2 + n.f) * .014 * H);
      n.r = t > n.hit ? clamp((t - n.hit) / 220) * (1 - clamp((t - n.when) / 480)) : 0;
      n.px += n.ex; n.py += n.ey; n.r = Math.max(n.r, n.heat);
      n.l = k * (.3 + .7 * Math.pow(.5 + .5 * Math.sin(s * n.v * 3.4 + n.f * 5), 2)) + o * (.92 + n.wake * .8 + n.heat * .5);       // flicker gives way to a steady light
    }
    c.lineWidth = small ? .8 : 1;
    for (const [i, j] of links) {
      const a = nodes[i], b = nodes[j], red = Math.min(1, (a.r + b.r) / 1.4), o = (a.o + b.o) / 2, al = Math.min(a.a, b.a) * ((1 - o) * (.22 + red * .62) * (.45 + .55 * Math.min(a.l, b.l)) + o * (.36 + red * .4 + Math.min(a.wake, b.wake) * .55));
      const key = (red > .45 ? 'r' : 'c') + Math.round(al * 20); (bucket[key] ||= []).push(a, b);
    }
    for (const key in bucket) { c.strokeStyle = `rgba(${key[0] === 'r' ? RED : COOL},${key.slice(1) / 20})`; c.beginPath(); const v = bucket[key]; for (let i = 0; i < v.length; i += 2) { c.moveTo(v[i].px, v[i].py); c.lineTo(v[i + 1].px, v[i + 1].py); } c.stroke(); }
    for (const m of rooms) {
      const p = ease((t - m.when - 350) / 1200); if (!p) continue; const Q = [...m.P, m.P[0]]; c.strokeStyle = `rgba(205,232,240,${.62 * m.a})`; c.lineWidth = small ? 1 : 1.4; c.beginPath(); c.moveTo(Q[0][0], Q[0][1]);
      let left = p * 4; for (let i = 0; i < 4 && left > 0; i++, left--) { const f = Math.min(1, left); c.lineTo(Q[i][0] + (Q[i + 1][0] - Q[i][0]) * f, Q[i][1] + (Q[i + 1][1] - Q[i][1]) * f); } c.stroke();
    }
    c.globalCompositeOperation = 'lighter';
    for (const n of nodes) {
      const R = (n.big ? 2.5 : 1.45) * n.s * (small ? .8 : H / 900 * .4 + .6), al = n.a * n.l; c.globalAlpha = Math.min(1, al * (n.r > .4 ? 1 : .8)); c.drawImage(n.r > .4 ? redGlow : coolGlow, n.px - R * 7, n.py - R * 7, R * 14, R * 14);
      c.globalAlpha = Math.min(1, al * 1.15); c.fillStyle = n.r > .4 ? '#ffb7a6' : '#e9f6fa'; c.beginPath(); c.arc(n.px, n.py, R, 0, 6.3); c.fill();
    }
    c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  }
  function light(t) {                                    // the room's light on him: uneasy red, then steady
    const u = ease((t - T0 + 500) / 2100), f = .72 + .28 * Math.sin(t / 140) * Math.sin(t / 390);
    fig.style.setProperty('--dark', (1 - u) * .4); fig.style.setProperty('--red', (1 - u) * .6 * f); fig.style.setProperty('--cool', u * .7);
  }
  // The visitor can disturb the network. It always recovers.
  const HOLD = 1500, END = 4300;
  function launch(x, y, t, reach) {
    const L = hx - .19 * H, Rr = hx + (small ? .3 : .36) * H;             // never waste an attack behind him
    if (x > L && x < Rr && y > .1 * H) x = x < hx + .06 * H ? L - .07 * H : Rr + .07 * H;
    x = Math.max(30, Math.min(W - 30, x)); y = Math.max(40, Math.min(H * .86, y));
    let i0 = 0, best = 1e9; nodes.forEach((n, i) => { const d = Math.hypot(n.x - x, n.y - y); if (d < best) { best = d; i0 = i; } });
    const from = nodes[i0], max = reach * H, hit = [];
    nodes.forEach(n => { const d = Math.hypot(n.x - from.x, n.y - from.y); if (d < max && (d < max * .6 || Math.random() < .7)) hit.push([n, d / max * 950 + Math.random() * 170, Math.random() * 420]); });
    const cs = hit.map(h => h[0].c), qs = hit.map(h => h[0].q), a = Math.min(...cs) - .5, b = Math.max(...cs) + .5, c = Math.min(...qs) - .5, d = Math.max(...qs) + .5;
    attacks.push({ t, hit, P: [[a, c], [b, c], [b, d], [a, d], [a, c]].map(([u, v]) => project(u * gs, v * gs)) }); if (attacks.length > 6) attacks.shift();
  }
  function disturb(t) {                                    // returns true while anything is still moving
    const s = t / 1000; attacks = attacks.filter(k => t - k.t < END); let busy = attacks.length > 0; for (const n of nodes) n.want = 0;
    for (const k of attacks) for (const [n, a, z] of k.hit) { const u = t - k.t; n.want = Math.max(n.want, clamp((u - a) / 160) * (1 - clamp((u - HOLD - z) / 650))); }
    const R = .17 * H;
    for (const n of nodes) {
      n.heat += (n.want - n.heat) * .35; let tx = n.heat * (n.dx * .3 + Math.sin(s * n.v * 5 + n.f) * .012 * H), ty = n.heat * (n.dy * .3 + Math.cos(s * n.v * 6 + n.f) * .012 * H), w = 0;
      if (mouse) { const dx = n.x - mouse.x, dy = n.y - mouse.y, d = Math.hypot(dx, dy); if (d < R) { w = (1 - d / R) ** 1.5; const p = w * .03 * H / (d + 1); tx += dx * p; ty += dy * p; } }
      n.wake += (w - n.wake) * .16; n.ex += (tx - n.ex) * .17; n.ey += (ty - n.ey) * .17;
      if (n.heat > .01 || n.wake > .01 || Math.abs(n.ex) + Math.abs(n.ey) > .15) busy = true;
    }
    return busy;
  }
  function walls(t) {
    for (const k of attacks) {
      const u = t - k.t, p = ease((u - 850) / 750); if (!p) continue; g.globalAlpha = 1 - clamp((u - 3300) / 900); g.strokeStyle = '#eaf8fc'; g.lineWidth = small ? 1.8 : 2.6; g.shadowColor = `rgba(${COOL},.9)`; g.shadowBlur = 14; g.beginPath();
      // two strokes leave one corner and meet at the opposite one
      for (const Q of [[k.P[0], k.P[1], k.P[2]], [k.P[0], k.P[3], k.P[2]]]) { g.moveTo(Q[0][0], Q[0][1]); let left = p * 2; for (let i = 0; i < 2 && left > 0; i++, left--) { const f = Math.min(1, left); g.lineTo(Q[i][0] + (Q[i + 1][0] - Q[i][0]) * f, Q[i][1] + (Q[i + 1][1] - Q[i][1]) * f); } }
      g.stroke(); g.shadowBlur = 0; g.globalAlpha = 1;
    }
  }
  function draw(t) {
    g.clearRect(0, 0, W, H);
    if (t < DONE) { network(t); light(t); return; }
    if (!still) { light(1e6); network(1e6); still = document.createElement('canvas'); still.width = cv.width; still.height = cv.height; still.getContext('2d').drawImage(cv, 0, 0); g.clearRect(0, 0, W, H); }
    if (!calm && disturb(t)) { network(1e6 + t); walls(t); } else g.drawImage(still, 0, 0, W, H);
    if (calm) return;
    const on2 = clamp((t - DONE) / 1500); g.globalCompositeOperation = 'lighter';
    for (const q of routes) {
      const p = ((t - DONE) / q.dur + q.off) % 1, z = p * (q.path.length - 1), i = Math.floor(z), a = nodes[q.path[i]], b = nodes[q.path[i + 1]], x = a.x + (b.x - a.x) * (z - i), y = a.y + (b.y - a.y) * (z - i), al = dim(x, y) * on2 * clamp(p / .08) * clamp((1 - p) / .08);
      spot(coolGlow, x, y, small ? 9 : 13, al); g.globalAlpha = al; g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, small ? 1.4 : 2, 0, 6.3); g.fill();
    }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }
  let ready = build();
  if (calm) { if (ready) draw(1e6); new ResizeObserver(() => { if (build()) draw(1e6); }).observe(cv); return; }
  cover.classList.add('playing');
  let last = 0, cur = 0;
  const btn = cover.querySelector('.break'); let timers = [];
  function attack(x, y) {
    if (!ready) return;
    tries++; const t = Math.max(cur, DONE + 30), many = x === undefined ? Math.min(tries, 4) : 1, spots = small ? [[.86, .3], [.1, .55], [.88, .72], [.12, .2]] : [[.76, .27], [.12, .4], [.93, .5], [.17, .78]];
    for (let i = 0; i < many; i++) { const p = spots[(tries - 1 + i) % 4]; launch(x === undefined ? p[0] * W : x, y === undefined ? p[1] * H : y, t + i * 130, small ? .2 : .19); }
    timers.forEach(clearTimeout); const lag = t - cur; btn.textContent = 'Attack spreading';
    timers = [setTimeout(() => { btn.textContent = 'Contained'; }, lag + HOLD + many * 130 + 250), setTimeout(() => { btn.textContent = many > 1 || tries > 1 ? 'Hit it harder' : 'Try again'; }, lag + 3500 + many * 130)];
  }
  btn.addEventListener('click', e => { e.stopPropagation(); attack(); });
  cover.addEventListener('click', e => { if (e.target.closest('a, button, .intro')) return; const b = cv.getBoundingClientRect(), y = e.clientY - b.top; if (y < H) attack(e.clientX - b.left, y); });
  cover.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const b = cv.getBoundingClientRect(); mouse = { x: e.clientX - b.left, y: e.clientY - b.top }; });
  cover.addEventListener('pointerleave', () => mouse = null);
  const ring = cover.querySelector('.ring'), dot = cover.querySelector('.dot'); let mx = 0, my = 0, rx = 0, ry = 0, trailing = false;
  const put = (e, x, y) => e.style.transform = `translate(${x}px,${y}px)`;
  const trail = () => { rx += (mx - rx) * .24; ry += (my - ry) * .24; put(ring, rx, ry); if (Math.abs(mx - rx) + Math.abs(my - ry) > .3) requestAnimationFrame(trail); else trailing = false; };
  cover.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return; const b = cover.getBoundingClientRect(); mx = e.clientX - b.left; my = e.clientY - b.top; put(dot, mx, my);
    if (!cover.classList.contains('mouse')) { rx = mx; ry = my; put(ring, rx, ry); cover.classList.add('mouse'); }
    cover.classList.toggle('over', !!e.target.closest('a, button')); if (!trailing) { trailing = true; requestAnimationFrame(trail); }
  });
  cover.addEventListener('pointerleave', () => cover.classList.remove('mouse', 'over', 'press'));
  cover.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') { cover.classList.add('press'); setTimeout(() => cover.classList.remove('press'), 260); } });
  const loop = now => { if (!on) return; if (!ready) { requestAnimationFrame(loop); return; } if (start === null) { start = now; setTimeout(() => cover.classList.add('settled'), T0 + 900); } cur = now - start; if (cur - last > 22 || cur < last) { last = cur; draw(cur); } requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
  new ResizeObserver(() => { const b = cv.getBoundingClientRect(); if (ready && Math.abs(b.width - W) < 1 && Math.abs(b.height - H) < 1) return; const was = ready; ready = build(); if (ready && was) draw(cur); }).observe(cv);
  new IntersectionObserver(e => { const v = e[0].isIntersecting; if (v && !on) { on = true; if (start !== null) start = performance.now() - cur; requestAnimationFrame(loop); } on = v; }).observe(cover);
  cover.dataset.ready = 1;
})();
