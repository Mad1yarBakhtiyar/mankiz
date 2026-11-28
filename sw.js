const CACHE = 'mankiz-v8';
const ASSETS = [
  './',
  './index.html',
  './style.css?v=8',
  './manifest.json',
  './icon.svg',
  './kana.js?v=8',
  './data-oxford.js?v=8',
  './data-jlpt-n5.js?v=8',
  './data-grammar-n5.js?v=8',
  './games.js?v=8',
  './grammar.js?v=8',
  './app.js?v=8',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then(res => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(e.request, copy));
        }
        return res;
      })
      .catch(() => caches.match(e.request))
  );
});
