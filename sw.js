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
  "./backup.js?backup=1",
  "./icons/icon-192.png",
  "./study-art.js?study=1",
  "./study-data.js?study=1",
  "./study.js?study=1",
  "./icons/icon-512.png"
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL.map((u) => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting()));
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

  const page = req.mode === "navigate";
  /* 저장해 둔 앱. 화면을 여는 요청은 첫 화면으로 대신함 */
  const saved = () => caches.match(req).then((hit) => hit || (page
    ? caches.match("./index.html").then((h) => h || caches.match("./")) : undefined));

  e.respondWith(
    fetch(req, { cache: "no-cache" })
      .then((res) => {
        if (res.ok && !res.redirected) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
          return res;
        }
        /* 암호 화면(401): 저장하지 않고 그대로 보여 주며, 이 기기에 저장해 둔 앱 파일은 비움. 학습 기록은 건드리지 않음 */
        if (res.status === 401) {
          if (page) return caches.delete(CACHE).then(() => res, () => res);
          return res;
        }
        /* 서버가 막히거나 주소가 닫혀도(404 · 429 · 5xx) 저장해 둔 앱으로 계속 열림 */
        if (res.status >= 400) return saved().then((hit) => hit || res);
        return res;
      })
      .catch(() => saved().then((hit) => hit || Response.error()))
  );
});
