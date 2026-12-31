/* Teilen-Knopf im App-Kopf: teilt die App oder die gerade offene Seite. */
(function () {
  "use strict";
  var btn = document.querySelector(".tw-share");
  if (!btn) return;
  function toast(text) {
    var t = document.createElement("p");
    t.className = "tw-toast"; t.setAttribute("role", "status"); t.textContent = text;
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 4000);
  }
  btn.addEventListener("click", function () {
    var app = /\/app\.html$/.test(location.pathname), url = location.href.split(/[?#]/)[0];
    var data = { title: app ? "TOP WASH App" : document.title, url: url };
    if (navigator.share) { navigator.share(data).catch(function () { /* abgebrochen */ }); return; }
    if (!navigator.clipboard) { toast(url); return; }
    navigator.clipboard.writeText(url).then(function () { toast("Link kopiert"); }, function () { toast(url); });
  });
})();
