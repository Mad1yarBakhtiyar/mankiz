const CACHE = 'mankiz-v22';
const ASSETS = [
  './',
  './index.html',
  './style.css?v=22',
  './manifest.json',
  './icon.svg',
  './i18n.js?v=22',
  './kana.js?v=22',
  './data-oxford.js?v=22',
  './data-oxford-5000.js?v=22',
  './data-jlpt-n5.js?v=22',
  './data-grammar-n5.js?v=22',
  './data-grammar-en.js?v=22',
  './data-songs.js?v=22',
  './data-reading.js?v=22',
  './data-kanji-n5.js?v=22',
  './data-jp-reading.js?v=22',
  './data-kanji-comp.js?v=22',
  './data-dialogues.js?v=22',
  './data-en-verbs.js?v=22',
  './data-genki1.js?v=22',
  './games.js?v=22',
  './grammar.js?v=22',
  './songs.js?v=22',
  './reading.js?v=22',
  './extra.js?v=22',
  './kanji-build.js?v=22',
  './trainers.js?v=22',
  './genki.js?v=22',
  './vocab-check.js?v=22',
  './shell.js?v=22',
  './app.js?v=22',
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
