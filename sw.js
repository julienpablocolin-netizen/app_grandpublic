// SimLoire : met le jeu en cache pour qu'il fonctionne sans Internet (stand, salon, classe).
// Changer VERSION à chaque mise en ligne pour que les appareils récupèrent la nouvelle version.
const VERSION = 'simloire-v1';
const FICHIERS = [
  './',
  'index.html',
  'sources.html',
  'css/simloire.css',
  'js/modele.js',
  'js/donnees.js',
  'js/jeu.js',
  'fonts/polices.css',
  'fonts/baloo2-latin.woff2',
  'fonts/baloo2-latin-ext.woff2',
  'fonts/nunito-latin.woff2',
  'fonts/nunito-latin-ext.woff2',
  'icons/icone.svg',
  'icons/icone-180.png',
  'icons/icone-192.png',
  'icons/icone-512.png',
  'manifest.webmanifest'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FICHIERS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((cles) => Promise.all(cles.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Le cache d'abord (le jeu démarre même hors ligne), puis mise à jour en arrière-plan.
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    caches.open(VERSION).then((cache) =>
      cache.match(e.request, { ignoreSearch: true }).then((enCache) => {
        const reseau = fetch(e.request)
          .then((rep) => { if (rep.ok) cache.put(e.request, rep.clone()); return rep; })
          .catch(() => enCache);
        return enCache || reseau;
      })
    )
  );
});
