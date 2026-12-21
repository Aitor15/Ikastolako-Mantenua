// Sarean lehenik (beti azken bertsioa, nabigatzailearen cachea saihestuta); konexiorik gabe, gordetako azken bertsioa. + Jakinarazpenak (push).
const C = "mantenua-v6";
self.addEventListener("install", e => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  e.respondWith(fetch(u.href, { cache: "no-cache", credentials: "same-origin" }).then(r => { const c = r.clone(); caches.open(C).then(x => x.put(e.request, c)); return r; })
    .catch(() => caches.match(e.request).then(r => r || caches.match("./"))));
});
// Firebase Cloud Messaging: "data" mezuak; hemen erakusten dira.
self.addEventListener("push", e => {
  let p = {}; try { p = e.data ? e.data.json() : {}; } catch (x) { p = {}; }
  const d = p.data || p, n = p.notification || {};
  const title = d.title || n.title || "Mantenua";
  e.waitUntil(self.registration.showNotification(title, {
    body: d.body || n.body || "", icon: "icon-192.png", badge: "icon-192.png",
    tag: d.tag || undefined, renotify: !!d.tag, data: { link: d.link || "./" }
  }));
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  const link = new URL((e.notification.data && e.notification.data.link) || "./", self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(ws => {
    for (const w of ws) if (w.url.startsWith(self.registration.scope) && "focus" in w) return w.navigate(link).then(x => (x || w).focus()).catch(() => w.focus());
    return self.clients.openWindow(link);
  }));
});
