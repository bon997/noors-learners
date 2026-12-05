/* Offline support for Noor's Learners when hosted on its own domain.
   App files are cached on install; voice and letter audio are cached the first time they play. */
const CACHE = 'noors-learners-v32';
const SHELL = ['./', 'index.html', 'land.html', 'css/app.css', 'js/i18n.js', 'js/data.js', 'js/data-ar.js', 'js/data-sv.js', 'js/extra.js',
  'js/scenes.js', 'js/qaida.js', 'js/words.js', 'js/quran.js', 'js/reader.js', 'video/thumbs/ep01.jpg', 'js/stories.js', 'js/sahaba.js', 'js/adab.js', 'js/app.js', 'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  /* audio/video stream straight from the network (range requests, background playback) */
  if (e.request.headers.has('range') || /\.(mp4|mp3)(\?|$)/.test(e.request.url)) return;
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(res => {
    if (res.ok && (new URL(e.request.url).origin === location.origin || /fonts\.(googleapis|gstatic)\.com/.test(e.request.url))) {
      const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy));
    }
    return res;
  }).catch(() => caches.match('index.html'))));
});
