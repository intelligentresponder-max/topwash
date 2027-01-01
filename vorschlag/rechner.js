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

  // Werbeplan: ab wie vielen Wäschen ist der Einsatz durch Umsatz gedeckt?
  function plan() {
    var k = document.querySelectorAll(".k:checked").length, e = Number($("e").value), q = Number($("q").value), sum = k * e, need = Math.ceil(sum / q);
    $("eO").textContent = e + " €"; $("qO").textContent = q + " €";
    $("g").textContent = euro(sum); $("v").textContent = need + (need === 1 ? " Wäsche" : " Wäschen"); $("t").textContent = Math.ceil(need / 4);
  }
  document.querySelectorAll(".k, #e, #q").forEach(function (x) { x.addEventListener("input", plan); });
  plan();
})();
