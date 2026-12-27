/* Wonderpost - ortak çizimler: tırtıklı pul, posta damgası, oyun pullarının resimleri, arayüz simgeleri. */
'use strict';
(function () {
  const G = WP.g, TAU = Math.PI * 2, A = (WP.art = {}), cache = new Map();
  A.cached = (key, w, h, fn) => { key += '|' + Math.round(w * 4) + '|' + Math.round(h * 4) + '|' + WP.dpr(); let v = cache.get(key); if (v) return v; const [cv, c] = G.canvas(w, h); fn(c, w, h); if (cache.size > 700) cache.clear(); cache.set(key, cv); return cv; };
  A.flush = () => cache.clear();

  /* tırtıklı kenar: yarım daireler içe doğru ısırır */
  A.perf = (c, x, y, w, h, t) => {
    const nx = Math.max(4, Math.round(w / t)), ny = Math.max(4, Math.round(h / t)), dx = w / nx, dy = h / ny, r = Math.min(dx, dy) * 0.29, P = Math.PI;
    c.beginPath(); c.moveTo(x, y);
    for (let i = 0; i < nx; i++) c.arc(x + dx * (i + 0.5), y, r, P, 0, true); c.lineTo(x + w, y);
    for (let i = 0; i < ny; i++) c.arc(x + w, y + dy * (i + 0.5), r, -P / 2, P / 2, true); c.lineTo(x + w, y + h);
    for (let i = nx - 1; i >= 0; i--) c.arc(x + dx * (i + 0.5), y + h, r, 0, P, true); c.lineTo(x, y + h);
    for (let i = ny - 1; i >= 0; i--) c.arc(x, y + dy * (i + 0.5), r, P / 2, -P / 2, true); c.closePath();
  };
  /* küçük pul: oyun taşı olarak da kullanılır. o: {t: diş aralığı, m: kenar payı, sh: gölge} */
  A.stamp = (c, x, y, w, h, col, o) => {
    o = o || {}; const t = o.t || w / 6, m = o.m === undefined ? w * 0.1 : o.m, paper = o.paper || '#fffefb';
    if (o.sh !== 0) { c.save(); c.translate(0, o.sh || w * 0.035); A.perf(c, x, y, w, h, t); c.fillStyle = 'rgba(10,20,45,.28)'; c.fill(); c.restore(); }
    A.perf(c, x, y, w, h, t); c.fillStyle = paper; c.fill();
    if (col) { c.fillStyle = col; c.fillRect(x + m, y + m, w - m * 2, h - m * 2); }
  };
  A.cell = (s, col) => A.cached('cell' + col, s, s, (c) => {
    const k = s * 0.03; A.stamp(c, k, k * 0.6, s - k * 2, s - k * 2.4, col, { t: s / 5.4, m: s * 0.115, sh: s * 0.04 });
    const m = k + s * 0.115, w = s - m * 2; c.save(); c.beginPath(); c.rect(m, k * 0.6 + s * 0.115, w, w - k * 0.4); c.clip(); c.fillStyle = G.alpha(G.light(col, 0.5), 0.5); c.beginPath(); c.moveTo(0, s * 0.72); c.lineTo(s * 0.72, 0); c.lineTo(0, 0); c.fill(); c.restore();
  });

  /* posta damgası */
  A.postmark = (c, x, y, r, col, a, b, rot) => {
    c.save(); c.translate(x, y); c.rotate(rot === undefined ? -0.22 : rot); G.ring(c, 0, 0, r, col, r * 0.06); G.ring(c, 0, 0, r * 0.68, col, r * 0.045);
    G.txt(c, a, 0, b ? -r * 0.16 : 0, r * 0.46, col, { w: 700, max: r * 1.2 }); if (b) G.txt(c, b, 0, r * 0.27, r * 0.29, col, { w: 600, max: r * 1.1 });
    c.fillStyle = col; for (let i = 0; i < 22; i++) { const q = (i / 22) * TAU; c.beginPath(); c.arc(Math.cos(q) * r * 0.84, Math.sin(q) * r * 0.84, r * 0.035, 0, TAU); c.fill(); }
    c.restore();
  };
  A.waves = (c, x, y, w, h, col, n) => { c.strokeStyle = col; c.lineWidth = Math.max(1.5, h * 0.05); c.lineCap = 'round'; for (let i = 0; i < n; i++) { c.beginPath(); for (let k = 0; k <= 24; k++) { const px = x + (w * k) / 24, py = y + (h * (i + 0.5)) / n + Math.sin((k / 24) * Math.PI * 4) * h * 0.06; k ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke(); } };

  /* ---- oyun pulları: 100x100 alanda çizilir ---- */
  const W = '#ffffff', K = '#17233f';
  const card = (c, x, y, w, h, rot, r, s, red) => { c.save(); c.translate(x, y); c.rotate(rot); G.box(c, -w / 2 + 1, -h / 2 + 2.5, w, h, 5, 'rgba(0,0,0,.25)'); G.box(c, -w / 2, -h / 2, w, h, 5, W); G.txt(c, r, -w / 2 + 10, -h / 2 + 11, 15, red ? '#d9293a' : K, { w: 700 }); A.suit(c, s, 0, 7, w * 0.44, red ? '#d9293a' : K); c.restore(); };
  /* iskambil sembolleri: 0 maça 1 kupa 2 sinek 3 karo */
  A.suit = (c, s, x, y, z, col) => {
    c.save(); c.translate(x, y); c.scale(z / 100, z / 100); c.fillStyle = col; c.beginPath();
    if (s === 1) { c.moveTo(0, 48); c.bezierCurveTo(-70, 0, -50, -52, -24, -48); c.bezierCurveTo(-8, -46, 0, -32, 0, -24); c.bezierCurveTo(0, -32, 8, -46, 24, -48); c.bezierCurveTo(50, -52, 70, 0, 0, 48); }
    else if (s === 3) { c.moveTo(0, -52); c.quadraticCurveTo(14, -22, 38, 0); c.quadraticCurveTo(14, 22, 0, 52); c.quadraticCurveTo(-14, 22, -38, 0); c.quadraticCurveTo(-14, -22, 0, -52); }
    else if (s === 0) { c.moveTo(0, -52); c.bezierCurveTo(20, -20, 48, -4, 46, 16); c.bezierCurveTo(44, 36, 16, 38, 5, 20); c.quadraticCurveTo(8, 42, 20, 50); c.lineTo(-20, 50); c.quadraticCurveTo(-8, 42, -5, 20); c.bezierCurveTo(-16, 38, -44, 36, -46, 16); c.bezierCurveTo(-48, -4, -20, -20, 0, -52); }
    else { c.arc(0, -27, 22, 0, TAU); c.closePath(); c.moveTo(-2, 10); c.arc(-24, 10, 22, 0, TAU); c.closePath(); c.moveTo(46, 10); c.arc(24, 10, 22, 0, TAU); c.closePath(); c.moveTo(-8, -10); c.lineTo(8, -10); c.lineTo(7, 14); c.quadraticCurveTo(9, 40, 20, 50); c.lineTo(-20, 50); c.quadraticCurveTo(-9, 40, -7, 14); c.closePath(); }
    c.fill(); c.restore();
  };
  A.plane = (c, x, y, z, col, rot) => { c.save(); c.translate(x, y); c.rotate(rot || 0); c.scale(z / 100, z / 100); c.fillStyle = col; c.beginPath(); c.moveTo(50, 0); c.quadraticCurveTo(46, -8, 30, -8); c.lineTo(12, -8); c.lineTo(-12, -46); c.lineTo(-22, -46); c.lineTo(-10, -8); c.lineTo(-32, -7); c.lineTo(-42, -20); c.lineTo(-50, -20); c.lineTo(-44, 0); c.lineTo(-50, 20); c.lineTo(-42, 20); c.lineTo(-32, 7); c.lineTo(-10, 8); c.lineTo(-22, 46); c.lineTo(-12, 46); c.lineTo(12, 8); c.lineTo(30, 8); c.quadraticCurveTo(46, 8, 50, 0); c.fill(); c.restore(); };
  const I = (A.icon = {
    blocks(c) { const s = 19, b = (x, y, q) => c.drawImage(A.cell(40, q), 12 + x * s, 12 + y * s, s, s); [[0, 3], [1, 3], [2, 3], [3, 3], [0, 2]].forEach((p) => b(p[0], p[1], '#F2B418')); [[1, 2], [2, 2]].forEach((p) => b(p[0], p[1], '#E23B3B')); c.save(); c.translate(6, -4); [[2, 0], [3, 0], [3, 1]].forEach((p) => b(p[0], p[1], '#22B5C1')); c.restore(); },
    sudoku(c) { G.box(c, 15, 15, 70, 70, 5, W); c.fillStyle = '#cfeaf0'; c.fillRect(38.3, 15, 23.4, 70); c.fillRect(15, 38.3, 70, 23.4); for (const k of [38.3, 61.7]) { G.line(c, k, 15, k, 85, K, 1.6); G.line(c, 15, k, 85, k, K, 1.6); } [['5', 0, 0], ['3', 2, 0], ['7', 1, 1, 1], ['1', 0, 2], ['9', 2, 2]].forEach((q) => G.txt(c, q[0], 26.7 + q[1] * 23.3, 26.7 + q[2] * 23.3, 21, q[3] ? '#d9293a' : K, { w: 700 })); },
    klondike(c) { card(c, 36, 54, 40, 56, -0.24, 'Q', 1, 1); card(c, 62, 50, 40, 56, 0.16, 'K', 0); },
    spider(c) { for (let i = 0; i < 3; i++) card(c, 50, 36 + i * 18, 46, 54, 0, 'KQJ'[i], 0); },
    freecell(c) { [0, 1, 2, 3].forEach((s) => { const x = 28 + (s % 2) * 44, y = 29 + ((s / 2) | 0) * 42; G.box(c, x - 17, y - 18, 34, 37, 5, W); A.suit(c, s, x, y, 24, s % 2 ? '#d9293a' : K); }); },
    mahjong(c) { const t = (x, y, f) => { G.box(c, x + 3, y + 4, 33, 42, 5, '#1e6b4b'); G.box(c, x + 1.5, y + 2, 33, 42, 5, '#d9ceb0'); G.box(c, x, y, 33, 42, 5, '#fffaf0'); f(x + 16.5, y + 21); }; t(14, 12, (x, y) => { for (const k of [-10, 0, 10]) G.disc(c, x + k * 0.55, y + k, 4.6, k ? '#1c5fb8' : '#d9293a'); }); t(52, 12, (x, y) => { for (const k of [-7, 0, 7]) G.box(c, x + k - 2.2, y - 13, 4.4, 26, 2.2, '#23875a'); }); t(33, 46, (x, y) => { for (let i = 0; i < 6; i++) G.disc(c, x + Math.cos((i * TAU) / 6) * 7, y + Math.sin((i * TAU) / 6) * 7, 4.6, '#e86aa6'); G.disc(c, x, y, 4.4, '#f2b418'); }); },
    trio(c) { [[27, 32, 'sun'], [50, 58, 'sun'], [73, 32, 'sun']].forEach((q) => { G.box(c, q[0] - 17, q[1] - 15, 34, 36, 7, 'rgba(0,0,0,.22)'); G.box(c, q[0] - 17, q[1] - 18, 34, 36, 7, W); A.face(c, q[2], q[0], q[1], 26); }); },
    merge(c) { [['2', 14, 14, '#7C8AA5'], ['4', 52, 14, '#2FA35B'], ['8', 14, 52, '#2F7DE1'], ['16', 52, 52, '#E23B3B']].forEach((q) => { A.stamp(c, q[1], q[2], 34, 34, q[3], { t: 6.8, m: 4 }); G.txt(c, q[0], q[1] + 17, q[2] + 17, 17, W, { w: 800 }); }); },
    mines(c) { for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) G.box(c, 15 + x * 24, 15 + y * 24, 22, 22, 4, (x + y) % 2 ? '#dfe7f2' : W); G.txt(c, '1', 26, 26, 17, '#1c5fb8', { w: 800 }); G.txt(c, '2', 74, 50, 17, '#23875a', { w: 800 }); G.line(c, 45, 40, 45, 62, K, 2.6); G.poly(c, [45, 39, 60, 46, 45, 53], '#d9293a'); for (let i = 0; i < 8; i++) { const a = (i * TAU) / 8; G.line(c, 26, 74, 26 + Math.cos(a) * 9.5, 74 + Math.sin(a) * 9.5, K, 2); } G.disc(c, 26, 74, 6.6, K); },
    nonogram(c) { const p = ['0110110', '1111111', '1111111', '1111111', '0111110', '0011100', '0001000']; G.box(c, 14, 14, 72, 72, 4, W); p.forEach((r, y) => [...r].forEach((v, x) => { c.fillStyle = v === '1' ? '#8A3F86' : '#f1e4f0'; c.fillRect(16.5 + x * 9.7, 17 + y * 9.7, 8.7, 8.7); })); },
    inks(c) { const b = (x, q) => { c.save(); G.rr(c, x - 9, 20, 18, 60, 8); c.fillStyle = 'rgba(255,255,255,.28)'; c.fill(); c.clip(); q.forEach((k, i) => { c.fillStyle = k; c.fillRect(x - 9, 67 - i * 13, 18, 13.5); }); c.restore(); G.rr(c, x - 9, 20, 18, 60, 8); c.strokeStyle = W; c.lineWidth = 2.4; c.stroke(); G.box(c, x - 11, 16, 22, 6, 3, W); }; b(24, ['#E23B3B', '#E23B3B', '#E23B3B']); b(50, ['#22B5C1', '#F2B418', '#22B5C1']); b(76, ['#F2B418', '#F2B418']); },
    routes(c) { const l = (q, col) => { c.beginPath(); q.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.strokeStyle = col; c.lineWidth = 9; c.lineCap = c.lineJoin = 'round'; c.stroke(); G.disc(c, q[0][0], q[0][1], 9, col); const e = q[q.length - 1]; G.disc(c, e[0], e[1], 9, col); G.disc(c, q[0][0], q[0][1], 3.6, W); G.disc(c, e[0], e[1], 3.6, W); }; l([[22, 24], [50, 24], [50, 50], [78, 50]], '#F2B418'); l([[22, 50], [22, 78], [78, 78]], '#E23B3B'); A.plane(c, 77, 24, 25, W, -0.5); },
    arrows(c) { const l = (q, col, dx, dy) => { c.beginPath(); q.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.strokeStyle = col; c.lineWidth = 7.5; c.lineCap = c.lineJoin = 'round'; c.stroke(); const e = q[q.length - 1]; G.poly(c, [e[0] + dx * 13, e[1] + dy * 13, e[0] - dy * 10, e[1] + dx * 10, e[0] + dy * 10, e[1] - dx * 10], col); }; l([[20, 76], [20, 48], [44, 48], [44, 28]], W, 0, -1); l([[44, 76], [66, 76], [66, 56]], '#17233f', 0, -1); l([[62, 24], [74, 24]], '#FFD75E', 1, 0); },
    words(c) { G.box(c, 13, 13, 74, 74, 5, W); const t = ['PARI', 'OTUS', 'SKYA', 'TREE']; c.save(); c.strokeStyle = '#ffd75e'; c.lineWidth = 15; c.lineCap = 'round'; c.beginPath(); c.moveTo(23, 23); c.lineTo(23, 77); c.stroke(); c.restore(); t.forEach((r, y) => [...r].forEach((q, x) => G.txt(c, q, 23 + x * 18, 23 + y * 18, 15, K, { w: 700 }))); },
    four(c) { G.box(c, 12, 20, 76, 62, 8, '#1c5fb8'); for (let y = 0; y < 3; y++) for (let x = 0; x < 4; x++) G.disc(c, 23.5 + x * 17.7, 32 + y * 19, 7, ['#dbe8f8', '#ffd75e', '#e23b3b'][[0, 1, 0, 0, 0, 2, 1, 0, 2, 2, 1, 1][y * 4 + x]]); G.disc(c, 76.6, 12, 7, '#ffd75e'); },
    reversi(c) { G.box(c, 13, 13, 74, 74, 6, '#1f7a4d'); for (const k of [37.6, 62.3]) { G.line(c, k, 13, k, 87, 'rgba(0,0,0,.3)', 1.6); G.line(c, 13, k, 87, k, 'rgba(0,0,0,.3)', 1.6); } [[0, 0, 1], [1, 0, 0], [1, 1, 1], [2, 1, 0], [0, 1, 0], [2, 2, 1]].forEach((q) => { G.disc(c, 25.3 + q[0] * 24.7, 27 + q[1] * 24.7, 9.4, 'rgba(0,0,0,.3)'); G.disc(c, 25.3 + q[0] * 24.7, 25.3 + q[1] * 24.7, 9.4, q[2] ? W : K); }); },
    checkers(c) { for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { c.fillStyle = (x + y) % 2 ? '#7a4a2b' : '#f3e2c4'; c.fillRect(13 + x * 18.5, 13 + y * 18.5, 18.6, 18.6); } [[1, 0, 0], [3, 0, 0], [2, 1, 0], [1, 2, 1], [0, 3, 1], [2, 3, 1]].forEach((q) => { const x = 22.2 + q[0] * 18.5, y = 22.2 + q[1] * 18.5, k = q[2] ? '#fff7e6' : '#c8373e'; G.disc(c, x, y + 1.6, 7.4, 'rgba(0,0,0,.35)'); G.disc(c, x, y, 7.4, k); G.ring(c, x, y, 4.4, G.dark(k, 0.2), 1.2); }); }
  });

  /* tam pul: çerçeve + oyun resmi + küçük değer yazısı */
  A.gameStamp = (id, w) => A.cached('gs' + id, w, w, (c) => {
    const col = WP.games[id].col, k = w / 120; c.save(); c.scale(k, k);
    A.stamp(c, 2, 1, 116, 115, null, { t: 9.7, sh: 3.4 }); c.beginPath(); c.rect(10, 9, 100, 99); c.clip(); c.fillStyle = col; c.fillRect(10, 9, 100, 99);
    c.save(); c.translate(60, 60); c.fillStyle = G.alpha(G.light(col, 0.4), 0.3); for (let i = 0; i < 16; i += 2) { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 90, (i * TAU) / 16, ((i + 1) * TAU) / 16); c.fill(); } c.restore();
    c.translate(10, 8.5); I[id](c); c.restore();
  });

  /* ---- 26 küçük resim: Üçlü Eşleştirme ve başarımlarda ---- */
  const F = {
    sun(c) { for (let i = 0; i < 10; i++) { c.save(); c.rotate((i * TAU) / 10); G.poly(c, [-6, -32, 6, -32, 0, -47], '#F29A18'); c.restore(); } G.disc(c, 0, 0, 27, '#FFC93C'); },
    moon(c) { c.fillStyle = '#5B6FC4'; c.beginPath(); c.arc(0, 0, 38, 0.6, TAU - 0.9); c.quadraticCurveTo(-14, 6, 31, 21.4); c.fill(); G.star(c, 24, -14, 11, '#F2B418'); },
    star(c) { G.star(c, 0, 3, 46, '#E59E0B', 5, 0.5); G.star(c, 0, 1, 36, '#FFD75E', 5, 0.5); },
    plane(c) { A.plane(c, 0, 0, 92, '#2F7DE1', -0.785); },
    boat(c) { G.poly(c, [-2, -44, -2, 14, -34, 14], '#E23B3B'); G.poly(c, [5, -34, 5, 14, 32, 14], '#F4A58A'); c.beginPath(); c.moveTo(-42, 20); c.lineTo(42, 20); c.quadraticCurveTo(32, 42, 18, 42); c.lineTo(-20, 42); c.quadraticCurveTo(-34, 40, -42, 20); c.fillStyle = '#3D4AA8'; c.fill(); },
    balloon(c) { c.fillStyle = '#E23B3B'; c.beginPath(); c.arc(0, -12, 32, 0, TAU); c.fill(); G.poly(c, [-24, 9, 24, 9, 9, 28, -9, 28], '#E23B3B'); c.fillStyle = '#FFD75E'; c.beginPath(); c.ellipse(0, -11, 12, 33, 0, 0, TAU); c.fill(); G.poly(c, [-8, 18, 8, 18, 6, 28, -6, 28], '#FFD75E'); G.box(c, -9, 33, 18, 13, 3, '#8B5A34'); },
    tent(c) { G.poly(c, [0, -36, 46, 34, -46, 34], '#2FA35B'); G.poly(c, [0, -36, 18, 34, -18, 34], '#1D6E3D'); G.poly(c, [0, -14, 9, 34, -9, 34], '#12351f'); G.line(c, 0, -36, 0, -46, '#8B5A34', 4); },
    palm(c) { c.strokeStyle = '#8B5A34'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(-4, 42); c.quadraticCurveTo(-10, 6, 4, -16); c.stroke(); c.fillStyle = '#2FA35B'; for (const a of [-2.9, -2.2, -1.2, -0.45, 0.35, 2.7]) { c.save(); c.translate(4, -18); c.rotate(a); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(18, -16, 40, 4); c.quadraticCurveTo(18, 2, 0, 0); c.fill(); c.restore(); } G.disc(c, 1, -14, 5.5, '#5a3516'); G.disc(c, 9, -12, 5.5, '#5a3516'); },
    cactus(c) { c.strokeStyle = '#2FA35B'; c.lineCap = 'round'; c.lineWidth = 19; c.beginPath(); c.moveTo(0, 30); c.lineTo(0, -32); c.stroke(); c.lineWidth = 11; c.beginPath(); c.moveTo(-26, -14); c.lineTo(-26, 4); c.lineTo(0, 4); c.moveTo(26, -22); c.lineTo(26, -4); c.lineTo(0, -4); c.lineJoin = 'round'; c.stroke(); G.disc(c, 0, -43, 6, '#E86AA6'); G.box(c, -20, 28, 40, 16, 4, '#C8623A'); },
    fish(c) { G.poly(c, [18, 0, 46, -24, 46, 24], '#E0661A'); c.fillStyle = '#F58A2B'; c.beginPath(); c.ellipse(-8, 0, 36, 25, 0, 0, TAU); c.fill(); c.fillStyle = W; c.beginPath(); c.ellipse(-6, 0, 6.5, 24.4, 0, 0, TAU); c.fill(); G.disc(c, -27, -5, 5.5, K); },
    shell(c) { c.fillStyle = '#F29BB8'; c.beginPath(); c.moveTo(0, 38); c.bezierCurveTo(-62, 10, -42, -40, 0, -40); c.bezierCurveTo(42, -40, 62, 10, 0, 38); c.fill(); c.strokeStyle = '#C95B84'; c.lineWidth = 4; c.lineCap = 'round'; for (const a of [-26, -13, 0, 13, 26]) { c.beginPath(); c.moveTo(a * 0.2, 30); c.lineTo(a * 1.05, -30 + Math.abs(a) * 0.35); c.stroke(); } G.box(c, -11, 32, 22, 11, 3, '#C95B84'); },
    anchor(c) { c.strokeStyle = '#1c5fb8'; c.lineWidth = 9; c.lineCap = 'round'; G.ring(c, 0, -33, 9, '#1c5fb8', 7); c.beginPath(); c.moveTo(0, -22); c.lineTo(0, 38); c.moveTo(-17, -9); c.lineTo(17, -9); c.moveTo(-34, 10); c.quadraticCurveTo(-28, 38, 0, 39); c.quadraticCurveTo(28, 38, 34, 10); c.strokeStyle = '#1c5fb8'; c.lineWidth = 9; c.stroke(); },
    compass(c) { G.disc(c, 0, 0, 42, '#C28A1C'); G.disc(c, 0, 0, 34, '#fff8e6'); c.save(); c.rotate(0.6); G.poly(c, [0, -29, 8, 0, -8, 0], '#d9293a'); G.poly(c, [0, 29, 8, 0, -8, 0], '#17233f'); c.restore(); G.disc(c, 0, 0, 4, '#C28A1C'); },
    camera(c) { G.box(c, -16, -34, 32, 18, 5, '#3c4a68'); G.box(c, -44, -24, 88, 58, 10, '#4c5d80'); G.disc(c, 0, 5, 22, '#eaf1fb'); G.disc(c, 0, 5, 16, '#17233f'); G.disc(c, -5, 0, 5, '#7db2ff'); G.box(c, 25, -16, 11, 8, 2, '#ffd75e'); },
    bag(c) { c.strokeStyle = '#5a3516'; c.lineWidth = 7; c.strokeRect(-14, -38, 28, 18); G.box(c, -42, -24, 84, 62, 9, '#B8672F'); c.fillStyle = '#8A4719'; c.fillRect(-26, -24, 9, 62); c.fillRect(17, -24, 9, 62); G.disc(c, 0, 9, 10, '#ffd75e'); G.star(c, 0, 9, 7, '#d9293a'); },
    mug(c) { G.ring(c, 27, 4, 13, '#1b8a9a', 7); G.box(c, -32, -22, 58, 56, 11, '#22B5C1'); c.fillStyle = '#5a3516'; c.beginPath(); c.ellipse(-3, -21, 28, 7, 0, 0, TAU); c.fill(); c.strokeStyle = '#aebbd0'; c.lineWidth = 4.5; c.lineCap = 'round'; for (const x of [-14, 5]) { c.beginPath(); c.moveTo(x, -31); c.quadraticCurveTo(x + 8, -37, x, -44); c.stroke(); } },
    leaf(c) { c.save(); c.rotate(0.6); c.fillStyle = '#4CAF50'; c.beginPath(); c.moveTo(0, -46); c.bezierCurveTo(36, -20, 32, 22, 0, 34); c.bezierCurveTo(-32, 22, -36, -20, 0, -46); c.fill(); c.strokeStyle = '#1D6E3D'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -30); c.lineTo(0, 46); c.moveTo(0, 2); c.lineTo(15, -11); c.moveTo(0, 14); c.lineTo(-15, 1); c.stroke(); c.restore(); },
    flower(c) { for (let i = 0; i < 6; i++) G.disc(c, Math.cos((i * TAU) / 6) * 23, Math.sin((i * TAU) / 6) * 23, 17, i % 2 ? '#8A4FC4' : '#A673D9'); G.disc(c, 0, 0, 15, '#FFD75E'); },
    tulip(c) { G.line(c, 0, 4, 0, 44, '#2FA35B', 7); c.fillStyle = '#2FA35B'; c.beginPath(); c.moveTo(0, 42); c.quadraticCurveTo(-30, 34, -28, 8); c.quadraticCurveTo(-6, 16, 0, 42); c.fill(); c.fillStyle = '#E23B3B'; c.beginPath(); c.moveTo(-23, -38); c.lineTo(-9, -24); c.lineTo(0, -44); c.lineTo(9, -24); c.lineTo(23, -38); c.quadraticCurveTo(30, 8, 0, 8); c.quadraticCurveTo(-30, 8, -23, -38); c.fill(); },
    cherry(c) { c.strokeStyle = '#3f7d2c'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(-18, 12); c.quadraticCurveTo(-8, -24, 14, -40); c.quadraticCurveTo(18, -12, 20, 14); c.stroke(); G.disc(c, -19, 22, 19, '#D1203A'); G.disc(c, 21, 24, 19, '#E23B3B'); G.disc(c, -25, 16, 5, '#ff9aa6'); G.disc(c, 15, 18, 5, '#ff9aa6'); },
    lemon(c) { c.save(); c.rotate(-0.5); c.fillStyle = '#F2C21A'; c.beginPath(); c.ellipse(0, 0, 36, 27, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(36, 0, 9, 7, 0, 0, TAU); c.fill(); c.fillStyle = '#FFE680'; c.beginPath(); c.ellipse(-8, -10, 14, 6, -0.3, 0, TAU); c.fill(); c.restore(); c.fillStyle = '#2FA35B'; c.beginPath(); c.ellipse(-27, 27, 15, 7, -0.6, 0, TAU); c.fill(); },
    mushroom(c) { G.box(c, -13, -4, 26, 44, 10, '#fbeed6'); c.fillStyle = '#D1203A'; c.beginPath(); c.arc(0, 0, 42, Math.PI, 0); c.quadraticCurveTo(0, 12, -42, 0); c.fill(); G.disc(c, -16, -18, 8, W); G.disc(c, 14, -23, 6.5, W); G.disc(c, 25, -7, 5, W); },
    bell(c) { c.fillStyle = '#E59E0B'; c.beginPath(); c.moveTo(-34, 24); c.quadraticCurveTo(-22, 14, -22, -10); c.quadraticCurveTo(-20, -36, 0, -36); c.quadraticCurveTo(20, -36, 22, -10); c.quadraticCurveTo(22, 14, 34, 24); c.closePath(); c.fill(); G.disc(c, 0, 32, 9, '#8A5A0A'); G.disc(c, 0, -40, 6, '#8A5A0A'); G.box(c, -36, 20, 72, 8, 4, '#FFC93C'); },
    key(c) { c.save(); c.rotate(-0.785); G.ring(c, -20, 0, 15, '#7C8AA5', 10); G.box(c, -6, -5, 50, 10, 3, '#7C8AA5'); G.box(c, 24, 0, 8, 17, 2, '#7C8AA5'); G.box(c, 37, 0, 8, 13, 2, '#7C8AA5'); c.restore(); },
    gem(c) { G.poly(c, [-24, -30, 24, -30, 44, -6, 0, 40, -44, -6], '#22B5C1'); G.poly(c, [-24, -30, 0, -6, -44, -6], '#7fe3ea'); G.poly(c, [24, -30, 0, -6, 44, -6], '#4fd0da'); G.poly(c, [-24, -30, 24, -30, 0, -6], '#b6f3f6'); G.poly(c, [-14, -6, 14, -6, 0, 40], '#179aa6'); },
    lamp(c) { G.poly(c, [-14, 40, 14, 40, 10, -8, -10, -8], '#fffefb'); G.poly(c, [-12.6, 24, 12.6, 24, 11.6, 8, -11.6, 8], '#E23B3B'); G.poly(c, [-10.5, -2, 10.5, -2, 10, -8, -10, -8], '#E23B3B'); G.box(c, -13, -25, 26, 17, 3, '#FFD75E'); G.poly(c, [0, -44, 17, -25, -17, -25], '#17233f'); G.box(c, -26, 38, 52, 7, 3, '#7C8AA5'); G.poly(c, [16, -22, 46, -32, 46, -6, 16, -12], 'rgba(255,215,94,.55)'); }
  };
  A.faces = Object.keys(F);
  A.face = (c, k, x, y, z) => { c.save(); c.translate(x, y); c.scale(z / 100, z / 100); F[k](c); c.restore(); };

  /* arayüz simgeleri (SVG yolu, 24x24) */
  const S = {
    back: 'M15 5l-7 7 7 7', close: 'M6 6l12 12M18 6L6 18', undo: 'M8 8H15a5 5 0 0 1 0 10H9M8 8l4-4M8 8l4 4', bulb: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3z', pencil: 'M4 20l1-4L16.5 4.5a2 2 0 0 1 3 3L8 19l-4 1zM14.5 6.5l3 3', erase: 'M8 19h12M5 14l8.5-8.5a2 2 0 0 1 2.8 0l3.2 3.2a2 2 0 0 1 0 2.8L12 19H9l-4-4a.7.7 0 0 1 0-1zM9.5 9.5l6 6', shuffle: 'M3 7h3.5L15 17h6M3 17h3.5l2.2-2.6M13.2 9.2L15 7h6M18 4l3 3-3 3M18 14l3 3-3 3', fillsq: 'M5 5h14v14H5zM8.500 8.500h7v7h-7zM8.500 12h7M12 8.500v7', flag: 'M6 21V4M6 5h11l-2.5 3.5L17 12H6', dig: 'M12 3v11M8 10l4 4 4-4M5 20h14', gear: 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.2 2.2M16.2 16.2l2.2 2.2M5.6 18.4l2.2-2.2M16.2 7.8l2.2-2.2', help: 'M9 9a3 3 0 1 1 4.4 2.6c-.9.5-1.4 1.1-1.4 2.1M12 17.4v.1M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', share: 'M12 15V4M8 7.5L12 3.5l4 4M6 12v7a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1v-7', plus: 'M12 5v14M5 12h14', check: 'M5 12.5l4.5 4.5L19 7.5', lock: 'M7 11V8a5 5 0 0 1 10 0v3M6 11h12v9H6z', again: 'M19 12a7 7 0 1 1-2.2-5.1M19 4v4h-4', home: 'M4 11l8-7 8 7M6 10v9h12v-9M10 19v-5h4v5', cal: 'M5 6h14v14H5zM5 10h14M9 3.5V7M15 3.5V7M9 14h2M13 14h2', album: 'M3.5 6h17v12h-17zM3.5 15l5-5 4.5 5 2.5-2.5 5 4.5M16 9.6v.1', user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20c.8-3.6 3.6-5.5 7.5-5.5s6.7 1.9 7.5 5.5', magnet: 'M6 4v8a6 6 0 0 0 12 0V4h-4v8a2 2 0 0 1-4 0V4zM6 8h4M14 8h4', bottle: 'M9.5 3h5M10.5 3v4L8 10v10a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V10l-2.500-3V3M12 13v5M9.500 15.500h5', swap: 'M7 4v13M3.500 7.500L7 4l3.500 3.500M17 20V7M13.500 16.500L17 20l3.500-3.500', play: 'M8 5l11 7-11 7z', fire: 'M12 3c.500 3.500 5.500 5.500 5.500 11a5.500 5.500 0 0 1-11 0c0-2 .900-3.500 2-4.500.300 1.200 1 2 2 2.300C10 9 10.500 6 12 3z', bell: 'M6 16V11a6 6 0 0 1 12 0v5l1.500 2h-15zM10 20.500h4', two: 'M8.500 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM15.500 11a3 3 0 1 0 0-6M3 19c.400-3 2.400-4.500 5.500-4.500S13.600 16 14 19M16 14.600c2.700.200 4.500 1.700 5 4.400', moon: 'M19 14.500A8 8 0 0 1 9.500 5a7.500 7.500 0 1 0 9.500 9.500z', ad: 'M4 6h16v12H4zM10 9.500l5 2.500-5 2.500z'
  };
  A.svg = (k, z) => '<svg viewBox="0 0 24 24" width="' + (z || 24) + '" height="' + (z || 24) + '" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + S[k] + '"/></svg>';
  A.coin = (z) => '<svg viewBox="0 0 24 24" width="' + (z || 20) + '" height="' + (z || 20) + '" aria-hidden="true"><circle cx="12" cy="12" r="10.500" fill="#d08a00"/><circle cx="12" cy="11.300" r="9.600" fill="#ffc83d"/><path d="M8 8.200h8v6.200H8zM8 8.500l4 3.200 4-3.200" fill="none" stroke="#9a6300" stroke-width="1.500" stroke-linejoin="round"/></svg>';
})();
