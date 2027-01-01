/* Zentraler Schalter für Gutschein-Bestellungen per WhatsApp.
   FREISCHALTEN: geschäftliche Nummer von TOP WASH hier eintragen, nur Ziffern mit Ländervorwahl, z. B. "4969...".
   Solange NUMMER leer ist, läuft alles als Vorschau: nichts lässt sich bestellen, die Texte sagen das auch.
   Muss im <head> stehen. Ein-/Ausblenden über data-bestellung="an" bzw. "aus" (Regel in components.css und app.css). */
(function () {
  "use strict";
  var NUMMER = "";
  window.topwashWhatsApp = NUMMER;
  if (!NUMMER) return;
  document.documentElement.classList.add("bestellung-an");
  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll("a[data-wa-text]").forEach(function (a) {
      a.href = "https://wa.me/" + NUMMER + "?text=" + a.getAttribute("data-wa-text");
    });
  });
})();
