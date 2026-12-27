/* İkili oyunlar: Dörtlü (four), Reversi, Dama (checkers). Telefona karşı ya da aynı telefonda iki kişi.
   Ortak yapay zekâ: alfa-beta budamalı arama. Taraflar 1 ve -1; insan 1'dir ve ilk başlar. */
'use strict';
(function () {
  const INF = 1e9;
  let stop = 0, tick = 0;
  function search(R, s, side, depth, a, b, ply) {
    if ((++tick & 255) === 0 && performance.now() > stop) throw stop;
    const w = R.end(s, side); if (w !== null) return w === 0 ? 0 : w === side ? INF - ply : -INF + ply; if (depth <= 0 && !(R.loud && ply < 12 && R.loud(s, side))) return R.value(s, side); let best = -INF * 2; const mv = R.moves(s, side); if (!mv.length) return -search(R, s, -side, depth - 1, -b, -a, ply + 1);
    for (const m of mv) { const v = -search(R, R.play(s, side, m), -side, depth - 1, -b, -a, ply + 1); if (v > best) best = v; if (v > a) a = v; if (a >= b) break; } return best;
  }
  /* derinliği adım adım artırır, süre dolunca eldeki en iyi hamleyi oynar: yavaş telefonda da takılmaz */
  function think(R, s, side, lv, rnd, ms) {
    const mv = R.moves(s, side); if (mv.length < 2) return mv[0]; const D = R.depth(s, lv), tol = lv === 'easy' ? 6 : lv === 'medium' ? 2 : 0; stop = performance.now() + (ms || 420); let list = mv.map((m) => [0, m]);
    for (let d = Math.min(2, D); d <= D; d++) { let l = [], a = -INF * 2; try { for (const [, m] of list) { const v = -search(R, R.play(s, side, m), -side, d - 1, -INF * 2, lv === 'easy' ? INF * 2 : -a + tol + 1, 1); l.push([v, m]); if (v > a) a = v; } } catch (e) { if (e !== stop) throw e; if (l.length && l[0][0] > -INF / 2) { l.sort((x, y) => y[0] - x[0]); const f = list.filter((q) => !l.some((w) => w[1] === q[1])); list = l.concat(f.map((q) => [-INF, q[1]])); } break; } l.sort((x, y) => y[0] - x[0]); list = l; if (Math.abs(list[0][0]) > INF / 2) break; }
    const safe = list.filter((q) => q[0] > -INF / 2); if (lv === 'easy' && safe.length > 1 && list[0][0] < INF / 2 && rnd() < 0.4) return safe[Math.floor(rnd() * safe.length)][1]; const top = safe.filter((q) => q[0] >= list[0][0] - tol); return top.length ? top[Math.floor(rnd() * top.length)][1] : list[0][1];
  }

  /* ---- Dörtlü 7x6 ---- */
  const FW = []; for (let y = 0; y < 6; y++) for (let x = 0; x < 7; x++) for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [1, -1]]) { const ex = x + dx * 3, ey = y + dy * 3; if (ex < 7 && ey < 6 && ey >= 0) FW.push([0, 1, 2, 3].map((k) => (y + dy * k) * 7 + x + dx * k)); }
  const four = {
    init: () => new Array(42).fill(0), moves: (s) => [3, 2, 4, 1, 5, 0, 6].filter((x) => !s[x]), play(s, d, x) { const n = s.slice(); for (let y = 5; y >= 0; y--) if (!n[y * 7 + x]) { n[y * 7 + x] = d; break; } return n; },
    line(s) { for (const w of FW) { const t = s[w[0]]; if (t && s[w[1]] === t && s[w[2]] === t && s[w[3]] === t) return w; } return null; }, end(s) { const l = four.line(s); if (l) return s[l[0]]; return s.every((v) => v) ? 0 : null; },
    value(s, d) { let v = 0; for (const w of FW) { let a = 0, b = 0; for (const k of w) { if (s[k] === d) a++; else if (s[k]) b++; } if (a && !b) v += a === 3 ? 12 : a === 2 ? 3 : 1; else if (b && !a) v -= b === 3 ? 13 : b === 2 ? 3 : 1; } for (let y = 0; y < 6; y++) v += s[y * 7 + 3] * d * 3; return v; }, depth: (s, l) => ({ easy: 2, medium: 5, hard: 9 }[l])
  };
  /* ---- Reversi ---- */
  const N8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]], PW = [120, -20, 20, 5, 5, 20, -20, 120, -20, -40, -5, -5, -5, -5, -40, -20, 20, -5, 15, 3, 3, 15, -5, 20, 5, -5, 3, 3, 3, 3, -5, 5]; const PV = PW.concat([3, 2, 1, 0].flatMap((r) => PW.slice(r * 8, r * 8 + 8)));
  const reversi = {
    init() { const s = new Array(64).fill(0); s[27] = s[36] = -1; s[28] = s[35] = 1; return s; }, turn(s, d, i) { if (s[i]) return null; const x = i % 8, y = i >> 3; let o = null; for (const [a, b] of N8) { let u = x + a, v = y + b, n = 0; while (u >= 0 && v >= 0 && u < 8 && v < 8 && s[v * 8 + u] === -d) { u += a; v += b; n++; } if (n && u >= 0 && v >= 0 && u < 8 && v < 8 && s[v * 8 + u] === d) { o = o || []; for (let k = 1; k <= n; k++) o.push((y + b * k) * 8 + x + a * k); } } return o; },
    moves(s, d) { const o = []; for (let i = 0; i < 64; i++) if (!s[i] && reversi.turn(s, d, i)) o.push(i); return o.sort((a, b) => PV[b] - PV[a]); }, play(s, d, i) { const n = s.slice(); for (const k of reversi.turn(s, d, i)) n[k] = d; n[i] = d; return n; }, end(s, d) { if (reversi.moves(s, d).length || reversi.moves(s, -d).length) return null; const t = s.reduce((a, b) => a + b, 0); return Math.sign(t); },
    value(s, d) { let v = 0, n = 0; for (let i = 0; i < 64; i++) if (s[i]) { v += PV[i] * s[i]; n++; } let q = v * d + (reversi.moves(s, d).length - reversi.moves(s, -d).length) * 7; if (n > 50) q += s.reduce((a, b) => a + b, 0) * d * 6; return q / 10; }, depth: (s, l) => { const e = s.filter((v) => !v).length; return l === 'hard' && e <= 8 ? e + 1 : { easy: 1, medium: 2, hard: 5 }[l]; }
  };
  /* ---- Dama (8x8, yeme zorunlu) : 1/-1 taş, 2/-2 dama. 1 yukarı oynar ---- */
  const checkers = {
    init() { const s = new Array(64).fill(0); for (let i = 0; i < 64; i++) if (((i % 8) + (i >> 3)) % 2) { if (i < 24) s[i] = -1; if (i >= 40) s[i] = 1; } return s; }, dirs: (p) => (Math.abs(p) === 2 ? [[1, 1], [1, -1], [-1, 1], [-1, -1]] : p > 0 ? [[1, -1], [-1, -1]] : [[1, 1], [-1, 1]]),
    jumps(s, i, p, path, eat, out) { let any = false; const x = i % 8, y = i >> 3; for (const [a, b] of checkers.dirs(p)) { const mx = x + a, my = y + b, tx = x + 2 * a, ty = y + 2 * b; if (tx < 0 || ty < 0 || tx > 7 || ty > 7) continue; const m = my * 8 + mx, t = ty * 8 + tx; if (!s[m] || Math.sign(s[m]) === Math.sign(p) || eat.includes(m) || (s[t] && t !== path[0])) continue; any = true; const cr = Math.abs(p) === 1 && (p > 0 ? ty === 0 : ty === 7); if (cr) out.push({ p: [...path, t], e: [...eat, m] }); else checkers.jumps(s, t, p, [...path, t], [...eat, m], out); } if (!any && path.length > 1) out.push({ p: path, e: eat }); },
    moves(s, d) { const j = [], q = []; for (let i = 0; i < 64; i++) { const p = s[i]; if (!p || Math.sign(p) !== d) continue; checkers.jumps(s, i, p, [i], [], j); if (!j.length) for (const [a, b] of checkers.dirs(p)) { const x = (i % 8) + a, y = (i >> 3) + b; if (x >= 0 && y >= 0 && x < 8 && y < 8 && !s[y * 8 + x]) q.push({ p: [i, y * 8 + x], e: [] }); } } return j.length ? j.sort((a, b) => b.e.length - a.e.length) : q; },
    play(s, d, m) { const n = s.slice(), a = m.p[0], t = m.p[m.p.length - 1]; let p = n[a]; n[a] = 0; for (const e of m.e) n[e] = 0; if (Math.abs(p) === 1 && (p > 0 ? t < 8 : t > 55)) p *= 2; n[t] = p; return n; }, end: (s, d) => (checkers.moves(s, d).length ? null : -d), loud: (s, d) => { const m = checkers.moves(s, d); return m.length && m[0].e.length > 0; },
    value(s, d) { let v = 0; for (let i = 0; i < 64; i++) { const p = s[i]; if (!p) continue; const y = i >> 3, x = i % 8, g = Math.sign(p); v += g * (Math.abs(p) === 2 ? 17 : 10 + (g > 0 ? 7 - y : y) * 0.35 + ((g > 0 ? y === 7 : y === 0) ? 1 : 0)) + g * (x > 1 && x < 6 ? 0.3 : 0); } return v * d; }, depth: (s, l) => ({ easy: 2, medium: 4, hard: 8 }[l])
  };
  WP.logic.duel = { four, reversi, checkers, think, search };

  class Duel extends WP.Game {
    constructor(api, o, R) { super(api, o); this.R = R; const s = o.state; this.s = s ? s.s : R.init(); this.d = s ? s.d : 1; this.q = s ? s.q : 0; this.two = o.lvl === 'two'; this.r = WP.rng(o.seed ^ this.s.filter((v) => v).length); this.an = null; this.last = s ? s.l : null; this.sel = -1; setTimeout(() => this.next(), 350); }
    save() { return { s: this.s, d: this.d, q: this.q, l: this.last }; }
    tools() { return [{ ...this.undoTool(() => { let h = this.hist.pop(); if (!this.two) while (h.d !== 1 && this.hist.length) h = this.hist.pop(); this.s = h.s; this.d = h.d; this.last = h.l; this.an = null; this.sel = -1; this.kick(); }), off: !this.hist.length || this.lock || !!this.an || (!this.two && this.d < 0) }, { id: 'hint', ico: 'bulb', cost: 10, free: 2, off: this.lock || !!this.an || (!this.two && this.d < 0), run: () => { const m = think(this.R, this.s, this.d, 'hard', this.r); if (m === undefined) return false; this.hl = { m, t: performance.now() + 2600 }; this.kick(); } }]; }
    next() {
      if (this.over || !this.st.game || this.st.game !== this) return; const w = this.R.end(this.s, this.d); if (w !== null) return this.done(w); if (this.q >= 80) return this.done(0); if (!this.R.moves(this.s, this.d).length) { this.api.toast(WP.t('pass')); this.d = -this.d; this.api.sync(); setTimeout(() => this.next(), 700); return; }
      if (!this.two && this.d < 0) { const t0 = performance.now(); setTimeout(() => { if (this.over || this.st.game !== this || this.d > 0) return; const m = think(this.R, this.s, -1, this.o.lvl, this.r); setTimeout(() => { if (!this.over && this.st.game === this && this.d < 0) this.act(m); }, Math.max(0, 420 - (performance.now() - t0))); }, 30); }
    }
    act(m) { this.push({ s: this.s, d: this.d, l: this.last }); this.hl = null; this.sel = -1; const b = this.s, d = this.d; this.s = this.R.play(this.s, d, m); this.an = { m, b, d, t: performance.now() }; this.last = m; this.q = this.quiet && this.quiet(m, b) ? this.q + 1 : 0; this.d = -d; this.sound(m); WP.vib(8); this.api.sync(); this.api.save(); this.kick(); setTimeout(() => { this.an = null; this.api.sync(); this.kick(); this.next(); }, this.dur(m)); }
    sound() { this.sfx('put'); } dur() { return 380; }
    done(w) { this.win = w; if (this.two) { this.st.confetti(); return this.finish({ two: w, pts: 0 }, 1300); } if (w > 0) { this.st.confetti(); return this.finish({}, 1200); } this.fail({ draw: w === 0 }, 1300); }
    who() { return { k: 'turn', v: this.d }; }
    grid(w, h, cols, rows) { this.z = Math.min((w - 26) / cols, (h - 30) / rows, 70); this.x = (w - this.z * cols) / 2; this.y = Math.max(13, (h - this.z * rows) * 0.42); }
    hit(px, py, cols, rows) { const a = Math.floor((px - this.x) / this.z), b = Math.floor((py - this.y) / this.z); return a < 0 || b < 0 || a >= cols || b >= rows ? -1 : b * cols + a; }
    mine() { return !this.lock && !this.an && (this.two || this.d > 0); }
  }
  class Four extends Duel {
    constructor(a, o) { super(a, o, four); } hud() { return [this.who()]; } layout(w, h) { this.grid(w, h - 40, 7, 6); this.y += 40; } dur() { return 430; }
    draw(c, now) {
      const G = WP.g, z = this.z, dk = WP.isDark(), { x, y } = this; let busy = false; const col = (v) => (v > 0 ? '#E23B3B' : '#FFD03A'), chip = (cx, cy, v, r) => { G.disc(c, cx, cy, r, col(v)); G.ring(c, cx, cy, r * 0.68, G.dark(col(v), 0.16), r * 0.12); };
      if (this.mine() && !this.over) { const k = this.ho === undefined ? 3 : this.ho; if (!this.s[k]) { c.globalAlpha = 0.9; chip(x + (k + 0.5) * z, y - z * 0.52, this.d, z * 0.38); c.globalAlpha = 1; } }
      const a = this.an; let sk = -1; if (a) { for (let i = 0; i < 42; i++) if (this.s[i] !== a.b[i]) sk = i; const k = Math.min(1, (now - a.t) / 380), ty = y + (((sk / 7) | 0) + 0.5) * z; busy = true; chip(x + ((sk % 7) + 0.5) * z, WP.lerp(y - z * 0.5, ty, WP.ease.bounce(k)), a.d, z * 0.41); }
      this.s.forEach((v, i) => { if (v && i !== sk) chip(x + ((i % 7) + 0.5) * z, y + (((i / 7) | 0) + 0.5) * z, v, z * 0.41); }); c.beginPath(); c.rect(x - 9, y - 9, z * 7 + 18, z * 6 + 18); for (let i = 0; i < 42; i++) { const cx = x + ((i % 7) + 0.5) * z, cy = y + (((i / 7) | 0) + 0.5) * z; c.moveTo(cx + z * 0.4, cy); c.arc(cx, cy, z * 0.4, 0, Math.PI * 2, true); } c.fillStyle = dk ? '#1b3f7d' : '#1C5FB8'; c.fill('evenodd'); G.rr(c, x - 9, y - 9, z * 7 + 18, z * 6 + 18, 6); c.strokeStyle = dk ? '#2f5fae' : '#174c94'; c.lineWidth = 3; c.stroke();
      const l = !a && four.line(this.s); if (l) { busy = true; const q = 0.5 + 0.5 * Math.sin(now / 150); l.forEach((i) => G.ring(c, x + ((i % 7) + 0.5) * z, y + (((i / 7) | 0) + 0.5) * z, z * 0.36, G.alpha('#ffffff', 0.4 + 0.6 * q), 4)); } if (this.hl && now < this.hl.t) { busy = true; const X = x + (this.hl.m + 0.5) * z; G.poly(c, [X - 13, y - 36 + Math.sin(now / 150) * 5, X + 13, y - 36 + Math.sin(now / 150) * 5, X, y - 14 + Math.sin(now / 150) * 5], '#ffffff'); } return busy;
    }
    col(px) { return WP.clamp(Math.floor((px - this.x) / this.z), 0, 6); } down(px) { if (!this.mine()) return; this.ho = this.col(px); this.dn = 1; this.kick(); } move(px) { if (this.dn && this.mine()) { this.ho = this.col(px); this.kick(); } } up(px, py, cancel) { if (!this.dn) return; this.dn = 0; if (cancel || !this.mine() || this.s[this.ho]) return; this.act(this.ho); }
  }
  class Reversi extends Duel {
    constructor(a, o) { super(a, o, reversi); } dur() { return 430; } hud() { const n = (d) => this.s.filter((v) => v === d).length; return [{ k: 'duel', a: n(1), b: n(-1), t: this.d }]; } layout(w, h) { this.grid(w, h, 8, 8); }
    draw(c, now) {
      const G = WP.g, z = this.z, dk = WP.isDark(), { x, y } = this; let busy = false; G.box(c, x - 9, y - 9, z * 8 + 18, z * 8 + 18, 12, dk ? '#08221c' : '#0a4a3f'); for (let i = 0; i < 64; i++) { c.fillStyle = ((i % 8) + (i >> 3)) % 2 ? (dk ? '#17614c' : '#2FA377') : dk ? '#1a6d56' : '#35AF81'; c.fillRect(x + (i % 8) * z + 0.7, y + (i >> 3) * z + 0.7, z - 1.4, z - 1.4); }
      const a = this.an, k = a ? (now - a.t) / 400 : 1; if (a) busy = true; const disc = (i, v, sx) => { const cx = x + ((i % 8) + 0.5) * z, cy = y + ((i >> 3) + 0.5) * z, r = z * 0.4; c.save(); c.translate(cx, cy); c.scale(Math.max(0.04, sx), 1); G.disc(c, 0, r * 0.12, r, 'rgba(0,0,0,.32)'); G.disc(c, 0, 0, r, v > 0 ? '#ffffff' : '#17233f'); G.ring(c, 0, 0, r * 0.8, v > 0 ? '#dbe3ef' : '#33456e', 1.6); c.restore(); };
      this.s.forEach((v, i) => { if (!v) return; if (a && a.b[i] !== v) { if (!a.b[i]) return disc(i, v, Math.min(1, WP.ease.back(Math.min(1, k * 2)))); const ds = Math.max(Math.abs((i % 8) - (a.m % 8)), Math.abs((i >> 3) - (a.m >> 3))), q = WP.clamp(k * 1.7 - ds * 0.12, 0, 1); return disc(i, q > 0.5 ? v : a.b[i], Math.abs(Math.cos(q * Math.PI))); } disc(i, v, 1); });
      if (this.mine()) for (const m of reversi.moves(this.s, this.d)) G.disc(c, x + ((m % 8) + 0.5) * z, y + ((m >> 3) + 0.5) * z, z * 0.12, this.d > 0 ? 'rgba(255,255,255,.75)' : 'rgba(10,20,45,.55)'); if (typeof this.last === 'number' && !a) G.disc(c, x + ((this.last % 8) + 0.5) * z, y + ((this.last >> 3) + 0.5) * z, z * 0.07, '#E23B3B'); if (this.hl && now < this.hl.t) { busy = true; G.ring(c, x + ((this.hl.m % 8) + 0.5) * z, y + ((this.hl.m >> 3) + 0.5) * z, z * (0.34 + 0.04 * Math.sin(now / 120)), '#FFD75E', 4); } return busy;
    }
    down(px, py) { if (!this.mine()) return; const i = this.hit(px, py, 8, 8); if (i < 0) return; if (reversi.turn(this.s, this.d, i)) this.act(i); else this.sfx('tap'); }
  }
  class Checkers extends Duel {
    constructor(a, o) { super(a, o, checkers); } dur(m) { return 260 * (m.p.length - 1) + 60; } quiet(m, b) { return !m.e.length && Math.abs(b[m.p[0]]) === 2; } sound(m) { this.sfx('put'); m.e.forEach((_, i) => setTimeout(() => this.sfx('stamp'), 200 + i * 260)); } hud() { const n = (d) => this.s.filter((v) => Math.sign(v) === d).length; return [{ k: 'duel', a: n(1), b: n(-1), t: this.d, ck: 1 }]; } layout(w, h) { this.grid(w, h, 8, 8); }
    draw(c, now) {
      const G = WP.g, z = this.z, dk = WP.isDark(), { x, y } = this; let busy = false; G.box(c, x - 10, y - 10, z * 8 + 20, z * 8 + 20, 10, dk ? '#2a1a0e' : '#5F3517'); for (let i = 0; i < 64; i++) { c.fillStyle = ((i % 8) + (i >> 3)) % 2 ? (dk ? '#4a2f1b' : '#8C5A34') : dk ? '#8d7a5e' : '#F3E2C4'; c.fillRect(x + (i % 8) * z, y + (i >> 3) * z, z + 0.3, z + 0.3); }
      const a = this.an, my = this.mine(), mv = my ? checkers.moves(this.s, this.d) : []; if (typeof this.last === 'object' && this.last && !a) for (const i of [this.last.p[0], this.last.p[this.last.p.length - 1]]) { c.fillStyle = 'rgba(255,215,94,.3)'; c.fillRect(x + (i % 8) * z, y + (i >> 3) * z, z, z); }
      const pc = (cx, cy, p, up) => { const col = p > 0 ? '#FFF7E6' : '#C8303E', r = z * 0.39; G.disc(c, cx, cy + r * 0.16, r, 'rgba(0,0,0,.38)'); G.disc(c, cx, cy - (up ? 4 : 0), r, G.dark(col, 0.18)); G.disc(c, cx, cy - r * 0.08 - (up ? 4 : 0), r * 0.96, col); G.ring(c, cx, cy - r * 0.08 - (up ? 4 : 0), r * 0.66, G.dark(col, 0.18), r * 0.1); if (Math.abs(p) === 2) { const Y = cy - r * 0.08 - (up ? 4 : 0), k = p > 0 ? '#C98A00' : '#FFD75E'; G.poly(c, [cx - r * 0.42, Y + r * 0.28, cx - r * 0.46, Y - r * 0.24, cx - r * 0.2, Y + r * 0.02, cx, Y - r * 0.38, cx + r * 0.2, Y + r * 0.02, cx + r * 0.46, Y - r * 0.24, cx + r * 0.42, Y + r * 0.28], k); } };
      const C = (i) => [x + ((i % 8) + 0.5) * z, y + ((i >> 3) + 0.5) * z]; let sk = -1; if (a) { busy = true; const n = a.m.p.length - 1, t = Math.min(n - 0.0001, (now - a.t) / 260), k = Math.floor(t), f = WP.ease.io(t - k); sk = a.m.p[n]; a.m.e.forEach((e, i) => { if (t < i + 0.6) { const [u, v] = C(e); pc(u, v, a.b[e]); } else if (!a.x || !a.x[i]) { (a.x = a.x || {})[i] = 1; const [u, v] = C(e); this.st.burst(u, v, [a.b[e] > 0 ? '#FFF7E6' : '#C8303E', '#FFD75E'], 10); } }); this.s.forEach((p, i) => { if (p && i !== sk) { const [u, v] = C(i); pc(u, v, p); } }); const A = C(a.m.p[k]), B = C(a.m.p[k + 1]); pc(WP.lerp(A[0], B[0], f), WP.lerp(A[1], B[1], f) - Math.sin(f * Math.PI) * z * (a.m.e.length ? 0.3 : 0.08), a.b[a.m.p[0]], 1); return true; }
      const can = new Set(mv.map((m) => m.p[0])); this.s.forEach((p, i) => { if (!p) return; const [u, v] = C(i); if (can.has(i) && this.sel < 0 && mv[0].e.length) G.disc(c, u, v, z * 0.47, 'rgba(255,215,94,.75)'); if (i === this.sel) G.disc(c, u, v, z * 0.48, '#FFD75E'); pc(u, v, p, i === this.sel); }); if (this.sel >= 0) for (const m of mv) if (m.p[0] === this.sel) { m.p.slice(1).forEach((t, k) => { const [u, v] = C(t); G.disc(c, u, v, z * (k === m.p.length - 2 ? 0.17 : 0.1), 'rgba(255,215,94,.95)'); }); }
      if (this.hl && now < this.hl.t) { busy = true; const p = this.hl.m.p; c.beginPath(); p.forEach((i, k) => { const [u, v] = C(i); k ? c.lineTo(u, v) : c.moveTo(u, v); }); c.strokeStyle = G.alpha('#FFD75E', 0.65 + 0.3 * Math.sin(now / 130)); c.lineWidth = 7; c.lineCap = c.lineJoin = 'round'; c.stroke(); } return busy;
    }
    down(px, py) { if (!this.mine()) return; const i = this.hit(px, py, 8, 8), mv = checkers.moves(this.s, this.d); if (i < 0) { this.sel = -1; this.kick(); return; } if (this.sel >= 0) { const m = mv.filter((q) => q.p[0] === this.sel && q.p.includes(i, 1)).sort((a, b) => (b.p[b.p.length - 1] === i) - (a.p[a.p.length - 1] === i))[0]; if (m) return this.act(m); } if (this.s[i] && Math.sign(this.s[i]) === this.d) { if (mv.some((m) => m.p[0] === i)) { this.sel = this.sel === i ? -1 : i; this.sfx('pick'); } else { this.sfx('err'); if (mv.length && mv[0].e.length) this.api.toast(WP.t('ck_must')); } } else this.sel = -1; this.kick(); }
  }
  const DF = ['easy', 'medium', 'hard', 'two'], PT = [1, 1, 2, 0];
  WP.def({ id: 'four', col: '#C9A227', field: '#2A3B63', diff: DF, pts: PT, duel: 1, make: Four });
  WP.def({ id: 'reversi', col: '#0F6E6A', diff: DF, pts: PT, duel: 1, make: Reversi });
  WP.def({ id: 'checkers', col: '#A0663A', diff: DF, pts: PT, duel: 1, make: Checkers });
})();
