/* Bloklar: 8x8 tahtaya pul parçaları sürüklenir; dolan satır ve sütun damgalanıp uçar. */
'use strict';
(function () {
  const N = 8, RAW = [[2, '1'], [5, '11'], [6, '111'], [5, '1111'], [3, '11111'], [8, '11/11'], [4, '111/111'], [4, '111/111/111'], [3, '01/10'], [2, '001/010/100'], [6, '10/11'], [5, '100/100/111'], [5, '10/10/11'], [5, '01/01/11'], [4, '110/011'], [4, '011/110'], [5, '111/010']];
  const rot = (r) => { const h = r.length, w = r[0].length, o = []; for (let x = 0; x < w; x++) { let s = ''; for (let y = h - 1; y >= 0; y--) s += r[y][x]; o.push(s); } return o; };
  const SH = []; for (const [w, s] of RAW) { const seen = {}; let r = s.split('/'); const v = []; for (let i = 0; i < 4; i++) { const k = r.join('/'); if (!seen[k]) { seen[k] = 1; v.push(r); } r = rot(r); } for (const q of v) { const c = []; q.forEach((l, y) => [...l].forEach((b, x) => b === '1' && c.push([x, y]))); SH.push({ c, w: q[0].length, h: q.length, p: w / v.length, n: c.length }); } }
  const TOT = SH.reduce((a, s) => a + s.p, 0);
  const draw1 = (r) => { let t = r() * TOT; for (let i = 0; i < SH.length; i++) { t -= SH[i].p; if (t <= 0) return i; } return 0; };
  const fits = (g, s, x, y) => { if (x < 0 || y < 0 || x + s.w > N || y + s.h > N) return false; for (const [a, b] of s.c) if (g[(y + b) * N + x + a]) return false; return true; };
  const any = (g, s) => { for (let y = 0; y <= N - s.h; y++) for (let x = 0; x <= N - s.w; x++) if (fits(g, s, x, y)) return true; return false; };
  const full = (g) => { const l = []; for (let y = 0; y < N; y++) { let k = true; for (let x = 0; x < N && k; x++) if (!g[y * N + x]) k = false; if (k) l.push(y); } for (let x = 0; x < N; x++) { let k = true; for (let y = 0; y < N && k; y++) if (!g[y * N + x]) k = false; if (k) l.push(N + x); } return l; };
  const wipe = (g, l) => { for (const k of l) for (let i = 0; i < N; i++) g[k < N ? k * N + i : i * N + k - N] = 0; };
  const put = (g, s, x, y, v) => { for (const [a, b] of s.c) g[(y + b) * N + x + a] = v; };
  /* üç parçanın bir sırayla yerleşip yerleşemeyeceğine bakar */
  function room(g, ps, cap) {
    let n = 0; const rec = (g2, left) => { if (!left.length) return true; for (let i = 0; i < left.length; i++) { if (left.indexOf(left[i]) < i) continue; const s = SH[left[i]], rest = left.filter((_, k) => k !== i); for (let y = 0; y <= N - s.h; y++) for (let x = 0; x <= N - s.w; x++) { if (!fits(g2, s, x, y)) continue; if (++n > cap) return true; const q = g2.slice(); put(q, s, x, y, 1); const f = full(q); if (f.length) wipe(q, f); if (rec(q, rest)) return true; } } return false; };
    return rec(g, ps);
  }
  function deal(r, g) { let t = null; for (let i = 0; i < 60; i++) { t = [draw1(r), draw1(r), draw1(r)]; if (room(g, t, 1500)) return t; } for (let k = 0; k < 3; k++) if (!any(g, SH[t[k]])) t[k] = 0; return t; }
  const value = (g, s, x, y) => { const q = g.slice(); put(q, s, x, y, 1); const f = full(q); let v = f.length * 40; wipe(q, f); for (const [a, b] of s.c) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const p = x + a + i, u = y + b + j; if (p < 0 || u < 0 || p >= N || u >= N || g[u * N + p]) v += 1.6; } for (let i = 0; i < 64; i++) if (!q[i]) { const p = i % N, u = (i / N) | 0; let o = 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const m = p + a, k = u + b; if (m < 0 || k < 0 || m >= N || k >= N || q[k * N + m]) o++; } if (o >= 3) v -= o === 4 ? 14 : 5; } return v; };
  function best(g, tray) { let b = null; tray.forEach((k, i) => { if (k < 0) return; const s = SH[k]; for (let y = 0; y <= N - s.h; y++) for (let x = 0; x <= N - s.w; x++) if (fits(g, s, x, y)) { const v = value(g, s, x, y) + s.n * 0.4; if (!b || v > b.v) b = { v, i, x, y }; } }); return b; }
  WP.logic.blocks = { SH, deal, best, fits, full, wipe, put, any, N };

  const COL = ['#E23B3B', '#2F7DE1', '#F2B418', '#2FA35B', '#8A4FC4', '#F07B22', '#22B5C1'];
  class Blocks extends WP.Game {
    constructor(api, o) {
      super(api, o); const s = o.state; this.r = WP.rng(o.seed); this.goal = o.goal || 0;
      if (s) { this.g = s.g.slice(); this.t = s.t.slice(); this.tc = s.k.slice(); this.sc = s.s; this.cb = s.c; this.seedN = s.n; this.rv = s.r; for (let i = 0; i < s.n; i++) this.r(); }
      else { this.g = new Array(64).fill(0); this.sc = 0; this.cb = 0; this.rv = 0; this.seedN = 0; this.t = [0, 0, 0]; this.tc = [0, 0, 0]; if (!o.daily && !(WP.gs('blocks').p > 1)) this.start(); this.tray(); }
      this.shown = this.sc; this.drag = null; this.fly = []; this.inn = performance.now(); this.g1 = null;
    }
    /* ilk oyunlarda tahta biraz dolu başlar: oyuncu hemen satır silmenin tadını alır */
    start() { const r = WP.rng(7); for (const y of [6, 7]) for (let x = 0; x < N; x++) if (x < 5 || (y === 7 && x < 6)) this.g[y * N + x] = 1 + r.int(7); }
    rnd() { this.seedN++; return this.r(); }
    tray() { const q = () => this.rnd(); q.int = (n) => Math.floor(q() * n); this.t = deal(q, this.g); const c = [q.int(7), q.int(7), q.int(7)]; this.tc = c; this.inn = performance.now(); }
    save() { return { g: this.g, t: this.t, k: this.tc, s: this.sc, c: this.cb, n: this.seedN, r: this.rv }; }
    hud() { return this.goal ? [{ k: 'goal', v: Math.min(this.sc, this.goal), max: this.goal }] : [{ k: 'score', v: this.sc }, { k: 'best', v: Math.max(this.sc, WP.gs('blocks').best.score || 0) }]; }
    tools() {
      return [this.undoTool(() => { const h = this.hist.pop(); Object.assign(this, { g: h.g, t: h.t, tc: h.k, sc: h.s, cb: h.c, shown: h.s }); this.kick(); }), { id: 'swap', ico: 'swap', cost: 25, off: this.lock, run: () => { this.hist = []; this.tray(); this.sfx('slide'); this.dead(); this.kick(); this.api.save(); } }, { id: 'hint', ico: 'bulb', cost: 10, free: 2, off: this.lock, run: () => { const b = best(this.g, this.t); if (!b) return false; this.g1 = { ...b, t: performance.now() + 2600 }; this.sfx('tap'); this.kick(); } }];
    }
    layout(w, h) { const th = Math.min(150, h * 0.25); this.s = Math.min(w - 20, h - th - 34, 560); this.x = (w - this.s) / 2; const fr = h - this.s - th; this.y = Math.max(8, fr * 0.42); this.cs = this.s / N; this.ty = this.y + this.s + Math.min(24, fr * 0.4); this.th = Math.min(th, h - this.ty); this.tw = Math.min(w, 560) / 3; this.tx = (w - this.tw * 3) / 2; this.ts = Math.min(this.tw / 5.4, this.th / 5.2, this.cs * 0.62); }
    draw(c, now) {
      const G = WP.g, { x, y, cs, s } = this, A = WP.art; let busy = false; const dk = WP.isDark();
      if (this.shown !== this.sc) { this.shown += Math.ceil((this.sc - this.shown) * 0.2); busy = true; }
      G.box(c, x - 6, y - 6, s + 12, s + 12, 14, dk ? '#141d33' : '#2B3585');
      for (let i = 0; i < 64; i++) { const a = x + (i % N) * cs, b = y + ((i / N) | 0) * cs; G.box(c, a + 1.2, b + 1.2, cs - 2.4, cs - 2.4, 4, dk ? '#1f2b4a' : '#3541A0'); }
      const d = this.drag, ok = d && d.ok; let hot = null;
      if (ok) { const q = this.g.slice(); put(q, d.s, d.gx, d.gy, 1); hot = full(q); c.globalAlpha = 0.42; for (const [a, b] of d.s.c) G.put(c, A.cell(cs, COL[d.c]), x + (d.gx + a) * cs, y + (d.gy + b) * cs); c.globalAlpha = 1; }
      for (let i = 0; i < 64; i++) if (this.g[i]) { const px = i % N, py = (i / N) | 0; let k = COL[this.g[i] - 1]; if (hot && (hot.includes(py) || hot.includes(N + px))) k = COL[d.c]; G.put(c, A.cell(cs, k), x + px * cs, y + py * cs); }
      if (hot && hot.length) { c.fillStyle = 'rgba(255,255,255,.22)'; for (const k of hot) k < N ? c.fillRect(x, y + k * cs, s, cs) : c.fillRect(x + (k - N) * cs, y, cs, s); }
      if (this.g1 && now < this.g1.t && this.t[this.g1.i] >= 0) { const q = this.g1, sh = SH[this.t[q.i]]; c.globalAlpha = 0.45 + 0.3 * Math.sin(now / 160); for (const [a, b] of sh.c) G.put(c, A.cell(cs, COL[this.tc[q.i]]), x + (q.x + a) * cs, y + (q.y + b) * cs); c.globalAlpha = 1; busy = true; }
      for (const f of this.fly) { const k = (now - f.t) / 420; if (k < 0) { G.put(c, A.cell(cs, f.c), f.x, f.y); busy = true; continue; } if (k < 1) { busy = true; const z = cs * (1 - 0.5 * k); c.save(); c.globalAlpha = 1 - k; c.translate(f.x + cs / 2 + f.vx * k, f.y + cs / 2 - 26 * k + 46 * k * k); c.rotate(f.vr * k); c.drawImage(A.cell(cs, f.c), -z / 2, -z / 2, z, z); c.restore(); } }
      this.fly = this.fly.filter((f) => now - f.t < 420);
      if (this.mk && now - this.mk.t < 620) { busy = true; const k = (now - this.mk.t) / 620; c.globalAlpha = k < 0.7 ? 0.9 : (1 - k) * 3; for (const l of this.mk.l) { c.save(); if (l < N) c.translate(x, y + l * cs); else { c.translate(x + (l - N + 1) * cs, y); c.rotate(Math.PI / 2); } c.beginPath(); c.rect(0, 0, s * Math.min(1, k * 2.4), cs); c.clip(); A.waves(c, 4, cs * 0.12, s - 8, cs * 0.76, '#ffffff', 3); c.restore(); } c.globalAlpha = 1; }
      for (let i = 0; i < 3; i++) {
        if (this.t[i] < 0 || (d && d.i === i)) continue; const sh = SH[this.t[i]], dead = !any(this.g, sh); let k = Math.min(1, (now - this.inn - i * 60) / 260); if (k < 1) busy = true; k = k < 0 ? 0 : WP.ease.back(k);
        const z = this.ts * k, bx = this.tx + this.tw * (i + 0.5) - (sh.w * z) / 2, by = this.ty + this.th / 2 - (sh.h * z) / 2; if (z < 1) continue; c.globalAlpha = dead ? 0.35 : 1; for (const [a, b] of sh.c) c.drawImage(A.cell(this.ts, COL[this.tc[i]]), bx + a * z, by + b * z, z, z); c.globalAlpha = 1;
      }
      if (d) { const z = WP.lerp(this.ts, cs, d.k); if (d.k < 1) { d.k = Math.min(1, d.k + 0.2); busy = true; } for (const [a, b] of d.s.c) c.drawImage(A.cell(cs, COL[d.c]), d.x + a * z, d.y + b * z, z, z); }
      return busy;
    }
    down(px, py) {
      if (this.lock || py < this.ty - 14) return; const i = Math.floor((px - this.tx) / this.tw); if (i < 0 || i > 2 || this.t[i] < 0) return;
      const s = SH[this.t[i]]; this.drag = { i, s, c: this.tc[i], k: 0, up: this.touch === false ? 0 : 1 }; this.g1 = null; this.sfx('pick'); WP.vib(8); this.move(px, py);
    }
    move(px, py) {
      const d = this.drag; if (!d) return; const cs = this.cs, f = 1.12; d.x = px - (d.s.w * cs) / 2; d.y = py - d.s.h * cs - cs * 0.95; const gx = Math.round((d.x - this.x) / cs), gy = Math.round((d.y - this.y) / cs); d.ok = false;
      for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = gx + a, Y = gy + b; if (Math.abs(d.x - (this.x + X * cs)) < cs * f * 0.62 && Math.abs(d.y - (this.y + Y * cs)) < cs * f * 0.62 && fits(this.g, d.s, X, Y)) { d.ok = true; d.gx = X; d.gy = Y; break; } } this.kick();
    }
    up(px, py, cancel) {
      const d = this.drag; this.drag = null; if (!d) return; if (cancel || !d.ok) { this.inn = performance.now() - 200; this.kick(); return; } this.place(d.i, d.gx, d.gy);
    }
    place(i, gx, gy) {
      const s = SH[this.t[i]], cs = this.cs; this.push({ g: this.g.slice(), t: this.t.slice(), k: this.tc.slice(), s: this.sc, c: this.cb });
      put(this.g, s, gx, gy, this.tc[i] + 1); this.t[i] = -1; this.sc += s.n; this.sfx('put'); WP.vib(12); const f = full(this.g), mx = this.x + (gx + s.w / 2) * cs, my = this.y + (gy + s.h / 2) * cs;
      if (f.length) {
        this.cb++; const now = performance.now(), hit = new Set(); for (const k of f) for (let q = 0; q < N; q++) hit.add(k < N ? k * N + q : q * N + k - N);
        for (const q of hit) this.fly.push({ x: this.x + (q % N) * cs, y: this.y + ((q / N) | 0) * cs, c: COL[this.g[q] - 1], t: now + 170 + 16 * (q % N), vx: (Math.random() - 0.5) * 60, vr: (Math.random() - 0.5) * 2 }); this.mk = { l: f, t: now }; wipe(this.g, f);
        const pts = 10 * f.length * f.length * this.cb + 10 * f.length; this.sc += pts; this.sfx('stamp'); setTimeout(() => this.sfx('clear', Math.min(6, f.length + this.cb)), 90); WP.vib([20, 30, 30]); this.st.float('+' + pts, WP.clamp(mx, 60, this.st.w - 60), my, '#ffffff', 24 + Math.min(16, f.length * 5)); if (this.cb > 1) this.st.float('x' + this.cb, WP.clamp(mx, 60, this.st.w - 60), my + 34, '#FFD75E', 22); WP.count('lines', f.length); if (f.length > 2) this.st.shake();
        if (!this.g.some((q) => q)) { this.sc += 300; this.st.confetti(); this.st.float(WP.t('allclear') + ' +300', this.st.w / 2, this.y + this.s / 2, '#FFD75E', 26); }
      } else this.cb = 0;
      if (this.t.every((k) => k < 0)) this.tray(); this.api.sync(); this.api.save();
      if (this.goal && this.sc >= this.goal) { this.st.confetti(); return this.finish({ score: this.sc }); }
      this.dead(); this.kick();
    }
    dead() {
      if (this.over || this.t.some((k) => k >= 0 && any(this.g, SH[k]))) return;
      const o = { score: this.sc, pts: [400, 1200, 2500, 5000, 10000].filter((q) => this.sc >= q).length, revive: this.rv ? null : () => { this.rv = 1; this.hist = []; for (const y of [3, 4]) for (let x = 0; x < N; x++) this.g[y * N + x] = 0; for (const x of [3, 4]) for (let y = 0; y < N; y++) this.g[y * N + x] = 0; this.alive(); this.api.save(); } }; if (this.goal) o.pts = 0; this.fail(o, 900);
    }
  }
  WP.def({ id: 'blocks', col: '#3D4BA8', diff: ['classic'], pts: [1], endless: 1, daily: (d) => 'classic', goal: (d) => [600, 700, 800, 900, 1000, 1200, 1400][d], make: Blocks });
})();
