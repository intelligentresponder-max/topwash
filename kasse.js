/* Kassen-Ansicht, NUR VORSCHAU: zeigt das Muster aus app.html#bezahlen. Prüft keine Zahlung.
   Namen und Preise stehen auch in app.js, bei Änderungen beide Stellen pflegen. */
(function () {
  "use strict";
  var PLACES = { "frankfurt": "Frankfurt", "bad-nauheim": "Bad Nauheim", "eschborn": "Eschborn", "neu-isenburg": "Neu-Isenburg" };
  var PROGRAMS = [["Soft-Schaum", "12,00 €"], ["Komplett", "15,00 €"], ["Lotus", "18,00 €"], ["DAS BESTE", "20,00 €"], ["Superschaum", "23,00 €"]];
  var used = false;
  function $(id) { return document.getElementById(id); }
  function draw() {
    var m = /^#([a-z-]+)\/(\d)$/.exec(location.hash), place = m && PLACES.hasOwnProperty(m[1]) && PLACES[m[1]], prog = m && PROGRAMS[Number(m[2])];
    var ok = place && prog;
    $("use").hidden = !ok || used;
    $("again").hidden = !ok || !used;
    $("till").className = "till " + (!ok ? "warn" : used ? "shut" : "open");
    $("till").innerHTML = !ok ? "<h2>Kein Code erkannt</h2><p>Bitte den QR-Code des Kunden scannen.</p>"
      : used ? "<h2>Schon eingelöst</h2><p>" + prog[0] + ", " + place + "</p><p>Später heißt das: keine Wäsche starten, Kunden zur Kasse bitten.</p>"
      : "<h2>" + prog[0] + "</h2><p><b>" + prog[1] + ", " + place + "</b></p><p>Später steht hier: „Bezahlt, Wäsche starten“.</p>";
  }
  $("use").addEventListener("click", function () { used = true; draw(); });
  $("again").addEventListener("click", function () { used = false; draw(); });
  window.addEventListener("hashchange", function () { used = false; draw(); });
  draw();
})();
