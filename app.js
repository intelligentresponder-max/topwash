/* TOP WASH App. Ohne Framework, ohne Server: Einträge liegen nur in localStorage auf dem Gerät.
   Zeiten, Preise und Adressen stehen auch auf standorte/*.html und preise.html – bei Änderungen beide Stellen pflegen. */
(function () {
  "use strict";

  // Zeiten in Minuten ab Mitternacht: [Mo–Fr], [Sa]. Sonntag geschlossen.
  var PLACES = [
    { id: "frankfurt", name: "Frankfurt", street: "Karl-von-Drais-Str. 15", town: "60435 Frankfurt – Eckenheim", tel: "+496954805773", telText: "069 54805773", wk: [480, 1140], sa: [480, 1080], lat: 50.1478, lon: 8.682, q: "Karl-von-Drais-Straße 15 60435 Frankfurt" },
    { id: "bad-nauheim", name: "Bad Nauheim", street: "Hubert-Vergölst-Str. 4", town: "61231 Bad Nauheim", tel: "+496032349630", telText: "06032 349630", wk: [510, 1110], sa: [480, 1080], lat: 50.3623, lon: 8.7547, q: "Hubert-Vergölst-Straße 4 61231 Bad Nauheim" },
    { id: "eschborn", name: "Eschborn", street: "Praunheimer Str. 5", town: "65760 Eschborn", tel: "+4961967694769", telText: "06196 7694769", wk: [480, 1140], sa: [480, 1080], lat: 50.14215, lon: 8.57752, q: "Praunheimer Straße 5 65760 Eschborn" },
    { id: "neu-isenburg", name: "Neu-Isenburg", street: "Karlstr. 15", town: "63263 Neu-Isenburg", tel: "+49610234419", telText: "06102 34419", wk: [510, 1110], sa: [480, 1080], lat: 50.0571, lon: 8.697, q: "Karlstraße 15 63263 Neu-Isenburg" }
  ];
  var PROGRAMS = [
    { name: "Soft-Schaum", price: 12, step: "#75d1ff", adds: ["Handvorwäsche mit Felgenreinigung", "3 Textilwäsche-Stufen", "Doppelte Trocknung"] },
    { name: "Komplett", price: 15, step: "#2fb9ff", adds: ["Wachs-Versiegelung", "Unterboden-Wäsche", "Unterboden-Rostschutz"] },
    { name: "Lotus", price: 18, step: "#0080d0", adds: ["Lotus-Glanz"] },
    { name: "DAS BESTE", price: 20, step: "#0166a8", adds: ["Poliertrocknung"] },
    { name: "Superschaum", price: 23, step: "#004289", adds: ["Intensivere Schaumwäsche"] }
  ];
  var CHECKS = [
    ["Scheibenwischer aus", "Auch den Regensensor abschalten"],
    ["Assistenzsysteme aus", "Zum Beispiel Notbrems- und Spurhalteassistent"],
    ["Antenne einfahren oder abnehmen"],
    ["Tankklappe zu"],
    ["Dachträger und Skihalter ab"],
    ["Fenster zu"],
    ["Schiebedach zu"],
    ["Außenspiegel einklappen", "Bei Bedarf"]
  ];
  var DAYS = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"];
  var TITLES = { start: "Start", standorte: "Standorte", programme: "Programme", auto: "Mein Auto", check: "Einfahrt" };
  var KEY = "topwashApp";

  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  function icon(n) { return '<svg class="i" aria-hidden="true"><use href="#i-' + n + '"/></svg>'; }
  function two(n) { return (n < 10 ? "0" : "") + n; }
  function clock(m) { return two(Math.floor(m / 60)) + ":" + two(m % 60); }
  function euro(n) { return n.toFixed(2).replace(".", ",") + " €"; }

  /* ---- Speicher ---- */
  var state = { place: "frankfurt", weeks: 4, log: [], checks: [], h: "", w: "" };
  var saveOk = true;
  try {
    var old = JSON.parse(localStorage.getItem(KEY));
    if (old && typeof old === "object") Object.keys(state).forEach(function (k) { if (k in old) state[k] = old[k]; });
  } catch (e) { /* leer oder gesperrt: mit Standardwerten starten */ }
  if (!Array.isArray(state.log)) state.log = [];
  if (!Array.isArray(state.checks)) state.checks = [];
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); saveOk = true; } catch (e) { saveOk = false; }
  }
  function placeById(id) { return PLACES.filter(function (p) { return p.id === id; })[0] || PLACES[0]; }

  /* ---- Datum: Tage als UTC-Mitternacht, damit die Zeitumstellung nichts verschiebt ---- */
  function berlin() {
    var o = {};
    new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
      .formatToParts(new Date()).forEach(function (p) { o[p.type] = Number(p.value); });
    return { day: Date.UTC(o.year, o.month - 1, o.day), min: o.hour * 60 + o.minute };
  }
  var DAY = 864e5;
  function iso(t) { return new Date(t).toISOString().slice(0, 10); }
  function fromIso(s) { return Date.parse(s + "T00:00:00Z"); }
  function nice(t) { var d = new Date(t); return two(d.getUTCDate()) + "." + two(d.getUTCMonth() + 1) + "." + d.getUTCFullYear(); }

  // Gesetzliche Feiertage in Hessen
  function holiday(t) {
    var d = new Date(t), y = d.getUTCFullYear();
    var fixed = { "01-01": "Neujahr", "05-01": "Tag der Arbeit", "10-03": "Tag der Deutschen Einheit", "12-25": "1. Weihnachtstag", "12-26": "2. Weihnachtstag" }[iso(t).slice(5)];
    if (fixed) return fixed;
    var a = y % 19, b = Math.floor(y / 100), c = y % 100, e = Math.floor(b / 4), f = b % 4, g = Math.floor((b + 8) / 25),
      h = Math.floor((b - g + 1) / 3), i = (19 * a + b - e - h + 15) % 30, k = Math.floor(c / 4), l = c % 4,
      m = (32 + 2 * f + 2 * k - i - l) % 7, n = Math.floor((a + 11 * i + 22 * m) / 451), s = i + m - 7 * n + 114;
    var easter = Date.UTC(y, Math.floor(s / 31) - 1, s % 31 + 1);
    return { "-2": "Karfreitag", "1": "Ostermontag", "39": "Christi Himmelfahrt", "50": "Pfingstmontag", "60": "Fronleichnam" }[Math.round((t - easter) / DAY)] || "";
  }
  function hoursOn(p, t) { var wd = new Date(t).getUTCDay(); return wd === 0 ? null : wd === 6 ? p.sa : p.wk; }
  function nextOpen(p, today) {
    for (var i = 1; i < 10; i++) {
      var t = today + i * DAY, h = hoursOn(p, t);
      if (h && !holiday(t)) return (i === 1 ? "morgen" : DAYS[new Date(t).getUTCDay()]) + " um " + clock(h[0]);
    }
    return "";
  }
  function status(p) {
    var now = berlin(), h = hoursOn(p, now.day), hol = holiday(now.day);
    if (hol && h) return { cls: "warn", text: "Heute ist Feiertag: " + hol, extra: "Ob geöffnet ist, bitte vorher telefonisch fragen. Reguläre Zeiten wieder " + nextOpen(p, now.day) + " Uhr." };
    if (h && now.min < h[0]) return { cls: "shut", text: "Öffnet heute um " + clock(h[0]), h: h, min: now.min };
    if (h && now.min < h[1]) {
      var left = h[1] - now.min;
      return left <= 30 ? { cls: "warn", text: "Schließt in " + left + " Min.", h: h, min: now.min } : { cls: "open", text: "Geöffnet bis " + clock(h[1]), h: h, min: now.min };
    }
    return { cls: "shut", text: "Geschlossen", extra: "Öffnet " + nextOpen(p, now.day) + " Uhr." };
  }

  /* ---- Standorte ---- */
  var here = null;
  function distance(p) {
    var r = Math.PI / 180, x = Math.sin((p.lat - here.lat) * r / 2), y = Math.sin((p.lon - here.lon) * r / 2);
    return 12742 * Math.asin(Math.sqrt(x * x + Math.cos(p.lat * r) * Math.cos(here.lat * r) * y * y));
  }
  function placeCard(p, main) {
    var s = status(p), out = '<article class="place' + (main ? " main" : "") + '"><div class="place-top"><div><h2>' + p.name + "</h2><address>" + p.street + "<br>" + p.town + "</address></div>";
    if (!main && here) out += '<span class="dist">' + distance(p).toFixed(1).replace(".", ",") + " km</span>";
    out += '</div><span class="badge ' + s.cls + '">' + s.text + "</span>";
    if (s.extra) out += "<p>" + s.extra + "</p>";
    if (main && s.h) {
      var pos = function (m) { return Math.max(0, Math.min(100, (m - 360) / 900 * 100)); }; // Skala 6 bis 21 Uhr
      out += '<div class="strip" role="img" aria-label="Heute geöffnet von ' + clock(s.h[0]) + " bis " + clock(s.h[1]) + ', jetzt ist es ' + clock(s.min) + '"><b style="left:' + pos(s.h[0]) + "%;width:" + (pos(s.h[1]) - pos(s.h[0])) + '%"></b><i style="left:' + pos(s.min) + '%"></i></div><div class="scale" aria-hidden="true"><span>6 Uhr</span><span>11</span><span>16</span><span>21 Uhr</span></div>';
    }
    out += '<p class="hours">Mo–Fr ' + clock(p.wk[0]) + "–" + clock(p.wk[1]) + ", Sa " + clock(p.sa[0]) + "–" + clock(p.sa[1]) + ", So&nbsp;geschlossen</p>";
    out += '<div class="actions"><a class="btn" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&amp;destination=' + encodeURIComponent("TOP WASH, " + p.q) + '">' + icon("route") + 'Route</a><a class="btn ghost" href="tel:' + p.tel + '" aria-label="' + p.name + " anrufen, " + p.telText + '">' + icon("phone") + "Anrufen</a></div>";
    out += main ? '<a class="plain" href="#standorte">Anderen Standort wählen</a>'
      : p.id === state.place ? "<p><b>Ihr Standort auf der Startseite</b></p>"
      : '<button type="button" class="plain" data-fav="' + p.id + '">Als meinen Standort merken</button>';
    return out + "</article>";
  }
  function drawPlaces() {
    $("myPlace").innerHTML = placeCard(placeById(state.place), true);
    var list = PLACES.slice();
    if (here) list.sort(function (a, b) { return distance(a) - distance(b); });
    $("places").innerHTML = list.map(function (p) { return placeCard(p, false); }).join("");
  }
  $("places").addEventListener("click", function (e) {
    var b = e.target.closest("[data-fav]");
    if (!b) return;
    state.place = b.dataset.fav; save(); drawPlaces(); $("logPlace").value = state.place;
    location.hash = "start";
  });
  $("geoBtn").addEventListener("click", function () {
    var msg = $("geoMsg");
    if (!navigator.geolocation) { msg.textContent = "Dieses Gerät gibt der App keinen Standort."; return; }
    msg.textContent = "Standort wird gesucht …";
    navigator.geolocation.getCurrentPosition(function (g) {
      here = { lat: g.coords.latitude, lon: g.coords.longitude };
      msg.textContent = "Luftlinie von Ihrem Standort. Er wird nicht gespeichert.";
      drawPlaces();
    }, function (err) {
      msg.textContent = err.code === 1 ? "Der Zugriff auf den Standort ist gesperrt. Sie können ihn in den Browser-Einstellungen für diese Seite erlauben." : "Der Standort ließ sich nicht ermitteln. Bitte noch einmal versuchen.";
    }, { timeout: 10000, maximumAge: 300000 });
  });

  /* ---- Programme ---- */
  $("programs").innerHTML = PROGRAMS.map(function (p) {
    return '<li style="--step:' + p.step + '"><h2>' + p.name + ' <span class="price">' + euro(p.price) + "</span></h2><ul>" + p.adds.map(function (a) { return "<li>" + a + "</li>"; }).join("") + "</ul></li>";
  }).join("");

  /* ---- Mein Auto ---- */
  $("logProg").innerHTML = PROGRAMS.map(function (p) { return "<option>" + p.name + "</option>"; }).join("");
  $("logPlace").innerHTML = PLACES.map(function (p) { return '<option value="' + p.id + '">' + p.name + "</option>"; }).join("");
  $("interval").innerHTML = [1, 2, 3, 4, 6, 8].map(function (w) { return '<option value="' + w + '">' + (w === 1 ? "1 Woche" : w + " Wochen") + "</option>"; }).join("");
  $("logPlace").value = placeById(state.place).id;
  $("interval").value = String(state.weeks);
  $("carH").value = state.h; $("carW").value = state.w;

  function due() {
    var last = state.log[0];
    return last ? fromIso(last.date) + state.weeks * 7 * DAY : null;
  }
  function dueText(t) {
    var n = Math.round((t - berlin().day) / DAY);
    return n > 1 ? "in " + n + " Tagen" : n === 1 ? "morgen" : n === 0 ? "heute" : n === -1 ? "seit gestern fällig" : "seit " + -n + " Tagen fällig";
  }
  function drawCar() {
    state.log.sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : 0; });
    var t = due(), closed = t !== null && (new Date(t).getUTCDay() === 0 ? "ein Sonntag" : holiday(t) ? "ein Feiertag" : "");
    $("plan").innerHTML = t === null ? "<p>Tragen Sie Ihre letzte Wäsche ein, dann steht hier der nächste Termin.</p>"
      : "<p><b>Nächste Wäsche: " + nice(t) + "</b><br>" + dueText(t) + (closed ? ". Der Tag ist " + closed + ", planen Sie besser einen Werktag." : "") + "</p>" + (t > berlin().day ? '<button type="button" class="btn ghost" id="ics">' + icon("cal") + "In den Kalender</button>" : "");
    $("nextWash").innerHTML = t === null ? "" : '<div class="block"><h2>' + icon("cal") + "Nächste Wäsche</h2><p><b>" + nice(t) + "</b>, " + dueText(t) + "</p></div>";

    var year = String(new Date(berlin().day).getUTCFullYear()), mine = state.log.filter(function (l) { return l.date.slice(0, 4) === year; });
    var sum = mine.reduce(function (s, l) { return s + (Number(l.price) || 0); }, 0);
    $("history").innerHTML = !state.log.length ? "<p>Noch keine Wäsche eingetragen.</p>"
      : "<p>" + year + ": " + (mine.length === 1 ? "1 Wäsche" : mine.length + " Wäschen") + ", " + euro(sum) + ' nach Listenpreis</p><ul class="log">' + state.log.map(function (l, i) {
        return "<li><span><b>" + esc(l.prog) + "</b><small>" + nice(fromIso(l.date)) + ", " + placeById(l.place).name + '</small></span><button type="button" class="del" data-del="' + i + '" aria-label="Wäsche vom ' + nice(fromIso(l.date)) + ' löschen">' + icon("x") + "</button></li>";
      }).join("") + "</ul>";
  }
  function setToday() { $("logDate").value = $("logDate").max = iso(berlin().day); }
  $("logForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var prog = PROGRAMS[$("logProg").selectedIndex];
    state.log.push({ date: $("logDate").value, prog: prog.name, price: prog.price, place: $("logPlace").value });
    state.checks = []; save(); drawCar(); drawChecks();
    $("logMsg").textContent = saveOk ? "Eingetragen." : "Eingetragen, aber dieses Gerät speichert nicht dauerhaft (z. B. privates Fenster).";
  });
  $("history").addEventListener("click", function (e) {
    var b = e.target.closest("[data-del]");
    if (b) { state.log.splice(Number(b.dataset.del), 1); save(); drawCar(); $("logMsg").textContent = ""; }
  });
  $("interval").addEventListener("change", function () { state.weeks = Number(this.value); save(); drawCar(); });
  $("plan").addEventListener("click", function (e) {
    if (!e.target.closest("#ics")) return;
    var t = due(), d = iso(t).replace(/-/g, ""), stamp = new Date().toISOString().replace(/[-:]|\.\d+/g, "");
    var text = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//TOP WASH//App//DE", "BEGIN:VEVENT", "UID:" + stamp + "@topwash-app", "DTSTAMP:" + stamp,
      "DTSTART;VALUE=DATE:" + d, "DTEND;VALUE=DATE:" + iso(t + DAY).replace(/-/g, ""), "SUMMARY:Auto waschen bei TOP WASH", "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:Auto waschen", "TRIGGER:PT9H", "END:VALARM", "END:VEVENT", "END:VCALENDAR", ""].join("\r\n");
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type: "text/calendar" }));
    a.download = "autowaesche.ics"; a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 10000);
  });
  function drawFit() {
    var h = Number(state.h), w = Number(state.w), el = $("fit"), bad = [];
    if (h > 205) bad.push("Höhe über 205 cm");
    if (w > 200) bad.push("Breite über 200 cm");
    el.className = "fit " + (bad.length ? "shut" : "open");
    el.textContent = bad.length ? "Passt nicht: " + bad.join(" und ") + ". Bitte vor Ort fragen." : h && w ? "Höhe und Breite passen." : "";
  }
  $("sizeForm").addEventListener("input", function () { state.h = $("carH").value; state.w = $("carW").value; save(); drawFit(); });
  $("sizeForm").addEventListener("submit", function (e) { e.preventDefault(); });
  $("wipe").addEventListener("click", function () {
    if (!confirm("Alle Wäschen, Maße und Einstellungen auf diesem Gerät löschen?")) return;
    try { localStorage.removeItem(KEY); } catch (e) { /* gesperrt */ }
    location.hash = "start"; location.reload();
  });

  /* ---- Einfahrt-Checkliste ---- */
  $("checks").innerHTML = CHECKS.map(function (c, i) { return '<li><label><input type="checkbox" value="' + i + '"><span>' + c[0] + (c[1] ? "<small>" + c[1] + "</small>" : "") + "</span></label></li>"; }).join("");
  function drawChecks() {
    $("checks").querySelectorAll("input").forEach(function (c) { c.checked = state.checks.indexOf(Number(c.value)) > -1; });
    var left = CHECKS.length - state.checks.length;
    $("checkState").className = "fit " + (left ? "warn" : "open");
    $("checkState").textContent = left ? "Noch " + left + " von " + CHECKS.length + " offen" : "Alles erledigt. Gute Fahrt durch die Anlage!";
  }
  $("checks").addEventListener("change", function () {
    state.checks = [].map.call(this.querySelectorAll("input:checked"), function (c) { return Number(c.value); });
    save(); drawChecks();
  });
  $("resetChecks").addEventListener("click", function () { state.checks = []; save(); drawChecks(); });

  /* ---- Navigation per Adresse, damit die Zurück-Taste funktioniert ---- */
  $("lamellen").innerHTML = new Array(27).join("<i></i>");
  function show() {
    var v = location.hash.slice(1);
    if (!TITLES[v]) v = "start";
    Object.keys(TITLES).forEach(function (k) { $("v-" + k).hidden = k !== v; });
    $("title").textContent = TITLES[v];
    document.querySelectorAll(".tabs a").forEach(function (a) {
      if (a.hash === "#" + (v === "check" ? "start" : v)) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    var l = $("lamellen"); l.classList.remove("sway"); void l.offsetWidth; l.classList.add("sway");
    window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", show);

  function refresh() { drawPlaces(); drawCar(); }
  setToday(); refresh(); drawChecks(); drawFit(); show();
  setInterval(function () { if (!document.hidden) drawPlaces(); }, 60000);
  document.addEventListener("visibilitychange", function () { if (!document.hidden) { setToday(); refresh(); } });

  /* ---- Installation ---- */
  var standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone, prompt = null;
  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); prompt = e; $("install").hidden = false; });
  window.addEventListener("appinstalled", function () { $("install").hidden = true; });
  $("installBtn").addEventListener("click", function () { if (prompt) { prompt.prompt(); prompt = null; $("install").hidden = true; } });
  if (!standalone && /iPhone|iPad/.test(navigator.userAgent)) {
    $("install").hidden = false; $("installBtn").hidden = true;
    $("installText").textContent = "In Safari auf „Teilen“ tippen, dann „Zum Home-Bildschirm“ wählen.";
  }
  if ("serviceWorker" in navigator && /^http/.test(location.protocol)) navigator.serviceWorker.register("sw.js").catch(function () { /* App läuft auch ohne Offline-Speicher */ });
})();
