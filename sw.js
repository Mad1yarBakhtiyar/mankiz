const CACHE = 'mankiz-v15';
const ASSETS = [
  './',
  './index.html',
  './style.css?v=15',
  './manifest.json',
  './icon.svg',
  './i18n.js?v=15',
  './kana.js?v=15',
  './data-oxford.js?v=15',
  './data-jlpt-n5.js?v=15',
  './data-grammar-n5.js?v=15',
  './data-grammar-en.js?v=15',
  './data-songs.js?v=15',
  './data-reading.js?v=15',
  './data-kanji-n5.js?v=15',
  './data-jp-reading.js?v=15',
  './data-kanji-comp.js?v=15',
  './games.js?v=15',
  './grammar.js?v=15',
  './songs.js?v=15',
  './reading.js?v=15',
  './extra.js?v=15',
  './kanji-build.js?v=15',
  './shell.js?v=15',
  './app.js?v=15',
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
