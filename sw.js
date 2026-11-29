const CACHE = 'mankiz-v16';
const ASSETS = [
  './',
  './index.html',
  './style.css?v=16',
  './manifest.json',
  './icon.svg',
  './i18n.js?v=16',
  './kana.js?v=16',
  './data-oxford.js?v=16',
  './data-jlpt-n5.js?v=16',
  './data-grammar-n5.js?v=16',
  './data-grammar-en.js?v=16',
  './data-songs.js?v=16',
  './data-reading.js?v=16',
  './data-kanji-n5.js?v=16',
  './data-jp-reading.js?v=16',
  './data-kanji-comp.js?v=16',
  './games.js?v=16',
  './grammar.js?v=16',
  './songs.js?v=16',
  './reading.js?v=16',
  './extra.js?v=16',
  './kanji-build.js?v=16',
  './shell.js?v=16',
  './app.js?v=16',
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
