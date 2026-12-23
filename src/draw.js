// Everything you see on the table. Light comes from the top left.
const Draw = (() => {
  const { W, H, R, FLIP, GATE, walls, arch, radius, reach } = Table, TAU = Math.PI * 2;
  const hsl = (h, s, l, a = 1) => `hsl(${h * 360} ${s}% ${l}% / ${a})`;
  // Hues that skip the greens of the ground
  const paint = h => { const d = h * 285 + 185; return (d % 360) / 360; };
  const shade = (g, l, s = 78) => hsl(paint(g.hue), s, l);
  function dice(seed) { let t = seed; return () => { t = Math.imul(t ^ t >>> 15, 2246822519) + 0x9E3779B9 | 0; return ((t ^ t >>> 13) >>> 0) / 4294967296; }; }
  function sheet(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  const circle = (x, a, b, r) => { x.beginPath(); x.arc(a, b, r, 0, TAU); };

  function leaf(x, a, b, len, turn, fill, vein) {
    x.save(); x.translate(a, b); x.rotate(turn); x.fillStyle = fill; x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(len * .25, -len * .34, len * .7, -len * .3, len, 0); x.bezierCurveTo(len * .7, len * .3, len * .25, len * .34, 0, 0); x.fill();
    x.strokeStyle = vein; x.lineWidth = Math.max(1, len * .03); x.beginPath(); x.moveTo(-len * .12, 0); x.lineTo(len * .92, 0); for (let i = 1; i < 5; i++) { const u = len * i * .18; x.moveTo(u, 0); x.lineTo(u + len * .13, -len * .13); x.moveTo(u, 0); x.lineTo(u + len * .13, len * .13); } x.stroke(); x.restore();
  }
  function fern(x, a, b, len, turn, bend, col) {
    x.fillStyle = col; x.strokeStyle = col; x.lineWidth = 2; let px = a, py = b, t = turn; const n = 15;
    for (let i = 0; i < n; i++) { const s = len / n, k = (1 - i / n); const nx = px + Math.cos(t) * s, ny = py + Math.sin(t) * s; x.beginPath(); x.moveTo(px, py); x.lineTo(nx, ny); x.stroke(); for (const q of [-1, 1]) { const l = len * .27 * k * Math.min(1, .5 + i * .2), u = t + q * 1.05; x.beginPath(); x.moveTo(nx, ny); x.quadraticCurveTo(nx + Math.cos(u - q * .5) * l * .6, ny + Math.sin(u - q * .5) * l * .6, nx + Math.cos(u) * l, ny + Math.sin(u) * l); x.quadraticCurveTo(nx + Math.cos(u + q * .5) * l * .45, ny + Math.sin(u + q * .5) * l * .45, nx, ny); x.fill(); } px = nx; py = ny; t += bend / n; }
  }
  function log(x, pts, w) {
    const go = () => { x.beginPath(); x.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) x.lineTo(pts[i], pts[i + 1]); };
    x.lineCap = x.lineJoin = 'round'; x.save(); x.translate(4, 6); x.strokeStyle = 'rgb(4 24 20 / .45)'; x.lineWidth = w; go(); x.stroke(); x.restore();
    for (const [c, k, o] of [['#4a2417', 1, 0], ['#8a4b2a', .74, 0], ['#bd7642', .3, -w * .14]]) { x.save(); x.translate(o, o); x.strokeStyle = c; x.lineWidth = w * k; go(); x.stroke(); x.restore(); }
  }
  let floor = null;
  function ground(scale) {
    const c = floor = sheet(W * scale, H * scale), x = c.getContext('2d'), r = dice(77); x.scale(scale, scale);
    x.save(); x.beginPath(); x.moveTo(20, H); for (let i = 0; i < arch.length; i += 2) x.lineTo(arch[i], arch[i + 1]); x.lineTo(520, H); x.closePath(); x.fillStyle = '#4a2417'; x.lineWidth = 34; x.lineJoin = 'round'; x.strokeStyle = '#4a2417'; x.stroke(); x.lineWidth = 27; x.strokeStyle = '#8a4b2a'; x.stroke(); x.clip();
    const sky = x.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#1f5a48'); sky.addColorStop(1, '#123c36'); x.fillStyle = sky; x.fillRect(0, 0, W, H);
    for (let i = 0; i < 46; i++) { x.fillStyle = i % 2 ? 'rgb(46 120 84 / .22)' : 'rgb(8 44 42 / .22)'; const a = r() * W, b = r() * H, s = 26 + r() * 70; x.beginPath(); x.ellipse(a, b, s, s * (.5 + r() * .4), r() * 3, 0, TAU); x.fill(); }
    for (let i = 0; i < 26; i++) leaf(x, 30 + r() * 440, 40 + r() * 800, 26 + r() * 34, r() * TAU, ['#19493d', '#21604a', '#2a5a3a', '#3a5a34'][i % 4], 'rgb(8 40 36 / .5)');
    fern(x, 24, 650, 250, -1.15, 1.1, '#2c7650'); fern(x, 22, 700, 190, -.55, .9, '#235f47'); fern(x, 478, 600, 230, -2.0, -1.1, '#2c7650'); fern(x, 478, 690, 200, -2.6, -.9, '#235f47'); fern(x, 150, 18, 210, 1.9, -.8, '#235f47'); fern(x, 330, 14, 200, 1.3, .9, '#27694a');
    for (let i = 0; i < 260; i++) { x.fillStyle = i % 3 ? 'rgb(120 190 120 / .2)' : 'rgb(246 226 170 / .22)'; circle(x, r() * W, r() * H, .8 + r() * 1.5); x.fill(); }
    x.fillStyle = 'rgb(4 26 24 / .38)'; x.fillRect(480, 262, 40, H); x.fillStyle = 'rgb(4 26 24 / .55)'; x.beginPath(); x.moveTo(20, 775); x.lineTo(50, 775); x.lineTo(158, 850); x.lineTo(250, 905); x.lineTo(342, 850); x.lineTo(450, 775); x.lineTo(480, 775); x.lineTo(480, H); x.lineTo(20, H); x.fill();
    x.lineWidth = 16; x.strokeStyle = 'rgb(4 24 20 / .4)'; x.beginPath(); x.moveTo(20, H); for (let i = 0; i < arch.length; i += 2) x.lineTo(arch[i], arch[i + 1]); x.stroke(); x.restore();
    log(x, [480, H + 10, 480, 266], 12); log(x, [50, 738, 50, 768, 154, 834], 13); log(x, [450, 738, 450, 768, 346, 834], 13);
    return c;
  }

  // the cap's edge: a springy mushroom has a frilly one
  function edge(x, r, g) { const n = 9 + Math.round(g.size * 5), a = r * .075 * Math.max(0, g.kick - .25) * 1.6; x.beginPath(); for (let i = 0; i <= 72; i++) { const t = i / 72 * TAU, q = r - a + a * Math.cos(t * n); x[i ? 'lineTo' : 'moveTo'](Math.cos(t) * q, Math.sin(t) * q); } x.closePath(); }
  function shroom(x, m, s) {      // s: {now, look:[x,y] | null, hit 0..1, grow 0..1, hunger 0..1, picked}
    const g = m.g, r = radius(g), k = s.grow, dry = s.hunger, L = 56 - 12 * dry, S = 82 - 58 * dry, hue = paint(g.hue), sq = s.hit;
    x.save(); x.translate(m.px, m.py);
    if (reach(g) > 3) { const a = g.lean * Math.PI, o = reach(g); x.save(); x.translate(m.x - m.px, m.y - m.py); x.strokeStyle = 'rgb(4 24 20 / .35)'; x.lineWidth = 7; x.lineCap = 'round'; x.beginPath(); x.moveTo(-Math.cos(a) * o, -Math.sin(a) * o); x.lineTo(Math.cos(a) * o, Math.sin(a) * o); x.stroke(); x.restore(); }
    x.fillStyle = 'rgb(3 22 19 / .42)'; x.beginPath(); x.ellipse(r * .24, r * .5, r * k, r * .98 * k, 0, 0, TAU); x.fill();
    x.scale(k * (1 + .16 * sq), k * (1 + .16 * sq));
    x.fillStyle = hsl(.1, 60 - 30 * dry, 66); x.beginPath(); x.moveTo(-r * .42, r * .5); x.quadraticCurveTo(-r * .3, r * 1.05, -r * .46, r * 1.3); x.quadraticCurveTo(0, r * 1.62, r * .46, r * 1.3); x.quadraticCurveTo(r * .3, r * 1.05, r * .42, r * .5); x.fill(); x.fillStyle = hsl(.115, 90 - 50 * dry, 88); x.beginPath(); x.moveTo(-r * .42, r * .5); x.quadraticCurveTo(-r * .3, r * 1.05, -r * .46, r * 1.3); x.quadraticCurveTo(-r * .2, r * 1.48, r * .12, r * 1.44); x.quadraticCurveTo(r * .02, r * 1.1, r * .1, r * .5); x.fill();
    if (s.picked) { x.strokeStyle = '#fff3dc'; x.lineWidth = 3; circle(x, 0, 0, r + 6); x.stroke(); }
    edge(x, r, g); x.fillStyle = hsl(hue, S * .9, L * .52); x.fill();
    x.save(); x.clip(); x.fillStyle = hsl(hue, S, L); circle(x, -r * .07, -r * .1, r * .92); x.fill(); x.fillStyle = hsl(hue, S, L + 11); x.beginPath(); x.ellipse(-r * .22, -r * .34, r * .62, r * .46, -.5, 0, TAU); x.fill();
    const n = Math.round(g.spots * 9), d = dice(Math.round(g.spots * 1e4) + 7); x.fillStyle = hsl(.115, 100 - 60 * dry, 91 - 10 * dry);
    for (let i = 0; i < n; i++) { const a = i / n * TAU + d() * .7 + 3.6, q = r * (.66 + d() * .2); if (Math.sin(a) > .1 && Math.abs(Math.cos(a)) < .75 && r < 26) continue; x.beginPath(); x.ellipse(Math.cos(a) * q, Math.sin(a) * q, r * (.07 + .13 * g.dots), r * (.06 + .1 * g.dots), a + 1.57, 0, TAU); x.fill(); }
    x.restore();
    // face
    const e = r * .23, ey = r * .02, blink = (s.now * .9 + m.id * 1.7) % 4 < .12 ? .12 : 1, lid = sq > .1 ? 1 : 1 - .55 * dry; let lx = 0, ly = .3; if (s.look) { const dx = s.look[0] - m.px, dy = s.look[1] - m.py, q = Math.hypot(dx, dy) || 1; lx = dx / q; ly = dy / q; }
    for (const q of [-1, 1]) { x.save(); x.translate(q * r * .3, ey); x.beginPath(); x.ellipse(0, 0, e, e * 1.12 * Math.max(.1, blink * lid), 0, 0, TAU); x.fillStyle = '#fffaf0'; x.fill(); x.clip(); x.fillStyle = '#26130f'; circle(x, lx * e * .42, ly * e * .42, e * .58); x.fill(); x.fillStyle = '#fffaf0'; circle(x, lx * e * .42 - e * .18, ly * e * .42 - e * .2, e * .17); x.fill(); x.restore(); }
    const my = r * .46; x.fillStyle = '#4b1016'; x.strokeStyle = '#2c0f10'; x.lineWidth = Math.max(1.4, r * .07); x.lineCap = 'round';
    if (sq > .05) { x.beginPath(); x.ellipse(0, my, r * .2, r * (.08 + .2 * sq), 0, 0, TAU); x.fill(); x.fillStyle = '#ff7d7d'; x.beginPath(); x.ellipse(0, my + r * .1 * sq, r * .12, r * .09 * sq, 0, 0, TAU); x.fill(); }
    else { x.beginPath(); if (dry > .55) x.arc(0, my + r * .14, r * .14, Math.PI * 1.15, Math.PI * 1.85); else x.arc(0, my - r * .1, r * .16, .35, Math.PI - .35); x.stroke(); }
    x.restore();
  }
  function slug(x, i, f, now) {
    const s = i ? -1 : 1, L = FLIP.len; x.save(); x.translate(FLIP.x[i], FLIP.y); x.scale(s, 1);
    x.save(); x.translate(5, 8); x.rotate(f.a); body(9.5); x.fillStyle = 'rgb(3 22 19 / .45)'; x.fill(); x.restore(); x.rotate(f.a);
    function body(k) { x.beginPath(); x.moveTo(-14, 5); x.quadraticCurveTo(-20, 0, -10, -k + 1); x.quadraticCurveTo(L * .45, -k - 5, L, -k + 1.5); x.quadraticCurveTo(L + 9, -3, L + 7, 4); x.quadraticCurveTo(L + 3, 9, L - 8, 8); x.lineTo(-6, 9); x.closePath(); }
    x.strokeStyle = '#ffc62e'; x.lineWidth = 3; x.lineCap = 'round'; const w = Math.sin(now * 3 + i) * 2; for (const [a, b] of [[7, -17], [15, -13]]) { x.beginPath(); x.moveTo(L - 1, -5); x.quadraticCurveTo(L + a * .4, -12, L + a + w * .5, b); x.stroke(); }
    body(9); x.fillStyle = '#ffc62e'; x.fill(); x.save(); x.clip(); x.fillStyle = '#e08e12'; x.fillRect(-20, 3, L + 40, 9); x.fillStyle = '#ffe27a'; x.beginPath(); x.ellipse(L * .42, -9, L * .4, 3, .02, 0, TAU); x.fill(); x.fillStyle = '#8a5210'; for (const [a, b, q] of [[8, -4, 3], [20, -1, 2], [30, -6, 2.4], [42, -2, 2.8]]) { circle(x, a, b, q); x.fill(); } x.restore();
    x.fillStyle = '#26130f'; for (const [a, b] of [[7, -17], [15, -13]]) { circle(x, L + a + w * .5, b, 3.1); x.fill(); } x.strokeStyle = '#8a5210'; x.lineWidth = 1.8; x.beginPath(); x.arc(L + 1, 0, 4, .4, 2); x.stroke(); x.restore();
  }
  function ball(x, b, trail) {
    x.fillStyle = '#fff3dc'; trail.forEach(([a, c], i) => { x.globalAlpha = .28 * (i + 1) / trail.length; circle(x, a, c, R * (.3 + .6 * (i + 1) / trail.length)); x.fill(); }); x.globalAlpha = 1;
    x.fillStyle = 'rgb(3 22 19 / .5)'; circle(x, b.x + 5, b.y + 7, R); x.fill(); const g = x.createLinearGradient(b.x - R, b.y - R, b.x + R, b.y + R); g.addColorStop(0, '#ffffff'); g.addColorStop(.45, '#cdd5da'); g.addColorStop(1, '#59666f'); x.fillStyle = g; circle(x, b.x, b.y, R); x.fill(); x.fillStyle = '#fff'; circle(x, b.x - 3.6, b.y - 4, 2.7); x.fill();
  }
  function gate(x, open) { x.strokeStyle = '#ffc62e'; x.lineWidth = 4; x.lineCap = 'round'; x.beginPath(); x.moveTo(GATE[0], GATE[1]); if (open) x.lineTo(GATE[0] + 6, GATE[1] - 60); else x.lineTo(GATE[2], GATE[3]); x.stroke(); }
  return { ground, shroom, slug, ball, gate, sheet, paint, hsl, circle, get floor() { return floor; } };
})();
