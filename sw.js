const CACHE = "bpsc-web-v13";
const FILES = ["./", "./index.html", "./quiz/questions.json", "./manifest.webmanifest", "./icon.png", "./translator.js", "./css/style.css", "./js/nav.js", "./mock.html", "./practice.html", "./privacy.html"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith("bpsc-web-") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== self.location.origin) return;
  e.respondWith(fetch(e.request).catch(() => caches.match(e.request)));
});
