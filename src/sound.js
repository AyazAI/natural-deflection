// All sound is made here, there are no files.
const Sound = (() => {
  let ax = null, off = false; try { off = localStorage.getItem('nd-mute') === '1'; } catch { }
  const SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26];
  function tone(x, t, f, to, len, vol, type = 'sine') { const o = x.createOscillator(), v = x.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + len); v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(v).connect(x.destination); o.start(t); o.stop(t + len); }
  function into(x, name, t, k = 0) {
    if (name === 'hit') { const f = 784 * 2 ** (-SCALE[Math.round((1 - k) * 0 + k * 11)] / 12); tone(x, t, f, f * .995, .32, .22); tone(x, t, f * 3.93, f * 3.9, .06, .09); tone(x, t, f / 2, f / 2.6, .09, .16, 'triangle'); }
    if (name === 'born') { tone(x, t + .06, 420, 980, .11, .07); tone(x, t + .15, 700, 1300, .09, .05); }
    if (name === 'died') tone(x, t, 260, 90, .3, .07, 'triangle');
    if (name === 'wall') tone(x, t, 170, 80, .05, .1, 'triangle');
    if (name === 'flap') { tone(x, t, 130, 60, .07, .2, 'triangle'); tone(x, t, 900, 300, .025, .05, 'square'); }
    if (name === 'launch') tone(x, t, 120, 700, .3, .12, 'triangle');
    if (name === 'lost') { tone(x, t, 330, 150, .28, .14, 'triangle'); tone(x, t + .16, 220, 90, .4, .14, 'triangle'); }
    if (name === 'win') [0, 4, 7, 12, 16].forEach((n, i) => { const f = 392 * 2 ** (n / 12); tone(x, t + i * .11, f, f, i === 4 ? .9 : .25, .16); tone(x, t + i * .11, f * 2, f * 2, .2, .05, 'triangle'); });
  }
  const last = {};
  return { into, get off() { return off; }, toggle() { off = !off; try { localStorage.setItem('nd-mute', off ? '1' : '0'); } catch { } },
    wake() { try { ax = ax || new AudioContext(); if (ax.state === 'suspended') ax.resume(); } catch { } },
    play(name, k) { if (off || !ax || ax.state !== 'running') return; const t = ax.currentTime; if (t - (last[name] || 0) < .03) return; last[name] = t; into(ax, name, t + .004, k); } };
})();
