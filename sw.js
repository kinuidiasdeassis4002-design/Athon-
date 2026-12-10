/* Athon service worker — offline-first */
const CACHE = 'athon-v1.8.2'; // troque a versão a cada atualização publicada
const ASSETS = ['./', './index.html', './manifest.webmanifest', './icons/icon-any.svg', './icons/logo.svg',
  './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png', './icons/apple-touch-icon.png',
  './vendor/leaflet/leaflet.js', './vendor/leaflet/leaflet.css', './vendor/nosleep.mp4'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)));
  // não ativa sozinho: o app mostra o botão "Atualizar" e o usuário decide
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Cache primeiro; atualiza em segundo plano (stale-while-revalidate)
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  if (new URL(req.url).pathname.includes('/teste/')) return; // protótipo de interface: fica fora do cache do app
  e.respondWith(caches.open(CACHE).then(async cache => {
    const hit = await cache.match(req, { ignoreSearch: true }) || (req.mode === 'navigate' ? await cache.match('./index.html') : null);
    const net = fetch(req).then(res => { if (res.ok) cache.put(req, res.clone()); return res; }).catch(() => null);
    if (hit) { e.waitUntil(net); return hit; }
    return (await net) || new Response('Offline', { status: 503 });
  }));
});
// Tocar na notificação traz o app para frente; o botão "+ ml" registra o copo de água
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const drink = e.action === 'drink', act = e.notification.data && e.notification.data.act;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    for (const c of list) { c.postMessage(drink ? { type: 'water-add' } : act ? { type: 'note', act } : 'focus-rest'); if ('focus' in c) return c.focus(); }
    return self.clients.openWindow(drink ? './#beber' : act === 'corrida' ? './#corrida' : './#hoje');
  }));
});

// Avisos enviados pelo servidor (Web Push): chegam mesmo com o app fechado
self.addEventListener('push', e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch { d = { body: e.data ? e.data.text() : '' }; }
  const title = d.title || 'Athon';
  e.waitUntil((async () => {
    const list = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    list.forEach(c => c.postMessage({ type: 'pushed', key: d.key, title, body: d.body, act: d.act }));
    await self.registration.showNotification(title, { body: d.body || '', icon: './icons/icon-192.png', badge: './icons/icon-192.png', tag: d.tag || 'athon', renotify: true, data: { act: d.act, key: d.key } });
  })());
});

// O botão "Atualizar" do app pede para a nova versão assumir
self.addEventListener('message', e => { if (e.data === 'SKIP_WAITING') self.skipWaiting(); });
