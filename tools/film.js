// Films the real page for the README and X.   node tools/film.js outdir seed   (needs playwright). Without a seed it lists what happens on 60 tables.
const { chromium } = require(process.env.PW || 'playwright'), fs = require('fs'), [, , dir, seed] = process.argv, ONLY = process.argv[4] && new Set(process.argv[4].split(',').map(Number));
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME }), p = await b.newPage({ viewport: { width: 1080, height: 1350 } }); p.on('pageerror', e => { console.log(e.message); process.exit(1); });
  await p.addInitScript(() => { window.FILM = { dpr: 1 }; }); await p.goto('file://' + __dirname + '/../index.html'); await p.waitForFunction('window.ready');
  if (!seed) { console.log(await p.evaluate(() => { const o = []; for (let s = 1; s <= 60; s++) { fresh(s); skip = 1e9; let born = 0, first = 0; while (!told && w.balls < 90) { bot.step(); w.step(); if (w.events.some(e => e[0] === 'born') && !first) first = w.t.toFixed(0); if (w.events.length) react(); } if (told && w.balls > 40 && w.balls < 62) o.push([s, news, 'first baby', first, w.shrooms.length]); } return o.join('\n'); })); await b.close(); return; }
  await p.evaluate(seed => {
    const css = document.createElement('style'); css.textContent = 'main{display:block!important;padding:0!important}#side{display:none!important}#t{position:absolute;left:24px;top:30px;height:1290px!important;width:auto}'; document.head.append(css);
    let k = 0, cap = '', until = 0, hot = null; const heard = window.HEARD = []; Sound.play = (n, v) => heard.push([k / 30, n, v]); fresh(seed); fit(); const back = $('spots');
    const out = document.createElement('canvas'); out.width = 1080; out.height = 1350; const x = out.getContext('2d'), rv = Draw.sheet(270, 520), rvx = rv.getContext('2d');
    const wrap = (t, y, px, col) => { x.font = `400 ${px}px Caprasimo`; x.fillStyle = col; let line = ''; for (const q of t.split(' ')) { if (x.measureText(line + ' ' + q).width > 276 && line) { x.fillText(line, 782, y); y += px * 1.08; line = q; } else line = line ? line + ' ' + q : q; } x.fillText(line, 782, y); };
    const boss = () => Object.values(fam).find((f, i) => count()[Object.keys(fam)[i]]).name;
    const plan = [
      { n: 125, cap: 'The bumpers on my pinball table are alive.' }, { n: 150, cap: 'Hit one and it eats. Then it has a baby.' }, { n: 150, cap: 'Miss one and it starves.', dying: true },
      { n: 390, fast: true, cap: 'Fast forward.' }, { n: 100, slow: true, end: true }, { n: 135, cap: 'A typical ball got 8 hits at the start. Now it gets 39.' }, { n: 120, cap: 'Your turn. It’s free, and runs in your browser.', tag: true }];
    let i = 0, f = 0, base = 1; window.step = shoot => {
      while (i < plan.length && f >= plan[i].n) { i++; f = 0; } const s = plan[i]; if (!s) return null;
      if (s.fast) { now += 1 / 30; const u = f / s.n, was = Object.keys(count()).length; if (!told) { skip = 1e9; const go = Math.round(60 + 1150 * Math.min(1, u * 4)); for (let q = 0; q < go && !told; q++) { bot.step(); w.step(); if (w.events.length) react(); } trail = []; if (Object.keys(count()).length < was) heard.push([k / 30, 'died']); else if (k % 4 === 0) heard.push([k / 30, 'hit', (1 - (k / 4 % 8) / 8)]); if (told) { skip = 0; f = s.n - 1; heard.push([k / 30, 'win']); } } if (f === s.n - 1) skip = 0; }
      else { if (s.dying && !f) { skip = 1e9; const near = () => w.ball && w.ball.in && w.ball.y < 600 && w.shrooms.some(m => m.y > 150 && Table.radius(m.g) > 20 && m.food < 1.8 * Table.upkeep(m.g)); while (!near()) { bot.step(); w.step(); if (w.events.length) react(); } skip = 0; anim = new Map(); }
        if (s.end && !f) s.cap = `Ball ${w.balls}. Everyone here is ${an(boss())}.`; if (s.tag) picked = picked || w.shrooms.filter(m => m.y > 330 && m.y < 640 && m.food > 30).sort((a, b) => b.gen - a.gen)[0] || null; advance(1 / 30); }
      f++; k++; if (!shoot) return ''; draw(); x.fillStyle = '#b32a1f'; x.fillRect(0, 0, 1080, 1350); x.drawImage(back, 0, 0, 1080, 1350); x.drawImage(cv, 24, 30); x.textAlign = 'left'; wrap(s.cap, 110, 44, '#fff3dc'); if (s.tag) wrap('Natural Deflection', 380, 40, '#ffc62e');
      x.font = '400 40px Caprasimo'; x.fillStyle = '#ffc62e'; x.fillText('Ball ' + w.balls, 782, 640); x.font = '700 24px Nunito'; x.fillStyle = '#fff3dc'; x.fillText('Who owns the table', 782, 676);
      drawRiver(rvx, 270, 520, 26); x.save(); x.beginPath(); x.roundRect(782, 700, 270, 520, 16); x.clip(); x.drawImage(rv, 782, 700); x.restore(); return out.toDataURL('image/jpeg', .92);
    };
  }, +seed);
  let n = 0; for (; ; n++) { const d = await p.evaluate(s => step(s), !ONLY || ONLY.has(n)); if (d === null) break; if (d) fs.writeFileSync(`${dir}/${String(n).padStart(5, '0')}.jpg`, Buffer.from(d.split(',')[1], 'base64')); }
  console.log(n / 30, 'seconds', await p.evaluate(() => news)); if (ONLY) { await b.close(); return; }
  const wav = await p.evaluate(async s => { const x = new OfflineAudioContext(1, 44100 * s, 44100); for (const [t, n, k] of HEARD) Sound.into(x, n, t, k); const d = (await x.startRendering()).getChannelData(0); let o = ''; for (const v of d) { const q = Math.max(-1, Math.min(1, v * .85)) * 32767 & 65535; o += String.fromCharCode(q & 255, q >> 8); } return btoa(o); }, n / 30);
  fs.writeFileSync(dir + '/sound.raw', Buffer.from(wav, 'base64')); await b.close();
})();
