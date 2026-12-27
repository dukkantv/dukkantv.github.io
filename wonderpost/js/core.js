/* Wonderpost - çekirdek: rastgele sayı üreteci, kayıt sistemi, küçük yardımcılar.
   Aynı tohum (seed) her telefonda aynı bulmacayı verir; günlük bulmacalar bu sayede
   sunucusuz olarak dünyada herkese aynıdır. */
'use strict';
var WP = (typeof window !== 'undefined' ? window : globalThis).WP = { ver: '1.0', games: {}, order: [], logic: {} };

WP.clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
WP.lerp = (a, b, t) => a + (b - a) * t;
WP.range = (n) => Array.from({ length: n }, (_, i) => i);

/* metni 32 bit sayıya çevirir */
WP.hash = function (s) {
  let h = 1779033703 ^ s.length;
  for (let i = 0; i < s.length; i++) { h = Math.imul(h ^ s.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
  h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909);
  return (h ^ (h >>> 16)) >>> 0;
};

/* mulberry32: hızlı ve her cihazda aynı sonucu verir */
WP.rng = function (seed) {
  let a = (typeof seed === 'string' ? WP.hash(seed) : seed) >>> 0;
  const r = () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  r.int = (n) => Math.floor(r() * n);
  r.between = (a2, b2) => a2 + Math.floor(r() * (b2 - a2 + 1));
  r.pick = (arr) => arr[Math.floor(r() * arr.length)];
  r.shuffle = (arr) => { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const t = arr[i]; arr[i] = arr[j]; arr[j] = t; } return arr; };
  r.chance = (p) => r() < p;
  return r;
};
WP.newSeed = () => (Math.random() * 4294967296) >>> 0;

/* ---- günler: yerel takvim günü ---- */
WP.pad = (n) => (n < 10 ? '0' : '') + n;
WP.day = (d) => { d = d || new Date(); return d.getFullYear() + '-' + WP.pad(d.getMonth() + 1) + '-' + WP.pad(d.getDate()); };
WP.parseDay = (k) => { const p = k.split('-').map(Number); return new Date(p[0], p[1] - 1, p[2], 12); };
WP.addDay = (k, n) => { const d = WP.parseDay(k); d.setDate(d.getDate() + n); return WP.day(d); };
WP.dayNo = (k) => { const p = k.split('-').map(Number); return Math.round((Date.UTC(p[0], p[1] - 1, p[2]) - Date.UTC(2026, 10, 30)) / 864e5); };
WP.time = (s) => { s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return (h ? h + ':' + WP.pad(m) : m) + ':' + WP.pad(s % 60); };

/* ---- kayıt ---- */
(function () {
  const KEY = 'wonderpost.1';
  const def = () => ({
    v: 1, lang: '', theme: 'auto', snd: 1, vib: 1, big: 0,
    coins: 100, stamps: 0, card: 0, piece: 0, got: [],
    streak: { n: 0, best: 0, last: '', save: 1 }, days: {}, g: {}, ach: {}, cnt: {}, seen: {},
    skin: { back: 0, pal: 0, own: { b0: 1, p0: 1 } }, rem: { on: 0, h: 19, asked: 0 }, opens: 0, first: WP.day(), rate: 0, last: ''
  });
  let store = null;
  try { store = typeof localStorage !== 'undefined' ? localStorage : null; if (store) { store.setItem(KEY + '.t', '1'); store.removeItem(KEY + '.t'); } } catch (e) { store = null; }
  const merge = (d, s) => { for (const k in s) { if (d[k] && typeof d[k] === 'object' && !Array.isArray(d[k]) && s[k] && typeof s[k] === 'object') merge(d[k], s[k]); else d[k] = s[k]; } return d; };
  let raw = null;
  try { raw = store && JSON.parse(store.getItem(KEY) || 'null'); } catch (e) { raw = null; }
  WP.s = raw && raw.v ? merge(def(), raw) : def();
  WP.fresh = !raw;
  let timer = 0;
  WP.saveNow = () => { clearTimeout(timer); timer = 0; if (!store) return; try { store.setItem(KEY, JSON.stringify(WP.s)); } catch (e) { /* yer yoksa oyun yine sürer */ } };
  WP.save = () => { if (!timer) timer = setTimeout(WP.saveNow, 350); };
  WP.wipe = () => { WP.s = def(); WP.saveNow(); };
  WP.gs = (id) => WP.s.g[id] || (WP.s.g[id] = { w: 0, p: 0, l: {}, best: {}, cur: null });
  WP.count = (k, n) => { WP.s.cnt[k] = (WP.s.cnt[k] || 0) + (n === undefined ? 1 : n); };
})();
