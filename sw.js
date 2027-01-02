/* FluentLab 서비스 워커 — 셸은 캐시, 문서는 네트워크 우선(업데이트가 바로 반영되도록) */
const CACHE = "fluent-v51";
const SHELL = [
  "./",
  "./index.html",
  "./styles.css?v=51",
  "./app.js?v=51",
  "./data.js?v=51",
  "./weakness-data.js?v=51",
  "./weakness.js?v=51",
  "./manifest.json",
  "./icons/icon-192.png",
  "./study-art.js?study=1",
  "./study-data.js?study=1",
  "./study.js?study=1",
  "./icons/icon-512.png"
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return; // 유튜브 등 외부 요청은 그대로

  e.respondWith(
    fetch(req, { cache: "no-cache" })
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
        return res;
      })
      .catch(() => caches.match(req).then((hit) => hit || caches.match("./index.html")))
  );
});
