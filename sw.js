// Service worker : garde l'appli dans le tÃ©lÃ©phone pour qu'elle s'ouvre sans rÃ©seau.
// Changer VERSION Ã  chaque mise en ligne pour que les tÃ©lÃ©phones prennent la nouvelle version.
const VERSION = "v6";
const CACHE = "bucarest-" + VERSION;
const FONTS = "bucarest-polices";
const FILES = [
  "./", "./index.html", "./style.css", "./app.js", "./store.js", "./config.js",
  "./manifest.webmanifest", "./icons/icon-192.png", "./icons/icon-512.png", "./icons/apple-touch-icon.png",
  "./vendor/firebase-app.js", "./vendor/firebase-firestore.js",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith("bucarest-") && k !== CACHE && k !== FONTS).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  // Polices Google : gardÃ©es aprÃ¨s le premier chargement.
  if (url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com") {
    e.respondWith(caches.open(FONTS).then(async (c) => {
      const hit = await c.match(req);
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok || res.type === "opaque") c.put(req, res.clone());
      return res;
    }).catch(() => caches.match(req)));
    return;
  }

  if (url.origin !== location.origin) return; // Firebase et Google Maps : jamais touchÃ©s.

  // Pages : le rÃ©seau d'abord (pour avoir la derniÃ¨re version), le cache si pas de rÃ©seau.
  if (req.mode === "navigate") {
    e.respondWith(fetch(req).then((res) => { if (res.ok && res.type === "basic") { const copy = res.clone(); e.waitUntil(caches.open(CACHE).then((c) => c.put("./index.html", copy))); } return res; })
      .catch(() => caches.match("./index.html", { ignoreSearch: true })));
    return;
  }

  // Fichiers de l'appli : le cache d'abord (rapide, hors ligne), mis Ã  jour en arriÃ¨re-plan.
  e.respondWith(caches.open(CACHE).then(async (c) => {
    const hit = await c.match(req, { ignoreSearch: true });
    const net = fetch(req, { cache: "no-cache" }).then((res) => { if (res.ok) c.put(req, res.clone()); return res; }).catch(() => hit);
    return hit || net;
  }));
});
