/* Sudoku: her bulmacanın tek çözümü vardır; zorluk, insanın kullandığı tekniklere göre ölçülür. */
'use strict';
(function () {
  const R = (i) => (i / 9) | 0, C = (i) => i % 9, B = (i) => ((R(i) / 3) | 0) * 3 + ((C(i) / 3) | 0);
  const UN = []; for (let u = 0; u < 9; u++) { UN.push(WP.range(9).map((k) => u * 9 + k)); } for (let u = 0; u < 9; u++) UN.push(WP.range(9).map((k) => k * 9 + u)); for (let u = 0; u < 9; u++) UN.push(WP.range(81).filter((i) => B(i) === u));
  const PEER = WP.range(81).map((i) => WP.range(81).filter((j) => j !== i && (R(i) === R(j) || C(i) === C(j) || B(i) === B(j))));
  const pop = (m) => { let n = 0; while (m) { m &= m - 1; n++; } return n; }, low = (m) => 31 - Math.clz32(m & -m);

  function solve(g, lim, rnd) {
    const a = Array.from(g), rm = new Uint16Array(9), cm = new Uint16Array(9), bm = new Uint16Array(9), em = [];
    for (let i = 0; i < 81; i++) { const v = a[i]; if (v) { const b = 1 << v; if ((rm[R(i)] | cm[C(i)] | bm[B(i)]) & b) return { n: 0 }; rm[R(i)] |= b; cm[C(i)] |= b; bm[B(i)] |= b; } else em.push(i); }
    let n = 0, sol = null, steps = 0;
    const rec = (k) => {
      if (k === em.length) { n++; if (!sol) sol = a.slice(); return n >= lim; }
      if (++steps > 60000) return true;
      let bj = -1, bc = 10, bk = 0;
      for (let j = k; j < em.length; j++) { const i = em[j], m = ~(rm[R(i)] | cm[C(i)] | bm[B(i)]) & 1022, q = pop(m); if (q < bc) { bc = q; bj = j; bk = m; if (q < 2) break; } }
      if (!bc) return false;
      const t = em[k]; em[k] = em[bj]; em[bj] = t; const i = em[k], ds = []; let m = bk; while (m) { ds.push(low(m)); m &= m - 1; } if (rnd) rnd.shuffle(ds);
      for (const d of ds) { const b = 1 << d; a[i] = d; rm[R(i)] |= b; cm[C(i)] |= b; bm[B(i)] |= b; if (rec(k + 1)) return true; rm[R(i)] &= ~b; cm[C(i)] &= ~b; bm[B(i)] &= ~b; a[i] = 0; }
      em[bj] = em[k]; em[k] = t; return false;
    };
    rec(0); return { n: steps > 60000 ? lim : n, sol };
  }
  const cands = (g) => { const m = new Uint16Array(81); for (let i = 0; i < 81; i++) { if (g[i]) continue; let k = 1022; for (const p of PEER[i]) if (g[p]) k &= ~(1 << g[p]); m[i] = k; } return m; };
  /* insan gibi bir sonraki adım: 'naked' tek aday, 'hidden' birimde tek yer */
  function step(g, m) {
    m = m || cands(g);
    for (let i = 0; i < 81; i++) if (!g[i] && pop(m[i]) === 1) return { i, d: low(m[i]), k: 'naked' };
    for (const u of [2, 0, 1]) for (let q = 0; q < 9; q++) { const un = UN[u * 9 + q]; for (let d = 1; d < 10; d++) { let c = -1, n = 0; for (const i of un) if (!g[i] && m[i] & (1 << d)) { n++; c = i; if (n > 1) break; } if (n === 1) return { i: c, d, k: ['row', 'col', 'box'][u], u: u * 9 + q }; } }
    return null;
  }
  /* zorluk: 1 yalnız kutu/tek aday, 2 satır-sütun tekleri, 3 kilitli aday, 4 çift, 5 üçlü/X-wing, 9 daha ileri */
  function rate(g0) {
    const g = Array.from(g0), m = cands(g); let left = g.filter((v) => !v).length, top = 1;
    const place = (i, d) => { g[i] = d; m[i] = 0; left--; for (const p of PEER[i]) m[p] &= ~(1 << d); };
    while (left) {
      const s = step(g, m); if (s) { if (s.k === 'row' || s.k === 'col') top = Math.max(top, 2); place(s.i, s.d); continue; }
      let hit = 0;
      for (let b = 18; b < 27 && !hit; b++) for (let d = 1; d < 10 && !hit; d++) {
        const c = UN[b].filter((i) => m[i] & (1 << d)); if (c.length < 2) continue;
        for (const f of [R, C]) if (c.every((i) => f(i) === f(c[0]))) { const un = UN[(f === C ? 9 : 0) + f(c[0])]; for (const i of un) if (B(i) !== b - 18 && m[i] & (1 << d)) { m[i] &= ~(1 << d); hit = 3; } }
      }
      for (let u = 0; u < 18 && !hit; u++) for (let d = 1; d < 10 && !hit; d++) { const c = UN[u].filter((i) => m[i] & (1 << d)); if (c.length > 1 && c.every((i) => B(i) === B(c[0]))) for (const i of UN[18 + B(c[0])]) if (!UN[u].includes(i) && m[i] & (1 << d)) { m[i] &= ~(1 << d); hit = 3; } }
      for (let u = 0; u < 27 && !hit; u++) {
        const e = UN[u].filter((i) => !g[i]);
        for (let x = 0; x < e.length && !hit; x++) for (let y = x + 1; y < e.length && !hit; y++) { const k = m[e[x]] | m[e[y]]; if (pop(k) === 2) for (const i of e) if (i !== e[x] && i !== e[y] && m[i] & k) { m[i] &= ~k; hit = 4; } }
        for (let a = 1; a < 10 && !hit; a++) for (let b = a + 1; b < 10 && !hit; b++) { const k = (1 << a) | (1 << b), c = e.filter((i) => m[i] & k); if (c.length === 2 && e.filter((i) => m[i] & (1 << a)).length === 2 && e.filter((i) => m[i] & (1 << b)).length === 2) for (const i of c) if (m[i] & ~k) { m[i] &= k; hit = 4; } }
      }
      for (let u = 0; u < 27 && !hit; u++) { const e = UN[u].filter((i) => !g[i]); for (let x = 0; x < e.length && !hit; x++) for (let y = x + 1; y < e.length && !hit; y++) for (let z = y + 1; z < e.length && !hit; z++) { const k = m[e[x]] | m[e[y]] | m[e[z]]; if (pop(k) === 3) for (const i of e) if (i !== e[x] && i !== e[y] && i !== e[z] && m[i] & k) { m[i] &= ~k; hit = 5; } } }
      for (let d = 1; d < 10 && !hit; d++) for (const o of [0, 9]) for (let a = 0; a < 9 && !hit; a++) for (let b = a + 1; b < 9 && !hit; b++) { const ca = WP.range(9).filter((k) => m[UN[o + a][k]] & (1 << d)), cb = WP.range(9).filter((k) => m[UN[o + b][k]] & (1 << d)); if (ca.length === 2 && cb.length === 2 && ca[0] === cb[0] && ca[1] === cb[1]) for (let r = 0; r < 9; r++) if (r !== a && r !== b) for (const k of ca) { const i = UN[o + r][k]; if (m[i] & (1 << d)) { m[i] &= ~(1 << d); hit = 5; } } }
      if (!hit) return 9;
      top = Math.max(top, hit);
    }
    return top;
  }
  const SPEC = { easy: { lo: 38, max: 1 }, medium: { lo: 32, max: 2 }, hard: { lo: 27, min: 3, max: 4 }, expert: { lo: 24, min: 4, max: 5 } };
  function make(seed, lvl) {
    const r = WP.rng(seed), sp = SPEC[lvl]; let best = null, bs = 1e9;
    for (let t = 0; t < 40; t++) {
      const full = solve(new Array(81).fill(0), 1, r).sol, g = full.slice(), ord = r.shuffle(WP.range(41)); let n = 81;
      for (const i of ord) { if (n <= sp.lo) break; const j = 80 - i, a = g[i], b = g[j]; g[i] = g[j] = 0; if (solve(g, 2).n !== 1) { g[i] = a; g[j] = b; } else n -= i === j ? 1 : 2; }
      const q = rate(g), off = (sp.min && q < sp.min ? sp.min - q : 0) + (q > sp.max ? q - sp.max : 0);
      if (off < bs) { bs = off; best = { g, sol: full, q, n }; } if (!off) break;
    }
    return best;
  }
  WP.logic.sudoku = { make, solve, step, rate, cands };

  class Sudoku extends WP.Game {
    constructor(api, o) {
      super(api, o); const s = o.state;
      if (s) { this.g0 = s.a.split('').map(Number); this.sol = s.b.split('').map(Number); this.v = s.c.split('').map(Number); this.nt = s.n; this.bad = s.m; }
      else { const p = make(o.seed, o.lvl); this.g0 = p.g; this.sol = p.sol; this.v = p.g.slice(); this.nt = new Array(81).fill(0); this.bad = 0; }
      this.sel = -1; this.pen = false; this.dig = 0; this.pop = {}; this.wave = {}; this.hintMsg = null;
    }
    save() { return { a: this.g0.join(''), b: this.sol.join(''), c: this.v.join(''), n: this.nt, m: this.bad }; }
    hud() { return [{ k: 'lives', v: 3 - this.bad, max: 3 }]; }
    tools() {
      return [
        this.undoTool(() => { const h = this.hist.pop(); this.v = h.v; this.nt = h.n; this.sel = h.s; this.kick(); }),
        { id: 'erase', ico: 'erase', off: this.lock, run: () => { const i = this.sel; if (i < 0 || this.g0[i] || (!this.v[i] && !this.nt[i])) return false; this.mem(); this.v[i] = 0; this.nt[i] = 0; this.sfx('tap'); this.kick(); this.api.save(); } },
        { id: 'pencil', ico: 'pencil', on: this.pen, off: this.lock, run: () => { this.pen = !this.pen; this.kick(); } },
        { id: 'hint', ico: 'bulb', cost: 15, free: 1, off: this.lock, run: () => this.hint() }
      ];
    }
    mem() { this.push({ v: this.v.slice(), n: this.nt.slice(), s: this.sel }); }
    layout(w, h) {
      const pad = 10, dh = Math.min(66, h * 0.13); this.s = Math.min(w - pad * 2, h - dh - 26, 620); this.x = (w - this.s) / 2; const free = h - this.s - dh; this.y = Math.max(6, free * 0.32); this.cs = this.s / 9; this.py = this.y + this.s + Math.min(26, free * 0.34); this.ph = dh; this.pw = Math.min(w - 12, 640) / 9; this.px = (w - this.pw * 9) / 2;
    }
    left(d) { let n = 9; for (let i = 0; i < 81; i++) if (this.v[i] === d && this.sol[i] === d) n--; return n; }
    draw(c, now) {
      const P = WP.P(), G = WP.g, { x, y, cs, s } = this, v = this.v, sel = this.sel, sd = this.dig || (sel >= 0 ? v[sel] : 0); let busy = false;
      G.box(c, x - 5, y - 5, s + 10, s + 10, 14, P.paper);
      for (let i = 0; i < 81; i++) {
        const cx = x + C(i) * cs, cy = y + R(i) * cs; let f = null;
        if (sel >= 0 && (R(i) === R(sel) || C(i) === C(sel) || B(i) === B(sel))) f = P.tint;
        if (sd && v[i] === sd) f = P.tint2; if (i === sel) f = WP.isDark() ? '#3c5a94' : '#b9d5fb';
        if (this.hl && this.hl.u && this.hl.u.includes(i) && now < this.hl.t) { f = G.mix(P.paper, P.gold, 0.28); busy = true; }
        const wv = this.wave[i]; if (wv !== undefined) { const k = (now - wv) / 420; if (k >= 1) delete this.wave[i]; else { busy = true; if (k > 0) f = G.mix(f || P.paper, P.gold, 0.65 * Math.sin(k * Math.PI)); } }
        if (f) { c.fillStyle = f; c.fillRect(cx, cy, cs + 0.5, cs + 0.5); }
      }
      c.lineCap = 'butt';
      for (let k = 1; k < 9; k++) if (k % 3) { G.line(c, x + k * cs, y, x + k * cs, y + s, P.line, 1); G.line(c, x, y + k * cs, x + s, y + k * cs, P.line, 1); }
      for (const k of [3, 6]) { G.line(c, x + k * cs, y, x + k * cs, y + s, P.ink, 2); G.line(c, x, y + k * cs, x + s, y + k * cs, P.ink, 2); }
      G.rr(c, x - 1, y - 1, s + 2, s + 2, 6); c.strokeStyle = P.ink; c.lineWidth = 2; c.stroke();
      for (let i = 0; i < 81; i++) {
        const cx = x + (C(i) + 0.5) * cs, cy = y + (R(i) + 0.5) * cs;
        if (v[i]) {
          let z = cs * 0.66; const p = this.pop[i]; if (p) { const k = (now - p) / 180; if (k >= 1) delete this.pop[i]; else { z *= 0.6 + 0.4 * WP.ease.back(k); busy = true; } }
          const wrong = v[i] !== this.sol[i]; if (wrong) G.disc(c, cx, cy, cs * 0.42, G.alpha(P.red, 0.16));
          G.txt(c, String(v[i]), cx, cy, z, wrong ? P.red : this.g0[i] ? P.ink : P.blue, { w: this.g0[i] ? 600 : 500 });
        } else if (this.nt[i]) for (let d = 1; d < 10; d++) if (this.nt[i] & (1 << d)) G.txt(c, String(d), cx + (((d - 1) % 3) - 1) * cs * 0.29, cy + (((((d - 1) / 3) | 0) - 1) * cs) * 0.29, cs * 0.27, d === sd ? P.blue : P.soft, { w: d === sd ? 800 : 500 });
      }
      for (let d = 1; d < 10; d++) {
        const px = this.px + (d - 1) * this.pw, n = this.left(d), on = this.dig === d;
        G.box(c, px + 2.5, this.py, this.pw - 5, this.ph, 11, on ? P.gold : n ? P.paper : G.alpha('#ffffff', 0.18));
        if (n) { G.txt(c, String(d), px + this.pw / 2, this.py + this.ph * 0.4, Math.min(this.pw * 0.78, this.ph * 0.56), on ? '#17233f' : this.pen ? P.soft : P.blue, { w: 600 }); G.txt(c, String(n), px + this.pw / 2, this.py + this.ph * 0.81, 12, on ? '#17233f' : P.soft, { w: 500 }); }
      }
      return busy;
    }
    down(px, py) {
      if (this.lock) return;
      if (py >= this.py - 6 && py <= this.py + this.ph + 10) { const d = Math.floor((px - this.px) / this.pw) + 1; if (d >= 1 && d <= 9) { this.hold = setTimeout(() => { this.hold = 0; this.dig = this.dig === d ? 0 : d; this.sel = -1; WP.vib(15); this.kick(); }, 380); this.hd = d; } return; }
      const cx = Math.floor((px - this.x) / this.cs), cy = Math.floor((py - this.y) / this.cs);
      if (cx < 0 || cy < 0 || cx > 8 || cy > 8) { this.sel = -1; this.kick(); return; }
      const i = cy * 9 + cx; this.sel = i; if (this.dig && !this.g0[i]) this.enter(this.dig); else this.sfx('tap'); this.kick();
    }
    up(x, y, cancel) {
      if (!this.hold) return; clearTimeout(this.hold); this.hold = 0; if (cancel) return; const d = this.hd;
      if (this.dig) { this.dig = this.dig === d ? 0 : d; this.kick(); return; }
      if (this.sel >= 0 && !this.g0[this.sel]) this.enter(d); else { this.dig = d; this.sel = -1; this.sfx('tap'); this.kick(); }
    }
    enter(d) {
      const i = this.sel; if (this.g0[i] || (this.v[i] && this.v[i] === this.sol[i])) return;
      if (this.pen) { if (this.v[i]) return; this.mem(); this.nt[i] ^= 1 << d; this.sfx('tap'); this.kick(); this.api.save(); return; }
      if (!this.left(d) && this.v[i] !== d) return;
      this.mem(); if (this.v[i] === d) { this.v[i] = 0; this.kick(); return; }
      this.v[i] = d; this.pop[i] = performance.now();
      if (d !== this.sol[i]) { this.bad++; this.sfx('err'); WP.vib(60); this.st.shake(); this.api.sync(); if (this.bad >= 3) this.fail({ revive: () => { this.bad = 2; for (let k = 0; k < 81; k++) if (this.v[k] !== this.sol[k]) this.v[k] = 0; this.hist = []; this.alive(); } }); }
      else this.good(i, d);
      this.kick(); this.api.save();
    }
    good(i, d) {
      this.nt[i] = 0; for (const p of PEER[i]) this.nt[p] &= ~(1 << d); this.sfx('put'); WP.vib(8);
      const now = performance.now(); let n = 0;
      for (const u of [R(i), 9 + C(i), 18 + B(i)]) if (UN[u].every((k) => this.v[k] === this.sol[k])) { n++; UN[u].forEach((k) => { this.wave[k] = now + 40 * (Math.abs(R(k) - R(i)) + Math.abs(C(k) - C(i))); }); }
      if (n) this.sfx('clear', n); if (this.dig && !this.left(this.dig)) this.dig = 0; this.api.sync();
      if (this.v.every((x, k) => x === this.sol[k])) { for (let k = 0; k < 81; k++) this.wave[k] = now + 45 * (R(k) + C(k)); this.st.confetti(); this.finish({ perfect: !this.bad }, 1100); }
    }
    hint() {
      const g = this.v.map((x, i) => (x === this.sol[i] ? x : 0)), s = step(g) || (this.sel >= 0 && !g[this.sel] ? { i: this.sel, d: this.sol[this.sel] } : (() => { const i = g.findIndex((x) => !x); return i < 0 ? null : { i, d: this.sol[i] }; })());
      if (!s) return false; this.mem(); this.sel = s.i; this.v[s.i] = s.d; this.pop[s.i] = performance.now();
      if (s.k && s.k !== 'naked') { this.hl = { u: UN[s.u], t: performance.now() + 2600 }; }
      this.api.toast(s.k ? WP.t('su_' + s.k, { d: s.d }) : WP.t('su_reveal', { d: s.d })); this.good(s.i, s.d); this.kick(); this.api.save();
    }
  }
  WP.def({ id: 'sudoku', col: '#16808A', diff: ['easy', 'medium', 'hard', 'expert'], pts: [1, 1, 2, 3], daily: (d) => ['easy', 'easy', 'medium', 'medium', 'medium', 'hard', 'hard'][d], make: Sudoku });
})();
