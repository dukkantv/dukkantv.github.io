/* Wonderpost - ekranlar: ana sayfa, günlük, kartpostallar, ben, oyun ekranı ve pencereler. */
'use strict';
(function () {
  const $ = (id) => document.getElementById(id), A = WP.art, M = WP.meta, G = WP.g, T = (k, v) => WP.t(k, v), root = document.documentElement, U = (WP.ui = {});

  /* ---- dil ---- */
  const detect = () => { for (let l of navigator.languages || [navigator.language || 'en']) { l = l.toLowerCase().slice(0, 2); if (l === 'in') l = 'id'; if (WP.L[l]) return l; } return 'en'; };
  WP.setLang = (l) => { WP.lang = WP.L[l] ? l : detect(); root.lang = WP.lang; root.dir = WP.lang === 'ar' ? 'rtl' : 'ltr'; };
  WP.t = (k, v) => { let s = WP.L[WP.lang][k]; if (s === undefined) s = WP.L.en[k]; if (s === undefined) return k; return v ? s.replace(/\{(\w+)\}/g, (m, x) => (v[x] !== undefined ? v[x] : m)) : s; };
  const num = (n) => { try { return Number(n).toLocaleString(WP.lang === 'ar' ? 'ar-u-nu-latn' : WP.lang); } catch (e) { return String(n); } };
  const date = (d, o) => { try { return new Intl.DateTimeFormat(WP.lang === 'ar' ? 'ar-u-nu-latn' : WP.lang, o || { day: 'numeric', month: 'long' }).format(typeof d === 'string' ? WP.parseDay(d) : d); } catch (e) { return String(d); } };
  const gname = (id) => T('g_' + id), dname = (id, l) => (id === 'spider' ? T('s_' + l) : T(l));
  const theme = () => { root.dataset.t = WP.isDark() ? 'dark' : 'light'; };

  /* ---- küçük resimler: <canvas data-c="tür:değer"> ---- */
  const PIC = { gs: (v) => A.gameStamp(v, 120), sc: (v) => { const [i, w] = v.split('/').map(Number); return WP.scene(i, w || 180, ((w || 180) * 3) / 4); }, fc: (v) => A.cached('ui' + v, 64, 64, (c) => { G.disc(c, 32, 32, 31, WP.isDark() ? '#31466f' : '#dfe9f8'); A.face(c, v, 32, 32, 42); }), cb: (v) => WP.cardArt.back(60, 86, +v),
    pm: (v) => { const [a, b, r] = v.split('/'); return A.cached('pm' + v + WP.isDark(), 84, 84, (c) => A.postmark(c, 42, 42, 38, WP.isDark() ? '#ff6b78' : '#d9293a', a, b, r === undefined ? -0.22 : +r)); }, tr: (v) => A.cached('tr' + v, 58, 58, (c) => { const q = ['#9fb0cf', '#C77B3B', '#9aa7bd', '#E5A512'][+v]; G.star(c, 29, 29, 28, q, 14, 0.86); G.disc(c, 29, 29, 19, G.light(q, 0.35)); G.star(c, 29, 30, 13, q, 5, 0.48); }),
    ab: (v) => { const [f, on, k] = v.split('/'); return A.cached('ab' + v + WP.isDark(), 74, 74, (c) => { const dk = WP.isDark(), q = on === '1' ? '#1c5fb8' : dk ? '#2a3857' : '#e3e9f3'; A.stamp(c, 3, 3, 68, 66, on === '1' ? (dk ? '#24406f' : '#d8e6fa') : dk ? '#1c2844' : '#eef2f8', { t: 7.5, m: 6, sh: on === '1' ? 2 : 0, paper: dk && on !== '1' ? '#22304f' : '#fffefb' }); if (WP.games[f]) { c.save(); if (on !== '1') c.globalAlpha = 0.35; c.drawImage(A.gameStamp(f, 120), 11, 10, 52, 52); c.restore(); } else { c.globalAlpha = on === '1' ? 1 : 0.32; A.face(c, f, 37, 36, 44); c.globalAlpha = 1; } if (on !== '1' && +k > 0) { c.beginPath(); c.arc(37, 36, 27, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * +k); c.strokeStyle = dk ? '#7db2ff' : '#1c5fb8'; c.lineWidth = 3.4; c.lineCap = 'round'; c.stroke(); } }); }
  };
  const paint = (r) => { r.querySelectorAll('canvas[data-c]').forEach((n) => { const s = n.dataset.c, i = s.indexOf(':'); const im = PIC[s.slice(0, i)](s.slice(i + 1)); n.width = im.width; n.height = im.height; n.getContext('2d').drawImage(im, 0, 0); n.removeAttribute('data-c'); }); };
  const cv = (c, k) => '<canvas data-c="' + c + '"' + (k ? ' class="' + k + '"' : '') + ' aria-hidden="true"></canvas>';

  /* kartpostalın açılmış parçaları renkli, kalanı soluk */
  function card(c, idx, have, w, h, o) {
    o = o || {}; const im = WP.scene(idx, w, h), k = Math.max(w / 400, h / 300), sw = 400 * k, sh = 300 * k, ox = (w - sw) / 2, oy = (h - sh) * 0.55, full = have >= M.need(idx); c.clearRect(0, 0, w, h);
    if (full && !o.pop) { c.drawImage(im, ox, oy, sw, sh); return; }
    c.drawImage(im, ox, oy, sw, sh); c.globalCompositeOperation = 'saturation'; c.fillStyle = '#808080'; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'source-over'; c.fillStyle = o.hero ? 'rgba(120,170,224,.62)' : 'rgba(228,236,248,.6)'; c.fillRect(0, 0, w, h);
    const cells = M.cells(idx, w, h), ord = M.order(idx); const put = (i, z) => { const [x, y, a, b] = cells[ord[i]]; c.save(); if (z !== 1) { c.translate(x + a / 2, y + b / 2); c.scale(z, z); c.translate(-x - a / 2, -y - b / 2); c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 16; c.fillStyle = '#fff'; c.fillRect(x - 3, y - 3, a + 6, b + 6); c.shadowBlur = 0; } c.beginPath(); c.rect(x, y, a + 0.6, b + 0.6); c.clip(); c.drawImage(im, ox, oy, sw, sh); c.restore(); };
    for (let i = 0; i < have; i++) if (i !== o.pop) put(i, 1); const line = (a) => { c.fillStyle = 'rgba(255,255,255,' + a + ')'; for (const [x, y, u, v] of cells) { if (x > 1) for (let q = 4; q < v; q += 7) { c.beginPath(); c.arc(x, y + q, 1.4, 0, 7); c.fill(); } if (y > 1) for (let q = 4; q < u; q += 7) { c.beginPath(); c.arc(x + q, y, 1.4, 0, 7); c.fill(); } } }; line(o.hero ? 0.55 : 0.95); if (o.pop !== undefined && o.z > 0) put(o.pop, o.z);
  }
  const fit = (n, w, h) => { const d = WP.dpr(); n.width = Math.round(w * d); n.height = Math.round(h * d); const c = n.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); return c; };

  /* ---- sekmeler ---- */
  let tab = 'home', cur = null, game = null; const stage = new WP.Stage($('cv'));
  const TABS = [['home', 'home', 'games'], ['daily', 'cal', 'daily'], ['album', 'album', 'cards'], ['me', 'user', 'me']];
  const aname = (a) => T('a_' + a.k + (a.n === 1 ? '1' : ''), { n: num(a.n), g: a.g ? gname(a.g) : '' });
  const nav = () => { const n = 3 - M.countOn(M.today()); $('nav').innerHTML = TABS.map(([k, i, t]) => `<button data-a="tab:${k}" class="${k === tab ? 'on' : ''}">${A.svg(i, 25)}<span>${T(t)}</span>${k === 'daily' && n ? '<i class="dot"></i>' : ''}</button>`).join(''); };
  const show = (k) => { document.querySelectorAll('.scr').forEach((s) => s.classList.toggle('on', s.id === k)); $('nav').style.display = k === 'game' ? 'none' : ''; cap(); };
  /* saat çubuğunun arkası ve alt düğmelerin rengi */
  const cap = () => { const k = $('game').classList.contains('on') ? 'game' : tab, y = k === 'game' ? 0 : $(k).scrollTop; $('cap').style.background = k === 'game' || (k === 'home' && y < 30) ? 'transparent' : k === 'home' ? (WP.isDark() ? '#111a2f' : '#1d5dab') : getComputedStyle($(k)).getPropertyValue('--field'); WP.nat.bars(!WP.isDark() && (k !== 'game' || $('veil').classList.contains('on'))); };
  TABS.forEach(([k]) => $(k).addEventListener('scroll', () => cap(), { passive: true }));
  U.go = (k) => { tab = k; theme(); nav(); ({ home, daily: () => daily(), album, me }[k])(); show(k); $(k).scrollTop = 0; if (k === 'home') hero(); };

  const slots = (day) => { const d = M.doneOn(day), P = M.daily(day); return '<div class="slots">' + P.map((p, i) => `<div class="slot ${d[i] ? 'dn' : ''}">${cv('gs:' + p.id, 'st')}${d[i] ? cv('pm:' + WP.time(d[i]) + '/OK/' + (-0.3 + i * 0.24).toFixed(2), 'ok') : ''}${gname(p.id)}</div>`).join('') + '</div>'; };
  function home() {
    const day = M.today(), n = M.countOn(day), C = M.card(), sc = WP.scenes[C.i % 48], done = C.i >= WP.cardCount;
    $('home').innerHTML = `<div class="hero" data-a="tab:album"><canvas id="heroC"></canvas><div class="hbar"><button class="pill" data-a="coins">${A.coin(21)}${num(WP.s.coins)}</button><span class="sp"></span><button class="pill" data-a="tab:daily" aria-label="${T('streak')}">${A.svg('fire', 21)}${M.streakNow()}</button><button class="ic" data-a="set" aria-label="${T('settings')}">${A.svg('gear', 22)}</button></div>
      <div class="hcap"><div><small>${T('nextStop')}${sc.c ? ' · ' + WP.region(sc.c) : ''}</small><h1>${sc.n}</h1></div>${done ? '' : `<div class="prog"><b>${C.have}/${C.need}</b>${T('stamps')}</div>`}</div></div>
      <button class="letter" data-a="${n < 3 ? 'letter:' + day : 'tab:daily'}"><div class="lt"><div><h2>${n < 3 ? T('today') : T('letterDone')}</h2><p>${n < 3 ? T('todaySub') : `<span id="nxt">${T('nextIn', { t: untilNext() })}</span>`}</p></div>${cv('pm:' + WP.parseDay(day).getDate() + '/' + date(day, { month: 'short' }).slice(0, 5))}</div>${slots(day)}<span class="btn ${n < 3 ? '' : 'b2'}">${n < 3 ? (n ? T('keepOn') : T('open')) : A.svg('share', 20) + T('share')}</span></button>
      <div class="wrap"><div class="sec"><h2>${T('games')}</h2><span>${WP.order.length}</span></div><div class="grid">${WP.order.map(tile).join('')}</div></div>`;
    if (n >= 3) $('home').querySelector('.letter').dataset.a = 'share:' + day; paint($('home'));
  }
  const tile = (id) => { const g = WP.gs(id), D = WP.games[id]; return `<button class="gm" data-a="game:${id}">${cv('gs:' + id)}${gname(id)}${D.prog ? `<small>${T('level', { n: g.lv || 1 })}</small>` : g.best.score ? `<small>${T('best')} ${num(g.best.score)}</small>` : g.w ? `<small>${A.svg('check', 13)} ${num(g.w)}</small>` : '<small>&nbsp;</small>'}${g.cur ? `<span class="cn">${A.svg('play', 12)}</span>` : ''}</button>`; };
  const hero = () => { const n = $('heroC'); if (!n) return; const p = n.parentElement, w = p.clientWidth, h = p.clientHeight; if (!w) return; const C = M.card(); card(fit(n, w, h), Math.min(C.i, WP.cardCount - 1), C.i >= WP.cardCount ? 99 : C.have, w, h, { hero: 1 }); };
  const untilNext = () => { const d = new Date(), e = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1), s = Math.floor((e - d) / 1000); return Math.floor(s / 3600) + ':' + WP.pad(Math.floor(s / 60) % 60); };

  /* ---- günlük takvim ---- */
  let mon = null;
  function daily(m) {
    const t = M.today(); mon = m || t.slice(0, 7); const [y, mo] = mon.split('-').map(Number), n = new Date(y, mo, 0).getDate(), first = (new Date(y, mo - 1, 1).getDay() + 6) % 7; let full = 0, c = ''; for (let i = 0; i < 7; i++) c += '<i>' + date(new Date(2024, 0, 1 + i, 12), { weekday: 'narrow' }) + '</i>'; for (let i = 0; i < first; i++) c += '<u></u>';
    for (let d = 1; d <= n; d++) { const k = mon + '-' + WP.pad(d), q = M.countOn(k); if (q) full++; c += k > t || WP.dayNo(k) < 1 ? `<u>${d}</u>` : `<button data-a="day:${k}" class="d${q} ${k === t ? 'now' : ''}" aria-label="${date(k)}">${d}</button>`; }
    const lv = full >= n ? 3 : full >= 20 ? 2 : full >= 10 ? 1 : 0, goal = lv === 0 ? 10 : lv === 1 ? 20 : n, prev = mon > '2026-12', next = mon < t.slice(0, 7), dn = M.countOn(t);
    $('daily').style.setProperty('--field', '#1c5fb8'); $('daily').innerHTML = `<div class="top"><div class="wrap"><h1>${T('daily')}</h1><p>${T('calSub')}</p></div></div>
      <div class="wrap"><div class="tot"><div><b>${M.streakNow()}</b><span>${T('streak')}</span></div><div><b>${WP.s.streak.best}</b><span>${T('bestStreak')}</span></div><div><b>${num(WP.s.cnt.daily || 0)}</b><span>${T('dayDone')}</span></div></div>
      <div style="height:18px"></div><button class="letter" style="margin:0;width:100%" data-a="${dn < 3 ? 'letter:' + t : 'share:' + t}"><div class="lt"><div><h2>${dn < 3 ? T('today') : T('letterDone')}</h2><p>${dn < 3 ? T('todaySub') : T('nextIn', { t: untilNext() })}</p></div>${cv('pm:' + WP.parseDay(t).getDate() + '/' + date(t, { month: 'short' }).slice(0, 5))}</div>${slots(t)}<span class="btn ${dn < 3 ? '' : 'b2'}">${dn < 3 ? (dn ? T('keepOn') : T('open')) : A.svg('share', 20) + T('share')}</span></button>
      <div class="mon"><button class="ic flip" data-a="mon:-1" ${prev ? '' : 'disabled'}>${A.svg('back', 24)}</button><h2>${date(mon + '-15', { month: 'long', year: 'numeric' })}</h2><button class="ic flip" style="transform:scaleX(-1)" data-a="mon:1" ${next ? '' : 'disabled'}>${A.svg('back', 24)}</button></div><div class="cal">${c}</div>
      <div class="tro">${cv('tr:' + lv)}<div><b>${T('trophy')}: ${full}/${goal}</b><div class="bar"><b style="width:${Math.min(100, (full / goal) * 100)}%"></b></div></div></div></div>`; paint($('daily'));
  }
  const opened = (k) => k === M.today() || M.countOn(k) > 0 || (WP.s.op || {})[k];
  function daySheet(k) {
    const d = M.doneOn(k), P = M.daily(k); if (!opened(k)) { const v = WP.ads.ready(); return sheet(`${cvh(cv('pm:' + WP.parseDay(k).getDate() + '/' + date(k, { month: 'short' }).slice(0, 5)))}<h2>${T('missed')}</h2><p class="sub">${date(k, { day: 'numeric', month: 'long', year: 'numeric' })}</p>${v ? btn('dopen:' + k + ':v', A.svg('ad', 22) + T('watch')) : ''}${btn('dopen:' + k + ':c', T('missed') + cost(20), v ? 'b2' : '')}${btn('x', T('cancel'), 'b3')}`); }
    sheet(`<h2>${date(k, { day: 'numeric', month: 'long' })}</h2><p class="sub">Wonderpost #${WP.dayNo(k)}</p><div style="height:10px"></div>` + P.map((p, i) => `<button class="row" data-a="dplay:${k}:${i}">${cv('gs:' + p.id)}<span>${gname(p.id)}<small>${dname(p.id, p.lvl)}</small></span><em>${d[i] ? WP.time(d[i]) + ' ' + A.svg('check', 18) : A.svg('play', 24)}</em></button>`).join('') + (d.some((v) => v) ? btn('share:' + k, A.svg('share', 20) + T('share'), 'b2') : ''));
  }
  const nextDaily = (k) => { const d = M.doneOn(k), i = d.findIndex((v) => !v); return i < 0 ? null : i; };
  const playDaily = (k, i) => { const o = M.daily(k)[i]; closeSheet(); const c = (WP.s.dc || {})[k + ':' + i]; intro(o.id, () => start(c && !M.doneOn(k)[i] ? c : { o })); };

  /* ---- kartpostallar ---- */
  function album() {
    const C = M.card(), got = WP.s.got, L = []; $('album').style.setProperty('--field', '#23875a'); const nm = (i) => { const s = WP.scenes[i % 48]; return `${s.n}<small>${i >= 48 ? T('night') + ' · ' : ''}${s.c ? WP.region(s.c) : '&nbsp;'}</small>`; };
    if (C.i < WP.cardCount) L.push(`<button class="pc" data-a="tab:home"><div><canvas id="curC"></canvas></div>${nm(C.i)}<small>${T('stampsLeft')}: ${C.need - C.have}</small></button>`); got.slice().reverse().forEach((g) => L.push(`<button class="pc" data-a="card:${g.i}"><div>${cv('sc:' + g.i + '/180')}</div>${nm(g.i)}</button>`)); for (let k = 1; k < 5 && C.i + k < WP.cardCount; k++) L.push(`<div class="pc no"><div>${A.svg('lock', 34)}</div>${WP.scenes[(C.i + k) % 48].n}<small>${T('locked')}</small></div>`);
    $('album').innerHTML = `<div class="top"><div class="wrap"><h1>${T('cards')}</h1><p>${T('collected', { a: got.length, b: WP.cardCount })}</p></div></div><div class="wrap"><div class="pcs">${L.join('')}</div></div>`; paint($('album')); const n = $('curC'); if (n) card(fit(n, 180, 135), C.i, C.have, 180, 135);
  }
  function cardSheet(i) { const s = WP.scenes[i % 48], g = WP.s.got.find((q) => q.i === i); sheet(`<div class="rv full" style="width:100%;max-width:440px"><canvas id="bigC"></canvas><div class="nm">${s.n}<small>${s.c ? WP.region(s.c) : ''}${i >= 48 ? ' · ' + T('night') : ''}</small></div></div><p class="sub" style="margin-top:12px">${g ? T('arrived', { d: date(g.d, { day: 'numeric', month: 'long', year: 'numeric' }) }) : ''}</p>${btn('cshare:' + i, A.svg('share', 20) + T('shareCard'))}${btn('x', T('close'), 'b3')}`); card(fit($('bigC'), 440, 330), i, 99, 440, 330); }
  /* paylaşılacak resim: kart + ad + uygulama adı */
  function cardImage(i) { const s = WP.scenes[i % 48], v = document.createElement('canvas'); v.width = 1200; v.height = 1010; const c = v.getContext('2d'); c.fillStyle = '#ffffff'; c.fillRect(0, 0, 1200, 1010); for (let x = -1010; x < 1300; x += 160) { G.poly(c, [x, 1010, x + 40, 1010, x + 1050, 0, x + 1010, 0], '#d9293a'); G.poly(c, [x + 80, 1010, x + 120, 1010, x + 1130, 0, x + 1090, 0], '#1c5fb8'); } c.fillStyle = '#fff'; c.fillRect(34, 34, 1132, 942); c.drawImage(WP.scene(i, 440, 330), 50, 50, 1100, 825); G.txt(c, s.n + (s.c ? ', ' + WP.region(s.c) : ''), 60, 925, 44, '#17233f', { w: 700, a: 'left', max: 760 }); G.txt(c, 'Wonderpost', 1140, 925, 38, '#d9293a', { w: 700, a: 'right' }); return v; }

  /* ---- ben ---- */
  const LN = () => Object.keys(WP.L).map((k) => [k, WP.L[k]._name]);
  function me() {
    const s = WP.s, ac = M.ach(), dn = ac.filter((a) => s.ach[a.id]).length; $('me').style.setProperty('--field', '#17233f'); const best = (id) => { const g = WP.gs(id), D = WP.games[id]; if (D.prog) return T('level', { n: g.lv || 1 }); if (g.best.score) return T('best') + ' ' + num(g.best.score); return num(g.w); };
    const shown = []; const seen = {}; ac.forEach((a) => { if (a.k !== 'master') { if (s.ach[a.id]) shown.push(a); else if (!seen[a.k]) { seen[a.k] = 1; shown.push(a); } } else if (WP.gs(a.g).w) shown.push(a); }); shown.sort((a, b) => !!s.ach[b.id] - !!s.ach[a.id] || b.v / b.n - a.v / a.n);
    $('me').innerHTML = `<div class="top"><div class="wrap"><h1>${T('me')}</h1><p>${T('collected', { a: s.got.length, b: WP.cardCount })}</p></div></div><div class="wrap"><div class="tot"><div><b>${num(s.cnt.wins || 0)}</b><span>${T('solved')}</span></div><div><b>${num(s.opens)}</b><span>${T('days')}</span></div><div><b>${s.streak.best}</b><span>${T('bestStreak')}</span></div></div>
      <div class="sec"><h2>${T('ach')}</h2><span>${dn}/${ac.length}</span></div><div class="achs">${shown.slice(0, 24).map((a) => `<div class="ac ${s.ach[a.id] ? 'on' : ''}">${cv('ab:' + (a.g || a.ic) + '/' + (s.ach[a.id] ? 1 : 0) + '/' + (a.v / a.n).toFixed(2))}${aname(a)}${s.ach[a.id] ? '' : `<br>${num(a.v)}/${num(a.n)}`}</div>`).join('')}</div>
      <div class="sec"><h2>${T('backs')}</h2><span>${A.coin(18)} ${num(s.coins)}</span></div><div class="bks">${WP.range(WP.backs).map((i) => `<button class="bk ${s.skin.back === i ? 'on' : ''}" data-a="back:${i}">${cv('cb:' + i)}${s.skin.own['b' + i] ? (s.skin.back === i ? T('used') : T('use')) : `<span>${A.coin(15)}${200 + i * 50}</span>`}</button>`).join('')}</div>
      <button class="row" data-a="saver">${cv('fc:bell')}<span>${T('saver')}: ${s.streak.save}<small>${T('saverSub')}</small></span><em>${s.streak.save < 2 ? A.coin(18) + ' 120' : A.svg('check', 22)}</em></button>
      <div class="sec"><h2>${T('stats')}</h2></div>${WP.order.filter((id) => WP.gs(id).p).map((id) => `<div class="row">${cv('gs:' + id)}<span>${gname(id)}<small>${T('solved')}: ${num(WP.gs(id).w)}</small></span><em>${best(id)}</em></div>`).join('') || `<p style="color:var(--soft)">…</p>`}
      <div class="sec"><h2>${T('settings')}</h2></div>${settings()}</div>`; paint($('me'));
  }
  const sw = (k, on, t, sub) => `<button class="row" data-a="sw:${k}" role="switch" aria-checked="${!!on}"><span>${t}${sub ? `<small>${sub}</small>` : ''}</span><i class="sw ${on ? 'on' : ''}"></i></button>`;
  const sel = (id, v, l, t) => `<label class="row"><span>${t}</span><select id="${id}">${l.map(([k, n]) => `<option value="${k}" ${k === v ? 'selected' : ''}>${n}</option>`).join('')}</select></label>`;
  const link = (u, k) => (u ? `<a class="row" style="color:inherit;text-decoration:none" href="${u}" target="_blank" rel="noopener"><span>${T(k)}</span></a>` : '');
  const settings = () => { const s = WP.s; return sw('snd', s.snd, T('sound')) + sw('vib', s.vib, T('vib')) + sw('sym', s.sym, T('sym'), T('symSub')) + (WP.nat.canRemind() ? sw('rem', s.rem.on, T('rem'), T('remSub')) : '') + sel('sTheme', s.theme, [['auto', T('auto')], ['light', T('light')], ['dark', T('dark')]], T('theme')) + sel('sLang', s.lang || WP.lang, LN(), T('lang')) + sel('sWl', s.wl || (WP.words[WP.lang] ? WP.lang : 'en'), Object.keys(WP.words).map((k) => [k, (WP.L[k] || { _name: k })._name]), T('wlang')) + link(WP.cfg.store && !WP.nat.on && WP.cfg.store, 'getApp') + link(WP.cfg.privacy, 'privacy') + (WP.ads.choices ? `<button class="row" data-a="adch"><span>${T('adch')}</span></button>` : '') + link(WP.cfg.dev, 'other') + `<button class="row" data-a="reset" style="color:var(--red)"><span>${T('reset')}</span></button><p class="soon">Wonderpost ${WP.ver} · Dükkan TV</p>`; };

  /* ---- pencere ve bildirim ---- */
  let onClose = null, tt = 0; const btn = (a, t, k) => `<button class="btn ${k || ''}" data-a="${a}">${t}</button>`, cost = (n) => `<span class="cst">${A.coin(20)}${n}</span>`, cvh = (h) => `<div class="ctr">${h}</div>`;
  function sheet(h, close) { $('sheet').innerHTML = h; paint($('sheet')); $('veil').classList.add('on'); cap(); $('sheet').scrollTop = 0; onClose = close === undefined ? closeSheet : close; $('sheet').style.animation = 'none'; void $('sheet').offsetWidth; $('sheet').style.animation = ''; }
  function closeSheet() { $('veil').classList.remove('on'); cap(); $('sheet').innerHTML = ''; onClose = null; rvStop = true; } let rvStop = true;
  U.toast = (t) => { const n = $('toast'); n.textContent = t; n.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => n.classList.remove('on'), 2300); };
  const noCoins = (then) => { const v = WP.ads.ready(); sheet(`${cvh(A.coin(64))}<h2>${T('noCoins')}</h2>${v ? `<p class="sub">${T('watchFor', { n: 50 })}</p>${btn('adcoins', A.svg('ad', 22) + T('watch'))}` : ''}${btn('x', T('close'), v ? 'b3' : 'b2')}`); };

  /* ---- oyuna giriş ---- */
  const how = (id, then) => sheet(`<div class="hd">${cv('gs:' + id)}<div><h2>${gname(id)}</h2></div></div><p class="sub" style="text-align:start;margin-top:14px;font-size:17px;color:inherit">${T('h_' + id)}</p>${btn('howok', T('gotIt'))}`, () => { closeSheet(); then && then(); });
  let howThen = null; const intro = (id, go) => { if (WP.s.seen[id]) return go(); WP.s.seen[id] = 1; WP.save(); howThen = go; how(id, go); };
  function openGame(id) {
    const D = WP.games[id], g = WP.gs(id); if (D.prog) { const n = g.lv || 1; return intro(id, () => start(g.cur && g.cur.o.n === n ? g.cur : { o: { id, n, seed: WP.hash(id + '#' + n) } })); }
    const lv = (l) => { const b = g.best[l]; return D.endless ? (g.best[l === 'five' ? 'score5' : 'score'] ? T('best') + ' ' + num(g.best[l === 'five' ? 'score5' : 'score']) : '') : b ? T('best') + ' ' + WP.time(b) : ''; };
    sheet(`<div class="hd">${cv('gs:' + id)}<div><h2>${gname(id)}</h2><p>${T('h_' + id)}</p></div></div>${g.cur ? btn('resume:' + id, A.svg('play', 20) + T('cont') + ' · ' + dname(id, g.cur.o.lvl)) : ''}<div class="dif">${D.diff.map((l) => `<button data-a="new:${id}:${l}" class="${!g.cur && (g.ld || D.diff[0]) === l ? 'on' : ''}">${D.diff.length > 1 ? dname(id, l) : g.cur ? T('newGame') : T('play')}<small>${lv(l)}</small></button>`).join('')}</div>`); WP.s.seen[id] = 1;
  }
  function start(c) {
    const o = c.o, D = WP.games[o.id]; closeSheet(); cur = { o, t: c.t || 0, u: c.u || {}, D }; if (!o.daily && o.lvl) WP.gs(o.id).ld = o.lvl; stage.clear(); show('game'); const fc = D.field || D.col; $('game').style.setProperty('--field', WP.isDark() ? G.mix(fc, '#0d1424', 0.62) : fc); $('gBack').innerHTML = A.svg('back', 26); $('gMenu').innerHTML = A.svg('help', 24); $('gName').textContent = gname(o.id); $('gSub').textContent = o.daily ? T('daily') + ' · ' + date(o.day) : o.n ? T('level', { n: o.n }) : D.diff.length > 1 ? dname(o.id, o.lvl) : '';
    let s = c.s; try { game = new D.make(api, { ...o, state: s }); } catch (e) { s = null; game = new D.make(api, { ...o, state: null }); } stage.game = game; game.stSafe = 1; sync(); stage.size(); if (!s) persist(); requestAnimationFrame(() => { stage.size(); sync(); });
  }
  const persist = () => { if (!cur || !game || game.over) return; const p = game.save(); if (!p) return; const { state, ...o } = cur.o, r = { o, s: p, t: cur.t, u: cur.u }; if (o.daily) { WP.s.dc = WP.s.dc || {}; WP.s.dc[o.day + ':' + o.k] = r; } else WP.gs(o.id).cur = r; WP.save(); };
  const forget = () => { const o = cur.o; if (o.daily) { if (WP.s.dc) delete WP.s.dc[o.day + ':' + o.k]; } else WP.gs(o.id).cur = null; WP.save(); };
  const api = { stage, win: (r) => finish(r), lose: (r) => lost(r), sync: () => sync(), save: () => persist(), toast: (t) => U.toast(t) };

  /* gösterge ve araçlar */
  const heart = (on) => `<svg width="21" height="21" viewBox="0 0 24 24" fill="${on ? '#ff5d6c' : 'rgba(255,255,255,.28)'}" aria-hidden="true"><path d="M12 21C5 15.500 2.500 12 2.500 8.300A5 5 0 0 1 12 6a5 5 0 0 1 9.500 2.300C21.500 12 19 15.500 12 21z"/></svg>`;
  const clock = () => cur && !cur.D.endless && !cur.D.duel; let tl = [];
  function sync() {
    if (!game || !cur) return; const o = cur.o, ck = (d) => (o.id === 'checkers' ? (d > 0 ? '#FFF7E6' : '#C8303E') : o.id === 'four' ? (d > 0 ? '#E23B3B' : '#FFD03A') : d > 0 ? '#ffffff' : '#17233f'), who = (d) => (o.lvl === 'two' ? T(d > 0 ? 'p1' : 'p2') : T(d > 0 ? 'you' : 'phone')); const H = game.hud().map((h) => { switch (h.k) {
      case 'lives': return `<div class="chip h" aria-label="${h.v}">${WP.range(h.max).map((i) => heart(i < h.v)).join('')}</div>`; case 'goal': return `<div class="chip"><small>${T('goal')}</small>${num(h.v)}/${num(h.max)}<span class="gb"><i style="width:${Math.min(100, (h.v / h.max) * 100)}%"></i></span></div>`; case 'theme': return `<div class="chip">${h.v}</div>`; case 'fill': return `<div class="chip"><small>${T('fill')}</small>${h.v}%</div>`; case 'moves': return `<div class="chip"><small>${T('matches')}</small>${h.v}</div>`; case 'moves2': return `<div class="chip"><small>${T('moves')}</small>${h.v}</div>`;
      case 'turn': return [1, -1].map((d) => `<div class="chip ${h.v === d ? '' : 'off'}"><i class="dc" style="background:${ck(d)}"></i>${who(d)}</div>`).join(''); case 'duel': return [[1, h.a], [-1, h.b]].map(([d, v]) => `<div class="chip ${h.t === d ? '' : 'off'}"><i class="dc" style="background:${ck(d)}"></i><small>${who(d)}</small>${v}</div>`).join(''); default: return `<div class="chip"><small>${T(h.k)}</small>${typeof h.v === 'number' ? num(h.v) : h.v}${h.max ? '/' + h.max : ''}</div>`; } }).join('');
    $('hud').innerHTML = H + (clock() ? `<div class="chip" id="clk">${WP.time(cur.t)}</div>` : ''); $('gCoins').innerHTML = A.coin(20) + num(WP.s.coins); tl = game.tools();
    $('tools').innerHTML = tl.map((t, i) => { const left = (t.free || 0) - (cur.u[t.id] || 0); return `<button class="tl ${t.on ? 'on' : ''}" data-a="tool:${i}" ${t.off ? 'disabled' : ''}><i>${A.svg(t.ico, 25)}</i>${T(t.lb || (t.id === 'again' ? 'clearAll' : t.id))}${t.cost ? `<u>${left > 0 ? left : A.coin(14) + t.cost}</u>` : ''}</button>`; }).join('');
  }
  const tool = (i) => { const t = tl[i]; if (!t || t.off || !game) return; const n = cur.u[t.id] || 0, pay = t.cost && n >= (t.free || 0); if (pay && WP.s.coins < t.cost) return noCoins(); if (t.run() === false) { sync(); return; } if (t.cost) { cur.u[t.id] = n + 1; if (pay) M.pay(t.cost); if (t.id === 'hint') WP.count('hints'); } sync(); persist(); };
  setInterval(() => { if (cur && game && !game.over && $('game').classList.contains('on') && !$('veil').classList.contains('on') && document.visibilityState === 'visible') { cur.t++; const n = $('clk'); if (n) n.textContent = WP.time(cur.t); if (cur.t % 10 === 0) persist(); } const x = $('nxt'); if (x) x.textContent = T('nextIn', { t: untilNext() }); }, 1000);

  const leave = () => { persist(); const d = cur && cur.o.daily; cur = null; game = null; stage.clear(); closeSheet(); U.go(d ? tab : 'home'); };
  const again = () => { const o = cur.o; forget(); if (o.daily) return start({ o }); const D = cur.D; start({ o: { ...o, seed: D.prog ? o.seed : M.pick(o.id, o.lvl) } }); };

  /* ---- bölüm sonu ---- */
  function finish(r) {
    const o = cur.o, D = cur.D; forget(); const sec = cur.t, out = M.finish(o, r, sec); if (out.ev.some((e) => e.full) && WP.s.got.length > 1) WP.s.askRev = 1; WP.sfx('win'); WP.vib([20, 40, 30]); let h;
    if (r.two !== undefined) h = r.two === 0 ? T('drawn') : T(r.two > 0 ? 'wins1' : 'wins2'); else if (out.letter) h = T('letterDone'); else if (D.duel) h = T('youWin'); else if (r.perfect && !cur.u.hint) h = T('w4'); else if (r.end) h = out.best ? T('newBest') : T('over'); else h = T('w' + (1 + ((sec + (o.n || 0)) % 3))); result(h, out, r);
  }
  function result(h, out, r) {
    const o = cur.o, D = cur.D, N = []; if (out.score !== undefined) N.push([T('score'), num(out.score), out.best]); else if (!D.duel) N.push([T('time'), WP.time(out.sec), out.best]); if (out.hi && !out.best) N.push([T('best'), out.score !== undefined ? num(out.hi) : WP.time(out.hi)]); if (out.streak) N.push([T('streak'), out.streak, 1]); N.push([T('coins'), '+' + out.coins]);
    const nd = o.daily ? nextDaily(o.day) : null, main = o.daily ? (nd !== null ? btn('dplay:' + o.day + ':' + nd, T('keepOn') + ' · ' + gname(M.daily(o.day)[nd].id)) : btn('share:' + o.day, A.svg('share', 20) + T('share'))) : D.prog ? btn('nextlv', T('next')) : btn('again', T('again'));
    const ev = out.ev, first = ev[0], ac = out.ach.slice(0, 3); sheet(`<h2>${h}</h2><p class="sub">${gname(o.id)}${o.n ? ' · ' + T('level', { n: o.n }) : ''}</p>${first ? `<div class="rv" id="rv"><canvas id="rvC"></canvas><div class="nm" id="rvN"></div></div><p class="sub" id="rvT"></p>` : ''}<div class="nums">${N.map((q) => `<div><b class="${q[2] ? 'up' : ''}">${q[1]}</b><span>${q[0]}</span></div>`).join('')}</div>${ac.map((a) => `<div class="got">${cv('ab:' + (a.g || a.ic) + '/1/1')}<span>${aname(a)}</span></div>`).join('')}${main}${o.daily && nd === null ? '' : ''}${btn('homeR', T('home'), 'b3')}`, null); if (first) reveal(ev);
  }
  /* pullar tek tek yapışır; kart tamamlanınca adı görünür */
  function reveal(ev) {
    rvStop = false; const my = $('rvC'), w = 326, h = 244; let c = fit(my, w, h), i = 0, t0 = performance.now() + 380, snd = false; const alive = () => !rvStop && $('rvC') === my; const label = (e) => { const s = WP.scenes[e.card % 48]; $('rvT').textContent = e.full ? '' : s.n + ' · ' + T('stampsLeft') + ': ' + (M.need(e.card) - e.piece - 1); $('rvN').innerHTML = s.n + '<small>' + (s.c ? WP.region(s.c) : '') + '</small>'; };
    label(ev[0]); $('rvT').textContent = WP.scenes[ev[0].card % 48].n; card(c, ev[0].card, ev[0].piece, w, h);
    const f = (now) => { if (!alive()) return; const e = ev[i], k = (now - t0) / 260; if (k < 0) return requestAnimationFrame(f); if (k < 1) { card(c, e.card, e.piece + 1, w, h, { pop: e.piece, z: 1 + (1 - WP.ease.in(k)) * 0.8 }); } else { if (!snd) { snd = true; WP.sfx('stamp'); WP.vib(18); card(c, e.card, e.piece + 1, w, h); label(e); if (e.full) { setTimeout(() => { if (alive()) { $('rv').classList.add('full'); $('rvT').textContent = T('newCard') + ' +50'; WP.sfx('win'); } }, 180); } } const hold = e.full ? 1900 : 170; if (now - t0 > 260 + hold) { i++; if (i >= ev.length) return; if (ev[i].card !== e.card) { $('rv').classList.remove('full'); card(c, ev[i].card, ev[i].piece, w, h); label(ev[i]); } snd = false; t0 = now + 60; } } requestAnimationFrame(f); }; requestAnimationFrame(f);
  }
  function lost(r) {
    WP.sfx('lose'); const o = cur.o, D = cur.D, end = r.score !== undefined, v = WP.ads.ready(), left = r.draw === undefined && r.revive; cur.end = r; const P = WP.gs(o.id); if (!end) { P.p++; }
    const hi = end && !o.daily && r.score > (P.best[r.key || 'score'] || 0); if (end && !left && !o.daily) return endRun();
    sheet(`<h2>${r.draw ? T('drawn') : end && hi ? T('newBest') : D.duel ? T('over') : end ? T('over') : T('so')}</h2><p class="sub">${gname(o.id)}${o.n ? ' · ' + T('level', { n: o.n }) : ''}</p>${end ? `<div class="nums"><div><b>${num(r.score)}</b><span>${T('score')}</span></div></div>` : ''}${left ? (v ? btn('revive:v', A.svg('ad', 22) + T('revive')) : '') + btn('revive:c', T('revive') + cost(40), v ? 'b2' : '') : ''}${end && !o.daily ? btn('endrun', T('giveUp'), 'b2') : btn('again', T('retry'), left ? 'b2' : '') + btn('homeR', T('home'), 'b3')}`, null);
  }
  const endRun = () => { const r = cur.end; finish({ ...r, end: 1, pts: cur.o.daily ? 0 : r.pts }); };
  const between = (f) => { const o = cur ? cur.o : {}; WP.ads.between(o, f); };

  /* ---- dokunuşlar ---- */
  const ACT = {
    x: () => closeSheet(), tab: (k) => U.go(k), set: () => { U.go('me'); const s = $('me').querySelectorAll('.sec'); $('me').scrollTop = s[s.length - 1].offsetTop - 20; }, game: (id) => openGame(id), resume: (id) => start(WP.gs(id).cur), new: (id, l) => start({ o: { id, lvl: l, seed: M.pick(id, l) } }), howok: () => { closeSheet(); const f = howThen; howThen = null; if (f) f(); },
    letter: (d) => { const i = nextDaily(d); if (i === null) return daySheet(d); playDaily(d, i); }, day: (k) => daySheet(k), dplay: (k, i) => { const go = () => playDaily(k, +i); cur && $('game').classList.contains('on') ? between(go) : go(); }, dopen: (k, w) => { const ok = () => { (WP.s.op = WP.s.op || {})[k] = 1; WP.save(); daySheet(k); }; if (w === 'v') return WP.ads.reward(ok, () => {}); if (!M.pay(20)) return noCoins(); ok(); }, mon: (d) => { const [y, m] = mon.split('-').map(Number), n = new Date(y, m - 1 + +d, 1); daily(n.getFullYear() + '-' + WP.pad(n.getMonth() + 1)); },
    share: async (k) => { const r = await WP.nat.share(M.shareText(k)); if (r === 'copied') U.toast(T('copied')); }, card: (i) => cardSheet(+i), cshare: async (i) => { const s = WP.scenes[+i % 48], r = await WP.nat.shareImage(cardImage(+i), 'wonderpost', s.n + ' ✉️ Wonderpost' + M.link()); if (r === 'copied') U.toast(T('copied')); },
    coins: () => { const v = WP.ads.ready(); if (v) sheet(`${cvh(A.coin(64))}<h2>${num(WP.s.coins)}</h2><p class="sub">${T('watchFor', { n: 50 })}</p>${btn('adcoins', A.svg('ad', 22) + T('watch'))}${btn('x', T('close'), 'b3')}`); else U.toast(T('coins') + ': ' + num(WP.s.coins)); }, adcoins: () => WP.ads.reward(() => { M.earn(50); WP.sfx('coin'); closeSheet(); sync(); if (!cur) U.go(tab); }, () => {}),
    back: (i) => { i = +i; const s = WP.s.skin; if (!s.own['b' + i]) { if (!M.pay(200 + i * 50)) return noCoins(); s.own['b' + i] = 1; WP.sfx('coin'); } s.back = i; WP.save(); const y = $('me').scrollTop; me(); $('me').scrollTop = y; }, saver: () => { if (WP.s.streak.save >= 2) return; if (!M.pay(120)) return noCoins(); WP.s.streak.save++; WP.sfx('coin'); WP.save(); const y = $('me').scrollTop; me(); $('me').scrollTop = y; },
    sw: async (k) => { const s = WP.s; if (k === 'rem') { const on = !s.rem.on; if (await WP.nat.remind(on, s.rem.h)) s.rem.on = on ? 1 : 0; } else s[k] = s[k] ? 0 : 1; WP.save(); WP.sfx('tap'); const y = $('me').scrollTop; me(); $('me').scrollTop = y; }, reset: () => sheet(`<h2>${T('reset')}</h2><p class="sub">${T('resetSure')}</p>${btn('wipe', T('del'))}${btn('x', T('cancel'), 'b2')}`), wipe: () => { WP.wipe(); closeSheet(); boot(); },
    adch: () => WP.ads.choices && WP.ads.choices(), leave, menu: () => { sheet(`<div class="hd">${cv('gs:' + cur.o.id)}<div><h2>${gname(cur.o.id)}</h2></div></div><p class="sub" style="text-align:start;margin-top:14px;font-size:17px;color:inherit">${T('h_' + cur.o.id)}</p>${btn('x', T('cont'))}${btn('again', A.svg('again', 20) + T('restart'), 'b2')}${sw('gsnd', WP.s.snd, T('sound'))}`); }, tool: (i) => tool(+i), again: () => { const go = () => again(); game && game.over ? between(go) : go(); },
    nextlv: () => between(() => { const o = cur.o, n = o.n + 1; start({ o: { id: o.id, n, seed: WP.hash(o.id + '#' + n) } }); }), homeR: () => between(() => { const d = cur && cur.o.daily; if (cur && !cur.end) forget(); else if (cur && game && game.over) forget(); cur = null; game = null; stage.clear(); closeSheet(); U.go(d ? tab : 'home'); if (d) askRemind(); if (WP.s.askRev) { WP.s.askRev = 0; WP.save(); WP.nat.review(); } }), revive: (w) => { const r = cur.end, ok = () => { closeSheet(); cur.end = null; r.revive(); sync(); }; if (w === 'v') return WP.ads.reward(ok, () => {}); if (!M.pay(40)) return noBack(); ok(); }, endrun: () => endRun(), begin: () => { closeSheet(); WP.s.seen.hi = 1; WP.save(); openGame('arrows'); }, remyes: async () => { closeSheet(); if (await WP.nat.remind(true, WP.s.rem.h)) { WP.s.rem.on = 1; WP.save(); } }
  };
  ACT.sw = ((old) => async (k) => { if (k === 'gsnd') { WP.s.snd = WP.s.snd ? 0 : 1; WP.save(); return ACT.menu(); } return old(k); })(ACT.sw);
  const noBack = () => { const h = $('sheet').innerHTML; U.toast(T('noCoins')); return h; };
  const askRemind = () => { if (!WP.nat.canRemind() || WP.s.rem.asked || !(WP.s.cnt.letters > 0)) return; WP.s.rem.asked = 1; WP.save(); sheet(`${cvh(cv('fc:bell'))}<h2>${T('remAsk')}</h2>${btn('remyes', T('yes'))}${btn('x', T('no'), 'b3')}`); };
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) { if (e.target.id === 'veil' && onClose) onClose(); return; } const [k, ...v] = b.dataset.a.split(':'); if (k !== 'tool') WP.sfx('tap'); if (ACT[k]) ACT[k](...v); });
  document.addEventListener('change', (e) => { const v = e.target.value, y = $('me').scrollTop; if (e.target.id === 'sTheme') WP.s.theme = v; else if (e.target.id === 'sLang') { WP.s.lang = v; WP.setLang(v); } else if (e.target.id === 'sWl') WP.s.wl = v; else return; WP.save(); theme(); nav(); me(); $('me').scrollTop = y; });

  /* tuval dokunuşları */
  const B = $('board'), at = (e) => { const r = B.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }; let pid = null;
  B.addEventListener('pointerdown', (e) => { if (!game || pid !== null) return; pid = e.pointerId; try { B.setPointerCapture(pid); } catch (x) { /* eski WebView */ } game.touch = e.pointerType !== 'mouse'; game.down(...at(e)); e.preventDefault(); }); B.addEventListener('pointermove', (e) => { if (game && e.pointerId === pid) { game.move(...at(e)); e.preventDefault(); } });
  const end = (c) => (e) => { if (e.pointerId !== pid) return; pid = null; if (game) game.up(...at(e), c); }; B.addEventListener('pointerup', end(false)); B.addEventListener('pointercancel', end(true)); B.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false }); document.addEventListener('contextmenu', (e) => e.preventDefault());
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { U.back(); return; } if (game && game.key && !$('veil').classList.contains('on') && game.key(e.key)) e.preventDefault(); });
  U.back = () => { if ($('veil').classList.contains('on')) { if (onClose) onClose(); return true; } if ($('game').classList.contains('on')) { leave(); return true; } if (tab !== 'home') { U.go('home'); return true; } return false; };
  let rz = 0; window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (game) { stage.size(); sync(); } else if (tab === 'home') hero(); }, 60); }); const hide = () => { persist(); WP.saveNow(); }; document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') hide(); else visit(); }); window.addEventListener('pagehide', hide);
  let acildi = false; const visit = () => { if (!acildi) return; const t = M.today(); if (WP.s.lastDay !== t) { WP.s.lastDay = t; WP.s.opens++; if (WP.s.dc) for (const k in WP.s.dc) if (k.slice(0, 10) < WP.addDay(t, -7)) delete WP.s.dc[k]; WP.save(); if (!cur) U.go(tab); } };
  try { matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { theme(); A.flush(); if (acildi && !cur) U.go(tab); }); new MutationObserver(() => { theme(); if (acildi && !cur) U.go(tab); }).observe(root, { attributes: true, attributeFilter: ['data-theme'] }); } catch (e) { /* eski tarayıcı */ }

  function boot() {
    WP.setLang(WP.s.lang); theme(); acildi = true; visit(); U.go('home'); const m = /^#d(\d{4}-\d\d-\d\d)$/.exec(location.hash); if (m && WP.dayNo(m[1]) >= 1 && m[1] <= M.today()) { WP.s.seen.hi = 1; (WP.s.op = WP.s.op || {})[m[1]] = 1; return daySheet(m[1]); }
    if (!WP.s.seen.hi) sheet(`<div class="wel"><div class="fan">${cv('sc:3/130')}${cv('sc:0/130')}${cv('sc:14/130')}</div><h2>${T('hi')}</h2><ul><li>${cv('gs:sudoku')}<span>${T('hi1')}</span></li><li>${cv('gs:mahjong')}<span>${T('hi2')}</span></li><li>${cv('pm:3/OK/-0.2')}<span>${T('hi3')}</span></li></ul></div>${btn('begin', T('start'))}`, () => ACT.begin());
  }
  WP.nat.onBack(() => U.back()); U.dbg = () => ({ cur, game, stage, start, finish, openGame }); const go = () => { boot(); root.dataset.ok = '1'; }; if (document.fonts && document.fonts.load) { let ok = false; const f = () => { if (!ok) { ok = true; go(); } }; Promise.all(['500 16px Jost', '700 16px Jost'].map((q) => document.fonts.load(q, 'Aağ0'))).then(f, f); setTimeout(f, 1200); } else go();
})();
