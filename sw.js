const CACHE = 'mankiz-v19';
const ASSETS = [
  './',
  './index.html',
  './style.css?v=19',
  './manifest.json',
  './icon.svg',
  './i18n.js?v=19',
  './kana.js?v=19',
  './data-oxford.js?v=19',
  './data-jlpt-n5.js?v=19',
  './data-grammar-n5.js?v=19',
  './data-grammar-en.js?v=19',
  './data-songs.js?v=19',
  './data-reading.js?v=19',
  './data-kanji-n5.js?v=19',
  './data-jp-reading.js?v=19',
  './data-kanji-comp.js?v=19',
  './data-dialogues.js?v=19',
  './data-en-verbs.js?v=19',
  './games.js?v=19',
  './grammar.js?v=19',
  './songs.js?v=19',
  './reading.js?v=19',
  './extra.js?v=19',
  './kanji-build.js?v=19',
  './trainers.js?v=19',
  './shell.js?v=19',
  './app.js?v=19',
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
