/* 210FIT shared site script */
(function () {
  var S = window.SITE || {}, W = window.WEEK || { performance: [], breakfast: [] };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };

  /* links from settings */
  $$("[data-checkout]").forEach(function (a) { a.href = S.checkoutUrl; });
  $$("[data-single]").forEach(function (a) { a.href = S.singleUrl; });
  $$("[data-extras]").forEach(function (a) { a.href = S.extrasUrl; });
  $$("[data-gift]").forEach(function (a) { a.href = S.giftUrl; });
  $$("[data-account]").forEach(function (a) { a.href = S.accountUrl; });
  $$("[data-cutoff]").forEach(function (el) { el.textContent = S.cutoffText; });
  $$("[data-week]").forEach(function (el) { el.textContent = W.label; });
  $$("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* mobile nav */
  var tg = $(".nav-toggle"), nav = $("#nav");
  if (tg && nav) {
    tg.addEventListener("click", function () {
      var o = nav.classList.toggle("open");
      tg.setAttribute("aria-expanded", o); tg.textContent = o ? "Close" : "Menu";
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && nav.classList.contains("open")) tg.click(); });
  }

  /* weekly menu */
  function ph(m) {
    if (!m.photo) return '<div class="ph noimg"></div>';
    return '<div class="ph"><img src="' + esc(m.photo) + '" alt="' + esc(m.name) + '" loading="lazy" onerror="this.parentNode.classList.add(\'noimg\');this.remove()"></div>';
  }
  function row(m, full) {
    var mac = m.macros ? '<div class="mac"><strong>' + esc(m.macros.p) + 'g</strong> protein<br>' + esc(m.macros.c) + ' cal</div>' : "";
    var txt = '<h3>' + esc(m.name) + (m.isNew ? '<span class="new">New</span>' : "") + '</h3>' + (m.sides ? '<p>' + esc(m.sides) + '</p>' : "");
    if (!full) return '<article class="meal">' + ph(m) + '<div class="meal-body">' + txt + '</div></article>';
    return '<div class="dish has-ph">' + ph(m) + '<div class="dtxt">' + txt + '</div>' + mac + '</div>';
  }
  var pl = $("#perf-list"), bl = $("#bfast-list"), pv = $("#menu-preview");
  if (pl) pl.innerHTML = W.performance.map(function (m) { return row(m, true); }).join("");
  if (bl) bl.innerHTML = W.breakfast.map(function (m) { return row(m, true); }).join("");
  if (pv) pv.innerHTML = W.performance.slice(0, 3).map(function (m) { return row(m, false); }).join("");

  /* portion sizes (averages from a recent Performance menu) */
  var T = [
    { n: "Lean Fit", w: "For cutting or lighter appetites. Lean protein, controlled carbs.", p: 39, c: 414, cb: 38, f: 12 },
    { n: "Athletic Fit", w: "For keeping muscle while you train. The everyday portion.", p: 51, c: 509, cb: 40, f: 15 },
    { n: "Silverback Fit", w: "For building size. The biggest plate we make.", p: 65, c: 647, cb: 51, f: 20 }
  ];
  var C = 2 * Math.PI * 60;
  function setTier(i) {
    var t = T[i];
    $$("[data-tier]").forEach(function (b) { b.setAttribute("aria-selected", +b.getAttribute("data-tier") === i); });
    var set = function (id, v) { var el = document.getElementById(id); if (el) el.textContent = v; };
    set("t-name", t.n); set("t-who", t.w); set("t-p", t.p + "g"); set("t-c", t.c); set("t-cb", t.cb + "g"); set("t-f", t.f + "g");
    set("plate-cal", t.c); set("avg-name", t.n); set("avg-p", t.p + "g protein"); set("avg-c", t.c + " calories");
    var arcs = ["arc-p", "arc-c", "arc-f"].map(function (id) { return document.getElementById(id); });
    if (arcs[0]) {
      var kp = t.p * 4, kc = t.cb * 4, kf = t.f * 9, tot = kp + kc + kf, fill = Math.min(1, t.c / 680);
      var lens = [C * fill * kp / tot, C * fill * kc / tot, C * fill * kf / tot], off = 0;
      arcs.forEach(function (el, j) { el.setAttribute("stroke-dasharray", lens[j] + " " + C); el.setAttribute("stroke-dashoffset", -off); off += lens[j]; });
    }
  }
  var tb = $$("[data-tier]");
  if (tb.length) {
    tb.forEach(function (b) {
      b.addEventListener("click", function () { setTier(+b.getAttribute("data-tier")); });
      b.addEventListener("keydown", function (e) {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        var i = +b.getAttribute("data-tier"), n = (i + (e.key === "ArrowRight" ? 1 : 2)) % 3;
        var nb = b.parentNode.querySelector('[data-tier="' + n + '"]'); if (nb) { nb.focus(); setTier(n); }
      });
    });
    setTier(0);
  }

  /* countdown to order cutoff (Central time) */
  function central() {
    var p = {};
    new Intl.DateTimeFormat("en-US", { timeZone: "America/Chicago", hour: "numeric", minute: "numeric", hour12: false, weekday: "short" })
      .formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
    return { wd: { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[p.weekday], h: (+p.hour) % 24, m: +p.minute };
  }
  function tick() {
    var n = central(), now = n.wd * 1440 + n.h * 60 + n.m, cut = S.cutoffDay * 1440 + S.cutoffHour * 60;
    var diff = cut - now; if (diff <= 0) diff += 7 * 1440;
    var d = Math.floor(diff / 1440), h = Math.floor(diff % 1440 / 60), m = diff % 60, closed = diff > 6 * 1440;
    $$("[data-cd-d]").forEach(function (e) { e.textContent = d; });
    $$("[data-cd-h]").forEach(function (e) { e.textContent = h; });
    $$("[data-cd-m]").forEach(function (e) { e.textContent = m; });
    $$("[data-cd-title]").forEach(function (e) { e.textContent = closed ? "This week is closed. Next order window closes in" : "Orders close " + S.cutoffText; });
    $$("[data-cd-note]").forEach(function (e) { e.textContent = closed ? "New orders go to next Sunday's cook." : "Meals are cooked fresh Sunday morning."; });
    $$("[data-cd-short]").forEach(function (e) { e.textContent = "Orders close in " + (d > 0 ? d + "d " + h + "h" : h + "h " + m + "m"); });
  }
  if ($("[data-cd-d]") || $("[data-cd-short]")) { tick(); setInterval(tick, 30000); }

  /* FAQ search */
  var fq = $("#faq-search");
  if (fq) {
    fq.addEventListener("input", function () {
      var q = fq.value.trim().toLowerCase(), shown = 0;
      $$(".faq details").forEach(function (d) {
        var hit = !q || d.textContent.toLowerCase().indexOf(q) > -1;
        d.hidden = !hit; if (hit) shown++;
        if (q && hit) d.open = true; if (!q) d.open = false;
      });
      $$(".faq-group").forEach(function (g) { g.hidden = !g.querySelector("details:not([hidden])"); });
      $("#faq-empty").style.display = shown ? "none" : "block";
    });
  }

  /* delivery map (Leaflet, loaded only on pages that need it) */
  var zm = document.getElementById("zone-map");
  if (zm && window.L) {
    var areas = JSON.parse(zm.getAttribute("data-areas"));
    var map = L.map(zm, { scrollWheelZoom: false }).setView([29.55, -98.5], 10);
    var tiles = L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/">CARTO</a>', maxZoom: 18
    }).addTo(map);
    var fails = 0;
    tiles.on("tileerror", function () { if (++fails > 2) zm.classList.add("no-tiles"); });
    var pts = [];
    areas.forEach(function (a) {
      var icon = L.divIcon({ className: "pin" + (a.home ? " home" : ""), iconSize: a.home ? [22, 22] : [18, 18] });
      var mk = L.marker([a.lat, a.lng], { icon: icon, title: a.name }).addTo(map);
      var dir = (zm.clientWidth < 600 ? a.dirSm : a.dir) || "right", off = { right: [10, 0], left: [-10, 0], top: [0, -10], bottom: [0, 10] }[dir];
      mk.bindTooltip(a.name, { permanent: true, direction: dir, offset: off, className: "pin-label" });
      mk.bindPopup("<strong>" + esc(a.name) + "</strong><br>" + (a.home ? "Kitchen and curbside pickup" : '<a href="' + esc(a.url) + '">Delivery in ' + esc(a.name) + "</a>"));
      pts.push([a.lat, a.lng]);
    });
    map.fitBounds(pts, { padding: zm.clientWidth < 600 ? [30, 30] : [60, 60] });
    if (zm.clientWidth < 600) zm.classList.add("small");
    var fb = zm.querySelector(".map-fallback"); if (fb) fb.remove();
  }

  /* text-your-order builder */
  var ob = $("#order-builder");
  if (ob) {
    $$(".stepper", ob).forEach(function (st) {
      var out = st.querySelector("output"), min = +st.getAttribute("data-min"), max = +st.getAttribute("data-max");
      st.querySelector("[data-dec]").addEventListener("click", function () { out.value = Math.max(min, +out.value - 1); upd(); });
      st.querySelector("[data-inc]").addEventListener("click", function () { out.value = Math.min(max, +out.value + 1); upd(); });
    });
    var val = function (n) { var el = ob.querySelector('[name="' + n + '"]:checked') || ob.querySelector('[name="' + n + '"]'); return el ? (el.value || el.textContent || "").trim() : ""; };
    var out = function (n) { var o = ob.querySelector('output[name="' + n + '"]'); return o ? +o.value : 0; };
    function upd() {
      var method = val("method"), lines = [
        ["Plan", val("plan")], ["Meals", out("meals")], ["Breakfasts", out("bfast")],
        ["Snacks", val("snacks") || "None"], ["Sunday", method],
        [method === "Delivery" ? "Address" : "Pickup", method === "Delivery" ? (val("address") || "Add your address") : "328 North Park Dr"],
        ["Name", val("name") || "Add your name"], ["Notes", val("notes") || "None"]
      ];
      $("#sum-list").innerHTML = lines.map(function (l) { return "<li><span>" + esc(l[0]) + "</span><strong>" + esc(l[1]) + "</strong></li>"; }).join("");
      $("#addr-wrap").hidden = method !== "Delivery";
      var body = "Hi 210FIT! I'd like to order for " + W.label + ":\n" + lines.map(function (l) { return l[0] + ": " + l[1]; }).join("\n");
      $("#sms-btn").href = "sms:" + S.phone + "?&body=" + encodeURIComponent(body);
      $("#sms-text").value = body;
    }
    ob.addEventListener("input", upd); ob.addEventListener("change", upd); upd();
    var cp = $("#copy-order");
    if (cp) cp.addEventListener("click", function () {
      var t = $("#sms-text").value;
      (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { cp.textContent = "Copied"; }, function () { $("#sms-text").hidden = false; $("#sms-text").select(); cp.textContent = "Select and copy the text"; });
      setTimeout(function () { cp.textContent = "Copy order text"; }, 2500);
    });
  }
})();
