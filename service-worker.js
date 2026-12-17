/* Rekapinyu PWA shell cache.
   Only the app navigation shell is cached. API, JSON, authentication,
   database, image and other runtime requests are deliberately not intercepted. */
'use strict';
const CACHE_NAME = 'rekapinyu-pwa-shell-v1';
const APP_SHELL = [
  './mobile.html',
  './manifest.json',
  './icons/rekapinyu-192.png',
  './icons/rekapinyu-512.png',
  './icons/rekapinyu-512-maskable.png'
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(APP_SHELL);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith('rekapinyu-pwa-shell-') && key !== CACHE_NAME).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || request.mode !== 'navigate') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  const appPath = new URL('./mobile.html', self.location.href).pathname;
  if (url.pathname !== appPath) return;
  event.respondWith((async () => {
    try {
      const fresh = await fetch(request, {cache: 'no-store'});
      if (fresh && fresh.ok) {
        const cache = await caches.open(CACHE_NAME);
        await cache.put('./mobile.html', fresh.clone());
      }
      return fresh;
    } catch (error) {
      const cached = await caches.match('./mobile.html');
      if (cached) return cached;
      return new Response('Rekapinyu belum tersedia offline. Sambungkan internet lalu buka kembali aplikasi.', {
        status: 503,
        headers: {'Content-Type': 'text/plain; charset=utf-8'}
      });
    }
  })());
});
