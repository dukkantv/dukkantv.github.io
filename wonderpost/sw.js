/* Wonderpost internetsiz çalışsın diye dosyaları telefonda tutar. arac/web.mjs üretir. */
'use strict';
const V = 'wonderpost-1e795898e9b8', L = ["./","css/app.css","fonts/jost-cyrillic-wght-normal.woff2","fonts/jost-latin-ext-wght-normal.woff2","fonts/jost-latin-wght-normal.woff2","js/ads.js","js/art.js","js/audio.js","js/config.js","js/core.js","js/game.js","js/games/arrows.js","js/games/blocks.js","js/games/cards.js","js/games/duel.js","js/games/inks.js","js/games/mahjong.js","js/games/merge.js","js/games/mines.js","js/games/nonogram.js","js/games/routes.js","js/games/sudoku.js","js/games/trio.js","js/games/words.js","js/i18n/ar.js","js/i18n/de.js","js/i18n/en.js","js/i18n/es.js","js/i18n/fr.js","js/i18n/hi.js","js/i18n/id.js","js/i18n/it.js","js/i18n/ja.js","js/i18n/ko.js","js/i18n/pl.js","js/i18n/pt.js","js/i18n/ru.js","js/i18n/tr.js","js/i18n/vi.js","js/meta.js","js/native.js","js/scenes.js","js/seeds.js","js/stage.js","js/ui.js","js/web.js","js/words.js","manifest.webmanifest","simge-180.png","simge-192.png","simge-512.png","simge-maske-512.png"];
self.addEventListener('install', (e) => e.waitUntil(caches.open(V).then((c) => c.addAll(L.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n.startsWith('wonderpost-') && n !== V).map((n) => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || !u.href.startsWith(self.registration.scope)) return;
  const sayfa = e.request.mode === 'navigate';
  e.respondWith(caches.open(V).then((c) => c.match(sayfa ? './' : e.request, { ignoreSearch: true })).then((r) => r || fetch(e.request)));
});
