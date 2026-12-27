/* Wonderpost - sesler. Hepsi kodla üretilir: ses dosyası yok, telif yok, boyut yok. */
'use strict';
(function () {
  let ac = null, master = null, noise = null;
  const start = () => {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return true; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return false;
    try {
      ac = new A(); master = ac.createGain(); master.gain.value = 0.55; master.connect(ac.destination);
      noise = ac.createBuffer(1, ac.sampleRate * 0.4, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      return true;
    } catch (e) { ac = null; return false; }
  };
  const tone = (f, t, dur, o) => {
    o = o || {}; const a = ac.createOscillator(), g = ac.createGain(), n = ac.currentTime + t; a.type = o.type || 'sine'; a.frequency.setValueAtTime(f, n); if (o.to) a.frequency.exponentialRampToValueAtTime(o.to, n + dur);
    g.gain.setValueAtTime(0.0001, n); g.gain.exponentialRampToValueAtTime(o.v || 0.2, n + (o.at || 0.006)); g.gain.exponentialRampToValueAtTime(0.0001, n + dur); a.connect(g); g.connect(master); a.start(n); a.stop(n + dur + 0.02);
  };
  const hiss = (t, dur, f, v, q, to) => {
    const b = ac.createBufferSource(), l = ac.createBiquadFilter(), g = ac.createGain(), n = ac.currentTime + t; b.buffer = noise; l.type = 'bandpass'; l.frequency.setValueAtTime(f, n); if (to) l.frequency.exponentialRampToValueAtTime(to, n + dur); l.Q.value = q || 1;
    g.gain.setValueAtTime(v, n); g.gain.exponentialRampToValueAtTime(0.0001, n + dur); b.connect(l); l.connect(g); g.connect(master); b.start(n); b.stop(n + dur + 0.02);
  };
  const P = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.5, 1567.98, 1760];
  const S = {
    tap: () => { tone(620, 0, 0.05, { v: 0.09, type: 'triangle' }); },
    pick: () => { tone(420, 0, 0.07, { v: 0.12, type: 'triangle', to: 560 }); },
    put: () => { tone(190, 0, 0.12, { v: 0.3, to: 110 }); hiss(0, 0.05, 1800, 0.12, 0.8); },
    card: () => { hiss(0, 0.09, 2600, 0.16, 0.7, 5200); },
    slide: () => { hiss(0, 0.16, 700, 0.12, 0.8, 1900); },
    pour: () => { for (let i = 0; i < 6; i++) tone(320 + i * 46 + Math.random() * 40, i * 0.055, 0.08, { v: 0.07 }); },
    err: () => { tone(170, 0, 0.16, { v: 0.2, type: 'square', to: 120 }); },
    boom: () => { hiss(0, 0.38, 220, 0.6, 0.6, 60); tone(90, 0, 0.35, { v: 0.4, to: 38 }); },
    coin: () => { tone(988, 0, 0.08, { v: 0.13, type: 'triangle' }); tone(1319, 0.07, 0.2, { v: 0.13, type: 'triangle' }); },
    stamp: () => { tone(120, 0, 0.16, { v: 0.5, to: 60 }); hiss(0, 0.07, 900, 0.3, 0.7); },
    lose: () => { [392, 349.2, 311.1, 261.6].forEach((f, i) => tone(f, i * 0.13, 0.26, { v: 0.14, type: 'triangle' })); },
    win: () => { [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => { tone(f, i * 0.09, 0.42, { v: 0.16, type: 'triangle' }); tone(f * 2, i * 0.09, 0.3, { v: 0.04 }); }); tone(1318.5, 0.38, 0.6, { v: 0.13, type: 'triangle' }); },
    clear: (n) => { for (let i = 0; i < Math.min(5, 2 + (n || 1)); i++) tone(P[Math.min(P.length - 1, i + (n || 0))], i * 0.05, 0.24, { v: 0.13, type: 'triangle' }); },
    note: (n) => { tone(P[Math.max(0, Math.min(P.length - 1, n || 0))], 0, 0.18, { v: 0.13, type: 'triangle' }); }
  };
  WP.sfx = (k, n) => { if (!WP.s.snd || !S[k]) return; try { if (start()) S[k](n); } catch (e) { /* ses olmadan devam */ } };
  WP.vib = (ms) => { if (!WP.s.vib) return; try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) { /* titreşim yok */ } };
})();
