const CACHE = 'mankiz-v18';
const ASSETS = [
  './',
  './index.html',
  './style.css?v=18',
  './manifest.json',
  './icon.svg',
  './i18n.js?v=18',
  './kana.js?v=18',
  './data-oxford.js?v=18',
  './data-jlpt-n5.js?v=18',
  './data-grammar-n5.js?v=18',
  './data-grammar-en.js?v=18',
  './data-songs.js?v=18',
  './data-reading.js?v=18',
  './data-kanji-n5.js?v=18',
  './data-jp-reading.js?v=18',
  './data-kanji-comp.js?v=18',
  './data-dialogues.js?v=18',
  './data-en-verbs.js?v=18',
  './games.js?v=18',
  './grammar.js?v=18',
  './songs.js?v=18',
  './reading.js?v=18',
  './extra.js?v=18',
  './kanji-build.js?v=18',
  './trainers.js?v=18',
  './shell.js?v=18',
  './app.js?v=18',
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
