const CACHE = 'mankiz-v28';
const ASSETS = [
  './',
  './index.html',
  './style.css?v=28',
  './manifest.json',
  './icon.svg', './sunrise.svg', './studio.css?v=28',
  './i18n.js?v=28',
  './kana.js?v=28',
  './data-oxford.js?v=28',
  './data-oxford-5000.js?v=28',
  './data-jlpt-n5.js?v=28',
  './data-grammar-n5.js?v=28',
  './data-grammar-en.js?v=28',
  './data-songs.js?v=28',
  './data-reading.js?v=28',
  './data-kanji-n5.js?v=28',
  './data-jp-reading.js?v=28',
  './data-kanji-comp.js?v=28',
  './data-dialogues.js?v=28',
  './data-en-verbs.js?v=28',
  './data-genki1.js?v=28',
  './games.js?v=28',
  './grammar.js?v=28',
  './songs.js?v=28',
  './reading.js?v=28',
  './extra.js?v=28',
  './kanji-build.js?v=28',
  './trainers.js?v=28',
  './genki.js?v=28',
  './vocab-check.js?v=28',
  './shell.js?v=28',
  './story-data.js?v=28', './story.js?v=28',
  './moki.svg','./post.js?v=28','./advanced.js?v=28','./moki.js?v=28',
  './glass.js?v=28','./glass.css?v=28','./london.svg','./kyoto.svg',
  './app.js?v=28',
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
