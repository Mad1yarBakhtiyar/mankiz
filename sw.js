const CACHE = 'mankiz-v27';
const ASSETS = [
  './',
  './index.html',
  './style.css?v=27',
  './manifest.json',
  './icon.svg', './sunrise.svg', './studio.css?v=27',
  './i18n.js?v=27',
  './kana.js?v=27',
  './data-oxford.js?v=27',
  './data-oxford-5000.js?v=27',
  './data-jlpt-n5.js?v=27',
  './data-grammar-n5.js?v=27',
  './data-grammar-en.js?v=27',
  './data-songs.js?v=27',
  './data-reading.js?v=27',
  './data-kanji-n5.js?v=27',
  './data-jp-reading.js?v=27',
  './data-kanji-comp.js?v=27',
  './data-dialogues.js?v=27',
  './data-en-verbs.js?v=27',
  './data-genki1.js?v=27',
  './games.js?v=27',
  './grammar.js?v=27',
  './songs.js?v=27',
  './reading.js?v=27',
  './extra.js?v=27',
  './kanji-build.js?v=27',
  './trainers.js?v=27',
  './genki.js?v=27',
  './vocab-check.js?v=27',
  './shell.js?v=27',
  './story-data.js?v=27', './story.js?v=27',
  './moki.svg','./post.js?v=27','./advanced.js?v=27','./moki.js?v=27',
  './app.js?v=27',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('mankiz-v') && k !== CACHE).map(k => caches.delete(k))))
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
