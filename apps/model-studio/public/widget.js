/*! BuildMate assistant loader */
(function (w, d) {
  if (w.BuildMate && w.BuildMate._v) return;
  var S = d.currentScript || d.querySelector('script[src*="widget.js"][data-store]');
  if (!S) return;
  var A = S.dataset, slug = A.store, key = A.key || "";
  var base = new URL(S.src, location.href).origin;
  var APPV = "__BM_APP_VERSION__";
  var pos = A.position === "left" ? "left" : "right";
  var test = /[?&]bm_test=1/.test(location.search);
  var q = [], cfg = null, app = null, appP = null, consent = null, eph = "", variant = "", launcher = null, warmed = 0, shown = 0;
  var prior = (w.BuildMate && w.BuildMate.q) || [];

  function rid(p) {
    var a = new Uint8Array(10), s = p;
    (w.crypto || w.msCrypto).getRandomValues(a);
    for (var i = 0; i < a.length; i++) s += (a[i] % 36).toString(36);
    return s;
  }
  function ck(n) { var m = d.cookie.match("(?:^|; )" + n + "=([^;]*)"); return m ? decodeURIComponent(m[1]) : ""; }
  function setck(n, v, sec) {
    d.cookie = n + "=" + v + ";path=/;max-age=" + sec + ";SameSite=Lax" + (location.protocol == "https:" ? ";Secure" : "");
    try { sec ? localStorage.setItem(n, v) : localStorage.removeItem(n); } catch (e) {}
  }
  function ls(n) { try { return localStorage.getItem(n) || ""; } catch (e) { return ""; } }
  function ids() {
    if (consent !== true) return { sid: eph || (eph = rid("eph-")), vid: "" };
    var vid = ck("_bm_vid") || ls("_bm_vid") || rid("v");
    var sid = ck("_bm_sid"), m;
    if (!sid) sid = (m = location.search.match(/[?&]bm_sid=([\w-]{4,64})/)) ? m[1] : rid(test ? "test-" : "s");
    setck("_bm_vid", vid, 31536000);
    setck("_bm_sid", sid, 1800); // 30-minute rolling session
    return { sid: sid, vid: vid };
  }
  function device() {
    var wd = w.innerWidth || 1024, mob = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent);
    return mob ? (wd >= 700 ? "tablet" : "mobile") : wd < 700 ? "mobile" : "desktop";
  }
  function utm() {
    var o = {}, p = new URLSearchParams(location.search);
    ["source", "medium", "campaign", "term", "content"].forEach(function (k) { var v = p.get("utm_" + k); if (v) o["utm_" + k] = v.slice(0, 80); });
    return o;
  }
  function ctx() {
    var i = ids();
    return { site_key: key, bm_sid: i.sid, bm_vid: i.vid, page_url: location.href, referrer: d.referrer, utm: utm(), device: device(), source: "widget", consent: consent === true, variant: variant || undefined };
  }
  function flush() {
    if (consent !== true || !q.length) return;
    var body = JSON.stringify({ site_key: key, slug: slug, ctx: ctx(), events: q.splice(0, 50) }), url = base + "/api/t";
    try { if (navigator.sendBeacon && navigator.sendBeacon(url, new Blob([body], { type: "text/plain" }))) return; } catch (e) {}
    fetch(url, { method: "POST", body: body, keepalive: true, headers: { "Content-Type": "text/plain" } }).catch(function () {});
  }
  function track(type, props) {
    if (consent === false || (cfg && cfg.enabled === false)) return;
    q.push({ type: String(type), ts: new Date().toISOString(), props: props || {} });
    if (q.length > 100) q.splice(0, q.length - 100);
    if (/^(purchase|checkout_started|checkout_click|add_to_cart|product_click)$/.test(type) || q.length >= 20) flush();
  }
  function setConsent(v) {
    var was = consent;
    consent = !!v;
    if (!consent) {
      q.length = 0;
      if (ck("_bm_sid") || ck("_bm_vid")) { setck("_bm_sid", "", 0); setck("_bm_vid", "", 0); }
    } else {
      if (was !== true) ids();
      flush();
    }
    decide();
  }
  function shopifyConsent() {
    var Sh = w.Shopify, cp = Sh && Sh.customerPrivacy;
    d.addEventListener("visitorConsentCollected", function (e) { setConsent(!!(e.detail && e.detail.analyticsAllowed)); });
    if (cp && cp.analyticsProcessingAllowed) return setConsent(cp.analyticsProcessingAllowed());
    if (Sh && Sh.loadFeatures) {
      try {
        return Sh.loadFeatures([{ name: "consent-tracking-api", version: "0.1" }], function (err) {
          var c2 = Sh.customerPrivacy;
          setConsent(err || !c2 || !c2.analyticsProcessingAllowed ? true : c2.analyticsProcessingAllowed());
        });
      } catch (e) {}
    }
    setConsent(true);
  }
  function bucket(vid) {
    for (var h = 0, i = 0; i < vid.length; i++) h = (h * 31 + vid.charCodeAt(i)) >>> 0;
    return h % 100;
  }
  // Staged rollout: visitors outside rollout_pct are a holdout (tracked, no launcher) for conversion-lift measurement.
  function decide() {
    if (!cfg) return;
    if (!variant && consent !== null) {
      var pct = cfg.rollout_pct == null ? 100 : +cfg.rollout_pct, vid = consent === true ? ids().vid : "";
      variant = vid && bucket(vid) >= pct ? "holdout" : "widget";
      if (variant == "widget") showLauncher();
    }
    if (variant) autoTrack();
  }
  function warm() {
    if (warmed++) return;
    fetch(base + "/api/widget/warm/" + slug, { mode: "cors" }).catch(function () {});
  }
  function loadApp() {
    warm();
    return appP || (appP = new Promise(function (res, rej) {
      var s = d.createElement("script");
      s.src = base + "/widget-app.js?v=" + APPV;
      s.async = true;
      s.onload = function () {
        try {
          app = w.__BuildMateApp.mount({
            base: base, slug: slug, cfg: cfg, position: pos, accent: A.accent || cfg.accent,
            font: getComputedStyle(d.body).fontFamily, track: track, ctx: ctx, ids: ids,
            onClose: function () { close(true); }
          });
          res(app);
        } catch (e) { rej(e); }
      };
      s.onerror = rej;
      d.head.appendChild(s);
    }));
  }
  function open() {
    if (!cfg || cfg.enabled === false || variant == "holdout") return;
    loadApp().then(function (a) {
      if (launcher) launcher.style.display = "none";
      a.open();
      track("widget_open", { mode: cfg.mode, page: location.pathname });
    });
  }
  function close(fromApp) {
    if (app && !fromApp) app.close();
    if (launcher) launcher.style.display = "";
    track("widget_close", {});
  }
  function showLauncher() {
    if (launcher || shown++) return;
    var ac = A.accent || cfg.accent || "#222", h = d.createElement("buildmate-launcher"), r = h.attachShadow({ mode: "open" });
    h.style.cssText = "all:initial;position:fixed;z-index:2147483000;bottom:20px;" + pos + ":20px";
    r.innerHTML = "<style>button{all:initial;box-sizing:border-box;cursor:pointer;display:flex;align-items:center;gap:10px;padding:12px 20px 12px 14px;border-radius:999px;background:" + ac +
      ";color:#fff;font:600 15px/1.2 " + getComputedStyle(d.body).fontFamily.replace(/[<>;{}]/g, "") +
      ";box-shadow:0 10px 30px -6px rgba(0,0,0,.35),0 2px 6px rgba(0,0,0,.12);transition:transform .25s cubic-bezier(.2,.9,.3,1.3)}button:hover{transform:translateY(-3px)}button:focus-visible{outline:2px solid #111;outline-offset:3px}" +
      "i{width:30px;height:30px;border-radius:50%;background:rgba(255,255,255,.2);display:grid;place-items:center}svg{width:17px;height:17px}@media(max-width:640px){span{display:none}button{padding:12px}}</style>" +
      '<button type="button"><i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 17l.8 2.2L22 20l-2.2.8L19 23l-.8-2.2L16 20l2.2-.8z"/></svg></i><span></span></button>';
    var b = r.querySelector("button");
    r.querySelector("span").textContent = cfg.launcher_label || "Ask our assistant";
    b.setAttribute("aria-label", cfg.launcher_label || "Open shopping assistant");
    b.onmouseenter = b.onfocus = function () { loadApp(); };
    b.onclick = open;
    d.body.appendChild(h);
    launcher = h;
    if (A.open === "true") open();
  }
  var tracked = 0;
  function autoTrack() {
    if (tracked++) return;
    track("widget_loaded", { mode: cfg.mode, variant: variant });
    track("page_view", { url: location.href, path: location.pathname, title: d.title.slice(0, 140), referrer: d.referrer, vw: w.innerWidth, vh: w.innerHeight, device: device() });
    var m = w.ShopifyAnalytics && w.ShopifyAnalytics.meta;
    if (m && m.page && m.page.pageType === "product" && m.product)
      track("product_view", { product_id: String(m.product.id), title: ((m.product.variants || [])[0] || {}).name || "", source: "widget" });
  }

  w.BuildMate = {
    _v: 1,
    open: open,
    close: function () { close(false); },
    track: track,
    setConsent: setConsent,
    flush: flush,
    state: function () { return { consent: consent, variant: variant, enabled: !!(cfg && cfg.enabled !== false), ids: consent === true ? ids() : null }; }
  };
  setInterval(flush, 10000);
  d.addEventListener("visibilitychange", function () { if (d.visibilityState === "hidden") flush(); });
  w.addEventListener("pagehide", flush);

  fetch(base + "/api/widget/config/" + slug + "?key=" + encodeURIComponent(key))
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (c) {
      if (!c || c.enabled === false) { q.length = 0; return; } // kill switch: mount nothing, track nothing
      cfg = c;
      if (A.consent === "required") { if (consent === null) setTimeout(function () { if (consent === null) { variant = "widget"; showLauncher(); autoTrack(); } }, 2000); }
      else if (w.Shopify) shopifyConsent();
      else setConsent(true);
      decide();
      prior.forEach(function (a) { try { w.BuildMate[a[0]].apply(null, [].slice.call(a, 1)); } catch (e) {} });
      w.dispatchEvent(new Event("buildmate:ready"));
    })
    .catch(function () {});
})(window, document);
