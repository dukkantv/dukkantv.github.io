/* Kare Karalama (nonogram): sayılar gizli resmi verir. Her resim satır-sütun mantığıyla, tahminsiz çözülür. */
'use strict';
(function () {
  /* resimler: ilk harf son renk numarası, sonra satırlar */
  const PIC = `
0|.#.#./#####/#####/.###./..#..
3|..#../.###./#####/..#../..#..
2|#.#.#/#####/#####/.###./.###.
1|..#../.##../.###./..#../#####
0|..##..##../.########./##########/##########/##########/.########./..######../...####.../....##..../..........
3|....##..../...####.../..######../...####.../..######../.########./..######../.########./##########/....##....
5|....##.##./...######./..#######./.########./##########/.#..##..#./.#..##..#./.####..##./.####..##./.####..##.
5|.#......#./.##....##./.########./##########/##.####.##/##.####.##/##########/####..####/.###..###./..######..
1|....#...../....##..../....###.../.##.####../.##.#####./###.######/....#...../##########/.########./..######..
0|...####.../..######../.##.##.##./##########/##.####.##/.########./...####.../...####.../...####.../..######..
6|..#..#..../...#..#.../..#..#..../........../########../#########./########.#/########.#/#########./.######...
1|....##..../...#..#.../....##..../..######../....##..../#...##...#/##..##..##/.##.##.##./..######../....##....
4|...#######/...#######/...#.....#/...#.....#/...#.....#/...#.....#/.###...###/####..####/####..####/.##....##.
2|##..##..##/.#......#./...####.../..######../#.######.#/#.######.#/..######../...####.../##......##/#...##...#
0|....##..../....#...../.###.####./##########/##.#######/#.########/##########/.########./.########./..##..##..
2|..#####.../..###...../.###....#./.###...###/###.....#./###......./.###....../.####...#./..#######./...####...
7|....##..../..######../#########./##########/##.####.##/#...##...#/....##..../....##..../.#..##..../.####.....
5|........../...####..#/..######.#/.#.#######/##########/##########/.#########/..######.#/...####..#/..........
4|##..##..##/###.##.###/##########/.########./...####.../.########./###.##.###/##..##..##/##..##..##/....##....
0|........../..#####.../.##.#.##../.#..#..##./##########/##########/##########/.##....##./.##....##./..........
3|....##..../.#..##..../.#..##..#./.#..##..#./.#####..#./...######./....##..../....##..../.########./..######..
2|#...##...#/#...##...#/##..##..##/###.##.###/##########/##########/##########/........../##########/##########
1|....##..../....##..../...####.../.########./##########/##.####.##/....##..../....##..../..######../..#.##.#..
2|..###...../.##.##..../#######.../..####...#/..###...##/..########/.#########/.########./..######../...#..#...
7|..######../.########./###.######/##########/#.########/#.########/#.########/#..##..##./##.##..##./...##..##.
7|....##..../...####.../...#..#.../..######../...####.../...#..#.../...####.../..##..##../..######../##########
0|....##..../.##.##.##./.########./.########./..######../....##..../.##.##.##./..######../...####.../....##....
0|.##....##./#..#..#..#/.########./##########/####..####/.###..###./.###..###./.###..###./.###..###./.########.
1|........../##########/##......##/#........#/#..#..#..#/#...##...#/#..#..#..#/#.#....#.#/##########/..........
2|.########./##.####.##/#..####..#/##.####.##/.########./...####.../....##..../....##..../...####.../..######..
10|...####.../..######../..#.##.#../..##..##../.###..###./###....###/#.#....#.#/..#....#../..######../.##....##.
0|#.#....#.#/###....###/.#..##..#./.########./##.####.##/.########./##########/#.######.#/#.#....#.#/...#..#...
2|....##..../...####.../..######../..######../..######../..######../.########./##########/....##..../...####...
8|.##....##./###....###/##########/#.######.#/#.#.##.#.#/..######../..##..##../..#.##.#../..######../...####...
0|..######../.##.##.##./##..##..##/##..##..##/##..##..##/.##.##.##./..######../...#..#.../...####.../...####...
6|........../.....###../....#####./....##.###/#..######./##.#####../########../.#######../..#####.../...#.#....
10|....##..../...####.../...#..#.../...#..#.../...####.../...####.../##########/##.####.##/#...##...#/....##....
8|.####...../##..##..../#....#..../#....#..../##..##..../.####...../..##....../..####..../..##....../..####....
7|.......#......./.......#......./......###....../......###....../......###....../......###....../.....#####...../......###....../.....#####...../.....##.##...../....#######..../....##...##..../...##.....##.../..###.....###../.####.....####.
1|.......#......./......##......./......###....../.....#.###...../.....#.####..../....##.#####.../....##.######../...###.#######./..####.########/.......#......./###############/.#############./..###########../...#########.../#.#.#.#.#.#.#.#
8|...#...#......./...##.##......./...#####......./..#.###.#....../..#######....../...#####....##./....#####....##/...########...#/...#########..#/...##########.#/...###########./...##########../...##.######.../...##..#####.../..###.######...
3|....##...##..../..####.#####.../.##..####..##../.#..##.##...#../...##..#.##..../...#..##..#..../......##......./.....##......../.....##......../.....##......../....##........./....##........./..########...../.###########.../###############
8|.#...........#./.###.......###./.#############./.##...###...##./##.....#.....##/##..#..#..#..##/##.....#.....##/.##...#.#...##./.######.######./.##.#######.##./.##.##.#.##.##./.##..#####..##./..##.##.##.##../...#########.../....##...##....
11|#.#.#.....#.#.#/#####.....#####/#####..#..#####/.###..###..###./.###.#####.###./.#############./.####.###.####./.####.###.####./.#############./.#############./.######.######./.#####...#####./.#####...#####./.#####...#####./###############
10|.............../.....#####...../##..#######..../###############/#####.....###.#/####..###..####/###..#####..###/###.###.###.###/###.##...##.###/###.###.###.###/###..#####..###/####..###..####/#####.....#####/###############/...............
5|.....##......../.#..#.##......./...######....../..########...../.###..#####..../.....########../....##########./...############/..#############/.##############/.#############./.############../..##########.../....##..##...../...###.###.....
4|......###....../.....#####...../..##.#####.##../.####.###.####./######.#.######/.####.###.####./..##.#####.##../.....#####...../......###....../.......#.#.##../..##...#..####./.####..#.####../..####.#.##..../....####......./.......#.......
1|.......#......./......###....../.....##.##...../.....##.##...../....###.###..../....#######..../....#######..../....##.#.##..../...##.###.##.../..###.###.###../.####.###.####./.##..#####..##./.....#####...../......###....../.......#.......
`.trim().split('\n').map((l) => { const [k, p] = l.split('|'); return { c: +k, r: p.split('/') }; });

  const runs = (a) => { const o = []; let n = 0; for (const v of a) { if (v === 1) n++; else if (n) { o.push(n); n = 0; } } if (n) o.push(n); return o; };
  /* tek satır: her hücre için kesin dolu/boş olanları bulur. v: 0 bilinmiyor 1 dolu 2 boş */
  function line(v, k) {
    const n = v.length, m = k.length, L = [], R = []; for (let i = 0; i <= n; i++) { L.push(new Uint8Array(m + 1)); R.push(new Uint8Array(m + 1)); }
    L[0][0] = 1; for (let i = 1; i <= n; i++) for (let j = 0; j <= m; j++) { if (v[i - 1] !== 1 && L[i - 1][j]) L[i][j] = 1; if (j) { const s = i - k[j - 1]; if (s >= 0) { let ok = true; for (let q = s; q < i && ok; q++) if (v[q] === 2) ok = false; if (ok && (s === 0 ? j === 1 : v[s - 1] !== 1 && L[s - 1][j - 1])) L[i][j] = 1; } } }
    R[n][m] = 1; for (let i = n - 1; i >= 0; i--) for (let j = m; j >= 0; j--) { if (v[i] !== 1 && R[i + 1][j]) R[i][j] = 1; if (j < m) { const e = i + k[j]; if (e <= n) { let ok = true; for (let q = i; q < e && ok; q++) if (v[q] === 2) ok = false; if (ok && (e === n ? j === m - 1 : v[e] !== 1 && R[e + 1][j + 1])) R[i][j] = 1; } } }
    if (!L[n][m]) return null; const f = new Uint8Array(n), e = new Uint8Array(n);
    for (let i = 0; i < n; i++) if (v[i] !== 1) for (let j = 0; j <= m; j++) if (L[i][j] && R[i + 1][j]) { e[i] = 1; break; }
    for (let j = 0; j < m; j++) for (let s = 0; s + k[j] <= n; s++) { const t = s + k[j]; let ok = true; for (let q = s; q < t && ok; q++) if (v[q] === 2) ok = false; if (!ok) continue; const l = s === 0 ? j === 0 : v[s - 1] !== 1 && L[s - 1][j], r = t === n ? j === m - 1 : v[t] !== 1 && R[t + 1][j + 1]; if (l && r) for (let q = s; q < t; q++) f[q] = 1; }
    return Array.from(v).map((x, i) => x || (f[i] && !e[i] ? 1 : e[i] && !f[i] ? 2 : 0));
  }
  function solve(rc, cc) { const h = rc.length, w = cc.length, g = WP.range(h).map(() => new Array(w).fill(0)); let ch = true, pass = 0; while (ch) { ch = false; pass++; for (let y = 0; y < h; y++) { const n = line(g[y], rc[y]); if (!n) return null; for (let x = 0; x < w; x++) if (n[x] !== g[y][x]) { g[y][x] = n[x]; ch = true; } } for (let x = 0; x < w; x++) { const n = line(g.map((r) => r[x]), cc[x]); if (!n) return null; for (let y = 0; y < h; y++) if (n[y] !== g[y][x]) { g[y][x] = n[y]; ch = true; } } } return { ok: g.every((r) => r.every((v) => v)), g, pass }; }
  const clues = (g) => ({ r: g.map(runs), c: g[0].map((_, x) => runs(g.map((r) => r[x]))) });
  const grid = (p) => p.r.map((l) => [...l].map((v) => (v === '#' ? 1 : 0)));
  /* resimler bitince: simetrik amblemler, sonsuz bölüm */
  function emblem(seed, n) {
    const r = WP.rng(seed), hw = Math.ceil(n / 2);
    for (let t = 0; t < 400; t++) {
      let a = WP.range(n).map(() => WP.range(hw).map(() => (r() < 0.52 ? 1 : 0))); const at = (y, x) => (y < 0 || y >= n || x < 0 ? 0 : a[y][x >= hw ? n - 1 - x : x]);
      for (let k = 0; k < 2; k++) a = a.map((q, y) => q.map((v, x) => { let s = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) if (i || j) s += at(y + j, x + i); return s > 4 ? 1 : s < 3 ? 0 : v; }));
      const g = a.map((q) => WP.range(n).map((x) => q[x >= hw ? n - 1 - x : x])), f = g.flat().reduce((x, y) => x + y, 0) / (n * n); if (f < 0.42 || f > 0.72) continue; if (g.some((q) => !q.includes(1)) || g[0].some((_, x) => !g.some((q) => q[x]))) continue;
      const c = clues(g), s = solve(c.r, c.c); if (s && s.ok && s.pass >= (n > 10 ? 4 : 3)) return { g, c: r.int(12) };
    } return null;
  }
  const level = (n) => { if (n <= PIC.length) return { g: grid(PIC[n - 1]), c: PIC[n - 1].c }; const s = n % 3 === 0 ? 15 : 10; return emblem('n' + n, s); };
  WP.logic.nonogram = { PIC, grid, clues, solve, emblem, level, line };

  class Nono extends WP.Game {
    constructor(api, o) {
      super(api, o); const p = o.daily ? this.pick(o) : level(o.n); this.g = p.g; this.col = WP.hue[p.c % WP.hue.length]; this.n = p.g.length; const c = clues(p.g); this.rc = c.r; this.cc = c.c; const s = o.state; this.v = s ? [...s.v].map(Number) : new Array(this.n * this.n).fill(0); this.bad = s ? s.b : 0; this.md = 1; this.pop = {}; this.last = null; this.end = 0;
    }
    pick(o) { const r = WP.rng(o.seed), n = { easy: 10, medium: 10, hard: 15 }[o.lvl]; if (r() < 0.6) { const l = PIC.filter((p) => p.r.length === n); const p = r.pick(l); return { g: grid(p), c: p.c }; } return emblem(o.seed, n) || level(12); }
    save() { return { v: this.v.join(''), b: this.bad }; }
    hud() { return [{ k: 'lives', v: 3 - this.bad, max: 3 }]; }
    tools() { return [{ id: 'mode', lb: this.md === 1 ? 'tFill' : 'tCross', ico: this.md === 1 ? 'fillsq' : 'close', on: this.md === 2, off: this.lock, run: () => { this.md = 3 - this.md; this.sfx('tap'); this.kick(); } }, { id: 'hint', ico: 'bulb', cost: 15, free: 1, off: this.lock, run: () => this.hint() }]; }
    layout(w, h) {
      const n = this.n, mr = Math.max(...this.rc.map((k) => k.length), 1), mc = Math.max(...this.cc.map((k) => k.length), 1); const fit = (z) => { const f = Math.min(z * 0.62, 17); return { f, L: Math.max(26, mr * f * 0.82 + 10), T: Math.max(24, mc * f * 1.08 + 8) }; }; let z = 46; for (; z > 10; z -= 0.5) { const q = fit(z); if (q.L + n * z <= w - 14 && q.T + n * z <= h - 14) break; }
      const q = fit(z); this.z = z; this.f = q.f; this.L = q.L; this.T = q.T; this.x = (w - q.L - n * z) / 2 + q.L; this.y = Math.max(6, (h - q.T - n * z) * 0.4) + q.T;
    }
    lineOk(a) { return a.every((i) => (this.g[(i / this.n) | 0][i % this.n] ? this.v[i] === 1 : this.v[i] !== 1)); }
    row(y) { return WP.range(this.n).map((x) => y * this.n + x); } colm(x) { return WP.range(this.n).map((y) => y * this.n + x); }
    draw(c, now) {
      const G = WP.g, P = WP.P(), { x, y, z, n, L, T, f } = this, W = n * z; let busy = false, e = 0; if (this.end) { e = WP.clamp((now - this.end) / 700, 0, 1); if (e < 1) busy = true; }
      c.globalAlpha = 1 - e; const cu = this.cur; for (let i = 0; i < n; i++) { const hr = cu && cu[1] === i, hc = cu && cu[0] === i, r = this.rc[i].length ? this.rc[i] : [0], k = this.cc[i].length ? this.cc[i] : [0], dr = this.lineOk(this.row(i)), dc = this.lineOk(this.colm(i)); G.box(c, x - L, y + i * z + 0.8, L - 3, z - 1.6, 4, hr ? P.gold : P.paper); G.box(c, x + i * z + 0.8, y - T, z - 1.6, T - 3, 4, hc ? P.gold : P.paper); const tr = hr ? '#17233f' : dr ? P.line : P.ink, tc = hc ? '#17233f' : dc ? P.line : P.ink; r.forEach((q, j) => G.txt(c, String(q), x - 10 - (r.length - 1 - j) * f * 0.9 - f * 0.1, y + (i + 0.5) * z, f, tr, { w: 700 })); k.forEach((q, j) => G.txt(c, String(q), x + (i + 0.5) * z, y - 9 - (k.length - 1 - j) * f * 1.08, f, tc, { w: 700 })); }
      c.globalAlpha = 1; G.box(c, x - 3, y - 3, W + 6, W + 6, 5, P.paper);
      for (let i = 0; i < n * n; i++) { const a = x + (i % n) * z, b = y + ((i / n) | 0) * z, v = this.v[i]; let k = 1; if (this.pop[i]) { k = (now - this.pop[i]) / 150; if (k >= 1) { delete this.pop[i]; k = 1; } else busy = true; } if (v === 1) { const g = 0.6 * (1 - e), m = (z * (1 - WP.ease.back(k))) / 2; c.fillStyle = e ? G.mix(P.ink, this.col, e) : P.ink; c.fillRect(a + g + m, b + g + m, z - g * 2 - m * 2 + (e ? 0.4 : 0), z - g * 2 - m * 2 + (e ? 0.4 : 0)); } else if (v >= 2 && !e) { G.cross(c, a + z / 2, b + z / 2, z * 0.19 * k, v === 3 ? P.red : P.line, Math.max(1.6, z * 0.08)); } }
      if (e < 1) { c.globalAlpha = 1 - e; c.lineCap = 'butt'; for (let k = 0; k <= n; k++) { const q = k % 5 === 0; G.line(c, x + k * z, y, x + k * z, y + W, q ? P.soft : P.hair, q ? 1.8 : 1); G.line(c, x, y + k * z, x + W, y + k * z, q ? P.soft : P.hair, q ? 1.8 : 1); } c.globalAlpha = 1; }
      if (this.hl && now < this.hl.t) { busy = true; c.lineWidth = 3; c.strokeStyle = P.gold; c.strokeRect(x + (this.hl.i % n) * z, y + ((this.hl.i / n) | 0) * z, z, z); } return busy;
    }
    cell(px, py) { const a = Math.floor((px - this.x) / this.z), b = Math.floor((py - this.y) / this.z); return a < 0 || b < 0 || a >= this.n || b >= this.n ? null : [a, b]; }
    down(px, py) { if (this.lock) return; const q = this.cell(px, py); if (!q) return; const i = q[1] * this.n + q[0]; this.cur = q; this.st0 = { q, ax: null, er: this.v[i] === 2 && this.md === 2 }; this.paint(i); }
    move(px, py) { if (!this.st0 || this.lock) return; let q = this.cell(WP.clamp(px, this.x + 1, this.x + this.n * this.z - 1), WP.clamp(py, this.y + 1, this.y + this.n * this.z - 1)); const s = this.st0; if (!q) return; if (s.ax === null && (q[0] !== s.q[0] || q[1] !== s.q[1])) s.ax = q[0] !== s.q[0] ? 0 : 1; if (s.ax === 0) q = [q[0], s.q[1]]; if (s.ax === 1) q = [s.q[0], q[1]]; const p = this.cur; if (p && q[0] === p[0] && q[1] === p[1]) return; const dx = Math.sign(q[0] - p[0]), dy = Math.sign(q[1] - p[1]); let a = p[0], b = p[1]; while ((a !== q[0] || b !== q[1]) && this.st0 && !this.lock) { a += dx; b += dy; this.cur = [a, b]; this.paint(b * this.n + a); } }
    up() { this.st0 = null; this.cur = null; this.kick(); }
    paint(i) {
      const t = this.g[(i / this.n) | 0][i % this.n]; this.kick();
      if (this.md === 2) { if (this.v[i] === 1 || this.v[i] === 3) return; const n = this.st0.er ? 0 : 2; if (this.v[i] === n) return; if (n === 2 && t) { return this.miss(i, 1); } this.v[i] = n; this.pop[i] = performance.now(); this.sfx('tap'); this.after(i); return; }
      if (this.v[i] === 1 || this.v[i] === 3) return; if (this.v[i] === 2 && this.st0.ax === null && !t) { this.v[i] = 0; return; } if (this.v[i] === 2) return; if (t) { this.v[i] = 1; this.pop[i] = performance.now(); this.sfx('pick'); WP.vib(6); this.after(i); } else this.miss(i, 3);
    }
    miss(i, v) { this.v[i] = v; this.pop[i] = performance.now(); this.st0 = null; this.bad++; this.sfx('err'); WP.vib(60); this.st.shake(); this.api.sync(); this.api.save(); if (this.bad >= 3) this.fail({ revive: () => { this.bad = 2; this.alive(); } }); else this.after(i); }
    after(i) {
      const y = (i / this.n) | 0, x = i % this.n; for (const a of [this.row(y), this.colm(x)]) if (this.lineOk(a)) for (const k of a) if (!this.v[k]) { this.v[k] = 2; this.pop[k] = performance.now(); }
      this.api.save(); if (this.v.every((v, k) => (this.g[(k / this.n) | 0][k % this.n] ? v === 1 : true))) { this.end = performance.now() + 150; this.st.confetti(); this.finish({ perfect: !this.bad }, 1700); this.kick(); }
    }
    hint() { const s = WP.range(this.n).map((y) => this.row(y).map((i) => (this.v[i] === 3 ? 2 : this.v[i]))); let f = -1; for (let y = 0; y < this.n && f < 0; y++) { const l = line(s[y], this.rc[y]); if (l) { const x = l.findIndex((v, k) => v === 1 && !s[y][k]); if (x >= 0) f = y * this.n + x; } } for (let x = 0; x < this.n && f < 0; x++) { const l = line(s.map((r) => r[x]), this.cc[x]); if (l) { const y = l.findIndex((v, k) => v === 1 && !s[k][x]); if (y >= 0) f = y * this.n + x; } } if (f < 0) f = this.v.findIndex((v, k) => !v && this.g[(k / this.n) | 0][k % this.n]); if (f < 0) return false; this.v[f] = 1; this.pop[f] = performance.now(); this.hl = { i: f, t: performance.now() + 1800 }; this.sfx('put'); this.after(f); this.kick(); }
  }
  WP.def({ id: 'nonogram', col: '#C2589E', prog: 1, pts: [1], daily: (d) => ['easy', 'easy', 'easy', 'easy', 'medium', 'medium', 'hard'][d], make: Nono });
})();
