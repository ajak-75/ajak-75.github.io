/* KOMI & MOMO MATCH — 매치 3 게임 엔진
   7×7 보드 · 스와이프/탭-탭 교환 · 줄폭탄(단청꽃)·왕관 코미(레인보우)·왕관 커플(3×3) · 콤보 연쇄
   크리스탈 파편/스페큘러 파티클 · 짧은 히트스톱 · 보드 반동 · Web Audio 유리 차임(콤보마다 음계 상승) */
(function () {
  'use strict';

  // ─────────────────────────────────────────── i18n
  var I18N = window.KMM_I18N;
  var LANG = I18N.detectLang();
  var T_ = I18N.get(LANG);
  var LOCALE = { ko: 'ko-KR', en: 'en-US', ja: 'ja-JP', zh: 'zh-CN', es: 'es-ES' }[LANG] || 'ko-KR';
  function t(key, vars) {
    var s = T_[key];
    if (s === undefined) return key;
    if (typeof s !== 'string') return s;
    if (vars) { for (var k in vars) s = s.split('{' + k + '}').join(String(vars[k])); }
    return s;
  }
  var nf = null;
  try { nf = new Intl.NumberFormat(LOCALE); } catch (e) { nf = null; }
  function fmt(n) { return nf ? nf.format(n) : String(n); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }

  // ─────────────────────────────────────────── constants
  var ROWS = 7, COLS = 7;
  var TA_SECONDS = 60, TA_COLORS = 5;
  // v9 조합 B 5색: 파랑·핑크·민트(빨간베레)·보라·꿀벌골드 — 골프 모모(4)는 휴면(이미지 파일은 보존)
  // 보드 생성·낙하·셔플·목표는 이 5색만 사용한다 (randInt(5) 금지 — 4가 섞이고 5가 빠진다)
  var ACTIVE_COLORS = [0, 1, 2, 3, 5];
  // v10: pop 215→180ms (CSS popImg/popFlash .18s 와 일치) · DROP_MS 200ms (--spring) — pop 종료와 동시에 낙하 시작(빈 프레임 0)
  var SWAP_MS = 140, POP_MS = 180, DROP_MS = 200;
  var DROP_EASE = 'cubic-bezier(.34, 1.32, .64, 1)';   // = styles.css --spring

  // 0 파란후드 모모 · 1 핑크리본 코미 · 2 빨간베레 모모 · 3 보라선글라스 코미 · 4 골프 모모(휴면) · 5 꿀벌후드 코미
  var IMG = [
    'assets/tile-blue.webp',
    'assets/tile-pink.webp',
    'assets/tile-mint.webp',
    'assets/tile-purple.webp',
    'assets/tile-green.webp',
    'assets/tile-gold.webp'
  ];
  var IMG_RAINBOW = 'assets/tile-special-rainbow.webp?v=17';   // v14: saekdong hanbok + hwagwan Komi tile cache-bust (v16: cache-bust)
  var IMG_COUPLE = 'assets/tile-special-couple.webp';
  var IMG_LINE_H = 'assets/tile-special-line-h.webp';
  var IMG_LINE_V = 'assets/tile-special-line-v.webp';

  var PALETTI = [
    ['rgba(26,94,232,.86)', 'rgba(130,192,255,.92)', 'rgba(16,60,170,.78)', 'rgba(255,255,255,.88)'],
    ['rgba(233,30,121,.86)', 'rgba(255,152,202,.92)', 'rgba(165,16,84,.78)', 'rgba(255,255,255,.88)'],
    ['rgba(0,168,155,.86)', 'rgba(122,232,222,.92)', 'rgba(0,110,104,.78)', 'rgba(255,255,255,.88)'],
    ['rgba(110,46,224,.86)', 'rgba(190,152,255,.92)', 'rgba(68,26,156,.78)', 'rgba(255,255,255,.88)'],
    ['rgba(67,184,42,.86)', 'rgba(162,238,142,.92)', 'rgba(34,122,20,.78)', 'rgba(255,255,255,.88)'],
    ['rgba(245,158,11,.88)', 'rgba(255,222,130,.94)', 'rgba(176,100,0,.78)', 'rgba(255,255,255,.90)']
  ];
  var GOLD_PAL = ['rgba(255,231,168,.86)', 'rgba(255,246,218,.92)', 'rgba(217,178,101,.82)', 'rgba(255,255,255,.9)'];
  // v3: 반투명 유리 파편·유리 가루용 RGB (타일 고유 컬러가 은은히 비치는 유리 조각)
  var PAL_RGB = [[86, 150, 232], [240, 110, 162], [50, 178, 152], [142, 108, 228], [74, 168, 94], [232, 170, 70]];
  var GOLD_RGB = [255, 226, 168];
  // 크리스탈 충격파 링 색 (샴페인 → 로즈골드 → 프리즘)
  var WAVE_CHAMP = [255, 236, 190];
  var WAVE_ROSE = [244, 202, 188];
  var WAVE_PRISM = [212, 206, 250];

  // 스테이지 1~10 : 이동 횟수 · 색 수 · 목표(색 인덱스 또는 'flower') — v9 조합 B 5색 [0,1,2,3,5] 전용
  var STAGES = [
    { moves: 20, colors: 5, goals: [{ color: 0, need: 6 }, { color: 1, need: 6 }] },
    { moves: 20, colors: 5, goals: [{ color: 2, need: 8 }, { color: 3, need: 8 }, { color: 5, need: 6 }] },
    { moves: 22, colors: 5, goals: [{ color: 5, need: 10 }, { color: 0, need: 10 }] },
    { moves: 22, colors: 5, goals: [{ color: 1, need: 10 }, { color: 2, need: 10 }, { color: 5, need: 8 }] },
    { moves: 22, colors: 5, goals: [{ color: 2, need: 12 }, { color: 3, need: 10 }, { color: 'flower', need: 1 }] },
    { moves: 24, colors: 5, goals: [{ color: 0, need: 12 }, { color: 1, need: 12 }, { color: 'flower', need: 1 }] },
    { moves: 24, colors: 5, goals: [{ color: 1, need: 14 }, { color: 5, need: 12 }, { color: 2, need: 12 }] },
    { moves: 26, colors: 5, goals: [{ color: 3, need: 16 }, { color: 0, need: 14 }, { color: 'flower', need: 2 }] },
    { moves: 26, colors: 5, goals: [{ color: 3, need: 16 }, { color: 5, need: 16 }, { color: 1, need: 14 }] },
    { moves: 28, colors: 5, goals: [{ color: 0, need: 18 }, { color: 1, need: 18 }, { color: 2, need: 16 }, { color: 'flower', need: 2 }] }
  ];

  var prefersReduced = false;
  try { prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { prefersReduced = false; }
  // v10: 낙하를 WAAPI(el.animate)로 모든 타일(기존+신규) 동시 출발 → 2중 rAF 빈 틈·타일 간 출발 시차 제거
  var CAN_WAAPI = !prefersReduced && typeof Element !== 'undefined' && typeof Element.prototype.animate === 'function';

  // ─────────────────────────────────────────── v3.1 haptic (navigator.vibrate 안전 래퍼)
  // 미지원 기기·prefers-reduced-motion 에서는 조용히 스킵. 소리(음소거)와 분리되어 소리를 꺼도 진동은 살아 있다.
  var HAPTIC_LIGHT = [18];                  // 일반 3매치 — 짧은 유리 '톡'
  var HAPTIC_MED = [22, 18, 28];            // COMBO 2 / 4매치
  var HAPTIC_HEAVY = [30, 20, 42, 20, 55];  // COMBO 3+ / 특수 폭탄 / 레인보우
  var HAPTIC_INVALID = [10, 25, 10];        // 매치 불가 튕김
  var hapticLog = [];
  function haptic(pattern) {
    try {
      if (prefersReduced) return false;
      if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return false;
      var pat = Array.isArray(pattern) ? pattern.slice() : pattern;
      var ok = navigator.vibrate(pat);
      hapticLog.push({ p: pat, ok: !!ok, t: Date.now() });
      if (hapticLog.length > 60) hapticLog.shift();
      return !!ok;
    } catch (e) { return false; }
  }

  // ─────────────────────────────────────────── store
  var store = {
    get: function (k, d) { try { var raw = localStorage.getItem('komiMatch.' + k); return raw === null ? d : JSON.parse(raw); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem('komiMatch.' + k, JSON.stringify(v)); } catch (e) { /* noop */ } }
  };
  var bestStage = Math.max(0, Math.min(10, Number(store.get('bestStage', 0)) || 0));
  var bestTime = Math.max(0, Number(store.get('bestTime', 0)) || 0);

  // ─────────────────────────────────────────── DOM
  var $ = function (id) { return document.getElementById(id); };
  var appEl, titleScreen, playScreen, boardEl, boardWrapEl, slotsEl, tilesEl, fxCanvas, comboEl, toastEl;
  var modalEl, modalCard;
  var playTitleEl, hudGoalLabel, goalsEl, hudScoreLabel, hudScoreEl, hudBigEl, hudBigLabel, hudCountEl;
  var titleRecordEl, btnPlayLabel, btnMuteTitle, btnSound, btnHint, btnShuffle, btnBack, btnPlay, btnTime, btnStages;
  var btnLang, btnLangCode;
  var modalOpen = false;
  var screenName = 'title';

  // ─────────────────────────────────────────── state
  var board = [];
  var metrics = { W: 366, pad: 8, gap: 4, size: 46 };
  var slotEls = [];
  var tileSeq = 1;
  var pointerState = null;
  var lastWarnSec = 99;
  var shakeT = 0, toastT = 0, comboHideT = 0;
  var lastShakeLvl = 0;
  var lastHitMs = 0;   // v5: 히트스톱 0ms (QA 노출용)
  var game = {
    mode: 'stage', stage: 1, moves: 0, score: 0, colors: 5, goals: [],
    timeLeft: 0, running: false, busy: false, paused: false, selection: null,
    hintPair: null, hintTimer: 0, timerId: 0, timerLast: 0, bestCombo: 0
  };
  // v9: 스테이지·타임어택·타이틀 전환마다 +1 — 비동기 보너스 피날레를 안전하게 중단하는 토큰
  var runId = 0;
  var finaleActive = false;
  var rsLog = [];      // QA: rs 변신 연쇄 기록
  var finaleLog = [];  // QA: 보너스 피날레 기록

  // ─────────────────────────────────────────── icons (line SVG only)
  function svg(inner, size) {
    return '<svg viewBox="0 0 24 24" width="' + size + '" height="' + size + '" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + inner + '</svg>';
  }
  var ICONS = {
    crown: svg('<path d="M4 17.5h16"/><path d="M4 8.5l4.2 3.2L12 5l3.8 6.7L20 8.5l-1.6 7H5.6L4 8.5Z"/>', 32),
    lock: svg('<rect x="5.5" y="10.5" width="13" height="9.5" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>', 18),
    check: svg('<path d="m5 12.5 4.5 4.5L19 7.5"/>', 16),
    play: svg('<path d="M8 5.5v13l11-6.5-11-6.5Z" fill="currentColor" stroke="none"/>', 14),
    clock: svg('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>', 32),
    pause: svg('<rect x="6.5" y="5" width="4" height="14" rx="1.2"/><rect x="13.5" y="5" width="4" height="14" rx="1.2"/>', 32),
    hourglass: svg('<path d="M7 4h10"/><path d="M7 20h10"/><path d="M8 4c0 4 4 5.5 4 8s-4 4-4 8"/><path d="M16 4c0 4-4 5.5-4 8s4 4 4 8"/>', 32),
    tick: svg('<path d="M12 16v-5"/><path d="M12 8h.01"/><circle cx="12" cy="12" r="8.5"/>', 32)
  };
  var SPEAKER_ON = '<path d="M4 9.5v5h3.2L12 18.5v-13L7.2 9.5H4Z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6"/><path d="M18 6.6a7.6 7.6 0 0 1 0 10.8"/>';
  var SPEAKER_OFF = '<path d="M4 9.5v5h3.2L12 18.5v-13L7.2 9.5H4Z"/><path d="m15.5 9.5 5 5"/><path d="m20.5 9.5-5 5"/>';

  // ─────────────────────────────────────────── helpers
  function sleep(ms) { return new Promise(function (res) { setTimeout(res, ms); }); }
  function randInt(n) { return Math.floor(Math.random() * n); }
  function randColor() { return ACTIVE_COLORS[randInt(ACTIVE_COLORS.length)]; }
  function rand(a, b) { return a + Math.random() * (b - a); }
  function keyOf(r, c) { return r * COLS + c; }
  function rcR(k) { return Math.floor(k / COLS); }
  function rcC(k) { return k % COLS; }
  function tileAtKey(k) { return board[rcR(k)] ? board[rcR(k)][rcC(k)] : null; }
  // v9 rs: 색이 -1 이면 보드에서 가장 많은 활성 색을 고른다
  function mostFrequentColor() {
    var cnt = {};
    for (var r = 0; r < ROWS; r++) for (var c = 0; c < COLS; c++) { var tt = board[r][c]; if (tt && tt.color >= 0) cnt[tt.color] = (cnt[tt.color] || 0) + 1; }
    var best = ACTIVE_COLORS[0], bestN = -1;
    for (var i = 0; i < ACTIVE_COLORS.length; i++) { var n = cnt[ACTIVE_COLORS[i]] || 0; if (n > bestN) { bestN = n; best = ACTIVE_COLORS[i]; } }
    return best;
  }
  function srcFor(tile) {
    if (tile.special === 'rainbow') return IMG_RAINBOW;
    if (tile.special === 'bomb3') return IMG_COUPLE;
    if (tile.special === 'lineH') return IMG_LINE_H;
    if (tile.special === 'lineV') return IMG_LINE_V;
    return IMG[tile.color] || IMG[0];
  }

  // ─────────────────────────────────────────── Sound (Web Audio · crystal chimes)
  var Sound = (function () {
    var ctx = null, master = null, noiseBuf = null;
    var muted = !!store.get('muted', false);
    var SCALE = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51, 1567.98, 1760.0, 2093.0]; // 도 레 미 솔 라 도 …

    function ensure() {
      if (ctx) { if (ctx.state === 'suspended') { try { ctx.resume(); } catch (e0) {} } return ctx; }
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try {
        ctx = new AC();
        master = ctx.createGain();
        master.gain.value = muted ? 0 : 0.85;
        var comp = ctx.createDynamicsCompressor();
        comp.threshold.value = -14; comp.knee.value = 22; comp.ratio.value = 6; comp.attack.value = 0.003; comp.release.value = 0.16;
        master.connect(comp); comp.connect(ctx.destination);
      } catch (e1) { ctx = null; master = null; }
      return ctx;
    }
    function ready() { if (muted) return false; return !!ensure(); }

    function envTone(freq, when, dur, type, vol, att, slideTo) {
      if (!ctx) return;
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(freq, when);
      if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, when + dur);
      g.gain.setValueAtTime(0.0001, when);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), when + (att || 0.005));
      g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
      o.connect(g); g.connect(master);
      o.start(when); o.stop(when + dur + 0.04);
    }
    function crack(when, vol, hp, dur) {
      if (!ctx) return;
      if (!noiseBuf) {
        var len = Math.floor(ctx.sampleRate * 0.2);
        noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
        var d = noiseBuf.getChannelData(0);
        for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      }
      var s = ctx.createBufferSource(); s.buffer = noiseBuf;
      var f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp || 3400;
      var g = ctx.createGain();
      g.gain.setValueAtTime(vol || 0.05, when);
      g.gain.exponentialRampToValueAtTime(0.0001, when + (dur || 0.04));
      s.connect(f); f.connect(g); g.connect(master);
      s.start(when); s.stop(when + (dur || 0.04) + 0.02);
    }
    // v3: 진짜 유리가 깨지는 '쨍!' — 고역대 크리스프 크랙 버스트 + 반짝이는 크리스탈 파셜(짤랑)
    function glassBreak(when, power) {
      if (!ctx) return;
      var p = Math.min(5, Math.max(1, power || 1));
      // ① 하이패스 크랙 스냅 (아주 짧은 3연타: 쨍-쩍-챙)
      crack(when, 0.045 + p * 0.013, 5600, 0.020);
      crack(when + 0.007, 0.030 + p * 0.010, 7800, 0.032);
      crack(when + 0.024, 0.020 + p * 0.006, 4600, 0.058);
      // ② 반짝이는 크리스탈 파셜 (비조화 고역 사인 핑) — 유리 가루가 흩어지는 소리
      var base = [3136.0, 4186.0, 5274.0, 6272.0, 7459.0, 8372.0, 9397.0];
      var n = 3 + Math.round(p);
      for (var i = 0; i < n; i++) {
        var fr = base[(i * 3 + 1) % base.length] * (0.97 + Math.random() * 0.06);
        var t0 = when + 0.012 + Math.random() * (0.028 + p * 0.011);
        envTone(fr, t0, 0.045 + Math.random() * 0.085, 'sine', 0.024 + p * 0.009, 0.0012);
      }
      // ③ 아주 옅은 하이 틴클 — 유리 여운
      envTone(7840.0, when + 0.055, 0.15, 'sine', 0.010 + p * 0.003, 0.004);
    }
    // 맑은 유리·크리스탈 차임: 트라이앵글 + 고주파 배음 사인
    function chime(freq, when, dur, vol) {
      if (!ctx) return;
      dur = dur || 0.36; vol = vol || 0.11;
      envTone(freq, when, dur, 'triangle', vol, 0.004);
      envTone(freq * 2, when, dur * 0.58, 'sine', vol * 0.4, 0.003);
      envTone(freq * 3.01, when, dur * 0.34, 'sine', vol * 0.16, 0.002);
      envTone(freq * 4.07, when, dur * 0.22, 'sine', vol * 0.08, 0.002);
    }
    function nowT(off) { return (ctx ? ctx.currentTime : 0) + (off || 0.008); }

    return {
      unlock: function () { ensure(); },
      isMuted: function () { return muted; },
      setMuted: function (m) { muted = !!m; store.set('muted', muted); if (master) master.gain.value = muted ? 0 : 0.85; },
      toggle: function () { this.setMuted(!muted); if (!muted) ensure(); return muted; },
      click: function () { if (!ready()) return; envTone(560, nowT(), 0.05, 'triangle', 0.07, 0.003); },
      select: function () { if (!ready()) return; envTone(740, nowT(), 0.05, 'triangle', 0.06, 0.003); },
      swap: function () { if (!ready()) return; var w = nowT(); envTone(480, w, 0.06, 'sine', 0.06, 0.004, 620); crack(w, 0.015, 5000, 0.02); },
      invalid: function () { if (!ready()) return; var w = nowT(); envTone(210, w, 0.14, 'sine', 0.12, 0.006, 128); },
      // 콤보 ×1→×2→×3… 도·레·미·솔·라·도 순으로 음계가 올라가는 크리스탈 차임 + 유리 깨짐
      match: function (combo) {
        if (!ready()) return;
        var c = combo || 1;
        var idx = Math.max(0, Math.min(SCALE.length - 1, c - 1));
        var f = SCALE[idx];
        var w = nowT(0.004);
        crack(w, 0.04 + Math.min(c, 5) * 0.008, 3600, 0.035);
        glassBreak(w, c);
        chime(f, w, 0.42, 0.12);
        chime(f * 1.5, w + 0.03, 0.28, 0.045);
        if (c >= 2) chime(SCALE[Math.max(0, idx - 2)], w - 0.03, 0.22, 0.06);
        if (c >= 3) {
          // COMBO 3+: 맑은 크리스탈 화음(장3도·5도 배음) + 반짝이는 잔향(sparkle tail)
          chime(f * 1.25, w + 0.016, 0.44, 0.062);
          chime(f * 1.5, w + 0.006, 0.46, 0.066);
          chime(f * 2, w + 0.055, 0.36, 0.070);
          var tail = [3.0, 4.0, 5.0, 6.0];
          for (var ti = 0; ti < tail.length; ti++) {
            envTone(f * tail[ti], w + 0.085 + ti * 0.05, 0.26 - ti * 0.025, 'sine', 0.034 - ti * 0.005, 0.002);
          }
        } else if (c >= 2) {
          chime(f * 2, w + 0.055, 0.34, 0.07);
        }
      },
      special: function () {
        if (!ready()) return;
        var w = nowT(0.004);
        var notes = [880.0, 1108.73, 1318.51, 1760.0, 2217.46];
        for (var i = 0; i < notes.length; i++) chime(notes[i], w + i * 0.045, 0.34, 0.105 - i * 0.012);
        crack(w, 0.07, 3000, 0.05);
        crack(w + 0.05, 0.04, 4600, 0.03);
        glassBreak(w, 4);
      },
      born: function () {
        if (!ready()) return;
        var w = nowT(0.004);
        chime(1046.5, w, 0.2, 0.07);
        chime(1318.51, w + 0.045, 0.26, 0.06);
      },
      clear: function () {
        if (!ready()) return;
        var w = nowT(0.01);
        var mel = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98, 2093.0];
        var times = [0, 0.1, 0.2, 0.32, 0.46, 0.62, 0.82];
        for (var i = 0; i < mel.length; i++) chime(mel[i], w + times[i], i === mel.length - 1 ? 0.75 : 0.4, 0.115);
        crack(w, 0.05, 4200, 0.04);
      },
      fail: function () {
        if (!ready()) return;
        var w = nowT(0.01);
        envTone(392.0, w, 0.22, 'triangle', 0.09, 0.006);
        envTone(329.63, w + 0.15, 0.24, 'triangle', 0.085, 0.006);
        envTone(261.63, w + 0.3, 0.4, 'triangle', 0.085, 0.006);
      },
      timeUp: function () {
        if (!ready()) return;
        var w = nowT(0.01);
        chime(1046.5, w, 0.3, 0.1); chime(880.0, w + 0.14, 0.3, 0.09); chime(783.99, w + 0.28, 0.5, 0.09);
      },
      shuffle: function () {
        if (!ready()) return;
        var w = nowT(0.004);
        for (var i = 0; i < 5; i++) { envTone(620 + i * 70, w + i * 0.045, 0.05, 'triangle', 0.05, 0.003); crack(w + i * 0.045, 0.02, 4200, 0.02); }
      },
      tick: function () { if (!ready()) return; envTone(1174.66, nowT(), 0.045, 'sine', 0.055, 0.003); },
      // v9: 보너스 피날레 상승 차임 (step 0→10 음계 상승)
      bonus: function (step) {
        if (!ready()) return;
        var f = SCALE[Math.max(0, Math.min(SCALE.length - 1, step || 0))];
        var w = nowT(0.004);
        chime(f, w, 0.22, 0.085);
        crack(w, 0.022, 5200, 0.02);
      }
    };
  })();

  // ─────────────────────────────────────────── FX (canvas · crystal shards · glass cracks)
  // v4: 흑자 옻칠 배경에서 폭발 임팩트 최대로 — 가산(lighter) 합성 플래시·꼬리·은/골드 스파크 가루 +30%
  var fx = { ctx: null, W: 0, H: 0, parts: [], beams: [], rings: [], cracks: [], flashes: [], raf: 0, last: 0, lastShard: null, crackLw: [0, 0], lastFlashDur: 0, lastFlashR: 0, lastSpawn: null };

  // v5: 모바일 60fps — 파티클 상한 960 → 320 (시각적 쾌감은 유지, 캔버스 부하 대폭 감소)
  var FX_MAX_PARTS = 320;
  function fxKick() { if (!fx.raf) { fx.last = 0; fx.raf = requestAnimationFrame(fxTick); } }
  function fxAdd(p) { if (fx.parts.length < FX_MAX_PARTS) fx.parts.push(p); }

  function addShard(x, y, col, power, angle) {
    var S = metrics.size;
    var ang = (typeof angle === 'number') ? angle + rand(-0.35, 0.35) : rand(0, Math.PI * 2);
    // v4: 파편 더 빠르게·더 오래 비산(꼬리) · v3.1 크기(+30%) 유지
    var sp = rand(178, 468) * power * (S / 46);
    var h = S * rand(0.205, 0.392) * (0.85 + Math.min(power, 2.4) * 0.18);
    var w = h * rand(0.36, 0.58);
    var pick = (col && Array.isArray(col[0])) ? col[Math.floor(Math.random() * col.length)] : (col || GOLD_RGB);
    fx.lastShard = { hRel: h / S, wRel: w / S, spNorm: sp / (S / 46) };
    fxAdd({
      kind: 'shard', x: x, y: y, px: x, py: y,
      vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - rand(70, 190),
      h: h, w: w, rot: rand(0, Math.PI * 2), vr: rand(-14, 14),
      t: 0, ttl: rand(0.64, 1.08),
      c: pick,
      prism: Math.random() < 0.42,
      shape: Math.floor(Math.random() * 3)
    });
    fxKick();
  }
  // v3: 미세 유리 가루 (glass dust) — v4: 가산 합성으로 반짝이는 은/샴페인 골드 스파크 가루
  function addDust(x, y, power) {
    var S = metrics.size;
    var ang = rand(0, Math.PI * 2);
    var sp = rand(40, 262) * (power || 1) * (S / 46);
    fxAdd({
      kind: 'dust', x: x, y: y,
      vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - rand(14, 84),
      r: Math.max(0.9, S * rand(0.017, 0.046)),
      t: 0, ttl: rand(0.40, 0.92), ph: rand(0, Math.PI * 2),
      white: Math.random() < 0.56
    });
    fxKick();
  }
  function addSpark(x, y, power, angle) {
    var S = metrics.size;
    var ang = (typeof angle === 'number') ? angle + rand(-0.5, 0.5) : rand(0, Math.PI * 2);
    var sp = rand(52, 218) * power * (S / 46);
    fxAdd({
      kind: 'spark', x: x, y: y,
      vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - rand(36, 104),
      r: S * rand(0.082, 0.19) * (0.8 + Math.min(power, 2) * 0.18),
      rot: rand(0, Math.PI / 2), vr: rand(-2.4, 2.4),
      t: 0, ttl: rand(0.40, 0.80),
      color: Math.random() < 0.5 ? 'rgba(255,238,196,0.98)' : 'rgba(255,255,255,0.98)'
    });
    fxKick();
  }

  function spawnTileShards(x, y, col, combo) {
    var heavy = prefersReduced ? 0.35 : 1;
    // v4: 파편·가루·스파크 개수 v3.1 대비 약 +30% (더 풍성하게 사방으로)
    var nSh = Math.max(5, Math.round((5.2 + Math.min(combo, 4) * 1.75) * heavy));
    var nDu = Math.max(5, Math.round((10.5 + Math.min(combo, 4) * 3.25) * heavy));
    var nSp = Math.max(3, Math.round((3.25 + Math.min(combo, 3) * 0.8) * heavy));
    fx.lastSpawn = { sh: nSh, du: nDu, sp: nSp };
    var S = metrics.size;
    for (var i = 0; i < nSh; i++) addShard(x + rand(-0.20, 0.20) * S, y + rand(-0.20, 0.20) * S, col, 0.64 + combo * 0.10);
    for (var d = 0; d < nDu; d++) addDust(x + rand(-0.32, 0.32) * S, y + rand(-0.32, 0.32) * S, 0.78 + combo * 0.11);
    for (var j = 0; j < nSp; j++) addSpark(x + rand(-0.36, 0.36) * S, y + rand(-0.36, 0.36) * S, 0.78 + combo * 0.11);
  }
  function spawnBurst(x, y, col, count, combo) {
    var heavy = prefersReduced ? 0.35 : 1;
    // v4: 특수 폭탄 폭발량도 +30% 내외 상향
    var nSh = Math.max(5, Math.round(count * 1.28 * heavy));
    var nDu = Math.max(5, Math.round(count * 1.8 * heavy));
    var nSp = Math.max(5, Math.round(count * 1.5 * heavy));
    var power = 1.26 + Math.min(combo, 5) * 0.18;
    for (var i = 0; i < nSh; i++) addShard(x, y, col, power, (i / nSh) * Math.PI * 2);
    for (var d = 0; d < nDu; d++) addDust(x + rand(-0.22, 0.22) * metrics.size, y + rand(-0.22, 0.22) * metrics.size, power * 1.18);
    for (var j = 0; j < nSp; j++) addSpark(x, y, power * 1.2, (j / nSp) * Math.PI * 2 + 0.4);
    fx.rings.push({ x: x, y: y, t0: performance.now(), dur: 470, r0: metrics.size * 0.35, r1: metrics.size * 2.62, lw: 5.2, rgb: WAVE_CHAMP });
    fx.rings.push({ x: x, y: y, t0: performance.now() + 60, dur: 500, r0: metrics.size * 0.28, r1: metrics.size * 2.1, lw: 3.2, rgb: WAVE_ROSE });
    fxKick();
  }
  // v4: 매치 중심에서 번지는 화이트-샴페인 유리 충격파 링 — 반경·선명도 확대 (COMBO 2+ 이중 링, 3+ 프리즘 링)
  function addWave(cx, cy, combo) {
    var S = metrics.size;
    var t0 = performance.now();
    var c = combo || 1;
    fx.rings.push({ x: cx, y: cy, t0: t0, dur: 460, r0: S * 0.30, r1: S * (1.62 + 0.20 * Math.min(c, 4)), lw: 3.6, rgb: WAVE_CHAMP });
    if (c >= 2) {
      fx.rings.push({ x: cx, y: cy, t0: t0 + 64, dur: 490, r0: S * 0.26, r1: S * (1.98 + 0.20 * Math.min(c, 4)), lw: 2.9, rgb: WAVE_ROSE });
    }
    if (c >= 3) {
      fx.rings.push({ x: cx, y: cy, t0: t0 + 130, dur: 540, r0: S * 0.22, r1: S * (2.30 + 0.18 * Math.min(c, 4)), lw: 2.5, rgb: WAVE_PRISM });
    }
    fxKick();
  }
  // v4: 크리스탈 플래시 — 순백+프리즘 코어 방사형 섬광이 더 넓고 맑게 (150ms 페이드)
  function addFlash(x, y, size, power) {
    if (!fx.flashes) fx.flashes = [];
    var pw = (power || 1) * (prefersReduced ? 0.55 : 1);
    fx.lastFlashDur = 150;
    fx.lastFlashR = size * pw;
    fx.flashes.push({ x: x, y: y, r: size, t0: performance.now(), dur: 150, pw: pw });
    fxKick();
  }
  // v3: 방사형 유리 금(crack) — 히트스톱 순간 타일 위로 흰 금이 번쩍 갈라진다
  // v10: 금 모양 4종을 미리 스프라이트 캔버스로 구워두고(회전·반전으로 8가지 느낌) 깨질 때는 골라서 drawImage 만
  //      → 깨지는 순간 프레임의 캔버스 생성·선 20여 가닥 × 2패스 드로잉 비용 제거
  var crackSet = null, crackSetSize = 0;
  function makeCrackLines(size) {
    var lines = [];
    var n = 5 + (Math.random() < 0.55 ? 1 : 0) + (Math.random() < 0.35 ? 1 : 0);
    var a0 = rand(0, Math.PI * 2);
    for (var i = 0; i < n; i++) {
      var ang = a0 + (i / n) * Math.PI * 2 + rand(-0.28, 0.28);
      var rad = size * rand(0.62, 0.98);
      var segs = 3 + (Math.random() < 0.5 ? 1 : 0);
      var pts = [[0, 0]];
      for (var s = 1; s <= segs; s++) {
        var rr = (rad * s) / segs;
        var wob = rand(-0.16, 0.16);
        pts.push([Math.cos(ang + wob) * rr, Math.sin(ang + wob) * rr]);
      }
      lines.push(pts);
      // 가지(branch) — 금이 갈라져 나가는 잔가지
      if (Math.random() < 0.62) {
        var bi = 1 + Math.floor(Math.random() * 2);
        var bx = pts[bi][0], by = pts[bi][1];
        var ba = ang + (Math.random() < 0.5 ? 1 : -1) * rand(0.55, 1.0);
        var bl = rad * rand(0.28, 0.46);
        lines.push([[bx, by],
          [bx + Math.cos(ba) * bl * 0.55 + rand(-3, 3), by + Math.sin(ba) * bl * 0.55 + rand(-3, 3)],
          [bx + Math.cos(ba) * bl, by + Math.sin(ba) * bl]]);
      }
    }
    return lines;
  }
  function ensureCrackSprites(size) {
    if (crackSet && Math.abs(crackSetSize - size) < 0.01) return crackSet;
    crackSet = [];
    crackSetSize = size;
    try {
      var lwO = Math.max(3.2, size * 0.125), lwI = Math.max(1.7, size * 0.055);
      fx.crackLw = [lwO, lwI];
      var half = Math.ceil(size * 1.10) + 6;
      var cdpr = Math.min(2, window.devicePixelRatio || 1);
      for (var v = 0; v < 4; v++) {
        var lines = makeCrackLines(size);
        var cv = document.createElement('canvas');
        cv.width = cv.height = Math.ceil(half * 2 * cdpr);
        var c2 = cv.getContext('2d');
        c2.setTransform(cdpr, 0, 0, cdpr, 0, 0);
        c2.translate(half, half);
        c2.lineCap = 'round'; c2.lineJoin = 'round';
        c2.globalCompositeOperation = 'lighter';
        for (var pass = 0; pass < 2; pass++) {
          c2.strokeStyle = pass === 0 ? 'rgba(255,248,230,0.56)' : 'rgba(255,255,255,1)';
          c2.lineWidth = pass === 0 ? lwO : lwI;
          for (var li = 0; li < lines.length; li++) {
            var pts = lines[li];
            c2.beginPath();
            c2.moveTo(pts[0][0], pts[0][1]);
            for (var lj = 1; lj < pts.length; lj++) c2.lineTo(pts[lj][0], pts[lj][1]);
            c2.stroke();
          }
        }
        c2.fillStyle = 'rgba(255,255,255,1)';
        c2.beginPath(); c2.arc(0, 0, Math.max(2.1, size * 0.072), 0, Math.PI * 2); c2.fill();
        crackSet.push({ cv: cv, half: half });
      }
    } catch (e) { crackSet = []; }
    return crackSet;
  }
  function warmFxSprites() {
    try { getFlashSprite(); if (metrics && metrics.size) ensureCrackSprites(metrics.size * 0.96); } catch (e) { }
  }
  function addCrack(x, y, size, hold) {
    var set = ensureCrackSprites(size);
    var v = set.length ? set[Math.floor(Math.random() * set.length)] : null;
    fx.cracks.push({
      x: x, y: y, size: size, lines: null, t0: performance.now(), flash: Math.max(0, hold || 0), dur: Math.max(0, hold || 0) + 300,
      sprite: v ? v.cv : null, half: v ? v.half : 0,
      rot: (Math.random() < 0.5 ? 0 : Math.PI) + (Math.random() < 0.5 ? 0.35 : 0), flip: Math.random() < 0.5
    });
    fxKick();
  }
  function addBeam(item, ctr) {
    if (item.kind === 'lineH' || item.kind === 'lineV' || item.kind === 'rainbow') {
      fx.beams.push({ kind: item.kind, x: ctr.x, y: ctr.y, t0: performance.now(), dur: item.kind === 'rainbow' ? 520 : 360 });
      fxKick();
    }
  }

  // v4: 반투명 각진 유리 파편 — 어두운 옻칠 위에서 더 밝고 맑게, 뒤에 빛나는 꼬리(trail)를 남긴다
  function drawShard(ctx, p, life) {
    var fade = Math.min(1, life * 2.6);
    var h = p.h * (0.55 + 0.45 * life), w = p.w * (0.55 + 0.45 * life);
    var c = p.c || GOLD_RGB;
    ctx.save();
    // ① 꼬리 — 유리 조각이 지나간 자리에 남는 반짝이는 잔상 (가산 합성)
    if (typeof p.px === 'number') {
      var dx = p.x - p.px, dy = p.y - p.py;
      if (dx * dx + dy * dy > 0.4) {
        // v10: 매 프레임 createLinearGradient 대신 단색 잔상 (같은 꼬리, 그라디언트 할당 0)
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = 'rgba(255,246,228,' + (0.34 * fade).toFixed(3) + ')';
        ctx.lineCap = 'round';
        ctx.lineWidth = w * 0.66;
        ctx.beginPath(); ctx.moveTo(p.px, p.py); ctx.lineTo(p.x, p.y); ctx.stroke();
        ctx.globalCompositeOperation = 'source-over';
      }
    }
    ctx.translate(p.x, p.y); ctx.rotate(p.rot);
    ctx.globalAlpha = fade;
    ctx.beginPath();
    if (p.shape === 0) { ctx.moveTo(0, -h); ctx.lineTo(w, 0); ctx.lineTo(0, h); ctx.lineTo(-w, 0); }
    else if (p.shape === 1) { ctx.moveTo(0, -h); ctx.lineTo(w, h * 0.72); ctx.lineTo(-w * 0.78, h * 0.5); }
    else { ctx.moveTo(0, -h); ctx.lineTo(w * 0.58, h * 0.12); ctx.lineTo(w * 0.18, h); ctx.lineTo(-w * 0.62, h * 0.08); }
    ctx.closePath();
    // v4 유리 내부 굴절: 가장자리는 더 진하고(컬러 대비 ↑) 가운데는 맑게 — 전체 알파를 한 단계 밝게
    var g = ctx.createLinearGradient(-w, -h, w, h);
    g.addColorStop(0, 'rgba(' + Math.min(255, c[0] + 20) + ',' + Math.min(255, c[1] + 20) + ',' + Math.min(255, c[2] + 20) + ',0.88)');
    g.addColorStop(0.42, 'rgba(' + Math.min(255, c[0] + 110) + ',' + Math.min(255, c[1] + 110) + ',' + Math.min(255, c[2] + 110) + ',0.22)');
    g.addColorStop(0.68, 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',0.42)');
    g.addColorStop(1, 'rgba(' + Math.max(0, c[0] - 18) + ',' + Math.max(0, c[1] - 18) + ',' + Math.max(0, c[2] - 18) + ',0.90)');
    ctx.fillStyle = g; ctx.fill();
    // v4: 가산 합성 화이트-프리즘 테두리 — 어둠 속에서 유리 엣지가 빛난다 (두꺼운 글로우 → 선명한 림)
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 4.4; ctx.strokeStyle = 'rgba(255,244,224,' + (0.30 * fade).toFixed(2) + ')'; ctx.stroke();
    ctx.lineWidth = 2.1; ctx.strokeStyle = 'rgba(255,255,255,' + (0.99 * fade).toFixed(2) + ')'; ctx.stroke();
    // 프리즘 색분산 슬리버 (일부 조각)
    if (p.prism) {
      var pg = ctx.createLinearGradient(-w, 0, w, 0);
      pg.addColorStop(0, 'rgba(255,150,206,' + (0.92 * fade).toFixed(2) + ')');
      pg.addColorStop(0.5, 'rgba(255,255,255,' + (0.78 * fade).toFixed(2) + ')');
      pg.addColorStop(1, 'rgba(120,206,255,' + (0.92 * fade).toFixed(2) + ')');
      ctx.strokeStyle = pg; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(0, -h); ctx.lineTo(w, 0); ctx.stroke();
    }
    // 스페큘러 반짝임 선 (유리 표면 하이라이트)
    ctx.beginPath(); ctx.moveTo(-w * 0.30, -h * 0.50); ctx.lineTo(w * 0.10, h * 0.10);
    ctx.strokeStyle = 'rgba(255,255,255,' + (1 * fade).toFixed(2) + ')'; ctx.lineWidth = 2.25; ctx.stroke();
    ctx.restore();
  }
  // v4: 크리스탈 플래시 — 순백+프리즘 코어 방사형 섬광 (더 넓고 맑게, 150ms 페이드). 어두운 옻칠 위에서 찬란하게 폭발
  // v10: 크리스탈 플래시 스프라이트 — 헤일로·프리즘 코어·순백 코어(라디얼 그라디언트 3층)를 첫 사용 시 한 번만 256px 캔버스에 굽고
  //      매 프레임·매 플래시는 drawImage 한 번(가산 합성)으로 대체 → 첫 프레임 그라디언트 생성·큰 영역 재채색 비용 절감
  var flashSprite = null, flashSpriteBuilt = false;
  function getFlashSprite() {
    if (flashSpriteBuilt) return flashSprite;
    flashSpriteBuilt = true;
    try {
      var S = 256, cv = document.createElement('canvas');
      cv.width = cv.height = S;
      var c = cv.getContext('2d');
      var cx = S / 2, cy = S / 2, haloR = S / 2, R = haloR / 1.72;
      c.globalCompositeOperation = 'lighter';
      var halo = c.createRadialGradient(cx, cy, 0, cx, cy, haloR);
      halo.addColorStop(0, 'rgba(255,250,236,0.84)');
      halo.addColorStop(0.30, 'rgba(255,236,190,0.50)');
      halo.addColorStop(0.56, 'rgba(255,214,150,0.20)');
      halo.addColorStop(0.80, 'rgba(255,190,160,0.07)');
      halo.addColorStop(1, 'rgba(255,190,150,0)');
      c.fillStyle = halo; c.beginPath(); c.arc(cx, cy, haloR, 0, Math.PI * 2); c.fill();
      var pc = c.createRadialGradient(cx, cy, 0, cx, cy, R);
      pc.addColorStop(0, 'rgba(255,255,255,0.86)');
      pc.addColorStop(0.30, 'rgba(255,253,246,0.76)');
      pc.addColorStop(0.52, 'rgba(255,232,198,0.38)');
      pc.addColorStop(0.70, 'rgba(255,168,214,0.22)');
      pc.addColorStop(0.86, 'rgba(150,214,255,0.16)');
      pc.addColorStop(1, 'rgba(170,150,255,0)');
      c.fillStyle = pc; c.beginPath(); c.arc(cx, cy, R, 0, Math.PI * 2); c.fill();
      c.globalCompositeOperation = 'source-over';
      var core = c.createRadialGradient(cx, cy, 0, cx, cy, R * 0.52);
      core.addColorStop(0, 'rgba(255,255,255,0.88)');
      core.addColorStop(0.5, 'rgba(255,253,246,0.66)');
      core.addColorStop(1, 'rgba(255,244,214,0)');
      c.fillStyle = core; c.beginPath(); c.arc(cx, cy, R * 0.52, 0, Math.PI * 2); c.fill();
      flashSprite = cv;
    } catch (e) { flashSprite = null; }
    return flashSprite;
  }
  function drawFlash(ctx, f, ts) {
    var k = (ts - f.t0) / f.dur;
    if (k < 0 || k >= 1) return false;
    var fade = k < 0.26 ? 1 : Math.pow(1 - (k - 0.26) / 0.74, 1.9);
    var R = f.r * (1.24 + 0.66 * k) * f.pw;
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.globalCompositeOperation = 'lighter';
    var spr = getFlashSprite();
    if (spr) {
      var haloR = R * 1.72;
      ctx.globalAlpha = fade;
      ctx.drawImage(spr, -haloR, -haloR, haloR * 2, haloR * 2);
      ctx.globalAlpha = 1;
    }
    // ④ 방사형 광선 — 4갈래 긴 십자 + 대각 + 8갈래 짧은 프리즘 광선 (글로우 → 순백 코어)
    ctx.lineCap = 'round';
    var L = R * (1.30 + 0.46 * k);
    var rays = [];
    for (var ri = 0; ri < 8; ri++) {
      var ra = (Math.PI / 4) * ri, long = (ri % 2 === 0);
      var len = long ? L : L * 0.54;
      rays.push([Math.cos(ra) * len, Math.sin(ra) * len]);
    }
    // 글로우 패스 (굵고 옅게)
    ctx.strokeStyle = 'rgba(255,236,190,' + (0.34 * fade).toFixed(3) + ')';
    ctx.lineWidth = Math.max(3.2, f.r * 0.20);
    ctx.beginPath();
    for (var g1 = 0; g1 < rays.length; g1++) { ctx.moveTo(-rays[g1][0], -rays[g1][1]); ctx.lineTo(rays[g1][0], rays[g1][1]); }
    ctx.stroke();
    // 코어 패스 (가늘고 순백)
    ctx.strokeStyle = 'rgba(255,253,244,' + (0.90 * fade).toFixed(3) + ')';
    ctx.lineWidth = Math.max(1.8, f.r * 0.085);
    ctx.beginPath();
    for (var g2 = 0; g2 < rays.length; g2++) { ctx.moveTo(-rays[g2][0], -rays[g2][1]); ctx.lineTo(rays[g2][0], rays[g2][1]); }
    ctx.stroke();
    ctx.restore();
    return true;
  }
  // v4: 은/샴페인 골드 스파크 가루 — 가산 합성으로 반짝이는 헤일로 + 순백 중심
  function drawDust(ctx, p, life) {
    var tw = 0.45 + 0.55 * Math.abs(Math.sin(p.t * 26 + p.ph));
    var r = Math.max(0.6, p.r * (0.5 + 0.5 * life));
    var col = p.white ? '255,255,255' : '255,232,190';
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = Math.min(1, life * 1.8) * tw;
    ctx.fillStyle = 'rgba(' + col + ',0.20)';
    ctx.beginPath();
    ctx.arc(p.x, p.y, r * 2.9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = p.white ? 'rgba(255,255,255,0.99)' : 'rgba(255,238,200,0.97)';
    ctx.beginPath();
    ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // v3: 유리 금 — 히트스톱 순간 1.0 → 이후 190ms 동안 부드럽게 사라짐 (v10: 스프라이트 drawImage)
  function drawCrack(ctx, cr, ts) {
    var el = ts - cr.t0;
    if (el >= cr.dur) return false;
    var a = el <= cr.flash ? 1 : Math.max(0, 1 - (el - cr.flash) / (cr.dur - cr.flash));
    // 중심 유리 파열 플래시 (초기 26ms 한 번만)
    if (el <= cr.flash + 26) {
      ctx.save();
      ctx.translate(cr.x, cr.y);
      var fk = 1 - Math.min(1, el / (cr.flash + 26));
      var rg = ctx.createRadialGradient(0, 0, 0, 0, 0, cr.size * 0.72);
      rg.addColorStop(0, 'rgba(255,255,255,' + (0.54 * fk).toFixed(3) + ')');
      rg.addColorStop(0.42, 'rgba(255,248,225,' + (0.24 * fk).toFixed(3) + ')');
      rg.addColorStop(1, 'rgba(255,248,225,0)');
      ctx.fillStyle = rg;
      ctx.beginPath(); ctx.arc(0, 0, cr.size * 0.72, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    if (cr.sprite) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = a;
      ctx.translate(cr.x, cr.y);
      if (cr.rot) ctx.rotate(cr.rot);
      if (cr.flip) ctx.scale(-1, 1);
      ctx.drawImage(cr.sprite, -cr.half, -cr.half, cr.half * 2, cr.half * 2);
      ctx.restore();
      return true;
    }
    return true;   // 스프라이트 생성 실패 시 중심 섬광만
  }
  function drawSpark(ctx, p, life) {
    var fade = Math.min(1, life * 1.9);
    var r = p.r * (0.45 + 0.55 * life);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.translate(p.x, p.y); ctx.rotate(p.rot);
    ctx.globalAlpha = fade;
    // v4: 4각 샴페인 스파크 — 부드러운 헤일로 위에 밝은 별을 얹는다
    ctx.fillStyle = 'rgba(255,236,190,0.22)';
    ctx.beginPath(); ctx.arc(0, 0, r * 1.15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = p.color;
    ctx.beginPath();
    var inner = r * 0.26;
    for (var i = 0; i < 8; i++) {
      var a = (Math.PI / 4) * i;
      var rad = (i % 2 === 0) ? r : inner;
      var px = Math.cos(a) * rad, py = Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  // v4: 특수 빔 — 흑자 옻칠 위에서 찬란한 샴페인-화이트 광선이 화면을 가른다 (가산 합성 + 화이트 코어 + 넓은 헤일로)
  function drawBeam(ctx, b, k) {
    var S = metrics.size;
    var a = k < 0.20 ? k / 0.20 : Math.max(0, 1 - (k - 0.20) / 0.80);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    if (b.kind === 'lineH' || b.kind === 'lineV') {
      var horiz = b.kind === 'lineH';
      var half = S * (0.34 + 0.56 * Math.min(1, k * 3.2));
      var g = horiz
        ? ctx.createLinearGradient(0, b.y - half, 0, b.y + half)
        : ctx.createLinearGradient(b.x - half, 0, b.x + half, 0);
      g.addColorStop(0, 'rgba(255,224,160,0)');
      g.addColorStop(0.16, 'rgba(255,220,150,' + (0.30 * a).toFixed(3) + ')');
      g.addColorStop(0.36, 'rgba(255,232,180,' + (0.68 * a).toFixed(3) + ')');
      g.addColorStop(0.5, 'rgba(255,255,248,' + (0.88 * a).toFixed(3) + ')');
      g.addColorStop(0.64, 'rgba(255,232,180,' + (0.68 * a).toFixed(3) + ')');
      g.addColorStop(0.84, 'rgba(255,220,150,' + (0.30 * a).toFixed(3) + ')');
      g.addColorStop(1, 'rgba(255,224,160,0)');
      ctx.fillStyle = g;
      if (horiz) ctx.fillRect(0, b.y - half, fx.W, half * 2);
      else ctx.fillRect(b.x - half, 0, half * 2, fx.H);
      // 넓은 샴페인 광선 (글로우)
      ctx.strokeStyle = 'rgba(255,232,180,' + (0.42 * a).toFixed(3) + ')';
      ctx.lineWidth = Math.max(5, S * 0.30 * (1 - k * 0.6));
      ctx.beginPath();
      if (horiz) { ctx.moveTo(0, b.y); ctx.lineTo(fx.W, b.y); } else { ctx.moveTo(b.x, 0); ctx.lineTo(b.x, fx.H); }
      ctx.stroke();
      // 순백-샴페인 코어 광선
      ctx.strokeStyle = 'rgba(255,253,244,' + (0.90 * a).toFixed(3) + ')';
      ctx.lineWidth = Math.max(2.2, S * 0.115 * (1 - k * 0.55));
      ctx.beginPath();
      if (horiz) { ctx.moveTo(0, b.y); ctx.lineTo(fx.W, b.y); } else { ctx.moveTo(b.x, 0); ctx.lineTo(b.x, fx.H); }
      ctx.stroke();
    } else if (b.kind === 'rainbow') {
      var R = S * (0.9 + 2.05 * k);
      ctx.translate(b.x, b.y);
      ctx.rotate(k * 1.7);
      ctx.globalAlpha = Math.min(1, a * 1.15);
      // 중심 백금 섬광
      var rg = ctx.createRadialGradient(0, 0, 0, 0, 0, R * 0.9);
      rg.addColorStop(0, 'rgba(255,255,255,' + (0.84 * a).toFixed(3) + ')');
      rg.addColorStop(0.30, 'rgba(255,240,210,' + (0.46 * a).toFixed(3) + ')');
      rg.addColorStop(1, 'rgba(255,240,210,0)');
      ctx.fillStyle = rg;
      ctx.beginPath(); ctx.arc(0, 0, R * 0.9, 0, Math.PI * 2); ctx.fill();
      var cols = ['#FFC0C8', '#FFD9A8', '#F8EA9A', '#B4ECBE', '#A8DCFA', '#C4B6F6', '#F6B4DA'];
      ctx.lineCap = 'round';
      for (var i = 0; i < 14; i++) {
        var ang = (Math.PI * 2 / 14) * i;
        ctx.beginPath();
        ctx.moveTo(Math.cos(ang) * S * 0.2, Math.sin(ang) * S * 0.2);
        ctx.lineTo(Math.cos(ang) * R, Math.sin(ang) * R);
        ctx.strokeStyle = cols[i % cols.length];
        ctx.lineWidth = Math.max(4, S * 0.15 * (1 - k * 0.5));
        ctx.stroke();
        // 각 광선 위 순백 코어
        ctx.beginPath();
        ctx.moveTo(Math.cos(ang) * S * 0.2, Math.sin(ang) * S * 0.2);
        ctx.lineTo(Math.cos(ang) * R, Math.sin(ang) * R);
        ctx.strokeStyle = 'rgba(255,255,255,' + (0.85 * a).toFixed(3) + ')';
        ctx.lineWidth = Math.max(1.4, S * 0.05 * (1 - k * 0.5));
        ctx.stroke();
      }
    }
    ctx.restore();
  }
  function fxTick(ts) {
    var ctx = fx.ctx;
    if (!ctx) { fx.raf = 0; return; }
    if (!fx.last) fx.last = ts;
    var dt = Math.min(0.05, (ts - fx.last) / 1000); fx.last = ts;
    ctx.clearRect(0, 0, fx.W, fx.H);
    var alive = false, i;
    for (i = fx.flashes.length - 1; i >= 0; i--) {
      var ffl = fx.flashes[i]; var kfl = (ts - ffl.t0) / ffl.dur;
      if (kfl < 0) { alive = true; continue; }
      if (kfl >= 1 || !drawFlash(ctx, ffl, ts)) { fx.flashes.splice(i, 1); continue; }
      alive = true;
    }
    for (i = fx.rings.length - 1; i >= 0; i--) {
      var r = fx.rings[i]; var kr = (ts - r.t0) / r.dur;
      if (kr < 0) continue;
      if (kr >= 1) { fx.rings.splice(i, 1); continue; }
      alive = true;
      var ease = 1 - Math.pow(1 - kr, 2.6);
      var rad = r.r0 + (r.r1 - r.r0) * ease;
      var col = r.rgb || WAVE_CHAMP;
      var lw = r.lw || 4;
      ctx.save();
      // v4: 가산 합성 — 어두운 옻칠 위에서 충격파 링이 더 밝고 선명하게 번진다
      ctx.globalCompositeOperation = 'lighter';
      // 유리 파동: 바깥쪽 부드러운 샴페인 글로우
      ctx.strokeStyle = 'rgba(' + col[0] + ',' + col[1] + ',' + col[2] + ',' + (0.50 * (1 - kr)).toFixed(3) + ')';
      ctx.lineWidth = lw * 2.9 * (1 - kr * 0.7);
      ctx.beginPath(); ctx.arc(r.x, r.y, rad, 0, Math.PI * 2); ctx.stroke();
      // 얇고 맑은 유리 링
      ctx.strokeStyle = 'rgba(255,255,255,' + (0.90 * (1 - kr)).toFixed(3) + ')';
      ctx.lineWidth = Math.max(1.4, lw * 1.15 * (1 - kr * 0.55));
      ctx.beginPath(); ctx.arc(r.x, r.y, rad, 0, Math.PI * 2); ctx.stroke();
      // 안쪽 샴페인 하이라이트
      ctx.strokeStyle = 'rgba(' + col[0] + ',' + col[1] + ',' + col[2] + ',' + (0.74 * (1 - kr)).toFixed(3) + ')';
      ctx.lineWidth = Math.max(1, lw * 0.6 * (1 - kr));
      ctx.beginPath(); ctx.arc(r.x, r.y, Math.max(1, rad - lw * 1.4), 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
    for (i = fx.cracks.length - 1; i >= 0; i--) {
      if (!drawCrack(ctx, fx.cracks[i], ts)) { fx.cracks.splice(i, 1); continue; }
      alive = true;
    }
    for (i = fx.beams.length - 1; i >= 0; i--) {
      var b = fx.beams[i]; var kb = (ts - b.t0) / b.dur;
      if (kb >= 1) { fx.beams.splice(i, 1); continue; }
      alive = true;
      drawBeam(ctx, b, kb);
    }
    for (i = fx.parts.length - 1; i >= 0; i--) {
      var p = fx.parts[i]; p.t += dt;
      if (p.t >= p.ttl) { fx.parts.splice(i, 1); continue; }
      alive = true;
      p.px = p.x; p.py = p.y;   // v4 꼬리(trail)용 이전 좌표
      if (p.kind === 'shard') { p.vy += 640 * dt; p.vx *= (1 - 1.3 * dt); }
      else if (p.kind === 'dust') { p.vy += 260 * dt; p.vx *= (1 - 2.4 * dt); }
      else { p.vy += 90 * dt; p.vx *= (1 - 1.6 * dt); p.vy *= (1 - 1.1 * dt); }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      var life = 1 - p.t / p.ttl;
      if (p.kind === 'shard') drawShard(ctx, p, life);
      else if (p.kind === 'dust') drawDust(ctx, p, life);
      else drawSpark(ctx, p, life);
    }
    if (alive) fx.raf = requestAnimationFrame(fxTick);
    else { fx.raf = 0; fx.last = 0; ctx.clearRect(0, 0, fx.W, fx.H); }
  }
  function clearFx() { fx.parts.length = 0; fx.beams.length = 0; fx.rings.length = 0; fx.cracks.length = 0; fx.flashes.length = 0; if (fx.ctx) fx.ctx.clearRect(0, 0, fx.W, fx.H); }

  // ─────────────────────────────────────────── tiles & board rendering
  // v10: 타일 DOM 노드 풀 — 깨진 타일의 div/img 를 버리지 않고 재사용(새 <img> 생성·디코드 히치 0)
  var tilePool = [];
  var TILE_POOL_MAX = 56;
  function acquireTileEl() {
    var el = tilePool.length ? tilePool.pop() : null;
    if (!el) {
      el = document.createElement('div');
      el.className = 'tile';
      var img = document.createElement('img');
      img.alt = '';
      img.draggable = false;
      el.appendChild(img);
      return el;
    }
    el.className = 'tile';   // v13: is-rainbow 포함 모든 상태 클래스 초기화
    el.classList.remove('is-rainbow');
    el.style.cssText = '';
    var im = el.firstChild;
    if (im && im.style) im.style.cssText = '';
    return el;
  }
  function recycleTileEl(el) {
    if (!el) return;
    if (el.parentNode) el.parentNode.removeChild(el);
    el.className = 'tile';   // v13: is-rainbow(금빛 테두리) 포함 상태 클래스를 풀 반납 시 반드시 제거
    el.classList.remove('is-rainbow');
    el.style.cssText = '';
    if (tilePool.length < TILE_POOL_MAX) tilePool.push(el);
  }
  function recycleBoardEls() {
    var kids = tilesEl.children;
    for (var i = kids.length - 1; i >= 0; i--) recycleTileEl(kids[i]);
  }
  function setTileImg(tile) {
    var src = srcFor(tile);
    var img = tile.el.firstChild;
    if (img && img.getAttribute('src') !== src) img.src = src;
    // v13: 5매치 레인보우(비취·진주 가체 왕비 코미) 타일에만 금빛 숨쉬기 테두리(.is-rainbow) —
    // 승격(upgradeTile) 때 붙고, 타일이 풀에 반납(recycleTileEl → el.className='tile')·재사용(acquireTileEl → className='tile')되면 항상 사라진다.
    if (tile.el) tile.el.classList.toggle('is-rainbow', tile.special === 'rainbow');
  }
  function makeTile(color, special) {
    var tile = { id: tileSeq++, color: (special === 'rainbow' ? -1 : color), special: special || null, el: acquireTileEl(), r: 0, c: 0, _bornT: 0, _shufT: 0 };
    setTileImg(tile);
    return tile;
  }

  function cellCenter(r, c) {
    var m = metrics, step = m.size + m.gap;
    return { x: m.pad + c * step + m.size / 2, y: m.pad + r * step + m.size / 2 };
  }
  function tileXY(r, c) {
    var m = metrics, step = m.size + m.gap;
    return { x: m.pad + c * step, y: m.pad + r * step };
  }

  function buildSlots() {
    slotsEl.innerHTML = '';
    slotEls = [];
    for (var i = 0; i < ROWS * COLS; i++) {
      var d = document.createElement('div');
      d.className = 'slot';
      slotsEl.appendChild(d);
      slotEls.push(d);
    }
  }

  function applyMetrics() {
    if (!playScreen || playScreen.classList.contains('hidden')) return;
    var W = boardEl.clientWidth || 366;
    // v3: 보드 여백 pad 2px · 셀 간격 gap 1px — 390px 폰에서 타일 한 칸 53px+ (유리 엣지가 꽉 붙어 보석함처럼)
    var pad = 2;
    var gap = 1;
    var size = (W - pad * 2 - gap * (COLS - 1)) / COLS;
    metrics = { W: W, pad: pad, gap: gap, size: size };
    var step = size + gap;
    for (var i = 0; i < slotEls.length; i++) {
      var r0 = Math.floor(i / COLS), c0 = i % COLS, el = slotEls[i];
      el.style.width = el.style.height = size + 'px';
      el.style.transform = 'translate3d(' + (pad + c0 * step) + 'px,' + (pad + r0 * step) + 'px,0)';
    }
    if (board && board.length) {
      for (var r = 0; r < ROWS; r++) {
        for (var c = 0; c < COLS; c++) {
          var tt = board[r][c];
          if (!tt) continue;
          tt.el.style.width = tt.el.style.height = size + 'px';
          tt.el.classList.add('nt');
          tt.el.style.transform = 'translate3d(' + (pad + c * step) + 'px,' + (pad + r * step) + 'px,0)';
        }
      }
      requestAnimationFrame(function () {
        var nts = tilesEl.querySelectorAll('.tile.nt');
        for (var k = 0; k < nts.length; k++) nts[k].classList.remove('nt');
      });
    }
    // v10: fx 캔버스는 가벼움 우선 — dpr 상한 2→1.5 (글루 파티클·플래시는 충분히 선명하고 필레이트 44% 절감)
    var dpr = Math.min(1.5, window.devicePixelRatio || 1);
    fxCanvas.width = Math.round(W * dpr);
    fxCanvas.height = Math.round(W * dpr);
    fx.ctx = fxCanvas.getContext('2d');
    if (fx.ctx) fx.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    fx.W = W; fx.H = W;
  }

  function createsImmediateMatch(r, c, col) {
    if (c >= 2 && board[r][c - 1] && board[r][c - 2] && board[r][c - 1].color === col && board[r][c - 2].color === col) return true;
    if (r >= 2 && board[r - 1][c] && board[r - 2][c] && board[r - 1][c].color === col && board[r - 2][c].color === col) return true;
    return false;
  }

  function buildBoard() {
    recycleBoardEls();
    clearFx();
    board = [];
    for (var r = 0; r < ROWS; r++) {
      board[r] = [];
      for (var c = 0; c < COLS; c++) {
        var col = 0, guard = 0;
        do { col = randColor(); guard++; } while (guard < 60 && createsImmediateMatch(r, c, col));
        board[r][c] = makeTile(col, null);
      }
    }
    var tries = 0;
    while (!findHint() && tries++ < 60) {
      for (var r2 = 0; r2 < ROWS; r2++) {
        for (var c2 = 0; c2 < COLS; c2++) {
          var cc = 0, g2 = 0;
          do { cc = randColor(); g2++; } while (g2 < 60 && createsImmediateMatch(r2, c2, cc));
          board[r2][c2].color = cc;
          board[r2][c2].el.querySelector('img').src = srcFor(board[r2][c2]);
        }
      }
    }
    var size = metrics.size;
    for (var rr = 0; rr < ROWS; rr++) {
      for (var cc2 = 0; cc2 < COLS; cc2++) {
        var tb = board[rr][cc2];
        tb.r = rr; tb.c = cc2;
        tb.el.style.width = tb.el.style.height = size + 'px';
        tilesEl.appendChild(tb.el);
      }
    }
    applyMetrics();
    if (!prefersReduced) {
      for (var r3 = 0; r3 < ROWS; r3++) {
        for (var c3 = 0; c3 < COLS; c3++) {
          var te = board[r3][c3];
          te.el.style.setProperty('--d', (r3 * 24 + c3 * 12) + 'ms');
          te.el.classList.add('enter');
        }
      }
      setTimeout(function () {
        var ens = tilesEl.querySelectorAll('.tile.enter');
        for (var k = 0; k < ens.length; k++) ens[k].classList.remove('enter');
      }, 1200);
    }
  }

  // ─────────────────────────────────────────── match detection
  function findRuns() {
    var runsH = [], runsV = [], r, c, e, tt, col, len, t2;
    for (r = 0; r < ROWS; r++) {
      c = 0;
      while (c < COLS) {
        tt = board[r][c];
        col = tt ? tt.color : -9;
        e = c + 1;
        if (col >= 0) { while (e < COLS) { t2 = board[r][e]; if (!t2 || t2.color !== col) break; e++; } }
        len = e - c;
        if (col >= 0 && len >= 3) runsH.push({ dir: 'h', r: r, c0: c, c1: e - 1, len: len, color: col });
        c = Math.max(e, c + 1);
      }
    }
    for (c = 0; c < COLS; c++) {
      r = 0;
      while (r < ROWS) {
        tt = board[r][c];
        col = tt ? tt.color : -9;
        e = r + 1;
        if (col >= 0) { while (e < ROWS) { t2 = board[e][c]; if (!t2 || t2.color !== col) break; e++; } }
        len = e - r;
        if (col >= 0 && len >= 3) runsV.push({ dir: 'v', c: c, r0: r, r1: e - 1, len: len, color: col });
        r = Math.max(e, r + 1);
      }
    }
    return { h: runsH, v: runsV };
  }

  function keysOfRun(run) {
    var out = [], i;
    if (run.dir === 'h') { for (i = run.c0; i <= run.c1; i++) out.push(run.r * COLS + i); }
    else { for (i = run.r0; i <= run.r1; i++) out.push(i * COLS + run.c); }
    return out;
  }

  function planMatches(runs, preferKeys) {
    var prefer = {}, i;
    for (i = 0; i < (preferKeys || []).length; i++) prefer[preferKeys[i]] = true;
    var cellH = {}, cellV = {};
    runs.h.forEach(function (run) { for (var c = run.c0; c <= run.c1; c++) cellH[run.r * COLS + c] = run; });
    runs.v.forEach(function (run) { for (var r = run.r0; r <= run.r1; r++) cellV[r * COLS + run.c] = run; });

    var clear = {};
    Object.keys(cellH).forEach(function (k) { clear[k] = true; });
    Object.keys(cellV).forEach(function (k) { clear[k] = true; });

    var specials = {}; // key -> {kind, color, r, c}
    var usedRuns = [];
    var all = runs.h.concat(runs.v);
    function markRun(run) { if (usedRuns.indexOf(run) < 0) usedRuns.push(run); }
    function isUsed(run) { return usedRuns.indexOf(run) >= 0; }
    function chooseCell(run) {
      var keys = keysOfRun(run).filter(function (k) {
        var tt = tileAtKey(k);
        return tt && !tt.special && !specials[k];
      });
      if (!keys.length) return null;
      for (var i2 = 0; i2 < (preferKeys || []).length; i2++) { if (keys.indexOf(preferKeys[i2]) >= 0) return preferKeys[i2]; }
      return keys[Math.floor(keys.length / 2)];
    }

    // 1) 5개 이상 일렬 → 왕관 코미 (레인보우)
    all.forEach(function (run) {
      if (run.len >= 5 && !isUsed(run)) {
        var pk = chooseCell(run);
        if (pk !== null) { specials[pk] = { kind: 'rainbow', color: run.color, r: rcR(+pk), c: rcC(+pk) }; markRun(run); }
      }
    });
    // 2) L/T 교차 → 왕관 커플 (3×3)
    var inter = Object.keys(clear).filter(function (k) { return cellH[k] && cellV[k] && !specials[k]; });
    inter.sort(function (a, b) { return (prefer[b] ? 1 : 0) - (prefer[a] ? 1 : 0); });
    inter.forEach(function (k) {
      var hRun = cellH[k], vRun = cellV[k];
      if (isUsed(hRun) || isUsed(vRun)) return;
      var tt = tileAtKey(+(k));
      if (!tt || tt.special) return;
      specials[k] = { kind: 'bomb3', color: tt.color, r: rcR(+k), c: rcC(+k) };
      markRun(hRun); markRun(vRun);
    });
    // 3) 4개 일렬 → 단청꽃 줄폭탄 (가로 매치 → 가로 줄, 세로 매치 → 세로 줄)
    all.forEach(function (run) {
      if (run.len === 4 && !isUsed(run)) {
        var pk = chooseCell(run);
        if (pk !== null) {
          specials[pk] = { kind: run.dir === 'h' ? 'lineH' : 'lineV', color: run.color, r: rcR(+pk), c: rcC(+pk) };
          markRun(run);
        }
      }
    });

    var clearSet = {};
    Object.keys(clear).forEach(function (k) { if (!specials[k]) clearSet[k] = true; });
    return { clear: clearSet, specials: specials };
  }

  // 특수 타일 연쇄 발동: clear 에 폭발 범위를 더한다
  function expandSpecials(clearSet, exclude) {
    exclude = exclude || {};
    var queue = Object.keys(clearSet).map(Number);
    var triggered = {};
    var fxList = [];
    var flower = 0;
    var guard = 0;
    while (queue.length && guard++ < 5000) {
      var k = queue.shift();
      if (triggered[k] || exclude[k]) continue;
      var tt = tileAtKey(k);
      if (!tt || !tt.special) continue;
      triggered[k] = true;
      var r = rcR(k), c = rcC(k);
      var cells = [], dr, dc, ck, c2, r2;
      if (tt.special === 'lineH') {
        flower++; fxList.push({ kind: 'lineH', r: r, c: c });
        for (c2 = 0; c2 < COLS; c2++) cells.push(keyOf(r, c2));
      } else if (tt.special === 'lineV') {
        flower++; fxList.push({ kind: 'lineV', r: r, c: c });
        for (r2 = 0; r2 < ROWS; r2++) cells.push(keyOf(r2, c));
      } else if (tt.special === 'bomb3') {
        fxList.push({ kind: 'bomb3', r: r, c: c });
        for (dr = -1; dr <= 1; dr++) for (dc = -1; dc <= 1; dc++) { r2 = r + dr; c2 = c + dc; if (r2 >= 0 && r2 < ROWS && c2 >= 0 && c2 < COLS) cells.push(keyOf(r2, c2)); }
      } else if (tt.special === 'rainbow') {
        fxList.push({ kind: 'rainbow', r: r, c: c });
        // 폭발에 휩쓸린 왕관 코미: 보드에 있는 색 중 하나를 골라 전부 제거
        var present = [];
        for (r2 = 0; r2 < ROWS; r2++) for (c2 = 0; c2 < COLS; c2++) { var q = board[r2][c2]; if (q && q.color >= 0) present.push(q.color); }
        if (present.length) {
          var pickCol = present[Math.floor(Math.random() * present.length)];
          for (r2 = 0; r2 < ROWS; r2++) for (c2 = 0; c2 < COLS; c2++) { var q2 = board[r2][c2]; if (q2 && q2.color === pickCol) cells.push(keyOf(r2, c2)); }
        }
      }
      for (var i = 0; i < cells.length; i++) {
        ck = cells[i];
        if (exclude[ck]) continue;
        if (!clearSet[ck]) { clearSet[ck] = true; queue.push(ck); }
      }
    }
    return { fx: fxList, flower: flower };
  }

  // ─────────────────────────────────────────── HUD
  function countGoalColor(color, n) {
    if (color < 0 || !game.goals) return;
    for (var i = 0; i < game.goals.length; i++) if (game.goals[i].color === color) game.goals[i].got += n;
  }
  function addGoalFlower(n) {
    if (!game.goals) return;
    for (var i = 0; i < game.goals.length; i++) if (game.goals[i].color === 'flower') game.goals[i].got += n;
  }
  function goalsSatisfied() { return game.goals.length > 0 && game.goals.every(function (g) { return g.got >= g.need; }); }

  // v10: HUD 증분 갱신 — 매 clear 마다 목표 칩 innerHTML/img 를 재생성하지 않고(레이아웃·디코드 스래싱 제거)
  // 같은 구성(스테이지·목표 색/개수)이면 기존 노드의 숫자·클래스만 바꾼다.
  var hudSig = '', hudGoalRefs = [], hudCache = {};
  function setTxt(el, s) { if (el && el.textContent !== s) el.textContent = s; }
  function updateHUD() {
    if (!game || !game.mode) return;
    if (game.mode === 'stage') {
      setTxt(playTitleEl, t('stageOf', { n: game.stage, total: 10 }));
      setTxt(hudGoalLabel, t('goal'));
      setTxt(hudScoreLabel, t('score'));
      setTxt(hudScoreEl, fmt(game.score));
      var sig = game.stage + '|' + game.goals.map(function (g) { return g.color + ':' + g.need; }).join(',');
      if (sig !== hudSig) {
        hudSig = sig;
        goalsEl.innerHTML = '';
        hudGoalRefs = [];
        for (var i = 0; i < game.goals.length; i++) {
          var gc = game.goals[i];
          var chip = document.createElement('div');
          chip.className = 'goal';
          var img = document.createElement('img');
          img.src = (gc.color === 'flower') ? IMG_LINE_H : IMG[gc.color];
          img.alt = (gc.color === 'flower') ? t('flowerGoal') : T_.tileNames[gc.color];
          var num = document.createElement('span');
          num.className = 'goal-num';
          var numB = document.createElement('b');
          var numS = document.createElement('span');
          numS.textContent = '/' + gc.need;
          num.appendChild(numB); num.appendChild(numS);
          var ck = document.createElement('span');
          ck.className = 'goal-check'; ck.innerHTML = ICONS.check;
          chip.appendChild(img); chip.appendChild(num); chip.appendChild(ck);
          goalsEl.appendChild(chip);
          hudGoalRefs.push({ chip: chip, b: numB, ck: ck });
        }
      }
      for (var j = 0; j < game.goals.length && j < hudGoalRefs.length; j++) {
        var g = game.goals[j], ref = hudGoalRefs[j];
        var done = g.got >= g.need;
        setTxt(ref.b, String(Math.min(g.got, g.need)));
        if (ref.chip.classList.contains('is-done') !== done) ref.chip.classList.toggle('is-done', done);
        if (ref.ck) ref.ck.style.display = done ? '' : 'none';
      }
      setTxt(hudBigEl, String(game.moves));
      setTxt(hudBigLabel, t('movesLeft'));
      var low = game.moves <= 5;
      if (hudCountEl.classList.contains('is-low') !== low) hudCountEl.classList.toggle('is-low', low);
    } else {
      setTxt(playTitleEl, t('timeAttack'));
      setTxt(hudGoalLabel, t('score'));
      setTxt(hudScoreLabel, t('best'));
      setTxt(hudScoreEl, fmt(Math.max(bestTime, game.score)));
      var tSig = 'time:' + game.score;
      if (hudSig !== tSig) {
        hudSig = tSig;
        goalsEl.innerHTML = '<b class="hud-score-big">' + fmt(game.score) + '</b>';
        hudGoalRefs = [];
      }
      setTxt(hudBigLabel, t('seconds'));
      updateHUDTime();
    }
  }
  function updateHUDTime() {
    var sec = Math.ceil(game.timeLeft);
    hudBigEl.textContent = String(sec);
    hudCountEl.classList.toggle('is-low', sec <= 10);
    if (sec <= 10 && sec > 0 && sec !== lastWarnSec) { lastWarnSec = sec; Sound.tick(); }
  }

  // ─────────────────────────────────────────── UI effects
  function toast(msg, ms) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastT);
    toastT = setTimeout(function () { toastEl.classList.remove('show'); }, ms || 1500);
  }
  function clearToast() {
    clearTimeout(toastT);
    if (toastEl) { toastEl.classList.remove('show'); toastEl.textContent = ''; }
  }
  // v3 콤보 배너: 박스·알약·아이콘 없이 영문 'COMBO N' 텍스트만 (Bodoni Moda × 크리스탈). 모든 언어 동일.
  function showCombo(n) {
    var lvl = n >= 4 ? 4 : n;
    comboEl.setAttribute('data-lvl', String(lvl));
    // v10: innerHTML 재할당으로 .combo-stage/.combo-spark 가 매번 새 노드 → 애니메이션은 자동으로 처음부터.
    //      void comboEl.offsetWidth (강제 싱크 리플로우) 제거.
    comboEl.innerHTML =
      '<span class="combo-stage">' +
        '<span class="combo-text combo-word" data-text="COMBO">COMBO</span> ' +
        '<span class="combo-text combo-num" data-text="' + n + '">' + n + '</span>' +
        '<i class="combo-spark cs1"></i><i class="combo-spark cs2"></i><i class="combo-spark cs3"></i>' +
        '<i class="combo-spark cs4"></i><i class="combo-spark cs5"></i><i class="combo-spark cs6"></i>' +
      '</span>';
    comboEl.classList.remove('show');
    comboEl.classList.add('show');
    clearTimeout(comboHideT);
    comboHideT = setTimeout(function () { comboEl.classList.remove('show'); }, 900);
  }
  // v3 보드 외곽 광채: COMBO 2 샴페인골드 → 3 로즈골드 → 4+ 프리즘
  var boardGlowT = 0;
  function glowBoard(combo) {
    boardEl.classList.remove('glow-1', 'glow-2', 'glow-3');
    if (!combo || combo < 2) return;
    var lvl = combo >= 4 ? 3 : combo - 1;
    boardEl.classList.add('glow-' + lvl);
    clearTimeout(boardGlowT);
    boardGlowT = setTimeout(function () { boardEl.classList.remove('glow-1', 'glow-2', 'glow-3'); }, 1000);
  }
  function showFloat(text, x, y) {
    var el = document.createElement('div');
    el.className = 'float';
    el.textContent = text;
    el.style.left = x + 'px';
    el.style.top = y + 'px';
    boardEl.appendChild(el);
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 950);
  }
  // v3.1 묵직한 타격 반동: 등급별 5px(기본) → 7px(COMBO 2/4매치) → 9px(COMBO 3+/특수) + 1.028→1.0 스케일 펀치
  // (실제 모션은 styles.css 의 boardHit1/2/3 키프레임)
  // v10: 보드 반동을 WAAPI(el.animate)로 — 보드 class 는 QA/상태 표시용으로만 쓰고
  //      void boardEl.offsetWidth 강제 리플로우를 제거한다(키프레임은 아래 SHAKE_KF, CSS @keyframes boardHit* 대체).
  var SHAKE_KF = {
    1: [
      { transform: 'translate(0,0) scale(1.028)' },
      { transform: 'translate(-5px,2px) rotate(-.4deg) scale(1.02)', offset: .16 },
      { transform: 'translate(4px,-2px) rotate(.28deg) scale(1.008)', offset: .36 },
      { transform: 'translate(-2.4px,1.2px) rotate(-.12deg) scale(1.002)', offset: .58 },
      { transform: 'translate(1.3px,-.6px) scale(1)', offset: .78 },
      { transform: 'translate(0,0) scale(1)' }
    ],
    2: [
      { transform: 'translate(0,0) scale(1.028)' },
      { transform: 'translate(-7px,3px) rotate(-.55deg) scale(1.02)', offset: .14 },
      { transform: 'translate(5.5px,-2.8px) rotate(.4deg) scale(1.008)', offset: .32 },
      { transform: 'translate(-3.4px,1.8px) rotate(-.2deg) scale(1.002)', offset: .52 },
      { transform: 'translate(1.8px,-.9px) scale(1)', offset: .72 },
      { transform: 'translate(0,0) scale(1)' }
    ],
    3: [
      { transform: 'translate(0,0) scale(1.028)' },
      { transform: 'translate(-9px,4px) rotate(-.7deg) scale(1.022)', offset: .13 },
      { transform: 'translate(7px,-3.6px) rotate(.5deg) scale(1.01)', offset: .30 },
      { transform: 'translate(-4.4px,2.2px) rotate(-.25deg) scale(1.003)', offset: .50 },
      { transform: 'translate(2.4px,-1.2px) scale(1)', offset: .70 },
      { transform: 'translate(0,0) scale(1)' }
    ]
  };
  var SHAKE_MS = { 1: 340, 2: 380, 3: 420 };
  var boardShakeAnim = null;
  function shakeBoard(level) {
    if (prefersReduced) return;
    var lv = Math.max(1, Math.min(3, level || 1));
    lastShakeLvl = lv;
    boardEl.classList.remove('shake-1', 'shake-2', 'shake-3');
    boardEl.classList.add('shake-' + lv);
    if (CAN_WAAPI) {
      if (boardShakeAnim) { try { boardShakeAnim.cancel(); } catch (e0) { } }
      try { boardShakeAnim = boardEl.animate(SHAKE_KF[lv], { duration: SHAKE_MS[lv], easing: 'cubic-bezier(.2,.85,.3,1)' }); } catch (e1) { boardShakeAnim = null; }
    }
    clearTimeout(shakeT);
    shakeT = setTimeout(function () { boardEl.classList.remove('shake-1', 'shake-2', 'shake-3'); }, 480);
  }

  // ─────────────────────────────────────────── core resolution
  function upgradeTile(tile, kind, color) {
    tile.special = kind;
    tile.color = (kind === 'rainbow') ? -1 : color;
    setTileImg(tile);
    tile.el.classList.remove('born');
    // v10: void offsetWidth 강제 리플로우 제거 — born 애니메이션은 클래스가 없던 상태에서 다시 붙으므로 새로 시작된다.
    tile.el.classList.add('born');
    clearTimeout(tile._bornT);
    tile._bornT = setTimeout(function () { tile.el.classList.remove('born'); }, 560);
  }

  async function executeClear(clearSet, opts) {
    var combo = opts.combo || 1;
    var convert = opts.convertMap || {};
    var fxList = opts.fxList || [];
    var flower = opts.flower || 0;
    var keys = Object.keys(clearSet).map(Number).filter(function (k) { return !!tileAtKey(k); });
    var convKeys = Object.keys(convert);
    if (!keys.length && !convKeys.length) return;

    // 점수 · 목표
    var mult = combo;
    var add = 0;
    var items = [];
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i], tt = tileAtKey(k), r = rcR(k), c = rcC(k);
      items.push({ tile: tt, r: r, c: c });
      add += 40 * mult;
      if (tt.color >= 0) countGoalColor(tt.color, 1);
      board[r][c] = null;
    }
    for (var j = 0; j < convKeys.length; j++) {
      var sp = convert[convKeys[j]];
      add += 40 * mult;
      if (sp.kind !== 'rainbow' && sp.color >= 0) countGoalColor(sp.color, 1);
    }
    add += fxList.length * 140 * mult;
    if (opts.bonus) add += opts.bonus;
    if (flower > 0) addGoalFlower(flower);
    add = Math.round(add / 10) * 10;
    game.score += add;
    if (combo > game.bestCombo) game.bestCombo = combo;

    // v3.1 타격 등급: 1(일반 3매치) · 2(COMBO 2 / 4매치) · 3(COMBO 3+ / 특수 폭탄 / 레인보우 / 5매치)
    var maxRun = opts.maxRun || 0;
    var hitLvl = (combo >= 3 || fxList.length > 0 || maxRun >= 5) ? 3
               : (combo === 2 || maxRun >= 4 || items.length >= 4) ? 2 : 1;
    haptic(opts.haptic || (hitLvl === 3 ? HAPTIC_HEAVY : hitLvl === 2 ? HAPTIC_MED : HAPTIC_LIGHT));

    // v5: 히트스톱(28~46ms 멈춤) 완전 제거 — 0ms. 즉각 팝 + 유리 파편·플래시·스케일 펀치로만 타격감
    var hitMs = 0;
    lastHitMs = 0;
    for (var p = 0; p < items.length; p++) { items[p].tile.el.classList.remove('born'); items[p].tile.el.classList.add('pop'); }
    // v3 유리 금(crack) 플래시 — 깨지는 순간 타일 위로 흰 금이 번쩍 갈라진다 (hold 0 = 즉시 번쩍 후 190ms 페이드)
    for (var pc = 0; pc < items.length; pc++) {
      var cc0 = cellCenter(items[pc].r, items[pc].c);
      addCrack(cc0.x, cc0.y, metrics.size * 0.96, 0);
    }
    if (fxList.length) Sound.special();
    if (!fxList.length || combo >= 2) Sound.match(combo);

    // 특수 타일 승격
    for (var q = 0; q < convKeys.length; q++) {
      var sp2 = convert[convKeys[q]];
      var ct = tileAtKey(+convKeys[q]);
      if (ct) upgradeTile(ct, sp2.kind, sp2.color);
    }
    if (convKeys.length) Sound.born();

    // 파편 · 파티클 · 빔 · 크리스탈 플래시 (v5: 동시에 깨지는 타일이 많을수록 플래시 세기를 자동 감쇠 — 눈뽕 방지)
    var flashShade = Math.min(1, Math.pow(3.6 / Math.max(3.6, items.length), 0.30));
    for (var m = 0; m < items.length; m++) {
      var it = items[m];
      var ctr = cellCenter(it.r, it.c);
      var pal = it.tile.color >= 0 ? PAL_RGB[it.tile.color] : GOLD_RGB;
      spawnTileShards(ctr.x, ctr.y, pal, combo);
      // 어두운 옻칠 위에서 번쩍 터지도록 (150ms) — 단, 큰 연쇄에서는 자동으로 부드럽게
      addFlash(ctr.x, ctr.y, metrics.size * (hitLvl >= 3 ? 1.5 : 1.26), (hitLvl >= 3 ? 1.34 : 1.12) * flashShade);
    }
    for (var f = 0; f < fxList.length; f++) {
      var fxi = fxList[f];
      var fc = cellCenter(fxi.r, fxi.c);
      addBeam(fxi, fc);
      if (fxi.kind === 'lineH' || fxi.kind === 'lineV' || fxi.kind === 'bomb3' || fxi.kind === 'rainbow') {
        spawnBurst(fc.x, fc.y, GOLD_RGB.concat(PAL_RGB[(fxi.r + fxi.c) % 6]), 12, combo);
        addFlash(fc.x, fc.y, metrics.size * 1.95, 1.55);
      }
    }
    // v3 매치 중심 유리 충격파 링 + 보드 외곽 광채 에스컬레이션
    var sx = 0, sy = 0;
    for (var n = 0; n < items.length; n++) { var wcc = cellCenter(items[n].r, items[n].c); sx += wcc.x; sy += wcc.y; }
    if (items.length) addWave(sx / items.length, sy / items.length, combo);
    glowBoard(combo);

    if (combo >= 2) showCombo(combo);
    if (items.length) {
      if (combo >= 2 || items.length >= 4 || fxList.length) showFloat('+' + fmt(add), sx / items.length, sy / items.length);
    }
    shakeBoard(hitLvl);

    updateHUD();
    await sleep(POP_MS);
    for (var d = 0; d < items.length; d++) {
      var el = items[d].tile.el;
      recycleTileEl(el);   // v10: DOM 에서 떼어내 풀에 보관 → 다음 리파일에서 새 <img> 생성·디코드 없이 재사용
    }
  }

  // v10: 낙하·리파일 — WAAPI 로 기존 타일 + 새 타일을 같은 프레임에 동시 출발(2중 rAF 빈 틈·시차 제거),
  //      animation.finished 로 정확히 끝난 시점에 다음 연쇄로 넘어간다(setTimeout 드리프트·전환 꼬리 잘림 0).
  function dropAndRefill() {
    return new Promise(function (resolve) {
      var m = metrics, step = m.size + m.gap;
      var list = [];
      for (var c = 0; c < COLS; c++) {
        var write = ROWS - 1;
        for (var r = ROWS - 1; r >= 0; r--) {
          var tt = board[r][c];
          if (tt) {
            if (write !== r) {
              board[write][c] = tt; board[r][c] = null;
              tt.r = write; tt.c = c;
              list.push({ el: tt.el, fx: m.pad + c * step, fy: m.pad + r * step, tx: m.pad + c * step, ty: m.pad + write * step });
            }
            write--;
          }
        }
        var newCount = write + 1;
        for (var r2 = write; r2 >= 0; r2--) {
          var nt = makeTile(randColor(), null);
          board[r2][c] = nt; nt.r = r2; nt.c = c;
          nt.el.style.width = nt.el.style.height = m.size + 'px';
          nt.el.classList.add('nt');
          nt.el.style.transform = 'translate3d(' + (m.pad + c * step) + 'px,' + (m.pad + (r2 - newCount) * step) + 'px,0)';
          tilesEl.appendChild(nt.el);
          list.push({ el: nt.el, fx: m.pad + c * step, fy: m.pad + (r2 - newCount) * step, tx: m.pad + c * step, ty: m.pad + r2 * step });
        }
      }
      var anims = [];
      for (var i = 0; i < list.length; i++) {
        var it = list[i];
        var fromT = 'translate3d(' + it.fx + 'px,' + it.fy + 'px,0)';
        var toT = 'translate3d(' + it.tx + 'px,' + it.ty + 'px,0)';
        it.el.classList.remove('nt');
        if (CAN_WAAPI) {
          it.el.classList.add('anim');   // transition: none — CSS transition 과 이중 애니메이션 방지
          it.el.style.transform = toT;
          try {
            anims.push(it.el.animate([{ transform: fromT }, { transform: toT }], { duration: DROP_MS, easing: DROP_EASE }));
          } catch (e0) { it.el.classList.remove('anim'); it.el.classList.add('drop'); it.el.style.transform = toT; }
        } else {
          it.el.style.transform = toT;
          it.el.classList.add('drop');
        }
      }
      var finished = false;
      function done() {
        if (finished) return;
        finished = true;
        for (var k = 0; k < list.length; k++) list[k].el.classList.remove('anim', 'drop', 'nt');
        resolve();
      }
      if (CAN_WAAPI && anims.length) {
        var left = anims.length;
        var one = function () { if (--left <= 0) done(); };
        for (var a = 0; a < anims.length; a++) {
          if (anims[a].finished && anims[a].finished.then) anims[a].finished.then(one, one); else one();
        }
        setTimeout(done, DROP_MS + 140);   // 안전장치 (탭 비활성·백그라운드에서 finished 지연 시)
      } else {
        setTimeout(done, DROP_MS + (prefersReduced ? 1 : 28));
      }
    });
  }

  async function resolveCascades(preferKeys) {
    var combo = 0;
    var prefer = preferKeys || [];
    while (true) {
      var runs = findRuns();
      if (!runs.h.length && !runs.v.length) break;
      combo++;
      var plan = planMatches(runs, prefer);
      prefer = [];
      var exp = expandSpecials(plan.clear, plan.specials);
      var maxRun = 0, ri, rj;
      for (ri = 0; ri < runs.h.length; ri++) if (runs.h[ri].len > maxRun) maxRun = runs.h[ri].len;
      for (rj = 0; rj < runs.v.length; rj++) if (runs.v[rj].len > maxRun) maxRun = runs.v[rj].len;
      await executeClear(plan.clear, { combo: combo, convertMap: plan.specials, fxList: exp.fx, flower: exp.flower, maxRun: maxRun });
      await dropAndRefill();
    }
    return combo;
  }

  function comboInfo(tA, tB) {
    var sa = tA.special, sb = tB.special;
    if (!sa && !sb) return null;
    function isLine(s) { return s === 'lineH' || s === 'lineV'; }
    if (sa === 'rainbow' && sb === 'rainbow') return { kind: 'rr' };
    if (sa === 'rainbow') return { kind: sb ? 'rs' : 'rc', color: tB.color };
    if (sb === 'rainbow') return { kind: sa ? 'rs' : 'rc', color: tA.color };
    if (sa && sb) {
      if (isLine(sa) && isLine(sb)) return { kind: 'll' };
      if ((isLine(sa) && sb === 'bomb3') || (sa === 'bomb3' && isLine(sb))) return { kind: 'lb' };
      if (sa === 'bomb3' && sb === 'bomb3') return { kind: 'bb' };
    }
    return null;
  }

  async function executeCombo(info, tA, tB) {
    var clearSet = {};
    var fxList = [];
    var flower = 0;
    var rsCombo = 1;   // v9 rs 전용 콤보 연출 등급 (2+)
    function add(r, c) { if (r >= 0 && r < ROWS && c >= 0 && c < COLS) clearSet[r * COLS + c] = true; }
    function addAllOfColor(col) {
      if (col < 0) return;
      for (var r = 0; r < ROWS; r++) for (var c = 0; c < COLS; c++) { var tt = board[r][c]; if (tt && tt.color === col) add(r, c); }
    }
    function addRow(r) { for (var c = 0; c < COLS; c++) add(r, c); }
    function addCol(c) { for (var r = 0; r < ROWS; r++) add(r, c); }
    function addBox(r0, c0, r1, c1) { for (var r = Math.max(0, r0); r <= Math.min(ROWS - 1, r1); r++) for (var c = Math.max(0, c0); c <= Math.min(COLS - 1, c1); c++) add(r, c); }
    function areaOf(tile) {
      if (tile.special === 'lineH') { addRow(tile.r); fxList.push({ kind: 'lineH', r: tile.r, c: tile.c }); flower++; }
      else if (tile.special === 'lineV') { addCol(tile.c); fxList.push({ kind: 'lineV', r: tile.r, c: tile.c }); flower++; }
      else if (tile.special === 'bomb3') { addBox(tile.r - 1, tile.c - 1, tile.r + 1, tile.c + 1); fxList.push({ kind: 'bomb3', r: tile.r, c: tile.c }); }
    }
    var exclude = {};
    exclude[keyOf(tA.r, tA.c)] = true; exclude[keyOf(tB.r, tB.c)] = true;
    add(tA.r, tA.c); add(tB.r, tB.c);

    if (info.kind === 'rc') {
      var rt = tA.special === 'rainbow' ? tA : tB;
      addAllOfColor(info.color);
      fxList.push({ kind: 'rainbow', r: rt.r, c: rt.c });
    } else if (info.kind === 'rr') {
      for (var r = 0; r < ROWS; r++) for (var c = 0; c < COLS; c++) add(r, c);
      fxList.push({ kind: 'rainbow', r: tA.r, c: tA.c }, { kind: 'rainbow', r: tB.r, c: tB.c });
    } else if (info.kind === 'rs') {
      // v9: 왕관 코미 + 특수 타일 → 같은 색 타일 전부를 그 특수 타일로 변신시킨 뒤 한꺼번에 연쇄 폭발 (Royal Match 스타일)
      var rt2 = tA.special === 'rainbow' ? tA : tB;
      var other = tA.special === 'rainbow' ? tB : tA;
      var targetColor = info.color;
      if (targetColor < 0 || ACTIVE_COLORS.indexOf(targetColor) < 0) targetColor = mostFrequentColor();
      var kR = keyOf(rt2.r, rt2.c), kO = keyOf(other.r, other.c);
      var convList = [];
      for (var rr0 = 0; rr0 < ROWS; rr0++) {
        for (var cc0 = 0; cc0 < COLS; cc0++) {
          var kk0 = keyOf(rr0, cc0);
          if (kk0 === kR || kk0 === kO) continue;
          var qt = board[rr0][cc0];
          if (!qt || qt.color !== targetColor) continue;
          add(rr0, cc0);
          if (!qt.special) convList.push(qt);   // 기존 특수 타일은 그대로 두고 연쇄로 태운다
        }
      }
      // 템플릿: bomb3 → 전부 bomb3 · 줄폭탄 → 가로·세로 번갈아 (십자 연쇄 폭발)
      var otherKind = other.special;
      for (var ci = 0; ci < convList.length; ci++) {
        var kindI = otherKind === 'bomb3' ? 'bomb3' : ((ci % 2 === 0) ? 'lineH' : 'lineV');
        upgradeTile(convList[ci], kindI, targetColor);
      }
      fxList.push({ kind: 'rainbow', r: rt2.r, c: rt2.c });
      areaOf(other);
      rsLog.push({ color: targetColor, other: otherKind, converted: convList.length });
      if (convList.length) {
        // 240ms 텔레그래프: 판 전체가 특수 타일로 물드는 걸 먼저 보여준다
        Sound.born();
        haptic(HAPTIC_MED);
        for (var ti = 0; ti < convList.length; ti++) {
          var tc = cellCenter(convList[ti].r, convList[ti].c);
          addFlash(tc.x, tc.y, metrics.size * 0.9, 0.8);
        }
        await sleep(prefersReduced ? 70 : 240);
      }
      rsCombo = 2 + (convList.length >= 12 ? 2 : convList.length >= 6 ? 1 : 0);
    } else if (info.kind === 'll') {
      areaOf(tA); areaOf(tB);
    } else if (info.kind === 'lb') {
      var bomb = tA.special === 'bomb3' ? tA : tB;
      var line = tA.special === 'bomb3' ? tB : tA;
      addRow(bomb.r - 1); addRow(bomb.r); addRow(bomb.r + 1);
      addCol(bomb.c - 1); addCol(bomb.c); addCol(bomb.c + 1);
      fxList.push({ kind: 'bomb3', r: bomb.r, c: bomb.c }, { kind: line.special, r: line.r, c: line.c });
      flower += 1;
    } else if (info.kind === 'bb') {
      addBox(tA.r - 2, tA.c - 2, tA.r + 2, tA.c + 2);
      fxList.push({ kind: 'bomb3', r: tA.r, c: tA.c });
    }
    var exp = expandSpecials(clearSet, exclude);
    for (var i = 0; i < exp.fx.length; i++) fxList.push(exp.fx[i]);
    flower += exp.flower;
    await executeClear(clearSet, { combo: rsCombo, fxList: fxList, flower: flower, bonus: 300, haptic: HAPTIC_HEAVY });
    await dropAndRefill();
  }

  // ─────────────────────────────────────────── hint
  function findHint() {
    if (!board || !board.length) return null;
    var m = board.map(function (row) { return row.map(function (t) { return t ? { color: t.color } : null; }); });
    function hasRunAt(r, c) {
      var cell = m[r][c]; if (!cell || cell.color < 0) return false;
      var col = cell.color, n = 1, cc, rr;
      for (cc = c - 1; cc >= 0 && m[r][cc] && m[r][cc].color === col; cc--) n++;
      for (cc = c + 1; cc < COLS && m[r][cc] && m[r][cc].color === col; cc++) n++;
      if (n >= 3) return true;
      n = 1;
      for (rr = r - 1; rr >= 0 && m[rr][c] && m[rr][c].color === col; rr--) n++;
      for (rr = r + 1; rr < ROWS && m[rr][c] && m[rr][c].color === col; rr++) n++;
      return n >= 3;
    }
    var dirs = [[0, 1], [1, 0]];
    for (var r = 0; r < ROWS; r++) {
      for (var c = 0; c < COLS; c++) {
        var a = board[r][c];
        if (!a) continue;
        for (var d = 0; d < 2; d++) {
          var r2 = r + dirs[d][0], c2 = c + dirs[d][1];
          if (r2 >= ROWS || c2 >= COLS) continue;
          var b = board[r2][c2];
          if (!b) continue;
          // 특수 타일 교환 (왕관 포함) 은 항상 유효한 수
          if (a.special === 'rainbow' || b.special === 'rainbow') return { a: { r: r, c: c }, b: { r: r2, c: c2 } };
          if (a.special && b.special) return { a: { r: r, c: c }, b: { r: r2, c: c2 } };
          var ca = m[r][c], cb = m[r2][c2];
          m[r][c] = cb; m[r2][c2] = ca;
          var ok = hasRunAt(r, c) || hasRunAt(r2, c2);
          m[r][c] = ca; m[r2][c2] = cb;
          if (ok) return { a: { r: r, c: c }, b: { r: r2, c: c2 } };
        }
      }
    }
    return null;
  }

  function clearHint() {
    var hs = tilesEl.querySelectorAll('.tile.is-hint');
    for (var i = 0; i < hs.length; i++) hs[i].classList.remove('is-hint');
    game.hintPair = null;
  }
  function showHint() {
    var pair = findHint();
    if (!pair) return;
    clearHint();
    game.hintPair = pair;
    var ta = board[pair.a.r] && board[pair.a.r][pair.a.c];
    var tb = board[pair.b.r] && board[pair.b.r][pair.b.c];
    if (ta) ta.el.classList.add('is-hint');
    if (tb) tb.el.classList.add('is-hint');
  }
  function scheduleHint() {
    clearTimeout(game.hintTimer);
    game.hintTimer = setTimeout(function () {
      if (!game.running || game.busy || game.paused || modalOpen || game.selection) return;
      showHint();
    }, 5000);
  }
  function clearSelection() {
    if (game.selection) {
      var t0 = board[game.selection.r] && board[game.selection.r][game.selection.c];
      if (t0) t0.el.classList.remove('is-sel');
    }
    game.selection = null;
  }
  function selectCell(cell) {
    clearSelection();
    var tt = board[cell.r] && board[cell.r][cell.c];
    if (!tt) return;
    game.selection = { r: cell.r, c: cell.c };
    tt.el.classList.add('is-sel');
    Sound.select();
    scheduleHint();
  }

  // ─────────────────────────────────────────── swapping
  function swapTilesData(a, b) {
    var tA = board[a.r][a.c], tB = board[b.r][b.c];
    board[a.r][a.c] = tB; board[b.r][b.c] = tA;
    var m = metrics, step = m.size + m.gap;
    if (tA) { tA.r = b.r; tA.c = b.c; tA.el.style.transform = 'translate3d(' + (m.pad + b.c * step) + 'px,' + (m.pad + b.r * step) + 'px,0)'; }
    if (tB) { tB.r = a.r; tB.c = a.c; tB.el.style.transform = 'translate3d(' + (m.pad + a.c * step) + 'px,' + (m.pad + a.r * step) + 'px,0)'; }
    return { tA: tA, tB: tB };
  }

  async function trySwap(a, b) {
    if (game.busy || !game.running || modalOpen || game.paused) return;
    var tA0 = board[a.r][a.c], tB0 = board[b.r][b.c];
    if (!tA0 || !tB0) return;
    clearSelection();
    clearTimeout(game.hintTimer);
    clearHint();
    game.busy = true;
    try {
      var swapped = swapTilesData(a, b);
      var tA = swapped.tA, tB = swapped.tB;
      Sound.swap();
      await sleep(SWAP_MS);

      var info = comboInfo(tA, tB);
      var runs = findRuns();
      if (!info && runs.h.length === 0 && runs.v.length === 0) {
        // 불가능한 교환 → 튕겨 돌아오기
        Sound.invalid();
        haptic(HAPTIC_INVALID);
        swapTilesData(b, a); // 원래 자리로
        await sleep(SWAP_MS);
        game.busy = false;
        scheduleHint();
        return;
      }

      if (game.mode === 'stage' && game.moves > 0) { game.moves = Math.max(0, game.moves - 1); }
      updateHUD();

      if (info) {
        await executeCombo(info, tA, tB);
        await resolveCascades(null);
      } else {
        await resolveCascades([keyOf(a.r, a.c), keyOf(b.r, b.c)]);
      }
      game.busy = false;
      afterMove();
    } catch (err) {
      console.error('trySwap failed:', (err && err.stack) || err);
      game.busy = false;
    }
  }

  // ─────────────────────────────────────────── shuffle
  function doShuffle() {
    var tiles = [];
    for (var r = 0; r < ROWS; r++) for (var c = 0; c < COLS; c++) { var tt = board[r][c]; if (tt && !tt.special) tiles.push(tt); }
    if (!tiles.length) return;
    function ok() {
      var runs = findRuns();
      return runs.h.length === 0 && runs.v.length === 0 && !!findHint();
    }
    var success = false, attempt, cols, i, j, tmp;
    for (attempt = 0; attempt < 60 && !success; attempt++) {
      cols = tiles.map(function (x) { return x.color; });
      for (i = cols.length - 1; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); tmp = cols[i]; cols[i] = cols[j]; cols[j] = tmp; }
      for (i = 0; i < tiles.length; i++) tiles[i].color = cols[i];
      if (ok()) success = true;
    }
    if (!success) {
      for (attempt = 0; attempt < 400; attempt++) {
        for (i = 0; i < tiles.length; i++) tiles[i].color = randColor();
        if (ok()) break;
      }
    }
    clearHint();
    for (i = 0; i < tiles.length; i++) {
      var x = tiles[i];
      var img = x.el.firstChild;
      var src = IMG[x.color];
      if (img.getAttribute('src') !== src) img.src = src;
      x.el.classList.remove('is-hint');
      x.el.classList.remove('shuffle');
      x.el.classList.add('shuffle');   // v10: void offsetWidth 강제 리플로우 제거 (노드당 1회씩 49회 레이아웃 방지)
      clearTimeout(x._shufT);
      x._shufT = setTimeout(function () { x.el.classList.remove('shuffle'); }, 540);
    }
  }

  // ─────────────────────────────────────────── after move / end states
  function afterMove() {
    if (game.mode === 'stage') {
      if (goalsSatisfied()) { endStage(true); return; }
      if (game.moves <= 0) { endStage(false); return; }
    } else if (game.mode === 'time') {
      if (game.timeLeft <= 0) { endTimeAttack(); return; }
    }
    if (!findHint()) { doShuffle(); toast(t('toastNoMoves')); }
    updateHUD();
    scheduleHint();
  }

  function stopTimers() {
    clearTimeout(game.hintTimer);
    if (game.timerId) { clearInterval(game.timerId); game.timerId = 0; }
  }

  function endStage(win) {
    if (finaleActive) return;   // v9: 피날레 중복 진입 금지
    game.running = false;
    game.busy = false;
    stopTimers(); clearHint(); clearSelection();
    if (!win) {
      Sound.fail();
      showFailModal();
      return;
    }
    var cleared = game.stage;
    var newRec = false;
    if (cleared > bestStage) { bestStage = Math.min(10, cleared); store.set('bestStage', bestStage); newRec = true; }
    // v9: 남은 이동이 있으면 보너스 불꽃 피날레 → 클리어 모달
    if (game.mode === 'stage' && game.moves > 0) { runBonusFinale(cleared, newRec); return; }
    Sound.clear();
    showClearModal(cleared, newRec, game.moves);
  }

  // v9: 스테이지 클리어 후 남은 이동 → 보너스 특수 타일 피날레 → 클리어 모달
  // runId 토큰: 피날레 중 Back(타이틀)으로 나가면 다음 sleep 후 바로 중단 — 오류·유령 모달 없음
  async function runBonusFinale(cleared, newRec) {
    var myRunId = runId;
    finaleActive = true;
    game.busy = true;
    game.running = false;
    var savedMoves = game.moves;                // 피날레 전 남은 이동 수 (모달 표시용)
    var toPlace = Math.min(savedMoves, 10);      // 최대 10개만 실제 특수 타일로 변환
    var overflow = savedMoves - toPlace;         // 10개 초과분은 즉시 +250점
    var kinds = ['lineH', 'lineV', 'bomb3'];
    var placed = [];
    var pulse = prefersReduced ? 40 : 125;
    toast(t('bonusFinale'), 1400);
    if (overflow > 0) { game.score += overflow * 250; updateHUD(); }
    for (var m = 0; m < toPlace; m++) {
      if (myRunId !== runId) { finaleActive = false; return; }
      var cand = [];
      for (var r = 0; r < ROWS; r++) for (var c = 0; c < COLS; c++) {
        var tt = board[r][c];
        if (tt && !tt.special && tt.color >= 0) cand.push(tt);
      }
      if (cand.length) {
        var pick = cand[randInt(cand.length)];
        upgradeTile(pick, kinds[(m + randInt(3)) % 3], pick.color);
        placed.push(pick);
        var ctr = cellCenter(pick.r, pick.c);
        addFlash(ctr.x, ctr.y, metrics.size * 0.95, 0.85);
        addWave(ctr.x, ctr.y, 1);
        showFloat('+250', ctr.x, ctr.y);
      }
      game.moves = Math.max(0, game.moves - 1);
      game.score += 250;
      updateHUD();
      Sound.bonus(m);
      await sleep(pulse);
    }
    if (myRunId !== runId) { finaleActive = false; return; }
    game.moves = 0; updateHUD();
    finaleLog.push({ stage: cleared, savedMoves: savedMoves, placed: placed.length, overflow: overflow });
    if (placed.length) {
      // 한꺼번에 피어오르는 연쇄 폭발 — expandSpecials 로 모든 줄폭탄·3×3 이 연달아 터진다
      var clearSet = {};
      for (var i = 0; i < placed.length; i++) clearSet[keyOf(placed[i].r, placed[i].c)] = true;
      var exp = expandSpecials(clearSet, {});
      await executeClear(clearSet, { combo: Math.min(5, 2 + Math.floor(placed.length / 3)), fxList: exp.fx, flower: exp.flower, haptic: HAPTIC_HEAVY });
      if (myRunId !== runId) { finaleActive = false; return; }
      await dropAndRefill();
      if (myRunId !== runId) { finaleActive = false; return; }
    }
    Sound.clear();
    await sleep(prefersReduced ? 80 : 280);
    if (myRunId !== runId) { finaleActive = false; return; }
    finaleActive = false;
    game.busy = false;
    updateHUD();
    showClearModal(cleared, newRec, savedMoves);
  }

  function tickTime() {
    if (game.mode !== 'time' || !game.running || game.paused || modalOpen) return;
    var now = performance.now();
    var dt = Math.min(0.3, (now - game.timerLast) / 1000);
    game.timerLast = now;
    game.timeLeft = Math.max(0, game.timeLeft - dt);
    updateHUDTime();
    if (game.timeLeft <= 0) {
      if (game.busy) { game._timeUpPending = true; }
      else endTimeAttack();
    }
  }

  function endTimeAttack() {
    game.running = false;
    game.busy = false;
    stopTimers(); clearHint(); clearSelection();
    var sc = game.score;
    var newRec = false;
    if (sc > bestTime) { bestTime = sc; store.set('bestTime', bestTime); newRec = true; }
    Sound.timeUp();
    showTimeUpModal(sc, newRec);
  }

  // ─────────────────────────────────────────── screens & modals
  function showScreen(name) {
    screenName = name;
    titleScreen.classList.toggle('hidden', name !== 'title');
    playScreen.classList.toggle('hidden', name !== 'play');
    if (name === 'title') updateTitle();
  }

  function updateTitle() {
    // v17: 첫 화면은 한 줄 행동 + ▶ 플레이 버튼 하나 — 기록·진행 문구는 타이틀에 적지 않는다.
    if (titleRecordEl) titleRecordEl.textContent = '';
    if (btnPlayLabel) btnPlayLabel.textContent = t('play');
    if (btnLangCode) btnLangCode.textContent = I18N.shortCode[LANG] || 'KO';
    if (btnLang) btnLang.setAttribute('aria-label', t('lang'));
  }

  function openModal(html) {
    modalCard.innerHTML = html;
    modalEl.classList.remove('hidden');
    modalOpen = true;
    if (game && game.running) { game.paused = true; }
    if (game) { clearTimeout(game.hintTimer); }
    clearHint();
    requestAnimationFrame(function () {
      var fb = modalCard.querySelector('button:not([disabled])');
      if (fb) { try { fb.focus({ preventScroll: true }); } catch (e0) { } }
    });
  }
  function closeModal() {
    modalEl.classList.add('hidden');
    modalCard.innerHTML = '';
    modalOpen = false;
    if (game) { game.paused = false; game.timerLast = performance.now(); if (game.running) scheduleHint(); }
  }

  function statBlock(num, label) {
    return '<div class="m-stat"><b>' + esc(num) + '</b><span>' + esc(label) + '</span></div>';
  }

  // v15: 결과 모달용 홍보 링크 한 줄 — 평문 <a href> 만 사용 (마이니앱 외부 링크 규칙), 게임 화면은 건드리지 않는다
  // v16: 홍보 링크 라벨을 Ajak 리브랜딩에 맞춰 통일 (URL은 komi.ajakstudio.com 그대로)
  var PROMO_HTML = '<div class="m-promo promo-row">' +
    '<a class="promo-link" href="https://ajakstudio.com/" target="_blank" rel="noopener noreferrer">Ajak Studio <span class="promo-arrow" aria-hidden="true">↗</span></a>' +
    '<a class="promo-link" href="https://komi.ajakstudio.com/" target="_blank" rel="noopener noreferrer">Ajak <span class="promo-arrow" aria-hidden="true">↗</span></a>' +
    '</div>';

  function showClearModal(n, newRec, movesLeft) {
    if (movesLeft === undefined || movesLeft === null) movesLeft = game.moves;
    var last = n >= 10;
    var html = '<div class="m-icon">' + ICONS.crown + '</div>';
    if (last) {
      html += '<div class="m-title" id="modal-title">' + esc(t('allClearTitle')) + '</div>';
      html += '<p class="m-sub">' + esc(t('allClearSub')) + '</p>';
      html += '<div class="m-stats">' + statBlock(fmt(game.score), t('statScore')) + statBlock('×' + Math.max(1, game.bestCombo), t('statCombo')) + '</div>';
      html += '<div class="m-actions">' +
        '<button class="btn btn--primary" type="button" data-action="restartAll">' + esc(t('restartAll')) + '</button>' +
        '<button class="btn btn--text" type="button" data-action="title">' + esc(t('toTitle')) + '</button>' +
        '</div>';
    } else {
      html += '<div class="m-title" id="modal-title">' + esc(t('clearTitle', { n: n })) + '</div>';
      html += '<p class="m-sub">' + esc(t('clearSub')) + '</p>';
      html += '<div class="m-stats">' + statBlock(String(movesLeft), t('statMoves')) + statBlock(fmt(game.score), t('statScore')) + statBlock('×' + Math.max(1, game.bestCombo), t('statCombo')) + '</div>';
      html += '<div class="m-actions">' +
        '<button class="btn btn--primary" type="button" data-action="next">' + esc(t('nextStage')) + '</button>' +
        '<button class="btn btn--secondary" type="button" data-action="retry">' + esc(t('retryStage')) + '</button>' +
        '<button class="btn btn--text" type="button" data-action="title">' + esc(t('toTitle')) + '</button>' +
        '</div>';
    }
    html += PROMO_HTML;
    openModal(html);
  }

  function showFailModal() {
    var html = '<div class="m-icon">' + ICONS.hourglass + '</div>' +
      '<div class="m-title" id="modal-title">' + esc(t('failTitle')) + '</div>' +
      '<p class="m-sub">' + esc(t('failSub')) + '</p>' +
      '<div class="m-stats">' + statBlock(fmt(game.score), t('statScore')) + statBlock('×' + Math.max(1, game.bestCombo), t('statCombo')) + '</div>' +
      '<div class="m-actions">' +
      '<button class="btn btn--primary" type="button" data-action="retry">' + esc(t('retry')) + '</button>' +
      '<button class="btn btn--text" type="button" data-action="title">' + esc(t('toTitle')) + '</button>' +
      '</div>';
    openModal(html);
  }

  function showTimeUpModal(score, newRec) {
    var html = '<div class="m-icon">' + ICONS.clock + '</div>' +
      '<div class="m-title" id="modal-title">' + esc(t('timeUpTitle')) + '</div>' +
      '<p class="m-sub">' + esc(t('timeUpSub')) + '</p>' +
      '<div class="m-stats">' + statBlock(fmt(score), t('statScore')) + statBlock(fmt(bestTime), t('best')) + '</div>' +
      (newRec ? '<p class="m-note">' + esc(t('newBest')) + '</p>' : '') +
      '<div class="m-actions">' +
      '<button class="btn btn--primary" type="button" data-action="retry">' + esc(t('retry')) + '</button>' +
      '<button class="btn btn--text" type="button" data-action="title">' + esc(t('toTitle')) + '</button>' +
      '</div>' + PROMO_HTML;
    openModal(html);
  }

  function showPauseModal() {
    Sound.click();
    openModal('<div class="m-icon">' + ICONS.pause + '</div>' +
      '<div class="m-title" id="modal-title">' + esc(t('pauseTitle')) + '</div>' +
      '<p class="m-sub">' + esc(t('pauseSub')) + '</p>' +
      '<div class="m-actions">' +
      '<button class="btn btn--primary" type="button" data-action="resume">' + esc(t('resume')) + '</button>' +
      '<button class="btn btn--text" type="button" data-action="title">' + esc(t('toTitle')) + '</button>' +
      '</div>');
  }

  function showStageSelect() {
    Sound.click();
    var unlocked = Math.min(10, bestStage + 1);
    var html = '<div class="m-title" id="modal-title">' + esc(t('stageSelect')) + '</div><div class="m-list">';
    for (var i = 1; i <= 10; i++) {
      var def = STAGES[i - 1];
      var locked = i > unlocked;
      var done = i <= bestStage;
      var isNext = (i === unlocked) && !done;
      var iconsHtml = '';
      for (var g = 0; g < Math.min(def.goals.length, 3); g++) {
        var c = def.goals[g].color;
        iconsHtml += '<img src="' + (c === 'flower' ? IMG_LINE_H : IMG[c]) + '" alt="">';
      }
      html += '<button type="button" class="stage-btn' + (locked ? ' is-locked' : '') + (done ? ' is-done' : '') + (isNext ? ' is-next' : '') + '" data-action="stage" data-stage="' + i + '"' + (locked ? ' disabled' : '') + '>' +
        '<span class="s-top"><span class="s-num">' + esc(t('stage')) + ' ' + i + '</span><span class="s-state">' + (locked ? ICONS.lock : done ? ICONS.check : ICONS.play) + '</span></span>' +
        '<span class="s-goals">' + iconsHtml + '</span>' +
        '</button>';
    }
    html += '</div><div class="m-actions"><button class="btn btn--text" type="button" data-action="close">' + esc(t('close')) + '</button></div>';
    openModal(html);
  }

  function showLangModal() {
    Sound.click();
    var html = '<div class="m-title" id="modal-title">' + esc(t('lang')) + '</div><div class="m-list lang-list">';
    for (var i = 0; i < I18N.langs.length; i++) {
      var code = I18N.langs[i];
      html += '<button type="button" class="lang-btn' + (code === LANG ? ' is-on' : '') + '" data-action="lang" data-lang="' + code + '">' +
        esc(I18N.native[code] || code) + ' <small>' + esc(I18N.shortCode[code] || code) + '</small></button>';
    }
    html += '</div><div class="m-actions"><button class="btn btn--text" type="button" data-action="close">' + esc(t('close')) + '</button></div>';
    openModal(html);
  }

  function setLang(code) {
    if (!I18N.dict[code]) return;
    LANG = code;
    T_ = I18N.get(LANG);
    LOCALE = { ko: 'ko-KR', en: 'en-US', ja: 'ja-JP', zh: 'zh-CN', es: 'es-ES' }[LANG] || 'ko-KR';
    try { nf = new Intl.NumberFormat(LOCALE); } catch (e0) { nf = null; }
    try { localStorage.setItem(I18N.langKey || 'komiMatch.lang', LANG); } catch (e1) { /* storage unavailable */ }
    if (T_.metaTitle) document.title = T_.metaTitle;
    applyStaticI18n();
    updateTitle();
    updateSoundUI();
    updateHUD();
  }

  function modalAction(act, btn) {
    Sound.click();
    if (act === 'lang') {
      setLang(btn.getAttribute('data-lang'));
      closeModal();
      return;
    }
    if (act === 'next') {
      var n = Math.min(10, game.stage + 1);
      startStage(n);
    } else if (act === 'retry') {
      if (game.mode === 'time') startTimeAttack(); else startStage(game.stage);
    } else if (act === 'restartAll') {
      startStage(1);
    } else if (act === 'title') {
      goTitle();
    } else if (act === 'resume') {
      closeModal();
    } else if (act === 'close') {
      closeModal();
    } else if (act === 'stage') {
      var sn = Number(btn.getAttribute('data-stage')) || 1;
      startStage(sn);
    }
  }

  // ─────────────────────────────────────────── start / stop
  function resetGameObject(mode, stage, def) {
    game = {
      mode: mode, stage: stage, moves: def ? def.moves : 0, score: 0,
      colors: def ? def.colors : TA_COLORS,
      goals: def ? def.goals.map(function (g) { return { color: g.color, need: g.need, got: 0 }; }) : [],
      timeLeft: mode === 'time' ? TA_SECONDS : 0,
      running: false, busy: false, paused: false, selection: null, hintPair: null,
      hintTimer: 0, timerId: 0, timerLast: 0, bestCombo: 0, _timeUpPending: false
    };
  }

  function startStage(n) {
    n = Math.max(1, Math.min(10, Number(n) || 1));
    runId++; finaleActive = false;
    clearToast();
    if (modalOpen) { modalEl.classList.add('hidden'); modalCard.innerHTML = ''; modalOpen = false; }
    var def = STAGES[n - 1];
    stopTimers();
    boardEl.classList.remove('glow-1', 'glow-2', 'glow-3');
    comboEl.classList.remove('show');
    resetGameObject('stage', n, def);
    lastWarnSec = 99;
    showScreen('play');
    applyMetrics();
    buildBoard();
    warmFxSprites();   // v10: 플래시·유리 금 스프라이트를 스테이지 시작 시 미리 구워둠(첫 매치 프레임 비용 0)
    game.running = true;
    updateHUD();
    scheduleHint();
  }

  function startTimeAttack() {
    runId++; finaleActive = false;
    clearToast();
    if (modalOpen) { modalEl.classList.add('hidden'); modalCard.innerHTML = ''; modalOpen = false; }
    stopTimers();
    boardEl.classList.remove('glow-1', 'glow-2', 'glow-3');
    comboEl.classList.remove('show');
    resetGameObject('time', 0, null);
    lastWarnSec = 99;
    showScreen('play');
    applyMetrics();
    buildBoard();
    warmFxSprites();
    game.running = true;
    game.timerLast = performance.now();
    game.timerId = setInterval(tickTime, 100);
    updateHUD();
    scheduleHint();
  }

  function goTitle() {
    runId++; finaleActive = false;
    stopTimers();
    clearToast();
    game.running = false; game.busy = false; game.paused = false;
    clearHint(); clearSelection();
    boardEl.classList.remove('glow-1', 'glow-2', 'glow-3');
    comboEl.classList.remove('show');
    clearFx();
    if (modalOpen) { modalEl.classList.add('hidden'); modalCard.innerHTML = ''; modalOpen = false; }
    showScreen('title');
  }

  // ─────────────────────────────────────────── input (pointer)
  function cellFromPoint(clientX, clientY) {
    var rect = boardEl.getBoundingClientRect();
    var x = clientX - rect.left, y = clientY - rect.top;
    var m = metrics, step = m.size + m.gap;
    var c = Math.floor((x - m.pad) / step), r = Math.floor((y - m.pad) / step);
    if (r < 0 || r >= ROWS || c < 0 || c >= COLS) return null;
    return { r: r, c: c };
  }
  function resetPointerTile(ps) {
    if (!ps || !ps.tile) return;
    var m = metrics, step = m.size + m.gap;
    ps.tile.el.classList.remove('nt');
    ps.tile.el.style.transform = 'translate3d(' + (m.pad + ps.c * step) + 'px,' + (m.pad + ps.r * step) + 'px,0)';
  }
  function onBoardDown(e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    Sound.unlock();
    clearTimeout(game.hintTimer);
    clearHint();
    if (game.busy || !game.running || modalOpen || game.paused) return;
    var cell = cellFromPoint(e.clientX, e.clientY);
    if (!cell) return;
    var tt = board[cell.r][cell.c];
    if (!tt) return;
    pointerState = { id: e.pointerId, r: cell.r, c: cell.c, x: e.clientX, y: e.clientY, moved: false, tile: tt };
    try { boardEl.setPointerCapture(e.pointerId); } catch (e0) { /* noop */ }
  }
  function onBoardMove(e) {
    var ps = pointerState;
    if (!ps || e.pointerId !== ps.id) return;
    if (game.busy) return;
    var dx = e.clientX - ps.x, dy = e.clientY - ps.y;
    var dist = Math.sqrt(dx * dx + dy * dy);
    var thresh = metrics.size * 0.34;
    if (!ps.moved && dist > thresh) {
      ps.moved = true;
      var dr = 0, dc = 0;
      if (Math.abs(dx) > Math.abs(dy)) dc = dx > 0 ? 1 : -1; else dr = dy > 0 ? 1 : -1;
      var nr = ps.r + dr, nc = ps.c + dc;
      if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS || !board[nr][nc]) { ps.moved = false; return; }
      var from = { r: ps.r, c: ps.c }, to = { r: nr, c: nc };
      ps.tile.el.classList.remove('nt');
      pointerState = null;
      trySwap(from, to);
      return;
    }
    if (!ps.moved) {
      var max = metrics.size * 0.38;
      var fx_ = Math.max(-max, Math.min(max, dx)), fy_ = Math.max(-max, Math.min(max, dy));
      var m = metrics, step = m.size + m.gap;
      ps.tile.el.classList.add('nt');
      ps.tile.el.style.transform = 'translate3d(' + (m.pad + ps.c * step + fx_) + 'px,' + (m.pad + ps.r * step + fy_) + 'px,0)';
    }
  }
  function onBoardUp(e) {
    var ps = pointerState;
    if (!ps || e.pointerId !== ps.id) return;
    pointerState = null;
    resetPointerTile(ps);
    if (ps.moved) return;
    if (game.busy || !game.running || modalOpen || game.paused) return;
    var cell = { r: ps.r, c: ps.c };
    if (game.selection) {
      if (game.selection.r === cell.r && game.selection.c === cell.c) { clearSelection(); scheduleHint(); return; }
      var adj = Math.abs(game.selection.r - cell.r) + Math.abs(game.selection.c - cell.c) === 1;
      if (adj) {
        var from = { r: game.selection.r, c: game.selection.c };
        clearSelection();
        trySwap(from, cell);
        return;
      }
      selectCell(cell);
    } else {
      selectCell(cell);
    }
  }
  function onBoardCancel(e) {
    var ps = pointerState;
    if (!ps || e.pointerId !== ps.id) return;
    pointerState = null;
    resetPointerTile(ps);
  }

  // ─────────────────────────────────────────── UI events
  function toggleSound() {
    var m = Sound.toggle();
    updateSoundUI();
    if (!m) Sound.click();
  }
  function updateSoundUI() {
    var m = Sound.isMuted();
    [btnMuteTitle, btnSound].forEach(function (btn) {
      if (!btn) return;
      var svgEl = btn.querySelector('svg');
      if (svgEl) svgEl.innerHTML = m ? SPEAKER_OFF : SPEAKER_ON;
      btn.setAttribute('aria-pressed', m ? 'true' : 'false');
      btn.setAttribute('aria-label', m ? t('soundOn') : t('soundOff'));
    });
    if (btnSound) btnSound.classList.toggle('is-off', m);
  }

  function onHint() {
    if (!game.running || game.busy || modalOpen || game.paused) return;
    Sound.select();
    showHint();
    scheduleHint();
  }
  function onManualShuffle() {
    if (!game.running || game.busy || modalOpen || game.paused) return;
    if (game.mode === 'stage') {
      if (game.moves <= 0) return;
      game.moves--;
      doShuffle();
      Sound.shuffle();
      toast(t('toastShuffleCost'));
      updateHUD();
      if (goalsSatisfied()) { endStage(true); return; }
      if (game.moves <= 0) { endStage(false); return; }
    } else {
      game.timeLeft = Math.max(0, game.timeLeft - 3);
      doShuffle();
      Sound.shuffle();
      toast(t('toastShuffleTime'));
      updateHUD();
      if (game.timeLeft <= 0) { if (game.busy) game._timeUpPending = true; else endTimeAttack(); return; }
    }
    scheduleHint();
  }

  function debounce(fn, ms) { var id = 0; return function () { clearTimeout(id); id = setTimeout(fn, ms); }; }

  // ─────────────────────────────────────────── i18n static
  function applyStaticI18n() {
    document.documentElement.lang = T_.htmlLang || 'ko';
    var els = document.querySelectorAll('[data-i18n]');
    for (var i = 0; i < els.length; i++) els[i].textContent = t(els[i].getAttribute('data-i18n'));
    var ars = document.querySelectorAll('[data-i18n-aria]');
    for (var j = 0; j < ars.length; j++) ars[j].setAttribute('aria-label', t(ars[j].getAttribute('data-i18n-aria')));
  }

  // ─────────────────────────────────────────── QA hooks
  var QA = {
    info: function () {
      return {
        screen: screenName, lang: LANG, mode: game.mode, stage: game.stage, moves: game.moves,
        score: game.score, timeLeft: game.timeLeft, running: game.running, busy: game.busy,
        goals: (game.goals || []).map(function (g) { return { color: g.color, need: g.need, got: g.got }; }),
        bestCombo: game.bestCombo, modalOpen: modalOpen, muted: Sound.isMuted(),
        bestStage: bestStage, bestTime: bestTime, finale: finaleActive, runId: runId
      };
    },
    rsLog: function () { return rsLog.slice(); },
    finaleLog: function () { return finaleLog.slice(); },
    snapshot: function () {
      return board.map(function (row) { return row.map(function (tt) { return tt ? { color: tt.color, special: tt.special } : null; }); });
    },
    meta: function () {
      return { metrics: metrics, slots: slotEls.length };
    },
    center: function (r, c) {
      var rect = boardEl.getBoundingClientRect();
      var p = cellCenter(r, c);
      return { x: rect.left + p.x, y: rect.top + p.y };
    },
    setBoard: function (spec) {
      tilesEl.innerHTML = '';
      clearFx();
      board = [];
      for (var r = 0; r < ROWS; r++) {
        board[r] = [];
        for (var c = 0; c < COLS; c++) {
          var s = spec[r] ? spec[r][c] : null;
          if (s === null || s === undefined || s === -1) { board[r][c] = null; continue; }
          var color = 0, special = null;
          if (typeof s === 'number') { color = s; }
          else if (typeof s === 'string') { special = s; color = (s === 'rainbow') ? -1 : color; }
          else { special = s.special || null; color = (s.color !== undefined && s.color !== null) ? s.color : (special === 'rainbow' ? -1 : 0); }
          var tt = makeTile(color, special);
          tt.r = r; tt.c = c;
          tt.el.style.width = tt.el.style.height = metrics.size + 'px';
          board[r][c] = tt;
          tilesEl.appendChild(tt.el);
        }
      }
      applyMetrics();
      updateHUD();
      return true;
    },
    setGoals: function (gotArr) {
      for (var i = 0; i < game.goals.length && i < gotArr.length; i++) game.goals[i].got = gotArr[i];
      updateHUD();
    },
    setScore: function (v) { game.score = v; updateHUD(); },
    setMoves: function (v) { game.moves = v; updateHUD(); },
    setTimeLeft: function (v) { game.timeLeft = v; updateHUDTime(); },
    hint: function () { return findHint(); },
    afterMove: function () { afterMove(); return true; },
    startStage: startStage,
    startTimeAttack: startTimeAttack,
    goTitle: goTitle,
    closeModal: closeModal,
    setBest: function (s, tm) { bestStage = s; bestTime = tm; store.set('bestStage', s); store.set('bestTime', tm); updateTitle(); },
    clearStorage: function () { try { localStorage.removeItem('komiMatch.bestStage'); localStorage.removeItem('komiMatch.bestTime'); } catch (e0) { } bestStage = 0; bestTime = 0; },
    fxCount: function () { return fx.parts.length + fx.beams.length + fx.rings.length + fx.cracks.length + fx.flashes.length; },
    fxState: function () {
      return {
        cracks: fx.cracks.length, parts: fx.parts.length, rings: fx.rings.length, beams: fx.beams.length,
        flashes: fx.flashes.length, flashDur: fx.lastFlashDur, flashR: fx.lastFlashR, lastShard: fx.lastShard, lastSpawn: fx.lastSpawn, crackLw: fx.crackLw,
        shakeLvl: lastShakeLvl, hitMs: lastHitMs, fxCap: FX_MAX_PARTS,
        comboShow: comboEl.classList.contains('show'), comboText: comboEl.textContent,
        comboLvl: comboEl.getAttribute('data-lvl'), boardGlow: boardEl.className
      };
    },
    hapticLog: function () { return hapticLog.slice(); },
    clearHapticLog: function () { hapticLog.length = 0; },
    modalHTML: function () { return modalCard.innerHTML; }
  };

  // ─────────────────────────────────────────── bind & init
  function cacheDom() {
    appEl = $('app');
    titleScreen = $('screen-title');
    playScreen = $('screen-play');
    boardEl = $('board');
    boardWrapEl = boardEl.parentElement;
    slotsEl = $('slots');
    tilesEl = $('tiles');
    fxCanvas = $('fx');
    comboEl = $('combo');
    toastEl = $('toast');
    modalEl = $('modal');
    modalCard = $('modal-card');
    playTitleEl = $('play-title');
    hudGoalLabel = $('hud-goal-label');
    goalsEl = $('goals');
    hudScoreLabel = $('hud-score-label');
    hudScoreEl = $('hud-score');
    hudBigEl = $('hud-big');
    hudBigLabel = $('hud-big-label');
    hudCountEl = $('hud-count');
    titleRecordEl = $('title-record');
    btnPlayLabel = $('btn-play-label');
    btnLang = $('btn-lang');
    btnLangCode = $('btn-lang-code');
    btnMuteTitle = $('btn-mute-title');
    btnSound = $('btn-sound');
    btnHint = $('btn-hint');
    btnShuffle = $('btn-shuffle');
    btnBack = $('btn-back');
    btnPlay = $('btn-play');
    btnTime = $('btn-time');
    btnStages = $('btn-stages');
  }

  function bindEvents() {
    btnMuteTitle.addEventListener('click', toggleSound);
    if (btnLang) btnLang.addEventListener('click', showLangModal);
    btnSound.addEventListener('click', toggleSound);
    btnPlay.addEventListener('click', function () {
      Sound.click();
      var next = bestStage >= 10 ? 1 : Math.min(10, bestStage + 1);
      startStage(next);
    });
    btnTime.addEventListener('click', function () { Sound.click(); startTimeAttack(); });
    btnStages.addEventListener('click', showStageSelect);
    btnBack.addEventListener('click', function () {
      if (modalOpen) return;
      if (game.running) showPauseModal(); else goTitle();
    });
    btnHint.addEventListener('click', onHint);
    btnShuffle.addEventListener('click', onManualShuffle);

    modalCard.addEventListener('click', function (e) {
      var btn = e.target.closest ? e.target.closest('[data-action]') : null;
      if (!btn || btn.disabled) return;
      modalAction(btn.getAttribute('data-action'), btn);
    });

    boardEl.addEventListener('pointerdown', onBoardDown);
    boardEl.addEventListener('pointermove', onBoardMove);
    boardEl.addEventListener('pointerup', onBoardUp);
    boardEl.addEventListener('pointercancel', onBoardCancel);
    boardEl.addEventListener('contextmenu', function (e) { e.preventDefault(); });

    window.addEventListener('resize', debounce(function () { applyMetrics(); }, 80));
    window.addEventListener('orientationchange', debounce(function () { applyMetrics(); }, 120));

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        if (modalOpen) { closeModal(); }
        else if (game.running) { showPauseModal(); }
      }
    });

    document.addEventListener('visibilitychange', function () {
      if (game && game.mode === 'time' && game.running && !document.hidden) game.timerLast = performance.now();
    });
  }

  function init() {
    cacheDom();
    applyStaticI18n();
    if (T_.metaTitle) document.title = T_.metaTitle;
    buildSlots();
    bindEvents();
    updateSoundUI();
    applyMetrics();
    showScreen('title');
    updateTitle();
    // 타일 이미지 미리 읽기 + 디코드 준비 (전환 끊김 방지) — v10: decode() 까지 예열해 리파일 시 메인 스레드 디코드 히치 제거
    var preload = [IMG_RAINBOW, IMG_COUPLE, IMG_LINE_H, IMG_LINE_V].concat(IMG);
    for (var i = 0; i < preload.length; i++) {
      var im = new Image();
      im.src = preload[i];
      if (im.decode) { try { im.decode().catch(function () { }); } catch (e0) { } }
    }
    window.__KMM_QA = QA;
    warmFxSprites();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
