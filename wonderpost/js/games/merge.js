/* 2048: aynı değerdeki pullar birleşir. Taşların üstündeki sayı pulun posta değeridir. */
'use strict';
(function () {
  /* bir satırı sola iter: [yeni satır, puan, hareketler(kaynak->hedef, birleşti)] */
  function slide(line) { const n = line.length, o = new Array(n).fill(0), mv = []; let k = 0, pts = 0, last = -1; for (let i = 0; i < n; i++) { const v = line[i]; if (!v) continue; if (last >= 0 && o[last] === v) { o[last] = v + 1; pts += 1 << (v + 1); mv.push([i, last, 1]); last = -1; } else { o[k] = v; mv.push([i, k, 0]); last = k; k++; } } return [o, pts, mv]; }
  const idx = (n, d, a, i) => (d === 0 ? a * n + i : d === 1 ? a * n + n - 1 - i : d === 2 ? i * n + a : (n - 1 - i) * n + a); // 0 sol 1 sağ 2 yukarı 3 aşağı
  function move(g, n, d) { const o = new Array(n * n).fill(0), mv = []; let pts = 0, ch = false; for (let a = 0; a < n; a++) { const l = WP.range(n).map((i) => g[idx(n, d, a, i)]), [r, p, m] = slide(l); pts += p; for (let i = 0; i < n; i++) o[idx(n, d, a, i)] = r[i]; for (const [f, t, q] of m) { const x = idx(n, d, a, f), y = idx(n, d, a, t); if (x !== y) ch = true; mv.push([x, y, q]); } } return { g: o, pts, mv, ch }; }
  const spawn = (g, r) => { const e = []; g.forEach((v, i) => !v && e.push(i)); if (!e.length) return -1; const i = e[Math.floor(r() * e.length)]; g[i] = r() < 0.9 ? 1 : 2; return i; };
  const alive = (g, n) => g.some((v) => !v) || [0, 2].some((d) => move(g, n, d).ch);
  /* küçük arama: ipucu için */
  function advise(g, n) {
    const W = WP.range(n * n).map((i) => { const y = (i / n) | 0, x = i % n; return Math.pow(3, y * n + (y % 2 ? n - 1 - x : x) - n * n + 8); });
    const sc = (q) => { let s = 0, e = 0; for (let i = 0; i < q.length; i++) { if (!q[i]) e++; else s += (1 << q[i]) * W[i]; } return s + e * 40; };
    const best = (q, dep) => { let b = -1e9, bd = -1; for (let d = 0; d < 4; d++) { const m = move(q, n, d); if (!m.ch) continue; let v = m.pts * 0.5 + (dep ? exp(m.g, dep - 1) : sc(m.g)); if (v > b) { b = v; bd = d; } } return [b, bd]; };
    const exp = (q, dep) => { const e = []; q.forEach((v, i) => !v && e.push(i)); let t = 0, c = 0; for (const i of e.slice(0, 5)) { q[i] = 1; const r = best(q, dep)[0]; t += r < -1e8 ? 0 : r; q[i] = 0; c++; } return c ? t / c : 0; };
    return best(g.slice(), 2)[1];
  }
  WP.logic.merge = { move, spawn, alive, advise };
  const COL = ['', '#7C8AA5', '#2FA35B', '#2F7DE1', '#8A4FC4', '#E86AA6', '#E23B3B', '#F07B22', '#D99A00', '#0E6B5C', '#3D4AA8', '#C0203A', '#17233F', '#5B2A86', '#0B5E7A', '#7A2E1F', '#000000'];

  class Merge extends WP.Game {
    constructor(api, o) {
      super(api, o); this.n = o.lvl === 'five' ? 5 : 4; this.r = WP.rng(o.seed); this.goal = o.goal || 0; const s = o.state;
      if (s) { this.g = s.g.slice(); this.sc = s.s; this.cnt = s.c; this.top = s.t; this.go = s.k; this.rv = s.r; for (let i = 0; i < s.c; i++) this.r(); } else { this.g = new Array(this.n * this.n).fill(0); this.sc = 0; this.cnt = 0; this.top = 0; this.go = 0; this.rv = 0; this.add(); this.add(); }
      this.an = []; this.nw = {}; this.pop = {}; this.p0 = null;
    }
    rnd() { this.cnt++; return this.r(); }
    add() { const i = spawn(this.g, () => this.rnd()); if (i >= 0 && this.nw) this.nw[i] = performance.now() + 90; return i; }
    save() { return { g: this.g, s: this.sc, c: this.cnt, t: this.top, k: this.go, r: this.rv }; }
    hud() { return this.goal ? [{ k: 'goal', v: 1 << Math.max(...this.g), max: 1 << this.goal }] : [{ k: 'score', v: this.sc }, { k: 'best', v: Math.max(this.sc, WP.gs('merge').best[this.n === 5 ? 'score5' : 'score'] || 0) }]; }
    tools() { return [{ ...this.undoTool(() => { const h = this.hist.pop(); this.g = h.g; this.sc = h.s; this.an = []; this.nw = {}; this.kick(); }), cost: 10, free: 3 }, { id: 'hint', ico: 'bulb', cost: 10, free: 2, off: this.lock, run: () => { const d = advise(this.g, this.n); if (d < 0) return false; this.arrow = { d, t: performance.now() + 1500 }; this.kick(); } }]; }
    layout(w, h) { this.s = Math.min(w - 24, h - 24, 520); this.x = (w - this.s) / 2; this.y = Math.max(10, (h - this.s) * 0.42); this.cs = this.s / this.n; }
    at(i) { return [this.x + (i % this.n) * this.cs, this.y + ((i / this.n) | 0) * this.cs]; }
    tile(c, v, x, y, z) { const G = WP.g, cs = this.cs, q = cs * 0.045, w = cs - q * 2; const im = WP.art.cached('m' + v, cs, cs, (k) => { WP.art.stamp(k, q, q * 0.8, w, w, COL[Math.min(v, 16)], { t: w / 6.4, m: w * 0.1, sh: w * 0.035 }); const m = q + w * 0.1; k.save(); k.beginPath(); k.rect(m, m, w * 0.8, w * 0.8); k.clip(); k.fillStyle = 'rgba(255,255,255,.13)'; for (let i = 0; i < 6; i++) { k.beginPath(); k.arc(cs * 0.86, cs * 0.9, w * (0.2 + i * 0.16), 0, 7); k.arc(cs * 0.86, cs * 0.9, w * (0.13 + i * 0.16), 0, 7, true); k.fill(); } k.restore(); G.txt(k, String(1 << v), cs / 2, cs / 2, cs * 0.42, '#ffffff', { w: 700, max: w * 0.7 }); }); c.save(); c.translate(x + cs / 2, y + cs / 2); c.scale(z, z); G.put(c, im, -cs / 2, -cs / 2); c.restore(); }
    draw(c, now) {
      const G = WP.g, { x, y, s, cs, n } = this, dk = WP.isDark(); let busy = false; G.box(c, x - 6, y - 6, s + 12, s + 12, 16, dk ? '#1b1636' : '#4C3578'); for (let i = 0; i < n * n; i++) { const [a, b] = this.at(i); G.box(c, a + cs * 0.06, b + cs * 0.06, cs * 0.88, cs * 0.88, 6, dk ? '#2a2350' : '#5D4490'); }
      const t = this.an.length ? Math.min(1, (now - this.t0) / 120) : 1;
      if (t < 1) { busy = true; const e = WP.ease.out(t); for (const m of this.an) { const [ax, ay] = this.at(m.a), [bx, by] = this.at(m.b); this.tile(c, m.v, WP.lerp(ax, bx, e), WP.lerp(ay, by, e), 1); } }
      else { this.an = []; for (let i = 0; i < n * n; i++) { if (!this.g[i]) continue; let z = 1; if (this.nw[i] !== undefined) { const k = (now - this.nw[i]) / 150; if (k >= 1) delete this.nw[i]; else { busy = true; if (k < 0) continue; z = WP.ease.back(k); } } else if (this.pop[i] !== undefined) { const k = (now - this.pop[i]) / 190; if (k >= 1) delete this.pop[i]; else { busy = true; z = 1 + 0.16 * Math.sin(Math.max(0, k) * Math.PI); } } const [a, b] = this.at(i); this.tile(c, this.g[i], a, b, z); } }
      if (this.arrow && now < this.arrow.t) { busy = true; const k = ((now / 500) % 1) * 24, d = this.arrow.d, a = [Math.PI, 0, -Math.PI / 2, Math.PI / 2][d]; c.save(); c.translate(x + s / 2, y + s / 2); c.rotate(a); c.translate(k - 12, 0); c.globalAlpha = 0.92; G.poly(c, [-52, -16, 14, -16, 14, -42, 62, 0, 14, 42, 14, 16, -52, 16], '#ffffff'); c.globalAlpha = 1; c.restore(); }
      return busy;
    }
    down(x, y) { this.p0 = [x, y]; } move(x, y) { if (!this.p0 || this.lock) return; const dx = x - this.p0[0], dy = y - this.p0[1]; if (Math.max(Math.abs(dx), Math.abs(dy)) < 26) return; this.p0 = null; this.go1(Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 0 : 1) : dy < 0 ? 2 : 3); } up() { this.p0 = null; }
    key(k) { const d = { ArrowLeft: 0, ArrowRight: 1, ArrowUp: 2, ArrowDown: 3 }[k]; if (d !== undefined && !this.lock) { this.go1(d); return true; } }
    go1(d) {
      const m = move(this.g, this.n, d); if (!m.ch) return; this.arrow = null; this.push({ g: this.g.slice(), s: this.sc }); const now = performance.now(); this.nw = {}; this.pop = {}; this.an = m.mv.map(([a, b]) => ({ a, b, v: this.g[a] })); this.t0 = now; let big = 0; for (const [, b, q] of m.mv) if (q) { this.pop[b] = now + 110; big = Math.max(big, m.g[b]); }
      this.g = m.g; this.sc += m.pts; this.add(); this.sfx(big ? 'note' : 'slide', big - 2); if (big) { WP.vib(10); if (big > 6) { const i = m.mv.find((q) => q[2] && m.g[q[1]] === big)[1], [a, b] = this.at(i); setTimeout(() => this.st.burst(a + this.cs / 2, b + this.cs / 2, [COL[big], '#fff'], 14), 120); } }
      const tp = Math.max(...this.g); if (tp > this.top) { this.top = tp; if (tp >= 9) this.st.float(String(1 << tp) + '!', this.st.w / 2, this.y + this.s / 2, '#FFD75E', 40); }
      this.api.sync(); this.api.save(); if (this.goal && this.top >= this.goal) { this.st.confetti(); return this.finish({ score: this.sc }, 900); }
      if (!this.goal && this.top === 11 && !this.go) { this.go = 1; this.st.confetti(); this.sfx('win'); }
      if (!alive(this.g, this.n)) this.fail({ score: this.sc, key: this.n === 5 ? 'score5' : 'score', pts: this.goal ? 0 : [8, 9, 10, 11, 12].filter((q) => this.top >= q + (this.n === 5 ? 2 : 0)).length, revive: this.rv ? null : () => { this.rv = 1; this.hist = []; const o = this.g.map((v, i) => [v, i]).sort((a, b) => a[0] - b[0]).slice(0, Math.ceil(this.n * 1.5)); for (const [, i] of o) this.g[i] = 0; this.alive(); this.api.save(); } }, 900); this.kick();
    }
  }
  WP.def({ id: 'merge', col: '#6B4E9B', diff: ['four', 'five'], pts: [1, 1], endless: 1, daily: () => 'four', goal: (d) => [7, 8, 8, 8, 9, 9, 9][d], make: Merge });
})();
