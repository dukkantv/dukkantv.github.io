/* Kart oyunları: Solitaire (Klondike), Spider, FreeCell.
   Dağıtımlar seeds.js içindeki "çözücüyle kazanılabildiği doğrulanmış" listelerden seçilir. */
'use strict';
(function () {
  const RK = (c) => c % 13, NAME = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
  /* ---- saf kurallar (test ve oyun aynı kodu kullanır) ---- */
  const L = (WP.logic.cards = {
    klondike(seed) { const d = WP.rng(seed).shuffle(WP.range(52)), p = { t: [], dn: [], f: [[], [], [], []], w: [], s: [] }; let q = 0; for (let i = 0; i < 7; i++) { p.t.push(d.slice(q, q + i + 1)); p.dn.push(i); q += i + 1; } p.s = d.slice(28).reverse(); return p; },
    freecell(seed) { const d = WP.rng(seed).shuffle(WP.range(52)), p = { t: WP.range(8).map(() => []), dn: new Array(8).fill(0), f: [[], [], [], []], c: [[], [], [], []] }; d.forEach((c, i) => p.t[i % 8].push(c)); return p; },
    spider(seed) { const d = WP.rng(seed).shuffle(WP.range(104)), p = { t: [], dn: [], f: [], s: [] }; let q = 0; for (let i = 0; i < 10; i++) { const m = i < 4 ? 6 : 5; p.t.push(d.slice(q, q + m)); p.dn.push(m - 1); q += m; } p.s = d.slice(54).reverse(); return p; },
    suit: (c, ns) => (ns ? ((c / 13) | 0) % ns : (c / 13) | 0), red: (s) => s & 1
  });
  const SUIT = WP.art && WP.art.suit;

  const crown = (c, x, y, z, k) => { const G = WP.g; c.save(); c.translate(x, y); c.scale(z / 100, z / 100); if (k === 12) { G.poly(c, [-44, 30, -50, -22, -24, 2, 0, -38, 24, 2, 50, -22, 44, 30], '#F2B632'); G.box(c, -44, 30, 88, 13, 4, '#C98A00'); for (const [a, b] of [[-50, -26], [0, -43], [50, -26]]) G.disc(c, a, b, 7.5, '#E0313F'); } else if (k === 11) { c.beginPath(); c.moveTo(-46, 32); c.quadraticCurveTo(-44, -10, -26, 4); c.quadraticCurveTo(-14, -34, 0, -40); c.quadraticCurveTo(14, -34, 26, 4); c.quadraticCurveTo(44, -10, 46, 32); c.closePath(); c.fillStyle = '#F2B632'; c.fill(); G.box(c, -46, 30, 92, 12, 4, '#C98A00'); G.disc(c, 0, -12, 9, '#1c5fb8'); G.disc(c, -26, 15, 6, '#E0313F'); G.disc(c, 26, 15, 6, '#E0313F'); } else { c.beginPath(); c.moveTo(-46, 24); c.quadraticCurveTo(-34, -30, 14, -24); c.quadraticCurveTo(44, -18, 46, 24); c.closePath(); c.fillStyle = '#1c5fb8'; c.fill(); G.box(c, -52, 22, 104, 14, 7, '#123f7c'); c.beginPath(); c.moveTo(16, -14); c.quadraticCurveTo(20, -52, 50, -50); c.quadraticCurveTo(38, -22, 16, -14); c.fillStyle = '#E0313F'; c.fill(); } c.restore(); };
  const BACK = [['#1c5fb8', '#E0313F'], ['#A8324A', '#F2B632'], ['#1E7F4F', '#F2B632'], ['#4B3B8F', '#7fe3ea'], ['#17233F', '#F2B632'], ['#D9611E', '#17233F']];
  WP.backs = BACK.length;
  const spr = {
    back(w, h, k) { k = k === undefined ? WP.s.skin.back : k; return WP.art.cached('cb' + k, w, h, (c) => { const G = WP.g, [a, b] = BACK[k % BACK.length], m = w * 0.07; G.box(c, 0.5, 0.5, w - 1, h - 1, w * 0.1, '#ffffff'); c.save(); G.rr(c, m, m, w - m * 2, h - m * 2, w * 0.06); c.clip(); c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); const s = w * 0.16; for (let i = -h; i < w + h; i += s * 4) { G.poly(c, [i, 0, i + s, 0, i + s - h, h, i - h, h], b); G.poly(c, [i + s * 2, 0, i + s * 3, 0, i + s * 3 - h, h, i + s * 2 - h, h], a); } const n = w * 0.15; G.box(c, n, n, w - n * 2, h - n * 2, w * 0.05, a); G.disc(c, w / 2, h / 2, w * 0.23, 'rgba(255,255,255,.16)'); c.strokeStyle = '#ffffff'; c.lineWidth = w * 0.03; c.lineJoin = 'round'; c.strokeRect(w * 0.33, h * 0.415, w * 0.34, h * 0.17); c.beginPath(); c.moveTo(w * 0.33, h * 0.415); c.lineTo(w / 2, h * 0.52); c.lineTo(w * 0.67, h * 0.415); c.stroke(); c.restore(); G.rr(c, 0.5, 0.5, w - 1, h - 1, w * 0.1); c.strokeStyle = 'rgba(10,20,45,.35)'; c.lineWidth = 0.8; c.stroke(); }); },
    face(r, s, w, h) { return WP.art.cached('cf' + r + '_' + s + (WP.isDark() ? 'n' : ''), w, h, (c) => { const G = WP.g, dk = WP.isDark(), red = s & 1, col = red ? '#cf2436' : '#17233f', bg = dk ? '#dfe4ee' : '#ffffff'; G.box(c, 0.5, 0.5, w - 1, h - 1, w * 0.1, bg); G.rr(c, 0.5, 0.5, w - 1, h - 1, w * 0.1); c.strokeStyle = 'rgba(10,20,45,.38)'; c.lineWidth = 0.9; c.stroke(); const z = Math.min(w * 0.5, h * 0.33); G.txt(c, NAME[r], w * 0.07, h * 0.155, z, col, { w: 700, a: 'left', max: w * 0.5 }); WP.art.suit(c, s, w * 0.79, h * 0.155, w * 0.27, col); if (r > 9) { crown(c, w / 2, h * 0.5, w * 0.5, r); WP.art.suit(c, s, w / 2, h * 0.78, w * 0.36, col); } else WP.art.suit(c, s, w / 2, h * 0.63, w * 0.6, col); }); }
  };
  WP.cardArt = spr;

  class Cards extends WP.Game {
    constructor(api, o) { super(api, o); const s = o.state; this.p = s ? s.p : this.deal(o.seed); this.mv = s ? s.m : 0; this.v = {}; this.dr = null; this.hl = null; this.sh = {}; this.first = !s; this.t0 = performance.now(); this.setup(); }
    setup() {} ns() { return 0; }
    save() { return { p: this.p, m: this.mv }; }
    hud() { return [{ k: 'moves2', v: this.mv }]; }
    suit(c) { return L.suit(c, this.ns()); } red(c) { return this.suit(c) & 1; }
    snap() { return JSON.stringify(this.p); }
    tools() { return [this.undoTool(() => { this.p = JSON.parse(this.hist.pop()); this.mv++; this.place(); this.sfx('card'); this.api.save(); }), { id: 'hint', ico: 'bulb', off: this.lock, cost: 5, free: 5, run: () => this.hint() }]; }
    /* konumlar */
    size(w, h, cols) { const g = Math.max(2, Math.min(7, w * 0.011)), m = 5; this.cw = Math.min((w - m * 2 - g * (cols - 1)) / cols, h * 0.125, 84); this.ch = this.cw * 1.42; this.gap = g; this.mx = (w - this.cw * cols - g * (cols - 1)) / 2; this.W = w; this.H = h; }
    colX(i) { return this.mx + i * (this.cw + this.gap); }
    layout(w, h) { this.size(w, h, this.cols); this.place(true); }
    fan(i, top) { const t = this.p.t[i], dn = this.p.dn[i], n = t.length, av = this.H - top - this.ch - 8; let a = this.ch * 0.15, b = this.ch * 0.34; const need = dn * a + Math.max(0, n - 1 - dn) * b; if (need > av) { const k = av / need; a *= Math.max(0.55, k); b = Math.min(b, (av - dn * a) / Math.max(1, n - 1 - dn)); } const o = []; let y = top; for (let k = 0; k < n; k++) { o.push(y); y += k < dn ? a : b; } return o; }
    place(now) { const T = this.target(); this.z = []; for (const e of T) { this.z.push(e.c); const v = this.v[e.c]; if (!v || (now && !this.first)) this.v[e.c] = { x: e.x, y: e.y, u: e.u ? 1 : 0, tx: e.x, ty: e.y, tu: e.u ? 1 : 0 }; else { if (v.tx !== e.x || v.ty !== e.y || v.tu !== (e.u ? 1 : 0)) v.m = performance.now(); v.tx = e.x; v.ty = e.y; v.tu = e.u ? 1 : 0; } } if (this.first) { this.first = false; const s = this.src(); this.z.forEach((c, i) => { const v = this.v[c]; v.x = s[0]; v.y = s[1]; v.u = 0; v.w = performance.now() + Math.min(i, 60) * 13; }); this.sfx('slide'); } this.kick(); }
    src() { return [this.W / 2 - this.cw / 2, this.H + 10]; }
    draw(c, now, dt) {
      const G = WP.g, w = this.cw, h = this.ch, k0 = 1 - Math.pow(0.00000008, dt || 0.016); let busy = false; this.slots(c); const late = [], drag = this.dr && this.dr.on ? this.dr.cards : null;
      const one = (id) => { const v = this.v[id]; if (!v) return; const u = v.u; const sx = Math.abs(Math.cos(Math.PI * Math.min(1, Math.max(0, 1 - u)))) || 0.02, im = u > 0.5 ? spr.face(RK(id), this.suit(id), w, h) : spr.back(w, h); let x = v.x; const s = this.sh[id]; if (s) { const q = (now - s) / 280; if (q >= 1) delete this.sh[id]; else { x += Math.sin(q * 22) * 4 * (1 - q); busy = true; } } if (sx > 0.98) G.put(c, im, x, v.y); else c.drawImage(im, x + (w * (1 - sx)) / 2, v.y, w * sx, h); if (this.hl && now < this.hl.t && this.hl.a.includes(id)) { G.rr(c, x + 1, v.y + 1, w - 2, h - 2, w * 0.1); c.strokeStyle = '#FFC93C'; c.lineWidth = 3.4; c.stroke(); busy = true; } };
      for (const id of this.z) { const v = this.v[id]; if (drag && drag.includes(id)) continue; if (v.w && now < v.w) { busy = true; continue; } v.w = 0; const mv = Math.abs(v.x - v.tx) + Math.abs(v.y - v.ty) > 0.7, fl = Math.abs(v.u - v.tu) > 0.01; if (mv) { v.x += (v.tx - v.x) * k0; v.y += (v.ty - v.y) * k0; busy = true; } else { v.x = v.tx; v.y = v.ty; } if (fl) { v.u += (v.tu - v.u) * Math.min(1, k0 * 1.3); busy = true; } else v.u = v.tu; if (mv) late.push(id); else one(id); }
      late.sort((a, b) => (this.v[a].m || 0) - (this.v[b].m || 0)).forEach(one);
      if (this.hl && now < this.hl.t && this.hl.at) { const [x, y] = this.hl.at; G.rr(c, x + 1, y + 1, w - 2, h - 2, w * 0.1); c.strokeStyle = '#FFC93C'; c.lineWidth = 3.4; c.setLineDash([7, 5]); c.stroke(); c.setLineDash([]); busy = true; }
      if (drag) { c.save(); c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 14; c.shadowOffsetY = 6; one(drag[0]); c.restore(); for (const id of drag) one(id); } return busy;
    }
    slot(c, x, y, s) { const G = WP.g, w = this.cw, h = this.ch; G.box(c, x, y, w, h, w * 0.1, 'rgba(0,0,0,.16)'); G.rr(c, x + 0.7, y + 0.7, w - 1.4, h - 1.4, w * 0.1); c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = 1.2; c.stroke(); if (s !== undefined) WP.art.suit(c, s, x + w / 2, y + h / 2, w * 0.5, 'rgba(255,255,255,.28)'); }
    /* dokunma: kısa dokunuş = en iyi yere gönder, sürükleme = bırakılan yere */
    find(px, py) { for (let q = this.z.length - 1; q >= 0; q--) { const v = this.v[this.z[q]]; if (px >= v.tx && px <= v.tx + this.cw && py >= v.ty && py <= v.ty + this.ch) return this.z[q]; } return -1; }
    loc(id) { for (const k in this.p) { if (k === 'dn') continue; const a = this.p[k]; if (typeof a[0] === 'number' || !a.length) { const j = a.indexOf(id); if (j >= 0) return { k, i: 0, j, a }; } else for (let i = 0; i < a.length; i++) { const j = a[i].indexOf(id); if (j >= 0) return { k, i, j, a: a[i] }; } } return null; }
    down(px, py) { if (this.lock) return; this.hl = null; const id = this.find(px, py); this.dr = null; if (this.onStock(px, py, id)) return; if (id < 0) return; const l = this.loc(id), n = this.grab(l); this.dr = { id, l, x: px, y: py, cards: n ? l.a.slice(l.j) : null, on: false }; }
    move(px, py) { const d = this.dr; if (!d || !d.cards) return; if (!d.on && Math.hypot(px - d.x, py - d.y) < 7) return; if (!d.on) { d.on = true; const v = this.v[d.id]; d.ox = d.x - v.x; d.oy = d.y - v.y; d.f = d.cards.map((c) => this.v[c].ty - this.v[d.id].ty); this.sfx('card'); } d.cards.forEach((c, i) => { const v = this.v[c]; v.x = px - d.ox; v.y = py - d.oy + d.f[i]; v.u = 1; }); this.kick(); }
    up(px, py, cancel) {
      const d = this.dr; this.dr = null; if (!d) return; if (cancel) { this.kick(); return; } if (!d.on) { if (!d.cards) { this.sh[d.id] = performance.now(); this.kick(); return; } const t = this.auto(d.l, d.cards); if (t) this.go(d.l, t); else { this.sh[d.id] = performance.now(); this.sfx('err'); this.kick(); } return; }
      const v = this.v[d.id], cx = v.x + this.cw / 2, cy = v.y + this.ch * 0.3; let b = null, bd = 1e9; for (const t of this.drops(d.l, d.cards)) { const [x, y] = this.spot(t), q = Math.hypot(cx - x - this.cw / 2, (cy - y - this.ch * 0.3) * 0.6); if (q < bd) { bd = q; b = t; } } d.cards.forEach((c) => (this.v[c].m = performance.now())); if (b && bd < this.cw * 1.15) this.go(d.l, b); else this.kick();
    }
    go(l, t) { this.push(this.snap()); const cs = l.a.splice(l.j), to = this.p[t.k][t.i]; to.push(...cs); this.mv++; this.flip(); this.sfx('card'); WP.vib(6); this.after(t); }
    flip() { this.p.t.forEach((a, i) => { if (a.length && this.p.dn[i] >= a.length) this.p.dn[i] = a.length - 1; }); }
    after() { this.place(); this.api.sync(); this.api.save(); this.settle(); }
    settle() { if (this.won()) { this.st.confetti(); return this.finish({}, 1100); } if (!this.lock && this.ready()) { this.lock = true; this.api.sync(); this.run(); } }
    run() { const m = this.home(); if (!m) { this.lock = false; this.api.sync(); this.settle(); return; } const c = m.a.splice(m.j)[0]; this.p.f[this.suit(c)].push(c); this.flip(); this.sfx('note', Math.min(9, RK(c) * 0.8)); this.place(); this.st.tween(70, () => {}, { done: () => this.run() }); }
    ready() { return false; } won() { return this.p.f.every((a) => a.length === 13) && this.p.f.length === 4; }
    toF(c) { return this.p.f[this.suit(c)].length === RK(c); }
    fits(c, on) { return this.red(c) !== this.red(on) && RK(c) === RK(on) - 1; }
    hint() { const h = this.advise(); if (!h) { this.api.toast(WP.t('ca_none')); return false; } this.hl = { a: h.a || [], at: h.at, t: performance.now() + 2400 }; this.kick(); }
  }

  /* ---- Klondike ---- */
  class Klondike extends Cards {
    deal(s) { return L.klondike(s); } setup() { this.cols = 7; this.dn = this.o.lvl === 'draw3' ? 3 : 1; }
    target() {
      const o = [], y0 = 6, p = this.p, w = this.cw, x = (i) => this.colX(i); this.ty0 = y0 + this.ch + Math.max(12, this.H * 0.024); p.s.forEach((c) => o.push({ c, x: x(6), y: y0, u: 0 })); const n = p.w.length, sh = this.dn === 3 ? 3 : 1; p.w.forEach((c, i) => { const k = sh === 3 ? Math.max(0, i - (n - Math.min(3, n))) : 0; o.push({ c, x: x(5) - (sh === 3 ? (Math.min(3, n) - 1 - k) * w * 0.42 : 0), y: y0, u: 1 }); }); p.f.forEach((a, i) => a.forEach((c) => o.push({ c, x: x(i), y: y0, u: 1 }))); p.t.forEach((a, i) => { const f = this.fan(i, this.ty0); a.forEach((c, k) => o.push({ c, x: x(i), y: f[k], u: k >= p.dn[i] })); }); return o;
    }
    src() { return [this.colX(6), 6]; }
    slots(c) { for (let i = 0; i < 4; i++) this.slot(c, this.colX(i), 6, i); this.slot(c, this.colX(6), 6); if (!this.p.s.length) { const x = this.colX(6) + this.cw / 2, y = 6 + this.ch / 2; c.beginPath(); c.arc(x, y, this.cw * 0.24, 0.6, 5.6); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 3; c.stroke(); } for (let i = 0; i < 7; i++) this.slot(c, this.colX(i), this.ty0); }
    onStock(px, py) { const x = this.colX(6); if (px < x - 4 || px > x + this.cw + 6 || py > 6 + this.ch + 6) return false; this.draw1(); return true; }
    draw1() { const p = this.p; if (!p.s.length && !p.w.length) return; this.push(this.snap()); if (p.s.length) { for (let i = 0; i < this.dn && p.s.length; i++) p.w.push(p.s.pop()); this.sfx('card'); } else { p.s = p.w.reverse(); p.w = []; this.sfx('slide'); } this.mv++; this.after(); }
    grab(l) { if (l.k === 's') return 0; if (l.k === 't') return l.j >= this.p.dn[l.i]; return l.j === l.a.length - 1; }
    drops(l, cs) { const o = [], c = cs[0]; if (cs.length === 1 && l.k !== 'f' && this.toF(c)) o.push({ k: 'f', i: this.suit(c) }); this.p.t.forEach((a, i) => { if (l.k === 't' && l.i === i) return; if (a.length ? this.fits(c, a[a.length - 1]) : RK(c) === 12) o.push({ k: 't', i }); }); return o; }
    spot(t) { if (t.k === 'f') return [this.colX(t.i), 6]; const a = this.p.t[t.i], f = this.fan(t.i, this.ty0); return [this.colX(t.i), a.length ? f[a.length - 1] + this.ch * 0.3 : this.ty0]; }
    auto(l, cs) { const d = this.drops(l, cs); if (!d.length) return null; if (l.k === 't' && l.j === 0 && RK(cs[0]) === 12) return d.find((t) => t.k === 'f') || null; return d.find((t) => t.k === 'f') || d.find((t) => this.p.t[t.i].length) || d[0]; }
    advise() {
      const p = this.p, y = (id) => [this.v[id].tx, this.v[id].ty]; let best = null; const add = (v, a, t) => { if (!best || v > best.v) best = { v, a, at: this.spot(t) }; };
      p.t.forEach((a, i) => { if (!a.length) return; const top = a[a.length - 1], l = { k: 't', i, j: a.length - 1, a }; if (this.toF(top)) add(RK(top) < 2 ? 100 : 60, [top], { k: 'f', i: this.suit(top) }); const j = p.dn[i]; if (j > 0 || a.length) { const cs = a.slice(j), d = this.drops({ ...l, j }, cs).filter((t) => t.k === 't'); for (const t of d) if (j > 0) add(80 + j, cs, t); else if (RK(cs[0]) !== 12) add(35, cs, t); } });
      if (p.w.length) { const c = p.w[p.w.length - 1]; for (const t of this.drops({ k: 'w' }, [c])) add(t.k === 'f' ? 55 : 50, [c], t); } if (!best && (p.s.length || p.w.length)) return { a: p.s.length ? [p.s[p.s.length - 1]] : [], at: [this.colX(6), 6] }; if (!best) return null; return { a: best.a, at: best.at };
    }
    ready() { return this.p.dn.every((n) => !n) && (this.dn === 1 || (!this.p.s.length && this.p.w.length < 2)); }
    home() { const p = this.p; for (let i = 0; i < 7; i++) { const a = p.t[i]; if (a.length && this.toF(a[a.length - 1])) return { a, j: a.length - 1 }; } if (p.w.length && this.toF(p.w[p.w.length - 1])) return { a: p.w, j: p.w.length - 1 }; if (this.dn === 1) for (const a of [p.w, p.s]) { const j = a.findIndex((c) => this.toF(c)); if (j >= 0) { const c = a.splice(j, 1)[0]; const q = [c]; this.v[c].tu = 1; return { a: q, j: 0 }; } } return null; }
  }

  /* ---- FreeCell ---- */
  class FreeCell extends Cards {
    deal(s) { return L.freecell(s); } setup() { this.cols = 8; }
    target() { const o = [], p = this.p; this.ty0 = 6 + this.ch + Math.max(14, this.H * 0.03); p.c.forEach((a, i) => a.forEach((c) => o.push({ c, x: this.colX(i), y: 6, u: 1 }))); p.f.forEach((a, i) => a.forEach((c) => o.push({ c, x: this.colX(4 + i), y: 6, u: 1 }))); p.t.forEach((a, i) => { const f = this.fan(i, this.ty0); a.forEach((c, k) => o.push({ c, x: this.colX(i), y: f[k], u: 1 })); }); return o; }
    slots(c) { for (let i = 0; i < 8; i++) { this.slot(c, this.colX(i), 6, i > 3 ? i - 4 : undefined); this.slot(c, this.colX(i), this.ty0); } }
    onStock() { return false; } cap(toEmpty) { const f = this.p.c.filter((a) => !a.length).length, e = this.p.t.filter((a) => !a.length).length - (toEmpty ? 1 : 0); return (f + 1) * Math.pow(2, Math.max(0, e)); }
    grab(l) { if (l.k !== 't') return l.k === 'c'; for (let j = l.j + 1; j < l.a.length; j++) if (!this.fits(l.a[j], l.a[j - 1])) return 0; return l.a.length - l.j <= Math.max(this.cap(false), this.cap(true)); }
    drops(l, cs) { const o = [], c = cs[0]; if (cs.length === 1 && this.toF(c)) o.push({ k: 'f', i: this.suit(c) }); this.p.t.forEach((a, i) => { if (l.k === 't' && l.i === i) return; if (a.length ? this.fits(c, a[a.length - 1]) && cs.length <= this.cap(false) : cs.length <= this.cap(true)) o.push({ k: 't', i }); }); if (cs.length === 1 && l.k !== 'c') this.p.c.forEach((a, i) => { if (!a.length) o.push({ k: 'c', i }); }); return o; }
    spot(t) { if (t.k === 'f') return [this.colX(4 + t.i), 6]; if (t.k === 'c') return [this.colX(t.i), 6]; const a = this.p.t[t.i], f = this.fan(t.i, this.ty0); return [this.colX(t.i), a.length ? f[a.length - 1] + this.ch * 0.3 : this.ty0]; }
    auto(l, cs) { const d = this.drops(l, cs); return d.find((t) => t.k === 'f') || d.find((t) => t.k === 't' && this.p.t[t.i].length) || (l.k === 't' && l.j === 0 ? null : d.find((t) => t.k === 't')) || d.find((t) => t.k === 'c') || null; }
    advise() { const p = this.p; let best = null; const add = (v, a, t) => { if (!best || v > best.v) best = { v, a, at: this.spot(t) }; }; const look = (k, a, i) => { if (!a.length) return; let j = a.length - 1; const top = a[j]; if (this.toF(top)) add(100 - RK(top), [top], { k: 'f', i: this.suit(top) }); if (k === 't') while (j > 0 && this.fits(a[j], a[j - 1])) j--; const cs = a.slice(j); for (const t of this.drops({ k, i, j, a }, cs)) if (t.k === 't' && p.t[t.i].length) add(k === 'c' ? 70 : 60 + (j === 0 ? 10 : 0), cs, t); }; p.c.forEach((a, i) => look('c', a, i)); p.t.forEach((a, i) => look('t', a, i)); if (!best) { const e = p.t.findIndex((a) => !a.length); const s = p.t.map((a, i) => [a, i]).filter((q) => q[0].length > 1).sort((a, b) => a[0].length - b[0].length)[0]; if (s) { const c = s[0][s[0].length - 1]; if (e >= 0) add(10, [c], { k: 't', i: e }); else { const f = p.c.findIndex((a) => !a.length); if (f >= 0) add(5, [c], { k: 'c', i: f }); } } } return best; }
    ready() { return this.p.t.every((a) => a.every((c, i) => !i || RK(c) < RK(a[i - 1]))); }
    home() { const p = this.p; for (const g of [p.t, p.c]) for (const a of g) if (a.length && this.toF(a[a.length - 1])) return { a, j: a.length - 1 }; return null; }
  }

  /* ---- Spider ---- */
  class Spider extends Cards {
    deal(s) { return L.spider(s); } setup() { this.cols = 10; this.N = { one: 1, two: 2, four: 4 }[this.o.lvl] || 1; } ns() { return this.N; }
    target() { const o = [], p = this.p, y = this.H - this.ch - 4; this.fy = y; p.t.forEach((a, i) => { const f = this.fan(i, 6); a.forEach((c, k) => o.push({ c, x: this.colX(i), y: f[k], u: k >= p.dn[i] })); }); p.s.forEach((c, k) => o.push({ c, x: this.colX(9) - Math.floor(k / 10) * this.cw * 0.24, y, u: 0 })); p.f.forEach((a, i) => a.forEach((c) => o.push({ c, x: this.mx + i * this.cw * 0.5, y, u: 1 }))); return o; }
    fan(i, top) { const H = this.H; this.H = H - this.ch - 12; const r = super.fan(i, top); this.H = H; return r; }
    src() { return [this.colX(9), this.H - this.ch - 4]; }
    slots(c) { for (let i = 0; i < 10; i++) this.slot(c, this.colX(i), 6); this.slot(c, this.colX(9), this.H - this.ch - 4); this.slot(c, this.mx, this.H - this.ch - 4); }
    onStock(px, py) { const n = Math.ceil(this.p.s.length / 10); if (!n || py < this.H - this.ch - 10 || px < this.colX(9) - (n - 1) * this.cw * 0.24 - 6) return false; this.push(this.snap()); for (let i = 0; i < 10; i++) this.p.t[i].push(this.p.s.pop()); this.mv++; this.sfx('slide'); this.sweep(); this.after(); return true; }
    grab(l) { if (l.k !== 't' || l.j < this.p.dn[l.i]) return 0; for (let j = l.j + 1; j < l.a.length; j++) if (RK(l.a[j]) !== RK(l.a[j - 1]) - 1 || this.suit(l.a[j]) !== this.suit(l.a[j - 1])) return 0; return 1; }
    drops(l, cs) { const o = [], c = cs[0]; this.p.t.forEach((a, i) => { if (i === l.i) return; if (!a.length || RK(a[a.length - 1]) === RK(c) + 1) o.push({ k: 't', i }); }); return o; }
    spot(t) { const a = this.p.t[t.i], f = this.fan(t.i, 6); return [this.colX(t.i), a.length ? f[a.length - 1] + this.ch * 0.3 : 6]; }
    auto(l, cs) { const d = this.drops(l, cs), s = (t) => { const a = this.p.t[t.i]; if (!a.length) return l.j === 0 ? -1 : 0; let v = 2; if (this.suit(a[a.length - 1]) === this.suit(cs[0])) { v = 50; for (let j = a.length - 1; j > this.p.dn[t.i] && this.suit(a[j]) === this.suit(a[j - 1]) && RK(a[j]) + 1 === RK(a[j - 1]); j--) v++; } return v; }; d.sort((a, b) => s(b) - s(a)); return d.length && s(d[0]) >= 0 ? d[0] : null; }
    sweep() { let g = false; this.p.t.forEach((a, i) => { if (a.length - this.p.dn[i] < 13) return; const s = a.slice(-13); if (RK(s[0]) === 12 && s.every((c, k) => RK(c) === 12 - k && this.suit(c) === this.suit(s[0]))) { this.p.f.push(a.splice(-13).reverse().reverse()); g = true; const x = this.colX(i); setTimeout(() => { this.sfx('clear', 3); this.st.burst(x + this.cw / 2, this.H * 0.4, ['#FFD75E', '#fff', '#E0313F'], 22, { v: 220 }); }, 120); } }); this.flip(); return g; }
    flip() { super.flip(); }
    go(l, t) { this.push(this.snap()); this.p.t[t.i].push(...l.a.splice(l.j)); this.mv++; this.flip(); this.sfx('card'); WP.vib(6); this.sweep(); this.after(); }
    won() { return this.p.f.length === 8; }
    advise() { let best = null; const p = this.p; p.t.forEach((a, i) => { if (!a.length) return; let j = a.length - 1; while (j > p.dn[i] && this.suit(a[j - 1]) === this.suit(a[j]) && RK(a[j - 1]) === RK(a[j]) + 1) j--; const cs = a.slice(j), on = j > 0 ? a[j - 1] : -1; for (const t of this.drops({ k: 't', i, j, a }, cs)) { const b = p.t[t.i]; let v; if (!b.length) { if (j === 0) continue; v = j === p.dn[i] && j > 0 ? 30 : 8; } else { const same = this.suit(b[b.length - 1]) === this.suit(cs[0]); v = same ? 60 : 24; if (j === p.dn[i] && j > 0) v += 25; if (j === 0) v += 20; if (on >= 0 && j > p.dn[i] && RK(on) === RK(cs[0]) + 1 && !same) continue; } v += cs.length * 0.5; if (!best || v > best.v) best = { v, a: cs, at: this.spot(t) }; } }); if (!best && p.s.length) return { a: [p.s[p.s.length - 1]], at: [this.colX(9), this.fy] }; return best; }
  }
  const pick = (k) => (seed, wins) => { const l = WP.deals[k]; if (!l) return seed; const n = wins < 3 ? Math.ceil(l.length * 0.15) : wins < 12 ? Math.ceil(l.length * 0.5) : l.length; return l[WP.hash('d' + seed) % n]; };
  WP.def({ id: 'klondike', col: '#1E7F4F', diff: ['draw1', 'draw3'], pts: [1, 2], deals: { draw1: 'k1', draw3: 'k3' }, pick, daily: () => 'draw1', make: Klondike });
  WP.def({ id: 'spider', col: '#7B2D43', diff: ['one', 'two', 'four'], pts: [1, 2, 3], deals: { one: 's1', two: 's2', four: 's4' }, pick, daily: () => 'one', make: Spider });
  WP.def({ id: 'freecell', col: '#245C8E', diff: ['classic'], pts: [2], deals: { classic: 'fc' }, pick, daily: () => 'classic', make: FreeCell });
  L.cls = { Klondike, FreeCell, Spider };
})();
