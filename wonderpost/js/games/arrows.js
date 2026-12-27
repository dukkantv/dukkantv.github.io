/* Oklar: önü boş olan oka dokun, süzülüp çıksın. Üretici okları "çıkış sırasının tersiyle" yerleştirir:
   bu yüzden her bölümün mutlaka bir çözümü vardır. */
'use strict';
(function () {
  const D = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  function make(seed, w, h, len, mask) {
    const r = WP.rng(seed); let best = null;
    for (let t = 0; t < 10; t++) {
      const oc = new Int16Array(w * h).fill(-1), inM = (x, y) => x >= 0 && y >= 0 && x < w && y < h && (!mask || mask[y][x]), free = (x, y) => inM(x, y) && oc[y * w + x] < 0, ar = []; const clear = (x, y, d) => { x += D[d][0]; y += D[d][1]; while (x >= 0 && y >= 0 && x < w && y < h) { if (oc[y * w + x] >= 0) return false; x += D[d][0]; y += D[d][1]; } return true; };
      const cells = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (inM(x, y)) cells.push([x, y, Math.min(x, y, w - 1 - x, h - 1 - y) + r() * 2.2]); cells.sort((a, b) => b[2] - a[2]);
      for (let pass = 0; pass < 3; pass++) for (const [hx, hy] of cells) {
        if (!free(hx, hy)) continue; let got = null;
        for (const d of r.shuffle([0, 1, 2, 3])) {
          if (!clear(hx, hy, d)) continue; const bx = hx - D[d][0], by = hy - D[d][1]; if (!free(bx, by)) continue; const ray = (x, y) => (D[d][0] ? y === hy && (x - hx) * D[d][0] > 0 : x === hx && (y - hy) * D[d][1] > 0), L = pass ? 2 + r.int(2) : r.between(Math.max(3, len - 3), len + 2), c = [[hx, hy], [bx, by]]; let cd = d;
          while (c.length < L) { const [x, y] = c[c.length - 1], o = []; for (let k = 0; k < 4; k++) { const X = x - D[k][0], Y = y - D[k][1]; if (free(X, Y) && !ray(X, Y) && !c.some((q) => q[0] === X && q[1] === Y)) o.push([X, Y, k, k === cd ? 1.6 : 1]); } if (!o.length) break; let s = r() * o.reduce((a, q) => a + q[3], 0), q = o[0]; for (const e of o) { s -= e[3]; if (s <= 0) { q = e; break; } } c.push([q[0], q[1]]); cd = q[2]; }
          if (!got || c.length > got.c.length) got = { c, d }; if (c.length >= L) break;
        }
        if (got) { const i = ar.length; got.c.forEach(([x, y]) => (oc[y * w + x] = i)); ar.push({ c: got.c.slice().reverse(), d: got.d }); }
      }
      const n = ar.reduce((a, q) => a + q.c.length, 0) / cells.length, lv = ar.map(() => 1), B = { w, h, ar }, op = ar.filter((_, i) => exit(B, lv, i).ok).length / ar.length, sc = Math.min(n, 0.9) * 2 - (len > 3 ? op : 0); if (!best || sc > best.sc) best = { ar, f: n, sc }; if (len < 4 && n > 0.93) break;
    } return { w, h, ar: best.ar, f: best.f };
  }
  /* i numaralı ok çıkabilir mi? çıkamazsa önündeki engele kaç hücre kaldığını verir */
  function exit(b, live, i) { const oc = {}; b.ar.forEach((a, k) => { if (live[k]) a.c.forEach(([x, y]) => (oc[y * b.w + x] = k)); }); const a = b.ar[i]; let [x, y] = a.c[a.c.length - 1], n = 0; for (;;) { x += D[a.d][0]; y += D[a.d][1]; if (x < 0 || y < 0 || x >= b.w || y >= b.h) return { ok: true, n }; const k = oc[y * b.w + x]; if (k !== undefined && k !== i) return { ok: false, n, by: k }; n++; } }
  const spec = (l) => { const k = Math.min(1, (l - 1) / 70), w = Math.round(5 + k * 9), h = Math.round(6 + k * 12); return [w, h, Math.round(3 + k * 4)]; };
  function level(l) { const P = WP.logic.nonogram; if (l > 4 && l % 4 === 0 && P) { const big = P.PIC.filter((p) => p.r.length > 5), p = big[(l / 4 + 5) % big.length], z = p.r.length === 10 ? (l > 40 ? 2 : 1.4) : 1, n = Math.round(p.r.length * z), m = WP.range(n).map((y) => WP.range(n).map((x) => p.r[Math.floor(y / z)][Math.floor(x / z)] === '#')); return make('ok' + l, n, n, 4, m); } const [w, h, n] = spec(l); return make('ok' + l, w, h, n); }
  WP.logic.arrows = { make, exit, level, spec };

  const COL = ['#1C5FB8', '#C8303E', '#23875A', '#7B45B5', '#D06A10', '#17233F', '#0E7C86'], CD = ['#7DB2FF', '#FF7B86', '#5FD09A', '#C3A0FF', '#FFAB5C', '#EEF3FC', '#62D9E2'];
  class Arrows extends WP.Game {
    constructor(api, o) { super(api, o); this.b = o.daily ? make(o.seed, ...{ easy: [8, 10, 4], medium: [10, 13, 5], hard: [12, 16, 6] }[o.lvl]) : level(o.n); const s = o.state, n = this.b.ar.length; this.live = s ? [...s.l].map(Number) : new Array(n).fill(1); this.bad = s ? s.b : 0; this.an = {}; this.t0 = performance.now(); }
    save() { return { l: this.live.join(''), b: this.bad }; }
    left() { return this.live.reduce((a, b) => a + b, 0); }
    hud() { return [{ k: 'lives', v: 3 - this.bad, max: 3 }, { k: 'left', v: this.left() }]; }
    tools() { return [{ id: 'hint', ico: 'bulb', cost: 10, free: 2, off: this.lock, run: () => { const i = this.b.ar.findIndex((_, k) => this.live[k] && !this.an[k] && exit(this.b, this.live, k).ok); if (i < 0) return false; this.hl = { i, t: performance.now() + 2600 }; this.kick(); } }]; }
    layout(w, h) { const b = this.b; this.z = Math.min((w - 26) / b.w, (h - 30) / b.h, 58); this.x = (w - this.z * b.w) / 2; this.y = Math.max(12, (h - this.z * b.h) * 0.44); }
    draw(c, now) {
      const G = WP.g, P = WP.P(), b = this.b, z = this.z, dk = WP.isDark(); let busy = false; G.box(c, this.x - 11, this.y - 11, z * b.w + 22, z * b.h + 22, 16, P.paper); c.fillStyle = P.line; for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) { c.beginPath(); c.arc(this.x + (x + 0.5) * z, this.y + (y + 0.5) * z, Math.max(1, z * 0.045), 0, 7); c.fill(); }
      const inT = (now - this.t0) / 500; if (inT < 1) busy = true;
      b.ar.forEach((a, i) => {
        const an = this.an[i]; if (!this.live[i] && !an) return; let s = 0, col = (dk ? CD : COL)[i % 7]; if (an) { const e = now - an.t; if (an.k === 'out') { s = e < 90 ? -0.18 * (e / 90) : -0.18 + Math.pow((e - 90) / 1000, 1.7) * 46; if (s > an.n + a.c.length + 3) { delete this.an[i]; return; } busy = true; } else { const k = e / 340; if (k >= 1) delete this.an[i]; else { s = Math.sin(k * Math.PI) * (an.n + 0.42); col = P.red; busy = true; } } }
        const q = a.c, d = D[a.d], N = q.length, at = (u) => { if (u <= N - 1) { const k = Math.max(0, Math.floor(u)), f = u - k, A = q[Math.min(N - 1, k)], B = q[Math.min(N - 1, k + 1)]; if (u < 0) return [q[0][0] + (q[1][0] - q[0][0]) * u, q[0][1] + (q[1][1] - q[0][1]) * u]; return [A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f]; } return [q[N - 1][0] + d[0] * (u - N + 1), q[N - 1][1] + d[1] * (u - N + 1)]; };
        const X = (p) => this.x + (p[0] + 0.5) * z, Y = (p) => this.y + (p[1] + 0.5) * z; const hot = this.hl && this.hl.i === i && now < this.hl.t; if (hot) busy = true; c.globalAlpha = WP.clamp(inT * 1.6 - (i / b.ar.length) * 0.6, 0, 1); const pt = []; const from = s - 0.0, to = s + N - 1; pt.push(at(from)); for (let k = Math.ceil(from + 0.001); k < to; k++) if (k > from) pt.push(at(k)); pt.push(at(to)); const dr = (w, cl) => { c.beginPath(); pt.forEach((p, j) => (j ? c.lineTo(X(p), Y(p)) : c.moveTo(X(p), Y(p)))); c.lineCap = c.lineJoin = 'round'; c.lineWidth = w; c.strokeStyle = cl; c.stroke(); }; if (hot) dr(z * 0.72, G.alpha(P.gold, 0.45 + 0.25 * Math.sin(now / 130))); dr(z * 0.24, col); const e = pt[pt.length - 1], ex = X(e) + d[0] * z * 0.1, ey = Y(e) + d[1] * z * 0.1, r = z * 0.31; G.poly(c, [ex + d[0] * r * 1.05, ey + d[1] * r * 1.05, ex - d[1] * r - d[0] * r * 0.55, ey + d[0] * r - d[1] * r * 0.55, ex + d[1] * r - d[0] * r * 0.55, ey - d[0] * r - d[1] * r * 0.55], col); c.globalAlpha = 1;
      }); return busy;
    }
    down(px, py) {
      if (this.lock) return; const b = this.b, z = this.z; let bi = -1, bd = z * 0.85; b.ar.forEach((a, i) => { if (!this.live[i] || this.an[i]) return; a.c.forEach(([x, y]) => { const d = Math.hypot(px - this.x - (x + 0.5) * z, py - this.y - (y + 0.5) * z); if (d < bd) { bd = d; bi = i; } }); }); if (bi < 0) return; const q = exit(b, this.live, bi); this.hl = null;
      if (q.ok) { this.live[bi] = 0; this.an[bi] = { k: 'out', t: performance.now(), n: q.n }; this.cb = performance.now() - (this.lt || 0) < 900 ? (this.cb || 0) + 1 : 0; this.lt = performance.now(); this.sfx('note', Math.min(9, this.cb)); WP.vib(8); if (!this.left()) { this.st.confetti(); this.finish({ perfect: !this.bad }, 1000); } }
      else { this.an[bi] = { k: 'no', t: performance.now(), n: q.n }; this.bad++; this.sfx('err'); WP.vib(50); setTimeout(() => this.st.shake(200), 130); if (this.bad >= 3) this.fail({ revive: () => { this.bad = 1; this.alive(); } }); } this.api.sync(); this.api.save(); this.kick();
    }
  }
  WP.def({ id: 'arrows', col: '#E2583E', prog: 1, pts: [1], daily: (d) => ['easy', 'easy', 'medium', 'medium', 'medium', 'hard', 'hard'][d], make: Arrows });
})();
