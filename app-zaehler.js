/* Besucherzähler der App, ohne Cookies und ohne Kennung (Dienst: GoatCounter).
   EINSCHALTEN: Konto auf goatcounter.com anlegen und den gewählten Code hier eintragen, z. B. "topwash".
   Solange CODE leer ist, wird nichts gezählt und nichts gesendet. */
(function () {
  "use strict";
  var CODE = "";

  // Herkunft aus dem QR-Code, z. B. app.html?von=qr-frankfurt. Gilt nur, bis die App geschlossen wird.
  var from = "";
  try {
    var m = /[?&]von=([a-z0-9-]{1,40})/.exec(location.search);
    if (m) sessionStorage.setItem("topwashVon", m[1]);
    from = sessionStorage.getItem("topwashVon") || "";
  } catch (e) { /* Speicher gesperrt */ }
  window.topwashVon = from;

  function count(name) {
    if (!CODE) return;
    new Image().src = "https://" + CODE + ".goatcounter.com/count?e=true&p=" + encodeURIComponent(name) + "&r=" + encodeURIComponent(from || "direkt") + "&rnd=" + Math.random().toString(36).slice(2);
  }
  window.topwashZaehlen = count;

  try {
    if (!sessionStorage.getItem("topwashGezaehlt")) { sessionStorage.setItem("topwashGezaehlt", "1"); count("app-geoeffnet"); }
  } catch (e) { /* nicht zählen */ }

  document.addEventListener("click", function (e) {
    var a = e.target.closest("a, button");
    if (!a) return;
    var href = a.getAttribute("href") || "", card = a.closest(".place"), where = card ? "-" + card.querySelector("h2").textContent.toLowerCase().replace(/[^a-z]+/g, "-") : "";
    if (href.indexOf("google.com/maps/") > -1) count("route" + where);
    else if (href.indexOf("tel:") === 0) count("anruf" + where);
    else if (a.classList.contains("tw-share")) count("geteilt");
  });
  window.addEventListener("appinstalled", function () { count("installiert"); });
})();
