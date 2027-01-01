/* Offline-Speicher der TOP WASH App.
   Erst Netz, dann Speicher: Preise und Zeiten sind online immer aktuell.
   Bei neuen oder umbenannten App-Dateien CACHE hochzählen. */
var CACHE = "topwash-app-7";
var FILES = ["app.html", "app.css", "app.js", "app-shell.css", "app-shell.js", "app-share.js", "app-zaehler.js", "bestellung.js", "tailwind.css", "theme.css", "components.css", "nav.js", "chat.js", "manifest.webmanifest", "qrcode.js", "kasse.html", "kasse.js", "images/logo-top-wash.png", "images/favicon.png",
  "images/tunnel-anzeige-lotus-pflege.jpg", "images/handvorwaesche-team.jpg", "fonts/oswald-latin-600-normal.woff2"].map(abs);
// Blog, Shop und übrige Seiten: werden beim ersten Start im Hintergrund geladen, damit sie ohne Netz lesbar sind.
var PAGES = ["agb.html",
  "angebote.html",
  "blog/12-game-changer-waschanlage.html",
  "blog/12-regeln-waschanlage-frankfurt.html",
  "blog/auto-hold-erklaert.html",
  "blog/baumharz-vogelkot-entfernen.html",
  "blog/beste-autowaesche-im-vergleich.html",
  "blog/die-top-wash-formel.html",
  "blog/glanz-werterhalt-autopflege.html",
  "blog/hr-testsieger-2016.html",
  "blog/lotus-glanz-poliertrocknung.html",
  "blog/online-shop-eroeffnung.html",
  "blog/sb-waschplaetze-bad-nauheim.html",
  "blog/schmirgel-effekt-vermeiden.html",
  "blog/wasseraufbereitung-nachhaltigkeit-top-wash.html",
  "blog/whatsapp-bestellung-erklaert.html",
  "datenschutz.html",
  "faq.html",
  "glossar.html",
  "gutschein-shop.html",
  "impressum.html",
  "index.html",
  "jobs.html",
  "online-shop.html",
  "preise.html",
  "standorte.html",
  "standorte/bad-nauheim.html",
  "standorte/eschborn.html",
  "standorte/frankfurt.html",
  "standorte/neu-isenburg.html",
  "ueber-uns.html",
  "umwelt.html"].map(abs);
function abs(f) { return new URL(f, self.registration.scope).href; }

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return c.addAll(FILES.map(function (f) { return new Request(f, { cache: "reload" }); })).then(function () {
      return Promise.all(PAGES.map(function (f) { return c.add(new Request(f, { cache: "reload" })).catch(function () {}); }));
    });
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
  } else if (url.indexOf(self.registration.scope) === 0 && !/\.mp4$/.test(url) && !e.request.headers.get("range")) {
    // Seiten und Bilder: aus dem Netz, dabei merken; ohne Netz aus dem Speicher, sonst zurück zur App.
    e.respondWith(fetch(e.request).then(function (r) {
      if (r.status === 200 && !r.redirected) {
        var copy = r.clone();
        e.waitUntil(caches.open(CACHE).then(function (c) { return c.put(url, copy); }).catch(function () {}));
      }
      return r;
    }).catch(function () {
      return caches.match(url).then(function (r) {
        return r || (e.request.mode === "navigate" ? Response.redirect(FILES[0], 302) : Response.error());
      });
    }));
  }
});
