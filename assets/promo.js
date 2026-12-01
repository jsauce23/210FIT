/* 210FIT first-order offer (demo). Opens once, 15 seconds after the visitor starts scrolling. Nothing is sent anywhere. */
(function () {
  if (/checkout|thank-you/.test(location.pathname)) return;
  var KEY = "210fit-promo";
  try { if (localStorage.getItem(KEY)) return; } catch (e) {}
  var CODE = "FIT10", timer = null, shown = false, lastFocus = null;

  function start() {
    window.removeEventListener("scroll", start);
    timer = setTimeout(tryShow, 15000);
  }
  window.addEventListener("scroll", start, { passive: true });

  function busy() {
    var chat = document.querySelector(".fc-panel"), cart = document.getElementById("cart");
    return (chat && !chat.hidden) || (cart && !cart.hidden);
  }
  function tryShow() { if (shown) return; if (busy()) { timer = setTimeout(tryShow, 5000); return; } show(); }

  function show() {
    shown = true; lastFocus = document.activeElement;
    var m = document.createElement("div");
    m.className = "promo";
    m.innerHTML =
      '<div class="promo-bg" data-close></div>' +
      '<div class="promo-box" role="dialog" aria-modal="true" aria-labelledby="promo-h">' +
        '<button type="button" class="promo-x" data-close aria-label="Close">&times;</button>' +
        '<div class="promo-img"><img src="assets/meals/sweet-chili-chicken.webp" alt="Sweet chili chicken over jasmine rice"><span class="promo-tag">First order</span></div>' +
        '<div class="promo-body">' +
          '<img class="promo-logo" src="assets/logo.webp" alt="210FIT Prep Meals" width="120" height="77">' +
          '<h2 id="promo-h"><span>10% off</span>your first week</h2>' +
          '<p class="promo-sub">Join the 210FIT list. Get the new menu every week before anyone else, plus member-only deals.</p>' +
          '<form class="promo-form" novalidate><label class="sr-only" for="promo-email">Email address</label>' +
            '<input id="promo-email" type="email" autocomplete="email" placeholder="you@email.com" required>' +
            '<button type="submit">Unlock 10%</button></form>' +
          '<p class="promo-err" role="alert"></p>' +
          '<button type="button" class="promo-no" data-close>No thanks, I\'ll pay full price</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(m);
    requestAnimationFrame(function () { m.classList.add("on"); });
    var box = m.querySelector(".promo-box"), input = m.querySelector("#promo-email");
    setTimeout(function () { input.focus({ preventScroll: true }); }, 250);

    function close() {
      m.classList.remove("on"); setTimeout(function () { m.remove(); }, 250);
      document.removeEventListener("keydown", keys);
      try { localStorage.setItem(KEY, "1"); } catch (e) {}
      if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    }
    function keys(e) {
      if (e.key === "Escape") close();
      if (e.key === "Tab") {
        var f = [].slice.call(box.querySelectorAll("button,input,a")).filter(function (x) { return x.offsetParent !== null; });
        if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
    }
    document.addEventListener("keydown", keys);
    m.addEventListener("click", function (e) { if (e.target.closest("[data-close]")) close(); });

    m.querySelector(".promo-form").addEventListener("submit", function (e) {
      e.preventDefault();
      var v = input.value.trim(), err = m.querySelector(".promo-err");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { err.textContent = "Enter a valid email so we can send your code."; input.focus(); return; }
      try { localStorage.setItem(KEY, "1"); } catch (x) {}
      m.querySelector(".promo-body").innerHTML =
        '<img class="promo-logo" src="assets/logo.webp" alt="210FIT Prep Meals" width="120" height="77">' +
        '<h2 id="promo-h"><span>You\'re in.</span>Here\'s your code</h2>' +
        '<button type="button" class="promo-code" aria-label="Copy code ' + CODE + '">' + CODE + '<small>Tap to copy</small></button>' +
        '<p class="promo-sub">Enter it at checkout for 10% off your first week. We\'ll send next week\'s menu to your inbox too.</p>' +
        '<a class="promo-go" href="order.html">Start my order</a>';
      var c = m.querySelector(".promo-code");
      c.addEventListener("click", function () {
        try { navigator.clipboard.writeText(CODE); } catch (x) {}
        c.querySelector("small").textContent = "Copied";
      });
      m.querySelector(".promo-go").focus();
    });
  }
})();
