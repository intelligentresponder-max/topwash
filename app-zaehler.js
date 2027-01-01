/* Besucherzähler der App, ohne Cookies und ohne Kennung (Dienst: GoatCounter).
   Auswertung: https://topwash-app.goatcounter.com
   AUSSCHALTEN: CODE leeren (""), dann wird nichts gezählt und nichts gesendet. */
(function () {
  "use strict";
  var CODE = "topwash-app";

  // Herkunft aus dem QR-Code, z. B. app.html?von=qr-frankfurt. Gilt nur, bis die App geschlossen wird.
  var from = "";
  try {
    var m = /[?&]von=([a-z0-9-]{1,40})/.exec(location.search);
    if (m) sessionStorage.setItem("topwashVon", m[1]);
    from = sessionStorage.getItem("topwashVon") || "";
  } catch (e) { /* Speicher gesperrt */ }
  window.topwashVon = from;

  // Eigenes Gerät nicht mitzählen: app.html?zaehlen=aus (wieder mitzählen: ?zaehlen=an)
  var ownDevice = false;
  try {
    var z = /[?&]zaehlen=(an|aus)\b/.exec(location.search);
    if (z && z[1] === "aus") localStorage.setItem("topwashNichtZaehlen", "1");
    if (z && z[1] === "an") localStorage.removeItem("topwashNichtZaehlen");
    ownDevice = localStorage.getItem("topwashNichtZaehlen") === "1";
    if (z) alert(ownDevice ? "Dieses Gerät wird nicht mehr mitgezählt." : "Dieses Gerät wird wieder mitgezählt.");
  } catch (e) { /* Speicher gesperrt */ }

  function count(name) {
    if (!CODE || ownDevice) return null;
    var img = new Image();
    img.src = "https://" + CODE + ".goatcounter.com/count?e=true&p=" + encodeURIComponent(name) + "&r=" + encodeURIComponent(from || "direkt") + "&rnd=" + Math.random().toString(36).slice(2);
    return img;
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
