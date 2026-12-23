// The table: physics, mushrooms and the rules of their life. No drawing here. Units are roughly millimetres and seconds.
const Table = (() => {
  const W = 540, H = 960, R = 11, DT = 1 / 300, G = 900, TAU = Math.PI * 2;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  // ---- the wooden parts, which never change
  const walls = [];
  const line = (...p) => { for (let i = 0; i + 3 < p.length; i += 2) walls.push([p[i], p[i + 1], p[i + 2], p[i + 3]]); };
  const arch = []; for (let i = 0; i <= 28; i++) { const a = Math.PI + Math.PI * i / 28; arch.push(270 + 250 * Math.cos(a), 262 + 240 * Math.sin(a)); }
  line(20, 990, ...arch, 520, 990);          // outer wall and the arch on top
  line(480, 990, 480, 262);                  // shooter lane
  line(50, 735, 50, 768, 158, 836);          // left guide down to the flipper
  line(450, 735, 450, 768, 342, 836);        // right guide
  const GATE = [480, 262, 506, 183];         // closes behind the ball
  const FLIP = { len: 70, r: 8, rest: .5, up: -.52, speed: 19, y: 842, x: [160, 340] };

  // ---- a mushroom's genes. Each runs from 0 to 1.
  const GENES = ['size', 'kick', 'sway', 'lean', 'fling', 'hue', 'spots', 'dots'];
  const radius = g => 14 + 25 * g.size, power = g => 300 + 600 * g.kick, reach = g => g.sway < .3 ? 0 : (g.sway - .3) * 70;
  const upkeep = g => LIFE.base + LIFE.csize * g.size + LIFE.ckick * g.kick + LIFE.csway * reach(g) / 49;  // food a second just to stay alive
  const LIFE = { base: .64, csize: .3, ckick: .14, csway: .24, bite: 12, chew: .35, start: 26, full: 60, breed: 52, old: 200, most: 24, few: 5 };

  // where nothing can take root: too near the flippers, the lanes, the gate, the wood
  function soil(x, y, r) {
    if (x < 20 + r + 6 || x > 480 - r - 6 || y > 880) return false;
    const dx = (x - 270) / (250 - r - 26), dy = (y - 262) / (240 - r - 26); if (y < 262 && dx * dx + dy * dy > 1) return false;
    if (x > 380 && y < 240) return false;
    for (const px of FLIP.x) if (Math.hypot(x - px, y - FLIP.y) < FLIP.len + r + 2 * R + 2) return false;
    for (const w of walls) if (near(w, x, y) < r + 4 && w[1] > 600) return false;
    if (y > 715 && (x < 70 + r || x > 430 - r)) return false;
    return true;
  }
  function near([ax, ay, bx, by], x, y) { const ex = bx - ax, ey = by - ay, t = clamp(((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey), 0, 1); return Math.hypot(x - ax - ex * t, y - ay - ey * t); }

  class World {
    constructor(seed = 1, opt = {}) {
      this.s = seed >>> 0 || 1; this.L = { ...LIFE, ...opt }; this.t = 0; this.balls = 0; this.hits = 0; this.ids = 0; this.shrooms = []; this.ball = null; this.events = []; this.lost = [];
      this.flip = [0, 1].map(() => ({ a: FLIP.rest, v: 0, on: false })); this.born = 0; this.died = 0;
    }
    rnd() { let t = this.s += 0x6D2B79F5; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }
    bell() { return (this.rnd() + this.rnd() + this.rnd() - 1.5) / 1.5 * 1.7; }
    free(x, y, r, gap = 2 * R + 5) { return soil(x, y, r) && this.shrooms.every(m => Math.hypot(m.x - x, m.y - y) > r + radius(m.g) + gap); }
    place(g, x, y, extra) { const m = { id: ++this.ids, g, x, y, px: x, py: y, vx: 0, vy: 0, food: this.L.start, age: 0, ate: -9, hits: 0, gen: 1, kids: 0, mum: 0, ph: this.rnd() * TAU, ...extra }; this.shrooms.push(m); this.born++; return m; }
    wild() { for (let i = 0; i < 80; i++) { const g = {}; for (const k of GENES) g[k] = this.rnd(); g.sway *= .5; const x = 30 + this.rnd() * 440, y = 60 + this.rnd() * 760; if (this.free(x, y, radius(g))) return this.place(g, x, y, { family: this.ids + 1 }); } return null; }
    seed(n) { const at = this.rnd(); for (let i = 0; i < n; i++) { const m = this.wild(); if (m) m.g.hue = (at + i / n) % 1; } return this; }
    child(m) {
      const g = {}; for (const k of GENES) { let v = m.g[k] + this.bell() * (k === 'hue' ? .012 : .1); if (k === 'hue') v = (v + 1) % 1; else v = v < 0 ? -v : v > 1 ? 2 - v : v; g[k] = v; }
      const r = radius(g);
      for (let i = 0; i < 12; i++) { const a = this.rnd() * TAU, d = radius(m.g) + r + 28 + (20 + 260 * m.g.fling) * this.rnd(), x = m.x + Math.cos(a) * d, y = m.y + Math.sin(a) * d; if (this.free(x, y, r)) { const c = this.place(g, x, y, { gen: m.gen + 1, mum: m.id, family: m.family }); m.kids++; this.events.push(['born', c, m]); return c; } }
      this.events.push(['noroom', m]); return null;
    }
    launch(p = .5) { this.ball = { x: 500, y: 900, vx: 0, vy: -(1130 + 330 * p), in: false, t: 0, hits: 0, calm: 0, idle: 0, cx: 0, cy: 0 }; this.balls++; this.events.push(['launch', p]); }

    step() {
      this.t += DT; const b = this.ball;
      for (const i of [0, 1]) { const f = this.flip[i], to = f.on ? FLIP.up : FLIP.rest, d = clamp(to - f.a, -FLIP.speed * DT, FLIP.speed * DT * .6); f.a += d; f.v = d / DT; }
      // Life runs only while a ball is on the table
      const live = b && b.in && !this.frozen;
      for (let i = this.shrooms.length - 1; i >= 0; i--) {
        const m = this.shrooms[i], s = reach(m.g), a = m.g.lean * Math.PI; m.ph += DT * 2.2; const o = s * Math.sin(m.ph), nx = m.x + Math.cos(a) * o, ny = m.y + Math.sin(a) * o; m.vx = (nx - m.px) / DT; m.vy = (ny - m.py) / DT; m.px = nx; m.py = ny;
        if (!live) continue;
        m.age += DT; m.food -= upkeep(m.g) * (1 + Math.max(0, m.age / this.L.old - .5)) * DT;
        if (m.food <= 0) { this.shrooms.splice(i, 1); this.died++; this.events.push(['died', m]); }
        else if (m.food >= this.L.breed && m.age > 6 && this.shrooms.length < this.L.most) { m.food -= this.L.start; this.child(m); }
      }
      if (live && this.shrooms.length < this.L.few && this.rnd() < DT * .7) { const m = this.wild(); if (m) this.events.push(['wild', m]); }
      if (!b) return;
      b.t += DT; b.vy += G * DT; const sp = Math.hypot(b.vx, b.vy); if (sp > 1500) { b.vx *= 1500 / sp; b.vy *= 1500 / sp; }
      b.x += b.vx * DT; b.y += b.vy * DT;
      if (!b.in && b.x < 468.9) b.in = true;
      if (!b.in && b.y > 902 && b.vy > 0) { b.y = 900; b.vy = -(1130 + 330 * this.rnd()); }
      for (const w of walls) this.hitWall(b, w); if (b.in) this.hitWall(b, GATE);
      for (const m of this.shrooms) this.hitShroom(b, m);
      this.hitFlip(b, 0); this.hitFlip(b, 1);
      // a ball that goes nowhere gets a shake, and so does one the mushrooms keep to themselves
      if (b.in) { if (Math.hypot(b.x - b.cx, b.y - b.cy) > 55) { b.cx = b.x; b.cy = b.y; b.calm = 0; } else if ((b.calm += DT) > 3.5 && !this.cradled(b)) { b.vx += (this.rnd() - .5) * 700; b.vy -= 250 + 350 * this.rnd(); b.calm = 2.5; this.events.push(['shake']); }
        if ((b.idle += DT) > 25) { b.idle = 22; b.vx += (this.rnd() - .5) * 900; b.vy += 200 + 500 * this.rnd(); this.events.push(['shake']); } }
      if (b.y > H + 25) { this.lost.push({ t: b.t, hits: b.hits, x: b.x }); this.events.push(['lost', b]); this.ball = null; }
    }
    cradled(b) { return b.y > 770 && (this.flip[0].on || this.flip[1].on); }
    hitWall(b, w) {
      const ex = w[2] - w[0], ey = w[3] - w[1], t = clamp(((b.x - w[0]) * ex + (b.y - w[1]) * ey) / (ex * ex + ey * ey), 0, 1), dx = b.x - w[0] - ex * t, dy = b.y - w[1] - ey * t, d2 = dx * dx + dy * dy;
      if (d2 >= R * R || !d2) return; const d = Math.sqrt(d2), nx = dx / d, ny = dy / d; b.x += nx * (R - d); b.y += ny * (R - d); const v = b.vx * nx + b.vy * ny; if (v < 0) { const e = v < -60 ? 1.42 : 1; b.vx -= e * v * nx; b.vy -= e * v * ny; if (v < -250) this.events.push(['wall', -v]); }
    }
    hitShroom(b, m) {
      const r = radius(m.g) + R, dx = b.x - m.px, dy = b.y - m.py, d2 = dx * dx + dy * dy; if (d2 >= r * r || !d2) return; const d = Math.sqrt(d2), nx = dx / d, ny = dy / d; b.x = m.px + nx * r; b.y = m.py + ny * r;
      const v = (b.vx - m.vx) * nx + (b.vy - m.vy) * ny; if (v >= 0) return; const out = Math.max(power(m.g), -v * .6), j = out - v; b.vx += j * nx; b.vy += j * ny;
      const bite = this.t - m.ate > this.L.chew; if (bite && b.in) { m.ate = this.t; m.hits++; m.food = Math.min(this.L.full, m.food + this.L.bite); b.hits++; this.hits++; } this.events.push(['hit', m, bite, nx, ny]);
    }
    hitFlip(b, i) {
      const f = this.flip[i], s = i ? -1 : 1, px = FLIP.x[i], ux = Math.cos(f.a) * s, uy = Math.sin(f.a), t = clamp((b.x - px) * ux + (b.y - FLIP.y) * uy, 0, FLIP.len), qx = px + ux * t, qy = FLIP.y + uy * t, dx = b.x - qx, dy = b.y - qy, r = R + FLIP.r, d2 = dx * dx + dy * dy;
      if (d2 >= r * r || !d2) return; const d = Math.sqrt(d2), nx = dx / d, ny = dy / d; b.x = qx + nx * r; b.y = qy + ny * r; b.idle = 0;
      const w = f.v * s, sx = -w * (qy - FLIP.y), sy = w * (qx - px), v = (b.vx - sx) * nx + (b.vy - sy) * ny; if (v < 0) { const e = v < -80 ? 1.35 : 1; b.vx -= e * v * nx; b.vy -= e * v * ny; if (Math.abs(f.v) > 3) this.events.push(['flip', i]); }
    }
  }

  // ---- a simple player, so the table can be watched and skipped ahead. skill runs from 0 to 1
  class Player {
    constructor(w, skill = .6) { this.w = w; this.skill = skill; this.hold = [0, 0]; this.seen = [0, 0]; this.wait = 0; }
    step() {
      const w = this.w, b = w.ball; if (!b) { this.wait += DT; w.flip[0].on = w.flip[1].on = false; if (this.wait > .5) { this.wait = 0; w.launch(w.rnd()); } return; }
      for (const i of [0, 1]) {
        const s = i ? -1 : 1, along = (b.x - FLIP.x[i]) * s, on = along > 14 && along < 88 && b.y > 800 && b.y < 885 && b.vy > -60;
        if (this.hold[i] > 0) { this.hold[i] -= DT; if (this.hold[i] <= 0) this.seen[i] = -.18; }
        else if (this.seen[i] < 0) this.seen[i] += DT;
        else if (on) { if (!this.seen[i]) this.seen[i] = 1e-6 + (.01 + .09 * w.rnd()) * (1.4 - this.skill) + (w.rnd() > this.skill + .3 ? .12 : 0); this.seen[i] -= DT; if (this.seen[i] <= 0) { this.hold[i] = .16; this.seen[i] = 0; } }
        else this.seen[i] = 0;
        w.flip[i].on = this.hold[i] > 0;
      }
    }
  }
  return { W, H, R, DT, G, FLIP, GATE, GENES, LIFE, walls, arch, World, Player, radius, power, reach, upkeep, soil, near };
})();
if (typeof module !== 'undefined') module.exports = Table;
