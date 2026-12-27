/* Wonderpost - reklam (AdMob) katmanı. js/config.js içindeki "ads" boşken hiç reklam yoktur.
   Kurallar: ilk 5 kazanılan oyunda, günlük mektup sırasında ve üst üste hiç tam ekran reklam çıkmaz;
   iki tam ekran reklam arasında en az 3 oyun ve 3 dakika geçer. Ödüllü video yalnız oyuncu isterse açılır. */
'use strict';
(function () {
  const ID = WP.cfg.ads, ARA_OYUN = 3, ARA_MS = 180000, ILK = 5;
  const P = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.AdMob;
  let hazir = false, gecis = false, odul = false, son = Date.now(), oyun = 0, bekle = 20000;
  const A = (WP.ads = { ready: () => hazir && odul, between: (o, cb) => cb(), reward: (ok, no) => no && no(), choices: null });
  if (!ID || !P) return;
  const dinle = (l, f) => { const h = l.map((o) => P.addListener(o, f)); return () => Promise.all(h).then((x) => x.forEach((d) => d && d.remove && d.remove())).catch(() => {}); };
  const hazirla = async (t) => {
    if (t === 'g' ? !ID.gecis || gecis : !ID.odul || odul) return;
    try { if (t === 'g') { await P.prepareInterstitial({ adId: ID.gecis, isTesting: false }); gecis = true; } else { await P.prepareRewardVideoAd({ adId: ID.odul, isTesting: false }); odul = true; bekle = 20000; } }
    catch (e) { setTimeout(() => hazirla(t), bekle); bekle = Math.min(bekle * 2, 320000); }
  };
  A.between = (o, cb) => {
    oyun++; const uygun = hazir && gecis && !o.daily && (WP.s.cnt.wins || 0) > ILK && oyun >= ARA_OYUN && Date.now() - son > ARA_MS; if (!uygun) return cb(); let bitti = false, sil = () => {};
    const bitir = () => { if (bitti) return; bitti = true; sil(); oyun = 0; son = Date.now(); gecis = false; cb(); hazirla('g'); }; sil = dinle(['interstitialAdDismissed', 'interstitialAdFailedToShow'], bitir); P.showInterstitial().catch(bitir);
  };
  A.reward = (ok, no) => { if (!A.ready()) return no && no(); let kazandi = false, bitti = false, sil = () => {}; const h = P.addListener('onRewardedVideoAdReward', () => { kazandi = true; }); const bitir = () => { if (bitti) return; bitti = true; sil(); Promise.resolve(h).then((d) => d && d.remove && d.remove()).catch(() => {}); odul = false; son = Date.now(); setTimeout(() => (kazandi ? ok() : no && no()), 60); hazirla('o'); }; sil = dinle(['onRewardedVideoAdDismissed', 'onRewardedVideoAdFailedToShow'], bitir); P.showRewardVideoAd().catch(bitir); };
  const yer = (px) => { document.documentElement.style.setProperty('--ad', (px || 0) + 'px'); window.dispatchEvent(new Event('resize')); };
  const baslat = async () => {
    try {
      /* Avrupa ve benzeri bölgelerde Google'ın izin formu; izin gerekmeyen yerde hiç görünmez */
      try { let c = await P.requestConsentInfo(); if (c && c.isConsentFormAvailable && c.status === 'REQUIRED') c = await P.showConsentForm(); if (c && c.privacyOptionsRequirementStatus === 'REQUIRED') A.choices = () => Promise.resolve(P.showPrivacyOptionsForm()).catch(() => {}); if (c && c.canRequestAds === false) return; } catch (e) { /* bağlantı yoksa reklam da gelmez */ }
      /* kumar, alkol ve yetişkin reklamları gelmesin diye üst sınır */
      await P.initialize({ initializeForTesting: false, maxAdContentRating: 'ParentalGuidance' }); hazir = true;
      if (ID.banner) { P.addListener('bannerAdSizeChanged', (b) => yer(b && b.height)); P.addListener('bannerAdFailedToLoad', () => yer(0)); P.showBanner({ adId: ID.banner, adSize: 'ADAPTIVE_BANNER', position: 'BOTTOM_CENTER', margin: 0, isTesting: false }).catch(() => yer(0)); }
      hazirla('g'); hazirla('o');
    } catch (e) { yer(0); }
  };
  window.addEventListener('load', () => setTimeout(baslat, 1200));
})();
