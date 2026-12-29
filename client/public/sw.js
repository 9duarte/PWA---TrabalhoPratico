/**
 * Service worker: mostra a página offline quando não há rede.
 * Não guarda respostas da API nem páginas: o stock, os preços e as sessões têm de ser os atuais.
 */
// Mudar o nome ao alterar algum destes ficheiros, para a cópia antiga ser substituída
const CACHE = 'museu-v1';
const OFFLINE_PAGE = '/offline.html';
const FILES = [OFFLINE_PAGE, '/icons/icon-192.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES)));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) => names.filter((name) => name !== CACHE))
      .then((old) => Promise.all(old.map((name) => caches.delete(name))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.mode === 'navigate') {
    // A rede primeiro; só sem ela é que aparece a página guardada
    event.respondWith(fetch(request).catch(() => caches.match(OFFLINE_PAGE)));
  } else if (FILES.includes(new URL(request.url).pathname)) {
    event.respondWith(caches.match(request).then((saved) => saved ?? fetch(request)));
  }
  // O resto segue normalmente para a rede
});
