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

  /* areas dropdown */
  $$(".nav-dd").forEach(function (d) {
    var b = d.querySelector(".dd-btn");
    b.addEventListener("click", function (e) { e.stopPropagation(); var o = d.classList.toggle("open"); b.setAttribute("aria-expanded", o); });
    d.addEventListener("mouseleave", function () { if (window.innerWidth > 1020) { d.classList.remove("open"); b.setAttribute("aria-expanded", "false"); } });
    document.addEventListener("click", function (e) { if (!d.contains(e.target)) { d.classList.remove("open"); b.setAttribute("aria-expanded", "false"); } });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && d.classList.contains("open")) { d.classList.remove("open"); b.setAttribute("aria-expanded", "false"); b.focus(); } });
  });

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

  /* ---------- shop: cart, product pages, checkout ---------- */
  var P = window.PRODUCTS || [], SH = window.SHOP || { deliveryFee: 0 };
  var money = function (v) { return "$" + v.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ","); };
  var byId = function (id) { for (var i = 0; i < P.length; i++) if (P[i].id === id) return P[i]; return null; };
  var KEY = "210fit-cart", mem = [];
  function load() { try { var v = JSON.parse(localStorage.getItem(KEY) || "[]"); return Array.isArray(v) ? v : []; } catch (e) { return mem; } }
  function save(c) { mem = c; try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {} paint(); }
  function cart() { return load().filter(function (l) { return byId(l.id) && l.qty > 0; }); }
  function sub(c) { return c.reduce(function (s, l) { return s + byId(l.id).price * l.qty; }, 0); }
  function add(id, qty, opt) {
    var c = cart(), k = id + "|" + (opt || ""), hit = null;
    c.forEach(function (l) { if (l.id + "|" + (l.opt || "") === k) hit = l; });
    if (hit) hit.qty = Math.min(50, hit.qty + qty); else c.push({ id: id, qty: qty, opt: opt || "" });
    save(c); openCart(); toast("Added " + byId(id).name);
  }
  function setQty(i, q) { var c = cart(); if (!c[i]) return; if (q <= 0) c.splice(i, 1); else c[i].qty = Math.min(50, q); save(c); }
  function thumb(p) { return p.img ? '<img src="' + esc(p.img) + '" alt="" loading="lazy" onerror="this.remove()">' : ""; }

  var tEl = $("#toast"), tT;
  function toast(m) { if (!tEl) return; tEl.textContent = m; tEl.classList.add("on"); clearTimeout(tT); tT = setTimeout(function () { tEl.classList.remove("on"); }, 2200); }

  var drawer = $("#cart"), lastFocus = null;
  function openCart() { if (!drawer) return; lastFocus = document.activeElement; drawer.hidden = false; requestAnimationFrame(function () { drawer.classList.add("open"); }); var x = drawer.querySelector(".drawer-x"); if (x) x.focus(); }
  function closeCart() { if (!drawer) return; drawer.classList.remove("open"); setTimeout(function () { drawer.hidden = true; }, 220); if (lastFocus) lastFocus.focus(); }
  $$("[data-cart-open]").forEach(function (b) { b.addEventListener("click", openCart); });
  $$("[data-cart-close]").forEach(function (b) { b.addEventListener("click", closeCart); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && drawer && !drawer.hidden) closeCart(); });

  function paint() {
    var c = cart(), n = c.reduce(function (s, l) { return s + l.qty; }, 0);
    $$("[data-cart-count]").forEach(function (el) { el.textContent = n; el.hidden = !n; });
    $$("[data-cart-sub]").forEach(function (el) { el.textContent = money(sub(c)); });
    var box = $("#cart-lines"), foot = $("#cart-foot");
    if (box) {
      box.innerHTML = c.length ? c.map(function (l, i) {
        var p = byId(l.id);
        return '<div class="cl"><div class="cl-img">' + thumb(p) + '</div><div class="cl-txt"><strong>' + esc(p.name) + '</strong><span>' + esc([p.sub, l.opt].filter(Boolean).join(", ")) + '</span>' +
          '<div class="cl-qty"><button type="button" data-q="' + i + '" data-d="-1" aria-label="Decrease ' + esc(p.name) + '">&minus;</button><output>' + l.qty + '</output><button type="button" data-q="' + i + '" data-d="1" aria-label="Increase ' + esc(p.name) + '">+</button>' +
          '<button type="button" class="cl-rm" data-rm="' + i + '">Remove</button></div></div><div class="cl-price tnum">' + money(p.price * l.qty) + '</div></div>';
      }).join("") : '<div class="cart-empty"><p>Your cart is empty.</p><a href="order.html" class="btn btn-go">Shop meal plans</a></div>';
      if (foot) foot.hidden = !c.length;
    }
    if ($("#co-form")) paintCheckout();
  }
  document.addEventListener("click", function (e) {
    var t = e.target.closest ? e.target.closest("[data-q],[data-rm],[data-add]") : null; if (!t) return;
    if (t.hasAttribute("data-add")) { add(t.getAttribute("data-add"), 1, ""); return; }
    var c = cart();
    if (t.hasAttribute("data-rm")) setQty(+t.getAttribute("data-rm"), 0);
    else { var i = +t.getAttribute("data-q"); if (c[i]) setQty(i, c[i].qty + (+t.getAttribute("data-d"))); }
  });

  /* steppers (product page) */
  $$(".stepper").forEach(function (st) {
    var o = st.querySelector("output"), mn = +st.getAttribute("data-min") || 1, mx = +st.getAttribute("data-max") || 20;
    st.querySelector("[data-dec]").addEventListener("click", function () { o.value = Math.max(mn, +o.value - 1); });
    st.querySelector("[data-inc]").addEventListener("click", function () { o.value = Math.min(mx, +o.value + 1); });
  });
  var pf = $("[data-product]");
  if (pf) pf.querySelector("[data-add-form]").addEventListener("click", function () {
    var op = pf.querySelector('input[name="opt"]:checked');
    add(pf.getAttribute("data-product"), +pf.querySelector('output[name="qty"]').value, op ? op.value : "");
  });

  /* the Sunday this order is for */
  (function () {
    var n = central(), daysToSun = (7 - n.wd) % 7, past = (n.wd === S.cutoffDay && n.h >= S.cutoffHour) || n.wd === 0;
    if (n.wd === 0) daysToSun = 7; if (past && n.wd === S.cutoffDay) daysToSun += 7;
    var d = new Date(Date.now() + daysToSun * 864e5);
    var lbl = "Sunday, " + d.toLocaleDateString("en-US", { month: "long", day: "numeric", timeZone: "America/Chicago" });
    $$("[data-sunday]").forEach(function (el) { el.textContent = lbl; });
    window.__sunday = lbl;
  })();

  /* checkout */
  var form = $("#co-form");
  function method() { var m = form.querySelector('input[name="method"]:checked'); return m ? m.value : "pickup"; }
  function totals() {
    var c = cart(), s = sub(c), del = method() === "delivery";
    var hasBag = c.some(function (l) { return l.id === SH.thermoBagId; });
    var bag = del && form.firstdel.checked && !hasBag ? 5 : 0, fee = del ? SH.deliveryFee : 0;
    return { c: c, s: s, fee: fee, bag: bag, t: s + fee + bag };
  }
  function paintCheckout() {
    var T = totals(), empty = !T.c.length;
    $("#co-empty").hidden = !empty; $("#co-grid").hidden = empty;
    $("#co-lines").innerHTML = T.c.map(function (l) {
      var p = byId(l.id);
      return '<li><span class="cs-img">' + thumb(p) + '<b>' + l.qty + '</b></span><span class="cs-txt"><strong>' + esc(p.name) + '</strong><em>' + esc([p.sub, l.opt].filter(Boolean).join(", ")) + '</em></span><span class="tnum">' + money(p.price * l.qty) + '</span></li>';
    }).join("");
    $$("[data-sub]").forEach(function (el) { el.textContent = money(T.s); });
    $$("[data-del]").forEach(function (el) { el.textContent = T.fee ? money(T.fee) : "Free"; });
    $$("[data-bag-row]").forEach(function (el) { el.hidden = !T.bag; });
    $$("[data-total]").forEach(function (el) { el.textContent = money(T.t); });
    $$("[data-del-fee]").forEach(function (el) { el.textContent = money(SH.deliveryFee); });
    $("#addr").hidden = method() !== "delivery";
  }
  if (form) {
    form.addEventListener("change", paintCheckout); form.addEventListener("input", function (e) { if (e.target.name === "zip") e.target.value = e.target.value.replace(/\D/g, ""); });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var need = ["first", "last", "email", "phone"].concat(method() === "delivery" ? ["street", "zip"] : []), bad = [];
      $$("input", form).forEach(function (i) { i.removeAttribute("aria-invalid"); });
      need.forEach(function (n) { var i = form.elements[n]; if (!i.value.trim() || (n === "email" && !/^\S+@\S+\.\S+$/.test(i.value)) || (n === "zip" && i.value.length !== 5)) { bad.push(i); i.setAttribute("aria-invalid", "true"); } });
      var err = $("#co-err");
      if (bad.length) { err.textContent = "Fill in the highlighted fields to place your order."; err.hidden = false; bad[0].focus(); return; }
      err.hidden = true;
      var T = totals(), no = "210-" + Math.floor(1000 + Math.random() * 9000), del = method() === "delivery", f = form.elements;
      var where = del ? "Delivery to " + f.street.value + ", " + f.city.value + " " + f.zip.value + ", between 2:30 and 6:00 PM" : "Curbside pickup at 328 North Park Drive, 1:00 to 2:30 PM";
      $("#co-main").hidden = true;
      var done = $("#co-done");
      done.innerHTML = '<div class="done"><div class="done-mark" aria-hidden="true">&#10003;</div><h1>Order placed</h1>' +
        '<p class="lede">Thanks, ' + esc(f.first.value) + '. Your order <strong>#' + no + '</strong> is in for <strong>' + esc(window.__sunday) + '</strong>. We\'ll text ' + esc(f.phone.value) + ' when it\'s ready.</p>' +
        '<p class="demo-note">Demo order. Nothing was charged and no order was sent.</p>' +
        '<div class="done-grid"><div><h2>' + (del ? "Delivery" : "Pickup") + '</h2><p>' + esc(where) + '</p>' + (f.notes.value ? '<h2>Your notes</h2><p>' + esc(f.notes.value) + '</p>' : "") + '</div>' +
        '<div class="co-sum"><h2>Order #' + no + '</h2><ul>' + T.c.map(function (l) { var p = byId(l.id); return '<li><span class="cs-txt"><strong>' + l.qty + ' &times; ' + esc(p.name) + '</strong><em>' + esc([p.sub, l.opt].filter(Boolean).join(", ")) + '</em></span><span class="tnum">' + money(p.price * l.qty) + '</span></li>'; }).join("") + '</ul>' +
        '<dl class="co-tot tnum"><dt>Subtotal</dt><dd>' + money(T.s) + '</dd><dt>Delivery</dt><dd>' + (T.fee ? money(T.fee) : "Free") + '</dd>' + (T.bag ? '<dt>Thermo bag</dt><dd>$5.00</dd>' : "") + '<dt class="grand">Total</dt><dd class="grand">' + money(T.t) + '</dd></dl></div></div>' +
        '<div class="btns" style="margin-top:28px"><a href="index.html" class="btn btn-go">Back to home</a><a href="menu.html" class="btn btn-ghost">See this week\'s menu</a></div></div>';
      done.hidden = false; save([]); window.scrollTo(0, 0);
      var h = done.querySelector("h1"); if (h) { h.tabIndex = -1; h.focus(); }
    });
  }
  paint();
})();
