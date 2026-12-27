/* Wonderpost - her oyunun uyduğu ortak kalıp.
   Oyun dosyaları: önce saf mantık (WP.logic.x: üretici + çözücü), sonra ekrandaki hâli. */
'use strict';
(function () {
  WP.Game = class {
    constructor(api, o) { this.api = api; this.o = o; this.st = api.stage; this.over = false; this.hist = []; this.lock = false; }
    layout() {} draw() {} down() {} move() {} up() {} cancel() { this.up(-1, -1, true); }
    hud() { return []; } tools() { return []; } save() { return null; }
    kick() { this.st.kick(); }
    sfx(k, n) { WP.sfx(k, n); }
    /* bitişi kısa bir gecikmeyle bildirir ki son hamle görünsün */
    finish(o, ms) { if (this.over) return; this.over = true; this.lock = true; this.api.sync(); setTimeout(() => this.api.win(o || {}), ms === undefined ? 650 : ms); }
    fail(o, ms) { if (this.over) return; this.over = true; this.lock = true; this.api.sync(); setTimeout(() => this.api.lose(o || {}), ms === undefined ? 700 : ms); }
    alive() { this.over = false; this.lock = false; this.api.sync(); this.kick(); }
    push(s) { this.hist.push(s); if (this.hist.length > 300) this.hist.shift(); this.api.sync(); }
    undoTool(run) { return { id: 'undo', ico: 'undo', off: !this.hist.length || this.lock, run }; }
  };
  /* d: { id, col, diff:[..] ya da prog:true, daily(gun):{lvl}, make:Sınıf } */
  WP.def = (d) => { WP.games[d.id] = d; WP.order.push(d.id); };

  /* oyun içinde kullanılan ortak renkler; koyu temada değişir */
  WP.pal = {
    light: { paper: '#ffffff', ink: '#17233f', soft: '#5d6b88', line: '#c5cfe0', hair: '#e4e9f2', tint: '#eaf1fb', tint2: '#d5e4f8', red: '#d9293a', blue: '#1c5fb8', green: '#23875a', gold: '#e5a512', cell: '#f5f8fd' },
    dark: { paper: '#1b2740', ink: '#eef3fc', soft: '#9fb0cf', line: '#3f5074', hair: '#2c3a59', tint: '#25355a', tint2: '#314672', red: '#ff6b78', blue: '#7db2ff', green: '#5fd09a', gold: '#f5c04a', cell: '#223152' }
  };
  WP.isDark = () => { const t = WP.s.theme; if (t === 'dark') return true; if (t === 'light') return false; const r = typeof document !== 'undefined' && document.documentElement.getAttribute('data-theme'); if (r) return r === 'dark'; try { return matchMedia('(prefers-color-scheme: dark)').matches; } catch (e) { return false; } };
  WP.P = () => (WP.isDark() ? WP.pal.dark : WP.pal.light);
  /* oyun parçalarında kullanılan 14 ayrık renk ve renk körleri için işaretleri */
  WP.hue = ['#E23B3B', '#2F7DE1', '#F2B418', '#2FA35B', '#8A4FC4', '#F07B22', '#22B5C1', '#E86AA6', '#8B5A34', '#A9CC2F', '#3D4AA8', '#7C8AA5', '#F4A58A', '#0E6B5C'];
})();
