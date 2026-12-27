/* Mahjong (taş eşleştirme): serbest iki aynı taşı bul. Taşlar sökülüş sırasıyla dizildiği için her dizilim çözülebilir. */
'use strict';
(function () {
  /* her kat: [x kayması, y kayması (yarım taş), satırlar] */
  const LAY = [
    [[0, 0, 'XXXX/XXXX/XXXX/XXXX/XXXX'], [2, 3, 'XX/XX']],
    [[0, 0, '.XXXX./XXXXXX/XXXXXX/XXXXXX/XXXXXX/.XXXX.'], [2, 2, '.XX./XXXX/XXXX/.XX.'], [5, 5, 'X/X']],
    [[0, 0, '.XX..XX./XXXXXXXX/XXXXXXXX/XXXXXXXX/.XXXXXX./..XXXX../...XX...'], [2, 2, 'XX..XX/XXXXXX/.XXXX./..XX..'], [6, 5, 'XX/XX']],
    [[0, 0, '..XXX../..XXX../XXXXXXX/XXXXXXX/XXXXXXX/..XXX../..XXX..'], [4, 1, 'XXX/XXX/XXX/XXX/XXX/XXX'], [5, 4, 'XX/XX/XX'], [6, 6, 'X/X']],
    [[0, 0, '.XXXXXX./..XXXX../.XXXXXX./XXXXXXXX/XXXXXXXX/.XXXXXX./..XXXX../.XXXXXX.'], [4, 2, 'XXXX/XXXX/XXXX/XXXX/XXXX/XXXX'], [6, 4, 'XX/XX/XX/XX']],
    [[0, 0, 'XXXXXXXX/XX....XX/XX....XX/XX.XX.XX/XX.XX.XX/XX....XX/XX....XX/XXXXXXXX'], [0, 0, 'XXXXXXXX/X......X/X......X/X..XX..X/X..XX..X/X......X/X......X/XXXXXXXX'], [0, 0, 'XX....XX/......../......../...XX.../...XX.../......../......../XX....XX']],
    [[0, 0, '...XX.../..XXXX../.XXXXXX./XXXXXXXX/XXXXXXXX/.XXXXXX./..XXXX../...XX...'], [4, 4, '.XX./XXXX/XXXX/.XX.'], [2, 5, '.XXXX./XXXXXX/.XXXX.'], [6, 6, 'XX/XX']],
    [[0, 0, 'XXXXXXXX/XXX..XXX/XXXXXXXX/X.XXXX.X/X..XX..X/XXXXXXXX'], [0, 0, 'XXXXXXXX/X......X/X.X..X.X/X..XX..X/X......X/XXXXXXXX'], [1, 1, 'XXXXXXX/......./......./......./XXXXXXX']],
    [[0, 0, 'XXX..XXX/XXXXXXXX/.XXXXXX./..XXXX../..XXXX../.XXXXXX./XXXXXXXX/XXX..XXX'], [1, 1, 'XX...XX/XXX.XXX/..XXX../..XXX../XXX.XXX/XX...XX'], [6, 5, 'XX/XX/XX']],
    [[0, 0, 'XXXXXXXX/XXXXXXXX/XXXXXXXX/XXXXXXXX/XXXXXXXX/XXXXXXXX/XXXXXXXX/XXXXXXXX'], [2, 2, 'XXXXXX/XXXXXX/XXXXXX/XXXXXX/XXXXXX/XXXXXX'], [4, 4, 'XXXX/XXXX/XXXX/XXXX'], [6, 6, 'XX/XX']],
    [[0, 0, '...XX.../...XX.../XXXXXXXX/XXXXXXXX/...XX.../...XX.../..XXXX../.XXXXXX.'], [1, 4, 'XXXXXXX'], [6, 0, 'XX/XX/XX/XX/XX/XX/XX/XX'], [6, 3, 'XX/XX']],
    [[0, 0, 'XX.XX.XX/XX.XX.XX/XX.XX.XX/XXXXXXXX/XXXXXXXX/XX.XX.XX/XX.XX.XX/XX.XX.XX'], [0, 1, 'XX.XX.XX/XX.XX.XX/XXXXXXXX/XXXXXXXX/XXXXXXXX/XX.XX.XX/XX.XX.XX'], [0, 5, 'XX.XX.XX/XX.XX.XX/XX.XX.XX']]
  ].map((l) => { const t = []; l.forEach(([ox, oy, s], z) => s.split('/').forEach((r, y) => [...r].forEach((v, x) => v === 'X' && t.push({ x: ox + x * 2, y: oy + y * 2, z })))); if (t.length % 2) t.pop(); return t; });
  const over = (a, b) => Math.abs(a.x - b.x) < 2 && Math.abs(a.y - b.y) < 2;
  /* komşuluklar bir kez hesaplanır */
  function links(T) { return T.map((a, i) => { const up = [], L = [], R = []; T.forEach((b, j) => { if (i === j) return; if (b.z > a.z && over(a, b)) up.push(j); if (b.z === a.z && Math.abs(a.y - b.y) < 2) { if (b.x === a.x - 2) L.push(j); if (b.x === a.x + 2) R.push(j); } }); return { up, L, R }; }); }
  const free = (K, on, i) => on[i] && !K[i].up.some((j) => on[j]) && (!K[i].L.some((j) => on[j]) || !K[i].R.some((j) => on[j]));
  /* çözülebilir dizilim: taşları sökerek yüz ata */
  function assign(T, K, on0, faces, r) { for (let t = 0; t < 400; t++) { const on = on0.slice(), f = new Array(T.length).fill(-1); let n = on.reduce((a, b) => a + b, 0), q = 0, ok = true; while (n) { const fr = []; for (let i = 0; i < T.length; i++) if (free(K, on, i)) fr.push(i); if (fr.length < 2) { ok = false; break; } fr.sort((a, b) => T[b].z - T[a].z + (r() - 0.5) * 3); const a = fr[0], b = fr[1 + r.int(Math.min(fr.length - 1, 5))]; f[a] = f[b] = faces[q++]; on[a] = on[b] = 0; n -= 2; } if (ok) return f; } return null; }
  const KIND = 53;
  function make(seed, lay, kinds) { const r = WP.rng(seed), T = LAY[lay], K = links(T), p = T.length / 2, all = r.shuffle(WP.range(KIND)).slice(0, Math.min(kinds, KIND)), fs = []; for (let i = 0; i < p; i++) fs.push(all[i % all.length]); r.shuffle(fs); return { T, K, f: assign(T, K, new Array(T.length).fill(1), fs, r) }; }
  const pairs = (K, on, f) => { const m = {}, o = []; for (let i = 0; i < f.length; i++) if (free(K, on, i)) { if (m[f[i]] !== undefined) o.push([m[f[i]], i]); else m[f[i]] = i; } return o; };
  const plan = (n) => { const l = n <= 3 ? n - 1 : (n * 5 + 3) % LAY.length; return [l, Math.min(53, 12 + Math.floor(n * 0.7) + (l === 9 ? 8 : 0))]; };
  WP.logic.mahjong = { LAY, make, links, free, pairs, assign, plan };

  const DOT = { 1: [[0, 0]], 2: [[0, -1], [0, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]], 7: [[-1, -1], [1, -1], [-1, 0], [0, 0], [1, 0], [-1, 1], [1, 1]], 8: [[-1, -1.2], [1, -1.2], [-1, -0.4], [1, -0.4], [-1, 0.4], [1, 0.4], [-1, 1.2], [1, 1.2]], 9: [[-1, -1], [0, -1], [1, -1], [-1, 0], [0, 0], [1, 0], [-1, 1], [0, 1], [1, 1]] };
  const face = (c, k, w, h) => {
    const G = WP.g, n = (k % 9) + 1; c.save(); c.translate(w / 2, h / 2);
    if (k < 9) { const r = n === 1 ? w * 0.27 : n < 4 ? w * 0.155 : w * 0.12, col = ['#1c5fb8', '#c8303e', '#23875a']; DOT[n].forEach(([x, y], i) => { const q = n === 1 ? '#c8303e' : col[n === 2 ? i : (i + n) % 3]; G.disc(c, x * w * 0.25, y * h * 0.265, r, q); G.disc(c, x * w * 0.25, y * h * 0.265, r * 0.45, '#fffaf0'); if (n === 1) for (let a = 0; a < 8; a++) G.disc(c, Math.cos((a * Math.PI) / 4) * r * 0.74, Math.sin((a * Math.PI) / 4) * r * 0.74, r * 0.1, '#fffaf0'); }); }
    else if (k < 18) { const lay = n === 1 ? [1] : n === 2 ? [1, 1] : n === 3 ? [1, 2] : n === 4 ? [2, 2] : n === 5 ? [2, 1, 2] : n === 6 ? [3, 3] : n === 7 ? [1, 3, 3] : n === 8 ? [3, 2, 3] : [3, 3, 3], R = lay.length, H = (h * 0.8) / R; lay.forEach((m, y) => { for (let x = 0; x < m; x++) { const X = (x - (m - 1) / 2) * w * 0.27, Y = (y - (R - 1) / 2) * H, L = Math.min(H * 0.84, h * 0.46), q = m === 1 ? '#c8303e' : (x + y) % 2 && n > 4 ? '#1c5fb8' : '#23875a'; G.box(c, X - w * 0.055, Y - L / 2, w * 0.11, L, w * 0.05, q); G.box(c, X - w * 0.075, Y - w * 0.03, w * 0.15, w * 0.06, w * 0.02, q); } }); }
    else if (k < 27) { G.txt(c, String(n), 0, -h * 0.06, h * 0.62, '#17233f', { w: 700 }); c.fillStyle = '#c8303e'; c.fillRect(-w * 0.26, h * 0.31, w * 0.52, h * 0.05); }
    else WP.art.face(c, WP.art.faces[k - 27], 0, 0, w * 0.86); c.restore();
  };
  const tile = (k, w, h, hot, dim) => WP.art.cached('mj' + k + (hot ? 'h' : '') + (dim ? 'd' : '') + (WP.isDark() ? 'n' : ''), w * 1.16, h * 1.13, (c) => { const G = WP.g, d = w * 0.12, dk = WP.isDark(); G.box(c, d, d, w - 0.5, h - 0.5, w * 0.13, dk ? '#0f4a33' : '#1e6b4b'); G.box(c, d * 0.55, d * 0.55, w - 0.5, h - 0.5, w * 0.13, dk ? '#a89f86' : '#d8cba9'); G.box(c, 0.5, 0.5, w - 1, h - 1, w * 0.13, hot ? '#FFE08A' : dk ? '#ded6c2' : '#fffaf0'); c.save(); c.translate(w * 0.07, h * 0.05); c.scale(0.86, 0.9); face(c, k, w, h); c.restore(); G.rr(c, 0.75, 0.75, w - 1.5, h - 1.5, w * 0.13); c.strokeStyle = hot ? '#E5A512' : 'rgba(90,70,30,.35)'; c.lineWidth = hot ? 2.4 : 0.9; c.stroke(); if (dim) { G.box(c, 0.5, 0.5, w - 1, h - 1, w * 0.13, 'rgba(30,24,12,.3)'); } });

  class Mahjong extends WP.Game {
    constructor(api, o) { super(api, o); const [l, k] = o.daily ? [{ easy: [1, 2, 3], medium: [4, 6, 8, 10], hard: [5, 9, 11] }[o.lvl][WP.hash(String(o.seed)) % 3], { easy: 18, medium: 26, hard: 34 }[o.lvl]] : plan(o.n), p = make(o.seed, l, k); this.T = p.T; this.K = p.K; const s = o.state; this.f = s ? s.f : p.f; this.on = s ? [...s.o].map(Number) : new Array(p.T.length).fill(1); this.sel = -1; this.fly = []; this.sh = {}; this.t0 = performance.now(); this.lay = l; }
    save() { return { f: this.f, o: this.on.join('') }; }
    left() { return this.on.reduce((a, b) => a + b, 0); }
    hud() { return [{ k: 'left', v: this.left() }, { k: 'moves', v: pairs(this.K, this.on, this.f).length }]; }
    tools() { return [this.undoTool(() => { const h = this.hist.pop(); this.on = h.o; this.f = h.f; this.sel = -1; this.kick(); }), { id: 'shuffle', ico: 'shuffle', cost: 20, free: 1, off: this.lock, run: () => this.mix() }, { id: 'hint', ico: 'bulb', cost: 10, free: 3, off: this.lock, run: () => { const p = pairs(this.K, this.on, this.f)[0]; if (!p) { this.api.toast(WP.t('ma_none')); return false; } this.hl = { a: p, t: performance.now() + 2600 }; this.kick(); } }]; }
    layout(w, h) { const T = this.T, mx = Math.max(...T.map((t) => t.x)) / 2 + 1, my = Math.max(...T.map((t) => t.y)) / 2 + 1, mz = Math.max(...T.map((t) => t.z)); let z = Math.min((w - 14) / (mx + 0.12 + mz * 0.08), (h - 18) / ((my + 0.1) * 1.3 + mz * 0.08), 74); this.tw = z; this.th = z * 1.3; this.dz = z * 0.12; this.ox = (w - mx * z - z * 0.1) / 2 + (mz * this.dz) / 2; this.oy = Math.max(8, (h - my * this.th) * 0.44) + (mz * this.dz) / 2; this.ord = WP.range(T.length).sort((a, b) => T[a].z - T[b].z || T[a].y + T[a].x - T[b].y - T[b].x); }
    at(i) { const t = this.T[i]; return [this.ox + (t.x / 2) * this.tw - t.z * this.dz, this.oy + (t.y / 2) * this.th - t.z * this.dz]; }
    draw(c, now) {
      const G = WP.g, w = this.tw, h = this.th; let busy = false; const e0 = (now - this.t0) / 700; if (e0 < 1.2) busy = true;
      for (const i of this.ord) { if (!this.on[i]) continue; let [x, y] = this.at(i); const fr = free(this.K, this.on, i), hot = this.sel === i || (this.hl && now < this.hl.t && this.hl.a.includes(i)); if (this.hl && now < this.hl.t) busy = true; if (e0 < 1.2) { const k = WP.clamp(e0 * 1.7 - (this.T[i].z * 0.25 + (this.T[i].y / 18) * 0.4), 0, 1); if (k <= 0) continue; y -= (1 - WP.ease.out(k)) * 70; c.globalAlpha = k; } if (this.sel === i) y -= h * 0.05; const s = this.sh[i]; if (s) { const k = (now - s) / 300; if (k >= 1) delete this.sh[i]; else { x += Math.sin(k * 22) * 4 * (1 - k); busy = true; } } G.put(c, tile(this.f[i], w, h, hot, !fr && !hot), x, y); c.globalAlpha = 1; }
      for (const f of this.fly) { const k = (now - f.t) / 380; if (k >= 1) continue; busy = true; const e = WP.ease.in(k), x = WP.lerp(f.x, f.tx, WP.ease.out(Math.min(1, k * 1.6))), y = WP.lerp(f.y, f.ty, WP.ease.out(Math.min(1, k * 1.6))), z = 1 + 0.18 * Math.sin(k * Math.PI) - 0.9 * Math.max(0, e - 0.55); c.save(); c.translate(x + w / 2, y + h / 2); c.scale(z, z); c.globalAlpha = k > 0.75 ? (1 - k) * 4 : 1; G.put(c, tile(f.f, w, h, true), -w / 2, -h / 2); c.restore(); } this.fly = this.fly.filter((f) => now - f.t < 380); return busy;
    }
    down(px, py) {
      if (this.lock) return; let hit = -1; for (let q = this.ord.length - 1; q >= 0; q--) { const i = this.ord[q]; if (!this.on[i]) continue; const [x, y] = this.at(i); if (px >= x && px <= x + this.tw && py >= y && py <= y + this.th) { hit = i; break; } } if (hit < 0) { this.sel = -1; this.kick(); return; }
      if (!free(this.K, this.on, hit)) { this.sh[hit] = performance.now(); this.sfx('err'); this.kick(); return; } this.hl = null;
      if (this.sel === hit) this.sel = -1; else if (this.sel >= 0 && this.f[this.sel] === this.f[hit]) this.match(this.sel, hit); else { this.sel = hit; this.sfx('pick'); WP.vib(6); } this.kick();
    }
    match(a, b) { this.push({ o: this.on.slice(), f: this.f.slice() }); const A = this.at(a), B = this.at(b), mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2, now = performance.now(), l = A[0] <= B[0] ? 1 : -1; this.fly.push({ f: this.f[a], x: A[0], y: A[1], tx: mx - l * this.tw * 0.5, ty: my, t: now }, { f: this.f[b], x: B[0], y: B[1], tx: mx + l * this.tw * 0.5, ty: my, t: now }); this.on[a] = this.on[b] = 0; this.sel = -1; this.sfx('put'); setTimeout(() => { this.sfx('clear', 0); this.st.burst(mx + this.tw / 2, my + this.th / 2, ['#FFD75E', '#ffffff', '#E0313F'], 12); }, 200); WP.vib(12); this.api.sync(); this.api.save(); if (!this.left()) { this.st.confetti(); return this.finish({}, 900); } if (!pairs(this.K, this.on, this.f).length) setTimeout(() => { if (!this.over && !pairs(this.K, this.on, this.f).length) this.api.toast(WP.t('ma_none')); }, 500); }
    mix() { const r = WP.rng(WP.newSeed()), fs = []; const m = {}; this.f.forEach((k, i) => { if (this.on[i]) { m[k] = (m[k] || 0) + 1; if (m[k] % 2 === 0) fs.push(k); } }); r.shuffle(fs); const f = assign(this.T, this.K, this.on, fs, r); if (!f) return false; this.hist = []; this.f = this.f.map((k, i) => (this.on[i] ? f[i] : k)); this.sel = -1; this.t0 = performance.now() - 200; this.sfx('slide'); this.api.save(); this.kick(); }
  }
  WP.def({ id: 'mahjong', col: '#B0384F', prog: 1, pts: [2], daily: (d) => ['easy', 'easy', 'medium', 'medium', 'medium', 'hard', 'hard'][d], make: Mahjong });
})();
