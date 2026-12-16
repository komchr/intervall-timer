// Offline-Speicher für den Intervall-Timer.
// Mit Internet immer die neueste Fassung laden, ohne Internet die gespeicherte zeigen.
// Workouts und Einstellungen liegen im Browser-Speicher (localStorage) und werden hier nicht berührt.
const CACHE = 'intervall-timer-v6';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png',
  './audio/eins.wav', './audio/zwei.wav', './audio/drei.wav', './audio/los.wav',
  './audio/pause.wav', './audio/satzpause.wav', './audio/bereit.wav', './audio/geschafft.wav'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== self.location.origin) return;
  // Eigene Anfrage nur über die Adresse bauen: Seitenaufrufe (mode "navigate") dürfen nicht mit Zusatzoptionen kopiert werden.
  const isPage = e.request.mode === 'navigate';
  e.respondWith(
    fetch(url.href, { cache: 'no-cache' })
      .then(r => {
        if (r && r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(isPage ? './' : e.request, copy)); }
        return r;
      })
      .catch(() => caches.match(isPage ? './' : e.request, { ignoreSearch: true })
        .then(hit => hit || caches.match('./index.html'))
        .then(hit => hit || Response.error()))
  );
});
