const base = new URL("./", self.location.href);
const family = "abv-volgodonsk:" + base.pathname + ":";
const cacheName = family + "abv-3-1";
const shell = new URL("index.html", base).href;
const urls = [
  "assets/app.js?v=abv3-1",
  "assets/school.js?v=abv3-1",
  "assets/admin.js",
  "assets/demo.js",
  "assets/dialogs.js",
  "assets/excel.js",
  "assets/personal.js",
  "assets/ui.js",
  "assets/workbook.js",
  "assets/xlsx.full.min.js",
  "assets/runtime.js",
  "assets/base.css",
  "assets/interface.css?v=abv3-1",
  "assets/fonts/golos-text-cyrillic-400-normal.woff2",
  "assets/fonts/golos-text-cyrillic-500-normal.woff2",
  "assets/fonts/golos-text-cyrillic-600-normal.woff2",
  "assets/fonts/golos-text-cyrillic-700-normal.woff2",
  "assets/fonts/golos-text-latin-400-normal.woff2",
  "assets/fonts/golos-text-latin-500-normal.woff2",
  "assets/fonts/golos-text-latin-600-normal.woff2",
  "assets/fonts/golos-text-latin-700-normal.woff2",
  "assets/fonts/ibm-plex-mono-cyrillic-500-normal.woff2",
  "assets/fonts/ibm-plex-mono-latin-500-normal.woff2",
  "assets/fonts/manrope-cyrillic-700-normal.woff2",
  "assets/fonts/manrope-latin-700-normal.woff2",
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
