/* Wonderpost - telefonun kendi özellikleri: paylaşma, bildirim, geri tuşu, puan penceresi, alt çubuk.
   Üç yerde de çalışır: Capacitor uygulaması, küçük deneme kabuğu (WPKabuk) ve düz tarayıcı. */
'use strict';
(function () {
  const C = window.Capacitor, P = (C && C.Plugins) || {}, K = window.WPKabuk, N = (WP.nat = { on: !!K || !!(C && C.isNativePlatform && C.isNativePlatform()) });
  const copy = (t) => { const old = () => { const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0'; document.body.append(a); a.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e) { /* kopyalanamadı */ } a.remove(); return ok; }; try { return navigator.clipboard.writeText(t).then(() => true, () => old()); } catch (e) { return Promise.resolve(old()); } };
  /* tarayıcıda telefonun paylaşma menüsü: açıldıysa (vazgeçilse bile) true; masaüstünde ve izin yoksa false, o zaman kopyalanır */
  const webShare = async (d) => { if (N.on || !navigator.share || !/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent)) return false; try { await navigator.share(d); return true; } catch (e) { return e && e.name === 'AbortError'; } };
  N.share = async (text) => { try { if (K) { K.share(text); return 'ok'; } if (N.on && P.Share) { await P.Share.share({ text }); return 'ok'; } } catch (e) { return 'ok'; } if (await webShare({ text })) return 'ok'; return (await copy(text)) ? 'copied' : 'no'; };
  /* kartpostalı resim olarak paylaşır */
  N.shareImage = async (cv, name, text) => { try { const jpg = () => cv.toDataURL('image/jpeg', 0.9).split(',')[1]; if (K) { K.shareImage(jpg(), name + '.jpg', text); return 'ok'; } if (N.on && P.Share && P.Filesystem) { const f = await P.Filesystem.writeFile({ path: name + '.jpg', data: jpg(), directory: 'CACHE' }); await P.Share.share({ text, files: [f.uri] }); return 'ok'; } } catch (e) { return 'ok'; }
    try { const bl = await new Promise((r) => cv.toBlob(r, 'image/jpeg', 0.9)), files = [new File([bl], name + '.jpg', { type: 'image/jpeg' })]; if (navigator.canShare && navigator.canShare({ files }) && (await webShare({ files, text }))) return 'ok'; } catch (e) { /* resim paylaşılamıyorsa yazı kopyalanır */ }
    return (await copy(text)) ? 'copied' : 'no'; };
  N.canRemind = () => N.on && !!P.LocalNotifications;
  N.remind = async (on, hour) => { if (!N.canRemind()) return false; const L = P.LocalNotifications; try { await L.cancel({ notifications: [{ id: 7 }] }); if (!on) return true; let p = await L.checkPermissions(); if (p.display !== 'granted') p = await L.requestPermissions(); if (p.display !== 'granted') return false; await L.schedule({ notifications: [{ id: 7, title: WP.t('notT'), body: WP.t('notB'), schedule: { on: { hour, minute: 0 }, repeats: true, allowWhileIdle: true } }] }); return true; } catch (e) { return false; } };
  /* geri tuşu: f() bir şey kapattıysa true döner, dönmezse uygulama kapanır */
  N.onBack = (f) => { window.WPgeri = () => (f() ? 1 : 0); if (P.App && P.App.addListener) P.App.addListener('backButton', () => { if (!f()) P.App.exitApp(); }); };
  /* alttaki sistem düğmelerinin rengi: açık zeminde koyu, koyu zeminde beyaz */
  let bar = null; N.bars = (light) => { if (light === bar) return; bar = light; try { if (K) K.bars(!!light); else if (P.SystemBars) Promise.resolve(P.SystemBars.setStyle({ bar: 'NavigationBar', style: light ? 'LIGHT' : 'DARK' })).catch(() => {}); } catch (e) { /* eski sürüm */ } };
  /* Play Store puan penceresi: ne zaman görüneceğine Google karar verir; biz en çok 60 günde bir isteriz */
  N.review = () => { const s = WP.s, t = WP.day(); if (s.rev && WP.addDay(s.rev, 60) > t) return; try { if (P.InAppReview) { s.rev = t; WP.save(); Promise.resolve(P.InAppReview.requestReview()).catch(() => {}); } } catch (e) { /* desteklenmiyor */ } };
})();
