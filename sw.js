/* Offline-Speicher der TOP WASH App.
   Erst Netz, dann Speicher: Preise und Zeiten sind online immer aktuell.
   Bei neuen oder umbenannten App-Dateien CACHE hochzählen. */
var CACHE = "topwash-app-1";
var FILES = ["app.html", "app.css", "app.js", "manifest.webmanifest", "images/logo-top-wash.png", "images/favicon.png",
  "images/tunnel-anzeige-lotus-pflege.jpg", "fonts/oswald-latin-600-normal.woff2"].map(function (f) { return new URL(f, self.registration.scope).href; });

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return c.addAll(FILES.map(function (f) { return new Request(f, { cache: "reload" }); }));
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  // Nur eigene Speicher löschen: Auf github.io teilen sich alle Projekte dieselbe Adresse.
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf("topwash-app-") === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

function fromNet(url) {
  return new Promise(function (ok, fail) {
    var timer = setTimeout(fail, 4000);
    fetch(url, { cache: "no-cache" }).then(function (r) {
      clearTimeout(timer);
      if (!r.ok) return fail();
      var copy = r.clone();
      caches.open(CACHE).then(function (c) { return c.put(url, copy); }).catch(function () {});
      ok(r);
    }, fail);
  });
}
self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET") return;
  var url = e.request.url.split(/[?#]/)[0];
  if (FILES.indexOf(url) > -1) {
    e.respondWith(fromNet(url).catch(function () {
      return caches.match(url).then(function (r) { return r || fetch(e.request); });
    }));
  } else if (e.request.mode === "navigate") {
    // Andere Seiten der Website gibt es nur online: ohne Netz zurück zur App.
    e.respondWith(fetch(e.request).catch(function () { return Response.redirect(FILES[0], 302); }));
  }
});
