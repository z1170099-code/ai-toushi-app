// アプリの画面（殻）だけを保存して、電波が弱くても開けるようにする。GitHub のデータは保存しない（cloud.js が端末内に控える）。
const NAME = "aia-shell-v1";
const SHELL = ["./", "index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(NAME).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: "no-cache" })))).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== NAME).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;   // api.github.com などは素通し
  // 画面は「まず最新を取り、だめなら保存分」。直したときにすぐ反映される
  // GitHub Pages は約10分ブラウザに保存させるので、no-cache で毎回「変わったか」を確かめる（変わっていなければ中身は送られない）
  e.respondWith(fetch(e.request, { cache: "no-cache" }).then(r => { const cp = r.clone(); caches.open(NAME).then(c => c.put(e.request, cp)); return r; }).catch(() => caches.match(e.request).then(r => r || caches.match("index.html"))));
});
