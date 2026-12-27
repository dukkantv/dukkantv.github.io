/* Rotalar: aynı renkteki şehirleri bağla, haritada boş kare kalmasın. */
'use strict';
(function () {
  const adj = (n, a, b) => { const d = Math.abs(a - b); return d === n || (d === 1 && ((a / n) | 0) === ((b / n) | 0)); };
  function ham(n, r) { let p = []; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) p.push(y * n + (y % 2 ? n - 1 - x : x)); const N = n * n; for (let t = 0; t < N * 14; t++) { if (r() < 0.5) p.reverse(); const e = p[N - 1], x = e % n, y = (e / n) | 0, o = []; if (x) o.push(e - 1); if (x < n - 1) o.push(e + 1); if (y) o.push(e - n); if (y < n - 1) o.push(e + n); const q = r.pick(o), j = p.indexOf(q); if (j >= N - 2) continue; const a = p.slice(0, j + 1), b = p.slice(j + 1).reverse(); p = a.concat(b); } return p; }
  function make(seed, n, k) {
    const r = WP.rng(seed), N = n * n; let best = null, bs = 1e9;
    for (let t = 0; t < 26; t++) {
      const p = ham(n, r); for (let c = 0; c < 8; c++) {
        const mn = n > 6 ? 4 : 3, L = new Array(k).fill(mn); let left = N - k * mn; const mx = Math.ceil((N / k) * 1.9); while (left > 0) { const i = r.int(k); if (L[i] < mx) { L[i]++; left--; } }
        const seg = []; let q = 0; for (const l of L) { seg.push(p.slice(q, q + l)); q += l; } let s = 0;
        for (const g of seg) { for (let i = 0; i < g.length; i++) for (let j = i + 2; j < g.length; j++) if (adj(n, g[i], g[j])) s += j === i + 3 ? 1.5 : 3; if (adj(n, g[0], g[g.length - 1])) s += 8; let turn = 0; for (let i = 2; i < g.length; i++) if (g[i] - g[i - 1] !== g[i - 1] - g[i - 2]) turn++; if (!turn) s += 1.2; }
        if (s < bs) { bs = s; best = seg; }
      } if (bs <= 1) break;
    } return { n, seg: r.shuffle(best), score: bs };
  }
  const size = (l) => { const s = l <= 2 ? 5 : l <= 8 ? [5, 6][l % 2] : l <= 20 ? [6, 6, 7][l % 3] : l <= 45 ? [6, 7, 7, 8][l % 4] : l <= 90 ? [7, 8, 8][l % 3] : [8, 9, 7, 9][l % 4]; return [s, { 5: 4, 6: 5, 7: 6, 8: 7, 9: 9 }[s] + (l % 5 === 0 ? 1 : 0)]; };
  WP.logic.routes = { make, size, adj };

  class Routes extends WP.Game {
    constructor(api, o) {
      super(api, o); const [n, k] = o.daily ? { easy: [6, 5], medium: [7, 7], hard: [8, 8] }[o.lvl] : size(o.n), p = make(o.seed, n, k); this.n = n; this.seg = p.seg; this.k = p.seg.length; this.dot = {}; p.seg.forEach((g, i) => { this.dot[g[0]] = i; this.dot[g[g.length - 1]] = i; });
      const s = o.state; this.p = s ? s.p.map((q) => q.slice()) : WP.range(this.k).map(() => []); this.lk = s ? s.l : []; this.cur = -1; this.glow = {}; this.told = 0;
    }
    save() { return { p: this.p, l: this.lk }; }
    ends(i) { const g = this.seg[i]; return [g[0], g[g.length - 1]]; }
    full(i) { const q = this.p[i], [a, b] = this.ends(i); return q.length > 1 && ((q[0] === a && q[q.length - 1] === b) || (q[0] === b && q[q.length - 1] === a)); }
    fill() { const s = new Set(); this.p.forEach((q) => q.forEach((c) => s.add(c))); return s.size; }
    hud() { return [{ k: 'pairs', v: WP.range(this.k).filter((i) => this.full(i)).length, max: this.k }, { k: 'fill', v: Math.round((this.fill() / (this.n * this.n)) * 100) }]; }
    tools() { return [this.undoTool(() => { this.p = this.hist.pop().p; this.kick(); }), { id: 'again', ico: 'again', off: this.lock || !this.p.some((q, i) => q.length && !this.lk.includes(i)), run: () => { this.push({ p: this.p.map((q) => q.slice()) }); this.p = this.p.map((q, i) => (this.lk.includes(i) ? q : [])); this.sfx('slide'); this.kick(); this.api.save(); } }, { id: 'hint', ico: 'bulb', cost: 15, free: 1, off: this.lock, run: () => this.hint() }]; }
    layout(w, h) { this.s = Math.min(w - 20, h - 20, 600); this.x = (w - this.s) / 2; this.y = Math.max(10, (h - this.s) * 0.42); this.c = this.s / this.n; }
    ctr(i) { return [this.x + ((i % this.n) + 0.5) * this.c, this.y + (((i / this.n) | 0) + 0.5) * this.c]; }
    draw(c, now) {
      const G = WP.g, P = WP.P(), { x, y, s, n } = this, z = this.c, dk = WP.isDark(); let busy = false; G.box(c, x - 5, y - 5, s + 10, s + 10, 14, dk ? '#0d1a30' : '#0F5E92'); for (let i = 0; i < n * n; i++) { G.box(c, x + (i % n) * z + 1.2, y + ((i / n) | 0) * z + 1.2, z - 2.4, z - 2.4, 6, dk ? '#1a2a49' : '#F4F9FD'); }
      this.p.forEach((q, i) => { if (!q.length) return; const col = WP.hue[i], f = this.full(i); c.fillStyle = G.alpha(col, dk ? 0.28 : 0.2); for (const k of q) { c.fillRect(x + (k % n) * z + 1.2, y + ((k / n) | 0) * z + 1.2, z - 2.4, z - 2.4); } if (q.length > 1) { c.beginPath(); q.forEach((k, j) => { const [a, b] = this.ctr(k); j ? c.lineTo(a, b) : c.moveTo(a, b); }); c.lineCap = c.lineJoin = 'round'; c.strokeStyle = col; c.lineWidth = z * 0.34; c.stroke(); if (f) { c.setLineDash([z * 0.13, z * 0.17]); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = z * 0.05; c.stroke(); c.setLineDash([]); } } });
      for (const k in this.dot) { const i = this.dot[k], [a, b] = this.ctr(+k); let r = z * 0.33; const g = this.glow[i]; if (g) { const e = Math.max(0, (now - g) / 420); if (e >= 1) delete this.glow[i]; else { busy = true; r *= 1 + 0.22 * Math.sin(e * Math.PI); c.globalAlpha = 1 - e; G.ring(c, a, b, z * (0.35 + 0.4 * e), WP.hue[i], 3); c.globalAlpha = 1; } } G.disc(c, a, b, r, WP.hue[i]); G.disc(c, a, b, r * 0.56, '#ffffff'); if (WP.s.sym) G.txt(c, 'ABCDEFGHIJKLMN'[i], a, b, r * 0.95, '#17233f', { w: 800 }); else G.disc(c, a, b, r * 0.24, WP.hue[i]); }
      if (this.cur >= 0 && this.fp) { G.disc(c, this.fp[0], this.fp[1], z * 0.62, G.alpha(WP.hue[this.cur], 0.22)); } return busy;
    }
    cell(px, py) { const a = Math.floor((px - this.x) / this.c), b = Math.floor((py - this.y) / this.c); return a < 0 || b < 0 || a >= this.n || b >= this.n ? -1 : b * this.n + a; }
    down(px, py) {
      if (this.lock) return; const k = this.cell(px, py); if (k < 0) return; this.fp = [px, py]; this.b4 = { p: this.p.map((q) => q.slice()) }; const d = this.dot[k];
      if (d !== undefined) { if (this.lk.includes(d)) return; this.cur = d; const q = this.p[d]; if (!(q.length && q[q.length - 1] === k && !this.full(d))) this.p[d] = [k]; this.sfx('pick'); WP.vib(6); }
      else { const i = this.p.findIndex((q) => q.includes(k)); if (i < 0 || this.lk.includes(i)) return; this.cur = i; this.p[i] = this.p[i].slice(0, this.p[i].indexOf(k) + 1); this.sfx('pick'); } this.kick();
    }
    move(px, py) {
      if (this.cur < 0) return; this.fp = [px, py]; this.kick(); const k = this.cell(px, py), i = this.cur, q = this.p[i]; if (k < 0) return; let e = q[q.length - 1]; if (k === e) return; const n = this.n; let g = 0;
      while (e !== k && g++ < n * 2) {
        const dx = (k % n) - (e % n), dy = ((k / n) | 0) - ((e / n) | 0), t = [Math.abs(dx) >= Math.abs(dy) ? e + Math.sign(dx) : e + Math.sign(dy) * n]; if (dx && dy) t.push(Math.abs(dx) >= Math.abs(dy) ? e + Math.sign(dy) * n : e + Math.sign(dx)); let ok = false;
        for (const m of t) { const j = q.indexOf(m); if (j >= 0) { q.length = j + 1; ok = true; } else { if (this.full(i)) break; const d = this.dot[m]; if (d !== undefined && d !== i) continue; const o = this.p.findIndex((u, w) => w !== i && u.includes(m)); if (o >= 0) { if (this.lk.includes(o)) continue; this.p[o] = this.p[o].slice(0, this.p[o].indexOf(m)); this.sfx('tap'); } q.push(m); ok = true; } if (ok) { e = m; break; } }
        if (!ok) break; if (this.full(i)) { this.glow[i] = performance.now(); this.sfx('note', Math.min(9, this.hud()[0].v)); WP.vib(14); break; }
      }
    }
    up() { if (this.cur < 0) return; this.cur = -1; this.fp = null; this.p.forEach((q, i) => { if (q.length === 1) this.p[i] = []; }); if (JSON.stringify(this.p) !== JSON.stringify(this.b4.p)) { this.push(this.b4); this.api.save(); } this.check(); this.kick(); }
    check() { this.api.sync(); if (!WP.range(this.k).every((i) => this.full(i))) return; if (this.fill() < this.n * this.n) { if (this.told < 3) { this.told++; this.api.toast(WP.t('ro_fill')); } return; } const now = performance.now(); for (let i = 0; i < this.k; i++) this.glow[i] = now + i * 60; this.st.confetti(); this.finish({}, 900); }
    hint() { const i = WP.range(this.k).find((q) => !this.lk.includes(q) && !(this.full(q) && [...this.p[q]].sort().join() === [...this.seg[q]].sort().join())); if (i === undefined) return false; const g = this.seg[i], s = new Set(g); this.hist = []; this.p = this.p.map((q, k) => { if (k === i) return g.slice(); const j = q.findIndex((c) => s.has(c)); return j < 0 ? q : q.slice(0, j); }); this.p.forEach((q, k) => { if (q.length === 1) this.p[k] = []; }); this.lk.push(i); this.glow[i] = performance.now(); this.sfx('clear', 1); this.api.save(); this.check(); this.kick(); }
  }
  WP.def({ id: 'routes', col: '#1E88C7', prog: 1, pts: [1], daily: (d) => ['easy', 'easy', 'easy', 'medium', 'medium', 'hard', 'hard'][d], make: Routes });
})();
