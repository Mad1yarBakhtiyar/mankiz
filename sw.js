const CACHE = 'mankiz-v14';
const ASSETS = [
  './',
  './index.html',
  './style.css?v=14',
  './manifest.json',
  './icon.svg',
  './i18n.js?v=14',
  './kana.js?v=14',
  './data-oxford.js?v=14',
  './data-jlpt-n5.js?v=14',
  './data-grammar-n5.js?v=14',
  './data-grammar-en.js?v=14',
  './data-songs.js?v=14',
  './data-reading.js?v=14',
  './data-kanji-n5.js?v=14',
  './data-jp-reading.js?v=14',
  './data-kanji-comp.js?v=14',
  './games.js?v=14',
  './grammar.js?v=14',
  './songs.js?v=14',
  './reading.js?v=14',
  './extra.js?v=14',
  './kanji-build.js?v=14',
  './shell.js?v=14',
  './app.js?v=14',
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
