const CACHE = 'mankiz-v13';
const ASSETS = [
  './',
  './index.html',
  './style.css?v=13',
  './manifest.json',
  './icon.svg',
  './i18n.js?v=13',
  './kana.js?v=13',
  './data-oxford.js?v=13',
  './data-jlpt-n5.js?v=13',
  './data-grammar-n5.js?v=13',
  './data-grammar-en.js?v=13',
  './data-songs.js?v=13',
  './data-reading.js?v=13',
  './data-kanji-n5.js?v=13',
  './data-jp-reading.js?v=13',
  './games.js?v=13',
  './grammar.js?v=13',
  './songs.js?v=13',
  './reading.js?v=13',
  './extra.js?v=13',
  './shell.js?v=13',
  './app.js?v=13',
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
