/* Wonderpost - aylarca oynatan kısım: günlük mektup, seri, pul → kartpostal, para, başarımlar. */
'use strict';
(function () {
  const M = (WP.meta = {});
  /* ---- kartpostal: her pul bir parça açar ---- */
  M.need = (i) => (i === 0 ? 3 : i === 1 ? 5 : Math.min(24, 5 + i));
  M.card = () => ({ i: WP.s.card, have: WP.s.piece, need: M.need(WP.s.card) });
  M.order = (i) => WP.rng('kart' + i).shuffle(WP.range(M.need(i)));
  M.cells = (i, w, h) => { const n = M.need(i), c = Math.max(1, Math.round(Math.sqrt((n * w) / h))), r = Math.ceil(n / c), o = []; let left = n; for (let y = 0; y < r; y++) { const m = Math.ceil(left / (r - y)); for (let x = 0; x < m; x++) o.push([(x * w) / m, (y * h) / r, w / m, h / r]); left -= m; } return o; };
  /* pul ekler; tamamlanan kartları döner */
  M.addStamps = (n) => { const s = WP.s, ev = []; for (let k = 0; k < n; k++) { if (s.card >= WP.cardCount) break; s.stamps++; ev.push({ card: s.card, piece: s.piece }); s.piece++; if (s.piece >= M.need(s.card)) { s.got.push({ i: s.card, d: WP.day() }); ev[ev.length - 1].full = true; s.card++; s.piece = 0; s.coins += 50; } } return ev; };

  /* ---- günlük mektup: tarihe göre, dünyada herkese aynı ---- */
  const QUICK = ['arrows', 'inks', 'routes', 'trio', 'words', 'merge', 'blocks'], DEEP = ['sudoku', 'mahjong', 'klondike', 'nonogram', 'mines'], THIRD = ['routes', 'freecell', 'arrows', 'spider', 'trio', 'mines', 'inks', 'sudoku', 'words', 'nonogram', 'mahjong'];
  const turn = (list, no, salt) => { const c = Math.floor(no / list.length), k = ((no % list.length) + list.length) % list.length, o = WP.rng(salt + c).shuffle(list.slice()); return o[k]; };
  M.daily = (day) => {
    const no = WP.dayNo(day), wd = (WP.parseDay(day).getDay() + 6) % 7, a = turn(QUICK, no, 'q'), b = turn(DEEP, no, 'd'); let c = turn(THIRD, no, 't'), g = 0; while ((c === a || c === b) && g < THIRD.length) c = THIRD[(THIRD.indexOf(c) + 1 + g++) % THIRD.length];
    return [a, b, c].map((id, k) => { const G = WP.games[id], lvl = G.daily(wd), raw = WP.hash('wp' + day + id); return { id, lvl, k, day, seed: G.pick ? G.pick(G.deals[lvl])(raw, 5) : raw, goal: G.goal ? G.goal(wd) : 0, daily: 1 }; });
  };
  M.today = () => WP.day();
  M.doneOn = (day) => (WP.s.days[day] || [0, 0, 0]); M.countOn = (day) => M.doneOn(day).filter((v) => v).length;
  /* seri: her gün en az bir günlük bulmaca. Kaçan tek gün için "seri kurtarıcı" kullanılır */
  M.streakNow = () => { const s = WP.s.streak, t = M.today(); if (!s.last || s.last === t || s.last === WP.addDay(t, -1)) return s.last ? s.n : 0; if (s.last === WP.addDay(t, -2) && s.save > 0) return s.n; return 0; };
  M.touchStreak = () => { const s = WP.s.streak, t = M.today(); if (s.last === t) return 0; if (s.last === WP.addDay(t, -1)) s.n++; else if (s.last === WP.addDay(t, -2) && s.save > 0) { s.save--; s.n++; } else s.n = 1; s.last = t; s.best = Math.max(s.best, s.n); if (s.n % 7 === 0) s.save = Math.min(2, s.save + 1); return s.n; };

  /* ---- bölüm sonu hesabı ---- */
  M.finish = (o, r, sec) => {
    const s = WP.s, g = WP.gs(o.id), G = WP.games[o.id], out = { coins: 0, stamps: 0, best: false, sec }; g.p++; g.cur = null; let pts;
    if (r.pts !== undefined && !(o.daily && !G.endless)) pts = r.pts; else if (o.daily) pts = 1; else if (G.prog) pts = G.pts[0]; else pts = G.pts[G.diff.indexOf(o.lvl)];
    if (o.daily) pts = 1; const won = o.daily || pts > 0;
    if (won) { g.w++; g.l[o.lvl || 'n'] = (g.l[o.lvl || 'n'] || 0) + 1; WP.count('wins'); if (r.perfect) WP.count('perfect'); }
    if (r.score !== undefined && !o.daily) { const k = r.key || 'score'; if (r.score > (g.best[k] || 0)) { out.best = (g.best[k] || 0) > 0; g.best[k] = r.score; } out.score = r.score; out.hi = g.best[k]; }
    else if (won && !o.daily && !G.prog && !r.two && sec > 1) { const k = o.lvl; if (!g.best[k] || sec < g.best[k]) { out.best = !!g.best[k]; g.best[k] = Math.round(sec); } out.hi = g.best[k]; }
    if (G.prog && !o.daily) g.lv = Math.max(g.lv || 1, (o.n || 1) + 1);
    if (o.daily) {
      const d = s.days[o.day] || (s.days[o.day] = [0, 0, 0]); const first = !d[o.k]; if (first || sec < d[o.k]) d[o.k] = Math.max(1, Math.round(sec)); out.first = first; if (first) { WP.count('daily'); pts = 2; if (o.day === M.today()) out.streak = M.touchStreak(); if (M.countOn(o.day) === 3) { WP.count('letters'); pts++; out.letter = true; out.coins += 25; } } else pts = 0;
    }
    out.coins += won ? 5 + 5 * Math.min(4, pts) : 2; out.stamps = pts; s.coins += out.coins; out.ev = M.addStamps(pts); out.ach = M.check(); s.last = o.id; WP.saveNow(); return out;
  };

  /* ---- başarımlar ---- */
  const kinds = () => WP.order.filter((id) => WP.gs(id).w > 0).length;
  M.ach = () => { const c = WP.s.cnt, L = []; const add = (k, v, t, ic, x) => t.forEach((n) => L.push({ id: k + n, k, v: Math.min(v, n), n, ic, ...x })); add('wins', c.wins || 0, [1, 10, 50, 200, 500, 1000], 'star'); add('daily', c.daily || 0, [1, 10, 50, 150, 365], 'sun'); add('streak', WP.s.streak.best, [3, 7, 14, 30, 100, 365], 'bell'); add('cards', WP.s.got.length, [1, 5, 12, 24, 48], 'bag'); add('full', c.letters || 0, [1, 10, 50, 200], 'boat'); add('kinds', kinds(), [5, 10, WP.order.length], 'compass'); add('perf', c.perfect || 0, [5, 50, 200], 'gem'); WP.order.forEach((id) => L.push({ id: 'm' + id, k: 'master', v: Math.min(25, WP.gs(id).w), n: 25, g: id })); return L; };
  M.check = () => { const n = []; for (const a of M.ach()) if (a.v >= a.n && !WP.s.ach[a.id]) { WP.s.ach[a.id] = WP.day(); WP.s.coins += 20; n.push(a); } return n; };

  /* ---- para ---- */
  M.pay = (n) => { if (WP.s.coins < n) return false; WP.s.coins -= n; WP.save(); return true; };
  M.earn = (n) => { WP.s.coins += n; WP.save(); };
  M.pick = (id, lvl) => { const G = WP.games[id], raw = WP.newSeed(); return G.pick ? G.pick(G.deals[lvl])(raw, WP.gs(id).l[lvl] || 0) : raw; };
  /* paylaşım metni: bulmacanın cevabını vermez */
  M.link = (day) => (WP.cfg.web ? '\n' + WP.cfg.web + (day ? '#d' + day : '') : WP.cfg.store ? '\n' + WP.cfg.store : '');
  M.shareText = (day) => { const d = M.doneOn(day), no = WP.dayNo(day), P = M.daily(day), t = d.reduce((a, b) => a + b, 0), st = M.streakNow(); return 'Wonderpost #' + no + ' ✉️ ' + M.countOn(day) + '/3\n' + P.map((p, i) => (d[i] ? '🟦' : '⬜') + ' ' + WP.t('g_' + p.id) + (d[i] ? ' ' + WP.time(d[i]) : '')).join('\n') + (st > 1 ? '\n🔥 ' + st : '') + M.link(day); };
})();
