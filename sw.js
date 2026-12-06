// Mercusuar service worker: simpan kerangka aplikasi supaya bisa dibuka cepat / saat offline.
// Permintaan ke Apps Script (data pribadi) TIDAK disimpan di sini dan selalu lewat jaringan.
const CACHE = "mercusuar-v10";
const SHELL = ["./", "./index.html", "./tokens.css", "./security.js", "./hubapi.js", "./hubmap.js", "./app.js", "./mock-data.json",
  "./manifest.webmanifest", "./icons/icon-192.png", "./icons/icon-512.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== self.location.origin) return; // backend & font lewat jaringan biasa
  // Network-first: selalu versi terbaru, cache hanya kalau offline
  e.respondWith(
    fetch(e.request, { cache: "no-cache" }).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); }
      return res;
    }).catch(() => caches.match(e.request).then((r) => r || caches.match("./index.html")))
  );
});
