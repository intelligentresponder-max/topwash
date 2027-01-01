/* App-Rahmen für die Inhaltsseiten (Blog, Shop, FAQ …).
   Wer aus der App kommt oder sie installiert hat, sieht statt Website-Kopf und -Fuß den App-Kopf und die Tab-Leiste.
   Normale Website-Besucher merken nichts davon. Muss im <head> stehen, damit nichts flackert. */
(function () {
  "use strict";
  var KEY = "topwashInApp", installed = matchMedia("(display-mode: standalone)").matches || navigator.standalone, inApp = installed;
  try {
    if (/[?&]web\b/.test(location.search)) sessionStorage.removeItem(KEY);
    inApp = inApp || sessionStorage.getItem(KEY) === "1";
  } catch (e) { /* Speicher gesperrt: normale Website zeigen */ }
  if (!inApp) return;

  var base = new URL(".", document.currentScript.src).href;
  var css = document.createElement("link");
  css.rel = "stylesheet"; css.href = base + "app-shell.css";
  document.head.appendChild(css);
  document.documentElement.classList.add("in-app");

  var ICONS = {
    start: "M4 11l8-7 8 7v9h-5v-6H9v6H4z",
    standorte: "M12 21s7-5.6 7-11a7 7 0 10-14 0c0 5.4 7 11 7 11zM12 7.5a2.5 2.5 0 100 5 2.5 2.5 0 000-5z",
    shop: "M4 5h2l2 10h10l2-7H7M9.5 19.5v.1M16.5 19.5v.1",
    auto: "M3 16v-3.5l2.2-.9L7.5 7h8l3 4.6 2.5.9V16h-2M9 16h6M3 16h2M7 14.5a2 2 0 100 4 2 2 0 000-4zM17 14.5a2 2 0 100 4 2 2 0 000-4z",
    mehr: "M5 5h5v5H5zM14 5h5v5h-5zM5 14h5v5H5zM14 14h5v5h-5z"
  };
  var LABELS = { start: "Start", standorte: "Standorte", shop: "Shop", auto: "Mein Auto", mehr: "Mehr" };
  var file = location.href.slice(base.length).split(/[?#]/)[0] || "index.html";
  var NAMES = { "index.html": "So läuft's", "faq.html": "FAQ", "glossar.html": "Glossar", "jobs.html": "Jobs", "umwelt.html": "Umwelt", "ueber-uns.html": "Über uns",
    "online-shop.html": "Shop", "gutschein-shop.html": "Gutschein", "preise.html": "Preise", "angebote.html": "Angebote", "standorte.html": "Standorte",
    "impressum.html": "Impressum", "datenschutz.html": "Datenschutz", "agb.html": "AGB" };
  var place = file.indexOf("standorte") === 0;
  var tab = place ? "standorte" : /^(online-shop|gutschein-shop|preise|angebote)/.test(file) ? "shop" : "mehr";
  var title = NAMES[file] || (place ? "Standort" : "Blog");
  function icon(d) { return '<svg class="tw-i" viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>'; }

  document.addEventListener("DOMContentLoaded", function () {
    var top = document.createElement("div"), tabs = document.createElement("nav");
    top.className = "tw-top";
    top.innerHTML = '<div class="tw-bar"><button type="button" class="tw-back" aria-label="Zurück">' + icon("M15 5l-7 7 7 7") + '</button><a href="' + base + 'app.html"><img src="' + base + 'images/logo-top-wash.png" width="635" height="400" alt="Zur App-Startseite"></a><p class="tw-title">' + title + '</p><button type="button" class="tw-share" aria-label="Seite teilen">' + icon("M12 15V4M8 7.5l4-4 4 4M7 11H5v9h14v-9h-2") + '</button></div><div class="tw-lamellen" aria-hidden="true">' + new Array(27).join("<i></i>") + "</div>";
    tabs.className = "tw-tabs"; tabs.setAttribute("aria-label", "App-Bereiche");
    tabs.innerHTML = Object.keys(LABELS).map(function (k) { return '<a href="' + base + "app.html#" + k + '"' + (k === tab ? ' aria-current="true"' : "") + ">" + icon(ICONS[k]) + LABELS[k] + "</a>"; }).join("");
    document.body.insertBefore(top, document.body.firstChild);
    document.body.appendChild(tabs);
    ["app-zaehler.js", "app-share.js"].forEach(function (f) {
      var s = document.createElement("script");
      s.src = base + f; s.async = false; document.body.appendChild(s);
    });
    top.querySelector(".tw-back").addEventListener("click", function () {
      if (document.referrer.indexOf(base) === 0 && history.length > 1) history.back();
      else location.href = base + "app.html#" + (title === "Blog" ? "blog" : tab);
    });
  });
})();
