/* Handy-Menü für alle Seiten: öffnet und schließt die Navigation unter dem Menü-Knopf. */
(function () {
  "use strict";
  var btn = document.getElementById("menuBtn");
  var menu = document.getElementById("mobileMenu");
  if (!btn || !menu) return;

  function toggle(open) {
    menu.classList.toggle("hidden", !open);
    btn.setAttribute("aria-expanded", String(open));
    btn.setAttribute("aria-label", open ? "Menü schließen" : "Menü öffnen");
  }
  btn.addEventListener("click", function () { toggle(menu.classList.contains("hidden")); });
  menu.addEventListener("click", function (e) { if (e.target.closest("a")) toggle(false); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !menu.classList.contains("hidden")) { toggle(false); btn.focus(); }
  });

  // Kurze Videoschleifen laufen nicht, wenn jemand Bewegung im System abgeschaltet hat.
  if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.querySelectorAll("video[autoplay]").forEach(function (v) { v.removeAttribute("autoplay"); v.pause(); });
  }
})();
