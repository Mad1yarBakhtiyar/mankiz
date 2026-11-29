const CACHE = 'mankiz-v20';
const ASSETS = [
  './',
  './index.html',
  './style.css?v=20',
  './manifest.json',
  './icon.svg',
  './i18n.js?v=20',
  './kana.js?v=20',
  './data-oxford.js?v=20',
  './data-jlpt-n5.js?v=20',
  './data-grammar-n5.js?v=20',
  './data-grammar-en.js?v=20',
  './data-songs.js?v=20',
  './data-reading.js?v=20',
  './data-kanji-n5.js?v=20',
  './data-jp-reading.js?v=20',
  './data-kanji-comp.js?v=20',
  './data-dialogues.js?v=20',
  './data-en-verbs.js?v=20',
  './games.js?v=20',
  './grammar.js?v=20',
  './songs.js?v=20',
  './reading.js?v=20',
  './extra.js?v=20',
  './kanji-build.js?v=20',
  './trainers.js?v=20',
  './shell.js?v=20',
  './app.js?v=20',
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
