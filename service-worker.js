const CACHE = "qalam-shell-v65";
const APP_SHELL = [
  "./",
  "./index.html",
  "./styles.css",
  "./reference.css",
  "./business.css",
  "./qalam-polish.css",
  "./qalam-mobile-fix.css",
  "./clinic-workflow.css",
  "./qalam-interactions.js",
  "./chat-history.js",
  "./app.js",
  "./business.js",
  "./clinic-workflow.js",
  "./icon.svg",
  "./mark.svg",
  "./manifest.webmanifest",
  "./privacy.html"
];

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(APP_SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => /^(qalam-shell-|qalam-reference-)/.test(key) && key !== CACHE).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || url.pathname.includes("/api/")) return;

  event.respondWith((async () => {
    try {
      const response = await fetch(request);
      if (response.ok && request.destination !== "document" && !url.search) {
        const cache = await caches.open(CACHE);
        await cache.put(request, response.clone());
      }
      return response;
    } catch {
      const cached = await caches.match(request);
      if (cached) return cached;
      if (request.mode === "navigate") return (await caches.match("./index.html")) || Response.error();
      return Response.error();
    }
  })());
});
