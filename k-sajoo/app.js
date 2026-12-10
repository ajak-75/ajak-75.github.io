/* K-Sajoo — app.js (v2)
   화면은 engine.js 가 돌려준 표준 JSON 하나만 받아 그린다. 계산은 하지 않는다.
   v2: 양력·음력 입력, 심층 풀이, K-스타 궁합·2인 궁합, 결과/궁합 PNG 카드. */
(function () {
  'use strict';

  var K = window.KSajoo;
  var I = window.KSAJOO_I18N;
  var LANGS = ['ko', 'en', 'ja', 'zh', 'zh-tw', 'es', 'fr', 'de', 'pt', 'vi', 'id'];
  var ELEM_ORDER = ['wood', 'fire', 'earth', 'metal', 'water'];
  var ELEM_INDEX = { wood: 0, fire: 1, earth: 2, metal: 3, water: 4 };
  var GOD_INDEX = { bigyeon: 0, geopjae: 1, siksin: 2, sangwan: 3, pyeonjae: 4, jeongjae: 5, pyeongwan: 6, jeonggwan: 7, pyeonin: 8, jeongin: 9 };

  /* 출생 국가 — 도시가 아니라 나라 단위. IANA 타임존과 대표 경도(진태양시 보정).
     미국·호주처럼 표준시가 갈리는 나라는 권역을 나눠 둔다. 첫 항목이 기본값이다. */
  var COUNTRIES = [
    { id: 'kr', region: 'KR', ko: '대한민국', en: 'South Korea', tz: 'Asia/Seoul', lon: 126.978 },
    { id: 'jp', region: 'JP', ko: '일본', en: 'Japan', tz: 'Asia/Tokyo', lon: 139.6917 },
    { id: 'cn', region: 'CN', ko: '중국', en: 'China', tz: 'Asia/Shanghai', lon: 116.4074 },
    { id: 'tw', region: 'TW', ko: '대만', en: 'Taiwan', tz: 'Asia/Taipei', lon: 121.5654 },
    { id: 'hk', region: 'HK', ko: '홍콩', en: 'Hong Kong', tz: 'Asia/Hong_Kong', lon: 114.1694 },
    { id: 'sg', region: 'SG', ko: '싱가포르', en: 'Singapore', tz: 'Asia/Singapore', lon: 103.8198 },
    { id: 'th', region: 'TH', ko: '태국', en: 'Thailand', tz: 'Asia/Bangkok', lon: 100.5018 },
    { id: 'vn', region: 'VN', ko: '베트남', en: 'Vietnam', tz: 'Asia/Ho_Chi_Minh', lon: 105.8342 },
    { id: 'id', region: 'ID', ko: '인도네시아', en: 'Indonesia', tz: 'Asia/Jakarta', lon: 106.8456 },
    { id: 'ph', region: 'PH', ko: '필리핀', en: 'Philippines', tz: 'Asia/Manila', lon: 120.9842 },
    { id: 'my', region: 'MY', ko: '말레이시아', en: 'Malaysia', tz: 'Asia/Kuala_Lumpur', lon: 101.6869 },
    { id: 'in', region: 'IN', ko: '인도', en: 'India', tz: 'Asia/Kolkata', lon: 77.209 },
    { id: 'bd', region: 'BD', ko: '방글라데시', en: 'Bangladesh', tz: 'Asia/Dhaka', lon: 90.4125 },
    { id: 'np', region: 'NP', ko: '네팔', en: 'Nepal', tz: 'Asia/Kathmandu', lon: 85.324 },
    { id: 'mm', region: 'MM', ko: '미얀마', en: 'Myanmar', tz: 'Asia/Yangon', lon: 96.1561 },
    { id: 'kh', region: 'KH', ko: '캄보디아', en: 'Cambodia', tz: 'Asia/Phnom_Penh', lon: 104.9219 },
    { id: 'mn', region: 'MN', ko: '몽골', en: 'Mongolia', tz: 'Asia/Ulaanbaatar', lon: 106.9057 },
    { id: 'kz', region: 'KZ', ko: '카자흐스탄', en: 'Kazakhstan', tz: 'Asia/Almaty', lon: 76.8865 },
    { id: 'uz', region: 'UZ', ko: '우즈베키스탄', en: 'Uzbekistan', tz: 'Asia/Tashkent', lon: 69.2401 },
    { id: 'ae', region: 'AE', ko: '아랍에미리트', en: 'United Arab Emirates', tz: 'Asia/Dubai', lon: 55.2708 },
    { id: 'sa', region: 'SA', ko: '사우디아라비아', en: 'Saudi Arabia', tz: 'Asia/Riyadh', lon: 46.6753 },
    { id: 'il', region: 'IL', ko: '이스라엘', en: 'Israel', tz: 'Asia/Jerusalem', lon: 34.7818 },
    { id: 'tr', region: 'TR', ko: '터키', en: 'Türkiye', tz: 'Europe/Istanbul', lon: 28.9784 },
    { id: 'ir', region: 'IR', ko: '이란', en: 'Iran', tz: 'Asia/Tehran', lon: 51.389 },
    { id: 'gb', region: 'GB', ko: '영국', en: 'United Kingdom', tz: 'Europe/London', lon: -0.1276 },
    { id: 'ie', region: 'IE', ko: '아일랜드', en: 'Ireland', tz: 'Europe/Dublin', lon: -6.2603 },
    { id: 'fr', region: 'FR', ko: '프랑스', en: 'France', tz: 'Europe/Paris', lon: 2.3522 },
    { id: 'de', region: 'DE', ko: '독일', en: 'Germany', tz: 'Europe/Berlin', lon: 13.405 },
    { id: 'es', region: 'ES', ko: '스페인', en: 'Spain', tz: 'Europe/Madrid', lon: -3.7038 },
    { id: 'pt', region: 'PT', ko: '포르투갈', en: 'Portugal', tz: 'Europe/Lisbon', lon: -9.1393 },
    { id: 'it', region: 'IT', ko: '이탈리아', en: 'Italy', tz: 'Europe/Rome', lon: 12.4964 },
    { id: 'nl', region: 'NL', ko: '네덜란드', en: 'Netherlands', tz: 'Europe/Amsterdam', lon: 4.9041 },
    { id: 'be', region: 'BE', ko: '벨기에', en: 'Belgium', tz: 'Europe/Brussels', lon: 4.3517 },
    { id: 'ch', region: 'CH', ko: '스위스', en: 'Switzerland', tz: 'Europe/Zurich', lon: 8.5417 },
    { id: 'at', region: 'AT', ko: '오스트리아', en: 'Austria', tz: 'Europe/Vienna', lon: 16.3738 },
    { id: 'se', region: 'SE', ko: '스웨덴', en: 'Sweden', tz: 'Europe/Stockholm', lon: 18.0686 },
    { id: 'no', region: 'NO', ko: '노르웨이', en: 'Norway', tz: 'Europe/Oslo', lon: 10.7522 },
    { id: 'dk', region: 'DK', ko: '덴마크', en: 'Denmark', tz: 'Europe/Copenhagen', lon: 12.5683 },
    { id: 'fi', region: 'FI', ko: '핀란드', en: 'Finland', tz: 'Europe/Helsinki', lon: 24.9384 },
    { id: 'pl', region: 'PL', ko: '폴란드', en: 'Poland', tz: 'Europe/Warsaw', lon: 21.0122 },
    { id: 'cz', region: 'CZ', ko: '체코', en: 'Czechia', tz: 'Europe/Prague', lon: 14.4378 },
    { id: 'gr', region: 'GR', ko: '그리스', en: 'Greece', tz: 'Europe/Athens', lon: 23.7275 },
    { id: 'ua', region: 'UA', ko: '우크라이나', en: 'Ukraine', tz: 'Europe/Kyiv', lon: 30.5234 },
    { id: 'ru', region: 'RU', ko: '러시아', en: 'Russia', tz: 'Europe/Moscow', lon: 37.6173 },
    { id: 'us-east', region: 'US', ko: '미국 (동부)', en: 'United States (Eastern)', tz: 'America/New_York', lon: -74.006, sub: 'usEast' },
    { id: 'us-central', region: 'US', ko: '미국 (중부)', en: 'United States (Central)', tz: 'America/Chicago', lon: -87.6298, sub: 'usCentral' },
    { id: 'us-mountain', region: 'US', ko: '미국 (산악)', en: 'United States (Mountain)', tz: 'America/Denver', lon: -104.9903, sub: 'usMountain' },
    { id: 'us-west', region: 'US', ko: '미국 (서부)', en: 'United States (Western)', tz: 'America/Los_Angeles', lon: -118.2437, sub: 'usWest' },
    { id: 'us-hawaii', region: 'US', ko: '미국 (하와이)', en: 'United States (Hawaii)', tz: 'Pacific/Honolulu', lon: -157.8583, sub: 'usHawaii' },
    { id: 'ca', region: 'CA', ko: '캐나다', en: 'Canada', tz: 'America/Toronto', lon: -79.3832 },
    { id: 'mx', region: 'MX', ko: '멕시코', en: 'Mexico', tz: 'America/Mexico_City', lon: -99.1332 },
    { id: 'br', region: 'BR', ko: '브라질', en: 'Brazil', tz: 'America/Sao_Paulo', lon: -46.6333 },
    { id: 'ar', region: 'AR', ko: '아르헨티나', en: 'Argentina', tz: 'America/Argentina/Buenos_Aires', lon: -58.3816 },
    { id: 'cl', region: 'CL', ko: '칠레', en: 'Chile', tz: 'America/Santiago', lon: -70.6693 },
    { id: 'pe', region: 'PE', ko: '페루', en: 'Peru', tz: 'America/Lima', lon: -77.0428 },
    { id: 'co', region: 'CO', ko: '콜롬비아', en: 'Colombia', tz: 'America/Bogota', lon: -74.0721 },
    { id: 'au-east', region: 'AU', ko: '호주 (동부)', en: 'Australia (Eastern)', tz: 'Australia/Sydney', lon: 151.2093, sub: 'auEast' },
    { id: 'au-central', region: 'AU', ko: '호주 (중부)', en: 'Australia (Central)', tz: 'Australia/Adelaide', lon: 138.6007, sub: 'auCentral' },
    { id: 'nz', region: 'NZ', ko: '뉴질랜드', en: 'New Zealand', tz: 'Pacific/Auckland', lon: 174.7633 },
    { id: 'eg', region: 'EG', ko: '이집트', en: 'Egypt', tz: 'Africa/Cairo', lon: 31.2357 },
    { id: 'za', region: 'ZA', ko: '남아프리카공화국', en: 'South Africa', tz: 'Africa/Johannesburg', lon: 28.0473 },
    { id: 'ng', region: 'NG', ko: '나이지리아', en: 'Nigeria', tz: 'Africa/Lagos', lon: 3.3792 },
    { id: 'ke', region: 'KE', ko: '케냐', en: 'Kenya', tz: 'Africa/Nairobi', lon: 36.8219 },
    { id: 'ma', region: 'MA', ko: '모로코', en: 'Morocco', tz: 'Africa/Casablanca', lon: -7.5898 },
  ];

  var state = {
    lang: 'ko', result: null, country: COUNTRIES[0], resultCountry: COUNTRIES[0], preview: false,
    lastRequest: null, calendar: 'solar', partnerCalendar: 'solar', chemi: null, chemiMeta: null
  };

  /* 결과 카드·궁합 카드 배경에 깔 일월오봉도 원화 */
  var art = new Image();
  art.src = './bg-ilwol.jpg';
  var artReady = false;
  art.onload = function () { artReady = true; };

  /* ── 작은 도구 ────────────────────────────────────────────── */
  function $(id) { return document.getElementById(id); }
  function dict() { return I[state.lang] || I.en; }
  function ui(key) {
    var d = dict();
    return (d.ui && d.ui[key]) || (I.en.ui && I.en.ui[key]) || key;
  }
  function vars(text, map) {
    return String(text).replace(/\{(\w+)\}/g, function (m, k) { return map[k] !== undefined ? map[k] : m; });
  }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = text;
    return n;
  }
  function localeTag() { return state.lang === 'zh-tw' ? 'zh-TW' : state.lang; }
  /* 국가 이름 — 한국어·영어는 데이터에 적힌 그대로, 나머지 언어는 브라우저의 지역 이름 표기를 쓴다. */
  var regionNames = {};
  function regionName(lang) {
    if (regionNames[lang] === undefined) {
      var dn = null;
      try {
        if (typeof Intl !== 'undefined' && Intl.DisplayNames) {
          dn = new Intl.DisplayNames([lang === 'zh-tw' ? 'zh-TW' : lang], { type: 'region' });
        }
      } catch (e) { dn = null; }
      regionNames[lang] = dn;
    }
    return regionNames[lang];
  }
  function countryLabel(c) {
    if (state.lang === 'ko') return c.ko;
    if (state.lang === 'en') return c.en;
    var base = c.en;
    var dn = regionName(state.lang);
    if (dn) {
      try {
        var name = dn.of(c.region);
        if (name && name !== c.region) base = name;
      } catch (e) {}
    }
    return c.sub ? base + ' (' + ui(c.sub) + ')' : base;
  }
  function countryById(id) {
    for (var i = 0; i < COUNTRIES.length; i++) if (COUNTRIES[i].id === id) return COUNTRIES[i];
    return COUNTRIES[0];
  }
  function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  function fmtTz(iso, tz) {
    try {
      return new Intl.DateTimeFormat(localeTag(), {
        timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit',
        hour: '2-digit', minute: '2-digit', hour12: false
      }).format(new Date(iso));
    } catch (e) { return iso; }
  }
  function fmtOffset(min) {
    var sign = min < 0 ? '-' : '+';
    var abs = Math.abs(min);
    var h = Math.floor(abs / 60), m = Math.round(abs % 60);
    return 'UTC' + sign + (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m;
  }
  function prettySolar(s) { return String(s).replace('T', ' '); }
  function ganzhiOf(f, d) {
    /* 한국어는 한자 없이 '병오'처럼 간지 한글만 (병화 오(말)은 화면에서 길다) */
    if (state.lang === 'ko') return K.STEMS[f.stem] + K.BRANCHES[f.branch];
    return d.stems[f.stem] + ' ' + d.animals[f.branch];
  }
  function lunarLabel(lunar) {
    if (!lunar) return '';
    return lunar.year + '-' + pad2(lunar.month) + '-' + pad2(lunar.day) +
      ' (' + (lunar.leap ? ui('leapWord') : ui('plainWord')) + ')';
  }

  /* ── 언어 ─────────────────────────────────────────────────── */
  function normLang(raw) {
    var v = String(raw || 'en').toLowerCase();
    if (v.indexOf('zh') === 0) return /tw|hk|hant/.test(v) ? 'zh-tw' : 'zh';
    var base = v.split('-')[0];
    return I[base] ? base : 'en';
  }

  function buildLangSelect() {
    var sel = $('langSelect');
    sel.innerHTML = '';
    LANGS.forEach(function (code) {
      var o = document.createElement('option');
      o.value = code;
      o.textContent = I[code].name;
      sel.appendChild(o);
    });
    sel.value = state.lang;
  }

  function applyLang(code, keepResult) {
    state.lang = I[code] ? code : 'en';
    document.documentElement.lang = state.lang === 'zh-tw' ? 'zh-Hant' : state.lang;
    try { localStorage.setItem('ksajoo.lang', state.lang); } catch (e) {}
    $('langSelect').value = state.lang;

    var nodes = document.querySelectorAll('[data-i18n]');
    for (var i = 0; i < nodes.length; i++) {
      var key = nodes[i].getAttribute('data-i18n');
      if (ui(key)) nodes[i].textContent = ui(key);
    }
    var holders = document.querySelectorAll('[data-i18n-placeholder]');
    for (var h = 0; h < holders.length; h++) {
      var phKey = holders[h].getAttribute('data-i18n-placeholder');
      if (ui(phKey)) holders[h].setAttribute('placeholder', ui(phKey));
    }
    document.title = 'K-Sajoo — ' + ui('brandSub');

    buildPlaceSelect();
    buildLunarSelects();
    applyPartnerCalendar();
    if (state.result && keepResult) render(state.result, true);
    else updateLeapHint();
    if (state.chemi && state.chemiMeta) renderChemi(state.chemi, state.chemiMeta);
  }

  function buildPlaceSelect() {
    var sel = $('place');
    var current = countryById(sel.value || state.country.id).id;
    sel.innerHTML = '';
    COUNTRIES.forEach(function (c) {
      var o = document.createElement('option');
      o.value = c.id;
      o.textContent = countryLabel(c);
      sel.appendChild(o);
    });
    sel.value = current;
    state.country = countryById(sel.value);
  }

  /* ── 달력 (양력 / 음력) ───────────────────────────────────── */
  function currentCalendar() {
    var picked = document.querySelector('input[name="calendarType"]:checked');
    return picked ? picked.value : 'solar';
  }

  /* 음력 셀렉트는 본인(prefix 'lunar')과 궁합 상대(prefix 'partnerLunar')가 같은 규칙을 쓴다. */
  function buildLunarRow(prefix, hintId, calendar) {
    var ySel = $(prefix + 'Year'), mSel = $(prefix + 'Month'), dSel = $(prefix + 'Day');
    if (!ySel || !mSel || !dSel) return;
    var keepY = ySel.value, keepM = mSel.value, keepD = dSel.value;
    ySel.innerHTML = '';
    for (var y = K.LUNAR_BASE_YEAR; y <= K.LUNAR_LAST_YEAR; y++) {
      var o = document.createElement('option');
      o.value = String(y); o.textContent = String(y) + ui('unitYear');
      ySel.appendChild(o);
    }
    if (keepY) ySel.value = keepY;
    else ySel.value = String(new Date().getFullYear());

    mSel.innerHTML = '';
    for (var m = 1; m <= 12; m++) {
      var om = document.createElement('option');
      om.value = String(m); om.textContent = String(m) + ui('unitMonth');
      mSel.appendChild(om);
    }
    if (keepM) mSel.value = keepM;

    var y2 = parseInt(ySel.value, 10), m2 = parseInt(mSel.value, 10);
    var leap = calendar === 'lunarLeap' && K.lunarLeapMonth(y2) === m2;
    var len = K.lunarMonthLength(y2, m2, leap) || 29;
    dSel.innerHTML = '';
    for (var d = 1; d <= len; d++) {
      var od = document.createElement('option');
      od.value = String(d); od.textContent = String(d) + ui('unitDay');
      dSel.appendChild(od);
    }
    if (keepD && parseInt(keepD, 10) <= len) dSel.value = keepD;
    updateLunarHint(prefix, hintId, calendar);
  }

  function updateLunarHint(prefix, hintId, calendar) {
    var hint = $(hintId);
    if (!hint) return;
    if (calendar === 'solar') { hint.textContent = ''; return; }
    var y = parseInt($(prefix + 'Year').value, 10);
    var m = parseInt($(prefix + 'Month').value, 10);
    var leap = K.lunarLeapMonth(y);
    if (!leap) hint.textContent = ui('leapNone');
    else hint.textContent = vars(ui('leapAvailable'), { year: y, month: leap });
    if (calendar === 'lunarLeap' && leap && leap !== m) {
      /* 윤달이 있는 해라도 고른 달이 윤달이 아니면 알려 준다 */
      var pickedMonth = $(prefix + 'Month');
      pickedMonth.dataset.leap = String(leap);
    }
  }

  /* 음력 셀렉트 값을 'YYYY-MM-DD'로 — 없거나 범위 밖이면 오류 키 */
  function readLunar(prefix, calendar) {
    var y = parseInt($(prefix + 'Year').value, 10);
    var m = parseInt($(prefix + 'Month').value, 10);
    var d = parseInt($(prefix + 'Day').value, 10);
    if (!(y >= K.LUNAR_BASE_YEAR && y <= K.LUNAR_LAST_YEAR)) return { error: 'errLunarRange' };
    if (calendar === 'lunarLeap' && K.lunarLeapMonth(y) !== m) return { error: 'errLunarDate' };
    return { date: y + '-' + pad2(m) + '-' + pad2(d) };
  }

  function buildLunarSelects() {
    buildLunarRow('lunar', 'leapHint', currentCalendar());
  }

  function updateLeapHint() {
    updateLunarHint('lunar', 'leapHint', currentCalendar());
  }

  function applyCalendar() {
    state.calendar = currentCalendar();
    var lunar = state.calendar !== 'solar';
    $('solarDateField').hidden = lunar;
    $('lunarDateField').hidden = !lunar;
    buildLunarSelects();
  }

  /* ── 궁합 상대의 달력 ─────────────────────────────────────── */
  function currentPartnerCalendar() {
    var picked = document.querySelector('input[name="partnerCalendar"]:checked');
    return picked ? picked.value : 'solar';
  }

  function applyPartnerCalendar() {
    state.partnerCalendar = currentPartnerCalendar();
    var lunar = state.partnerCalendar !== 'solar';
    $('partnerSolarField').hidden = lunar;
    $('partnerLunarField').hidden = !lunar;
    buildLunarRow('partnerLunar', 'partnerLeapHint', state.partnerCalendar);
  }

  /* ── 계산 실행 ────────────────────────────────────────────── */
  function run(scroll) {
    var dateVal = $('birthDate').value;
    var timeVal = $('birthTime').value;
    var unknown = $('timeUnknown').checked;
    var err = $('formError');
    err.hidden = true;
    var calendar = currentCalendar();

    var req = {
      birthTime: unknown ? null : timeVal,
      timeUnknown: unknown,
      timezone: countryById($('place').value).tz,
      longitude: countryById($('place').value).lon,
      trueSolarTime: (document.querySelector('input[name="timeBasis"]:checked') || {}).value !== 'standard',
      calendarType: calendar === 'solar' ? 'solar' : 'lunar',
      lunarLeap: calendar === 'lunarLeap',
      gender: $('gender').value || null,
      jasi: $('jasi').value,
      refYear: new Date().getFullYear()
    };

    if (calendar === 'solar') {
      if (!dateVal) { showError(ui('errDate')); return; }
      var year = parseInt(dateVal.slice(0, 4), 10);
      if (year < 1900 || year > 2100) { showError(ui('errRange')); return; }
      req.birthDate = dateVal;
    } else {
      var lunarInput = readLunar('lunar', calendar);
      if (lunarInput.error) { showError(ui(lunarInput.error)); return; }
      req.birthDate = lunarInput.date;
    }

    if (!unknown && !timeVal) { showError(ui('errTime')); return; }

    var country = countryById($('place').value);
    state.country = country;

    var result = K.compute(req);
    if (!result.ok) {
      if (result.error === 'out_of_range') showError(ui('errRange'));
      else if (result.error === 'lunar_out_of_range') showError(ui('errLunarRange'));
      else if (result.error === 'invalid_lunar_date') showError(ui('errLunarDate'));
      else showError(ui('errDate'));
      return;
    }
    state.resultCountry = country;
    state.lastRequest = req;
    render(result);
    if (scroll) $('result').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function showError(msg) {
    var err = $('formError');
    err.textContent = msg;
    err.hidden = false;
  }

  /* ── 그리기 ───────────────────────────────────────────────── */
  function render(result, keepScroll) {
    state.result = result;
    var d = dict(), L = d.ui;

    var panel = $('result');
    panel.hidden = false;

    var when = result.meta.birthDate + (result.meta.birthTime ? ' · ' + result.meta.birthTime : '') +
      ' · ' + countryLabel(state.resultCountry);
    $('resultSub').textContent = when;

    var lunarEl = $('resultLunar');
    if (result.meta.lunar) {
      if (result.meta.calendarType === 'lunar') {
        lunarEl.textContent = vars(L.lunarNote, { lunar: lunarLabel(result.meta.lunar), solar: result.meta.birthDate });
      } else {
        lunarEl.textContent = vars(L.lunarBirth, { date: lunarLabel(result.meta.lunar) });
      }
      lunarEl.hidden = false;
    } else {
      lunarEl.hidden = true;
    }

    var notes = [result.meta.trueSolarTime ? L.noteSolar : L.noteStandard];
    if (result.meta.timeUnknown) notes.push(L.unknownTimeNote);
    if (result.meta.term.nearBoundary) notes.push(L.noteBoundary);
    var noteEl = $('resultNote');
    noteEl.textContent = notes.join(' ');
    noteEl.hidden = notes.length === 0;

    /* 기둥 */
    var pillars = $('pillars');
    pillars.innerHTML = '';
    ['year', 'month', 'day', 'hour'].forEach(function (key, idx) {
      pillars.appendChild(pillarCard(key, result.pillars[key], idx === 2, d, L));
    });

    /* 일간 */
    var dm = result.dayMaster;
    var eIdx = ELEM_INDEX[dm.element];
    $('dmName').textContent = d.stems[dm.index] + ' · ' + d.elements[eIdx];
    $('dmName').className = 'dm-name el-' + dm.element;
    $('dmStory').textContent = d.stemImages[dm.index] + ' — ' + d.elementStories[eIdx];

    /* 오행 */
    var box = $('elements');
    box.innerHTML = '';
    ELEM_ORDER.forEach(function (name) {
      var row = el('div', 'el-row el-' + name);
      var nameEl = el('span', 'el-name', d.elements[ELEM_INDEX[name]]);
      var bar = el('div', 'el-bar');
      var fill = document.createElement('i');
      fill.style.width = Math.max(2, result.fiveElements.percent[name]) + '%';
      bar.appendChild(fill);
      var count = el('span', 'el-count', String(result.fiveElements.counts[name]));
      row.appendChild(nameEl); row.appendChild(bar); row.appendChild(count);
      box.appendChild(row);
    });

    var counts = result.fiveElements.counts;
    var absent = result.fiveElements.absent;
    var maxC = 0, minC = 99;
    ELEM_ORDER.forEach(function (e) { maxC = Math.max(maxC, counts[e]); minC = Math.min(minC, counts[e]); });
    var balance;
    if (!absent && maxC - minC <= 1) {
      balance = d.balance.steady;
    } else {
      balance = vars(d.balance.dominant, { element: d.elements[ELEM_INDEX[result.fiveElements.dominant]] });
      if (absent) balance += ' ' + vars(d.balance.absent, { element: d.elements[ELEM_INDEX[absent]] });
    }
    $('balanceLine').textContent = balance;

    /* 십성 */
    var chips = $('tenGods');
    chips.innerHTML = '';
    K.TEN_GODS.forEach(function (key, i) {
      var n = result.tenGods.counts[key] || 0;
      if (!n) return;
      var chip = el('span', 'chip');
      chip.appendChild(el('b', null, d.tenGods[i]));
      chip.appendChild(el('span', null, '×' + n));
      chips.appendChild(chip);
    });

    /* 대운 */
    var daeunBlock = $('daeunBlock');
    if (result.daeun) {
      daeunBlock.hidden = false;
      $('daeunDir').textContent = (result.daeun.forward ? L.daeunForward : L.daeunBackward) + ' · ' +
        vars(L.daeunStart, { age: result.daeun.startAge });
      var listEx = $('daeunList');
      listEx.innerHTML = '';
      result.daeun.list.forEach(function (it) {
        var li = document.createElement('li');
        li.appendChild(el('span', 'da-age', vars(L.daeunAge, { age: it.startAge })));
        var nm = el('span', 'da-name', d.stems[it.stem]);
        nm.classList.add('el-' + K.ELEMENTS[K.STEM_ELEMENT[it.stem]]);
        li.appendChild(nm);
        li.appendChild(el('span', 'da-branch', d.animals[it.branch]));
        li.appendChild(el('span', 'da-god', d.tenGods[GOD_INDEX[it.tenGod]] || ''));
        listEx.appendChild(li);
      });
    } else {
      daeunBlock.hidden = true;
    }

    renderReading(result);

    /* 근거 */
    var dl = $('details');
    dl.innerHTML = '';
    function row(label, value) {
      var wrap = document.createElement('div');
      wrap.appendChild(el('dt', null, label));
      wrap.appendChild(el('dd', null, value));
      dl.appendChild(wrap);
    }
    row(L.detailUtc, fmtTz(result.meta.utc, 'UTC'));
    row(L.detailKst, fmtTz(result.meta.kst, 'UTC') + ' (GMT+9)');
    row(L.detailSolar, prettySolar(result.meta.solarTime));
    row(L.detailOffset, fmtOffset(result.meta.offsetMinutes));
    row(L.detailTerm, fmtTz(result.meta.term.at, result.meta.timezone) + ' (' + countryLabel(state.resultCountry) + ')');

    /* 궁합 자리 열기 — 명식이 바뀌면 이전 궁합은 지운다 */
    $('chemiBlock').hidden = false;
    resetChemi();

    if (!keepScroll && !state.preview) { /* 첫 결과에서만 안내 없이 그대로 */ }
    window.__KSAJOO_LAST = result;
  }

  /* ── 심층 풀이 ────────────────────────────────────────────── */
  function renderReading(result) {
    var d = dict(), L = d.ui, deep = d.deep;
    if (!deep) { $('readingBlock').hidden = true; return; }
    $('readingBlock').hidden = false;
    var rd = result.reading;
    var dmIdx = result.dayMaster.index;

    $('traitBody').textContent = deep.traits[dmIdx];
    $('strengthBadge').textContent = L['strength' + cap(rd.strength)];
    $('strengthBody').textContent = deep.strength[rd.strength];

    var wealthCount = (result.tenGods.counts.jeongjae || 0) + (result.tenGods.counts.pyeonjae || 0);
    var wealthText = deep.wealth[ELEM_INDEX[result.dayMaster.element]];
    if (wealthCount === 0) wealthText += ' ' + deep.wealthNote.none;
    else if (wealthCount >= 2) wealthText += ' ' + deep.wealthNote.many;
    $('wealthBody').textContent = wealthText;

    var authCount = (result.tenGods.counts.jeonggwan || 0) + (result.tenGods.counts.pyeongwan || 0);
    var branchEl = result.pillars.day.branchElement;
    var relText = deep.relation[ELEM_INDEX[branchEl]];
    if (authCount === 0) relText += ' ' + deep.relationNote.none;
    else if (authCount >= 2) relText += ' ' + deep.relationNote.many;
    $('relationBody').textContent = relText;

    var flows = rd.yearFlows;
    $('flowLabel').textContent = vars(L.flowLabel, { y1: flows[0].year, y2: flows[1].year });
    var fl = $('flowList');
    fl.innerHTML = '';
    flows.forEach(function (f) {
      var li = document.createElement('li');
      li.appendChild(el('span', 'flow-year', vars(L.flowLine, {
        year: f.year,
        ganzhi: ganzhiOf(f, d),
        tenGod: d.tenGods[GOD_INDEX[f.tenGod]]
      })));
      li.appendChild(el('span', 'flow-text', deep.flow[GOD_INDEX[f.tenGod]] + ' ' + deep.flowRelation[f.relation]));
      fl.appendChild(li);
    });

    var today = rd.today;
    var todayLabel;
    try {
      todayLabel = new Intl.DateTimeFormat(localeTag(), { month: 'long', day: 'numeric' }).format(new Date());
    } catch (e) { todayLabel = today.date; }
    $('dailyLine').textContent = vars(L.dailyToday, { date: todayLabel, tenGod: d.tenGods[GOD_INDEX[today.tenGod]] });
    $('dailyColor').textContent = deep.colors[ELEM_INDEX[today.luckyElement]];
    $('dailyNumbers').textContent = today.luckyNumbers.join(' · ');
    $('dailyAdvice').textContent = deep.daily[GOD_INDEX[today.tenGod]];
  }

  function pillarCard(key, p, isDay, d, L) {
    var card = el('div', 'pillar');
    var labels = { year: L.pillarYear, month: L.pillarMonth, day: L.pillarDay, hour: L.pillarHour };
    card.appendChild(el('p', 'pillar-label', labels[key]));
    if (!p) {
      card.classList.add('is-empty');
      card.appendChild(el('p', 'pillar-stem', L.hourUnknown));
      card.appendChild(el('p', 'pillar-branch', '—'));
      return card;
    }
    var stem = el('p', 'pillar-stem', d.stems[p.stem]);
    stem.classList.add('el-' + p.stemElement);
    card.appendChild(stem);
    card.appendChild(el('p', 'pillar-branch', d.animals[p.branch]));
    var god = isDay ? L.selfGod : d.tenGods[GOD_INDEX[p.tenGod]];
    card.appendChild(el('p', 'pillar-god', god));
    return card;
  }

  /* ── K-스타 궁합 ──────────────────────────────────────────
     정해진 명단은 없다. 좋아하는 스타(또는 연인·친구)의 이름과 생년월일을 직접 받아 본다.
     아이유·차은우 같은 이름은 입력란 예시로만 쓸고, 목록에 가두지 않는다. */
  function partnerRequest(calendar, dateStr, timeUnknown, timeVal) {
    return {
      birthDate: dateStr,
      birthTime: timeUnknown ? null : timeVal,
      timeUnknown: timeUnknown,
      calendarType: calendar === 'solar' ? 'solar' : 'lunar',
      lunarLeap: calendar === 'lunarLeap',
      timezone: state.country.tz,
      longitude: state.country.lon,
      refYear: new Date().getFullYear()
    };
  }

  function pickChemi(e) {
    if (e && e.preventDefault) e.preventDefault();
    if (!state.result || !state.lastRequest) return;
    var err = $('chemiError');
    err.hidden = true;
    function fail(key) { err.textContent = ui(key); err.hidden = false; }

    var name = $('partnerName').value.trim();
    var calendar = currentPartnerCalendar();
    var unknown = $('partnerUnknown').checked;
    var time = $('partnerTime').value;

    if (!name) { fail('errChemiName'); $('partnerName').focus(); return; }

    var dateStr = '';
    if (calendar === 'solar') {
      dateStr = $('partnerDate').value;
      if (!dateStr) { fail('errDate'); return; }
      var year = parseInt(dateStr.slice(0, 4), 10);
      if (year < 1900 || year > 2100) { fail('errRange'); return; }
    } else {
      var lunarInput = readLunar('partnerLunar', calendar);
      if (lunarInput.error) { fail(lunarInput.error); return; }
      dateStr = lunarInput.date;
    }
    if (!unknown && !time) { fail('errTime'); return; }

    var c = K.compat(state.lastRequest, partnerRequest(calendar, dateStr, unknown, time));
    if (!c.ok) {
      var code = String(c.error || '').replace(/^b_/, '');
      if (code === 'lunar_out_of_range') fail('errLunarRange');
      else if (code === 'invalid_lunar_date') fail('errLunarDate');
      else if (code === 'out_of_range') fail('errRange');
      else fail('errDate');
      return;
    }
    renderChemi(c, { name: name, time: unknown ? '' : time, face: name.slice(0, 1), kind: 'custom' });
    $('chemiResult').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* 궁합 카드·결과에 쓰는 한 줄 (달력·시간 표기) — 날짜 중간에서 줄이 끊기지 않게 점으로 쓴다 */
  function chemiSub(c, meta) {
    var d = dict(), L = d.ui;
    var solar = String(c.b.birthDate).replace(/-/g, '.');
    var sub = solar;
    if (c.b.lunar && c.b.calendarType === 'lunar') {
      sub = vars(L.lunarBirth, { date: lunarLabel(c.b.lunar) }) + ' · ' + solar;
    }
    if (meta.time) sub += ' · ' + meta.time;
    return sub;
  }

  function clearChemiForm() {
    $('partnerName').value = '';
    $('partnerDate').value = '';
    $('partnerTime').value = '';
    $('partnerTime').disabled = true;
    $('partnerUnknown').checked = true;
    var solar = document.querySelector('input[name="partnerCalendar"][value="solar"]');
    if (solar) solar.checked = true;
    $('chemiError').hidden = true;
    applyPartnerCalendar();
  }

  function resetChemi() {
    state.chemi = null;
    state.chemiMeta = null;
    $('chemiResult').hidden = true;
  }

  function renderChemi(c, meta) {
    state.chemi = c;
    state.chemiMeta = meta;
    var d = dict(), L = d.ui, ch = d.chemi;
    meta.sub = chemiSub(c, meta);

    $('chemiResult').hidden = false;
    $('chemiName').textContent = meta.name;
    $('chemiSub').textContent = meta.sub;
    $('chemiFace').textContent = meta.face;
    $('chemiRing').style.setProperty('--p', String(c.score));
    $('chemiScoreNum').textContent = String(c.score);
    $('chemiBand').textContent = ch.band[c.band];

    var ul = $('chemiReasons');
    ul.innerHTML = '';
    c.reasons.forEach(function (r) {
      var tpl = ch.reason[r.code];
      if (!tpl) return;
      var text = vars(tpl, {
        a: d.stems[c.a.dayStem],
        b: d.stems[c.b.dayStem],
        element: r.element ? d.elements[ELEM_INDEX[r.element]] : '',
        value: r.value !== undefined ? r.value : '',
        relation: r.value && d.terms ? d.terms.relation[r.value] : ''
      });
      ul.appendChild(el('li', null, text));
    });

    var bd = $('chemiBreakdown');
    bd.innerHTML = '';
    [
      ['bdElement', c.breakdown.element],
      ['bdDayMaster', c.breakdown.dayMaster],
      ['bdBranch', c.breakdown.branch],
      ['bdTenGod', c.breakdown.tenGod]
    ].forEach(function (pair) {
      var row = el('div', 'bd-row');
      row.appendChild(el('span', null, L[pair[0]]));
      var bar = el('div', 'bd-bar');
      var fill = document.createElement('i');
      fill.style.width = Math.max(3, Math.min(100, pair[1])) + '%';
      bar.appendChild(fill);
      row.appendChild(bar);
      row.appendChild(el('span', 'bd-val', String(pair[1])));
      bd.appendChild(row);
    });
  }

  /* ── 요약 텍스트 ──────────────────────────────────────────── */
  function summaryText(result) {
    var d = dict(), L = d.ui;
    var lines = [];
    lines.push('K-Sajoo · ' + L.summaryTitle);
    lines.push(result.meta.birthDate + (result.meta.birthTime ? ' ' + result.meta.birthTime : '') + ' · ' + countryLabel(state.resultCountry));
    if (result.meta.lunar) lines.push(vars(L.lunarBirth, { date: lunarLabel(result.meta.lunar) }));
    var names = [];
    ['year', 'month', 'day', 'hour'].forEach(function (k) {
      var p = result.pillars[k];
      if (p) names.push(d.stems[p.stem] + ' ' + d.animals[p.branch]);
    });
    lines.push(names.join(' · '));
    lines.push(L.dayMasterLabel + ': ' + d.stems[result.dayMaster.index]);
    var elLine = ELEM_ORDER.map(function (e) { return d.elements[ELEM_INDEX[e]] + ' ' + result.fiveElements.counts[e]; }).join(' · ');
    lines.push(L.elementsTitle + ': ' + elLine);
    if (d.deep && result.reading) {
      var f = result.reading.yearFlows[0];
      lines.push(L.flowLabel.replace('{y1}', result.reading.yearFlows[0].year).replace('{y2}', result.reading.yearFlows[1].year) + ': ' +
        d.tenGods[GOD_INDEX[f.tenGod]]);
    }
    if (state.chemi && state.chemiMeta) {
      lines.push(L.chemiScore + ' · ' + state.chemiMeta.name + ': ' + state.chemi.score);
    }
    lines.push('https://ajak-75.github.io/k-sajoo/');
    return lines.join('\n');
  }

  function copySummary() {
    if (!state.result) return;
    var text = summaryText(state.result);
    var done = function () {
      var btn = $('copyBtn');
      var old = ui('copy');
      btn.textContent = ui('copied');
      setTimeout(function () { btn.textContent = old; }, 1600);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(fallback);
    } else fallback();
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', '');
      ta.style.position = 'fixed'; ta.style.left = '-9999px';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); done(); } catch (e) {}
      document.body.removeChild(ta);
    }
  }

  /* ── PNG 카드 ─────────────────────────────────────────────── */
  function cssVar(name, fallback) {
    var v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    return v || fallback;
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function wrap(ctx, text, x, y, maxW, lineH, maxLines) {
    var words = String(text).split(' ');
    var line = '', lines = [];
    for (var i = 0; i < words.length; i++) {
      var test = line ? line + ' ' + words[i] : words[i];
      if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = words[i]; }
      else line = test;
    }
    if (line) lines.push(line);
    if (maxLines && lines.length > maxLines) {
      lines = lines.slice(0, maxLines);
      lines[maxLines - 1] = lines[maxLines - 1].replace(/.{1,2}$/, '…');
    }
    for (var j = 0; j < lines.length; j++) ctx.fillText(lines[j], x, y + j * lineH);
    return lines.length;
  }

  function fitFont(ctx, text, maxW, weight, family, start, min) {
    var size = start;
    while (size > min) {
      ctx.font = weight + ' ' + size + 'px ' + family;
      if (ctx.measureText(text).width <= maxW) break;
      size -= 2;
    }
    return size;
  }

  /* 배경 — 일월오봉도 원화를 꽉 채우고 위에 남색 막을 한 겹 */
  function paintArtBackdrop(ctx, W, H) {
    ctx.fillStyle = '#303d4f';
    ctx.fillRect(0, 0, W, H);
    if (artReady && art.naturalWidth) {
      var iw = art.naturalWidth, ih = art.naturalHeight;
      var scale = Math.max(W / iw, H / ih);
      var dw = iw * scale, dh = ih * scale;
      ctx.drawImage(art, (W - dw) / 2, (H - dh) / 2, dw, dh);
    }
    var g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, 'rgba(14,22,36,.72)');
    g.addColorStop(0.42, 'rgba(14,22,36,.42)');
    g.addColorStop(1, 'rgba(14,22,36,.78)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }

  function brandSeal(ctx, x, y, size, text, seal, sealInk, display) {
    ctx.fillStyle = seal;
    roundRect(ctx, x, y, size, size, size * 0.22); ctx.fill();
    ctx.fillStyle = sealInk;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '700 ' + fitFont(ctx, text, size * 0.72, '700', display, size * 0.38, 10) + 'px ' + display;
    ctx.fillText(text, x + size / 2, y + size / 2 + size * 0.02);
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  }

  function drawCard(canvas, result) {
    var d = dict(), L = d.ui;
    var W = 1080, H = 1350;
    canvas.width = W; canvas.height = H;
    var ctx = canvas.getContext('2d');

    var ink = '#241d17';
    var soft = '#6b5a46';
    var line = 'rgba(90,66,40,.22)';
    var accent = cssVar('--accent', '#a8322a');
    var sealInk = '#fbf1e0';
    var display = cssVar('--font-display', 'serif');
    var body = cssVar('--font-body', 'sans-serif');

    paintArtBackdrop(ctx, W, H);

    /* 한지 카드 */
    var pad = 60;
    ctx.save();
    ctx.shadowColor = 'rgba(6,12,22,.5)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 14;
    ctx.fillStyle = 'rgba(253,248,238,.95)';
    roundRect(ctx, pad, pad, W - pad * 2, H - pad * 2, 40); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 2;
    roundRect(ctx, pad + 6, pad + 6, W - pad * 2 - 12, H - pad * 2 - 12, 34); ctx.stroke();

    var x0 = 112;
    var innerW = W - x0 * 2;

    /* 브랜드 */
    brandSeal(ctx, x0, 104, 92, state.lang === 'ko' ? '사주' : 'SAJOO', accent, sealInk, display);
    ctx.fillStyle = ink; ctx.font = '700 40px ' + display;
    ctx.fillText('K-Sajoo', x0 + 116, 144);
    ctx.fillStyle = soft; ctx.font = '400 22px ' + body;
    ctx.fillText(L.brandSub, x0 + 116, 180);

    /* 생년월일 */
    ctx.fillStyle = soft; ctx.font = '400 24px ' + body;
    var when = result.meta.birthDate + (result.meta.birthTime ? ' · ' + result.meta.birthTime : '') + ' · ' + countryLabel(state.resultCountry);
    ctx.fillText(when, x0, 254);
    if (result.meta.lunar) {
      ctx.fillStyle = soft; ctx.font = '400 20px ' + body;
      ctx.fillText(vars(L.lunarBirth, { date: lunarLabel(result.meta.lunar) }), x0, 286);
    }

    /* 기둥 */
    var keys = ['year', 'month', 'day', 'hour'];
    var labels = { year: L.pillarYear, month: L.pillarMonth, day: L.pillarDay, hour: L.pillarHour };
    var colW = innerW / 4;
    var baseY = 330;
    ctx.strokeStyle = line; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x0, baseY); ctx.lineTo(W - x0, baseY); ctx.stroke();

    keys.forEach(function (k, i) {
      var p = result.pillars[k];
      var cx = x0 + colW * i + colW / 2;
      ctx.textAlign = 'center';
      ctx.fillStyle = soft; ctx.font = '600 20px ' + body;
      ctx.fillText(labels[k], cx, baseY + 36);

      if (p) {
        var innerCol = colW - 44;
        var col = cssVar('--el-' + p.stemElement, ink);
        var stemSize = fitFont(ctx, d.stems[p.stem], innerCol, '700', display, 42, 17);
        ctx.fillStyle = col; ctx.font = '700 ' + stemSize + 'px ' + display;
        ctx.fillText(d.stems[p.stem], cx, baseY + 108);
        var animalSize = fitFont(ctx, d.animals[p.branch], innerCol, '400', body, 26, 15);
        ctx.fillStyle = ink; ctx.font = '400 ' + animalSize + 'px ' + body;
        ctx.fillText(d.animals[p.branch], cx, baseY + 152);
        var godText = i === 2 ? L.selfGod : d.tenGods[GOD_INDEX[p.tenGod]];
        var godSize = fitFont(ctx, godText, innerCol, '400', body, 20, 13);
        ctx.fillStyle = soft; ctx.font = '400 ' + godSize + 'px ' + body;
        ctx.fillText(godText, cx, baseY + 190);
      } else {
        ctx.fillStyle = soft; ctx.font = '400 34px ' + body;
        ctx.fillText(L.hourUnknown, cx, baseY + 108);
      }
      ctx.strokeStyle = line; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(x0 + colW * i, baseY + 4); ctx.lineTo(x0 + colW * i, baseY + 210); ctx.stroke();
    });
    ctx.strokeStyle = line; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x0, baseY + 220); ctx.lineTo(W - x0, baseY + 220); ctx.stroke();

    /* 일간 */
    ctx.textAlign = 'left';
    ctx.fillStyle = soft; ctx.font = '600 20px ' + body;
    ctx.fillText(L.dayMasterLabel, x0, 592);
    var dm = result.dayMaster;
    ctx.fillStyle = cssVar('--el-' + dm.element, ink); ctx.font = '700 50px ' + display;
    ctx.fillText(d.stems[dm.index] + ' · ' + d.elements[ELEM_INDEX[dm.element]], x0, 648);
    ctx.fillStyle = ink; ctx.font = '400 25px ' + body;
    var storyLines = wrap(ctx, d.stemImages[dm.index] + ' — ' + d.elementStories[ELEM_INDEX[dm.element]], x0, 694, innerW, 38, 2);

    /* 오행 */
    var ey = 694 + storyLines * 38 + 44;
    ctx.fillStyle = soft; ctx.font = '600 20px ' + body;
    ctx.fillText(L.elementsTitle, x0, ey - 16);

    ELEM_ORDER.forEach(function (name, i) {
      var rowY = ey + 12 + i * 42;
      var label = d.elements[ELEM_INDEX[name]];
      ctx.fillStyle = ink; ctx.font = '400 22px ' + body;
      ctx.textAlign = 'left';
      ctx.fillText(label, x0, rowY + 18);

      var barX = x0 + 180, barW = innerW - 180 - 70;
      ctx.fillStyle = 'rgba(90,66,40,.12)';
      roundRect(ctx, barX, rowY, barW, 10, 5); ctx.fill();
      var pct = result.fiveElements.percent[name];
      ctx.fillStyle = cssVar('--el-' + name, ink);
      roundRect(ctx, barX, rowY, Math.max(4, barW * pct / 100), 10, 5); ctx.fill();

      ctx.fillStyle = soft; ctx.font = '400 20px ' + body;
      ctx.textAlign = 'right';
      ctx.fillText(String(result.fiveElements.counts[name]), W - x0, rowY + 18);
      ctx.textAlign = 'left';
    });

    /* 십성 + 올해 흐름 */
    var godsY = ey + 12 + 5 * 42 + 26;
    var parts = [];
    K.TEN_GODS.forEach(function (key, i) {
      var n = result.tenGods.counts[key] || 0;
      if (n) parts.push(d.tenGods[i] + ' ' + n);
    });
    if (parts.length && godsY < H - 230) {
      ctx.fillStyle = soft; ctx.font = '400 19px ' + body;
      ctx.textAlign = 'left';
      ctx.fillText(L.tenGodsTitle + ' · ' + parts.join('   '), x0, godsY);
    }
    if (result.reading && result.reading.yearFlows) {
      var f = result.reading.yearFlows[0];
      var flowTxt = vars(L.flowLine, {
        year: f.year,
        ganzhi: ganzhiOf(f, d),
        tenGod: d.tenGods[GOD_INDEX[f.tenGod]]
      });
      ctx.fillStyle = accent; ctx.font = '600 20px ' + body;
      ctx.fillText(flowTxt, x0, godsY + 38);

      /* 오늘의 행운 한 줄 — 남는 자리를 채우고 카드의 쓸모를 더한다 */
      if (godsY + 38 < H - 200 && result.reading.today) {
        var t = result.reading.today;
        ctx.fillStyle = soft; ctx.font = '400 19px ' + body;
        ctx.fillText(L.dailyColor + ': ' + d.deep.colors[ELEM_INDEX[t.luckyElement]] +
          '    ' + L.dailyNumbers + ': ' + t.luckyNumbers.join(' · '), x0, godsY + 74);
      }
    }

    /* 꼬리 */
    ctx.strokeStyle = line; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x0, H - 176); ctx.lineTo(W - x0, H - 176); ctx.stroke();
    ctx.fillStyle = soft; ctx.font = '400 20px ' + body;
    ctx.textAlign = 'left';
    ctx.fillText('ajak-75.github.io/k-sajoo', x0, H - 128);
    ctx.textAlign = 'right';
    ctx.fillText('Ajak Studio', W - x0, H - 128);
    ctx.textAlign = 'center';
    ctx.fillStyle = accent; ctx.font = '600 18px ' + body;
    ctx.fillText(L.heroEyebrow, W / 2, H - 92);
    ctx.textAlign = 'left';
  }

  /* 궁합 카드 1080×1350 */
  function drawChemiCard(canvas, c, meta) {
    var d = dict(), L = d.ui, ch = d.chemi;
    var W = 1080, H = 1350;
    canvas.width = W; canvas.height = H;
    var ctx = canvas.getContext('2d');
    var ink = '#241d17', soft = '#6b5a46', line = 'rgba(90,66,40,.22)';
    var accent = cssVar('--accent', '#a8322a');
    var sealInk = '#fbf1e0';
    var display = cssVar('--font-display', 'serif');
    var body = cssVar('--font-body', 'sans-serif');

    paintArtBackdrop(ctx, W, H);

    var pad = 60;
    ctx.save();
    ctx.shadowColor = 'rgba(6,12,22,.5)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 14;
    ctx.fillStyle = 'rgba(253,248,238,.95)';
    roundRect(ctx, pad, pad, W - pad * 2, H - pad * 2, 40); ctx.fill();
    ctx.restore();

    var x0 = 112, innerW = W - x0 * 2;

    brandSeal(ctx, x0, 104, 84, state.lang === 'ko' ? '사주' : 'SAJOO', accent, sealInk, display);
    ctx.fillStyle = ink; ctx.font = '700 36px ' + display;
    ctx.fillText('K-Sajoo', x0 + 104, 142);
    ctx.fillStyle = accent; ctx.font = '600 22px ' + body;
    ctx.fillText(L.chemiEyebrow, x0 + 104, 176);

    /* 두 사람 */
    var meName = ui('chemiMe');
    ctx.fillStyle = ink; ctx.font = '700 34px ' + display;
    ctx.fillText(meName, x0, 286);
    ctx.fillStyle = soft; ctx.font = '400 20px ' + body;
    ctx.fillText(d.stems[c.a.dayStem] + ' · ' + d.elements[ELEM_INDEX[c.a.dayElement]], x0, 318);
    ctx.fillStyle = soft; ctx.font = '400 18px ' + body;
    ctx.fillText(state.result ? state.result.meta.birthDate : '', x0, 344);

    ctx.fillStyle = ink; ctx.font = '700 ' + fitFont(ctx, meta.name, 360, '700', display, 34, 18) + 'px ' + display;
    ctx.textAlign = 'right';
    ctx.fillText(meta.name, W - x0, 286);
    ctx.fillStyle = soft; ctx.font = '400 20px ' + body;
    ctx.fillText(d.stems[c.b.dayStem] + ' · ' + d.elements[ELEM_INDEX[c.b.dayElement]], W - x0, 318);
    ctx.fillStyle = soft; ctx.font = '400 18px ' + body;
    ctx.fillText(meta.sub, W - x0, 344);
    ctx.textAlign = 'left';

    ctx.textAlign = 'center';
    ctx.fillStyle = accent; ctx.font = '700 30px ' + display;
    ctx.fillText('·', W / 2, 296);
    ctx.textAlign = 'left';

    /* 점수 */
    var cx = W / 2, cy = 470;
    ctx.strokeStyle = 'rgba(120,92,58,.18)'; ctx.lineWidth = 16;
    ctx.beginPath(); ctx.arc(cx, cy, 96, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = accent; ctx.lineCap = 'round'; ctx.lineWidth = 16;
    ctx.beginPath(); ctx.arc(cx, cy, 96, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (c.score / 100)); ctx.stroke();
    ctx.lineCap = 'butt';

    ctx.fillStyle = ink; ctx.textAlign = 'center';
    ctx.font = '700 74px ' + display;
    ctx.fillText(String(c.score), cx, cy + 22);
    ctx.fillStyle = soft; ctx.font = '400 20px ' + body;
    ctx.fillText(L.chemiScore, cx, cy + 62);

    /* 한 줄 케미 */
    ctx.textAlign = 'left';
    ctx.fillStyle = ink; ctx.font = '400 26px ' + body;
    var lines = wrap(ctx, ch.band[c.band], x0, 640, innerW, 40, 2);

    /* 이유 */
    var y = 640 + lines * 40 + 30;
    ctx.fillStyle = accent; ctx.font = '600 20px ' + body;
    ctx.fillText(L.chemiReasons, x0, y);
    y += 36;
    ctx.fillStyle = ink; ctx.font = '400 23px ' + body;
    c.reasons.slice(0, 3).forEach(function (r) {
      var tpl = ch.reason[r.code];
      if (!tpl) return;
      var text = vars(tpl, {
        a: d.stems[c.a.dayStem], b: d.stems[c.b.dayStem],
        element: r.element ? d.elements[ELEM_INDEX[r.element]] : '',
        value: r.value !== undefined ? r.value : '',
        relation: r.value && d.terms ? d.terms.relation[r.value] : ''
      });
      y += wrap(ctx, '— ' + text, x0, y, innerW, 34, 2) * 34 + 8;
    });

    /* 점수 구성 */
    if (y < H - 300) {
      y += 12;
      ctx.fillStyle = soft; ctx.font = '600 20px ' + body;
      ctx.fillText(L.chemiBreakdown, x0, y);
      y += 26;
      [['bdElement', c.breakdown.element], ['bdDayMaster', c.breakdown.dayMaster],
        ['bdBranch', c.breakdown.branch], ['bdTenGod', c.breakdown.tenGod]].forEach(function (pair) {
        ctx.fillStyle = soft; ctx.font = '400 20px ' + body;
        ctx.fillText(L[pair[0]], x0, y + 16);
        var barX = x0 + 190, barW = innerW - 190 - 60;
        ctx.fillStyle = 'rgba(90,66,40,.14)';
        roundRect(ctx, barX, y + 4, barW, 10, 5); ctx.fill();
        ctx.fillStyle = accent;
        roundRect(ctx, barX, y + 4, Math.max(4, barW * pair[1] / 100), 10, 5); ctx.fill();
        ctx.fillStyle = soft; ctx.textAlign = 'right';
        ctx.fillText(String(pair[1]), W - x0, y + 16);
        ctx.textAlign = 'left';
        y += 34;
      });
    }

    /* 꼬리 */
    ctx.strokeStyle = line; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x0, H - 176); ctx.lineTo(W - x0, H - 176); ctx.stroke();
    ctx.fillStyle = soft; ctx.font = '400 20px ' + body;
    ctx.textAlign = 'left';
    ctx.fillText('ajak-75.github.io/k-sajoo', x0, H - 128);
    ctx.textAlign = 'right';
    ctx.fillText('Ajak Studio', W - x0, H - 128);
    ctx.textAlign = 'center';
    ctx.fillStyle = accent; ctx.font = '600 18px ' + body;
    ctx.fillText(L.chemiEyebrow, W / 2, H - 92);
    ctx.textAlign = 'left';
  }

  function saveCanvas(canvas, name) {
    function save(blob) {
      if (navigator.msSaveBlob) { navigator.msSaveBlob(blob, name); return; }
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url; a.download = name;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 5000);
    }
    if (canvas.toBlob) canvas.toBlob(save, 'image/png');
    else {
      var data = canvas.toDataURL('image/png');
      var a = document.createElement('a');
      a.href = data; a.download = name; a.click();
    }
  }

  function downloadCard() {
    if (!state.result) return;
    var canvas = document.createElement('canvas');
    try { drawCard(canvas, state.result); } catch (e) { window.__CARD_ERR = String(e && e.message || e); return; }
    var t = new Date();
    var stamp = pad2(t.getHours()) + pad2(t.getMinutes());
    saveCanvas(canvas, 'k-sajoo-' + state.result.meta.birthDate + '-' + stamp + '.png');
  }

  function downloadChemiCard() {
    if (!state.chemi || !state.chemiMeta) return;
    var canvas = document.createElement('canvas');
    try { drawChemiCard(canvas, state.chemi, state.chemiMeta); }
    catch (e) { window.__CHEMI_CARD_ERR = String(e && e.message || e); return; }
    var t = new Date();
    var stamp = pad2(t.getHours()) + pad2(t.getMinutes());
    saveCanvas(canvas, 'k-sajoo-chemi-' + state.chemiMeta.name.replace(/\s+/g, '-') + '-' + stamp + '.png');
  }

  /* ── 정책 모달 ────────────────────────────────────────────── */
  function openPolicy(kind) {
    var d = dict();
    var titles = { terms: ui('terms'), refund: ui('refund'), privacy: ui('privacy') };
    $('policyTitle').textContent = titles[kind] || '';
    $('policyBody').textContent = (d.policies && d.policies[kind]) || '';
    $('policyModal').hidden = false;
    $('policyClose').focus();
  }

  /* ── 시작 ─────────────────────────────────────────────────── */
  function init() {
    var params = new URLSearchParams(location.search);
    var langParam = params.get('lang');
    var saved = null;
    try { saved = localStorage.getItem('ksajoo.lang'); } catch (e) {}
    state.lang = normLang(langParam || saved || (navigator.languages && navigator.languages[0]) || navigator.language);

    state.preview = params.get('preview') === '1';
    buildLangSelect();
    applyLang(state.lang, false);
    applyCalendar();

    /* 기본 출생 국가: 기기 타임존과 같은 나라 (같은 타임존이 여럿이면 목록에서 앞선 나라) */
    try {
      var tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      for (var i = 0; i < COUNTRIES.length; i++) if (COUNTRIES[i].tz === tz) { $('place').value = COUNTRIES[i].id; break; }
    } catch (e) {}
    state.country = countryById($('place').value);

    $('langSelect').addEventListener('change', function (e) { applyLang(e.target.value, true); });
    $('place').addEventListener('change', function (e) { state.country = countryById(e.target.value); });

    document.querySelectorAll('input[name="calendarType"]').forEach(function (r) {
      r.addEventListener('change', applyCalendar);
    });
    ['lunarYear', 'lunarMonth'].forEach(function (id) {
      $(id).addEventListener('change', buildLunarSelects);
    });

    var timeInput = $('birthTime');
    $('timeUnknown').addEventListener('change', function (e) {
      timeInput.disabled = e.target.checked;
      if (e.target.checked) timeInput.value = '';
    });
    $('partnerTime').disabled = true;
    $('partnerUnknown').addEventListener('change', function (e) {
      $('partnerTime').disabled = e.target.checked;
      if (e.target.checked) $('partnerTime').value = '';
    });
    document.querySelectorAll('input[name="partnerCalendar"]').forEach(function (r) {
      r.addEventListener('change', applyPartnerCalendar);
    });
    ['partnerLunarYear', 'partnerLunarMonth'].forEach(function (id) {
      $(id).addEventListener('change', applyPartnerCalendar);
    });
    applyPartnerCalendar();

    $('sajooForm').addEventListener('submit', function (e) {
      e.preventDefault();
      run(true);
    });

    $('downloadBtn').addEventListener('click', downloadCard);
    $('copyBtn').addEventListener('click', copySummary);
    $('chemiSave').addEventListener('click', downloadChemiCard);
    $('chemiReset').addEventListener('click', function () {
      resetChemi();
      clearChemiForm();
      $('chemiForm').scrollIntoView({ behavior: 'smooth', block: 'start' });
      $('partnerName').focus({ preventScroll: true });
    });
    $('chemiForm').addEventListener('submit', pickChemi);

    document.querySelectorAll('[data-policy]').forEach(function (btn) {
      btn.addEventListener('click', function () { openPolicy(btn.getAttribute('data-policy')); });
    });
    $('policyClose').addEventListener('click', function () { $('policyModal').hidden = true; });
    $('policyModal').addEventListener('click', function (e) {
      if (e.target === $('policyModal')) $('policyModal').hidden = true;
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') $('policyModal').hidden = true;
    });

    /* 시안 미리보기 (?preview=1) — 스크린샷용 */
    if (state.preview) {
      document.body.classList.add('is-preview');
      $('birthDate').value = '1990-05-20';
      $('birthTime').value = '14:30';
      $('place').value = 'kr';
      $('gender').value = 'male';
      state.country = countryById('kr');
      var view = params.get('view');
      if (view === 'form') {
        document.body.classList.add('show-form');
      } else {
        run(false);
        if (view === 'chemi') {
          $('partnerName').value = '아이유';
          $('partnerDate').value = '1993-05-16';
          pickChemi(null);
          setTimeout(function () { $('chemiBlock').scrollIntoView({ block: 'start' }); }, 60);
        }
      }
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
}());
