/* Yalnız tarayıcı sürümü: internetsiz açılma ve paylaşılan mektuptan gelenleri ayrı sayma */
'use strict';
window.goatcounter = { path: () => (/^#d\d/.test(location.hash) ? '/wonderpost/paylasilan-mektup' : '/wonderpost/') };
if ('serviceWorker' in navigator && window.top === window) window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
