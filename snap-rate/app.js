/* SnapRate v2 — app.js
   가격표 사진 → 금액 인식(parse.js) → 세금·팁·할인 → 실시간 환율 환산
   환율: open.er-api.com (연결 시 갱신, localStorage 캐시, 내장 기본값) */
(function () {
  "use strict";

  var P = window.SRParse || {};
  var DICT = (window.I18N && window.I18N.strings) || { en: {} };
  var LANGS = (window.I18N && window.I18N.langs) || [{ code: "en", name: "English", dir: "ltr" }];

  var $ = function (id) { return document.getElementById(id); };
  function t(key) {
    var d = DICT[state.lang] || {};
    return d[key] || DICT.en[key] || key;
  }

  /* ── 통화 ─────────────────────────────── */
  var CUR = [
    ["KRW", "🇰🇷"], ["USD", "🇺🇸"], ["JPY", "🇯🇵"], ["CNY", "🇨🇳"], ["TWD", "🇹🇼"], ["EUR", "🇪🇺"],
    ["THB", "🇹🇭"], ["VND", "🇻🇳"], ["SGD", "🇸🇬"], ["GBP", "🇬🇧"], ["AUD", "🇦🇺"], ["CAD", "🇨🇦"],
    ["HKD", "🇭🇰"], ["PHP", "🇵🇭"], ["MYR", "🇲🇾"], ["IDR", "🇮🇩"], ["CHF", "🇨🇭"], ["NZD", "🇳🇿"],
    ["INR", "🇮🇳"], ["AED", "🇦🇪"], ["TRY", "🇹🇷"], ["MXN", "🇲🇽"], ["BRL", "🇧🇷"], ["ZAR", "🇿🇦"],
    ["SEK", "🇸🇪"], ["NOK", "🇳🇴"], ["DKK", "🇩🇰"], ["PLN", "🇵🇱"], ["CZK", "🇨🇿"], ["HUF", "🇭🇺"],
    ["RON", "🇷🇴"], ["BGN", "🇧🇬"], ["ILS", "🇮🇱"], ["SAR", "🇸🇦"], ["QAR", "🇶🇦"], ["RUB", "🇷🇺"],
    ["KHR", "🇰🇭"], ["LAK", "🇱🇦"], ["MMK", "🇲🇲"], ["PKR", "🇵🇰"], ["BDT", "🇧🇩"], ["EGP", "🇪🇬"],
    ["CLP", "🇨🇱"], ["PEN", "🇵🇪"], ["COP", "🇨🇴"], ["ISK", "🇮🇸"], ["KZT", "🇰🇿"], ["UZS", "🇺🇿"],
    ["NPR", "🇳🇵"], ["LKR", "🇱🇰"]
  ].map(function (p) { return { code: p[0], flag: p[1] }; });

  var POPULAR = ["USD", "JPY", "EUR", "CNY", "GBP", "TWD", "HKD", "THB", "VND", "SGD", "AUD", "CAD"];

  var SYMBOLS = {
    KRW: "₩", USD: "$", JPY: "¥", CNY: "¥", TWD: "NT$", EUR: "€", THB: "฿", VND: "₫",
    SGD: "S$", GBP: "£", AUD: "A$", CAD: "C$", HKD: "HK$", PHP: "₱", MYR: "RM", IDR: "Rp",
    CHF: "CHF", NZD: "NZ$", INR: "₹", AED: "AED", TRY: "₺", MXN: "MX$", BRL: "R$", ZAR: "R",
    SEK: "kr", NOK: "kr", DKK: "kr", PLN: "zł", CZK: "Kč", HUF: "Ft", RON: "lei", BGN: "лв",
    ILS: "₪", SAR: "﷼", QAR: "QR", RUB: "₽", KHR: "៛", LAK: "₭", MMK: "K", PKR: "₨",
    BDT: "৳", EGP: "E£", CLP: "$", PEN: "S/", COP: "$", ISK: "kr", KZT: "₸", UZS: "soʻm",
    NPR: "₨", LKR: "Rs"
  };

  /* 2026-12-10 00:02 UTC open.er-api.com 기준 — 연결 전·오프라인 첫 화면용 */
  var SEED = {
    KRW: 1319.26408, USD: 1, JPY: 161.117008, CNY: 6.68555, TWD: 33.030219, EUR: 0.919055,
    THB: 33.874088, VND: 25935.796251, SGD: 1.292516, GBP: 0.766716, AUD: 1.516208, CAD: 1.427802,
    HKD: 7.828355, PHP: 64.188229, MYR: 4.134725, IDR: 18364.043348, CHF: 0.854298, NZD: 1.840223,
    INR: 92.641502, AED: 3.6725, TRY: 51.094721, MXN: 19.779953, BRL: 5.689877, ZAR: 17.369292,
    SEK: 10.33555, NOK: 9.828842, DKK: 6.872712, PLN: 4.088068, CZK: 22.464042, HUF: 338.162899,
    RON: 4.918636, BGN: 1.797161, ILS: 3.275057, SAR: 3.75, QAR: 3.64, RUB: 82.686263,
    KHR: 4073.297694, LAK: 22474.637381, MMK: 2099.379426, PKR: 276.248709, BDT: 124.500653,
    EGP: 54.072342, CLP: 1027.859951, PEN: 3.465758, COP: 3497.854643, ISK: 125.796749,
    KZT: 468.074468, UZS: 12068.284304, NPR: 148.219756, LKR: 332.857239
  };
  var SEED_TS = 1796860952000;

  var ZERO_DEC = { KRW: 1, JPY: 1, VND: 1, IDR: 1, CLP: 1, ISK: 1, HUF: 1, TWD: 1, KHR: 1, LAK: 1, MMK: 1, UZS: 1, PYG: 1 };

  /* 여행지별 세금 기본값 */
  var TAX_PRESET = {
    JPY: { rate: 10, rates: [8, 10], mode: "included" },
    USD: { rate: 8, rates: [5, 6, 7, 8, 9, 10], mode: "excluded" },
    CAD: { rate: 13, rates: [5, 13, 15], mode: "excluded" },
    EUR: { rate: 20, rates: [7, 10, 20], mode: "included" },
    GBP: { rate: 20, rates: [5, 20], mode: "included" },
    THB: { rate: 7, rates: [7, 10], mode: "included" },
    VND: { rate: 8, rates: [8, 10], mode: "included" },
    TWD: { rate: 5, rates: [5], mode: "included" },
    KRW: { rate: 10, rates: [10], mode: "included" },
    SGD: { rate: 9, rates: [9], mode: "included" },
    AUD: { rate: 10, rates: [10], mode: "included" },
    CNY: { rate: 13, rates: [13], mode: "included" }
  };
  var DEFAULT_TAX = { rate: 10, rates: [5, 8, 10, 20], mode: "excluded" };
  var TIP_CURR = { USD: 1, CAD: 1, MXN: 1 };

  var CACHE_MS = 12 * 60 * 60 * 1000;
  var LS = {
    home: "sr.home", local: "sr.local", lang: "sr.lang", rates: "sr.rates2",
    theme: "sr.theme", adj: "sr.adj", adjOpen: "sr.adjOpen"
  };

  var state = {
    lang: "ko", locale: "ko", home: "KRW", local: "JPY", side: "local",
    input: "", rates: SEED, rateMeta: { source: "seed", ts: SEED_TS },
    adj: { taxMode: "none", taxRate: 10, discount: 0, tipRate: 0 },
    adjOpen: false, lastCands: null, theme: "auto"
  };

  var scan = { busy: false, cands: [], pick: -1, hint: null, broken: false, url: null, W: 0, H: 0, token: 0, timer: 0 };   /* token: 지금 유효한 스캔 번호 — 늦게 끝난 예전 스캔 결과를 버리는 데 쓴다 */

  function safeGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function safeSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* 사생활 모드 */ } }

  function curInfo(code) {
    for (var i = 0; i < CUR.length; i++) if (CUR[i].code === code) return CUR[i];
    return { code: code, flag: "🏳️" };
  }
  function symOf(code) { return SYMBOLS[code] || code; }
  function decOf(code) { return ZERO_DEC[code] ? 0 : 2; }

  var nameCache = {};
  function curName(code) {
    var key = state.locale + "|" + code;
    if (nameCache[key]) return nameCache[key];
    var n = code;
    try {
      if (typeof Intl !== "undefined" && Intl.DisplayNames) {
        n = new Intl.DisplayNames([state.locale], { type: "currency" }).of(code) || code;
      }
    } catch (e) { n = code; }
    nameCache[key] = n;
    return n;
  }

  /* ── 숫자 포맷 ────────────────────────── */
  function num(v, maxDec) {
    try {
      return new Intl.NumberFormat(state.locale, { maximumFractionDigits: maxDec == null ? 0 : maxDec }).format(v);
    } catch (e) { return String(Math.round(v)); }
  }

  function fmt(value, code) {
    var d = decOf(code);
    var v = isFinite(value) ? value : 0;
    try {
      return new Intl.NumberFormat(state.locale, {
        style: "currency", currency: code, currencyDisplay: "narrowSymbol",
        minimumFractionDigits: d, maximumFractionDigits: d
      }).format(v);
    } catch (e) {
      return symOf(code) + num(v, d);
    }
  }

  function fmtRate(v) {
    var d = v < 1 ? 4 : v < 10 ? 3 : v < 1000 ? 2 : 0;
    return num(v, d);
  }

  function groupInput(raw) {
    if (!raw) return "0";
    var parts = raw.split(".");
    var head = (parts[0] || "0").replace(/^0+(?=\d)/, "");
    var gi = (head || "0").replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return parts.length > 1 ? gi + "." + parts[1] : gi;
  }

  function fmtRaw(raw, code) {
    return symOf(code) + groupInput(raw);
  }

  /* ── 환율 ─────────────────────────────── */
  function homePerLocal() {
    var r = state.rates || SEED;
    var a = r[state.home], b = r[state.local];
    if (!a || !b) return 1;
    return a / b;
  }

  function readCache() {
    try {
      var raw = JSON.parse(safeGet(LS.rates) || "null");
      if (raw && raw.rates && raw.ts) return raw;
    } catch (e) {}
    return null;
  }

  function applyRates(rates, source, ts) {
    state.rates = rates;
    state.rateMeta = { source: source, ts: ts || 0 };
    renderRate();
    renderDisplay();
  }

  function rateLabel() {
    if (state.rateMeta.source === "live") return t("rateLive");
    if (state.rateMeta.source === "cache" || state.rateMeta.source === "stale") return t("rateCached");
    return t("rateFallback");
  }

  function timeText(ts) {
    if (!ts) return "";
    var d = new Date(ts), now = new Date();
    var sameDay = d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate();
    try {
      if (sameDay) return new Intl.DateTimeFormat(state.locale, { hour: "2-digit", minute: "2-digit" }).format(d);
      return new Intl.DateTimeFormat(state.locale, { month: "numeric", day: "numeric" }).format(d);
    } catch (e) { return ""; }
  }

  var rateBusy = false;
  function loadRates(force) {
    var cache = readCache();
    var fresh = cache && (Date.now() - cache.ts) < CACHE_MS;

    if (cache && !force && fresh) { applyRates(cache.rates, "cache", cache.ts); return; }
    if (rateBusy) return;
    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      if (cache) applyRates(cache.rates, "stale", cache.ts);
      else applyRates(SEED, "seed", SEED_TS);
      return;
    }
    rateBusy = true;
    setSpin(true);

    var ctl = null, timer = null;
    var done = function () {
      rateBusy = false;
      setSpin(false);
      if (timer) { clearTimeout(timer); timer = null; }
    };

    try { ctl = new AbortController(); } catch (e) { ctl = null; }
    var opts = { cache: "no-store" };
    if (ctl) {
      opts.signal = ctl.signal;
      timer = setTimeout(function () { try { ctl.abort(); } catch (e) {} }, 9000);
    }

    fetch("https://open.er-api.com/v6/latest/USD", opts)
      .then(function (res) {
        if (!res.ok) throw new Error("http " + res.status);
        return res.json();
      })
      .then(function (j) {
        if (!j || j.result !== "success" || !j.rates || !j.rates.USD) throw new Error("bad payload");
        var ts = j.time_last_update_unix ? j.time_last_update_unix * 1000 : Date.now();
        safeSet(LS.rates, JSON.stringify({ rates: j.rates, ts: ts }));
        applyRates(j.rates, "live", ts);
        done();
      })
      .catch(function () {
        if (cache) applyRates(cache.rates, "stale", cache.ts);
        else applyRates(SEED, "seed", SEED_TS);
        done();
      });
  }

  function setSpin(on) {
    var b = $("rateRefresh");
    if (b) b.classList.toggle("is-spin", !!on);
  }

  /* ── 테마 ─────────────────────────────── */
  function effectiveTheme(mode) {
    if (mode === "light" || mode === "dark") return mode;
    try {
      return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    } catch (e) { return "light"; }
  }

  function applyTheme(mode) {
    state.theme = mode;
    document.documentElement.setAttribute("data-theme", mode);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", effectiveTheme(mode) === "dark" ? "#131110" : "#FBF7EE");
    var btn = $("themeBtn");
    if (btn) btn.setAttribute("aria-pressed", effectiveTheme(mode) === "dark" ? "true" : "false");
  }

  /* ── 언어 ─────────────────────────────── */
  function detectedLang() {
    var saved = safeGet(LS.lang);
    if (saved && DICT[saved]) return saved;
    var list = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language || "en"];
    for (var i = 0; i < list.length; i++) {
      var raw = String(list[i] || "").toLowerCase();
      if (DICT[raw]) return raw;
      var base = raw.split("-")[0];
      if (base === "zh") return /tw|hk|mo/.test(raw) ? "zh-TW" : "zh-CN";
      if (DICT[base]) return base;
    }
    return "en";
  }

  function applyLang(code) {
    var lang = null;
    for (var i = 0; i < LANGS.length; i++) if (LANGS[i].code === code) lang = LANGS[i];
    if (!lang) lang = { code: "en", name: "English", dir: "ltr" };
    state.lang = lang.code;
    state.locale = lang.code;
    safeSet(LS.lang, lang.code);

    document.documentElement.lang = lang.code;
    document.documentElement.dir = lang.dir;

    var dict = DICT[lang.code] || {};
    var fallback = DICT.en || {};
    Array.prototype.forEach.call(document.querySelectorAll("[data-i18n]"), function (el) {
      var k = el.getAttribute("data-i18n");
      var v = dict[k] || fallback[k];
      if (v) el.textContent = v;
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-i18n-aria]"), function (el) {
      var k = el.getAttribute("data-i18n-aria");
      var v = dict[k] || fallback[k];
      if (v) el.setAttribute("aria-label", v);
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-i18n-ph]"), function (el) {
      var k = el.getAttribute("data-i18n-ph");
      var v = dict[k] || fallback[k];
      if (v) el.setAttribute("placeholder", v);
    });

    var sel = $("langSelect");
    if (sel) sel.value = lang.code;

    buildAdjUI();
    renderRate();
    renderDisplay();
    if (state.lastCands && state.lastCands.length) renderChips(state.lastCands, "chips");
    if (!$("scanSheet").hidden && scan.cands.length) {
      renderScanChips();
      updatePickBar();
      updateScanCur();
    }
  }

  /* ── 통화 선택 ────────────────────────── */
  function defaultHome(lang) {
    var map = { ko: "KRW", ja: "JPY", "zh-CN": "CNY", "zh-TW": "TWD", es: "EUR", fr: "EUR", de: "EUR", it: "EUR", pt: "EUR", ru: "RUB", vi: "VND", th: "THB", id: "IDR", ar: "AED", hi: "INR" };
    return map[lang] || "USD";
  }

  function guessLocal() {
    var tz = "";
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (e) {}
    var map = {
      "Asia/Seoul": "KRW", "Asia/Tokyo": "JPY", "Asia/Shanghai": "CNY", "Asia/Taipei": "TWD",
      "Asia/Hong_Kong": "HKD", "Asia/Bangkok": "THB", "Asia/Ho_Chi_Minh": "VND", "Asia/Singapore": "SGD",
      "Asia/Manila": "PHP", "Asia/Kuala_Lumpur": "MYR", "Asia/Jakarta": "IDR", "Asia/Kolkata": "INR",
      "Asia/Dubai": "AED", "Europe/London": "GBP", "Europe/Paris": "EUR", "Europe/Berlin": "EUR",
      "Europe/Madrid": "EUR", "Europe/Rome": "EUR", "Europe/Lisbon": "EUR", "America/New_York": "USD",
      "America/Los_Angeles": "USD", "America/Toronto": "CAD", "Australia/Sydney": "AUD"
    };
    return map[tz] || "";
  }

  function pickDefaults() {
    var lang = detectedLang();
    var home = safeGet(LS.home) || defaultHome(lang);
    var local = safeGet(LS.local) || guessLocal();
    if (!curInfo(home).code) home = "USD";
    if (!local || local === home) local = home === "KRW" ? "JPY" : (home === "USD" ? "EUR" : "USD");
    state.home = home;
    state.local = local;
  }

  function renderCurrencies() {
    var h = curInfo(state.home), l = curInfo(state.local);
    $("homeFlag").textContent = h.flag;
    $("homeCode").textContent = h.code;
    $("localFlag").textContent = l.flag;
    $("localCode").textContent = l.code;
    $("segLocalCode").textContent = l.code;
    $("segHomeCode").textContent = h.code;
  }

  var sheetRole = "home";
  var lastFocus = null;

  function openSheet(id) {
    lastFocus = document.activeElement;
    $(id).hidden = false;
    document.body.style.overflow = "hidden";
  }
  function closeSheet(id) {
    $(id).hidden = true;
    if ($("curSheet").hidden && $("scanSheet").hidden) document.body.style.overflow = "";
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus(); } catch (e) {} }
  }

  function buildPopRow() {
    var box = $("popRow");
    box.innerHTML = "";
    POPULAR.forEach(function (code) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "pop-chip";
      var active = (sheetRole === "home" ? state.home : state.local) === code;
      if (active) b.classList.add("is-on");
      var f = document.createElement("span");
      f.textContent = curInfo(code).flag;
      b.appendChild(f);
      b.appendChild(document.createTextNode(code));
      b.addEventListener("click", function () { chooseCurrency(code); });
      box.appendChild(b);
    });
  }

  function buildCurList(q) {
    var list = $("curList");
    var query = (q || "").trim().toLowerCase();
    list.innerHTML = "";
    CUR.slice().sort(function (a, b) { return a.code < b.code ? -1 : 1; }).forEach(function (c) {
      var name = curName(c.code);
      if (query && c.code.toLowerCase().indexOf(query) < 0 && String(name).toLowerCase().indexOf(query) < 0) return;
      var active = (sheetRole === "home" ? state.home : state.local) === c.code;
      var li = document.createElement("li");
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "cur-item" + (active ? " is-on" : "");

      var flag = document.createElement("span");
      flag.className = "ci-flag"; flag.textContent = c.flag;
      var code = document.createElement("span");
      code.className = "ci-code"; code.textContent = c.code;
      var nm = document.createElement("span");
      nm.className = "ci-name"; nm.textContent = name;
      var check = document.createElement("span");
      check.className = "ci-check";
      check.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 13 4.5 4.5L19 7" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>';

      btn.appendChild(flag); btn.appendChild(code); btn.appendChild(nm); btn.appendChild(check);
      btn.addEventListener("click", function () { chooseCurrency(c.code); });
      li.appendChild(btn);
      list.appendChild(li);
    });
  }

  function resetTaxForCurrency() {
    var p = TAX_PRESET[state.local] || DEFAULT_TAX;
    state.adj.taxMode = "none";
    state.adj.taxRate = p.rate;
    state.adj.tipRate = 0;
    saveAdj();
    buildAdjUI();
  }

  function chooseCurrency(code) {
    var other = sheetRole === "home" ? state.local : state.home;
    var old = inputCur();
    if (code === other) {
      var tmp = state.home;
      state.home = state.local;
      state.local = tmp;
    } else if (sheetRole === "home") {
      state.home = code;
    } else {
      state.local = code;
    }
    reExpress(old);
    safeSet(LS.home, state.home);
    safeSet(LS.local, state.local);
    closeSheet("curSheet");
    renderCurrencies();
    if (sheetRole === "local") resetTaxForCurrency();
    renderRate();
    renderDisplay();
  }

  /* ── 계산 ─────────────────────────────── */
  function currentValue() {
    var v = parseFloat(state.input || "0");
    return isFinite(v) ? v : 0;
  }

  function inputCur() { return state.side === "local" ? state.local : state.home; }
  function convCur() { return state.side === "local" ? state.home : state.local; }

  function toLocal(v) {
    return state.side === "local" ? v : v / homePerLocal();
  }

  /* 세금·할인·팁 → 최종 여행지 통화 금액 */
  function computeAdjust(localValue) {
    var a = state.adj;
    var d = Math.max(0, Math.min(90, a.discount || 0));
    var listed = localValue;
    var discountAmt = listed * d / 100;
    var discounted = listed - discountAmt;

    var taxAmt = 0;
    if (a.taxMode === "included" && a.taxRate > 0) taxAmt = discounted * a.taxRate / (100 + a.taxRate);
    else if (a.taxMode === "excluded" && a.taxRate > 0) taxAmt = discounted * a.taxRate / 100;

    var subtotal = a.taxMode === "excluded" ? discounted + taxAmt : discounted;
    var tipAmt = (a.tipRate > 0) ? subtotal * a.tipRate / 100 : 0;
    var total = subtotal + tipAmt;

    return {
      listed: listed, discountAmt: discountAmt, discounted: discounted,
      taxAmt: taxAmt, subtotal: subtotal, tipAmt: tipAmt, total: total,
      taxMode: a.taxMode, taxRate: a.taxRate,
      active: d > 0 || a.taxMode !== "none" || tipAmt > 0
    };
  }

  function renderRate() {
    $("rateText").textContent = "1 " + state.local + " = " + fmtRate(homePerLocal()) + " " + state.home;
    var when = timeText(state.rateMeta.ts);
    var label = rateLabel();
    if (state.rateMeta.source === "seed" && when) label = t("rateFallback") + " (" + when + ")";
    else if (when) label = label + " · " + t("updated") + " " + when;
    $("rateSub").textContent = label;
  }

  function renderDisplay() {
    var mainCur = inputCur();
    var outCur = convCur();

    $("amtMain").textContent = fmtRaw(state.input, mainCur);
    $("curMain").textContent = mainCur;

    var v = currentValue();
    var adj = computeAdjust(toLocal(v));
    /* adj.total은 이미 여행지 통화 기준이다: 입력이 여행지 돈이면 그대로, 내 나라 돈이면 toLocal()이 이미 바꿔 뒀다 */
    var outValue = state.side === "local" ? adj.total * homePerLocal() : adj.total;

    var outText = fmt(outValue, outCur);
    var el = $("amtConv");
    el.textContent = outText;
    fitAmount(el, 46, 21);
    el.classList.toggle("is-zero", !(outValue > 0));

    /* 보조줄: 할인·세금·팁이 걸렸을 때만 */
    var sub = $("heroSub");
    if (adj.active && v > 0) {
      var bits = [];
      var changed = adj.discountAmt > 0 || (adj.taxMode === "excluded" && adj.taxAmt > 0) || adj.tipAmt > 0;
      if (changed) {
        bits.push(fmt(adj.listed, state.local));
        if (adj.discountAmt > 0) bits.push("−" + fmt(adj.discountAmt, state.local));
        if (adj.taxMode === "excluded" && adj.taxAmt > 0) bits.push("+" + fmt(adj.taxAmt, state.local));
        if (adj.tipAmt > 0) bits.push("+" + fmt(adj.tipAmt, state.local));
        bits.push("= " + fmt(adj.total, state.local));
      } else {
        bits.push(fmt(adj.total, state.local));
      }
      if (adj.taxMode === "included" && adj.taxAmt > 0) {
        bits.push("· " + t("tax") + " " + fmt(adj.taxAmt, state.local) + " " + t("taxIncludedShort"));
      }
      sub.textContent = bits.join(" ");
      sub.hidden = false;
    } else {
      sub.hidden = true;
      sub.textContent = "";
    }

    var localOn = state.side === "local";
    $("segLocal").classList.toggle("is-on", localOn);
    $("segHome").classList.toggle("is-on", !localOn);
    $("segLocal").setAttribute("aria-pressed", localOn ? "true" : "false");
    $("segHome").setAttribute("aria-pressed", localOn ? "false" : "true");

    renderAdjBadges();
  }

  /* 금액이 카드 폭보다 길면 글자를 줄여 한 줄에 담는다 (…로 잘리지 않게) */
  function fitAmount(el, maxPx, minPx) {
    var host = el.parentElement;
    if (!host) return;
    var hostW = host.clientWidth;
    if (!hostW) return;
    /* 옆의 ≈ 기호와 간격만큼 빼고, 금액이 쓸 수 있는 폭을 구한다 */
    var sib = el.previousElementSibling;
    var gap = 0;
    try { gap = parseFloat(getComputedStyle(host).columnGap) || 0; } catch (e) { gap = 0; }
    var sibW = sib ? sib.getBoundingClientRect().width + gap : 0;
    var avail = hostW - sibW - 6;
    if (avail <= 20) return;

    el.style.fontSize = maxPx + "px";
    /* 잘린 채로도 실제 글자 폭을 재려면 Range를 쓴다 (scrollWidth는 overflow:hidden에서 부정확) */
    for (var pass = 0; pass < 3; pass++) {
      var range = document.createRange();
      range.selectNodeContents(el);
      var textW = range.getBoundingClientRect().width;
      range.detach && range.detach();
      if (!textW || textW <= avail) break;
      var cur = parseFloat(el.style.fontSize) || maxPx;
      el.style.fontSize = Math.max(minPx, Math.floor(cur * avail / textW)) + "px";
    }
  }

  function buzz(ms) {
    try { if (navigator.vibrate) navigator.vibrate(ms || 7); } catch (e) {}
  }

  function pressKey(k) {
    buzz(7);
    if (k === "del") {
      state.input = state.input.slice(0, -1);
    } else if (k === "clr") {
      state.input = "";
    } else if (k === ".") {
      if (!state.input) state.input = "0.";
      else if (state.input.indexOf(".") < 0) state.input += ".";
    } else {
      var digits = state.input.replace(/[^\d]/g, "");
      if (digits.length >= 12) return;
      if (state.input === "0") state.input = "";
      if (k === "00" && !state.input) { state.input = "0"; return; }
      state.input += k;
    }
    renderDisplay();
  }

  function fillLocal(v, curCode) {
    if (curCode && curCode !== state.local && state.rates[curCode] && curInfo(curCode).code) {
      state.local = curCode;
      safeSet(LS.local, state.local);
      resetTaxForCurrency();
      renderCurrencies();
    }
    if (!isFinite(v) || v <= 0) { state.input = ""; renderDisplay(); renderRate(); return; }
    state.side = "local";
    var d = decOf(state.local);
    state.input = d === 0 ? String(Math.round(v)) : String(Math.round(v * 100) / 100);
    renderRate();
    renderDisplay();
  }

  function reExpress(fromCur) {
    var toCur = inputCur();
    if (!fromCur || fromCur === toCur) return;
    var v = currentValue();
    if (!(v > 0)) return;
    var r = state.rates || SEED;
    if (!r[fromCur] || !r[toCur]) return;
    var out = v * (r[toCur] / r[fromCur]);
    var d = decOf(toCur);
    state.input = d === 0 ? String(Math.round(out)) : String(Math.round(out * 100) / 100);
  }

  /* ── 세금·팁·할인 UI ──────────────────── */
  function saveAdj() {
    safeSet(LS.adj, JSON.stringify(state.adj));
  }

  function chip(label, on, onClick, extraClass) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "adj-chip" + (on ? " is-on" : "") + (extraClass ? " " + extraClass : "");
    b.textContent = label;
    b.setAttribute("aria-pressed", on ? "true" : "false");
    b.addEventListener("click", onClick);
    return b;
  }

  function buildAdjUI() {
    var preset = TAX_PRESET[state.local] || DEFAULT_TAX;
    var a = state.adj;

    /* 할인 */
    var dc = $("discountChips");
    dc.innerHTML = "";
    [0, 10, 20, 30, 40, 50].forEach(function (p) {
      dc.appendChild(chip(p === 0 ? t("none") : p + "%", a.discount === p, function () {
        a.discount = p; saveAdj(); buildAdjUI(); renderDisplay();
      }));
    });

    /* 세금 포함 여부 */
    var tm = $("taxModes");
    tm.innerHTML = "";
    [["none", t("taxNone")], ["included", t("taxIncluded")], ["excluded", t("taxExcluded")]].forEach(function (p) {
      tm.appendChild(chip(p[1], a.taxMode === p[0], function () {
        a.taxMode = p[0];
        if (p[0] !== "none" && !a.taxRate) a.taxRate = preset.rate;
        saveAdj(); buildAdjUI(); renderDisplay();
      }));
    });

    /* 세율 */
    var tc = $("taxChips");
    tc.innerHTML = "";
    var rates = (preset.rates || []).slice();
    if (rates.indexOf(a.taxRate) < 0 && a.taxRate) rates.push(a.taxRate);
    rates.sort(function (x, y) { return x - y; });
    rates.forEach(function (r) {
      tc.appendChild(chip(r + "%", a.taxMode !== "none" && a.taxRate === r, function () {
        a.taxRate = r;
        if (a.taxMode === "none") a.taxMode = preset.mode;
        saveAdj(); buildAdjUI(); renderDisplay();
      }, a.taxMode === "none" ? "is-dim" : ""));
    });

    /* 팁 — 미국·캐나다·멕시코만 */
    var tipRow = $("tipRow");
    var showTip = !!TIP_CURR[state.local];
    tipRow.hidden = !showTip;
    if (showTip) {
      var tp = $("tipChips");
      tp.innerHTML = "";
      [0, 15, 18, 20].forEach(function (p) {
        tp.appendChild(chip(p === 0 ? t("none") : p + "%", a.tipRate === p, function () {
          a.tipRate = p; saveAdj(); buildAdjUI(); renderDisplay();
        }));
      });
    } else if (a.tipRate) {
      a.tipRate = 0;
      saveAdj();
    }

    $("adjNote").textContent = t("adjNote");
    $("adjBtn").setAttribute("aria-expanded", state.adjOpen ? "true" : "false");
    $("adjBody").hidden = !state.adjOpen;
    renderAdjBadges();
  }

  function renderAdjBadges() {
    var a = state.adj;
    var box = $("adjBadges");
    box.innerHTML = "";
    if (a.discount > 0) {
      var b1 = document.createElement("span");
      b1.className = "badge";
      b1.textContent = "−" + a.discount + "%";
      box.appendChild(b1);
    }
    if (a.taxMode !== "none") {
      var b2 = document.createElement("span");
      b2.className = "badge is-jade";
      b2.textContent = (a.taxMode === "included" ? t("taxIncludedShort") : t("taxExcludedShort")) + " " + a.taxRate + "%";
      box.appendChild(b2);
    }
    if (a.tipRate > 0) {
      var b3 = document.createElement("span");
      b3.className = "badge";
      b3.textContent = t("tip") + " " + a.tipRate + "%";
      box.appendChild(b3);
    }
    if (!box.children.length) {
      var off = document.createElement("span");
      off.className = "badge is-off";
      off.textContent = t("none");
      box.appendChild(off);
    }
  }

  /* ── 스캔 · OCR ────────────────────────── */
  var TESS_VER = "5.1.1";
  var ocrWorker = null, ocrLoading = null, progressCb = null;

  function loadScriptOnce(src) {
    if (window.Tesseract) return Promise.resolve(window.Tesseract);
    return new Promise(function (resolve, reject) {
      var s = document.createElement("script");
      s.src = src;
      s.async = true;
      s.onload = function () { if (window.Tesseract) resolve(window.Tesseract); else reject(new Error("no tesseract")); };
      s.onerror = function () { reject(new Error("cdn")); };
      document.head.appendChild(s);
    });
  }

  function ensureWorker() {
    if (ocrWorker) return Promise.resolve(ocrWorker);
    if (ocrLoading) return ocrLoading;
    ocrLoading = loadScriptOnce("https://cdn.jsdelivr.net/npm/tesseract.js@" + TESS_VER + "/dist/tesseract.min.js")
      .then(function (T) {
        return T.createWorker("eng", 1, {
          workerPath: "https://cdn.jsdelivr.net/npm/tesseract.js@" + TESS_VER + "/dist/worker.min.js",
          corePath: "https://cdn.jsdelivr.net/npm/tesseract.js-core@5.1.0",
          langPath: "https://tessdata.projectnaptha.com/4.0.0",
          logger: function (m) { if (progressCb) progressCb(m); }
        });
      })
      .then(function (w) {
        return w.setParameters({
          tessedit_char_whitelist: "0123456789.,'$€£¥₩₫đ฿₹₺₽₱₪%HKNTUSACRM",
          tessedit_pageseg_mode: "11",
          preserve_interword_spaces: "0",
          user_defined_dpi: "300"
        }).then(function () { ocrWorker = w; return w; });
      })
      .catch(function (e) { ocrLoading = null; throw e; });
    return ocrLoading;
  }

  /* 사진 → OCR용 캔버스 (긴 변 1400~2000px) */
  function prepCanvas(file) {
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () {
        try {
          var w0 = img.naturalWidth || img.width, h0 = img.naturalHeight || img.height;
          var longest = Math.max(w0, h0);
          var scale = 1;
          if (longest > 2000) scale = 2000 / longest;
          else if (longest < 1200) scale = Math.min(2.2, 1400 / longest);
          var w = Math.max(1, Math.round(w0 * scale)), h = Math.max(1, Math.round(h0 * scale));
          var c = document.createElement("canvas");
          c.width = w; c.height = h;
          var ctx = c.getContext("2d");
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = "high";
          ctx.drawImage(img, 0, 0, w, h);
          URL.revokeObjectURL(url);
          resolve({ canvas: c, w: w, h: h });
        } catch (err) { URL.revokeObjectURL(url); reject(err); }
      };
      img.onerror = function () { URL.revokeObjectURL(url); reject(new Error("img")); };
      img.src = url;
    });
  }

  /* 두 번째 시도용: 흑백 + 대비 늘이기 (어두운 배경이면 반전) */
  function grayCanvas(canvas) {
    var c = document.createElement("canvas");
    c.width = canvas.width; c.height = canvas.height;
    var ctx = c.getContext("2d");
    ctx.drawImage(canvas, 0, 0);
    var img = ctx.getImageData(0, 0, c.width, c.height);
    var d = img.data, i, sum = 0;
    var gray = new Uint8ClampedArray(d.length / 4);
    for (i = 0; i < d.length; i += 4) {
      var g = (d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114);
      gray[i / 4] = g; sum += g;
    }
    var mean = sum / gray.length;
    var invert = mean < 110;
    for (i = 0; i < d.length; i += 4) {
      var v = gray[i / 4];
      v = (v - 40) * 255 / 175;          /* 40~215 구간을 0~255로 */
      if (invert) v = 255 - v;
      v = v < 0 ? 0 : v > 255 ? 255 : v;
      d[i] = d[i + 1] = d[i + 2] = v;
    }
    ctx.putImageData(img, 0, 0);
    return c;
  }

  function recognizeOnce(worker, canvas, psm, whitelist) {
    /* 글자 제한은 매번 명시한다. Tesseract 는 setParameters 를 '합치기'로 처리해서,
       두 번째 시도(문장 모드)에서 빼먹으면 첫 시도의 숫자 제한이 그대로 남는다. */
    var params = {
      tessedit_pageseg_mode: String(psm),
      tessedit_char_whitelist: whitelist ? "0123456789.,'$€£¥₩₫đ฿₹₺₽₱₪%HKNTUSACRM" : ""
    };
    return worker.setParameters(params)
      .then(function () { return worker.recognize(canvas); })
      .then(function (out) {
        var data = out && out.data;
        var cands = P.buildCandidates ? P.buildCandidates(data, canvas.width, canvas.height, { prefer: state.local }) : [];
        return { cands: cands, text: (data && data.text) || "", W: canvas.width, H: canvas.height };
      });
  }

  /* 세 번까지 시도: 숫자만(psm 11) → 문장(psm 6) → 흑백 반전(psm 11) */
  function recognizeAll(worker, canvas) {
    return recognizeOnce(worker, canvas, 11, true)
      .then(function (r1) {
        if (r1.cands.length) return r1;
        return recognizeOnce(worker, canvas, 6, false).then(function (r2) {
          if (r2.cands.length) return r2;
          var g = grayCanvas(canvas);
          return recognizeOnce(worker, g, 11, true).then(function (r3) {
            return { cands: r3.cands, text: r2.text + " " + r3.text + " " + r1.text };
          });
        });
      });
  }

  function clearScanUI() {
    $("spots").innerHTML = "";
    $("scanChips").innerHTML = "";
    $("scanChips").hidden = true;
    $("pickBar").hidden = true;
    $("scanCur").hidden = true;
    $("shotLoading").hidden = true;          /* 앞선 스캔의 로딩 막이 남아 잠기지 않게 */
    $("scanMsg").classList.remove("is-error");
    scan.cands = [];
    scan.pick = -1;
    scan.hint = null;
    scan.text = "";
  }

  /* 인식기가 죽었을 때(네트워크 끊김·워커 오류) 다음 스캔에서 새로 만들 수 있게 버린다 */
  function discardWorker() {
    var w = ocrWorker;
    ocrWorker = null;
    ocrLoading = null;
    progressCb = null;
    if (w && typeof w.terminate === "function") { try { w.terminate(); } catch (e) { /* 이미 끝남 */ } }
  }

  /* 사진이 화면에 놓인 실제 크기 = 하이라이트 좌표계가 되도록 틀을 픽셀로 맞춘다 */
  function layoutShot() {
    var img = $("shot");
    if (!img.naturalWidth) return;
    var wrap = $("shotWrap"), frame = $("shotFrame");
    var availW = Math.max(80, wrap.clientWidth - 12);
    var availH = Math.max(80, window.innerHeight * 0.44 - 12);
    var scale = Math.min(availW / img.naturalWidth, availH / img.naturalHeight);
    frame.style.width = Math.round(img.naturalWidth * scale) + "px";
    frame.style.height = Math.round(img.naturalHeight * scale) + "px";
  }

  function setShot(file) {
    if (scan.url) { try { URL.revokeObjectURL(scan.url); } catch (e) {} }
    scan.url = URL.createObjectURL(file);
    var shot = $("shot");
    shot.onload = layoutShot;
    shot.onerror = function () {
      /* 사진을 못 열어도 스캔 화면에 갇히지 않게 — 메시지와 함께 키패드로 돌아간다 */
      $("shotLoading").hidden = true;
      $("scanMsg").textContent = t("scanFail");
      $("scanMsg").classList.add("is-error");
    };
    shot.src = scan.url;
  }

  function scanFailed(token) {
    if (token !== scan.token) return;          /* 새 스캔이 시작됐으면 예전 실패는 조용히 버린다 */
    if (scan.timer) { clearTimeout(scan.timer); scan.timer = 0; }
    scan.busy = false;
    progressCb = null;
    scan.broken = true;
    $("shotLoading").hidden = true;
    $("scanMsg").textContent = t("scanFail");
    $("scanMsg").classList.add("is-error");
    updateScanCur();
  }

  function handleScan(file) {
    if (!file) return;
    openSheet("scanSheet");
    clearScanUI();
    setShot(file);
    $("shotLoading").hidden = false;
    $("scanStatus").textContent = t("scanPreparing");
    $("scanMsg").textContent = "";

    /* 실패 잠금을 두지 않는다 — 한 번 실패해도 다음 사진에서 새 워커로 다시 시도한다 */
    if (scan.broken) discardWorker();
    scan.broken = false;

    var token = ++scan.token;                  /* 이 스캔만의 번호 */
    scan.busy = true;
    progressCb = function (m) {
      if (token !== scan.token) return;        /* 지난 스캔의 진행률이 새 화면을 덮지 않게 */
      if (m && m.status === "recognizing text" && typeof m.progress === "number") {
        $("scanStatus").textContent = t("scanReading") + " " + Math.round(m.progress * 100) + "%";
      }
    };

    /* 워커가 응답하지 않아도 화면이 영원히 "읽는 중…"에 잠기지 않게 30초 제한 */
    if (scan.timer) clearTimeout(scan.timer);
    scan.timer = setTimeout(function () {
      scan.timer = 0;
      if (token !== scan.token) return;
      discardWorker();
      scanFailed(token);
    }, 30000);

    Promise.all([ensureWorker(), prepCanvas(file)])
      .then(function (res) { return recognizeAll(res[0], res[1].canvas); })
      .then(function (out) {
        if (token !== scan.token) return;      /* 사용자가 그새 다른 사진을 찍었으면 이 결과는 버린다 */
        if (scan.timer) { clearTimeout(scan.timer); scan.timer = 0; }
        scan.busy = false;
        progressCb = null;
        $("shotLoading").hidden = true;
        var cands = out.cands || [];
        scan.cands = cands;
        scan.W = out.W || 0; scan.H = out.H || 0;
        state.lastCands = cands.length ? cands : null;

        var det = P.detectCurrency ? P.detectCurrency(out.text || "", state.local) : null;
        scan.hint = det;
        scan.text = out.text || "";

        if (cands.length) {
          $("scanMsg").textContent = t("scanFound");
          renderSpots();
          renderScanChips();
          selectCandidate(0);
          renderChips(cands, "chips");
        } else {
          $("scanMsg").textContent = t("scanNone");
        }
        updateScanCur();
      })
      .catch(function () {
        if (token !== scan.token) return;
        discardWorker();                       /* 다음 스캔은 새 워커로 */
        scanFailed(token);
      });
  }

  function spotStyle(c, on) {
    var pad = 0.004;
    var x = Math.max(0, c.nx - pad), y = Math.max(0, c.ny - pad);
    var w = Math.min(1 - x, Math.max(c.nw + pad * 2, 0.06));
    var h = Math.min(1 - y, Math.max(c.nh + pad * 2, 0.045));
    return "left:" + (x * 100).toFixed(2) + "%;top:" + (y * 100).toFixed(2) + "%;" +
           "width:" + (w * 100).toFixed(2) + "%;height:" + (h * 100).toFixed(2) + "%;";
  }

  function renderSpots() {
    var box = $("spots");
    box.innerHTML = "";
    scan.cands.forEach(function (c, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "spot" + (i === scan.pick ? " is-on" : "");
      b.setAttribute("style", spotStyle(c, i === scan.pick));
      b.setAttribute("aria-label", (i + 1) + ". " + fmt(c.value, scan.hint && scan.hint.code ? scan.hint.code : state.local));
      var n = document.createElement("span");
      n.className = "spot-n";
      n.textContent = String(i + 1);
      b.appendChild(n);
      b.addEventListener("click", function () { selectCandidate(i); });
      box.appendChild(b);
    });
  }

  function renderScanChips() {
    var box = $("scanChips");
    box.innerHTML = "";
    if (!scan.cands.length) { box.hidden = true; return; }
    box.hidden = false;
    var code = scan.hint && scan.hint.code ? scan.hint.code : state.local;
    scan.cands.slice(0, 8).forEach(function (c, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "chip" + (i === scan.pick ? " is-used" : "");
      b.appendChild(document.createTextNode(fmt(c.value, code)));
      if (c.merged || c.ambiguous) {
        var s = document.createElement("small");
        s.textContent = c.raw;
        b.appendChild(s);
      }
      b.addEventListener("click", function () { selectCandidate(i); });
      box.appendChild(b);
    });
  }

  function selectCandidate(i) {
    if (i < 0 || i >= scan.cands.length) return;
    scan.pick = i;
    var c = scan.cands[i];
    Array.prototype.forEach.call($("spots").children, function (el, k) {
      el.classList.toggle("is-on", k === i);
    });
    Array.prototype.forEach.call($("scanChips").children, function (el, k) {
      el.classList.toggle("is-used", k === i);
    });
    var code = scan.hint && scan.hint.code ? scan.hint.code : state.local;
    var localVal = c.value;
    if (code !== state.local && state.rates[code] && state.rates[state.local]) {
      localVal = c.value * (state.rates[state.local] / state.rates[code]);
    }
    $("pickAmt").textContent = fmt(c.value, code);
    $("pickSub").textContent = "≈ " + fmt(localVal * homePerLocal(), state.home);
    $("pickBar").hidden = false;
    buzz(5);
  }

  function updateScanCur() {
    var el = $("scanCur");
    if (!scan.hint || !scan.cands.length) { el.hidden = true; el.innerHTML = ""; return; }
    var code = scan.hint.code;
    el.hidden = false;
    el.innerHTML = "";
    var txt = document.createElement("span");
    txt.textContent = t("scanCurFound").replace("{sym}", scan.hint.sym) + " ";
    el.appendChild(txt);
    var b = document.createElement("b");
    b.textContent = code;
    el.appendChild(b);
    if (code !== state.local) {
      var hint = document.createElement("span");
      hint.textContent = " · " + t("scanCurSwap").replace("{cur}", code);
      el.appendChild(hint);
    }
  }

  function applyPick() {
    if (scan.pick < 0 || !scan.cands.length) return;
    var c = scan.cands[scan.pick];
    var code = scan.hint && scan.hint.code ? scan.hint.code : state.local;
    fillLocal(c.value, code);
    renderChips(scan.cands, "chips");
    closeSheet("scanSheet");
  }

  /* 테스트·디버그용: 인식 결과를 밖에서 볼 수 있게 (동작에는 영향 없음) */
  window.__srDebug = function () {
    return { cands: scan.cands, dims: { W: scan.W, H: scan.H }, hint: scan.hint, pick: scan.pick,
             text: scan.text || "", matches: (scan.hint && scan.hint.matches) || [] };
  };

  function renderLastChips() {
    if (state.lastCands && state.lastCands.length) renderChips(state.lastCands, "chips");
  }

  function renderChips(cands, target) {
    var box = $(target || "chips");
    box.innerHTML = "";
    if (!cands || !cands.length) { box.hidden = true; return; }
    box.hidden = false;
    var code = (scan.hint && scan.hint.code) ? scan.hint.code : state.local;
    var limit = target === "chips" ? 4 : 8;
    cands.slice(0, limit).forEach(function (c) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "chip";
      b.appendChild(document.createTextNode(fmt(c.value, code)));
      b.addEventListener("click", function () {
        fillLocal(c.value, code);
        Array.prototype.forEach.call(document.querySelectorAll(".chip"), function (x) { x.classList.remove("is-used"); });
        b.classList.add("is-used");
        if (!$("scanSheet").hidden) closeSheet("scanSheet");
      });
      box.appendChild(b);
    });
  }

  /* ── 초기화 ───────────────────────────── */
  function buildLangSelect() {
    var sel = $("langSelect");
    sel.innerHTML = "";
    LANGS.forEach(function (l) {
      var o = document.createElement("option");
      o.value = l.code;
      o.textContent = l.name;
      sel.appendChild(o);
    });
    sel.addEventListener("change", function () { applyLang(sel.value); });
  }

  function wire() {
    $("homeBtn").addEventListener("click", function () { sheetRole = "home"; buildPopRow(); buildCurList(""); $("curSearch").value = ""; openSheet("curSheet"); });
    $("localBtn").addEventListener("click", function () { sheetRole = "local"; buildPopRow(); buildCurList(""); $("curSearch").value = ""; openSheet("curSheet"); });
    $("swapBtn").addEventListener("click", function () {
      var old = inputCur();
      var tmp = state.home;
      state.home = state.local;
      state.local = tmp;
      reExpress(old);
      safeSet(LS.home, state.home);
      safeSet(LS.local, state.local);
      resetTaxForCurrency();
      renderCurrencies(); renderRate(); renderDisplay();
    });
    $("rateRefresh").addEventListener("click", function () { loadRates(true); });
    $("curSearch").addEventListener("input", function (e) { buildCurList(e.target.value); });
    $("curClose").addEventListener("click", function () { closeSheet("curSheet"); });
    Array.prototype.forEach.call(document.querySelectorAll("[data-close]"), function (el) {
      el.addEventListener("click", function () { closeSheet(el.getAttribute("data-close")); });
    });

    Array.prototype.forEach.call(document.querySelectorAll(".key[data-key]"), function (k) {
      var key = k.getAttribute("data-key");
      k.addEventListener("click", function () { pressKey(key); });
      if (key === "del") {
        var timer = null;
        var start = function () {
          timer = setTimeout(function () { state.input = ""; renderDisplay(); timer = null; }, 550);
        };
        var stop = function () { if (timer) { clearTimeout(timer); timer = null; } };
        k.addEventListener("pointerdown", start);
        k.addEventListener("pointerup", stop);
        k.addEventListener("pointerleave", stop);
        k.addEventListener("pointercancel", stop);
      }
    });
    $("segLocal").addEventListener("click", function () { var old = inputCur(); state.side = "local"; reExpress(old); renderDisplay(); });
    $("segHome").addEventListener("click", function () { var old = inputCur(); state.side = "home"; reExpress(old); renderDisplay(); });

    $("scanBtn").addEventListener("click", function () { $("camInput").click(); });
    $("photoBtn").addEventListener("click", function () { $("libInput").click(); });
    $("camInput").addEventListener("change", function (e) { var f = e.target.files && e.target.files[0]; e.target.value = ""; handleScan(f); });
    $("libInput").addEventListener("change", function (e) { var f = e.target.files && e.target.files[0]; e.target.value = ""; handleScan(f); });
    $("scanAgain").addEventListener("click", function () { $("camInput").click(); });
    $("scanDirect").addEventListener("click", function () {
      closeSheet("scanSheet");
      var kp = $("keypad");
      kp.classList.remove("is-attn");
      void kp.offsetWidth;
      kp.classList.add("is-attn");
    });
    $("scanClose").addEventListener("click", function () { closeSheet("scanSheet"); });
    $("pickGo").addEventListener("click", applyPick);

    $("adjBtn").addEventListener("click", function () {
      state.adjOpen = !state.adjOpen;
      safeSet(LS.adjOpen, state.adjOpen ? "1" : "0");
      $("adjBody").hidden = !state.adjOpen;
      $("adjBtn").setAttribute("aria-expanded", state.adjOpen ? "true" : "false");
    });

    $("themeBtn").addEventListener("click", function () {
      var next = effectiveTheme(state.theme) === "dark" ? "light" : "dark";
      safeSet(LS.theme, next);
      applyTheme(next);
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        if (!$("curSheet").hidden) closeSheet("curSheet");
        else if (!$("scanSheet").hidden) closeSheet("scanSheet");
      }
    });

    window.addEventListener("online", function () { loadRates(false); });
    window.addEventListener("resize", function () { if (!$("scanSheet").hidden) layoutShot(); });
  }

  function init() {
    buildLangSelect();

    var savedTheme = safeGet(LS.theme);
    applyTheme(savedTheme === "light" || savedTheme === "dark" ? savedTheme : "auto");

    pickDefaults();
    state.adjOpen = safeGet(LS.adjOpen) === "1";
    try {
      var adj = JSON.parse(safeGet(LS.adj) || "null");
      if (adj && typeof adj === "object") {
        state.adj.discount = Number(adj.discount) || 0;
        state.adj.taxMode = adj.taxMode === "included" || adj.taxMode === "excluded" ? adj.taxMode : "none";
        state.adj.taxRate = Number(adj.taxRate) || (TAX_PRESET[state.local] || DEFAULT_TAX).rate;
        state.adj.tipRate = Number(adj.tipRate) || 0;
      } else {
        state.adj.taxRate = (TAX_PRESET[state.local] || DEFAULT_TAX).rate;
      }
    } catch (e) {
      state.adj.taxRate = (TAX_PRESET[state.local] || DEFAULT_TAX).rate;
    }

    applyLang(detectedLang());
    renderCurrencies();
    wire();
    buildAdjUI();
    renderRate();
    renderDisplay();
    loadRates(false);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
