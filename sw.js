/* Keeps the whole app on the device, so it opens without the internet. The build fills in the two lines below. */
const VERSION = '4507ae01e868';
const FILES = ["./", "assets/index-Bz5lsedv.js", "assets/index-Dr57fLEx.css", "assets/instrument-sans-latin-ext-wght-normal-B5bTHO_g.woff2", "assets/instrument-sans-latin-wght-normal-BbzFLZTg.woff2", "assets/sample-dbrs-wDq.js", "icons/192.png", "icons/512.png", "icons/apple.png", "icons/mask.png", "manifest.webmanifest"];
const NAME = `throughline-app ${self.registration.scope} ${VERSION}`;
const ours = (k) => k.startsWith(`throughline-app ${self.registration.scope} `);

// All files or none. Your plan is not in here; it stays in the browser's database.
self.addEventListener('install', (e) => e.waitUntil(caches.open(NAME).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' }))))));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => ours(k) && k !== NAME).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
// A new version waits until you choose it, so a page never mixes two versions.
self.addEventListener('message', (e) => { if (e.data === 'use-new-version') self.skipWaiting(); });
// A click on a reminder brings the planner forward on the right page.
self.addEventListener('notificationclick', (e) => { e.notification.close(); const to = String(e.notification.data?.href ?? '#/day'); e.waitUntil(self.clients.matchAll({ type: 'window' }).then(async (all) => { const w = all.find((c) => c.url.startsWith(self.registration.scope) && !c.url.includes('plan=sample')); if (w) { w.postMessage({ open: to }); await w.focus(); } else await self.clients.openWindow(self.registration.scope + to); })); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.href.startsWith(self.registration.scope)) return; // Google is never touched
  if (e.request.mode === 'navigate' && !['', 'index.html'].includes(u.href.split(/[?#]/)[0].slice(self.registration.scope.length))) return; // the privacy page is a page of its own
  e.respondWith((async () => {
    const c = await caches.open(NAME), hit = await c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true });
    return hit ?? fetch(e.request);
  })());
});
