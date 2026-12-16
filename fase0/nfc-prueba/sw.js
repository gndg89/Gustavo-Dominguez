// Guarda la aplicación para que abra en modo avión. Los datos viven en IndexedDB.
const CACHE = "nfc-prueba-v9";
const ARCHIVOS = ["./", "index.html", "app.js", "app.css", "manifest.webmanifest", "fonts/nunito-latin.woff2"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Primero la caché: la prueba mide la portería sin señal.
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  // La demostración y su sincronización van siempre a la red.
  const ruta = new URL(e.request.url).pathname;
  if (ruta.startsWith("/api/") || ruta.startsWith("/demo/") || ruta.startsWith("/tv/") || ruta.startsWith("/d/")) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((r) => r || fetch(e.request)));
});
