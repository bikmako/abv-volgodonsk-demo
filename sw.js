const base = new URL("./", self.location.href);
const family = "abv-volgodonsk:" + base.pathname + ":";
const cacheName = family + "abv-2026-12-08-r1";
const shell = new URL("index.html", base).href;
const urls = [
  "assets/app.js",
  "assets/school.js",
  "assets/runtime.js",
  "assets/base.css",
  "assets/interface.css",
  "assets/inter-cyrillic-wght-normal-DqGufNeO.woff2",
  "assets/inter-latin-wght-normal-Dx4kXJAl.woff2",
  "icon-192.png",
  "icon-512.png",
  "icon.svg",
  "index.html",
  "licenses.txt",
  "manifest.webmanifest",
].map((path) => new URL(path, base).href);
const assets = new Set(urls);

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(cacheName);
      await cache.addAll(
        urls.map((url) => new Request(url, { cache: "reload" })),
      );
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => key.startsWith(family) && key !== cacheName)
          .map((key) => caches.delete(key)),
      );
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  const localShell =
    url.origin === base.origin &&
    (url.pathname === base.pathname ||
      url.pathname === new URL(shell).pathname);
  if (request.mode === "navigate" && localShell) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(cacheName);
        try {
          const response = await fetch(request);
          return response.ok
            ? response
            : ((await cache.match(shell)) ?? response);
        } catch {
          return (await cache.match(shell)) ?? Response.error();
        }
      })(),
    );
  } else if (assets.has(request.url)) {
    event.respondWith(
      caches
        .open(cacheName)
        .then(async (cache) => (await cache.match(request)) ?? fetch(request)),
    );
  }
});
