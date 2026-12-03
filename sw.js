const CACHE = 'mankiz-v21';
const ASSETS = [
  './',
  './index.html',
  './style.css?v=21',
  './manifest.json',
  './icon.svg',
  './i18n.js?v=21',
  './kana.js?v=21',
  './data-oxford.js?v=21',
  './data-jlpt-n5.js?v=21',
  './data-grammar-n5.js?v=21',
  './data-grammar-en.js?v=21',
  './data-songs.js?v=21',
  './data-reading.js?v=21',
  './data-kanji-n5.js?v=21',
  './data-jp-reading.js?v=21',
  './data-kanji-comp.js?v=21',
  './data-dialogues.js?v=21',
  './data-en-verbs.js?v=21',
  './games.js?v=21',
  './grammar.js?v=21',
  './songs.js?v=21',
  './reading.js?v=21',
  './extra.js?v=21',
  './kanji-build.js?v=21',
  './trainers.js?v=21',
  './shell.js?v=21',
  './app.js?v=21',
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
