// How long until one family owns the table, and does the table end up hit more often?   node tools/study.js   (about a minute, 4 processes)
const T = require('../src/table.js'), cp = require('child_process'), avg = a => a.reduce((s, v) => s + v, 0) / a.length, med = a => [...a].sort((x, y) => x - y)[a.length >> 1];
const play = (w, n) => { const p = new T.Player(w, .62), a = w.lost.length; while (w.lost.length < a + n) { p.step(); w.step(); w.events.length = 0; } return w.lost.slice(a); };
// the same mushrooms with their lives stopped, where they stand or planted at random
const still = (list, seed, move) => { const w = new T.World(seed); w.frozen = true; for (const m of list) if (!move) w.place(m.g, m.x, m.y); else for (let i = 0; i < 500; i++) { const x = 30 + w.rnd() * 440, y = 60 + w.rnd() * 760; if (w.free(x, y, T.radius(m.g))) { w.place(m.g, x, y); break; } } return med(play(w, 150).map(l => l.hits)); };
if (process.argv[2]) {
  const out = []; for (let s = +process.argv[2]; s <= 40; s += 4) {
    const w = new T.World(s * 1009).seed(12), start = w.shrooms.map(m => ({ g: m.g, x: m.x, y: m.y })), p = new T.Player(w, .62); let one = 0, long = 0, wild = 0, shakes = 0;
    while (w.lost.length < 200) { p.step(); w.step(); for (const e of w.events) { if (e[0] === 'wild') wild++; if (e[0] === 'shake') shakes++; } w.events.length = 0; if (!one && new Set(w.shrooms.map(m => m.family)).size === 1) one = w.balls; }
    const g = k => avg(w.shrooms.map(m => m.g[k])); out.push({ s, one, wild, shakes: shakes / 200, long: Math.max(...w.lost.map(l => l.t)), n: w.shrooms.length, start: still(start, s), end: still(w.shrooms, s), mixed: still(w.shrooms, s, true), size: g('size'), kick: g('kick'), sway: g('sway'), fling: g('fling'), t: w.t / 200 });
  } console.log(JSON.stringify(out));
} else Promise.all([1, 2, 3, 4].map(i => new Promise(r => cp.execFile('node', [__filename, i], (e, o) => r(JSON.parse(o)))))).then(l => {
  const a = l.flat(), one = a.map(x => x.one).filter(x => x).sort((x, y) => x - y); console.log(`${a.length} tables, 200 balls each, ${avg(a.map(x => x.t)).toFixed(1)} s a ball, longest ball ${Math.max(...a.map(x => x.long)).toFixed(0)} s, mushrooms at the end ${avg(a.map(x => x.n)).toFixed(1)}, shakes a ball ${avg(a.map(x => x.shakes)).toFixed(2)}, strays blown in ${avg(a.map(x => x.wild)).toFixed(1)}`);
  console.log(`one family left on ${one.length} of ${a.length}: middle ${med(one)} balls, quickest ${one[0]}, slowest ${one.at(-1)}`);
  console.log(`hits on a middling ball: start ${avg(a.map(x => x.start)).toFixed(1)}, after ${avg(a.map(x => x.end)).toFixed(1)}, same mushrooms planted at random ${avg(a.map(x => x.mixed)).toFixed(1)}; after beats start on ${a.filter(x => x.end > x.start).length}, beats random on ${a.filter(x => x.end > x.mixed).length}`);
  for (const k of ['size', 'kick', 'sway', 'fling']) console.log(k, 'average', avg(a.map(x => x[k])).toFixed(2), 'lowest', Math.min(...a.map(x => x[k])).toFixed(2), 'highest', Math.max(...a.map(x => x[k])).toFixed(2));
});
