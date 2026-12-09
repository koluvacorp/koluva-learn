/* Todo el shell queda guardado: la app abre sin internet. La API nunca se guarda. */
const CACHE = 'koluva-learn-__BUILD__';
const SHELL = [/*__SHELL__*/];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(['./', ...SHELL])).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('koluva-learn-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || !url.pathname.startsWith(new URL('./', location).pathname)) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => hit || fetch(e.request)));
});
