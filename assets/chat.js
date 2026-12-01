/* 210FIT kitchen assistant (demo). Rule-based: answers from settings.js and products.js. */
(function () {
  var W = window.WEEK || {}, S = window.SITE || {}, P = window.PRODUCTS || [];
  var AREAS = [
    ["San Antonio", "san-antonio"], ["Alamo Heights", "alamo-heights"], ["The Dominion", "dominion"], ["Helotes", "helotes"],
    ["Fair Oaks Ranch", "fair-oaks-ranch"], ["Live Oak", "live-oak"], ["Universal City", "universal-city"], ["Schertz", "schertz"]
  ];
  var PHONE = "(210) 303-4335", TEL = "tel:" + (S.phone || "+12103034335");
  var byId = function (id) { for (var i = 0; i < P.length; i++) if (P[i].id === id) return P[i]; return null; };
  var money = function (v) { return "$" + v.toFixed(2); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };

  function cutoff() {
    var now = new Date(), d = new Date(now), day = S.cutoffDay == null ? 6 : S.cutoffDay, hr = S.cutoffHour == null ? 18 : S.cutoffHour;
    d.setHours(hr, 0, 0, 0); d.setDate(d.getDate() + ((day - d.getDay() + 7) % 7));
    if (d <= now) d.setDate(d.getDate() + 7);
    var ms = d - now, days = Math.floor(ms / 864e5), hrs = Math.floor(ms % 864e5 / 36e5);
    return (days ? days + (days === 1 ? " day " : " days ") : "") + hrs + (hrs === 1 ? " hour" : " hours");
  }

  /* ---------- build the widget ---------- */
  var root = document.createElement("div");
  root.className = "fc";
  root.innerHTML =
    '<div class="fc-tease" hidden><button type="button" class="fc-tease-x" aria-label="Dismiss">&times;</button><p><strong>Not sure where to start?</strong> Tell me your goal and I\'ll match you to a plan.</p></div>' +
    '<button type="button" class="fc-btn" aria-expanded="false" aria-controls="fc-panel" aria-label="Chat with 210FIT">' +
      '<span class="fc-av"><img src="assets/logo.webp" alt="" width="60" height="39"><i></i></span>' +
      '<span class="fc-lbl"><b>Questions?</b><small>Chat with us</small></span>' +
      '<svg class="fc-close-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.8" stroke-linecap="square"/></svg></button>' +
    '<section class="fc-panel" id="fc-panel" role="dialog" aria-label="210FIT kitchen assistant" hidden>' +
      '<header class="fc-head"><img src="assets/logo.webp" alt="" width="64" height="41"><div><h2>The 210FIT Kitchen</h2><p><i></i>Answers in seconds, any time</p></div>' +
      '<button type="button" class="fc-x" aria-label="Close chat">&times;</button></header>' +
      '<div class="fc-log" aria-live="polite"></div>' +
      '<form class="fc-form"><label class="sr-only" for="fc-in">Message</label><input id="fc-in" autocomplete="off" placeholder="Ask about sizes, delivery, the menu..."><button type="submit" aria-label="Send"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="square"/></svg></button></form>' +
      '<p class="fc-foot">Demo assistant. Powered by JRNEE Technologies</p>' +
    '</section>';
  document.body.appendChild(root);

  var btn = root.querySelector(".fc-btn"), panel = root.querySelector(".fc-panel"), log = root.querySelector(".fc-log"),
      form = root.querySelector(".fc-form"), input = root.querySelector("#fc-in"), tease = root.querySelector(".fc-tease"), started = false;

  function open() {
    tease.hidden = true; panel.hidden = false; btn.setAttribute("aria-expanded", "true"); root.classList.add("on");
    if (!started) { started = true; hello(); }
    setTimeout(function () { input.focus(); }, 50);
    try { sessionStorage.setItem("fc-seen", "1"); } catch (e) {}
  }
  function close() { panel.hidden = true; btn.setAttribute("aria-expanded", "false"); root.classList.remove("on"); btn.focus(); }
  btn.addEventListener("click", function () { panel.hidden ? open() : close(); });
  root.querySelector(".fc-x").addEventListener("click", close);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !panel.hidden) close(); });
  tease.querySelector(".fc-tease-x").addEventListener("click", function () { tease.hidden = true; try { sessionStorage.setItem("fc-seen", "1"); } catch (e) {} });
  tease.querySelector("p").addEventListener("click", open);
  var seen = false; try { seen = !!sessionStorage.getItem("fc-seen"); } catch (e) {}

  /* show the launcher once the visitor has scrolled about a screen and a half */
  root.classList.add("fc-wait");
  function reveal() {
    if (!root.classList.contains("fc-wait")) return;
    root.classList.remove("fc-wait");
    window.removeEventListener("scroll", check);
    if (!seen && !/checkout|thank-you/.test(location.pathname)) setTimeout(function () { if (panel.hidden) tease.hidden = false; }, 4000);
  }
  function check() {
    var max = document.documentElement.scrollHeight - innerHeight;
    var need = Math.min(innerHeight * 1.5, max * 0.85);
    if (scrollY >= need) reveal();
  }
  window.addEventListener("scroll", check, { passive: true });
  /* pages too short to scroll that far still get the launcher */
  setTimeout(function () { if (document.documentElement.scrollHeight - innerHeight < innerHeight * 0.5) reveal(); }, 1500);

  /* ---------- messages ---------- */
  function scroll() { log.scrollTop = log.scrollHeight; }
  function me(t) { var d = document.createElement("div"); d.className = "fc-m me"; d.textContent = t; log.appendChild(d); scroll(); }
  function bot(html, chips, delay) {
    var dots = document.createElement("div"); dots.className = "fc-m bot typing"; dots.innerHTML = "<i></i><i></i><i></i>"; log.appendChild(dots); scroll();
    setTimeout(function () {
      dots.remove();
      var d = document.createElement("div"); d.className = "fc-m bot"; d.innerHTML = html; log.appendChild(d);
      if (chips && chips.length) {
        var c = document.createElement("div"); c.className = "fc-chips";
        chips.forEach(function (ch) { var b = document.createElement("button"); b.type = "button"; b.textContent = ch; b.addEventListener("click", function () { c.remove(); ask(ch); }); c.appendChild(b); });
        log.appendChild(c);
      }
      scroll();
    }, delay || 650);
  }
  var MAIN = ["Help me pick a size", "What's cooking this week?", "Do you deliver to me?", "When do orders close?"];

  function hello() {
    bot("Hey, welcome to 210FIT. I can match you to the right portion size, check if we deliver to you, or tell you what's cooking this week.<br><br>What are you working toward?",
      ["Lose fat", "Build muscle", "Fuel my training", "Just eat clean"], 500);
  }

  function plan(id, why) {
    var p = byId(id); if (!p) return "";
    return '<div class="fc-card"><strong>' + esc(p.name) + '</strong><span>' + esc(p.sub) + ' &middot; ' + money(p.price) + '</span><p>' + why + '</p>' +
      '<div class="fc-act"><button type="button" class="fc-add" data-add="' + id + '">Add to cart</button><a href="product-' + id + '.html">Details</a></div></div>';
  }

  var RULES = [
    [/\blose\b|\bfat\b|\bcut|weight|slim|\blean\b|diet|calorie/, function () {
      bot("Lean Fit is built for that. 4 oz of clean protein and portion-controlled sides, around 382 calories a meal." + plan("lean-fit-meals", "Most people cutting start here. Add breakfasts later with a combo."),
        ["What else comes with it?", "Do you deliver to me?", "When do orders close?"]);
    }],
    [/muscle|bulk|gain|mass|size up|big|silverback/, function () {
      bot("Go Silverback. It averages 62g of protein and about 625 calories a meal, made for putting on size." + plan("silverback-fit-meals", "Comes with a free order of Protein Energy Bites."),
        ["Show me the 7-meal plan", "Do you deliver to me?", "When do orders close?"]);
    }],
    [/train|athlet|perform|gym|workout|lift|run|sport|fuel/, function () {
      bot("Athletic Fit is our most ordered size. 6 oz of protein with balanced carbs for people who train." + plan("athletic-fit-meals", "Want breakfasts and snacks too? The Power Deluxe covers the whole week."),
        ["Show me combos", "Do you deliver to me?", "When do orders close?"]);
    }],
    [/clean|healthy|busy|easy|maintain|normal|general/, function () {
      bot("Athletic Fit is the everyday sweet spot. If you'd rather keep portions lighter, Lean Fit is the smaller size." + plan("athletic-fit-meals", "5 meals, one of each dish on this week's menu."),
        ["Compare the sizes", "What's cooking this week?", "Do you deliver to me?"]);
    }],
    [/7|seven|weekly plan|whole week|weekend/, function () {
      bot("The 7-meal plans add 2 extra meals for the weekend. We pick the extras, or you tell us at checkout." +
        plan("athletic-fit-weekly", "") + plan("silverback-fit-weekly", ""), ["Help me pick a size", "When do orders close?"]);
    }],
    [/see every combo|all combo|shop|everything/, function () { bot('Here\'s the full shop with every plan, combo and extra: <a href="order.html">Open the shop</a>', MAIN); }],
    [/combo|breakfast|snack|deluxe|bundle|family/, function () {
      bot("Combos add breakfasts and snacks so the whole day is covered. Our most popular:" +
        plan("lean-power-deluxe", "10 Lean Fit meals, 5 breakfasts, 5 snacks.") + plan("athletic-power-deluxe", "10 Athletic Fit meals, 5 breakfasts, 5 snacks."),
        ["See every combo", "Help me pick a size"]);
    }],
    [/compare|size|portion|which|\bpick\b|differen|right for me/, function () {
      bot('<b>Lean Fit</b> 4 oz protein, for fat loss<br><b>Athletic Fit</b> 6 oz protein, for training<br><b>Silverback Fit</b> about 62g protein, for building size<br><br>What\'s your goal?',
        ["Lose fat", "Fuel my training", "Build muscle"]);
    }],
    [/menu|cooking|this week|dish|meals this|eat this|food/, function () {
      var m = (W.performance || []).map(function (x) { return "<li>" + esc(x.name) + (x.isNew ? ' <em>New</em>' : "") + "</li>"; }).join("");
      bot((W.label ? "<b>" + esc(W.label) + "</b>" : "This week") + "<ul>" + m + '</ul>Every plan comes with one of each. <a href="menu.html">See the full menu with macros</a>',
        ["Help me pick a size", "When do orders close?"]);
    }],
    [/pickup|pick up|curbside|location|address|where are you/, function () {
      bot("Curbside pickup is Sundays 1 to 2:30 PM at 328 North Park Drive, San Antonio. Delivery runs 2:30 to 6 PM.", ["Do you deliver to me?", "When do orders close?"]);
    }],
    [/deliver|area|zip|near|my city|come to|ship/, function () {
      bot("We deliver Sundays from 2:30 to 6 PM. Which city are you in?", AREAS.map(function (a) { return a[0]; }).slice(0, 6).concat(["Somewhere else"]));
    }],
    [/somewhere else|other city|not listed/, function () {
      bot('We may still reach you. Call or text us at <a href="' + TEL + '">' + PHONE + '</a>, or grab curbside pickup Sundays 1 to 2:30 PM at 328 North Park Drive.', MAIN);
    }],
    [/close|cutoff|deadline|when.*order|order by|last day|too late/, function () {
      bot("Orders for this Sunday close <b>" + esc(S.cutoffText || "Saturday at 6 PM") + "</b>. That's " + cutoff() + " from now. Meals are cooked fresh Sunday morning.", ["Help me pick a size", "Pickup or delivery?"]);
    }],
    [/allerg|gluten|dairy|nut|vegan|vegetarian|fish|pescat|substitut|swap/, function () {
      bot('List any allergies in the notes at checkout and the kitchen will work around them. Every set includes 1 free swap. Eat fish? Try the ' + '<a href="product-pescatarian-fit.html">Pescatarian Fit set</a>.', MAIN);
    }],
    [/price|cost|how much|cheap|expensive|\$/, function () {
      bot("Meal plans start at " + money(byId("pescatarian-fit") ? byId("pescatarian-fit").price : 49.95) + " for 5 meals. Lean Fit is " + money(byId("lean-fit-meals").price) + ", Athletic Fit " + money(byId("athletic-fit-meals").price) + ' and Silverback ' + money(byId("silverback-fit-meals").price) + '. <a href="order.html">See every price</a>', ["Help me pick a size", "Show me combos"]);
    }],
    [/what else|comes with|include/, function () {
      bot("Every set has one of each dish on this week's menu, macros on every meal, and 1 free swap. Delivery comes in insulated bags with ice packs.", ["Show me combos", "When do orders close?"]);
    }],
    [/human|person|call|phone|talk|text|contact|help/, function () {
      bot('You can reach the 210FIT team at <a href="' + TEL + '">' + PHONE + '</a>, or use the <a href="contact.html">contact page</a>.', MAIN);
    }],
    [/^(hi|hey|hello|yo|sup|what'?s up)/, function () { bot("Hey! What can I help you find?", MAIN); }],
    [/thank|thanks|thx|appreciate/, function () { bot("Anytime. Eat good this week.", MAIN); }]
  ];

  function ask(t) {
    me(t);
    var q = t.toLowerCase().trim();
    for (var i = 0; i < AREAS.length; i++) {
      if (q.indexOf(AREAS[i][0].toLowerCase().replace("the ", "")) > -1) {
        var a = AREAS[i];
        bot("Yes, we deliver to " + esc(a[0]) + " every Sunday from 2:30 to 6 PM. First delivery has a one-time $5 fee for insulated bags. " +
          '<a href="meal-prep-' + a[1] + '.html">Meal prep in ' + esc(a[0]) + '</a>', ["Help me pick a size", "When do orders close?"]);
        return;
      }
    }
    for (var j = 0; j < RULES.length; j++) if (RULES[j][0].test(q)) { RULES[j][1](); return; }
    bot("Good question. I'm best with sizes, the menu, delivery and order times. For anything else the team can help at " +
      '<a href="' + TEL + '">' + PHONE + '</a>.', MAIN);
  }

  form.addEventListener("submit", function (e) { e.preventDefault(); var t = input.value.trim(); if (!t) return; input.value = ""; ask(t); });
  log.addEventListener("click", function (e) { if (e.target.closest && e.target.closest(".fc-add")) setTimeout(close, 150); });
})();
