/* SnapRate v2 — parse.js
   가격표 OCR 결과를 "금액"으로 바꾸는 해석 엔진.
   ├─ 통화 기호 감지: ¥ $ € £ ₩ ₫ ฿ ₹ HK$ NT$ S$ RM Rp 元 円 원 …
   ├─ 숫자 판별: 1,280 / 1.280 / 12,80 / 1.280,50 / 19.99 / 12,800₫
   ├─ OCR 혼동 문자 보정: O→0, l→1, S→5, B→8, Z→2 …
   └─ 후보 점수화: 인식 신뢰도 + 통화 기호 인접 + 글자 크기 + 가격다움
   브라우저(window.SRParse)와 테스트(node) 양쪽에서 쓸 수 있다. */
(function (root) {
  "use strict";

  /* ── 문자 보정 ───────────────────────────────────────── */
  var CONFUSE = {
    O: "0", o: "0", Q: "0", D: "0",
    l: "1", I: "1", "|": "1", "!": "1",
    S: "5", s: "5", B: "8", b: "6",
    Z: "2", G: "6"
  };

  /* 통화 표기 — 긴 것부터 지운다(HK$ 를 $ 보다 먼저) */
  var CUR_TOKEN = new RegExp([
    "(?:HK|NT|US|NZ|MX|TW|S|A|C|R|J)\\s*\\$",
    "[$€£¥￥₩￦₫đĐ฿₹₺₽₱₪﷼]",
    "(?:人民币|人民幣|新台币|新台幣|港币|港幣|元|円|원|루블|бат)",
    "(?:руб\\.?|р\\.)",
    "\\b(?:USD|EUR|GBP|JPY|CNY|TWD|HKD|SGD|AUD|CAD|KRW|NZD|CHF|THB|VND|IDR|MYR|PHP|INR|TRY|MXN|BRL|ZAR|SEK|NOK|DKK|PLN|CZK|HUF|RON|BGN|ILS|SAR|QAR|RUB|KHR|LAK|MMK|PKR|BDT|EGP|CLP|PEN|COP|ISK|KZT|UZS|NPR|LKR|AED)\\b",
    "\\b(?:RM|Rp|Rs\\.?|Kč|zł|Ft|kr)\\b"
  ].join("|"), "gi");

  /* 통화 기호 → 통화 코드 (앞쪽 규칙이 우선) */
  var SYM_RULES = [
    { re: /(?:HK)\$|港[幣币]/, code: "HKD", sym: "HK$" },
    { re: /(?:NT)\$|新台[幣币]/, code: "TWD", sym: "NT$" },
    { re: /(?:US)\$/, code: "USD", sym: "US$" },
    { re: /(?:NZ)\$/, code: "NZD", sym: "NZ$" },
    { re: /(?:MX)\$/, code: "MXN", sym: "MX$" },
    { re: /(?:S)\$/, code: "SGD", sym: "S$" },
    { re: /(?:A)\$/, code: "AUD", sym: "A$" },
    { re: /(?:C)\$/, code: "CAD", sym: "C$" },
    { re: /(?:R)\$/, code: "BRL", sym: "R$" },
    { re: /\$/, code: "USD", sym: "$" },
    { re: /€/, code: "EUR", sym: "€" },
    { re: /£/, code: "GBP", sym: "£" },
    { re: /[¥￥]/, code: "JPY", sym: "¥", also: ["CNY"] },
    { re: /元|人民币|人民幣/, code: "CNY", sym: "元" },
    { re: /円/, code: "JPY", sym: "円" },
    { re: /[₩￦]|원/, code: "KRW", sym: "₩" },
    { re: /[₫đĐ]/, code: "VND", sym: "₫" },
    { re: /฿/, code: "THB", sym: "฿" },
    { re: /₹|Rs\.?/i, code: "INR", sym: "₹" },
    { re: /₺/, code: "TRY", sym: "₺" },
    { re: /₱/, code: "PHP", sym: "₱" },
    { re: /₪/, code: "ILS", sym: "₪" },
    { re: /₽|руб/i, code: "RUB", sym: "₽" },
    { re: /\bRM\b|RM(?=\s*\d)/, code: "MYR", sym: "RM" },
    { re: /\bRp\b|Rp(?=\s*\d)/, code: "IDR", sym: "Rp" },
    { re: /Kč/, code: "CZK", sym: "Kč" },
    { re: /zł/i, code: "PLN", sym: "zł" },
    { re: /\bFt\b|Ft(?=\s*\d)/, code: "HUF", sym: "Ft" },
    { re: /\bkr\b|kr(?=\s*\d)/i, code: "SEK", sym: "kr" },
    { re: /ر\.?\s?س|﷼/, code: "SAR", sym: "﷼" },
    { re: /\bUSD\b/i, code: "USD", sym: "USD" },
    { re: /\bEUR\b/i, code: "EUR", sym: "EUR" },
    { re: /\bJPY\b/i, code: "JPY", sym: "JPY" },
    { re: /\bCNY\b/i, code: "CNY", sym: "CNY" },
    { re: /\bTHB\b/i, code: "THB", sym: "THB" },
    { re: /\bVND\b/i, code: "VND", sym: "VND" },
    { re: /\bTWD\b/i, code: "TWD", sym: "TWD" },
    { re: /\bHKD\b/i, code: "HKD", sym: "HKD" },
    { re: /\bSGD\b/i, code: "SGD", sym: "SGD" },
    { re: /\bAUD\b/i, code: "AUD", sym: "AUD" },
    { re: /\bCAD\b/i, code: "CAD", sym: "CAD" },
    { re: /\bGBP\b/i, code: "GBP", sym: "GBP" },
    { re: /\bIDR\b/i, code: "IDR", sym: "IDR" },
    { re: /\bMYR\b/i, code: "MYR", sym: "MYR" },
    { re: /\bPHP\b/i, code: "PHP", sym: "PHP" },
    { re: /\bKRW\b/i, code: "KRW", sym: "KRW" }
  ];

  /* ── 기본 문자 정리 ─────────────────────────────────── */
  function cleanText(s) {
    if (s == null) return "";
    var out = String(s);
    /* 전각 숫자·기호 → 반각 */
    out = out.replace(/[\uFF01-\uFF5E]/g, function (ch) {
      return String.fromCharCode(ch.charCodeAt(0) - 0xFEE0);
    });
    out = out.replace(/\u3000/g, " ").replace(/[，٫]/g, ",").replace(/[．。]/g, ".");
    out = out.replace(/[\u2010-\u2015\u2212]/g, "-");
    out = out.replace(/\s+/g, " ").trim();
    return out;
  }

  function stripCurrency(s) {
    return String(s).replace(CUR_TOKEN, " ");
  }

  /* OCR이 통화 기호를 글자로 읽는 흔한 실수 보정: HKS150 → HK$150, S19.99 → $19.99 */
  function fixGlyphs(s) {
    var out = String(s);
    out = out.replace(/\b(HK|NT|US|NZ|MX)\s*[S$](?=\s*\d)/gi, function (m, p) { return p.toUpperCase() + "$"; });
    out = out.replace(/(^|[\s([\"'])S(?=\d)/g, "$1$");
    return out;
  }

  /* 숫자만 남긴 문자열(구분자 포함) — 금액이 아니면 null */
  function numericToken(raw) {
    var s = fixGlyphs(cleanText(raw));
    if (!s) return null;
    s = s.replace(/[()[\]{}]/g, " ");
    var stripped = stripCurrency(s);
    var digits = (stripped.match(/\d/g) || []).length;
    if (!digits) return null;
    /* 통화 표기를 지우고 남은 글자가 OCR 혼동 문자(O·l·S…)뿐이면 숫자로 되살린다.
       TAX·SALE·PRICE 처럼 되살릴 수 없는 글자가 섞이면 금액이 아니다. */
    var letters = stripped.match(/[A-Za-z]/g) || [];
    for (var i = 0; i < letters.length; i++) {
      if (!Object.prototype.hasOwnProperty.call(CONFUSE, letters[i])) return null;
    }
    var mapped = stripped.replace(/[OoQDlI|!SsBZGb]/g, function (ch) { return CONFUSE[ch] || ch; });
    var num = mapped.replace(/[^0-9.,']/g, "");
    num = num.replace(/(\d)'(?=\d)/g, "$1,");
    return num || null;
  }

  /* ── 금액 해석 ─────────────────────────────────────── */
  /* 반환: { value, dec, style, digits, ambiguous, tokens } */
  function parseAmount(raw) {
    var rawClean = cleanText(raw);
    /* 날짜·시간은 가격이 아니다 */
    if (/^(19|20)\d{2}[.\-\/]\d{1,2}[.\-\/]\d{1,2}$/.test(rawClean)) return null;
    if (/^\d{1,2}[.\-\/]\d{1,2}[.\-\/](19|20)\d{2}$/.test(rawClean)) return null;
    if (/^\d{1,2}:\d{2}(:\d{2})?$/.test(rawClean)) return null;

    var num = numericToken(raw);
    if (!num) return null;
    num = num.replace(/[.,]+$/, "");          /* 끝에 붙은 구분자 제거 */
    var stray = null;
    if (/^\d{1,3}(?:[.,]\d{3})+\d$/.test(num)) {
      /* 12,8004 처럼 천 단위 뒤에 숫자 하나가 더 붙었다 → ₫·원 같은 기호를 잘못 읽은 것.
         먼저 잘라낸 값을 쓰고, 원래 숫자도 대안으로 남긴다. */
      stray = parseFloat(num.replace(/[.,]/g, ""));
      num = num.slice(0, -1);
    }
    num = num.replace(/^[.,]+/, function (m) { return m.slice(-1) === "." ? "0." : "0,"; });
    if (!/\d/.test(num)) return null;

    var commaCount = (num.match(/,/g) || []).length;
    var dotCount = (num.match(/\./g) || []).length;
    var decSep = null, style = "plain", ambiguous = false;

    if (commaCount && dotCount) {
      decSep = num.lastIndexOf(",") > num.lastIndexOf(".") ? "," : ".";
      style = "mixed";
    } else if (commaCount || dotCount) {
      var sep = commaCount ? "," : ".";
      var parts = num.split(sep);
      var occ = parts.length - 1;
      var head = parts[0];
      var tail = parts[parts.length - 1];
      var middle = parts.slice(1, -1);
      var allThree = parts.slice(1).every(function (p) { return p.length === 3; });
      if (occ === 1) {
        if (tail.length === 3 && head.length >= 1 && head.length <= 3 && head !== "0") {
          style = "thousands";              /* 1,280 · 1.280 → 1280 */
        } else if (tail.length >= 1 && tail.length <= 2) {
          decSep = sep; style = "decimal";  /* 19.99 · 45,00 · 12,8 */
        } else if (tail.length === 3) {
          decSep = sep; style = "decimal"; ambiguous = true; /* 0.750 처럼 드문 소수 */
        } else {
          style = "thousands";
        }
      } else {
        if (allThree) style = "thousands";                                  /* 1.280.000 */
        else if (middle.every(function (p) { return p.length === 3; }) && tail.length <= 2) {
          decSep = sep; style = "mixed";                                     /* 1,234,567.89 반대 배열 */
        } else style = "thousands";
      }
    }

    var intPart, fracPart = "";
    if (decSep) {
      var idx = num.lastIndexOf(decSep);
      intPart = num.slice(0, idx).replace(/[.,]/g, "");
      fracPart = num.slice(idx + 1).replace(/[.,]/g, "");
    } else {
      intPart = num.replace(/[.,]/g, "");
    }
    intPart = intPart.replace(/^0+(?=\d)/, "");
    if (intPart.length > 12 || fracPart.length > 4) return null;

    var value = parseFloat((intPart || "0") + (fracPart ? "." + fracPart : ""));
    if (!isFinite(value)) return null;

    return {
      value: value,
      dec: fracPart.length,
      style: style,
      digits: intPart.length,
      ambiguous: ambiguous,
      stray: stray,
      tokens: num
    };
  }

  /* OCR로 읽힌 낱말 더미에서 통화 기호를 찾는다 */
  function detectCurrency(text, prefer) {
    var s = fixGlyphs(cleanText(text || ""));
    if (!s) return null;
    var found = [];
    for (var i = 0; i < SYM_RULES.length; i++) {
      var r = SYM_RULES[i];
      if (r.re.test(s)) {
        found.push({ code: r.code, sym: r.sym, also: r.also || [] });
        /* 같은 계열 기호가 여러 번 잡히면 첫 규칙만 */
        if (found.length >= 3) break;
      }
    }
    if (!found.length) return null;
    var pick = found[0];
    var codes = [pick.code].concat(pick.also);
    if (prefer && codes.indexOf(prefer) >= 0) pick = { code: prefer, sym: pick.sym, also: codes };
    return { code: pick.code, sym: pick.sym, all: codes, matches: found };
  }

  /* ── 후보 만들기 ────────────────────────────────────── */
  function collectWords(data) {
    var out = [];
    function push(w) {
      if (!w || !w.text) return;
      var bb = w.bbox || {};
      var x0 = typeof bb.x0 === "number" ? bb.x0 : 0;
      var y0 = typeof bb.y0 === "number" ? bb.y0 : 0;
      var x1 = typeof bb.x1 === "number" ? bb.x1 : 0;
      var y1 = typeof bb.y1 === "number" ? bb.y1 : 0;
      if (x1 <= x0 || y1 <= y0) {
        x1 = x0 + 1; y1 = y0 + 1;
      }
      out.push({
        text: String(w.text).trim(),
        /* Tesseract가 글자 제한 모드에서 0을 주는 경우가 있어, 0은 '모름'으로 보고 중간값을 준다 */
        conf: (typeof w.confidence === "number" && w.confidence > 0) ? w.confidence : 45,
        x0: x0, y0: y0, x1: x1, y1: y1,
        cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, h: Math.max(1, y1 - y0)
      });
    }
    if (data && data.words && data.words.length) {
      data.words.forEach(push);
    } else if (data && data.blocks) {
      data.blocks.forEach(function (b) {
        (b.paragraphs || []).forEach(function (p) {
          (p.lines || []).forEach(function (l) { (l.words || []).forEach(push); });
        });
      });
    }
    return out;
  }

  function overlaps(a, b) {
    var x = Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0));
    var y = Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0));
    return x * y;
  }

  function groupLines(words) {
    var lines = [];
    words.slice().sort(function (a, b) { return a.cy - b.cy || a.x0 - b.x0; }).forEach(function (w) {
      var line = null;
      for (var i = lines.length - 1; i >= 0; i--) {
        if (Math.abs(lines[i].cy - w.cy) < Math.max(10, w.h * 0.55)) { line = lines[i]; break; }
      }
      if (!line) { line = { cy: w.cy, items: [] }; lines.push(line); }
      line.items.push(w);
      line.cy = (line.cy * (line.items.length - 1) + w.cy) / line.items.length;
    });
    lines.forEach(function (l) { l.items.sort(function (a, b) { return a.x0 - b.x0; }); });
    return lines;
  }

  function scoreOf(c, ctx) {
    var conf = c.conf;
    /* 글자 제한(숫자 화이트리스트) 모드에서 통화 글자를 못 읽으면 신뢰도가 5~10까지 떨어진다.
       그런 값은 '못 읽음'으로 보고 중간값으로 올린다 — 가격 글씨 크기와 자릿수가 순위를 가른다. */
    if (conf > 0 && conf < 12) conf = 45;
    var s = conf;
    var v = c.value;
    var digits = String(Math.floor(v)).length;
    if (digits >= 3 && digits <= 6) s += 8;
    else if (digits <= 2) s += 1;
    else if (digits === 7) s += 3;
    else s -= 8;
    if (c.dec === 2) s += 4;
    if (c.dec === 0 && v >= 100 && v % 100 === 0) s += 5;
    if (v < 1) s -= 12;
    if (c.sym) s += 14;
    if (c.merged) s -= 6;
    if (c.ambiguous) s -= 4;
    if (ctx && ctx.H) {
      var rel = c.h / ctx.H;
      s += Math.min(12, Math.round(rel * 110));      /* 사진에서 큰 글씨 = 가격일 확률 ↑ */
    }
    return Math.round(s * 10) / 10;
  }

  /* words: [{text, confidence, bbox}] · W,H: OCR에 쓴 캔버스 크기 */
  function buildCandidates(data, W, H, opts) {
    opts = opts || {};
    var prefer = opts.prefer || "";
    var words = collectWords(data);
    if (!words.length) return [];

    var lines = groupLines(words);
    var cands = [];
    var lineText = {};

    lines.forEach(function (line, li) {
      var txt = line.items.map(function (w) { return w.text; }).join(" ");
      lineText[li] = txt;
      var lineCur = detectCurrency(txt, prefer);

      var symWords = [];
      line.items.forEach(function (w) {
        var parsed = parseAmount(w.text);
        if (!parsed || parsed.value <= 0) {
          var d = detectCurrency(w.text, prefer);
          if (d && w.text.length <= 5) symWords.push({ w: w, cur: d });
        }
      });

      function nearbySym(target) {
        var best = null, bestGap = Infinity;
        symWords.forEach(function (s) {
          var gap = s.w.x1 <= target.x0 ? (target.x0 - s.w.x1) : (s.w.x0 >= target.x1 ? (s.w.x0 - target.x1) : 0);
          if (gap < bestGap) { bestGap = gap; best = s; }
        });
        if (best && bestGap <= Math.max(target.h * 1.8, 24)) return best;
        return null;
      }

      var numericItems = [];
      line.items.forEach(function (w) {
        var parsed = parseAmount(w.text);
        if (!parsed) return;
        numericItems.push(w);
        var sym = nearbySym(w);
        var cur = sym ? sym.cur : lineCur;
        var bb = { x0: w.x0, y0: w.y0, x1: w.x1, y1: w.y1 };
        if (sym) {
          bb.x0 = Math.min(bb.x0, sym.w.x0); bb.y0 = Math.min(bb.y0, sym.w.y0);
          bb.x1 = Math.max(bb.x1, sym.w.x1); bb.y1 = Math.max(bb.y1, sym.w.y1);
        }
        cands.push({
          value: parsed.value, dec: parsed.dec, style: parsed.style, ambiguous: parsed.ambiguous,
          conf: w.conf, sym: cur ? cur.sym : "", hint: cur ? cur.code : "",
          also: cur ? cur.all : [], bbox: bb, h: bb.y1 - bb.y0, raw: cleanText(w.text), merged: false
        });
        if (parsed.stray) {
          cands.push({
            value: parsed.stray, dec: 0, style: "merged", ambiguous: false,
            conf: w.conf - 14, sym: cur ? cur.sym : "", hint: cur ? cur.code : "",
            also: cur ? cur.all : [], bbox: bb, h: bb.y1 - bb.y0, raw: cleanText(w.text), merged: true
          });
        }
      });

      /* 붙어 있는 숫자 두 개 합치기: "1" + "280" = 1280 · "12" + "000" = 12000 */
      for (var i = 0; i < numericItems.length - 1; i++) {
        var a = numericItems[i], b = numericItems[i + 1];
        var gap = b.x0 - a.x1;
        if (gap > Math.max(a.h * 0.5, 12)) continue;
        var ta = numericToken(a.text), tb = numericToken(b.text);
        if (!ta || !tb) continue;
        if (!/^\d{1,3}$/.test(ta) || !/^\d{1,4}$/.test(tb)) continue;
        var joined = parseAmount(ta + tb);
        if (!joined || joined.value <= 0) continue;
        var sym2 = nearbySym(a) || nearbySym(b);
        var cur2 = sym2 ? sym2.cur : lineCur;
        cands.push({
          value: joined.value, dec: 0, style: "merged", ambiguous: false,
          conf: Math.min(a.conf, b.conf) - 6, sym: cur2 ? cur2.sym : "", hint: cur2 ? cur2.code : "",
          also: cur2 ? cur2.all : [],
          bbox: { x0: a.x0, y0: Math.min(a.y0, b.y0), x1: b.x1, y1: Math.max(a.y1, b.y1) },
          h: Math.max(a.h, b.h), raw: ta + " " + tb, merged: true
        });
      }
    });

    /* 같은 금액은 한 번만 — 점수 높은 쪽, 상자는 겹치지 않으면 따로 둔다 */
    var kept = [];
    cands.forEach(function (c) {
      c.score = scoreOf(c, { H: H });
      var dup = null;
      for (var i = 0; i < kept.length; i++) {
        if (Math.abs(kept[i].value - c.value) < 0.005) { dup = kept[i]; break; }
      }
      if (!dup) { kept.push(c); return; }
      var ov = overlaps(dup.bbox, c.bbox);
      var area = Math.min((dup.bbox.x1 - dup.bbox.x0) * (dup.bbox.y1 - dup.bbox.y0),
                          (c.bbox.x1 - c.bbox.x0) * (c.bbox.y1 - c.bbox.y0));
      if (ov > area * 0.35) {
        if (c.score > dup.score) { dup.score = c.score; dup.bbox = c.bbox; dup.conf = c.conf; dup.sym = dup.sym || c.sym; dup.hint = dup.hint || c.hint; }
      } else {
        c.double = true;     /* 같은 금액이 사진 다른 곳에도 — 후보로 남긴다 */
        kept.push(c);
      }
    });

    kept.sort(function (a, b) { return b.score - a.score; });
    /* 너무 낮은 점수(잡음)는 버린다 */
    var top = kept.length ? kept[0].score : 0;
    var out = kept.filter(function (c) { return c.score >= Math.max(18, top - 45); }).slice(0, 10);

    out.forEach(function (c) {
      c.nx = W ? c.bbox.x0 / W : 0;
      c.ny = H ? c.bbox.y0 / H : 0;
      c.nw = W ? (c.bbox.x1 - c.bbox.x0) / W : 0;
      c.nh = H ? (c.bbox.y1 - c.bbox.y0) / H : 0;
    });
    return out;
  }

  var api = {
    cleanText: cleanText,
    fixGlyphs: fixGlyphs,
    numericToken: numericToken,
    parseAmount: parseAmount,
    detectCurrency: detectCurrency,
    collectWords: collectWords,
    buildCandidates: buildCandidates,
    scoreOf: scoreOf
  };

  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.SRParse = api;
})(typeof window !== "undefined" ? window : globalThis);
