/* Çevrimdışı önbellek: oyun tamamen yerel dosyalardan çalışır */
const SURUM = 'pide-v5';
const DOSYALAR = ['./', 'index.html', 'manifest.json', 'icon-192.png', 'icon-512.png',
  'i18n.js', 'i18n_de_ar.js', 'i18n_ek.js', 'harita_veri.js', 'logic.js', 'ads.js', 'art.js', 'audio.js', 'main.js'];
self.addEventListener('install', e => { e.waitUntil(caches.open(SURUM).then(c => c.addAll(DOSYALAR)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== SURUM).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(r => { const kopya = r.clone(); caches.open(SURUM).then(c => c.put(e.request, kopya)); return r; }).catch(() => caches.match(e.request)));
});
