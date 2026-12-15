// Guarda a app no telemóvel para abrir sem internet. O build troca VERSAO quando algum ficheiro muda.
const CACHE = 'metro-porto-47248f44a183';
const APP = ['./', 'dados.js', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
const MAPA = ['https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.css', 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.js'];

self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(CACHE);
  await c.addAll(APP.map(u => new Request(u, {cache: 'reload'})));
  await Promise.all(MAPA.map(u => c.add(new Request(u, {mode: 'cors', credentials: 'omit'})).catch(() => {})));
  await self.skipWaiting();
})()));

self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('metro-porto-') && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin !== location.origin && !MAPA.includes(r.url)) return; // imagens do mapa: só pela rede
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    return await c.match(r.mode === 'navigate' ? './' : r, {ignoreSearch: true}) || fetch(r);
  })());
});
