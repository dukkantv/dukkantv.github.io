/* Mayın Tarlası: tahmin gerektirmez. Üretici, her tahtayı mantıkla çözülene kadar düzeltir. */
'use strict';
(function () {
  const LV = { easy: [8, 11, 13], medium: [10, 14, 24], hard: [12, 17, 40], expert: [14, 20, 62] };
  const nbr = (w, h) => WP.range(w * h).map((i) => { const x = i % w, y = (i / w) | 0, o = []; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) if ((a || b) && x + a >= 0 && x + a < w && y + b >= 0 && y + b < h) o.push((y + b) * w + x + a); return o; });
  const nums = (m, nb) => { const n = new Int8Array(m.length); for (let i = 0; i < m.length; i++) if (m[i]) for (const j of nb[i]) n[j]++; return n; };
  /* st: 0 kapalı, 1 açık, 2 kesin mayın. Mantıkla ilerler; takılırsa ok:false. one:true ise ilk güvenli hücreyi döner */
  function solve(m, nb, num, st, total, one) {
    const N = m.length; let left = 0, known = 0; for (let i = 0; i < N; i++) { if (st[i] === 0) left++; if (st[i] === 2) known++; }
    const open = (i) => { const q = [i]; while (q.length) { const k = q.pop(); if (st[k] === 1) continue; st[k] = 1; left--; if (!num[k]) for (const j of nb[k]) if (st[j] === 0) q.push(j); } };
    for (;;) {
      let ch = false; const cons = [];
      for (let i = 0; i < N; i++) { if (st[i] !== 1 || !num[i]) continue; const u = []; let k = num[i]; for (const j of nb[i]) if (st[j] === 0) u.push(j); else if (st[j] === 2) k--; if (!u.length) continue; if (k === 0) { if (one) return { safe: u[0], by: [i] }; for (const j of u) if (st[j] === 0) open(j); ch = true; } else if (k === u.length) { for (const j of u) { st[j] = 2; left--; known++; } ch = true; } else cons.push([u, k, i]); }
      if (ch) continue; if (!left) return { ok: true };
      const at = {}; cons.forEach((c, q) => c[0].forEach((j) => (at[j] = at[j] || []).push(q)));
      outer: for (let a = 0; a < cons.length; a++) { const A = cons[a][0], ka = cons[a][1], seen = new Set(); for (const j of A) for (const b of at[j]) { if (b === a || seen.has(b)) continue; seen.add(b); const B = cons[b][0], kb = cons[b][1], bo = B.filter((q) => !A.includes(q)); if (kb - ka === bo.length) { const ao = A.filter((q) => !B.includes(q)); if (!bo.length && !ao.length) continue; if (one && ao.length) return { safe: ao[0], by: [cons[a][2], cons[b][2]] }; for (const q of bo) if (st[q] === 0) { st[q] = 2; left--; known++; } for (const q of ao) if (st[q] === 0) open(q); ch = true; break outer; } } }
      if (ch) continue;
      if (known === total) { for (let i = 0; i < N; i++) if (st[i] === 0) { if (one) return { safe: i, by: [] }; open(i); } return { ok: true }; }
      if (total - known === left) return { ok: true };
      return { ok: false, left };
    }
  }
  function make(seed, lvl, start) {
    const [w, h, k] = LV[lvl], N = w * h, nb = nbr(w, h), r = WP.rng(seed), keep = new Set([start, ...nb[start]]); let tries = 0;
    for (let g = 0; g < 60; g++) {
      const m = new Uint8Array(N), cells = r.shuffle(WP.range(N).filter((i) => !keep.has(i))); for (let i = 0; i < k; i++) m[cells[i]] = 1;
      for (let f = 0; f < 90; f++) {
        tries++; const num = nums(m, nb), st = new Uint8Array(N); let q = [start]; while (q.length) { const c = q.pop(); if (st[c]) continue; st[c] = 1; if (!num[c]) for (const j of nb[c]) if (!st[j]) q.push(j); }
        const res = solve(m, nb, num, st, k); if (res.ok) return { w, h, k, m, num, nb, tries };
        const fr = [], inn = []; for (let i = 0; i < N; i++) if (st[i] === 0) { const t = nb[i].some((j) => st[j] === 1); if (m[i]) { if (t) fr.push(i); } else if (!t) inn.push(i); }
        if (!fr.length) break; let to = inn.length ? r.pick(inn) : -1; if (to < 0) { const o = []; for (let i = 0; i < N; i++) if (!m[i] && !keep.has(i) && st[i] !== 2) o.push(i); to = r.pick(o); } m[r.pick(fr)] = 0; m[to] = 1;
      }
    }
    return null;
  }
  WP.logic.mines = { LV, make, solve, nbr, nums };

  const NC = ['', '#1c5fb8', '#23875a', '#d9293a', '#5B3A9E', '#9A3B12', '#0E7C86', '#17233f', '#5d6b88'], ND = ['', '#7db2ff', '#5fd09a', '#ff7b86', '#c3a0ff', '#ffab7a', '#62d9e2', '#eef3fc', '#9fb0cf'];
  class Mines extends WP.Game {
    constructor(api, o) {
      super(api, o); const s = o.state, [w, h, k] = LV[o.lvl]; this.w = w; this.h = h; this.k = k; this.nb = nbr(w, h); this.op = {}; this.fl = false;
      if (s) { this.m = s.m ? Uint8Array.from(s.m, Number) : null; this.s = Uint8Array.from(s.s, Number); this.rv = s.r || 0; if (this.m) this.num = nums(this.m, this.nb); }
      else { this.s = new Uint8Array(w * h); this.m = null; this.rv = 0; if (o.daily) { const c = (h >> 1) * w + (w >> 1); this.lay(c); this.reveal(c, 1); } }
    }
    lay(i) { const p = make(this.o.seed, this.o.lvl, i); this.m = p.m; this.num = p.num; }
    save() { return { m: this.m ? Array.from(this.m).join('') : '', s: Array.from(this.s).join(''), r: this.rv }; }
    flags() { let n = 0; for (const v of this.s) if (v === 2) n++; return n; }
    hud() { return [{ k: 'mines', v: this.k - this.flags() }]; }
    tools() { return [{ id: 'mode', lb: this.fl ? 'tFlag' : 'tOpen', ico: this.fl ? 'flag' : 'dig', on: this.fl, off: this.lock, run: () => { this.fl = !this.fl; this.sfx('tap'); this.kick(); } }, { id: 'hint', ico: 'bulb', cost: 15, free: 1, off: this.lock, run: () => this.hint() }]; }
    layout(W, H) { this.c = Math.min((W - 16) / this.w, (H - 16) / this.h, 52); this.x = (W - this.c * this.w) / 2; this.y = Math.max(8, (H - this.c * this.h) * 0.45); }
    draw(c, now) {
      const G = WP.g, P = WP.P(), dk = WP.isDark(), { x, y, w, h } = this, z = this.c, col = dk ? ND : NC; let busy = false; G.box(c, x - 4, y - 4, z * w + 8, z * h + 8, 9, dk ? '#0f1830' : '#33465F');
      const up = dk ? '#40557d' : '#C9D8EA', hi = dk ? '#50689a' : '#EAF2FB', lo = dk ? '#2c3d60' : '#93A9C4';
      for (let i = 0; i < w * h; i++) {
        const a = x + (i % w) * z, b = y + ((i / w) | 0) * z, s = this.s[i]; let k = 1; if (this.op[i] !== undefined) { k = (now - this.op[i]) / 170; if (k >= 1) { delete this.op[i]; k = 1; } else { busy = true; if (k < 0) k = 0; } }
        if (s === 1) { c.fillStyle = P.paper; c.fillRect(a + 0.5, b + 0.5, z - 1, z - 1); if (this.m[i]) { c.fillStyle = P.red; c.fillRect(a + 0.5, b + 0.5, z - 1, z - 1); this.mine(c, a + z / 2, b + z / 2, z * 0.3, '#fff'); } else if (this.num[i]) G.txt(c, String(this.num[i]), a + z / 2, b + z / 2, z * 0.64, col[this.num[i]], { w: 700 }); }
        if (s !== 1 || k < 1) { const q = s === 1 ? 1 - k : 1, m = (z * (1 - q)) / 2; c.globalAlpha = q; G.box(c, a + 0.8 + m, b + 0.8 + m, (z - 1.6) * q, (z - 1.6) * q, 4, lo); G.box(c, a + 0.8 + m, b + 0.8 + m, (z - 1.6) * q, (z - 1.6) * q - z * 0.09, 4, this.pr === i ? P.gold : hi); G.box(c, a + 1.6 + m, b + 2 + m, (z - 3.2) * q, (z - 3.2) * q - z * 0.09, 3, this.pr === i ? P.gold : up); c.globalAlpha = 1;
          if (s === 2) { const f = this.fp && this.fp.i === i ? Math.min(1, (now - this.fp.t) / 200) : 1; if (f < 1) busy = true; const e = WP.ease.back(f), X = a + z / 2, Y = b + z * 0.46; G.line(c, X - z * 0.13, Y - z * 0.27 * e, X - z * 0.13, Y + z * 0.28, dk ? '#eef3fc' : '#17233f', z * 0.075); G.poly(c, [X - z * 0.13, Y - z * 0.3 * e, X + z * 0.27 * e, Y - z * 0.1 * e, X - z * 0.13, Y + z * 0.08], P.red); }
          if (this.show && this.m[i] && s === 0) this.mine(c, a + z / 2, b + z * 0.46, z * 0.26, dk ? '#eef3fc' : '#17233f'); if (this.show && !this.m[i] && s === 2) G.cross(c, a + z / 2, b + z * 0.46, z * 0.24, '#17233f', 2.5); }
      }
      if (this.hl && now < this.hl.t) { busy = true; c.lineWidth = 3; c.strokeStyle = P.gold; for (const i of this.hl.a) c.strokeRect(x + (i % w) * z + 1.5, y + ((i / w) | 0) * z + 1.5, z - 3, z - 3); }
      return busy;
    }
    mine(c, x, y, r, k) { const G = WP.g; for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 4; G.line(c, x - Math.cos(a) * r * 1.3, y - Math.sin(a) * r * 1.3, x + Math.cos(a) * r * 1.3, y + Math.sin(a) * r * 1.3, k, r * 0.26); } G.disc(c, x, y, r, k); G.disc(c, x - r * 0.3, y - r * 0.3, r * 0.22, 'rgba(255,255,255,.6)'); }
    cell(px, py) { const a = Math.floor((px - this.x) / this.c), b = Math.floor((py - this.y) / this.c); return a < 0 || b < 0 || a >= this.w || b >= this.h ? -1 : b * this.w + a; }
    down(px, py) { if (this.lock) return; const i = this.cell(px, py); this.pr = i; this.pd = [px, py]; if (i < 0) return; this.lp = setTimeout(() => { this.lp = 0; if (this.pr === i && this.s[i] !== 1) { this.pr = -1; this.flag(i); } }, 330); this.kick(); }
    move(px, py) { if (this.pr >= 0 && Math.hypot(px - this.pd[0], py - this.pd[1]) > this.c * 0.8) { clearTimeout(this.lp); this.pr = -1; this.kick(); } }
    up(px, py, cancel) { clearTimeout(this.lp); const i = this.pr; this.pr = -1; this.kick(); if (cancel || i < 0 || this.lock) return; if (this.s[i] === 1) return this.chord(i); if (this.fl && this.m) return this.flag(i); if (this.s[i] === 2) return this.flag(i); this.open(i); }
    flag(i) { this.s[i] = this.s[i] === 2 ? 0 : 2; this.fp = { i, t: performance.now() }; this.sfx('pick'); WP.vib(20); this.api.sync(); this.api.save(); this.kick(); }
    open(i) { if (!this.m) this.lay(i); if (this.m[i]) return this.bang(i); this.reveal(i); this.after(); }
    reveal(i, quiet) { const q = [[i, 0]], now = performance.now(), sn = new Set([i]); let n = 0; while (q.length) { const [k, d] = q.shift(); if (this.s[k] === 1 || (this.s[k] === 2 && k !== i)) continue; this.s[k] = 1; if (!quiet) this.op[k] = now + d * 24; n++; if (!this.num[k]) for (const j of this.nb[k]) if (!sn.has(j)) { sn.add(j); q.push([j, d + 1]); } } if (!quiet) { this.sfx(n > 6 ? 'slide' : 'tap'); WP.vib(6); } }
    chord(i) { const n = this.num[i]; if (!n) return; const f = this.nb[i].filter((j) => this.s[j] === 2).length, u = this.nb[i].filter((j) => this.s[j] === 0); if (!u.length) return; if (f !== n) { this.hl = { a: u, t: performance.now() + 380 }; this.kick(); return; } const b = u.find((j) => this.m[j]); if (b !== undefined) return this.bang(b); u.forEach((j) => this.reveal(j)); this.after(); }
    after() { this.api.sync(); this.api.save(); this.kick(); for (let i = 0; i < this.s.length; i++) if (!this.m[i] && this.s[i] !== 1) return; for (let i = 0; i < this.s.length; i++) if (this.m[i]) this.s[i] = 2; this.st.confetti(); this.finish({ perfect: !this.rv }, 900); }
    bang(i) { this.s[i] = 1; this.show = true; this.sfx('boom'); WP.vib([60, 40, 90]); this.st.shake(420); const a = this.x + (i % this.w + 0.5) * this.c, b = this.y + (((i / this.w) | 0) + 0.5) * this.c; this.st.burst(a, b, ['#d9293a', '#F2B418', '#17233f'], 26, { v: 240 }); this.fail({ revive: () => { this.s[i] = 2; this.show = false; this.rv = 1; this.alive(); this.api.save(); } }, 1100); this.kick(); }
    hint() {
      if (!this.m) return false; for (let i = 0; i < this.s.length; i++) if (this.s[i] === 2 && !this.m[i]) { this.s[i] = 0; this.fp = null; this.api.toast(WP.t('mi_wrong')); this.hl = { a: [i], t: performance.now() + 2200 }; this.kick(); this.api.sync(); this.api.save(); return; }
      const st = Uint8Array.from(this.s), q = solve(this.m, this.nb, this.num, st, this.k, true); let i = q.safe; if (i === undefined) { const c = []; for (let k = 0; k < st.length; k++) if (!this.m[k] && this.s[k] !== 1) c.push(k); i = c.find((k) => this.nb[k].some((j) => this.s[j] === 1)); if (i === undefined) i = c[0]; } if (i === undefined) return false; this.reveal(i); this.hl = { a: [i, ...(q.by || [])], t: performance.now() + 2200 }; this.after();
    }
  }
  WP.def({ id: 'mines', col: '#4D6480', diff: ['easy', 'medium', 'hard', 'expert'], pts: [1, 1, 2, 3], daily: (d) => ['easy', 'easy', 'easy', 'medium', 'medium', 'medium', 'hard'][d], make: Mines });
})();
