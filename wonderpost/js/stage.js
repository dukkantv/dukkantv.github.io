/* Wonderpost - tuval (canvas) motoru: çizim yardımcıları, yumuşak geçişler, parçacıklar.
   Ekran yalnızca bir şey değişince yeniden çizilir; bu pil ömrünü korur. */
'use strict';
(function () {
  const TAU = Math.PI * 2;
  const hex = (h) => { h = h.replace('#', ''); if (h.length === 3) h = h.replace(/./g, '$&$&'); const n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const out = (a) => '#' + a.map((v) => { v = Math.max(0, Math.min(255, Math.round(v))); return (v < 16 ? '0' : '') + v.toString(16); }).join('');
  const memo = {};
  const G = (WP.g = {
    TAU,
    mix(a, b, t) { const k = a + b + t; if (memo[k]) return memo[k]; const x = hex(a), y = hex(b); return (memo[k] = out([0, 1, 2].map((i) => x[i] + (y[i] - x[i]) * t))); },
    dark(a, t) { return G.mix(a, '#0b1220', t); },
    light(a, t) { return G.mix(a, '#ffffff', t); },
    alpha(a, o) { const x = hex(a); return 'rgba(' + x[0] + ',' + x[1] + ',' + x[2] + ',' + o + ')'; },
    lum(a) { const x = hex(a); return (x[0] * 0.299 + x[1] * 0.587 + x[2] * 0.114) / 255; },
    rr(c, x, y, w, h, r) {
      w = Math.max(0, w); h = Math.max(0, h); r = Math.max(0, Math.min(r, w / 2, h / 2)); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
    },
    box(c, x, y, w, h, r, col) { G.rr(c, x, y, w, h, r); c.fillStyle = col; c.fill(); },
    disc(c, x, y, r, col) { if (!(r > 0)) return; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = col; c.fill(); },
    ring(c, x, y, r, col, w) { if (!(r > 0)) return; c.beginPath(); c.arc(x, y, r, 0, TAU); c.strokeStyle = col; c.lineWidth = w; c.stroke(); },
    line(c, x1, y1, x2, y2, col, w) { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.strokeStyle = col; c.lineWidth = w; c.stroke(); },
    poly(c, p, col) { c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); c.fillStyle = col; c.fill(); },
    font: 'Jost, "Noto Sans", Roboto, "Helvetica Neue", Arial, sans-serif',
    /* büyük harf/rakam yüksekliğine göre dikey ortalanmış yazı */
    txt(c, s, x, y, size, col, o) {
      o = o || {}; c.font = (o.w || 600) + ' ' + size + 'px ' + G.font; c.textAlign = o.a || 'center'; c.textBaseline = 'alphabetic'; c.fillStyle = col;
      if (o.max) { const w = c.measureText(s).width; if (w > o.max) { size *= o.max / w; c.font = (o.w || 600) + ' ' + size + 'px ' + G.font; } }
      c.fillText(s, x, y + size * 0.35);
    },
    star(c, x, y, r, col, n, k) { n = n || 5; k = k || 0.45; c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + (i * Math.PI) / n, q = i % 2 ? r * k : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fillStyle = col; c.fill(); },
    heart(c, x, y, s, col) { c.beginPath(); c.moveTo(x, y + s * 0.42); c.bezierCurveTo(x - s * 0.75, y - s * 0.05, x - s * 0.42, y - s * 0.62, x, y - s * 0.22); c.bezierCurveTo(x + s * 0.42, y - s * 0.62, x + s * 0.75, y - s * 0.05, x, y + s * 0.42); c.fillStyle = col; c.fill(); },
    check(c, x, y, s, col, w) { c.beginPath(); c.moveTo(x - s * 0.5, y + s * 0.02); c.lineTo(x - s * 0.12, y + s * 0.38); c.lineTo(x + s * 0.52, y - s * 0.36); c.strokeStyle = col; c.lineWidth = w || s * 0.22; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); },
    cross(c, x, y, s, col, w) { c.beginPath(); c.moveTo(x - s, y - s); c.lineTo(x + s, y + s); c.moveTo(x + s, y - s); c.lineTo(x - s, y + s); c.strokeStyle = col; c.lineWidth = w || s * 0.4; c.lineCap = 'round'; c.stroke(); },
    canvas(w, h) { const d = WP.dpr(); const v = document.createElement('canvas'); v.width = Math.max(1, Math.round(w * d)); v.height = Math.max(1, Math.round(h * d)); const c = v.getContext('2d'); c.scale(d, d); v._w = w; v._h = h; return [v, c]; },
    put(c, v, x, y, w, h) { c.drawImage(v, x, y, w === undefined ? v._w : w, h === undefined ? v._h : h); }
  });
  WP.dpr = () => Math.min((typeof devicePixelRatio !== 'undefined' && devicePixelRatio) || 1, 3);

  const E = (WP.ease = {
    lin: (t) => t, in: (t) => t * t, out: (t) => 1 - (1 - t) * (1 - t) * (1 - t), io: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
    back: (t) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
    bounce: (t) => { const n = 7.5625, d = 2.75; if (t < 1 / d) return n * t * t; if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75; if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375; return n * (t -= 2.625 / d) * t + 0.984375; }
  });

  WP.Stage = class {
    constructor(cv) { this.cv = cv; this.c = cv.getContext('2d'); this.tw = []; this.ps = []; this.fl = []; this.game = null; this.raf = 0; this.w = this.h = 0; this.shakeT = 0; this.tick = this.tick.bind(this); }
    size() {
      const p = this.cv.parentElement, w = p.clientWidth, h = p.clientHeight, d = WP.dpr();
      if (!w || !h) return false;
      this.w = w; this.h = h; this.cv.width = Math.round(w * d); this.cv.height = Math.round(h * d); this.cv.style.width = w + 'px'; this.cv.style.height = h + 'px'; this.d = d;
      if (this.game && this.game.layout) this.game.layout(w, h);
      this.kick(); return true;
    }
    kick() { if (!this.raf) this.raf = requestAnimationFrame(this.tick); }
    clear() { this.tw = []; this.ps = []; this.fl = []; this.game = null; this.shakeT = 0; }
    /* fn(k) 0..1 arası çağrılır */
    tween(ms, fn, o) { o = o || {}; const t = { t0: performance.now() + (o.delay || 0), ms: Math.max(1, ms), fn, e: E[o.ease || 'out'], done: o.done }; this.tw.push(t); this.kick(); return t; }
    wait(ms) { return new Promise((r) => this.tween(ms, () => {}, { done: r })); }
    burst(x, y, col, n, o) {
      o = o || {}; const cols = Array.isArray(col) ? col : [col];
      if (this.ps.length > 260) return;
      for (let i = 0; i < (n || 10); i++) { const a = Math.random() * TAU, v = (o.v || 160) * (0.35 + Math.random() * 0.75); this.ps.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.up || 40), g: o.g === undefined ? 420 : o.g, r: (o.r || 4) * (0.6 + Math.random() * 0.7), life: 0, max: (o.life || 0.6) * (0.7 + Math.random() * 0.6), c: cols[i % cols.length], q: Math.random() * TAU, sq: o.sq }); }
      this.kick();
    }
    float(s, x, y, col, size) { this.fl.push({ s, x, y, c: col || '#fff', z: size || 22, t: 0 }); this.kick(); }
    shake(ms) { this.shakeT = performance.now() + (ms || 260); this.kick(); }
    confetti() { const p = ['#E0313F', '#1C5FB8', '#F2B632', '#2F9E6B', '#ffffff', '#7B4FB3']; for (let i = 0; i < 7; i++) this.burst(this.w * (0.12 + 0.76 * Math.random()), this.h * (0.15 + 0.35 * Math.random()), p, 16, { v: 260, life: 1.3, r: 5, sq: 1, g: 520, up: 160 }); }
    tick(now) {
      this.raf = 0;
      const dt = Math.min(0.05, (now - (this.last || now)) / 1000 || 0.016); this.last = now;
      let busy = false;
      if (this.tw.length) {
        const list = this.tw; this.tw = []; const done = [];
        for (const t of list) { if (now < t.t0) { this.tw.push(t); continue; } const k = Math.min(1, (now - t.t0) / t.ms); t.fn(t.e(k)); if (k < 1) this.tw.push(t); else if (t.done) done.push(t.done); }
        for (const f of done) f(); busy = busy || this.tw.length > 0;
      }
      for (const p of this.ps) { p.life += dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.q += dt * 6; }
      if (this.ps.length) this.ps = this.ps.filter((p) => p.life < p.max);
      for (const f of this.fl) f.t += dt; if (this.fl.length) this.fl = this.fl.filter((f) => f.t < 0.9);
      const c = this.c, d = this.d || 1;
      c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, this.w, this.h);
      if (this.shakeT > now) { const k = (this.shakeT - now) / 260; c.translate(Math.sin(now / 18) * 5 * k, Math.cos(now / 23) * 2 * k); busy = true; }
      if (this.game) { c.save(); const more = this.game.draw(c, now, dt); c.restore(); if (more) busy = true; }
      for (const p of this.ps) { const k = 1 - p.life / p.max; c.globalAlpha = Math.min(1, k * 1.6); c.fillStyle = p.c; if (p.sq) { c.save(); c.translate(p.x, p.y); c.rotate(p.q); c.fillRect(-p.r, -p.r * 0.6, p.r * 2, p.r * 1.2); c.restore(); } else { c.beginPath(); c.arc(p.x, p.y, p.r * (0.4 + 0.6 * k), 0, TAU); c.fill(); } }
      c.globalAlpha = 1;
      for (const f of this.fl) { const k = f.t / 0.9; c.globalAlpha = k > 0.6 ? (1 - k) / 0.4 : 1; const y = f.y - 34 * E.out(k), z = f.z * (k < 0.15 ? 0.6 + k * 2.7 : 1); c.lineJoin = 'round'; c.font = '800 ' + z + 'px ' + G.font; c.textAlign = 'center'; c.lineWidth = z * 0.22; c.strokeStyle = 'rgba(10,18,36,.55)'; c.strokeText(f.s, f.x, y + z * 0.35); G.txt(c, f.s, f.x, y, z, f.c, { w: 800 }); }
      c.globalAlpha = 1;
      if (busy || this.ps.length || this.fl.length || this.tw.length) this.kick(); else this.last = 0;
    }
  };
})();
