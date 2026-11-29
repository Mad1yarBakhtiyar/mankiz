const CACHE = 'mankiz-v9';
const ASSETS = [
  './',
  './index.html',
  './style.css?v=9',
  './manifest.json',
  './icon.svg',
  './i18n.js?v=9',
  './kana.js?v=9',
  './data-oxford.js?v=9',
  './data-jlpt-n5.js?v=9',
  './data-grammar-n5.js?v=9',
  './data-grammar-en.js?v=9',
  './games.js?v=9',
  './grammar.js?v=9',
  './app.js?v=9',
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
