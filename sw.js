// SimLoire : met le jeu en cache pour qu'il fonctionne sans Internet (stand, salon, classe).
// `npm run build` remplace VERSION par une empreinte du contenu : les appareils récupèrent
// ainsi chaque nouvelle version, en entier et sans mélange avec l'ancienne.
const VERSION = 'simloire-v2';
const FICHIERS = [
  './',
  'css/simloire.css',
  'js/modele.js',
  'js/donnees.js',
  'js/jeu.js',
  'js/app.js',
  'fonts/polices.css',
  'fonts/baloo2-latin.woff2',
  'fonts/baloo2-latin-ext.woff2',
  'fonts/nunito-latin.woff2',
  'fonts/nunito-latin-ext.woff2',
  'icons/icone.svg',
  'icons/icone-180.png',
  'icons/icone-192.png',
  'icons/icone-512.png',
  'icons/icone-masque-512.png',
  'manifest.webmanifest'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(VERSION)
      .then((c) => c.addAll(FICHIERS.map((f) => new Request(f, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((cles) => Promise.all(cles.filter((k) => k.startsWith('simloire-') && k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Le cache d'abord, pour que le jeu démarre même hors ligne ; le réseau pour le reste.
async function repondre(requete) {
  const cache = await caches.open(VERSION);
  const url = new URL(requete.url);
  url.search = '';
  url.pathname = url.pathname.replace(/\/index(\.html)?$/, '/');
  const enCache = await cache.match(url.href);
  if (enCache) return enCache;
  try {
    return await fetch(requete);
  } catch (err) {
    if (requete.mode === 'navigate') return cache.match('./');
    throw err;
  }
}

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(repondre(e.request));
});
