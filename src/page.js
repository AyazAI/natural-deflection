// The page: input, time, the family river, saving and links.
const $ = id => document.getElementById(id), cv = $('t'), cx = cv.getContext('2d'), river = $('river'), rx = river.getContext('2d'), { W, H, DT, GENES, FLIP } = Table;
const NAMES = 'Gary Brenda Keith Zainab Nigel Doris Bilal Linda Kevin Sana Derek Pam Omar Ruth Steve Noor Carl Mei Hugo Ingrid Kofi Yuki Bruno Farah Trevor Rosa Hamza Olga Pedro Priya Colin Wendy Tariq Barb Lars Amina Clive Edna Imran Sheila'.split(' ');
let w, bot, fam, history, mode = 'watch', skip = 0, now = 0, best = 0, news = '', newsAt = 0, told = false, picked = null, fx = [], trail = [], anim = new Map(), scale = 1;
const pretty = n => { const u = n % 100; return n + (u > 10 && u < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th'); };
const title = m => fam[m.family].name + (m.gen > 1 ? ' the ' + pretty(m.gen) : '');
const an = n => (/^[AEIO]/.test(n) ? 'an ' : 'a ') + n;
const poss = n => n + (n.endsWith('s') ? '’' : '’s');
function say(t, hold = 0) { if (now < newsAt) return; news = t; newsAt = now + hold; $('news').textContent = t; }

function family(m) { if (fam[m.family]) return; const used = new Set(Object.values(fam).map(f => f.name)), free = NAMES.filter(n => !used.has(n)); fam[m.family] = { name: free.length ? free[Math.floor(w.rnd() * free.length)] : 'Stray ' + m.family, hue: m.g.hue }; }
function count() { const c = {}; for (const m of w.shrooms) c[m.family] = (c[m.family] || 0) + 1; return c; }
function begin(world) { w = world; bot = new Table.Player(w, .62); trail = []; fx = []; anim = new Map(); picked = null; skip = 0; newsAt = 0; for (const m of w.shrooms) family(m); w.events.length = 0; }
function fresh(seed = Math.random() * 2 ** 32 >>> 0) { fam = {}; history = []; told = false; best = 0; begin(new Table.World(seed).seed(12)); history.push(count()); say(`${w.shrooms.length} strangers moved in.`, 3); save(); }

// ---- saving: the whole table fits in a short text
const AB = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', put = (v, n) => { v = Math.max(0, Math.min(64 ** n - 1, Math.round(v))); let s = ''; while (n--) { s = AB[v & 63] + s; v = Math.floor(v / 64); } return s; };
function pack() {
  const used = [...new Set(w.shrooms.map(m => m.family))]; let s = '1' + put(w.balls, 3) + put(used.length, 1); for (const f of used) { const i = NAMES.indexOf(fam[f].name); s += put(i < 0 ? 63 : i, 1) + put(fam[f].hue * 4095, 2); }
  for (const m of w.shrooms) s += put(used.indexOf(m.family), 1) + put(m.x, 2) + put(m.y, 2) + put(m.gen, 2) + put(m.food, 1) + GENES.map(k => put(m.g[k] * (k === 'hue' ? 4095 : 63), k === 'hue' ? 2 : 1)).join(''); return s;
}
function unpack(s) {
  if (s[0] !== '1' || /[^\w-]/.test(s) || s.length > 900) return null; let p = 1; const get = n => { let v = 0; while (n--) { const i = AB.indexOf(s[p++] || '!'); if (i < 0) throw 0; v = v * 64 + i; } return v; };
  try {
    const world = new Table.World(Math.random() * 2 ** 32 >>> 0), f = {}; world.balls = get(3); const n = get(1); for (let i = 0; i < n; i++) { const k = get(1); f[i + 1] = { name: NAMES[k] || 'Stray ' + (i + 1), hue: get(2) / 4095 }; }
    while (p < s.length) { const fa = get(1) + 1, x = get(2), y = get(2), gen = get(2), food = get(1), g = {}; for (const k of GENES) g[k] = get(k === 'hue' ? 2 : 1) / (k === 'hue' ? 4095 : 63); if (!f[fa] || !Table.soil(x, y, Table.radius(g) - 2)) return null; world.place(g, x, y, { family: fa, gen: Math.max(1, gen), food: Math.max(5, food) }); }
    if (!world.shrooms.length || world.shrooms.length > 30) return null; world.ids = Math.max(world.ids, n + 1); return [world, f];
  } catch { return null; }
}
let ignoreHash = false;
function save() { try { localStorage.setItem('nd-table', JSON.stringify({ t: pack(), h: history.slice(-400).map(c => Object.fromEntries(Object.entries(c).map(([f, n]) => [fam[f].name + '|' + fam[f].hue.toFixed(3), n]))), best, told })); } catch { } }
function load() {
  const h = location.hash.slice(1); if (h) { const r = unpack(h); if (r) { fam = r[1]; history = []; told = Object.keys(count0(r[0])).length < 2; begin(r[0]); history.push(count()); say('Somebody sent you their table.', 4); return true; } }
  try { const d = JSON.parse(localStorage.getItem('nd-table')), r = d && unpack(d.t); if (!r) return false; fam = r[1]; begin(r[0]); best = +d.best || 0; told = !!d.told; let id = -1; const by = {}; for (const f in fam) by[fam[f].name] = f; history = d.h.map(c => { const o = {}; for (const k in c) { const [name, hue] = k.split('|'); if (!by[name]) { by[name] = id; fam[id--] = { name, hue: +hue }; } o[by[name]] = +c[k]; } return o; }); if (!history.length) history.push(count()); say('Welcome back. They missed you.', 4); return true; } catch { return false; }
}
function count0(world) { const c = {}; for (const m of world.shrooms) c[m.family] = 1; return c; }

// ---- what just happened
function react() {
  const loud = !skip;
  for (const [k, a, b, nx, ny] of w.events) {
    if (k === 'hit') { anim.set(a.id, { ...anim.get(a.id), hit: now }); if (loud) { Sound.play('hit', a.g.size); fx.push({ k: 'puff', x: a.px + nx * Table.radius(a.g), y: a.py + ny * Table.radius(a.g), t: now, hue: a.g.hue }); } }
    else if (k === 'born') { anim.set(a.id, { born: now + (loud ? .45 : 0) }); if (loud) { fx.push({ k: 'spore', x: b.x, y: b.y, to: a, t: now, hue: a.g.hue }); Sound.play('born'); say(`${title(b)} had ${a.gen > 9 ? 'yet another' : 'a'} baby.`, .8); } }
    else if (k === 'died') { if (loud) { fx.push({ k: 'gone', m: { ...a }, t: now }); Sound.play('died'); } anim.delete(a.id); if (picked === a) picked = null; const left = count(); if (!left[a.family]) { const n = Object.keys(left).length; say(`${poss(fam[a.family].name)} family died out. ${n} ${n === 1 ? 'is' : 'are'} left.`, loud ? 2.6 : 0); } else if (loud) say(`${title(a)} starved.`, .8); }
    else if (k === 'wild') { family(a); anim.set(a.id, { born: now }); told = false; say(`${fam[a.family].name} blew in on the wind.`, 1.5); }
    else if (k === 'lost') { history.push(count()); if (mode === 'play') { if (a.hits > best) best = a.hits; } if (loud) Sound.play('lost'); trail = []; if (loud && history.length % 3 === 0) save(); if (skip) { skip--; if (!skip) { save(); $('skip').textContent = 'Skip 25 balls'; } } }
    else if (k === 'launch' && loud) Sound.play('launch'); else if (k === 'wall' && loud && a > 420) Sound.play('wall');
  }
  w.events.length = 0; const f = Object.keys(count()); if (f.length === 1 && !told) { told = true; newsAt = 0; say(`Everyone here is ${an(fam[f[0]].name)} now. It took ${w.balls} balls.`, 7); if (loud) Sound.play('win'); }
}

// ---- time
let press = [false, false], idle = 0;
function advance(dt) {
  now += dt; if (skip) { const stop = performance.now() + 11; for (let i = 0; i < 2600 && skip; i++) { bot.step(); w.step(); if (w.events.length) react(); if (i % 200 === 0 && performance.now() > stop) break; } trail = []; return; }
  for (let i = Math.round(dt / DT); i > 0; i--) {
    if (mode === 'watch') bot.step(); else { for (const q of [0, 1]) { if (press[q] !== w.flip[q].on && press[q] && w.ball) Sound.play('flap'); w.flip[q].on = press[q]; } if (!w.ball) { idle += DT; if (idle > .7) { idle = 0; w.launch(w.rnd()); } } }
    w.step(); if (w.events.length) react();
  }
  if (w.ball) { trail.push([w.ball.x, w.ball.y]); if (trail.length > 9) trail.shift(); }
}

// ---- drawing
function fit() {
  const dpr = window.FILM ? FILM.dpr : Math.min(2, devicePixelRatio || 1), b = cv.getBoundingClientRect(), h = Math.max(200, Math.round(b.height * dpr)); if (cv.height !== h || !Draw.floor) { cv.height = h; cv.width = Math.round(h * W / H); scale = h / H; Draw.ground(scale); }
  const r = river.getBoundingClientRect(); river.width = Math.round(r.width * dpr); river.height = Math.round(r.height * dpr); spots(); draw();
}
function spots() { const c = $('spots'), d = .5; c.width = innerWidth * d; c.height = innerHeight * d; const x = c.getContext('2d'); x.scale(d, d); const u = Math.max(innerWidth, innerHeight) / 1400; for (const [a, b, r, s] of [[.02, .12, 95, .8], [.13, .5, 40, 1], [.03, .86, 120, .75], [.2, .97, 46, .8], [.98, .05, 110, .8], [.97, .52, 52, 1.1], [.93, .98, 130, .7], [.62, 1.0, 44, .6], [.6, -.01, 60, .6]]) { x.fillStyle = '#9b2018'; blob(x, a * innerWidth + 7 * u, b * innerHeight + 9 * u, r * u, s, a * 9); x.fillStyle = '#c9402f'; blob(x, a * innerWidth, b * innerHeight, r * u, s, a * 9); } }
function blob(x, a, b, r, s, k) { x.beginPath(); for (let i = 0; i <= 40; i++) { const t = i / 40 * Math.PI * 2, q = r * (1 + .1 * Math.sin(t * 3 + k) + .06 * Math.sin(t * 5 + k * 2)); x.lineTo(a + Math.cos(t) * q, b + Math.sin(t) * q * s); } x.fill(); }
const ease = t => t <= 0 ? 0 : t >= 1 ? 1 : 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2;
function draw() {
  const x = cx; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, cv.width, cv.height); x.drawImage(Draw.floor, 0, 0); x.scale(scale, scale); const b = w.ball, look = b ? [b.x, b.y] : null;
  Draw.gate(x, b && !b.in);
  fx = fx.filter(f => now - f.t < 1); for (const f of fx) if (f.k === 'gone') { const t = (now - f.t) / .8; if (t < 1) { x.globalAlpha = 1 - t; Draw.shroom(x, f.m, { now: 1, look: null, hit: 0, grow: 1 - .45 * t, hunger: 1 }); x.globalAlpha = 1; } }
  for (const m of [...w.shrooms].sort((a, c) => a.py - c.py)) { const a = anim.get(m.id) || {}, food = m.food / Table.LIFE.start; Draw.shroom(x, m, { now, look, hit: a.hit === undefined ? 0 : Math.max(0, 1 - (now - a.hit) / .22), grow: a.born === undefined ? 1 : Math.max(.01, ease((now - a.born) / .4)), hunger: Math.max(0, Math.min(1, 1.15 - food * 1.5)), picked: m === picked }); }
  Draw.slug(x, 0, w.flip[0], now); Draw.slug(x, 1, w.flip[1], now); if (b && !skip) Draw.ball(x, b, trail);
  for (const f of fx) { const t = now - f.t; if (f.k === 'puff' && t < .35) { x.fillStyle = Draw.hsl(Draw.paint(f.hue), 80, 78, 1 - t / .35); for (let i = 0; i < 6; i++) { const a = i * 1.05 + f.t * 9; Draw.circle(x, f.x + Math.cos(a) * t * 95, f.y + Math.sin(a) * t * 95, 3.2 * (1 - t / .4)); x.fill(); } } if (f.k === 'spore' && t < .45) { const u = t / .45, h = Math.sin(u * Math.PI) * 46; x.fillStyle = Draw.hsl(Draw.paint(f.hue), 80, 74); Draw.circle(x, f.x + (f.to.x - f.x) * u, f.y + (f.to.y - f.y) * u - h, 6.5); x.fill(); } }
  if (picked) tag(x, picked); drawRiver(); const n = [w.balls, b ? b.hits : 0, best]; ['n1', 'n2', 'n3'].forEach((k, i) => { if ($(k).textContent != n[i]) $(k).textContent = n[i]; });
}
function tag(x, m) {
  const a = title(m), b = `${m.hits} ${m.hits === 1 ? 'meal' : 'meals'}, ${m.kids} ${m.kids === 1 ? 'baby' : 'babies'}`; x.font = '400 21px Caprasimo'; const p = x.measureText(a).width; x.font = '700 16px Nunito'; const ww = Math.max(p, x.measureText(b).width) + 28, r = Table.radius(m.g), tx = Math.max(28, Math.min(W - 70 - ww, m.px - ww / 2)), up = m.py - r - 74 > 20, ty = up ? m.py - r - 72 : m.py + r + 12;
  x.fillStyle = '#fff3dc'; x.beginPath(); x.roundRect(tx, ty, ww, 58, 14); x.fill(); x.fillStyle = '#7d1712'; x.textAlign = 'left'; x.font = '400 21px Caprasimo'; x.fillText(a, tx + 14, ty + 26); x.font = '700 16px Nunito'; x.fillText(b, tx + 14, ty + 46);
}
function drawRiver(x = rx, wide = river.width, high = river.height, names = 15 * wide / Math.max(1, river.clientWidth || wide)) {
  x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = '#7d1712'; x.fillRect(0, 0, wide, high); const cols = [...history, count()].slice(-300), order = Object.keys(fam).map(Number).sort((a, b) => a - b), n = cols.length, span = Math.max(12, n - 1), px = i => i / span * wide;
  const edge = cols.map(c => { const all = order.reduce((s, f) => s + (c[f] || 0), 0) || 1; let y = 0; const o = {}; for (const f of order) { const h = (c[f] || 0) / all * high; o[f] = [y, y + h]; y += h; } return o; });
  for (const f of order) { if (!cols.some(c => c[f])) continue; x.fillStyle = Draw.hsl(Draw.paint(fam[f].hue), 78, 60); x.beginPath(); for (let i = 0; i < n; i++) x.lineTo(px(i), edge[i][f][0]); for (let i = n; i--;) x.lineTo(px(i), edge[i][f][1]); x.fill(); }
  x.fillStyle = '#26130f'; x.textAlign = 'right'; x.font = `400 ${names}px Caprasimo`; const end = Math.min(wide, px(n - 1)); if (end > wide * .3) for (const f of order) { const [a, b] = edge[n - 1][f]; if (b - a > names * 1.35) x.fillText(fam[f].name, end - names * .6, (a + b) / 2 + names * .35); }
  else if (n < 4 && wide > high) { x.fillStyle = '#fff3dc'; x.textAlign = 'left'; x.font = `700 ${names}px Nunito`; x.fillText('Who will take over?', end + names, high / 2 + names * .3); }
}

// ---- hands
function setMode(m) { mode = m; press = [false, false]; idle = 0; $('play').textContent = m === 'watch' ? 'Play' : 'Let it play itself'; if (m === 'play') picked = null; }
const keys = { ArrowLeft: 0, KeyA: 0, ShiftLeft: 0, ArrowRight: 1, KeyD: 1, ShiftRight: 1 };
addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey || e.altKey || !(e.code in keys)) return; e.preventDefault(); Sound.wake(); if (skip) return; if (mode === 'watch') setMode('play'); press[keys[e.code]] = true; });
addEventListener('keyup', e => { if (e.code in keys) press[keys[e.code]] = false; }); addEventListener('blur', () => { press = [false, false]; });
const at = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; }, under = ([a, b], slack) => w.shrooms.find(m => Math.hypot(m.px - a, m.py - b) < Table.radius(m.g) + slack) || null, fingers = new Map();
cv.addEventListener('pointerdown', e => { Sound.wake(); if (skip) return; const p = at(e); if (mode === 'watch') { const m = under(p, 12); if (m) { picked = m; return; } if (picked) { picked = null; return; } setMode('play'); } const s = p[0] < 250 ? 0 : 1; fingers.set(e.pointerId, s); press[s] = true; });
const lift = e => { if (!fingers.has(e.pointerId)) return; const s = fingers.get(e.pointerId); fingers.delete(e.pointerId); if (![...fingers.values()].includes(s)) press[s] = false; }; addEventListener('pointerup', lift); addEventListener('pointercancel', lift);
cv.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && !skip) picked = under(at(e), 4); }); cv.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') picked = null; }); cv.addEventListener('contextmenu', e => e.preventDefault());
$('play').onclick = e => { Sound.wake(); if (skip) return; setMode(mode === 'watch' ? 'play' : 'watch'); e.target.blur(); };
$('skip').onclick = () => { Sound.wake(); if (skip) return; setMode('watch'); skip = 25; $('skip').textContent = 'Skipping'; };
$('fresh').onclick = () => { Sound.wake(); if (location.hash) history_clear(); fresh(); $('skip').textContent = 'Skip 25 balls'; };
function history_clear() { try { window.history.replaceState(null, '', location.pathname + location.search); } catch { } }
const muteText = () => { $('mute').textContent = Sound.off ? 'Sound on' : 'Sound off'; }; $('mute').onclick = () => { Sound.toggle(); Sound.wake(); muteText(); }; muteText();
$('link').onclick = async () => { const u = location.href.split('#')[0] + '#' + pack(), b = $('link'); try { await navigator.clipboard.writeText(u); b.textContent = 'Copied'; } catch { prompt('Copy this link', u); } setTimeout(() => { b.textContent = 'Copy link'; }, 1600); };
addEventListener('pagehide', () => save()); addEventListener('resize', fit);

let then = 0, owed = 0;
function frame(t) { const dt = Math.min(.05, (t - then) / 1000 || 0); then = t; owed += dt; const n = Math.floor(owed / DT); owed -= n * DT; advance(n * DT); draw(); requestAnimationFrame(frame); }
if (!load()) fresh(); fit(); document.fonts.ready.then(() => { fit(); if (!window.FILM) requestAnimationFrame(frame); window.ready = true; });
