const CACHE = 'mankiz-v24';
const ASSETS = [
  './',
  './index.html',
  './style.css?v=24',
  './manifest.json',
  './icon.svg',
  './i18n.js?v=24',
  './kana.js?v=24',
  './data-oxford.js?v=24',
  './data-oxford-5000.js?v=24',
  './data-jlpt-n5.js?v=24',
  './data-grammar-n5.js?v=24',
  './data-grammar-en.js?v=24',
  './data-songs.js?v=24',
  './data-reading.js?v=24',
  './data-kanji-n5.js?v=24',
  './data-jp-reading.js?v=24',
  './data-kanji-comp.js?v=24',
  './data-dialogues.js?v=24',
  './data-en-verbs.js?v=24',
  './data-genki1.js?v=24',
  './games.js?v=24',
  './grammar.js?v=24',
  './songs.js?v=24',
  './reading.js?v=24',
  './extra.js?v=24',
  './kanji-build.js?v=24',
  './trainers.js?v=24',
  './genki.js?v=24',
  './vocab-check.js?v=24',
  './shell.js?v=24',
  './app.js?v=24',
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
