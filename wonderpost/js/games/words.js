/* Kelime Avı: harflerin üstünde kaydırarak gizli kelimeleri bul. */
'use strict';
(function () {
  const DR = [[1, 0], [0, 1], [1, 1], [1, -1], [-1, 0], [0, -1], [-1, -1], [-1, 1]];
  function make(seed, list, w, h, n, dirs) {
    const r = WP.rng(seed); let best = null;
    for (let t = 0; t < 40; t++) {
      const g = new Array(w * h).fill(''), put = [], pool = r.shuffle(list.slice()).filter((q) => q.length <= Math.max(w, h)); 
      for (const q of pool) { if (put.length >= n) break; if (put.some((p) => p.w.includes(q) || q.includes(p.w))) continue; const c = [...q]; let b = null, bs = -1; for (let k = 0; k < 60; k++) { const [dx, dy] = DR[r.int(dirs)], x = r.int(w), y = r.int(h), ex = x + dx * (c.length - 1), ey = y + dy * (c.length - 1); if (ex < 0 || ey < 0 || ex >= w || ey >= h) continue; let s = r(), ok = true; for (let i = 0; i < c.length && ok; i++) { const v = g[(y + dy * i) * w + x + dx * i]; if (v && v !== c[i]) ok = false; else if (v) s += 1.4; } if (ok && s > bs) { bs = s; b = [x, y, dx, dy]; } } if (!b) continue; const cells = c.map((l, i) => { const k = (b[1] + b[3] * i) * w + b[0] + b[2] * i; g[k] = l; return k; }); put.push({ w: q, c: cells }); }
      if (!best || put.length > best.put.length) best = { g, put }; if (put.length >= n) break;
    }
    const al = [...best.put.map((p) => p.w).join('') + list.join('')], g = best.g.map((v) => v || r.pick(al)); return { w, h, g, words: best.put };
  }
  const spec = (l) => [Math.min(10, 6 + Math.floor((l - 1) / 4)), Math.min(12, 7 + Math.floor((l - 1) / 3)), Math.min(11, 4 + Math.floor((l - 1) / 3)), l < 4 ? 2 : l < 12 ? 4 : 8];
  WP.logic.words = { make, spec };
  const lang = () => { const l = WP.s.wl || WP.lang; return WP.words[l] ? l : 'en'; };

  class Words extends WP.Game {
    constructor(api, o) {
      super(api, o); const s = o.state, L = (s && s.l) || lang(), T = WP.words[L], n = o.n || 1, cyc = Math.floor((n - 1) / T.length), ti = o.daily ? WP.hash('t' + o.seed) % T.length : WP.rng('tema' + cyc).shuffle(WP.range(T.length))[(n - 1) % T.length]; const [name, w] = T[ti].split('|'); this.L = L; this.name = name;
      this.b = make(o.seed, w.split(' '), ...(o.daily ? { easy: [8, 9, 7, 4], medium: [9, 10, 9, 8], hard: [10, 12, 11, 8] }[o.lvl] : spec(n))); this.f = s ? s.f : []; this.s = null; this.t0 = performance.now();
    }
    save() { return { f: this.f, l: this.L }; }
    hud() { return [{ k: 'theme', v: this.name }, { k: 'found', v: this.f.length, max: this.b.words.length }]; }
    tools() { return [{ id: 'hint', ico: 'bulb', cost: 10, free: 2, off: this.lock, run: () => { const i = this.b.words.findIndex((_, k) => !this.f.includes(k)); if (i < 0) return false; this.hl = { c: this.b.words[i].c[0], t: performance.now() + 2600 }; this.kick(); } }]; }
    layout(w, h) { const b = this.b, n = b.words.length, rows = Math.ceil(n / 3); this.lh = 25; const lt = rows * this.lh + 12; this.z = Math.min((w - 26) / b.w, (h - lt - 34) / b.h, 54); this.x = (w - this.z * b.w) / 2; const fr = h - lt - this.z * b.h; this.ly = Math.max(4, fr * 0.2); this.y = this.ly + lt + Math.max(10, fr * 0.18); this.lw = Math.min(w - 16, 460); this.lx = (w - this.lw) / 2; }
    draw(c, now) {
      const G = WP.g, P = WP.P(), b = this.b, z = this.z, dk = WP.isDark(); let busy = false; const C = (k) => [this.x + ((k % b.w) + 0.5) * z, this.y + (((k / b.w) | 0) + 0.5) * z]; const cap = (a, e, col, o) => { const [x1, y1] = C(a), [x2, y2] = C(e); c.globalAlpha = o; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2 + 0.01, y2); c.lineCap = 'round'; c.lineWidth = z * 0.78; c.strokeStyle = col; c.stroke(); c.globalAlpha = 1; };
      b.words.forEach((w, i) => { const f = this.f.indexOf(i), cx = this.lx + ((i % 3) + 0.5) * (this.lw / 3), cy = this.ly + Math.floor(i / 3) * this.lh + 15; if (f >= 0) { G.box(c, cx - this.lw / 6 + 4, cy - 10, this.lw / 3 - 8, 20, 10, WP.hue[f % 14]); G.txt(c, w.w, cx, cy, 14, '#ffffff', { w: 700, max: this.lw / 3 - 18 }); } else G.txt(c, w.w, cx, cy, 15, '#ffffff', { w: 600, max: this.lw / 3 - 12 }); });
      G.box(c, this.x - 9, this.y - 9, z * b.w + 18, z * b.h + 18, 16, P.paper); this.f.forEach((i, k) => { const w = b.words[i], col = WP.hue[k % 14]; let o = dk ? 0.5 : 0.34; if (this.nw && this.nw.i === i) { const e = (now - this.nw.t) / 400; if (e < 1) { o += (1 - e) * 0.5; busy = true; } } cap(w.c[0], w.c[w.c.length - 1], col, o); }); if (this.s) cap(this.s.a, this.s.b, P.gold, 0.85); if (this.hl && now < this.hl.t) { const [x, y] = C(this.hl.c); G.disc(c, x, y, z * (0.42 + 0.05 * Math.sin(now / 120)), P.gold); busy = true; }
      const e0 = (now - this.t0) / 450; if (e0 < 1.4) busy = true; b.g.forEach((l, k) => { const [x, y] = C(k), a = WP.clamp(e0 * 1.6 - (((k % b.w) + ((k / b.w) | 0)) / (b.w + b.h)) * 0.8, 0, 1); if (a <= 0) return; c.globalAlpha = a; const on = this.s && this.s.c.includes(k); G.txt(c, l, x, y, z * 0.56, on ? '#17233f' : P.ink, { w: on ? 800 : 600 }); }); c.globalAlpha = 1;
      if (this.s && this.s.c.length > 1) { const t = this.s.c.map((k) => b.g[k]).join(''), y = this.y - 24; c.font = '700 20px ' + G.font; const w = c.measureText(t).width + 30; G.box(c, this.st.w / 2 - w / 2, y - 16, w, 32, 16, P.gold); G.txt(c, t, this.st.w / 2, y, 20, '#17233f', { w: 700 }); } return busy;
    }
    cell(px, py) { const a = Math.floor((px - this.x) / this.z), q = Math.floor((py - this.y) / this.z); return a < 0 || q < 0 || a >= this.b.w || q >= this.b.h ? -1 : q * this.b.w + a; }
    down(px, py) { if (this.lock) return; const k = this.cell(px, py); if (k < 0) return; this.s = { a: k, b: k, c: [k] }; this.hl = null; this.sfx('tap'); this.kick(); }
    move(px, py) { const s = this.s; if (!s) return; const w = this.b.w, z = this.z, ax = s.a % w, ay = (s.a / w) | 0, dx = (px - this.x) / z - 0.5 - ax, dy = (py - this.y) / z - 0.5 - ay, d = Math.hypot(dx, dy); if (d < 0.45) { s.b = s.a; s.c = [s.a]; this.kick(); return; } const an = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)), ux = [1, 1, 0, -1, -1, -1, 0, 1][(an + 8) % 8], uy = [0, 1, 1, 1, 0, -1, -1, -1][(an + 8) % 8]; let n = Math.round(ux && uy ? (Math.abs(dx) + Math.abs(dy)) / 2 : Math.max(Math.abs(dx), Math.abs(dy))); const c = [s.a]; for (let i = 1; i <= n; i++) { const x = ax + ux * i, y = ay + uy * i; if (x < 0 || y < 0 || x >= w || y >= this.b.h) break; c.push(y * w + x); } if (c.length !== s.c.length) this.sfx('note', Math.min(9, c.length - 1)); s.c = c; s.b = c[c.length - 1]; this.kick(); }
    up(px, py, cancel) { const s = this.s; this.s = null; this.kick(); if (!s || cancel || s.c.length < 2) return; const t = s.c.map((k) => this.b.g[k]).join(''), rv = [...t].reverse().join(''); const i = this.b.words.findIndex((w, k) => !this.f.includes(k) && (w.w === t || w.w === rv)); if (i < 0) return; if (this.b.words[i].c.join() !== s.c.join()) this.b.words[i].c = s.c; this.f.push(i); this.nw = { i, t: performance.now() }; this.sfx('clear', Math.min(4, this.f.length)); WP.vib(16); this.api.sync(); this.api.save(); const [x, y] = [this.x + ((s.b % this.b.w) + 0.5) * this.z, this.y + (((s.b / this.b.w) | 0) + 0.5) * this.z]; this.st.burst(x, y, [WP.hue[(this.f.length - 1) % 14], '#fff'], 10); if (this.f.length === this.b.words.length) { this.st.confetti(); this.finish({}, 900); } }
  }
  WP.def({ id: 'words', col: '#5E8C31', prog: 1, pts: [1], daily: (d) => ['easy', 'easy', 'easy', 'medium', 'medium', 'hard', 'hard'][d], make: Words });
})();
