const CACHE = 'mankiz-v25';
const ASSETS = [
  './',
  './index.html',
  './style.css?v=25',
  './manifest.json',
  './icon.svg', './sunrise.svg', './studio.css?v=25',
  './i18n.js?v=25',
  './kana.js?v=25',
  './data-oxford.js?v=25',
  './data-oxford-5000.js?v=25',
  './data-jlpt-n5.js?v=25',
  './data-grammar-n5.js?v=25',
  './data-grammar-en.js?v=25',
  './data-songs.js?v=25',
  './data-reading.js?v=25',
  './data-kanji-n5.js?v=25',
  './data-jp-reading.js?v=25',
  './data-kanji-comp.js?v=25',
  './data-dialogues.js?v=25',
  './data-en-verbs.js?v=25',
  './data-genki1.js?v=25',
  './games.js?v=25',
  './grammar.js?v=25',
  './songs.js?v=25',
  './reading.js?v=25',
  './extra.js?v=25',
  './kanji-build.js?v=25',
  './trainers.js?v=25',
  './genki.js?v=25',
  './vocab-check.js?v=25',
  './shell.js?v=25',
  './app.js?v=25',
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
