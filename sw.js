/* Menuloom service worker: кэш оболочки кабинета, чтобы приложение открывалось без сети.
   Данные (Supabase, GitHub API) и чужие домены всегда идут в сеть. */
const V = 'menuloom-v6';
const SHELL = ['app.html', 'm.html', 'manifest.webmanifest', 'js/config.js', 'js/qr.js', 'js/layouts.js', 'js/menu-gen.js', 'js/themes-lib.js', 'js/demos.js', 'js/core.js', 'js/photo-menu.js', 'js/site-blocks.js', 'js/i18n.js', 'js/i18n-ru.js', 'assets/favicon.svg', 'assets/icons-app/icon-192.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  /* сеть первой: свежая версия, без сети — из кэша */
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(V).then(x => x.put(e.request, c)); } return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true })));
});
