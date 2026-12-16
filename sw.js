const CACHE = 'mankiz-v26';
const ASSETS = [
  './',
  './index.html',
  './style.css?v=26',
  './manifest.json',
  './icon.svg', './sunrise.svg', './studio.css?v=26',
  './i18n.js?v=26',
  './kana.js?v=26',
  './data-oxford.js?v=26',
  './data-oxford-5000.js?v=26',
  './data-jlpt-n5.js?v=26',
  './data-grammar-n5.js?v=26',
  './data-grammar-en.js?v=26',
  './data-songs.js?v=26',
  './data-reading.js?v=26',
  './data-kanji-n5.js?v=26',
  './data-jp-reading.js?v=26',
  './data-kanji-comp.js?v=26',
  './data-dialogues.js?v=26',
  './data-en-verbs.js?v=26',
  './data-genki1.js?v=26',
  './games.js?v=26',
  './grammar.js?v=26',
  './songs.js?v=26',
  './reading.js?v=26',
  './extra.js?v=26',
  './kanji-build.js?v=26',
  './trainers.js?v=26',
  './genki.js?v=26',
  './vocab-check.js?v=26',
  './shell.js?v=26',
  './story-data.js?v=26', './story.js?v=26',
  './app.js?v=26',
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
