/* TOP WASH App. Ohne Framework, ohne Server: Einträge liegen nur in localStorage auf dem Gerät.
   Zeiten, Preise und Adressen stehen auch auf standorte/*.html und preise.html – bei Änderungen beide Stellen pflegen. */
(function () {
  "use strict";

  // Zeiten in Minuten ab Mitternacht: [Mo–Fr], [Sa]. Sonntag geschlossen.
  var PLACES = [
    { id: "frankfurt", name: "Frankfurt", street: "Karl-von-Drais-Str. 15", town: "60435 Frankfurt – Eckenheim", tel: "+496954805773", telText: "069 54805773", wk: [480, 1140], sa: [480, 1080], lat: 50.1478, lon: 8.682, q: "Karl-von-Drais-Straße 15 60435 Frankfurt" },
    { id: "bad-nauheim", name: "Bad Nauheim", street: "Hubert-Vergölst-Str. 4", town: "61231 Bad Nauheim", tel: "+496032349630", telText: "06032 349630", wk: [540, 1080], sa: [540, 1080], lat: 50.3623, lon: 8.7547, q: "Hubert-Vergölst-Straße 4 61231 Bad Nauheim" },
    { id: "eschborn", name: "Eschborn", street: "Praunheimer Str. 5", town: "65760 Eschborn", tel: "+4961967694769", telText: "06196 7694769", wk: [480, 1140], sa: [480, 1080], lat: 50.14215, lon: 8.57752, q: "Praunheimer Straße 5 65760 Eschborn" },
    { id: "neu-isenburg", name: "Neu-Isenburg", street: "Karlstr. 15", town: "63263 Neu-Isenburg", tel: "+49610234419", telText: "06102 34419", wk: [540, 1080], sa: [540, 1080], lat: 50.0571, lon: 8.697, q: "Karlstraße 15 63263 Neu-Isenburg" }
  ];
  var PROGRAMS = [
    { name: "Soft-Schaum", price: 12, step: "#75d1ff", adds: ["3 Stufen Handvorwäsche mit Felgenreinigung", "3 Textilwäsche-Stufen", "Doppelte Trocknung"] },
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
  // Blog: [Datei, Titel, Kurztext, Vorschaubild]
  var BLOG = [
    ["Vor der Wäsche", [
      ["12-regeln-waschanlage-frankfurt", "12 Regeln für die Waschanlage", "Was vor der Einfahrt zu tun ist", "regeln"],
      ["12-game-changer-waschanlage", "12 Game Changer in der Waschanlage", "Kleine Handgriffe gegen Schäden", "gamechanger"],
      ["auto-hold-erklaert", "Auto Hold vorher ausschalten", "Was die Funktion macht und wo Sie sie finden", "autohold"]]],
    ["Lack und Pflege", [
      ["schmirgel-effekt-vermeiden", "So vermeiden Sie den Schmirgel-Effekt", "Warum die Handvorwäsche den Lack schützt", "schmirgel"],
      ["baumharz-vogelkot-entfernen", "Baumharz und Vogelkot entfernen", "Warum Sie damit nicht warten sollten", "baumharz"],
      ["lotus-glanz-poliertrocknung", "Lotus-Glanz und Poliertrocknung", "Was die Versiegelung am Ende bringt", "lotus"],
      ["glanz-werterhalt-autopflege", "Glanz und Werterhalt", "Der ganze Ablauf der Wäsche", "glanz"],
      ["beste-autowaesche-im-vergleich", "Was ist die beste Autowäsche?", "Handwäsche, SB-Box und Waschstraße im Vergleich", "beste"]]],
    ["Bei TOP WASH", [
      ["die-top-wash-formel", "Die Top Wash Formel", "Handarbeit und Technik im Zusammenspiel", "formel"],
      ["hr-testsieger-2016", "hr-Testsieger 2016", "Was getestet wurde und warum TOP WASH gewann", "testsieger"],
      ["sb-waschplaetze-bad-nauheim", "SB-Waschboxen in Bad Nauheim", "Selbst nacharbeiten, überdacht", "sb"],
      ["wasseraufbereitung-nachhaltigkeit-top-wash", "Wasseraufbereitung", "Brauchwasser und Regenwasser in der Anlage", "wasser"],
      ["whatsapp-bestellung-erklaert", "Bestellen per WhatsApp", "So läuft es, sobald die Bestellung startet", "felge"],
      ["online-shop-eroeffnung", "Der Online-Shop kommt", "Wertkarten und Waschabos bald online", "video"]]]
  ];
  // Alle übrigen Seiten: [Adresse, Titel, Kurztext, Symbol, zusätzliche Suchwörter]
  var TOPICS = [
    ["Hilfe und Wissen", [
      ["#blog", "Blog", "14 Beiträge rund um Wäsche und Lack", "book", "artikel tipps"],
      ["faq.html", "Häufige Fragen", "Ablauf, Haftung, Bezahlung, Fahrzeuge", "help", "faq schaden wartezeit cabrio karte bar"],
      ["glossar.html", "Glossar", "Fachbegriffe kurz erklärt", "list", "begriffe bioreaktor"],
      ["#check", "Einfahrt vorbereiten", "Checkliste vor der Anlage", "check", "antenne spiegel wischer regensensor"],
      ["#frage", "Frage stellen", "Der Assistent antwortet auf Deutsch und Englisch", "chat", "chat hilfe english"],
      ["#umfrage", "Umfrage zu den Öffnungszeiten", "Drei Fragen, ohne Namen", "help", "wunschzeit abends geöffnet meinung"]]],
    ["TOP WASH kennenlernen", [
      ["index.html#prozess", "So läuft die Wäsche", "Handvorwäsche, Textilwäsche, Trocknung", "drop", "ablauf stufen felgen"],
      ["index.html#video", "Video aus Neu-Isenburg", "Einmal durch die Waschstraße", "play", "film youtube"],
      ["index.html#bewertungen", "Bewertungen", "Google, ADAC-Test und hr-Test", "star", "sterne rezension testsieger"],
      ["ueber-uns.html", "Über uns", "Bilder aus den Waschstraßen", "team", "firma galerie fotos"],
      ["umwelt.html", "Umwelt", "So wird das Waschwasser aufbereitet", "leaf", "wasser nachhaltig bio"],
      ["jobs.html", "Jobs", "Mitarbeit in der Waschstraße", "team", "arbeit bewerbung stelle karriere"]]],
    ["Kaufen", [
      ["#bezahlen", "In der Schlange bezahlen", "Ablauf mit QR-Code, als Vorschau", "car", "kasse zahlen handy scannen apple google pay karte"],
      ["#shop", "Programme und Preise", "5 Waschprogramme ab 12 €", "drop", "kosten unterboden wachs"],
      ["gutschein-shop.html", "Gutschein", "Selbst zusammenstellen, als Vorschau", "gift", "geschenk rabatt whatsapp marken"],
      ["online-shop.html", "Online-Shop", "Vorschau auf den Online-Kauf", "cart", "wertkarte abo waschkarte"],
      ["angebote.html", "Beliebteste Programme", "Lotus, Superschaum, 5er-Waschkarte", "star", "angebot aktion"]]],
    ["Rechtliches", [
      ["impressum.html", "Impressum", "Kontakt und Anbieter", "doc", "adresse mail"],
      ["datenschutz.html", "Datenschutz", "Was mit Ihren Daten passiert", "doc", ""],
      ["agb.html", "AGB", "Mitwirkung, Haftung, Reklamation", "doc", "schaden"],
      ["index.html?web", "Zur normalen Website", "App-Ansicht verlassen", "home", "homepage"]]]
  ];
  var DAYS = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"];
  var TITLES = { start: "Start", standorte: "Standorte", shop: "Shop", blog: "Blog", mehr: "Mehr", auto: "Mein Auto", check: "Einfahrt", umfrage: "Umfrage", bezahlen: "Bezahlen" };
  var KEY = "topwashApp";

  // Merkt sich für diesen Tab: Inhaltsseiten im App-Rahmen zeigen (app-shell.js)
  try { sessionStorage.setItem("topwashInApp", "1"); } catch (e) { /* gesperrt */ }

  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  function icon(n) { return '<svg class="i" aria-hidden="true"><use href="#i-' + n + '"/></svg>'; }
  function two(n) { return (n < 10 ? "0" : "") + n; }
  function clock(m) { return two(Math.floor(m / 60)) + ":" + two(m % 60); }
  function euro(n) { return n.toFixed(2).replace(".", ",") + " €"; }

  /* ---- Speicher ---- */
  var state = { place: "frankfurt", weeks: 4, log: [], checks: [], h: "", w: "", poll: "" };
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
  function mapsUrl(p) { return "https://www.google.com/maps/dir/?api=1&amp;destination=" + encodeURIComponent("TOP WASH, " + p.q); }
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
    out += '<div class="actions"><a class="btn" target="_blank" rel="noopener" href="' + mapsUrl(p) + '">' + icon("route") + 'Route</a><a class="btn ghost" href="tel:' + p.tel + '" aria-label="' + p.name + " anrufen, " + p.telText + '">' + icon("phone") + "Anrufen</a></div>";
    out += main ? '<a class="plain" href="#standorte">Anderen Standort wählen</a>'
      : p.id === state.place ? "<p><b>Ihr Standort auf der Startseite</b></p>"
      : '<button type="button" class="plain" data-fav="' + p.id + '">Als meinen Standort merken</button>';
    return out + '<br><a class="plain" href="standorte/' + p.id + '.html">Details und Bewertungen</a></article>';
  }
  function drawPlaces() {
    $("myPlace").innerHTML = placeCard(placeById(state.place), true);
    // Ist der eigene Standort zu, andere zeigen, die jetzt offen sind
    var isOpen = function (p) { var s = status(p); return s.h && s.min >= s.h[0] && s.min < s.h[1]; };
    var others = isOpen(placeById(state.place)) ? [] : PLACES.filter(isOpen);
    $("stillOpen").innerHTML = !others.length ? "" : '<div class="block"><h2>' + icon("pin") + 'Hier ist jetzt geöffnet</h2><ul class="list">' + others.map(function (p) {
      return '<li><a class="item" target="_blank" rel="noopener" href="' + mapsUrl(p) + '">' + icon("route") + "<span><b>" + p.name + ", bis " + clock(status(p).h[1]) + " Uhr</b><small>Route zu " + p.street + "</small></span></a></li>";
    }).join("") + "</ul></div>";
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

  /* ---- Programm-Berater: kleinstes Programm, das alle Wünsche enthält. Zahl = Platz in PROGRAMS ---- */
  var WISHES = [["Salz vom Unterboden spülen", 1], ["Wachs auf dem Lack", 1], ["Lotus-Glanz", 2], ["Poliertrocknung", 3], ["Intensiver Schaum bei starkem Schmutz", 4]];
  $("wishes").innerHTML = WISHES.map(function (w) { return '<label><input type="checkbox" value="' + w[1] + '"><span>' + w[0] + "</span></label>"; }).join("");
  function drawWish() {
    var on = [].map.call($("wishes").querySelectorAll("input:checked"), function (c) { return Number(c.value); });
    var n = on.length ? Math.max.apply(null, on) : -1;
    $("wishResult").textContent = n < 0 ? "" : "Ihr Programm: " + PROGRAMS[n].name + " für " + euro(PROGRAMS[n].price) + ". Es enthält alles, was Sie angekreuzt haben.";
    [].forEach.call($("programs").children, function (li, i) { li.classList.toggle("pick", i === n); });
  }
  $("wishes").addEventListener("change", drawWish);
  $("wishForm").addEventListener("submit", function (e) { e.preventDefault(); });
  drawWish();

  /* ---- Blog und Themen ---- */
  function blogCard(b) {
    return '<li><a class="card" href="blog/' + b[0] + '.html"><img src="images/app/thumbs/' + b[3] + '.webp" width="264" height="198" alt="" loading="lazy"><span><b>' + b[1] + "</b><small>" + b[2] + "</small></span></a></li>";
  }
  function topicItem(t) {
    return '<li><a class="item" href="' + t[0] + '">' + icon(t[3]) + "<span><b>" + t[1] + "</b><small>" + t[2] + "</small></span></a></li>";
  }
  var HEAD = { "Vor der Wäsche": "list", "Lack und Pflege": "drop", "Bei TOP WASH": "star", "Hilfe und Wissen": "help", "TOP WASH kennenlernen": "team", "Kaufen": "cart", "Rechtliches": "doc" };
  function group(name, inner) { return "<div class=\"block\"><h2>" + icon(HEAD[name] || "book") + name + "</h2>" + inner + "</div>"; }
  $("blogGroups").innerHTML = BLOG.map(function (g) { return group(g[0], '<ul class="cards">' + g[1].map(blogCard).join("") + "</ul>"); }).join("");
  $("startBlog").innerHTML = BLOG.map(function (g) { return blogCard(g[1][0]); }).join("");
  function drawTopics() {
    var words = $("search").value.toLowerCase().split(/\s+/).filter(Boolean), hits = 0;
    function fits(x) {
      var text = x.join(" ").toLowerCase(), ok = words.every(function (w) { return text.indexOf(w) > -1; });
      if (ok) hits++;
      return ok;
    }
    var html = TOPICS.map(function (g) {
      var list = g[1].filter(fits);
      return list.length ? group(g[0], '<ul class="list">' + list.map(topicItem).join("") + "</ul>") : "";
    }).join("");
    if (words.length) {
      var posts = [].concat.apply([], BLOG.map(function (g) { return g[1]; })).filter(fits);
      if (posts.length) html += group("Blog", '<ul class="cards">' + posts.map(blogCard).join("") + "</ul>");
    }
    $("topics").innerHTML = html;
    $("searchMsg").textContent = !words.length ? "" : hits ? hits + " Treffer" : "Nichts gefunden. Der Assistent unten rechts hilft vielleicht weiter.";
  }
  $("search").addEventListener("input", drawTopics);
  $("topics").addEventListener("click", function (e) {
    if (!e.target.closest('a[href="#frage"]')) return;
    e.preventDefault();
    var open = $("topwash-chat-toggle");
    if (open) open.click();
  });
  drawTopics();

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
  // Erster Erinnerungstag: frühestens morgen, nicht an Sonn- und Feiertagen
  function firstDay(t) {
    t = Math.max(t, berlin().day + DAY);
    while (new Date(t).getUTCDay() === 0 || holiday(t)) t += DAY;
    return t;
  }
  function drawCar() {
    state.log.sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : 0; });
    var t = due(), closed = t !== null && (new Date(t).getUTCDay() === 0 ? "ein Sonntag" : holiday(t) ? "ein Feiertag" : "");
    $("plan").innerHTML = t === null ? "<p>Tragen Sie Ihre letzte Wäsche ein, dann steht hier der nächste Termin.</p>"
      : "<p><b>Nächste Wäsche: " + nice(t) + "</b><br>" + dueText(t) + (closed ? ". Der Tag ist " + closed + ", planen Sie besser einen Werktag." : "") + "</p>" + '<button type="button" class="btn ghost" id="ics">' + icon("cal") + (state.weeks === 1 ? "Jede Woche" : "Alle " + state.weeks + " Wochen") + ' erinnern</button><p class="note">Legt eine Serie in Ihren Kalender, ab ' + nice(firstDay(t)) + ".</p>";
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
    var t = firstDay(due()), d = iso(t).replace(/-/g, ""), stamp = new Date().toISOString().replace(/[-:]|\.\d+/g, "");
    var text = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//TOP WASH//App//DE", "BEGIN:VEVENT", "UID:" + stamp + "@topwash-app", "DTSTAMP:" + stamp,
      "DTSTART;VALUE=DATE:" + d, "DTEND;VALUE=DATE:" + iso(t + DAY).replace(/-/g, ""), "RRULE:FREQ=WEEKLY;INTERVAL=" + state.weeks, "SUMMARY:Auto waschen bei TOP WASH", "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:Auto waschen", "TRIGGER:PT9H", "END:VALARM", "END:VEVENT", "END:VCALENDAR", ""].join("\r\n");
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

  /* ---- Umfrage: eine Antwort = ein Zählereignis „umfrage/STANDORT/ZEIT/ja|nein“ bei GoatCounter ---- */
  var POLL_TIMES = [["vor-8", "Vor 8 Uhr"], ["8-12", "8 bis 12 Uhr"], ["12-17", "12 bis 17 Uhr"], ["17-19", "17 bis 19 Uhr"], ["nach-19", "Nach 19 Uhr"]];
  function choices(name, list) {
    return list.map(function (c) { return '<label><input type="radio" name="' + name + '" value="' + c[0] + '" required><span>' + c[1] + "</span></label>"; }).join("");
  }
  $("pollPlace").innerHTML = choices("ort", PLACES.map(function (p) { return [p.id, p.name]; }));
  $("pollTime").innerHTML = choices("zeit", POLL_TIMES);
  $("pollShut").innerHTML = choices("zu", [["ja", "Ja"], ["nein", "Nein"]]);
  // Aushang je Standort: app.html?von=umfrage-eschborn#umfrage wählt den Standort vor
  var pollFrom = /^umfrage-(.+)$/.exec(window.topwashVon || "");
  if (pollFrom) $("pollForm").querySelectorAll('[name="ort"]').forEach(function (r) { r.checked = r.value === pollFrom[1]; });
  function pollDone() {
    $("pollForm").hidden = true;
    $("pollMsg").className = "fit open";
    $("pollMsg").textContent = "Danke, Ihre Antworten sind angekommen.";
  }
  if (state.poll) pollDone();
  $("pollForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var f = this, btn = f.querySelector("button"), msg = $("pollMsg");
    function val(n) { return f.querySelector('[name="' + n + '"]:checked').value; }
    function fail(text) { btn.disabled = false; msg.className = "fit warn"; msg.textContent = text; }
    btn.disabled = true; msg.textContent = "";
    var hit = window.topwashZaehlen && window.topwashZaehlen("umfrage/" + val("ort") + "/" + val("zeit") + "/" + val("zu"));
    if (!hit) return fail("Dieses Gerät wird nicht mitgezählt, deshalb wurde nichts gesendet.");
    hit.onload = function () { state.poll = iso(berlin().day); save(); pollDone(); };
    hit.onerror = function () { fail("Das Senden hat nicht geklappt. Bitte Internet oder Werbeblocker prüfen und noch einmal senden."); };
  });

  /* ---- Bezahlen per QR-Code: NUR VORSCHAU. Es fließt kein Geld, der Code ist ein Muster.
     Für den echten Betrieb siehe README, Abschnitt „Bezahlen per QR-Code“. ---- */
  $("payPlace").innerHTML = PLACES.map(function (p) { return '<option value="' + p.id + '">' + p.name + "</option>"; }).join("");
  // Schild je Standort: app.html?von=bezahlen-eschborn#bezahlen wählt den Standort vor
  var payFrom = /^bezahlen-(.+)$/.exec(window.topwashVon || "");
  $("payPlace").value = placeById(payFrom ? payFrom[1] : state.place).id;
  $("payProg").innerHTML = choices("prog", PROGRAMS.map(function (p, i) { return [i, p.name + '<small class="price">' + euro(p.price) + "</small>"]; }));
  function loadQr(done, fail) {
    if (window.qrcode) return done();
    var s = document.createElement("script");
    s.src = "qrcode.js"; s.onload = done; s.onerror = fail;
    document.head.appendChild(s);
  }
  $("payForm").addEventListener("change", function () { $("payCode").hidden = true; });
  $("payForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var n = Number(this.querySelector('[name="prog"]:checked').value), p = PROGRAMS[n], place = placeById($("payPlace").value), box = $("payCode");
    loadQr(function () {
      var url = new URL("kasse.html", location.href.split(/[?#]/)[0]).href + "#" + place.id + "/" + n;
      var q = window.qrcode(0, "M");
      q.addData(url); q.make();
      box.innerHTML = '<span class="tag warn">Muster, nicht bezahlt</span><h2>Ihr Wasch-Code</h2><div class="qr" role="img" aria-label="Muster-QR-Code für die Kasse">' + q.createSvgTag({ cellSize: 4, margin: 16, scalable: true }) +
        "</div><p><b>" + p.name + ", " + euro(p.price) + "</b><br>TOP WASH " + place.name + '</p><p class="note">Scannen Sie den Code mit einem zweiten Handy. Dann sehen Sie, was das Team an der Kasse sieht.</p><a class="btn ghost wide" href="' + esc(url) + '">Kassen-Ansicht öffnen</a>';
      box.hidden = false;
      box.scrollIntoView({ block: "center" });
    }, function () {
      box.innerHTML = "<p>Der Code ließ sich nicht laden. Bitte Internet prüfen und noch einmal versuchen.</p>";
      box.hidden = false;
    });
  });

  /* ---- Navigation per Adresse, damit die Zurück-Taste funktioniert ---- */
  $("lamellen").innerHTML = new Array(27).join("<i></i>");
  function show() {
    var v = location.hash.slice(1);
    if (v === "programme") v = "shop"; // alte Adresse
    if (!TITLES[v]) v = "start";
    Object.keys(TITLES).forEach(function (k) { $("v-" + k).hidden = k !== v; });
    $("title").textContent = TITLES[v];
    document.querySelectorAll(".tw-tabs a").forEach(function (a) {
      if (a.hash === "#" + (v === "check" || v === "umfrage" ? "start" : v === "blog" ? "mehr" : v === "bezahlen" ? "shop" : v)) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    var chat = $("topwash-chat-close"), panel = $("topwash-chat-panel");
    if (chat && panel && !panel.hidden) chat.click();
    var l = $("lamellen"); l.classList.remove("tw-sway"); void l.offsetWidth; l.classList.add("tw-sway");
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
