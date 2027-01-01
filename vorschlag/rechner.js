/* Beispielrechner auf vorschlag-frankfurt.html */
(function () {
  "use strict";
  function $(id) { return document.getElementById(id); }
  function euro(x) { return x.toLocaleString("de-DE", { style: "currency", currency: "EUR" }); }
  function run() {
    var n = Number($("n").value), p = Number($("p").value), a = Number($("a").value), sum = n * p, we = sum * a / 100;
    $("nO").textContent = n; $("pO").textContent = p + " €"; $("aO").textContent = a + " %";
    $("u").textContent = euro(sum); $("w").textContent = euro(we); $("b").textContent = euro(sum - we);
  }
  ["n", "p", "a"].forEach(function (id) { $(id).addEventListener("input", run); });
  run();
})();
