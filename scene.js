// The rooftop scene. Everything is drawn here, with no image files.
(() => {
  const cv = document.getElementById('scene'), x = cv.getContext('2d'), hero = cv.parentElement, root = document.documentElement;
  let W, H, L, visible = true, px = 0, pxTarget = 0, trail = [], petals = [], stars = [], thrown = [], last = 0, T = 0;
  const R = (a, b) => a + Math.random() * (b - a);
  const P = d => new Path2D(d);

  // The ninja is 100 units tall, with feet at y = 0, facing left.
  const body = P('M-11-76Q0-82 11-76Q13-64 8-50L9-50C19-44 29-34 28-22L27-13L29-4L37-1L37 0L20 0L20-13C17-25 8-33 1-39C-6-33-15-25-18-14L-18 0L-35 0L-35-1L-26-4L-25-14L-27-24C-28-35-18-45-8-50Q-13-64-11-76Z');
  const head = P('M-11.5-90C-11-98 4-99.500 5.500-90C6-84 4-78-2-77C-8-77-12-83-11.5-90Z');
  const blade = P('M28-50Q50-38 70-16Q47-34 26-47Z');

  function petal(p = {}) {
    return Object.assign(p, { x: R(-.2, 1) * W, y: R(-.3, 1) * H, s: R(5, 11), v: R(22, 60), a: R(0, 6.3), w: R(-2, 2), f: R(0, 6), half: 0, vx: 0, vy: 0, life: 1 });
  }
  function size() {
    const d = Math.min(devicePixelRatio || 1, 2);
    W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; x.setTransform(d, 0, 0, d, 0, 0);
    const m = W < 861;
    L = m ? { cx: W * .64, my: H * .7, r: Math.min(W * .36, H * .2), ridge: H * .86, n: H * .23, hw: W * .24, sp: W * .6 }
          : { cx: W * .73, my: H * .45, r: Math.min(H * .37, W * .23), ridge: H * .82, n: H * .42, hw: W * .15, sp: W * .34 };
    petals = Array.from({ length: m ? 34 : 70 }, () => petal());
    stars = Array.from({ length: 70 }, () => [R(0, W), R(0, H * .6), R(.5, 1.6)]);
    draw(0);
  }
  function pagoda(cx, base, s, tiers, col) {
    x.fillStyle = col;
    let y = base, w = 120 * s;
    for (let i = 0; i < tiers; i++) {
      x.fillRect(cx - w * .27, y - 40 * s, w * .54, 41 * s);
      y -= 34 * s;
      x.beginPath(); x.moveTo(cx - w * .56, y - 7 * s);
      x.quadraticCurveTo(cx - w * .34, y - 5 * s, cx - w * .22, y - 24 * s); x.lineTo(cx + w * .22, y - 24 * s);
      x.quadraticCurveTo(cx + w * .34, y - 5 * s, cx + w * .56, y - 7 * s);
      x.quadraticCurveTo(cx + w * .4, y + 4 * s, cx + w * .3, y + 4 * s); x.lineTo(cx - w * .3, y + 4 * s);
      x.quadraticCurveTo(cx - w * .4, y + 4 * s, cx - w * .56, y - 7 * s); x.fill();
      y -= 14 * s; w *= .87;
    }
    x.fillRect(cx - 1.5 * s, y - 52 * s, 3 * s, 54 * s);
  }
  function mist(y, w, h, speed, off, col) {
    const span = W + w * 2, bx = ((off * W + T * speed) % span) - w;
    x.fillStyle = col;
    [[0, 0, 1], [.22, 1, .8], [-.14, 2, .62]].forEach(([dx, r, k]) => { x.beginPath(); x.roundRect(bx + dx * w, y + r * h * .98, w * k, h, h / 2); x.fill(); });
  }
  function roof() {
    const { cx, ridge: y, hw, sp } = L, b = H + 4;
    x.fillStyle = '#080c1c'; x.beginPath(); x.moveTo(cx - hw - 22, y - 18);
    x.quadraticCurveTo(cx - hw, y, cx - hw + 34, y); x.lineTo(cx + hw - 34, y); x.quadraticCurveTo(cx + hw, y, cx + hw + 22, y - 18);
    x.quadraticCurveTo(cx + hw * 1.2, b - 24, cx + sp, b); x.lineTo(cx - sp, b); x.quadraticCurveTo(cx - hw * 1.2, b - 24, cx - hw - 22, y - 18); x.fill();
    x.strokeStyle = '#22325f'; x.lineWidth = 2;
    for (let k = -.9; k <= .91; k += .1) { x.beginPath(); x.moveTo(cx + hw * k, y + 14); x.quadraticCurveTo(cx + hw * k * 1.1, b - 20, cx + sp * k, b); x.stroke(); }
    x.strokeStyle = '#3d5490'; x.lineWidth = 3; x.beginPath(); x.moveTo(cx - hw + 20, y + 10); x.lineTo(cx + hw - 20, y + 10); x.stroke();
  }
  function ribbon(x0, y0, len, w, ph, col) {
    const n = 22, top = [], bot = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, a = x0 + u * len, b = y0 - u * len * .16 + Math.sin(T * 3.4 - u * 6.5 + ph) * u * len * .13;
      const t = w * (.55 + u * .6) * (1 + .25 * Math.sin(T * 4 - u * 8 + ph));
      top.push([a, b - t / 2]); bot.unshift([a, b + t / 2]);
    }
    x.fillStyle = col; x.beginPath(); top.concat(bot).forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p)); x.fill();
  }
  function ninja() {
    const k = L.n / 100;
    x.save(); x.translate(L.cx, L.ridge + 1); x.scale(k, k);
    ribbon(4, -79, 66, 8, 0, '#2c86b5'); ribbon(4, -80, 54, 7, 1.3, '#5cc4e6');
    x.lineCap = x.lineJoin = 'round'; x.strokeStyle = x.fillStyle = '#050816';
    x.lineWidth = 3.4; x.beginPath(); x.moveTo(17, -93); x.lineTo(-13, -50); x.stroke();
    x.scale(1, 1 + Math.sin(T * 2) * .006); x.fill(body); x.fill(head);
    x.lineWidth = 7.5; x.beginPath(); x.moveTo(8, -73); x.lineTo(20, -63); x.lineTo(26, -51); x.stroke();
    x.beginPath(); x.moveTo(-8, -73); x.lineTo(-21, -64); x.lineTo(-15, -75); x.stroke();
    x.lineWidth = 2.4; x.beginPath(); x.moveTo(-15, -76); x.lineTo(-15.5, -85); x.stroke();
    x.lineWidth = 3; x.beginPath(); x.moveTo(21, -54); x.lineTo(29, -48); x.stroke();
    x.strokeStyle = '#2c86b5'; x.lineWidth = 3.6; x.lineCap = 'butt'; x.beginPath(); x.moveTo(-8.6, -52); x.lineTo(8.6, -52); x.stroke();
    x.lineWidth = 2.6; x.beginPath(); x.moveTo(5, -51); x.lineTo(9 + Math.sin(T * 3), -38); x.moveTo(7, -51); x.lineTo(14 + Math.sin(T * 3 + 1), -41); x.stroke();
    x.strokeStyle = '#2b3d70'; x.lineWidth = 1;
    for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(-25, -13 + i * 3); x.lineTo(-18, -11.5 + i * 3); x.moveTo(20, -11.5 + i * 3); x.lineTo(27, -13 + i * 3); x.stroke(); }
    x.beginPath(); x.moveTo(-8, -73); x.lineTo(2, -58); x.moveTo(8, -73); x.lineTo(-3, -55); x.stroke();
    x.lineWidth = 1.6; x.beginPath(); x.moveTo(-11.6, -93); x.quadraticCurveTo(-3, -95.5, 5.4, -92.5); x.lineTo(17, -95 + Math.sin(T * 4) * 1.5); x.moveTo(5.4, -92.5); x.lineTo(15, -91 + Math.sin(T * 4 + 1) * 1.5); x.stroke();
    x.fillStyle = '#e8f3f6'; x.fill(blade);
    x.fillStyle = '#5cc4e6'; x.beginPath(); x.ellipse(-2, -78.5, 9, 3.8, -.06, 0, 7); x.fill();
    x.fillStyle = '#fff'; x.beginPath(); x.ellipse(-7.5, -89.5, 2.4, .9, .2, 0, 7); x.fill();
    x.restore();
  }
  function drawPetal(p) {
    const s = p.s;
    x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.scale(1, .55 + .4 * Math.sin(T * 2 + p.f)); x.globalAlpha = p.life;
    if (p.half) { x.beginPath(); x.rect(-20, p.half > 0 ? 0 : -20, 40, 20); x.clip(); }
    x.beginPath(); x.moveTo(-s, 0); x.bezierCurveTo(-s * .4, -s, s * .7, -s * .8, s, -s * .15); x.lineTo(s * .72, 0); x.lineTo(s, s * .15); x.bezierCurveTo(s * .7, s * .8, -s * .4, s, -s, 0);
    x.fillStyle = '#fbc3cf'; x.fill(); x.restore();
  }
  function slice(x1, y1, x2, y2) {
    const dx = x2 - x1, dy = y2 - y1, l2 = dx * dx + dy * dy || 1, l = Math.sqrt(l2);
    for (const p of petals.slice()) {
      if (p.half) continue;
      const u = Math.max(0, Math.min(1, ((p.x - x1) * dx + (p.y - y1) * dy) / l2));
      if (Math.hypot(p.x - x1 - u * dx, p.y - y1 - u * dy) > p.s + 14) continue;
      const nx = -dy / l * 130, ny = dx / l * 130;
      petals.push(Object.assign({}, p, { half: 1, vx: nx, vy: ny }), Object.assign({}, p, { half: -1, vx: -nx, vy: -ny }));
      petal(p); p.y = R(-60, -10);
    }
  }
  function shuriken(s) {
    x.save(); x.translate(s.x, s.y); x.rotate(T * 26); x.fillStyle = '#e8f3f6'; x.beginPath();
    for (let i = 0; i < 8; i++) { const r = i % 2 ? 5 : 19, a = i * Math.PI / 4; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    x.fill(); x.fillStyle = '#080c1c'; x.beginPath(); x.arc(0, 0, 2.6, 0, 7); x.fill(); x.restore();
  }
  function draw(dt) {
    px += (pxTarget - px) * .06;
    let g = x.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#080d24'); g.addColorStop(.5, '#15295a'); g.addColorStop(1, '#3c619a');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.fillStyle = '#b9cdf0'; stars.forEach(([a, b, r]) => x.fillRect(a, b, r, r));
    x.save(); x.translate(px * -8, 0);
    g = x.createLinearGradient(0, L.my - L.r, 0, L.my + L.r); g.addColorStop(0, '#f84a30'); g.addColorStop(1, '#b8232c');
    x.fillStyle = g; x.beginPath(); x.arc(L.cx, L.my, L.r, 0, 7); x.fill(); x.restore();
    mist(L.my - L.r * .55, L.r * 1.1, L.r * .075, 9, .5, '#1c3468'); mist(L.my + L.r * .12, L.r * 1.5, L.r * .085, 14, .05, '#274582');
    x.save(); x.translate(px * -18, 0);
    x.fillStyle = '#1a2d5e'; x.beginPath(); x.moveTo(-40, H); x.lineTo(-40, H * .84);
    [[.12, .76], [.24, .85], [.38, .74], [.52, .86], [.7, .78], [.86, .87], [1.04, .77]].forEach(([a, b]) => x.lineTo(a * W, b * H)); x.lineTo(W + 40, H); x.fill();
    const s = Math.min(1, H / 820); pagoda(W * (W < 861 ? .1 : .46), H, s * (W < 861 ? .8 : 1), 5, '#101b40'); pagoda(W * .97, H, s * .85, 3, '#101b40'); x.restore();
    x.save(); x.translate(px * -34, 0);
    g = x.createLinearGradient(0, H * .84, 0, H); g.addColorStop(0, '#080c1c00'); g.addColorStop(1, '#080c1c'); x.fillStyle = g; x.fillRect(-60, H * .84, W + 120, H * .16 + 1);
    roof(); ninja(); x.restore();

    petals = petals.filter(p => p.life > 0);
    for (const p of petals) {
      p.x += (p.v * 1.3 + p.vx) * dt; p.y += (p.v + p.vy) * dt; p.a += p.w * dt * (p.half ? 4 : 1);
      if (p.half) p.life -= dt * 1.1; else if (p.y > H + 20 || p.x > W + 20) { petal(p); p.y = R(-60, -10); p.x = R(-.3, .9) * W; }
      if (p.life > 0) drawPetal(p);
    }
    thrown = thrown.filter(s => s.x > -60 && s.x < W + 60 && s.y > -60 && s.y < H + 60);
    for (const s of thrown) { const a = s.x, b = s.y; s.x += s.vx * dt; s.y += s.vy * dt; slice(a, b, s.x, s.y); shuriken(s); }

    const now = performance.now(); trail = trail.filter(p => now - p[2] < 190);
    if (trail.length > 2) {
      const n = trail.length, side = q => trail.map((p, i) => {
        const a = trail[Math.max(0, i - 1)], b = trail[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = Math.sin(i / (n - 1) * Math.PI) * 9 * q;
        return [p[0] - dy / l * w, p[1] + dx / l * w];
      });
      [['#5cc4e6', 1], ['#fff', .45]].forEach(([c, q]) => { x.fillStyle = c; x.beginPath(); side(q).concat(side(-q).reverse()).forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p)); x.fill(); });
    }
  }
  const at = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  hero.addEventListener('pointermove', e => {
    if (root.dataset.still != null) return;
    const [a, b] = at(e), p = trail[trail.length - 1]; pxTarget = a / W * 2 - 1;
    if (p && Math.hypot(a - p[0], b - p[1]) > 12) slice(p[0], p[1], a, b);
    trail.push([a, b, performance.now()]);
  });
  hero.addEventListener('click', e => {
    if (e.target.closest('a,button') || root.dataset.still != null) return;
    const [a, b] = at(e), x0 = L.cx - L.n * .15, y0 = L.ridge - L.n * .8, l = Math.hypot(a - x0, b - y0) || 1;
    thrown.push({ x: x0, y: y0, vx: (a - x0) / l * 1100, vy: (b - y0) / l * 1100 });
  });
  new IntersectionObserver(e => { visible = e[0].isIntersecting; }).observe(cv);
  new ResizeObserver(size).observe(cv);
  requestAnimationFrame(function loop(t) {
    const dt = Math.min(.05, (t - last) / 1000); last = t;
    if (visible && W && root.dataset.still == null) { T += dt; draw(dt); }
    requestAnimationFrame(loop);
  });
})();
