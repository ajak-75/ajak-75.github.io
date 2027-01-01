/* KOMI & MOMO POP v4 — Velvet Rose Luxury Canvas Edition
   한붓그리기 팡! — 모든 화면(메뉴·HUD·판·팝업·도감)을 캔버스 하나에 그리는 게임 네이티브 UI.
   · 스테이지 모드: 1~20라운드 — 라운드마다 목표·이동 횟수·구슬 색 수·특수 규칙이 올라간다
   · 캐릭터 도감: 라운드 마일스톤마다 9단계 진화 + 로열 커플(10종)가 차례로 해금된다
   · 무한 60초: 예전 타임어택(기록 도전)
   외부 라이브러리·CDN·HTML UI 없이 캔버스 2D + 자체 원형 물리로 돌아간다. */
(function () {
  'use strict';

  var DICT = window.KOMI_POP_I18N || {};
  var TAU = Math.PI * 2;
  var QA_ON = /[?&]qa=1/.test(location.search);
  if (QA_ON) {
    window.__KOMI_ERR = window.__KOMI_ERR || [];
    window.__KOMI_STEP = '';
    window.addEventListener('error', function (e) {
      window.__KOMI_ERR.push(String(e.message) + ' @' + (e.filename || '') + ':' + e.lineno + ':' + e.colno + ' step=' + window.__KOMI_STEP);
    });
  }

  var FONT = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Apple SD Gothic Neo", "Noto Sans KR", "Malgun Gothic", "Hiragino Kaku Gothic ProN", "Noto Sans JP", "PingFang SC", "Microsoft YaHei", Arial, sans-serif';
  var SERIF = '"Bodoni Moda", Georgia, "Times New Roman", "Noto Serif KR", "Noto Serif", "Nanum Myeongjo", "Songti SC", serif';

  /* =========================================================
     0. 도구 — 값·색·스프링
     ========================================================= */
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function fmt(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function hexA(hex, a) {
    var h = hex.replace('#', '');
    return 'rgba(' + parseInt(h.slice(0, 2), 16) + ',' + parseInt(h.slice(2, 4), 16) + ',' + parseInt(h.slice(4, 6), 16) + ',' + a + ')';
  }
  /* 감쇠 스프링 0→1 — 튀어 오르는 오버슈트가 있는 유일한 기본 곡선(선형 이징 금지) */
  function spr(t, delay, w, z) {
    var x = t - (delay || 0);
    if (x <= 0) return 0;
    var ww = w || 16, zz = z == null ? 0.55 : z;
    var wd = ww * Math.sqrt(Math.max(0.0001, 1 - zz * zz));
    return 1 - Math.exp(-zz * ww * x) * (Math.cos(wd * x) + (zz * ww / wd) * Math.sin(wd * x));
  }
  function eoc(t) { t = clamp(t, 0, 1); return 1 - Math.pow(1 - t, 3); }
  function eob(t) { t = clamp(t, 0, 1); var c = 1.70158; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); }

  /* 색 — 벨벳 블러시 핑크 · 로즈골드 · 샴페인 크림 (KOMI & MOMO 의 시그니처 핑크 정체성) */
  var PAL = {
    berry0: '#3D0F24', berry1: '#5A1734', berry2: '#7C2547', berry3: '#A63762', berry4: '#C95880',
    blush: '#F3A9C2', pearl: '#FFE4EC', cream: '#FFF4E4', ivory: '#FFF9F1',
    rosegold: '#E7A487', gold0: '#FFF5D6', gold1: '#FFD985', gold2: '#EFA94F', gold3: '#C57B30', gold4: '#8E521C',
    plum: '#3E1425', ink: '#4A1B2D', ink2: '#7A3350', pink: '#FF6FA5', pinkDeep: '#E23F7E', pinkHot: '#FF4D8E',
    ice: '#9BD9FF'
  };

  /* =========================================================
     1. 언어 (12개 언어 · 기기 언어 자동 · 캔버스 픽커)
     ========================================================= */
  var LANGS = ['ko', 'en', 'ja', 'zh', 'zh-tw', 'es', 'fr', 'de', 'pt', 'ru', 'id', 'vi'];
  var NATIVE = {
    ko: '한국어', en: 'English', ja: '日本語', zh: '中文 (简体)', 'zh-tw': '中文 (繁體)',
    es: 'Español', fr: 'Français', de: 'Deutsch', pt: 'Português', ru: 'Русский',
    id: 'Bahasa Indonesia', vi: 'Tiếng Việt'
  };
  var LANG_KEY = 'komi_pop_lang_v1';
  var LANG = 'ko';

  function store(key, val) {
    try {
      if (val === null) localStorage.removeItem(key);
      else localStorage.setItem(key, val);
    } catch (e) { /* 사생활 보호 모드 */ }
  }
  function recall(key) { try { return localStorage.getItem(key); } catch (e) { return null; } }
  function recallJSON(key, fallback) {
    try {
      var raw = recall(key);
      if (!raw) return fallback;
      var v = JSON.parse(raw);
      return v == null ? fallback : v;
    } catch (e) { return fallback; }
  }
  function detectLang() {
    var saved = recall(LANG_KEY);
    if (saved && DICT[saved]) return saved;
    var raw = String((navigator.languages && navigator.languages[0]) || navigator.language || 'en').toLowerCase();
    if (DICT[raw]) return raw;
    if (raw.indexOf('zh') === 0) return raw.indexOf('hant') > 0 || raw.indexOf('tw') === 0 || raw.indexOf('hk') === 0 ? 'zh-tw' : 'zh';
    var base = raw.split('-')[0];
    if (DICT[base]) return base;
    return 'en';
  }
  function t(key) {
    var d = DICT[LANG] || DICT.en || {};
    if (d[key] != null) return d[key];
    if ((DICT.en || {})[key] != null) return DICT.en[key];
    if ((DICT.ko || {})[key] != null) return DICT.ko[key];
    return key;
  }
  /* 'ROUND {n}'처럼 숫자를 끼워 넣는 문구 */
  function tf(key, vars) {
    var s = t(key);
    for (var k in vars) s = s.split('{' + k + '}').join(String(vars[k]));
    return s;
  }
  function applyLang(lang) {
    LANG = DICT[lang] ? lang : 'en';
    var d = DICT[LANG] || {};
    document.documentElement.lang = LANG;
    if (d.metaTitle) document.title = d.metaTitle;
    var md = document.querySelector('meta[name="description"]');
    if (md && d.metaDesc) md.setAttribute('content', d.metaDesc);
    var cvEl = document.getElementById('game');
    if (cvEl) cvEl.setAttribute('aria-label', t('board'));
  }
  function pickLang(code) {
    if (!DICT[code]) return;
    store(LANG_KEY, code);
    applyLang(code);
    sfxClick();
  }
  LANG = detectLang();

  /* =========================================================
     2. 소리 · 진동 (Web Audio 합성 — 외부 파일 없음)
     ========================================================= */
  var BEST_KEY = 'komi_pop_link_best_v1';
  var MUTE_KEY = 'komi_pop_mute_v1';
  var best = Math.max(0, parseInt(recall(BEST_KEY) || '0', 10) || 0);
  var muted = recall(MUTE_KEY) === '1';
  var actx = null;

  function audio() {
    if (muted) return null;
    try {
      if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
      if (actx.state === 'suspended') actx.resume();
    } catch (e) { return null; }
    return actx;
  }
  function tone(freq, dur, type, gain, slideTo, delay) {
    var ac = audio();
    if (!ac) return;
    var t0 = ac.currentTime + (delay || 0);
    var o = ac.createOscillator();
    var g = ac.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0015, gain || 0.12), t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g).connect(ac.destination);
    o.start(t0);
    o.stop(t0 + dur + 0.03);
  }
  function noise(dur, gain, cut, delay, highpass) {
    var ac = audio();
    if (!ac) return;
    var t0 = ac.currentTime + (delay || 0);
    var len = Math.max(1, Math.floor(ac.sampleRate * dur));
    var buf = ac.createBuffer(1, len, ac.sampleRate);
    var d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    var src = ac.createBufferSource();
    src.buffer = buf;
    var f = ac.createBiquadFilter();
    f.type = highpass ? 'highpass' : 'lowpass';
    f.frequency.value = cut || 2000;
    var g = ac.createGain();
    g.gain.value = gain || 0.1;
    src.connect(f).connect(g).connect(ac.destination);
    src.start(t0);
  }
  /* 묵직한 드롭 킥 — 95Hz에서 34Hz로 떨어지는 저음 펀치 */
  function kick(power) {
    var ac = audio();
    if (!ac) return;
    var p = power || 1;
    var t0 = ac.currentTime;
    var o = ac.createOscillator();
    var g = ac.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(95, t0);
    o.frequency.exponentialRampToValueAtTime(34, t0 + 0.18);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(0.22 * p, t0 + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.26);
    o.connect(g).connect(ac.destination);
    o.start(t0);
    o.stop(t0 + 0.3);
    noise(0.09, 0.05 * p, 320);
  }

  var PENTA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26];
  function noteFreq(i) {
    var semi = PENTA[i % PENTA.length] + 12 * Math.floor(i / PENTA.length);
    return 523.25 * Math.pow(2, semi / 12);
  }
  function sfxChain(i) {
    var f = noteFreq(Math.min(i, 15));
    tone(f, 0.15, 'sine', 0.14);
    tone(f * 2, 0.06, 'triangle', 0.035, null, 0.01);
    vibe(10);
  }
  function sfxBack() { tone(392, 0.06, 'sine', 0.06, 330); vibe(6); }
  function sfxPop(n) {
    for (var i = 0; i < Math.min(n, 6); i++) {
      var f = 560 * Math.pow(1.08, i);
      tone(f, 0.1, 'triangle', 0.09, f * 1.45, i * 0.022);
    }
    noise(0.16, 0.09, 2600, 0.01);
    kick(n >= 5 ? 1 : n >= 4 ? 0.72 : 0.5);
    if (n >= 4) noise(0.22, 0.1, 1100, 0.02);
    vibe(n >= 5 ? [25, 20, 45] : 14);
  }
  function sfxBomb() {
    kick(1.5);
    tone(160, 0.55, 'sawtooth', 0.18, 40);
    tone(96, 0.7, 'sine', 0.2, 30, 0.02);
    noise(0.5, 0.22, 1000);
    noise(0.32, 0.12, 320, 0.02);
    vibe([25, 20, 45, 30, 60]);
  }
  function sfxBombDrop() {
    tone(660, 0.14, 'triangle', 0.1, 1180);
    tone(880, 0.16, 'sine', 0.09, 1560, 0.08);
    vibe(12);
  }
  function sfxSpecialDrop(kind) {
    if (kind === 'blast') {
      tone(420, 0.12, 'square', 0.06, 240);
      tone(700, 0.14, 'triangle', 0.07, 980, 0.06);
    } else {
      tone(740, 0.12, 'triangle', 0.08, 1180);
      tone(1180, 0.12, 'sine', 0.06, 1560, 0.07);
    }
    vibe(14);
  }
  function sfxBlast() {
    kick(1.15);
    tone(200, 0.34, 'sawtooth', 0.13, 60);
    noise(0.3, 0.16, 1600);
    noise(0.2, 0.08, 420, 0.02);
    vibe([18, 12, 30]);
  }
  function sfxLine() {
    tone(1400, 0.22, 'sawtooth', 0.1, 180);
    noise(0.24, 0.1, 2600, 0, true);
    kick(0.85);
    vibe([25, 18]);
  }
  /* 진화 캐릭터 폭탄 — 단계가 올라갈수록 음이 높고 화려해진다 */
  function sfxCharSpawn(tier) {
    var base = 523 + tier * 110;
    tone(base, 0.12, 'triangle', 0.09, base * 1.5);
    tone(base * 1.5, 0.14, 'sine', 0.07, base * 2, 0.06);
    if (tier >= 3) tone(base * 2, 0.18, 'sine', 0.06, base * 2.5, 0.12);
    vibe(tier >= 3 ? [18, 12, 30] : 14);
  }
  function sfxCharFire(tier) {
    if (tier === 1) { sfxBlast(); return; }
    if (tier === 2) {
      sfxBlast();
      tone(880, 0.2, 'triangle', 0.08, 1320, 0.05);
      tone(1320, 0.22, 'sine', 0.06, 1760, 0.12);
      return;
    }
    if (tier === 3) {
      sfxBlast();
      sfxLine();
      tone(659, 0.25, 'triangle', 0.09, 988, 0.06);
      tone(988, 0.3, 'sine', 0.08, 1319, 0.14);
      return;
    }
    /* Tier 4 — 대왕의 로열 팡파레 */
    kick(1.9);
    noise(0.6, 0.24, 1200);
    noise(0.4, 0.14, 320, 0.03);
    var notes = [392, 523, 659, 784, 1047, 1319];
    for (var i = 0; i < notes.length; i++) tone(notes[i], 0.34, 'triangle', 0.1, null, i * 0.07);
    tone(1568, 0.7, 'sine', 0.08, 2093, 0.45);
    vibe([30, 25, 60, 30, 90]);
  }
  function sfxFever() {
    var notes = [523, 659, 784, 1047, 1319];
    for (var i = 0; i < notes.length; i++) tone(notes[i], 0.3, 'sine', 0.11, null, i * 0.075);
    noise(0.5, 0.06, 4000, 0, true);
    kick(0.9);
    vibe([25, 20, 45]);
  }
  function sfxIce() {
    tone(2400, 0.1, 'triangle', 0.06, 3400);
    tone(3100, 0.08, 'sine', 0.045, 2100, 0.03);
    noise(0.14, 0.07, 3600, 0, true);
    vibe(16);
  }
  function sfxClear() {
    var notes = [523, 659, 784, 1047, 1319, 1568];
    for (var i = 0; i < notes.length; i++) tone(notes[i], 0.34, 'triangle', 0.1, null, i * 0.085);
    tone(1047, 0.6, 'sine', 0.09, 1568, 0.52);
    noise(0.5, 0.05, 5200, 0.4, true);
    kick(1.1);
    vibe([30, 40, 30, 40, 90]);
  }
  function sfxShuffle() {
    noise(0.3, 0.12, 1500);
    tone(320, 0.28, 'sine', 0.07, 720);
    vibe(12);
  }
  function sfxTick() { tone(1080, 0.05, 'square', 0.045); }
  function sfxClick() { tone(620, 0.06, 'sine', 0.07, 760); }
  function sfxStart() {
    tone(523, 0.12, 'sine', 0.09);
    tone(784, 0.16, 'sine', 0.09, null, 0.09);
    vibe(12);
  }
  function sfxOver() {
    tone(494, 0.22, 'triangle', 0.1, 392);
    tone(392, 0.26, 'triangle', 0.09, 294, 0.16);
    tone(294, 0.4, 'sine', 0.08, 174, 0.34);
    vibe(90);
  }
  function sfxNo() { tone(220, 0.14, 'square', 0.06, 160); vibe(20); }
  function vibe(pattern) {
    if (muted) return;
    try { if (navigator.vibrate) navigator.vibrate(pattern); } catch (e) { /* 미지원 기기 */ }
  }
  function toggleSound() {
    muted = !muted;
    store(MUTE_KEY, muted ? '1' : '0');
    if (muted) { try { navigator.vibrate && navigator.vibrate(0); } catch (e) {} }
    else sfxClick();
  }

  /* =========================================================
     3. 진행 저장 — 별 · 코인 · 아이템 · 해금 캐릭터
     ========================================================= */
  var S_CUR = 'komi_pop_stage_v1';
  var S_STARS = 'komi_pop_stars_v1';
  var S_COINS = 'komi_pop_coins_v1';
  var S_CHARS = 'komi_pop_chars_v1';
  var S_ITEMS = 'komi_pop_items_v1';
  var S_ECON = 'komi_pop_econ_v2';   /* 1회성 경제 초기화 마이그레이션 플래그 */
  var TOTAL_ROUNDS = 20;

  var starsOf = recallJSON(S_STARS, {});
  if (!starsOf || typeof starsOf !== 'object') starsOf = {};
  var charSet = recallJSON(S_CHARS, {});
  if (!charSet || typeof charSet !== 'object') charSet = {};
  var coinBalance = parseInt(recall(S_COINS) || '', 10);
  if (isNaN(coinBalance) || coinBalance < 0) { coinBalance = 100; store(S_COINS, String(coinBalance)); }

  var ITEM_KEYS = ['hammer', 'bomb', 'shuffle'];
  var items = recallJSON(S_ITEMS, null);
  if (!items || typeof items !== 'object' ||
      typeof items.hammer !== 'number' || typeof items.bomb !== 'number' || typeof items.shuffle !== 'number') {
    /* 처음 노는 사람이 바로 써 볼 수 있도록 기본 1·1·1개에서 시작한다 */
    items = { hammer: 1, bomb: 1, shuffle: 1 };
    store(S_ITEMS, JSON.stringify(items));
  }
  /* v37 — 1회성 경제 초기화 마이그레이션
     예전 테스트 재고(폭탄 138개·코인 27,941 등)를 신규 시작 상태(코인 100 · 망치/폭탄/섞기 1·1·1)로
     딱 한 번만 되돌린다. 깬 라운드(starsOf)·해금 캐릭터(charSet)·maxStage 는 절대 건드리지 않는다.
     komi_pop_econ_v2 를 남겨 두므로 다음 실행부터는 새로 번 코인·아이템이 그대로 유지된다. */
  if (recall(S_ECON) !== '1') {
    coinBalance = 100;
    store(S_COINS, String(coinBalance));
    items = { hammer: 1, bomb: 1, shuffle: 1 };
    store(S_ITEMS, JSON.stringify(items));
    store(S_ECON, '1');
  }
  function saveItems() { store(S_ITEMS, JSON.stringify(items)); }
  function saveStars() { store(S_STARS, JSON.stringify(starsOf)); }
  function saveCoins() { store(S_COINS, String(coinBalance)); }
  function saveChars() { store(S_CHARS, JSON.stringify(charSet)); }
  function saveStage() { store(S_CUR, String(maxStage)); }

  var maxStage = Math.max(1, parseInt(recall(S_CUR) || '1', 10) || 1);
  var stageNo = Math.min(maxStage, TOTAL_ROUNDS);

  /* =========================================================
     4. 라운드 설계 — 목적이 보이는 20라운드 난이도 곡선
        CH.1 (1–3)  워밍업    : R1·R2 4색(첫 판부터 FEVER·R2 얼음 맛보기) → R3 5색 입문 · 첫 해금이 바로 보상
        CH.2 (4–8)  서리 입문 : 5색 · 얼음 등장 · 목표 색 지정 · 이동이 빠듯해진다
        CH.3 (9–14) 폭탄&콤보 : 목표 수↑ · 특수/폭탄/콤보 미션 · 3중 조건
        CH.4 (15–20) 로열 피날레: 4중 조건 · 얼음+폭탄+특수 · 한 수만 헛써도 실패
     ========================================================= */
  var CHAPTERS = [
    { id: 1, from: 1, to: 3, key: 'ch1', color: '#FF9CC0' },
    { id: 2, from: 4, to: 8, key: 'ch2', color: '#8FD3FF' },
    { id: 3, from: 9, to: 14, key: 'ch3', color: '#FFB45C' },
    { id: 4, from: 15, to: 20, key: 'ch4', color: '#FFD75E' }
  ];
  function chapterOf(n) {
    for (var i = 0; i < CHAPTERS.length; i++) if (n >= CHAPTERS[i].from && n <= CHAPTERS[i].to) return CHAPTERS[i];
    return CHAPTERS[CHAPTERS.length - 1];
  }

  var ALL_TYPES = [0, 1, 2, 3, 4];
  var WARM_TYPES = [0, 1, 2, 4];          /* 워밍업은 4색 — 더 길게 이어지고 빠르게 터진다 */
  /* v38 — 초반 1~8라운드 밸런스 상향(2026-12-20): 1R부터 FEVER까지 시원하게 달리도록
     CH.1을 22~26수로 늘리고, 2R에 바로 얼음 맛보기(ice 12), 3R에 5색 입문(ice 16 + bead 45 + pop 80).
     CH.2(4~8)는 5색 그대로 목표·이동을 ≈1.3~1.45배로 조이고, CH.3·CH.4도 같은 폭(≈1.3배)으로 올려
     CH.1→CH.4 난이도·볼륨 곡선이 매끄럽게 이어지게 했다.
     CH.1 22~26수 · CH.2 26~31수 · CH.3 34~39수 · CH.4 42~49수 */
  var ROUNDS = [
    /* CH.1 워밍업 — 1~3: 22~26수 · R1·R2 4색 → R3 5색 입문 · 첫 클리어에서 바로 첫 캐릭터 해금 */
    { moves: 22, types: WARM_TYPES, diff: 1, goals: [{ kind: 'pop', need: 100 }] },
    { moves: 24, types: WARM_TYPES, diff: 1, goals: [{ kind: 'pop', need: 110 }, { kind: 'ice', need: 12 }] },
    { moves: 26, types: ALL_TYPES, diff: 1, goals: [{ kind: 'ice', need: 16 }, { kind: 'bead', type: 4, need: 45 }, { kind: 'pop', need: 80 }] },
    /* CH.2 서리 입문 — 4~8: 26~31수 · 5색 · 얼음 · 목표 색 · 이동이 조여 든다 */
    { moves: 26, types: ALL_TYPES, diff: 2, goals: [{ kind: 'ice', need: 30 }, { kind: 'pop', need: 72 }] },
    { moves: 27, types: ALL_TYPES, diff: 2, goals: [{ kind: 'ice', need: 36 }, { kind: 'bead', type: 1, need: 48 }] },
    { moves: 29, types: ALL_TYPES, diff: 2, goals: [{ kind: 'special', need: 14 }, { kind: 'pop', need: 162 }] },
    { moves: 29, types: ALL_TYPES, diff: 2, goals: [{ kind: 'ice', need: 42 }, { kind: 'combo', need: 9 }, { kind: 'pop', need: 96 }] },
    { moves: 31, types: ALL_TYPES, diff: 3, goals: [{ kind: 'bomb', need: 3 }, { kind: 'ice', need: 36 }, { kind: 'pop', need: 108 }] },
    /* CH.3 폭탄 & 콤보 — 9~14: 34~39수 · 목표가 커지고 미션이 겹친다 */
    { moves: 34, types: ALL_TYPES, diff: 3, goals: [{ kind: 'ice', need: 45 }, { kind: 'special', need: 11 }] },
    { moves: 34, types: ALL_TYPES, diff: 3, goals: [{ kind: 'pop', need: 168 }, { kind: 'bead', type: 2, need: 56 }] },
    { moves: 36, types: ALL_TYPES, diff: 3, goals: [{ kind: 'ice', need: 50 }, { kind: 'bomb', need: 6 }, { kind: 'pop', need: 90 }] },
    { moves: 36, types: ALL_TYPES, diff: 3, goals: [{ kind: 'special', need: 24 }, { kind: 'combo', need: 14 }, { kind: 'pop', need: 170 }] },
    { moves: 39, types: ALL_TYPES, diff: 4, goals: [{ kind: 'ice', need: 50 }, { kind: 'bead', type: 3, need: 62 }, { kind: 'pop', need: 95 }] },
    { moves: 39, types: ALL_TYPES, diff: 4, goals: [{ kind: 'bomb', need: 10 }, { kind: 'special', need: 25 }, { kind: 'pop', need: 185 }] },
    /* CH.4 로열 피날레 — 15~20: 42~49수 · 네 가지 조건 · 왕관(18R)과 로열 커플(20R) */
    { moves: 42, types: ALL_TYPES, diff: 4, goals: [{ kind: 'ice', need: 64 }, { kind: 'bomb', need: 8 }, { kind: 'pop', need: 140 }] },
    { moves: 43, types: ALL_TYPES, diff: 4, goals: [{ kind: 'special', need: 28 }, { kind: 'combo', need: 17 }, { kind: 'pop', need: 220 }] },
    { moves: 45, types: ALL_TYPES, diff: 4, goals: [{ kind: 'ice', need: 76 }, { kind: 'bead', type: 0, need: 76 }, { kind: 'pop', need: 118 }] },
    { moves: 45, types: ALL_TYPES, diff: 5, goals: [{ kind: 'ice', need: 81 }, { kind: 'special', need: 14 }, { kind: 'bomb', need: 8 }, { kind: 'pop', need: 130 }] },
    { moves: 48, types: ALL_TYPES, diff: 5, goals: [{ kind: 'ice', need: 78 }, { kind: 'bead', type: 1, need: 78 }, { kind: 'pop', need: 134 }] },
    { moves: 49, types: ALL_TYPES, diff: 5, final: true, goals: [{ kind: 'ice', need: 81 }, { kind: 'bomb', need: 13 }, { kind: 'special', need: 18 }, { kind: 'pop', need: 174 }] }
  ];

  /* 21라운드부터는 자동 생성 — 라운드 클리어 이후의 자유 도전(역시 이동 횟수 제한) */
  function autoStage(n) {
    var k = n - TOTAL_ROUNDS;
    var bump = Math.floor((k - 1) / 4);
    var moves = Math.min(44, 26 + Math.min(8, bump * 2));
    var p = (n - 21) % 4;
    var goals;
    if (p === 0) {
      goals = [
        { kind: 'ice', need: Math.min(34, 26 + bump * 2) },
        { kind: 'special', need: 4 + Math.min(3, bump) },
        { kind: 'pop', need: Math.min(110, 56 + bump * 4) }
      ];
    } else if (p === 1) {
      goals = [
        { kind: 'bead', type: n % 5, need: Math.min(34, 24 + bump * 2) },
        { kind: 'ice', need: Math.min(30, 22 + bump * 2) },
        { kind: 'pop', need: Math.min(100, 46 + bump * 4) }
      ];
    } else if (p === 2) {
      goals = [
        { kind: 'special', need: 5 + Math.min(3, bump) },
        { kind: 'bomb', need: 3 + Math.min(2, bump) },
        { kind: 'pop', need: Math.min(110, 60 + bump * 4) }
      ];
    } else {
      goals = [
        { kind: 'ice', need: Math.min(32, 24 + bump * 2) },
        { kind: 'bead', type: (n + 2) % 5, need: Math.min(34, 24 + bump * 2) },
        { kind: 'combo', need: 4 }
      ];
    }
    return { moves: moves, types: ALL_TYPES, diff: 5, auto: true, goals: goals };
  }
  function stageDef(n) {
    if (n >= 1 && n <= ROUNDS.length) return ROUNDS[n - 1];
    return autoStage(n);
  }
  function roundTotalText(n) { return n <= TOTAL_ROUNDS ? '/ ' + TOTAL_ROUNDS : '/ ∞'; }

  /* =========================================================
     5. 캐릭터 도감 — 9단계 진화 + 로열 커플 (라운드 마일스톤 해금)
     ========================================================= */
  var CHARS = [
    { id: 0, img: 'chars/char-0.webp', round: 1, step: 1, key: 'charName0' },
    { id: 1, img: 'chars/char-1.webp', round: 2, step: 2, key: 'charName1' },
    { id: 2, img: 'chars/char-2.webp', round: 3, step: 3, key: 'charName2' },
    /* char-3~9 : 하단 바닥 띠 크롭·정중앙 확대본(2026-12-22) — ?v=40 으로 캐시버스터 */
    { id: 3, img: 'chars/char-3.webp?v=40', round: 5, step: 4, key: 'charName3' },
    { id: 4, img: 'chars/char-4.webp?v=40', round: 7, step: 5, key: 'charName4' },
    { id: 5, img: 'chars/char-5.webp?v=40', round: 9, step: 6, key: 'charName5' },
    { id: 6, img: 'chars/char-6.webp?v=40', round: 12, step: 7, key: 'charName6' },
    { id: 7, img: 'chars/char-7.webp?v=40', round: 15, step: 8, key: 'charName7' },
    { id: 8, img: 'chars/char-8.webp?v=40', round: 18, step: 9, key: 'charName8' },
    { id: 9, img: 'chars/char-9.webp?v=40', round: 20, step: 10, key: 'charName9' }
  ];
  /* 이전 버전에서 이미 깬 라운드가 있으면 그 라운드의 캐릭터를 함께 열어 준다 */
  for (var ci0 = 0; ci0 < CHARS.length; ci0++) {
    if ((starsOf[CHARS[ci0].round] || 0) > 0 && !charSet[ci0]) charSet[ci0] = 1;
  }
  function charForRound(n) {
    for (var i = 0; i < CHARS.length; i++) if (CHARS[i].round === n) return CHARS[i];
    return null;
  }
  function charUnlocked(i) { return !!charSet[i]; }
  function unlockedCount() {
    var c = 0;
    for (var i = 0; i < CHARS.length; i++) if (charSet[i]) c++;
    return c;
  }
  function nextLockedChar() {
    for (var i = 0; i < CHARS.length; i++) if (!charSet[i]) return CHARS[i];
    return null;
  }
  function nextCharAfter(char) {
    for (var i = 0; i < CHARS.length; i++) if (CHARS[i].id === char.id + 1) return CHARS[i];
    return null;
  }
  function clearedCount() {
    var c = 0;
    for (var k in starsOf) if (starsOf[k] > 0) c++;
    return c;
  }
  function totalStars() {
    var s = 0;
    for (var k in starsOf) s += starsOf[k] || 0;
    return s;
  }

  /* 도감·해금 상태를 그릴 때 쓰는 목록 */
  function charName(c) { return t(c.key); }
  function charStep(c) { return tf('charStep', { n: c.step }); }

  /* =========================================================
     6. 구슬 종류 · 이미지 · 스프라이트
     ========================================================= */
  var TYPES = [
    { key: 'paw', file: 'chars/bead-0.webp', color: '#8B5CF6' },
    { key: 'flower', file: 'chars/bead-1.webp', color: '#F2592D' },
    { key: 'blue', file: 'chars/bead-2.webp', color: '#3B82F6' },
    { key: 'beret', file: 'chars/bead-3.webp', color: '#F0A81C' },
    { key: 'pink', file: 'chars/bead-4.webp', color: '#EF5DA8' }
  ];
  var MAX_BEADS = 50;
  var MAX_SPECIALS = 6;          /* 줄·3×3 블록이 판을 점령하지 않도록 동시에 6개까지만 */
  var GRAV = 2100;
  var REST = 0.16;
  var FEVER_DUR = 10;

  var beadImgs = [];
  var charImgs = [];
  var heroImg = new Image();
  var ready = false;

  var cv = document.getElementById('game');
  var ctx = cv.getContext('2d');
  var VW = 390, VH = 844, VDPR = 1;
  var board = { x: 8, y: 160, w: 374, h: 568 };

  function rrect(g, x, y, w, h, r) {
    var rr = Math.min(r, w / 2, h / 2);
    g.beginPath();
    g.moveTo(x + rr, y);
    g.arcTo(x + w, y, x + w, y + h, rr);
    g.arcTo(x + w, y + h, x, y + h, rr);
    g.arcTo(x, y + h, x, y, rr);
    g.arcTo(x, y, x + w, y, rr);
    g.closePath();
  }

  var beadCache = {};
  var boardCv = document.createElement('canvas');

  function makeBeadSprite(img, r, color) {
    var pad = Math.ceil(r * 0.55);
    var css = (r + pad) * 2;
    var c = document.createElement('canvas');
    c.width = Math.max(1, Math.ceil(css * VDPR));
    c.height = Math.max(1, Math.ceil(css * VDPR));
    var g = c.getContext('2d');
    g.scale(VDPR, VDPR);
    var cx = css / 2, cy = css / 2;

    var sg = g.createRadialGradient(cx, cy + r * 0.7, r * 0.05, cx, cy + r * 0.7, r * 1.05);
    sg.addColorStop(0, 'rgba(90,25,55,.34)');
    sg.addColorStop(0.5, 'rgba(90,25,55,.13)');
    sg.addColorStop(1, 'rgba(90,25,55,0)');
    g.fillStyle = sg;
    g.beginPath();
    g.ellipse(cx, cy + r * 0.68, r * 0.96, r * 0.6, 0, 0, TAU);
    g.fill();

    if (color) {
      var ag = g.createRadialGradient(cx, cy, r * 0.8, cx, cy, r * 1.16);
      ag.addColorStop(0, hexA(color, 0));
      ag.addColorStop(0.62, hexA(color, 0.22));
      ag.addColorStop(1, hexA(color, 0));
      g.fillStyle = ag;
      g.beginPath();
      g.arc(cx, cy, r * 1.16, 0, TAU);
      g.fill();
    }

    if (img && img.complete && img.naturalWidth) {
      g.drawImage(img, cx - r, cy - r, r * 2, r * 2);
    } else {
      g.fillStyle = color || '#FF9BC5';
      g.beginPath();
      g.arc(cx, cy, r, 0, TAU);
      g.fill();
    }
    return { cv: c, css: css };
  }

  /* =========================================================
     6-b. 클래식 폭탄 아이콘 — 캔버스에 직접 그린다
     캐릭터 얼굴 없이 다크 아이언 셸 + 로즈골드 테두리 + 반짝이는 금빛 도화선.
     폭탄 버튼 · 시작 폭탄 토글 · 목표 칩 · 보상 글리프 · 판 위 폭탄 구슬이 모두 이 그림을 쓴다.
     ========================================================= */
  function drawClassicBomb(g, x, y, r, tSec, alpha) {
    var tm = tSec || 0;
    var spark = 0.55 + 0.45 * Math.abs(Math.sin(tm * 12));
    g.save();
    if (alpha != null && alpha < 1) g.globalAlpha *= alpha;

    /* 로즈골드 후광 — 밝은 벨벳 판 위에서도 다크 셸이 또렷하게 */
    var halo = g.createRadialGradient(x, y, r * 0.5, x, y, r * 1.32);
    halo.addColorStop(0, 'rgba(255,196,150,0)');
    halo.addColorStop(0.72, 'rgba(255,176,150,.26)');
    halo.addColorStop(1, 'rgba(255,176,150,0)');
    g.fillStyle = halo;
    g.beginPath(); g.arc(x, y, r * 1.32, 0, TAU); g.fill();

    /* 다크 아이언 셸 — 장미빛이 도는 어두운 철 */
    var sh = g.createRadialGradient(x - r * 0.34, y - r * 0.38, r * 0.1, x, y, r);
    sh.addColorStop(0, '#8C6678');
    sh.addColorStop(0.4, '#4B2C3C');
    sh.addColorStop(0.82, '#26131F');
    sh.addColorStop(1, '#140912');
    g.fillStyle = sh;
    g.beginPath(); g.arc(x, y, r * 0.94, 0, TAU); g.fill();

    /* 속에서 타오르는 금빛 열기 */
    var heat = g.createRadialGradient(x, y + r * 0.05, r * 0.05, x, y, r * 0.86);
    heat.addColorStop(0, 'rgba(255,188,108,' + (0.34 * spark).toFixed(3) + ')');
    heat.addColorStop(1, 'rgba(255,188,108,0)');
    g.fillStyle = heat;
    g.beginPath(); g.arc(x, y, r * 0.9, 0, TAU); g.fill();

    /* 로즈골드 테두리 */
    var rim = g.createLinearGradient(x - r, y - r, x + r, y + r);
    rim.addColorStop(0, '#FFF0DC');
    rim.addColorStop(0.35, '#F2B898');
    rim.addColorStop(0.7, '#D68F72');
    rim.addColorStop(1, '#B46E58');
    g.strokeStyle = rim;
    g.lineWidth = Math.max(1.4, r * 0.15);
    g.beginPath(); g.arc(x, y, r * 0.9, 0, TAU); g.stroke();
    /* 아래쪽 장미빛 반사광 */
    g.strokeStyle = 'rgba(255,150,186,.55)';
    g.lineWidth = Math.max(0.9, r * 0.06);
    g.beginPath(); g.arc(x, y, r * 0.8, 0.4, 1.2); g.stroke();

    /* 도화선 캡 — 로즈골드 목 */
    g.strokeStyle = rim;
    g.lineWidth = Math.max(1.6, r * 0.2);
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(x + r * 0.2, y - r * 0.62);
    g.lineTo(x + r * 0.36, y - r * 0.84);
    g.stroke();

    /* 도화선 */
    g.save();
    g.shadowColor = 'rgba(255,204,120,.9)';
    g.shadowBlur = Math.max(2.5, r * 0.3);
    g.strokeStyle = '#FFE8C0';
    g.lineWidth = Math.max(1.3, r * 0.1);
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(x + r * 0.34, y - r * 0.8);
    g.quadraticCurveTo(x + r * 0.9, y - r * 1.02, x + r * 0.58, y - r * 1.34);
    g.stroke();
    g.restore();

    /* 반짝이는 금빛 불꽃 — 네 갈래 별 + 흰 심지 */
    var sx = x + r * 0.58, sy = y - r * 1.38;
    var sr = r * 0.33 * (0.85 + 0.15 * spark);
    g.save();
    g.shadowColor = 'rgba(255,206,120,.95)';
    g.shadowBlur = Math.max(2.5, r * 0.3);
    g.fillStyle = 'rgba(255,234,172,' + (0.86 * spark + 0.1).toFixed(3) + ')';
    g.beginPath();
    for (var i = 0; i < 8; i++) {
      var rd = i % 2 === 0 ? sr : sr * 0.36;
      var a = Math.PI * i / 4 - Math.PI / 2;
      var px = sx + Math.cos(a) * rd, py = sy + Math.sin(a) * rd;
      if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
    }
    g.closePath(); g.fill();
    g.fillStyle = '#FFFFFF';
    g.beginPath(); g.arc(sx, sy, Math.max(0.8, sr * 0.26), 0, TAU); g.fill();
    g.restore();

    /* 셸 위 스페큘러 하이라이트 */
    g.fillStyle = 'rgba(255,244,238,.30)';
    g.beginPath();
    g.ellipse(x - r * 0.32, y - r * 0.36, r * 0.3, r * 0.16, -0.6, 0, TAU);
    g.fill();

    g.restore();
  }

  /* 판 위 폭탄 구슬 스프라이트 — 클래식 폭탄을 미리 구워 둔다 */
  function makeBombSprite(r) {
    var pad = Math.ceil(r * 0.75);
    var css = (r + pad) * 2;
    var c = document.createElement('canvas');
    c.width = Math.max(1, Math.ceil(css * VDPR));
    c.height = Math.max(1, Math.ceil(css * VDPR));
    var g = c.getContext('2d');
    g.scale(VDPR, VDPR);
    var cx = css / 2, cy = css / 2;
    var sg = g.createRadialGradient(cx, cy + r * 0.72, r * 0.05, cx, cy + r * 0.72, r * 1.05);
    sg.addColorStop(0, 'rgba(90,25,55,.36)');
    sg.addColorStop(0.5, 'rgba(90,25,55,.14)');
    sg.addColorStop(1, 'rgba(90,25,55,0)');
    g.fillStyle = sg;
    g.beginPath();
    g.ellipse(cx, cy + r * 0.7, r * 0.9, r * 0.55, 0, 0, TAU);
    g.fill();
    var ag = g.createRadialGradient(cx, cy, r * 0.8, cx, cy, r * 1.2);
    ag.addColorStop(0, 'rgba(255,190,140,0)');
    ag.addColorStop(0.62, 'rgba(255,180,130,.25)');
    ag.addColorStop(1, 'rgba(255,180,130,0)');
    g.fillStyle = ag;
    g.beginPath(); g.arc(cx, cy, r * 1.2, 0, TAU); g.fill();
    drawClassicBomb(g, cx, cy, r, 0.6, 1);
    return { cv: c, css: css };
  }

  function buildSprites() {
    beadCache = {};
    for (var i = 0; i < TYPES.length; i++) {
      beadCache[i] = makeBeadSprite(beadImgs[i], R, TYPES[i].color);
    }
    beadCache.bomb = makeBombSprite(R * 1.16);
  }

  /* 판 배경 — 샴페인 크림 · 블러시 펄 · 로즈골드 테두리 (캔버스에 미리 구워 둔다) */
  function buildBoard() {
    boardCv.width = Math.max(1, Math.ceil(W * VDPR));
    boardCv.height = Math.max(1, Math.ceil(H * VDPR));
    var g = boardCv.getContext('2d');
    g.setTransform(VDPR, 0, 0, VDPR, 0, 0);
    g.clearRect(0, 0, W, H);
    var rad = 26;

    rrect(g, 0, 0, W, H, rad);
    var grd = g.createLinearGradient(0, 0, W * 0.35, H);
    grd.addColorStop(0, '#FFF9F1');
    grd.addColorStop(0.45, '#FFEFF0');
    grd.addColorStop(1, '#FFDEE8');
    g.fillStyle = grd;
    g.fill();

    var rg = g.createRadialGradient(W * 0.5, H * 0.08, 8, W * 0.5, H * 0.3, H * 0.95);
    rg.addColorStop(0, 'rgba(255,255,255,.96)');
    rg.addColorStop(0.5, 'rgba(255,236,240,.45)');
    rg.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = rg;
    g.fillRect(0, 0, W, H);

    /* 벨벳 펄 도트 패턴 */
    g.fillStyle = 'rgba(226,120,158,.075)';
    var step = 24;
    for (var y = step * 0.6, row = 0; y < H; y += step, row++) {
      for (var x = step * 0.5 + (row % 2 ? step / 2 : 0); x < W; x += step) {
        g.beginPath();
        g.arc(x, y, 1.15, 0, TAU);
        g.fill();
      }
    }

    /* 아래쪽 미묘한 장미빛 그늘 */
    var fg = g.createLinearGradient(0, H - 120, 0, H);
    fg.addColorStop(0, 'rgba(226,90,135,0)');
    fg.addColorStop(1, 'rgba(226,90,135,.12)');
    g.fillStyle = fg;
    g.fillRect(0, H - 120, W, 120);

    /* 안쪽 테두리 — 로즈골드 헤어라인 + 흰 하이라이트 */
    var eg = g.createLinearGradient(0, 0, W, H);
    eg.addColorStop(0, 'rgba(255,236,190,.95)');
    eg.addColorStop(0.4, 'rgba(231,164,135,.9)');
    eg.addColorStop(0.7, 'rgba(255,220,170,.9)');
    eg.addColorStop(1, 'rgba(214,140,110,.95)');
    g.lineWidth = 2.2;
    g.strokeStyle = eg;
    rrect(g, 1.2, 1.2, W - 2.4, H - 2.4, rad - 1.2);
    g.stroke();
    g.lineWidth = 1;
    g.strokeStyle = 'rgba(255,255,255,.65)';
    rrect(g, 3.6, 3.6, W - 7.2, H - 7.2, rad - 3.6);
    g.stroke();
  }

  /* =========================================================
     7. 게임 상태
     ========================================================= */
  var DPR_DUMMY = 1; /* (구버전 호환 이름 자리) */
  var W = 374, H = 568, R = 28;
  var PAD = 8;
  var left = PAD, right = W - PAD, floorY = H - PAD;

  var beads = [];
  var ghosts = [];
  var parts = [];
  var texts = [];
  var waves = [];
  var beams = [];
  var boomQueue = [];
  var uid = 0;

  var state = 'intro';       // intro | play | clear | fail | over
  var MODE = 'stage';        // stage | sandbox
  var paused = false;
  var modal = null;          // null | 'pause' | 'clear' | 'fail' | 'final' | 'over' | 'album' | 'lang'
  var modalT0 = 0;           // 모달이 열린 시각(ms) — 입장 스프링의 기준
  var playT0 = 0;            // 판이 시작된 시각(ms) — HUD 입장 스태거 기준
  var introT0 = 0;           // 메뉴가 열린 시각(ms)
  var modalFrom = null;      // 도감을 열기 전 상태

  var score = 0, comboT = 0, maxCombo = 1, comboPeak = 0, maxChain = 0, poppedTotal = 0;
  var combo = 0;
  var timeLeft = 0, timeLimit = 60, feverGauge = 0, feverLeft = 0, lastSec = -1;
  var pending = 0, spawnTimer = 0, deadT = 0;
  var chain = [], chainType = -1, dragging = false;
  var dragLast = { x: 0, y: 0 };
  var shakeT = 0, shakeMag = 0, flash = 0;
  var scorePulse = 0, comboBump = 0, movesPulse = 0, hitStop = 0;
  var qaEv = { down: 0, move: 0, up: 0, hits: 0, links: 0 };
  var acc = 0, lastFrame = 0;

  var goals = [];
  var poppedByType = [0, 0, 0, 0, 0];
  var iceBroken = 0, bombsPopped = 0;
  var finishing = false, finishDelay = 0, bannerT = 99;
  var boostBomb = false, boostTime = false;
  var starsWon = 0, coinsWon = 0, bonusWon = 0, appearedChar = null;
  var itemWonKey = '', itemWonN = 0;
  var movesMode = false, moveLimit = 0, movesLeft = 0, lastMoves = -1, endTimer = 0;
  var specialsPopped = 0, lineClears = 0, fxChain = 0, fxTimer = 0, tipped = {};
  var activeTypes = ALL_TYPES;
  var armedItem = null;

  function fitRadius(w, h) {
    var rW = w * 0.088;
    var usableW = Math.max(60, w - PAD * 2);
    var usableH = Math.max(60, h - PAD * 2 - 22);
    var rH = Math.sqrt((usableH * usableW) / (MAX_BEADS * 3.62));
    return Math.min(rW, rH);
  }

  /* HUD 높이는 목표 칩 개수에 따라 달라진다 — 4개(최종 라운드)는 2줄 × 2칸 */
  function hudLayout() {
    var n = MODE === 'stage' ? goals.length : 0;
    if (n >= 4) return { goalTop: 50, chipH: 40, rows: 2, row3Y: 140, boardTop: 196 };
    if (n > 0) return { goalTop: 54, chipH: 48, rows: 1, row3Y: 106, boardTop: 162 };
    return { goalTop: 54, chipH: 48, rows: 0, row3Y: 58, boardTop: 110 };
  }

  function computeBoardRect() {
    var top = MODE === 'stage' ? hudLayout().boardTop : 110;
    var dockH = 96;
    board.x = 8;
    board.w = VW - 16;
    board.y = top;
    board.h = Math.max(200, VH - dockH - 4 - top);
  }

  /* 화면 크기·판 크기에 맞춰 캔버스와 판 좌표계를 다시 잡는다 */
  function applyLayout() {
    var rect = cv.getBoundingClientRect();
    VW = Math.max(280, Math.round(rect.width) || window.innerWidth || 390);
    VH = Math.max(480, Math.round(rect.height) || window.innerHeight || 844);
    VDPR = Math.min(window.devicePixelRatio || 1, 2.5);
    cv.width = Math.max(1, Math.round(VW * VDPR));
    cv.height = Math.max(1, Math.round(VH * VDPR));
    computeBoardRect();
    W = board.w; H = board.h;
    left = PAD; right = W - PAD; floorY = H - PAD;
    R = clamp(fitRadius(W, H), 15, 34);
    readSafeBottom();
    buildBoard();
    if (ready) buildSprites();
    bakeBackgrounds();
    for (var i = 0; i < beads.length; i++) {
      var b = beads[i];
      b.r = b.cb ? R * CHAR_BOMBS[b.cb.tier].size : b.bomb ? R * 1.16 : (b.sp === 'blast' ? R * 1.06 : R);
      b.x = clamp(b.x, left + b.r, right - b.r);
      b.y = clamp(b.y, -b.r * 3, floorY - b.r);
    }
  }

  function makeBead(type, x, y, bomb) {
    return {
      id: ++uid, type: type, bomb: !!bomb, sp: null, cb: null, colorType: type, ice: false,
      x: x, y: y, vx: 0, vy: 0,
      r: bomb ? R * 1.16 : R,
      scale: 1, flash: 0, crack: 0
    };
  }

  /* 특수 블록 — 줄(row·col)과 3×3(blast). 무지개(rainbow)는 기존 황금 폭탄(bomb)을 쓴다. */
  function makeSpecial(kind, x, y, colorType) {
    var b = makeBead(-1, x, y, false);
    b.sp = kind;
    b.colorType = (colorType >= 0 && colorType < TYPES.length) ? colorType : 0;
    b.r = R * (kind === 'blast' ? 1.06 : 1);
    return b;
  }

  function specialCount() {
    var c = 0;
    for (var i = 0; i < beads.length; i++) if (beads[i].bomb || beads[i].sp) c++;
    return c;
  }

  function spawnSpecial(kind, x, y, colorType) {
    if (kind === 'rainbow') { dropBomb(x, y); return; }
    if (specialCount() >= MAX_SPECIALS) return;
    var b = makeSpecial(kind, clamp(x, left + R, right - R),
      clamp(y, R * 2.2, floorY - R * 1.2), colorType);
    b.vy = -70;
    b.scale = 0.3;
    beads.push(b);
    var col = kind === 'blast' ? '#FF8A1A' : TYPES[b.colorType].color;
    waves.push({ x: b.x, y: b.y, r: R * 0.4, r1: R * 2.1, t: 0, dur: 0.45, color: col });
    sfxSpecialDrop(kind);
    tipSpecial(kind);
  }

  function tipSpecial(kind) {
    if (tipped[kind]) return;
    tipped[kind] = 1;
    var key = (kind === 'row' || kind === 'col') ? 'tipRow' : kind === 'blast' ? 'tipBlast' : 'tipRainbow';
    pushPop(t(key), W / 2, H * 0.17, '#6D3BBF', 17);
  }

  /* =========================================================
     6-c. 진화 캐릭터 폭탄 — 연결 길이에 따라 4단계로 진화한다
       Tier 1 (5~6)   기본       char-2(모모) / char-4(코미) → 원형 블래스트(≈ 2.6R)
       Tier 2 (7~8)   아이돌·변신 char-5            → 더 넓은 3×3 블래스트(≈ 3.4R) + 보너스 코인·점수
       Tier 3 (9~10)  단청·왕비  char-7            → 가로+세로 십자 메가 블래스트 + 얼음 균열
       Tier 4 (11+)   대왕 코미  hero-king.webp    → 로열 스윕: 가장 많은 색 전부 + 주변 얼음 균열 + 황금 충격파
     판 위에만 캐릭터가 나온다 — 하단 독·메뉴의 폭탄 버튼은 클래식 로즈골드 폭탄 그대로.
     ========================================================= */
  var CHAR_BOMBS = [
    null,
    { tier: 1, size: 1.14, ring: '#FF86B4', ring2: '#FFE4EF', glow: '255,150,190', keys: ['2', '4'], radius: 2.6, coin: 0, sparks: 4, shadow: 4 },
    { tier: 2, size: 1.20, ring: '#B48CFF', ring2: '#EADCFF', glow: '190,150,255', keys: ['5'], radius: 3.4, coin: 5, sparks: 6, shadow: 6 },
    { tier: 3, size: 1.27, ring: '#FF5D6E', ring2: '#FFD36B', glow: '255,110,120', keys: ['7'], radius: 0, coin: 10, sparks: 8, shadow: 8 },
    { tier: 4, size: 1.38, ring: '#FFC83A', ring2: '#FFF4C4', glow: '255,210,90', keys: ['hero'], radius: 0, coin: 20, sparks: 10, shadow: 11 }
  ];
  function charBombTierFor(n) {
    if (n >= 11) return 4;
    if (n >= 9) return 3;
    if (n >= 7) return 2;
    if (n >= 5) return 1;
    return 0;
  }
  function charBombImg(key) {
    if (key === 'hero') return heroImg;
    var ix = parseInt(key, 10);
    return (ix >= 0 && ix < charImgs.length) ? charImgs[ix] : null;
  }
  var cbSpawnSeq = 0;
  var cbFired = [];
  function cbCount() {
    var c = 0;
    for (var i = 0; i < beads.length; i++) if (beads[i].cb) c++;
    return c;
  }

  function spawnCharBombAt(tier, x, y, colorType, key) {
    tier = clamp(tier | 0, 1, 4);
    var def = CHAR_BOMBS[tier];
    if (!key) {
      /* Tier 1 은 모모(char-2)·코미(char-4)가 번갈아 나온다 */
      key = def.keys.length > 1 ? def.keys[(cbSpawnSeq++) % def.keys.length] : def.keys[0];
    }
    var b = makeBead(-1, clamp(x, left + R * 1.4, right - R * 1.4),
      clamp(y, R * 2.3, floorY - R * 1.6), true);
    b.sp = 'charbomb';
    b.cb = { tier: tier, key: key };
    b.colorType = (colorType >= 0 && colorType < TYPES.length) ? colorType : 0;
    b.r = R * def.size;
    b.vy = -70;
    b.scale = 0.3;
    beads.push(b);
    waves.push({ x: b.x, y: b.y, r: R * 0.4, r1: R * (2.1 + tier * 0.45), t: 0, dur: 0.45 + tier * 0.06, color: def.ring });
    waves.push({ x: b.x, y: b.y, r: R * 0.2, r1: R * (1.5 + tier * 0.35), t: 0, dur: 0.34 + tier * 0.05, color: def.ring2 });
    pushPop(t('cbT' + tier), clamp(b.x, 86, W - 86), clamp(b.y - R * 1.75, R * 1.5, H - R * 2.2), def.ring, 19 + tier * 2.5);
    if (!tipped.charbomb) {
      tipped.charbomb = 1;
      pushPop(t('cbTip'), W / 2, H * 0.17, '#C0175A', 15);
    }
    return b;
  }

  function spawnCharBomb(np, x, y, colorType) {
    var tier = charBombTierFor(np);
    if (!tier) return null;
    if (specialCount() >= MAX_SPECIALS) return null;   /* 판이 특수·폭탄으로 가득 차면 새로 만들지 않는다 */
    var b = spawnCharBombAt(tier, x, y, colorType);
    sfxCharSpawn(tier);
    return b;
  }

  function fillBoard() {
    beads.length = 0;
    ghosts.length = 0;
    parts.length = 0;
    texts.length = 0;
    waves.length = 0;
    beams.length = 0;
    boomQueue.length = 0;

    var pool = activeTypes && activeTypes.length ? activeTypes : ALL_TYPES;
    var types = [];
    for (var i = 0; i < MAX_BEADS; i++) types.push(pool[i % pool.length]);
    for (var k = types.length - 1; k > 0; k--) {
      var j = (Math.random() * (k + 1)) | 0;
      var tmp = types[k]; types[k] = types[j]; types[j] = tmp;
    }

    var idx = 0, row = 0;
    while (idx < MAX_BEADS && row < 40) {
      var y = floorY - R - row * (2 * R * 0.93);
      var off = (row % 2) ? R : 0;
      for (var x = left + R + off; x <= right - R + 0.01 && idx < MAX_BEADS; x += 2 * R + 0.5) {
        beads.push(makeBead(types[idx++], x + rnd(-1.6, 1.6), y + rnd(-1, 1)));
      }
      row++;
    }
    for (var s = 0; s < 170; s++) stepPhysics(1 / 120);
    for (var q = 0; q < beads.length; q++) { beads[q].vx = 0; beads[q].vy = 0; }
  }

  /* =========================================================
     8. 물리 (원형 충돌 · 자체 적분)
     ========================================================= */
  function stepPhysics(dt) {
    var i, j, b;

    for (i = 0; i < beads.length; i++) {
      b = beads[i];
      b.vy += GRAV * dt;
      b.vx *= 0.999;
      var sp2 = b.vx * b.vx + b.vy * b.vy;
      if (sp2 > 1e6) { var f = 1000 / Math.sqrt(sp2); b.vx *= f; b.vy *= f; }
      b.x += b.vx * dt;
      b.y += b.vy * dt;

      if (b.x < left + b.r) { b.x = left + b.r; if (b.vx < 0) b.vx = -b.vx * 0.42; }
      if (b.x > right - b.r) { b.x = right - b.r; if (b.vx > 0) b.vx = -b.vx * 0.42; }
      if (b.y > floorY - b.r) {
        b.y = floorY - b.r;
        if (b.vy > 0) b.vy = -b.vy * 0.26;
        b.vx *= 0.9;
        if (Math.abs(b.vy) < 26) b.vy = 0;
      }
    }

    for (var it = 0; it < 2; it++) {
      for (i = 0; i < beads.length; i++) {
        var a = beads[i];
        for (j = i + 1; j < beads.length; j++) {
          var c = beads[j];
          var dx = c.x - a.x, dy = c.y - a.y;
          var rr = a.r + c.r;
          var d2 = dx * dx + dy * dy;
          if (d2 > rr * rr || d2 < 1e-6) continue;
          var d = Math.sqrt(d2);
          var nx = dx / d, ny = dy / d;
          var overlap = rr - d;
          var ma = a.r * a.r, mc = c.r * c.r, tot = ma + mc;
          a.x -= nx * overlap * (mc / tot);
          a.y -= ny * overlap * (mc / tot);
          c.x += nx * overlap * (ma / tot);
          c.y += ny * overlap * (ma / tot);

          var rvn = (c.vx - a.vx) * nx + (c.vy - a.vy) * ny;
          if (rvn < 0) {
            var imp = -(1 + REST) * rvn / (1 / ma + 1 / mc);
            a.vx -= imp * nx / ma; a.vy -= imp * ny / ma;
            c.vx += imp * nx / mc; c.vy += imp * ny / mc;

            var tx = -ny, ty = nx;
            var rvt = (c.vx - a.vx) * tx + (c.vy - a.vy) * ty;
            var jt = -rvt * 0.16 / (1 / ma + 1 / mc);
            a.vx -= jt * tx / ma; a.vy -= jt * ty / ma;
            c.vx += jt * tx / mc; c.vy += jt * ty / mc;
          }
        }
      }
    }

    for (i = 0; i < beads.length; i++) {
      b = beads[i];
      if (Math.abs(b.vx) < 3) b.vx *= 0.82;
      if (Math.abs(b.vy) < 3) b.vy *= 0.82;
    }
  }

  /* =========================================================
     9. 연결(한붓그리기)
     ========================================================= */
  function locked() {
    return state !== 'play' || paused || finishing || modal !== null;
  }

  function beadAt(x, y, k) {
    var bestB = null, bestD = 1e9;
    for (var i = 0; i < beads.length; i++) {
      var b = beads[i];
      var d = Math.hypot(b.x - x, b.y - y);
      if (d < b.r * (k || 1) && d < bestD) { bestD = d; bestB = b; }
    }
    return bestB;
  }

  function tryExtend(px, py) {
    if (!chain.length) return;
    var last = chain[chain.length - 1];
    var cands = [];
    for (var i = 0; i < beads.length; i++) {
      var b = beads[i];
      var d = Math.hypot(b.x - px, b.y - py);
      if (d < b.r * 0.98) cands.push({ b: b, d: d });
    }
    cands.sort(function (a, c) { return a.d - c.d; });

    for (var k = 0; k < cands.length; k++) {
      var cand = cands[k].b;
      var idx = chain.indexOf(cand);
      if (idx >= 0) {
        if (idx < chain.length - 1) {
          chain.length = idx + 1;
          sfxBack();
        }
        return;
      }
      if (cand.bomb || cand.sp || cand.type !== chainType) continue;
      var dd = Math.hypot(cand.x - last.x, cand.y - last.y);
      if (dd > (cand.r + last.r) * 1.8) continue;
      chain.push(cand);
      qaEv.links++;
      cand.flash = 0.3;
      last.trail = 0.25;
      sfxChain(chain.length - 1);
      return;
    }
  }

  function extendPath(x0, y0, x1, y1) {
    var dx = x1 - x0, dy = y1 - y0;
    var len = Math.hypot(dx, dy);
    var steps = Math.max(1, Math.ceil(len / Math.max(6, R * 0.42)));
    for (var s = 1; s <= steps; s++) {
      tryExtend(x0 + dx * s / steps, y0 + dy * s / steps);
    }
  }

  function commitChain() {
    var n = chain.length;
    if (n < 3) {
      for (var f = 0; f < chain.length; f++) chain[f].flash = 0.2;
      chain = [];
      chainType = -1;
      return;
    }

    var popped = [], iced = [], i, b;
    for (i = 0; i < n; i++) {
      if (chain[i].ice) iced.push(chain[i]); else popped.push(chain[i]);
    }
    var np = popped.length;
    var tp = TYPES[chainType] || TYPES[0];
    var gain = 0;

    var cx = 0, cy = 0, minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
    for (i = 0; i < n; i++) {
      cx += chain[i].x; cy += chain[i].y;
      if (chain[i].x < minX) minX = chain[i].x;
      if (chain[i].x > maxX) maxX = chain[i].x;
      if (chain[i].y < minY) minY = chain[i].y;
      if (chain[i].y > maxY) maxY = chain[i].y;
    }
    cx /= n; cy /= n;

    if (np > 0) {
      var mult = 1 + Math.min(combo, 8) * 0.2;
      var base = np * 10 + Math.max(0, np - 3) * 10;
      gain = Math.round(base * mult * (feverLeft > 0 ? 2 : 1));
      score += gain;
      scorePulse = 0.28;
      poppedTotal += np;
      combo += 1;
      comboT = 3.2;
      comboBump = 0.3;
      if (combo > maxCombo) maxCombo = combo;
      if (combo > comboPeak) comboPeak = combo;
      if (n > maxChain) maxChain = n;
      addFever(5 + np * 1.4);
      pending = Math.min(14, pending + np);
      spawnTimer = Math.min(spawnTimer, 0.02);
      if (movesMode) useMove();
    }

    for (i = 0; i < np; i++) {
      b = popped[i];
      var idx = beads.indexOf(b);
      if (idx >= 0) beads.splice(idx, 1);
      ghosts.push({ x: b.x, y: b.y, r: b.r, type: b.type, bomb: false, t: 0, dur: 0.34, delay: i * 0.016 });
      burst(b.x, b.y, tp.color, np >= 5 ? 7 : 5);
      poppedByType[b.type] = (poppedByType[b.type] || 0) + 1;
    }

    /* 같은 줄에 이은 얼음은 직접 쨍! */
    for (i = 0; i < iced.length; i++) crackIce(iced[i], true);

    /* 바로 옆 구슬이 터지면 얼음도 쨍! */
    if (np > 0) {
      var popC = [];
      for (i = 0; i < np; i++) popC.push(popped[i]);
      for (i = 0; i < beads.length; i++) {
        var ob = beads[i];
        if (!ob.ice) continue;
        for (var q = 0; q < popC.length; q++) {
          var dd = Math.hypot(ob.x - popC[q].x, ob.y - popC[q].y);
          if (dd < (ob.r + popC[q].r) * 1.14) { crackIce(ob, false); break; }
        }
      }
    }

    /* 연결 길이에 따라 특수 블록·진화 캐릭터 폭탄을 만든다
       4: 줄 폭탄 / 5~6: LV.1 기본 / 7~8: LV.2 아이돌 / 9~10: LV.3 왕비 십자 / 11+: LV.4 대왕 코미 */
    if (np >= 4) {
      var horiz = (maxX - minX) >= (maxY - minY);
      if (np >= 5) spawnCharBomb(np, cx, cy, chainType);
      else spawnSpecial(horiz ? 'row' : 'col', cx, cy, chainType);
    }

    if (np > 0) {
      texts.push({
        x: cx, y: cy - R * 0.45, text: '+' + fmt(gain), t: 0, dur: 0.85,
        color: tp.color, size: 15 + Math.min(5, np)
      });
      /* 큰 연결(4·6·8+)에만 단계별로 — 짧은 연결은 가볍게, 긴 연결은 묵직하게 */
      if (np >= 8) pushPop(t('popAmazing'), cx, cy - R * 2.0, '#E22F76', 28);
      else if (np >= 6) pushPop(t('popAmazing'), cx, cy - R * 1.9, '#E22F76', 25);
      else if (np >= 4) pushPop(t('popGreat'), cx, cy - R * 1.8, '#D9457F', 21);
      sfxPop(np);
      /* 히트스톱 · 화면 흔들림 — 4·6·8개 이상에서 계단식으로 */
      var sh = np >= 8 ? [0.34, 6.5] : np >= 6 ? [0.24, 4.6] : np >= 4 ? [0.14, 3.0] : [0.08, 1.4];
      shake(sh[0], sh[1]);
      if (np >= 6) { flash = Math.max(flash, np >= 8 ? 0.22 : 0.12); hitStop = Math.max(hitStop, np >= 8 ? 0.085 : 0.05); }
    } else if (iced.length) {
      shake(0.12, 2.2);
    }

    chain = [];
    chainType = -1;
    refreshGoals();
  }

  /* =========================================================
     10. 폭탄 · 피버
     ========================================================= */
  function dropBomb(x, y) {
    var fromSky = (y == null);
    var b = makeBead(-1, clamp(x, left + R * 1.4, right - R * 1.4),
      fromSky ? -R * 1.8 : clamp(y, R * 1.6, floorY - R * 1.2), true);
    b.sp = 'rainbow';
    b.vy = fromSky ? 90 : -50;
    b.scale = 0.3;
    beads.push(b);
    sfxBombDrop();
    tipSpecial('rainbow');
  }

  function removeBead(o, color) {
    var idx = beads.indexOf(o);
    if (idx >= 0) beads.splice(idx, 1);
    ghosts.push({ x: o.x, y: o.y, r: o.r, type: o.type, bomb: !!o.bomb, cb: o.cb || null, t: 0, dur: 0.34, delay: 0 });
    burst(o.x, o.y, color || (o.bomb ? '#FFD75E' : TYPES[Math.max(0, o.type)].color), 5);
    if (!o.bomb && o.type >= 0) poppedByType[o.type] = (poppedByType[o.type] || 0) + 1;
  }

  function queueSpecial(b, delay) {
    if (b._fired) return;
    for (var i = 0; i < boomQueue.length; i++) if (boomQueue[i].b === b) return;
    boomQueue.push({ b: b, t: delay || 0 });
  }

  /* 연쇄 폭발 카운터 — 1.15초 안에 이어 터지면 연쇄 ×n */
  function bumpFxChain(x, y) {
    if (fxTimer > 0) fxChain++; else fxChain = 1;
    fxTimer = 1.15;
    if (fxChain >= 3) {
      pushPop(tf('chainWord', { n: fxChain }), x, y - R * (1.05 + Math.min(1.2, fxChain * 0.12)), '#6D3BBF', 17 + Math.min(8, fxChain * 2));
      tone(520 + fxChain * 80, 0.12, 'triangle', 0.08);
      addFever(4 + fxChain * 2);
    }
  }

  function fireSpecial(b) {
    if (b._fired) return;
    b._fired = true;
    bumpFxChain(b.x, b.y);
    if (b.sp === 'charbomb') { fireCharBomb(b); return; }
    if (!b.bomb && b.sp === 'blast') { doBlast(b); return; }
    if (!b.bomb && (b.sp === 'row' || b.sp === 'col')) { doLine(b, b.sp); return; }
    doExplode(b);
  }

  /* =========================================================
     10-b. 진화 캐릭터 폭탄 발동 — Tier 1~4
     네 단계 모두 bombsPopped·specialsPopped 에 똑같이 1씩 쌓여
     '폭탄'·'특수 블록' 라운드 목표에 빠짐없이 반영된다.
     ========================================================= */
  function fireCharBomb(b) {
    var tier = b.cb ? b.cb.tier : 1;
    var def = CHAR_BOMBS[tier] || CHAR_BOMBS[1];
    var idx = beads.indexOf(b);
    if (idx >= 0) beads.splice(idx, 1);

    var killed = 0, i, o, d;
    var GOLD = '#FFD24A';

    if (tier === 1) {
      /* Tier 1 (5~6) — 기본: 반경 ≈ 2.6R 원형 블래스트 */
      var rad = R * def.radius;
      for (i = beads.length - 1; i >= 0; i--) {
        o = beads[i];
        d = Math.hypot(o.x - b.x, o.y - b.y);
        if (d > rad) continue;
        if (o.ice) { crackIce(o, false); continue; }
        removeBead(o, '#FF9CC6');
        killed++;
        if (o.bomb || o.sp) queueSpecial(o, 0.12);
      }
      waves.push({ x: b.x, y: b.y, r: R * 0.6, r1: rad * 1.25, t: 0, dur: 0.55, color: def.ring });
      waves.push({ x: b.x, y: b.y, r: R * 0.3, r1: rad * 1.55, t: 0, dur: 0.78, color: def.ring2 });
      for (var c1 = 0; c1 < 24; c1++) burst(b.x, b.y, c1 % 3 ? '#FFB0D0' : '#FFF0F6', 1, c1 % 5 === 0);
      flash = Math.max(flash, 0.22);
      shake(0.3, 5.5);
      hitStop = Math.max(hitStop, 0.055);
    } else if (tier === 2) {
      /* Tier 2 (7~8) — 아이돌·변신: 더 넓은 3×3 블래스트(≈ 3.4R) + 보너스 코인·점수 */
      var rx = R * def.radius, ry = R * def.radius;
      for (i = beads.length - 1; i >= 0; i--) {
        o = beads[i];
        if (Math.abs(o.x - b.x) > rx || Math.abs(o.y - b.y) > ry) continue;
        if (o.ice) { crackIce(o, false); continue; }
        removeBead(o, '#D9B8FF');
        killed++;
        if (o.bomb || o.sp) queueSpecial(o, 0.1);
      }
      waves.push({ x: b.x, y: b.y, r: R * 0.5, r1: R * 4.4, t: 0, dur: 0.6, color: def.ring });
      waves.push({ x: b.x, y: b.y, r: R * 0.25, r1: R * 5.2, t: 0, dur: 0.85, color: def.ring2 });
      waves.push({ x: b.x, y: b.y, r: R * 0.4, r1: R * 4.7, t: 0, dur: 0.42, color: '#FFFFFF' });
      for (var c2 = 0; c2 < 32; c2++) burst(b.x, b.y, c2 % 4 === 0 ? '#FFF4C4' : (c2 % 2 ? '#C9A6FF' : '#FF8FC4'), 1, c2 % 4 === 0);
      flash = Math.max(flash, 0.3);
      shake(0.4, 7);
      hitStop = Math.max(hitStop, 0.065);
    } else if (tier === 3) {
      /* Tier 3 (9~10) — 단청·왕비: 가로+세로 십자 메가 블래스트 + 얼음도 함께 균열 */
      var band = R * 1.12, iceBand = R * 1.72;
      for (i = beads.length - 1; i >= 0; i--) {
        o = beads[i];
        var dx = Math.abs(o.x - b.x), dy = Math.abs(o.y - b.y);
        var inCross = dx <= band || dy <= band;
        var inIce = dx <= iceBand || dy <= iceBand;
        if (o.ice) { if (inIce) crackIce(o, false); continue; }
        if (!inCross) continue;
        removeBead(o, (dx <= band && dy <= band) ? '#FFE08A' : '#FF7A88');
        killed++;
        if (o.bomb || o.sp) queueSpecial(o, 0.1);
      }
      beams.push({ x0: 0, y0: b.y, x1: W, y1: b.y, t: 0, dur: 0.5, color: '#FF5D6E' });
      beams.push({ x0: b.x, y0: 0, x1: b.x, y1: H, t: 0, dur: 0.5, color: '#FFD36B' });
      waves.push({ x: b.x, y: b.y, r: R * 0.6, r1: Math.max(W, H) * 0.78, t: 0, dur: 0.72, color: def.ring });
      waves.push({ x: b.x, y: b.y, r: R * 0.3, r1: Math.max(W, H) * 0.95, t: 0, dur: 0.95, color: def.ring2 });
      for (var c3 = 0; c3 < 22; c3++) {
        var px3 = c3 % 2 ? clamp(b.x + rnd(-band, band), 0, W) : rnd(0, W);
        var py3 = c3 % 2 ? rnd(0, H) : clamp(b.y + rnd(-band, band), 0, H);
        burst(px3, py3, c3 % 3 === 0 ? '#FFF4C4' : '#FF8A96', 1, c3 % 4 === 0);
      }
      flash = Math.max(flash, 0.42);
      shake(0.55, 11);
      hitStop = Math.max(hitStop, 0.09);
    } else {
      /* Tier 4 (11+) — 대왕 골드 코미: 로열 스윕
         판에서 가장 많은 색의 구슬을 전부 쓸어 버리고, 그 옆의 얼음도 함께 균열 낸다. */
      var counts = [0, 0, 0, 0, 0];
      for (i = 0; i < beads.length; i++) {
        o = beads[i];
        if (!o.bomb && !o.sp && o.type >= 0) counts[o.type]++;
      }
      var target = -1, bestN = 0;
      for (i = 0; i < counts.length; i++) {
        if (counts[i] > bestN || (counts[i] === bestN && counts[i] > 0 && Math.random() < 0.5)) {
          bestN = counts[i]; target = i;
        }
      }
      var pool4 = (activeTypes && activeTypes.length) ? activeTypes : ALL_TYPES;
      if (target < 0) target = pool4[(Math.random() * pool4.length) | 0];
      var sweep = [];
      for (i = beads.length - 1; i >= 0; i--) {
        o = beads[i];
        if (o.bomb || o.sp || o.type !== target) continue;
        sweep.push({ x: o.x, y: o.y });
        if (o.ice) crackIce(o, false);
        removeBead(o, TYPES[target].color);
        killed++;
      }
      /* 주변 얼음 균열 — 쓸려 나간 구슬 옆에 붙은 얼음도 함께 쨍! */
      if (sweep.length) {
        for (i = beads.length - 1; i >= 0; i--) {
          o = beads[i];
          if (!o.ice) continue;
          for (var s4 = 0; s4 < sweep.length; s4++) {
            if (Math.hypot(o.x - sweep[s4].x, o.y - sweep[s4].y) < (o.r + R) * 1.55) { crackIce(o, false); break; }
          }
        }
      }
      waves.push({ x: b.x, y: b.y, r: R * 0.8, r1: Math.max(W, H) * 1.15, t: 0, dur: 0.95, color: GOLD });
      waves.push({ x: W / 2, y: H / 2, r: R * 2, r1: Math.max(W, H) * 0.86, t: 0, dur: 0.8, color: '#FFF0B8' });
      waves.push({ x: b.x, y: b.y, r: R * 0.4, r1: Math.max(W, H) * 1.45, t: 0, dur: 1.15, color: '#FFFFFF' });
      beams.push({ x0: 0, y0: b.y, x1: W, y1: b.y, t: 0, dur: 0.62, color: GOLD });
      beams.push({ x0: b.x, y0: 0, x1: b.x, y1: H, t: 0, dur: 0.62, color: '#FFE9A8' });
      for (var s5 = 0; s5 < sweep.length; s5++) burst(sweep[s5].x, sweep[s5].y, GOLD, 3, true);
      for (var c4 = 0; c4 < 60; c4++) {
        var a4 = Math.random() * TAU, sp4 = rnd(200, 560);
        parts.push({ x: b.x, y: b.y, vx: Math.cos(a4) * sp4, vy: Math.sin(a4) * sp4 - 120, t: 0, dur: rnd(0.7, 1.4), r: rnd(2.5, 6), color: c4 % 3 ? GOLD : '#FFF6D0', g: 520, star: c4 % 2 === 0 });
      }
      flash = Math.max(flash, 0.6);
      shake(0.9, 17);
      hitStop = Math.max(hitStop, 0.13);
      pushPop(t('cbRoyal'), clamp(b.x, 96, W - 96), clamp(b.y - R * 1.5, R * 1.4, H - R * 2), '#C98A00', 24);
    }

    /* 네 단계 모두 폭탄·특수 목표에 똑같이 1씩 쌓는다 */
    bombsPopped++;
    specialsPopped++;

    var baseGain = tier === 1 ? 20 + killed * 18 : tier === 2 ? 40 + killed * 22 : tier === 3 ? 60 + killed * 26 : 110 + killed * 34;
    var gain = Math.round(baseGain * (feverLeft > 0 ? 2 : 1));
    score += gain;
    scorePulse = 0.3;
    poppedTotal += killed;
    texts.push({ x: b.x, y: b.y + R * 0.78, text: '+' + fmt(gain), t: 0, dur: 1, color: tier === 4 ? '#C98A00' : '#D9457F', size: 18 + tier * 1.5 });
    if (tier >= 2 && def.coin > 0) {
      coinBalance += def.coin;
      saveCoins();
      texts.push({ x: b.x, y: b.y + R * 1.62, text: '+' + def.coin + ' ' + t('coin'), t: 0, dur: 1.15, color: '#B8860B', size: 15 });
    }
    if (tier === 1) pushPop(t('popBoom'), b.x, clamp(b.y - R * 1.35, R * 1.6, H - R * 2), '#E08A00', 23);
    else if (tier < 4) {
      pushPop(t('cbT' + tier), clamp(b.x, 86, W - 86), clamp(b.y - R * 1.45, R * 1.6, H - R * 2), tier === 2 ? '#7B4DE0' : '#D62F48', 22 + tier * 2);
    }
    cbFired.push({ tier: tier, killed: killed, coin: def.coin });

    pending = Math.min(24, pending + killed);
    spawnTimer = Math.min(spawnTimer, 0.05);
    sfxCharFire(tier);
    refreshGoals();
  }

  /* 이동 제한 스테이지에서 한 수를 쓴다 */
  function useMove() {
    movesLeft = Math.max(0, movesLeft - 1);
    lastMoves = -1;
    movesPulse = 0.4;
    if (movesLeft === 3 || movesLeft === 1) {
      pushPop(tf('movesLow', { n: movesLeft }), W / 2, H * 0.24, '#D3174A', 20);
      sfxTick();
      shake(0.18, 4);
    }
    if (movesLeft <= 0 && state === 'play' && !finishing) endTimer = 0.6;
  }

  function doExplode(b) {
    var idx = beads.indexOf(b);
    if (idx >= 0) beads.splice(idx, 1);
    var rad = R * 3.9;
    var killed = 0;

    for (var i = beads.length - 1; i >= 0; i--) {
      var o = beads[i];
      var d = Math.hypot(o.x - b.x, o.y - b.y);
      if (d > rad) continue;
      if (o.ice) { crackIce(o, false); continue; }
      removeBead(o, o.bomb ? '#FFD75E' : null);
      killed++;
      if (o.bomb || o.sp) queueSpecial(o, 0.14);
    }

    bombsPopped++;
    specialsPopped++;
    var gain = Math.round((20 + killed * 18) * (feverLeft > 0 ? 2 : 1));
    score += gain;
    scorePulse = 0.3;
    poppedTotal += killed;
    pushPop(t('popBoom'), b.x, b.y - R * 1.1, '#E08A00', 26);
    texts.push({ x: b.x, y: b.y + R * 0.6, text: '+' + fmt(gain), t: 0, dur: 1, color: '#D98A00', size: 20 });
    waves.push({ x: b.x, y: b.y, r: R, r1: rad * 1.2, t: 0, dur: 0.6, color: '#FFC246' });
    waves.push({ x: b.x, y: b.y, r: R * 0.4, r1: rad * 1.6, t: 0, dur: 0.85, color: '#FFF0B8' });
    for (var c = 0; c < 34; c++) {
      var col = c % 4 === 0 ? '#FFF3C4' : c % 3 ? '#FFD75E' : '#FF8A3D';
      burst(b.x, b.y, col, 1, c % 4 === 0);
    }

    flash = Math.max(flash, 0.38);
    shake(0.4, 7);
    hitStop = Math.max(hitStop, 0.07);
    sfxBomb();

    pending = Math.min(22, pending + killed);
    spawnTimer = Math.min(spawnTimer, 0.05);
    refreshGoals();
  }

  /* 3×3 폭탄 — 주변 3줄×3칸을 한 번에 터뜨린다 */
  function doBlast(b) {
    var idx = beads.indexOf(b);
    if (idx >= 0) beads.splice(idx, 1);
    var rx = R * 2.18, ry = R * 1.95;
    var killed = 0;

    for (var i = beads.length - 1; i >= 0; i--) {
      var o = beads[i];
      if (Math.abs(o.x - b.x) > rx || Math.abs(o.y - b.y) > ry) continue;
      if (o.ice) { crackIce(o, false); continue; }
      removeBead(o, '#FFB65C');
      killed++;
      if (o.bomb || o.sp) queueSpecial(o, 0.1);
    }

    bombsPopped++;
    specialsPopped++;
    var gain = Math.round((30 + killed * 16) * (feverLeft > 0 ? 2 : 1));
    score += gain;
    scorePulse = 0.3;
    poppedTotal += killed;
    pushPop(t('popBoom'), b.x, b.y - R * 1.15, '#E87400', 22);
    texts.push({ x: b.x, y: b.y + R * 0.55, text: '+' + fmt(gain), t: 0, dur: 0.95, color: '#D97706', size: 19 });
    waves.push({ x: b.x, y: b.y, r: R * 0.5, r1: R * 2.6, t: 0, dur: 0.5, color: '#FFA23D' });
    waves.push({ x: b.x, y: b.y, r: R * 0.2, r1: R * 3.2, t: 0, dur: 0.72, color: '#FFE0A8' });
    for (var c = 0; c < 24; c++) burst(b.x, b.y, c % 3 ? '#FFC46B' : '#FFF0C9', 1, c % 4 === 0);
    flash = Math.max(flash, 0.2);
    shake(0.28, 5);
    hitStop = Math.max(hitStop, 0.05);
    sfxBlast();
    pending = Math.min(20, pending + killed);
    spawnTimer = Math.min(spawnTimer, 0.05);
    refreshGoals();
  }

  /* 줄 폭탄 — 가로 또는 세로 한 줄을 통째로 지운다 */
  function doLine(b, dir) {
    var idx = beads.indexOf(b);
    if (idx >= 0) beads.splice(idx, 1);
    var band = R * 1.06;
    var killed = 0;

    for (var i = beads.length - 1; i >= 0; i--) {
      var o = beads[i];
      var off = dir === 'row' ? Math.abs(o.y - b.y) : Math.abs(o.x - b.x);
      if (off > band) continue;
      if (o.ice) { crackIce(o, false); continue; }
      removeBead(o, null);
      killed++;
      if (o.bomb || o.sp) queueSpecial(o, 0.1);
    }

    specialsPopped++;
    lineClears++;
    var col = TYPES[b.colorType] ? TYPES[b.colorType].color : '#FF5D9B';
    var gain = Math.round((25 + killed * 14) * (feverLeft > 0 ? 2 : 1));
    score += gain;
    scorePulse = 0.3;
    poppedTotal += killed;
    pushPop(t('popLine'), b.x, b.y - R * 1.2, '#B0468F', 21);
    texts.push({ x: b.x, y: b.y + R * 0.6, text: '+' + fmt(gain), t: 0, dur: 0.95, color: col, size: 19 });
    if (dir === 'row') beams.push({ x0: 0, y0: b.y, x1: W, y1: b.y, t: 0, dur: 0.44, color: col });
    else beams.push({ x0: b.x, y0: 0, x1: b.x, y1: H, t: 0, dur: 0.44, color: col });
    for (var s = 0; s < 18; s++) {
      var px = dir === 'row' ? rnd(0, W) : b.x;
      var py = dir === 'row' ? b.y : rnd(0, H);
      burst(px, py, s % 2 ? col : '#FFFFFF', 1, s % 5 === 0);
    }
    shake(0.2, 4);
    sfxLine();
    pending = Math.min(20, pending + killed);
    spawnTimer = Math.min(spawnTimer, 0.05);
    refreshGoals();
  }

  function addFever(v) {
    if (feverLeft > 0) return;
    feverGauge = Math.min(100, feverGauge + v);
    if (feverGauge >= 100) startFever();
  }

  function startFever() {
    feverLeft = FEVER_DUR;
    feverGauge = 100;
    if (movesMode) {
      moveLimit += 2;
      movesLeft += 2;
      lastMoves = -1;
    } else {
      timeLeft = Math.min(timeLimit + 10, timeLeft + 5);
    }
    flash = Math.max(flash, 0.55);
    pushPop(t('popFever'), W / 2, H * 0.3, '#FF7B00', 28);
    for (var i = 0; i < 40; i++) confetti();
    sfxFever();
  }

  /* =========================================================
     11. 얼음 구슬
     ========================================================= */
  function crackIce(b, direct) {
    if (!b.ice) return;
    b.ice = false;
    b.crack = 1;
    b.flash = 0.5;
    b.vx += rnd(-70, 70);
    b.vy -= rnd(60, 150);
    iceBroken++;
    score += 10;
    for (var k = 0; k < 6; k++) {
      var a = Math.random() * TAU, sp = rnd(90, 300);
      parts.push({
        x: b.x, y: b.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60,
        t: 0, dur: rnd(0.35, 0.7), r: rnd(1.6, 4), color: k % 3 ? '#BFEBFF' : '#FFFFFF', g: 760
      });
    }
    waves.push({ x: b.x, y: b.y, r: b.r * 0.55, r1: b.r * 2, t: 0, dur: 0.4, color: '#9BD9FF' });
    if (texts.length < 3) {
      texts.push({ x: b.x, y: b.y - b.r * 1.15, text: t('iceCrack'), t: 0, dur: 0.55, color: '#1E86C9', size: 13 });
    }
    sfxIce();
    if (direct) shake(0.1, 2);
    refreshGoals();
  }

  function iceNeed() {
    var g = goalOf('ice');
    return g ? g.need : 0;
  }
  function iceOnBoard() {
    var c = 0;
    for (var i = 0; i < beads.length; i++) if (beads[i].ice) c++;
    return c;
  }
  function seedIce() {
    var need = iceNeed();
    if (!need) return;
    var want = Math.min(need, 12);
    var pool = beads.slice(0);
    for (var i = pool.length - 1; i > 0; i--) {
      var j = (Math.random() * (i + 1)) | 0;
      var tmp = pool[i]; pool[i] = pool[j]; pool[j] = tmp;
    }
    for (i = 0; i < want && i < pool.length; i++) pool[i].ice = true;
  }

  /* =========================================================
     12. 이펙트 (파편 · 파티클 · 글자 · 충격파)
     ========================================================= */
  function burst(x, y, color, n, star) {
    for (var i = 0; i < n; i++) {
      var a = Math.random() * TAU, sp = rnd(80, 320);
      parts.push({
        x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60,
        t: 0, dur: rnd(0.4, 0.9), r: rnd(2, 5.4), color: color, g: 720, star: !!star
      });
    }
    if (parts.length > 520) parts.splice(0, parts.length - 520);
  }
  function confetti() {
    var tp = TYPES[(Math.random() * TYPES.length) | 0];
    parts.push({
      x: rnd(0, W), y: rnd(-40, H * 0.3),
      vx: rnd(-40, 40), vy: rnd(60, 200),
      t: 0, dur: rnd(1.1, 1.9), r: rnd(2, 4.5), color: tp.color, g: 260
    });
  }
  function pushPop(text, x, y, color, size) {
    texts.push({ x: x, y: y, text: text, t: 0, dur: 1.1, color: color, size: size || 26, pop: true });
    if (texts.length > 9) texts.splice(0, texts.length - 9);
  }
  function shake(tm, mag) { shakeT = Math.max(shakeT, tm); shakeMag = Math.max(shakeMag, mag); }

  /* =========================================================
     13. 새 구슬 · 섞기 · 부스터 아이템
     ========================================================= */
  function nextType() {
    var pool = activeTypes && activeTypes.length ? activeTypes : ALL_TYPES;
    var counts = [0, 0, 0, 0, 0], i;
    for (i = 0; i < beads.length; i++) if (!beads[i].bomb && beads[i].type >= 0) counts[beads[i].type]++;
    var min = Infinity;
    for (i = 0; i < pool.length; i++) if (counts[pool[i]] < min) min = counts[pool[i]];
    var cand = [];
    for (i = 0; i < pool.length; i++) if (counts[pool[i]] <= min + 1) cand.push(pool[i]);
    if (Math.random() < 0.25) return pool[(Math.random() * pool.length) | 0];
    return cand[(Math.random() * cand.length) | 0];
  }

  function spawnOne() {
    if (state !== 'play') return;
    var x = rnd(left + R, right - R);
    var b = makeBead(nextType(), x, -R * 1.3 - rnd(0, 40));
    b.vy = 90;
    b.vx = rnd(-30, 30);
    b.scale = 0.45;
    var need = iceNeed();
    if (need && iceBroken < need && iceOnBoard() < Math.min(14, need - iceBroken + 3) && Math.random() < 0.42) {
      b.ice = true;
    }
    beads.push(b);
  }

  function processSpawns(dt) {
    if (pending <= 0) return;
    spawnTimer -= dt;
    while (spawnTimer <= 0 && pending > 0) {
      spawnOne();
      pending--;
      spawnTimer += 0.045;
    }
  }

  function shuffle() {
    if (locked()) return;
    for (var i = 0; i < beads.length; i++) {
      var b = beads[i];
      var a = Math.random() * TAU;
      var sp = rnd(260, 520);
      b.vx += Math.cos(a) * sp;
      b.vy += Math.sin(a) * sp - 300;
      b.flash = 0.3;
    }
    chain = [];
    chainType = -1;
    sfxShuffle();
    shake(0.28, 3);
  }

  /* 막힘 방지 — 판에 놓을 수 있는 3연결이 하나도 없으면(특수·폭탄도 없으면)
     판을 저주로 한 번 섞는다. 긴 라운드에서 연쇄 폭발 뒤에 가끔 생기는 막힘을 막는다. */
  function hasValidMove() {
    var i, j, k, n = beads.length;
    if (specialCount() > 0) return true;   /* 특수·폭탄 블록은 탭해서 터뜨릴 수 있다 */
    for (i = 0; i < n; i++) {
      var a = beads[i];
      if (a.bomb || a.sp || a.type < 0) continue;
      for (j = i + 1; j < n; j++) {
        var b = beads[j];
        if (b.type !== a.type || b.bomb || b.sp) continue;
        if (Math.hypot(a.x - b.x, a.y - b.y) > (a.r + b.r) * 1.8) continue;
        for (k = 0; k < n; k++) {
          if (k === i || k === j) continue;
          var c = beads[k];
          if (c.type !== a.type || c.bomb || c.sp) continue;
          if (Math.hypot(c.x - a.x, c.y - a.y) < (c.r + a.r) * 1.8 ||
              Math.hypot(c.x - b.x, c.y - b.y) < (c.r + b.r) * 1.8) return true;
        }
      }
    }
    return false;
  }

  function autoShuffle() {
    var norm = [], i;
    for (i = 0; i < beads.length; i++) {
      var b = beads[i];
      if (!b.bomb && !b.sp && b.type >= 0) norm.push(b);
    }
    if (norm.length < 3) return false;
    for (var tryN = 0; tryN < 24; tryN++) {
      var ts = [];
      for (i = 0; i < norm.length; i++) ts.push(norm[i].type);
      for (i = ts.length - 1; i > 0; i--) {
        var j = (Math.random() * (i + 1)) | 0;
        var tmp = ts[i]; ts[i] = ts[j]; ts[j] = tmp;
      }
      for (i = 0; i < norm.length; i++) norm[i].type = ts[i];
      if (hasValidMove()) {
        chain = []; chainType = -1;
        for (i = 0; i < norm.length; i++) norm[i].flash = 0.5;
        pushPop(t('itemShuffle') + '!', W / 2, H * 0.2, '#B0446E', 17);
        sfxShuffle();
        shake(0.22, 2.6);
        return true;
      }
    }
    return false;
  }

  function toastNoItem() { pushPop(t('noItem'), W / 2, H * 0.2, '#B0446E', 14); sfxNo(); }

  function armItem(kind) {
    if (state !== 'play' || paused || finishing || modal !== null) return;
    if (items[kind] <= 0) { toastNoItem(); return; }
    if (kind === 'shuffle') { useItemAt('shuffle', null); return; }
    armedItem = (armedItem === kind ? null : kind);
    sfxClick();
    if (armedItem) pushPop(t(kind === 'hammer' ? 'armedHammer' : 'armedBomb'), W / 2, H * 0.2, '#6D3BBF', 15);
  }

  function useItemAt(kind, p) {
    if (state !== 'play' || paused || finishing || modal !== null) return false;
    if (items[kind] <= 0) { toastNoItem(); return false; }

    if (kind === 'shuffle') {
      items.shuffle--; saveItems(); armedItem = null;
      shuffle();
      return true;
    }
    if (!p) return false;

    if (kind === 'bomb') {
      items.bomb--; saveItems(); armedItem = null;
      dropBomb(p.x, p.y);
      refreshGoals();
      return true;
    }

    /* 망치 — 탭한 구슬 한 칸을 깨다(특수·폭탄은 바로 터뜨린다) */
    var b = beadAt(p.x, p.y, 1.35);
    if (!b) { pushPop(t('tapBead'), W / 2, H * 0.2, '#B0446E', 15); return false; }
    items.hammer--; saveItems(); armedItem = null;
    if (b.bomb || b.sp) {
      fireSpecial(b);
    } else {
      var wasIce = b.ice;
      if (wasIce) crackIce(b, true);
      removeBead(b, wasIce ? '#BFEBFF' : TYPES[Math.max(0, b.type)].color);
      poppedTotal++;
      pending = Math.min(14, pending + 1);
      spawnTimer = Math.min(spawnTimer, 0.05);
      score += 30;
      scorePulse = 0.3;
      shake(0.14, 2.5);
      sfxPop(3);
    }
    refreshGoals();
    return true;
  }

  /* =========================================================
     14. 목표 판정
     ========================================================= */
  function goalOf(kind) {
    for (var i = 0; i < goals.length; i++) if (goals[i].kind === kind) return goals[i];
    return null;
  }
  function hasIceGoal() { return !!goalOf('ice'); }

  function goalGot(g) {
    switch (g.kind) {
      case 'bead': return poppedByType[g.type] || 0;
      case 'pop': return poppedTotal;
      case 'score': return score;
      case 'combo': return comboPeak;
      case 'bomb': return bombsPopped;
      case 'ice': return iceBroken;
      case 'special': return specialsPopped;
    }
    return 0;
  }
  function goalNeedText(g) { return g.kind === 'score' ? fmt(g.need) : String(g.need); }
  function goalLabel(g) {
    switch (g.kind) {
      case 'bead': return t('beadName' + (g.type >= 0 && g.type < 5 ? g.type : 0));
      case 'pop': return t('goalPop');
      case 'ice': return t('goalIce');
      case 'special': return t('goalSpecial');
      case 'bomb': return t('goalBomb');
      case 'combo': return t('goalCombo');
      case 'score': return t('goalScore');
    }
    return '';
  }
  function allGoalsDone() {
    if (!goals.length) return false;
    for (var i = 0; i < goals.length; i++) {
      goals[i].got = goalGot(goals[i]);
      if (goals[i].got < goals[i].need) return false;
    }
    return true;
  }
  function goalsSummary() {
    var parts = [];
    for (var i = 0; i < goals.length && parts.length < 3; i++) {
      var g = goals[i];
      var got = Math.min(goalGot(g), g.need);
      parts.push(goalLabel(g) + ' ' + (g.kind === 'score' ? fmt(got) : got) + '/' + goalNeedText(g));
    }
    return parts.join(' · ');
  }

  function refreshGoals() {
    if (MODE !== 'stage') return;
    if (state === 'play' && !finishing && !paused && allGoalsDone()) {
      /* 마지막 미션 순간에 화면이 바뀌지 않도록 2초 동안 보드를 멈추고
         '무엇을 채워서 깼는지' 배너를 먼저 보여 준 뒤 클리어 창을 연다. */
      finishing = true;
      finishDelay = 2.0;
      bannerT = 0;
      dragging = false;
      chain = [];
      chainType = -1;
      for (var i = 0; i < 18; i++) confetti();
    }
  }

  function limitFrac() {
    if (movesMode) return moveLimit > 0 ? movesLeft / moveLimit : 0;
    return timeLimit > 0 ? timeLeft / timeLimit : 0;
  }
  function starPreview() {
    var frac = limitFrac();
    return frac >= 0.32 ? 3 : frac >= 0.14 ? 2 : 1;
  }

  /* =========================================================
     15. 게임 흐름
     ========================================================= */
  function resetRound() {
    score = 0; combo = 0; comboT = 0; maxCombo = 1; comboPeak = 0; maxChain = 0; poppedTotal = 0;
    feverGauge = 0; feverLeft = 0; lastSec = -1;
    pending = 0; spawnTimer = 0; deadT = 0;
    iceBroken = 0; bombsPopped = 0; specialsPopped = 0; lineClears = 0;
    fxChain = 0; fxTimer = 0; endTimer = 0; lastMoves = -1;
    beams.length = 0;
    poppedByType = [0, 0, 0, 0, 0];
    finishing = false; finishDelay = 0; bannerT = 99;
    acc = 0; scorePulse = 0; comboBump = 0; movesPulse = 0;
    starsWon = 0; coinsWon = 0; bonusWon = 0; appearedChar = null;
    itemWonKey = ''; itemWonN = 0;
    chain = []; chainType = -1; dragging = false;
    texts.length = 0; parts.length = 0; waves.length = 0; ghosts.length = 0;
  }

  function startStage(num) {
    if (!ready) return;
    MODE = 'stage';
    if (num) stageNo = Math.max(1, num);
    var def = stageDef(stageNo);
    resetRound();
    movesMode = !!def.moves;
    activeTypes = def.types || ALL_TYPES;
    armedItem = null;
    modal = null; paused = false;
    if (movesMode) {
      moveLimit = def.moves + (boostTime ? 5 : 0);
      movesLeft = moveLimit;
      timeLimit = 0; timeLeft = 0;
    } else {
      moveLimit = 0; movesLeft = 0;
      timeLimit = def.time + (boostTime ? 10 : 0);
      timeLeft = timeLimit;
    }
    goals = def.goals.map(function (g) {
      return { kind: g.kind, type: (g.type == null ? -1 : g.type), need: g.need, got: 0, _shown: -1, _hit: 0 };
    });
    applyLayout();
    fillBoard();
    if (hasIceGoal()) seedIce();
    for (var i = 0; i < beads.length; i++) beads[i].scale = rnd(0.25, 0.55);
    if (boostBomb) dropBomb(W * 0.5);
    boostBomb = false; boostTime = false;

    state = 'play';
    paused = false;
    playT0 = nowMs;
    sfxStart();
  }

  function startSandbox() {
    if (!ready) return;
    MODE = 'sandbox';
    resetRound();
    activeTypes = ALL_TYPES;
    armedItem = null;
    modal = null; paused = false;
    movesMode = false; moveLimit = 0; movesLeft = 0;
    goals = [];
    timeLimit = 60;
    timeLeft = 60;
    applyLayout();
    fillBoard();
    for (var i = 0; i < beads.length; i++) beads[i].scale = rnd(0.25, 0.55);
    state = 'play';
    paused = false;
    playT0 = nowMs;
    sfxStart();
  }

  function showIntro() {
    state = 'intro';
    modal = null; paused = false; finishing = false;
    dragging = false;
    chain = []; chainType = -1;
    armedItem = null;
    bannerT = 99;
    introT0 = nowMs;
    boostBomb = false; boostTime = false;
  }

  function finishStage() {
    finishing = false;
    state = 'clear';
    dragging = false;
    chain = []; chainType = -1;
    armedItem = null;

    var frac = limitFrac();
    starsWon = frac >= 0.32 ? 3 : frac >= 0.14 ? 2 : 1;
    bonusWon = movesMode ? Math.round(movesLeft * 150) : Math.round(timeLeft * 30);
    score += bonusWon;

    var prev = starsOf[stageNo] || 0;
    var firstClear = prev <= 0;
    /* 코인 40~90 — 첫 클리어 60·75·90(1·2·3★), 재도전 40·50·55(1·2·3★).
       부스터 아이템(망치·폭탄·섞기)은 첫 클리어 3★ · 3라운드마다 · 최종 라운드에만 1개 */
    coinsWon = firstClear ? (45 + starsWon * 15) : (40 + (starsWon >= 3 ? 15 : starsWon === 2 ? 10 : 0));
    if (firstClear && (starsWon >= 3 || stageNo % 3 === 0 || stageNo === 20)) {
      itemWonKey = ITEM_KEYS[(Math.max(1, stageNo) - 1) % ITEM_KEYS.length];
      itemWonN = 1;
      items[itemWonKey] = (items[itemWonKey] || 0) + itemWonN;
      saveItems();
    } else {
      itemWonKey = ''; itemWonN = 0;
    }

    if (starsWon > prev) { starsOf[stageNo] = starsWon; saveStars(); }
    coinBalance += coinsWon;
    saveCoins();
    if (stageNo + 1 > maxStage) { maxStage = stageNo + 1; saveStage(); }

    /* 라운드 마일스톤 — 새 캐릭터 해금 */
    appearedChar = null;
    var ch = charForRound(stageNo);
    if (ch && !charSet[ch.id]) {
      charSet[ch.id] = 1;
      saveChars();
      appearedChar = ch;
      /* 해금 축포 */
      for (var k = 0; k < 26; k++) { confetti(); confetti(); }
    }

    modalT0 = nowMs;
    if (stageNo === TOTAL_ROUNDS) {
      modal = 'final';
      sfxClear();
      for (var f = 0; f < 60; f++) confetti();
      for (var g = 0; g < 3; g++) {
        waves.push({ x: rnd(W * 0.2, W * 0.8), y: rnd(H * 0.2, H * 0.6), r: R, r1: R * 9, t: 0, dur: 1.1, color: '#FFD75E' });
      }
      flash = Math.max(flash, 0.34);
      return;
    }

    modal = 'clear';
    sfxClear();
    for (var i = 0; i < 30; i++) confetti();
    flash = Math.max(flash, 0.22);
  }

  function failStage() {
    state = 'fail';
    modal = 'fail';
    modalT0 = nowMs;
    dragging = false;
    chain = []; chainType = -1;
    armedItem = null;
    timeLeft = 0;
    movesLeft = 0;
    lastMoves = -1;
    endTimer = 0;
    feverLeft = 0;
    feverGauge = 0;
    sfxOver();
  }

  function endSandbox() {
    state = 'over';
    modal = 'over';
    modalT0 = nowMs;
    dragging = false;
    chain = []; chainType = -1;
    timeLeft = 0;
    feverLeft = 0;
    feverGauge = 0;

    var isRecord = score > best && score > 0;
    if (score > best) {
      best = score;
      store(BEST_KEY, String(best));
    }
    endSandbox.isRecord = isRecord;
    sfxOver();
  }

  function nextRound() {
    var n = stageNo + 1;
    if (n > TOTAL_ROUNDS) { n = TOTAL_ROUNDS; }
    if (n > maxStage) { maxStage = n; saveStage(); }
    startStage(n);
  }

  function retryRound() {
    if (MODE === 'stage') startStage(stageNo);
    else startSandbox();
  }

  function openPause() {
    if (state !== 'play' || modal !== null || finishing) return;
    paused = true;
    modal = 'pause';
    modalT0 = nowMs;
    dragging = false;
    chain = []; chainType = -1;
    sfxClick();
  }
  function closePause() {
    if (modal !== 'pause') return;
    modal = null;
    paused = false;
    lastFrame = 0;
    sfxClick();
  }

  function openAlbum() {
    if (modal === 'album') return;
    modalFrom = { state: state, modal: modal };
    if (state === 'play') paused = true;
    dragging = false;
    chain = []; chainType = -1;
    modal = 'album';
    modalT0 = nowMs;
    sfxClick();
  }
  function closeAlbum() {
    if (modal !== 'album') return;
    modal = null;
    if (state === 'play') paused = false;
    lastFrame = 0;
    sfxClick();
  }

  function openLang() {
    if (modal === 'lang') return;
    modalFrom = { state: state, modal: modal };
    if (state === 'play') paused = true;
    modal = 'lang';
    modalT0 = nowMs;
    sfxClick();
  }
  function closeLang() {
    if (modal !== 'lang') return;
    modal = null;
    if (state === 'play') paused = false;
    lastFrame = 0;
    sfxClick();
  }

  function refundBoosters() {
    if (boostBomb) { coinBalance += 50; boostBomb = false; }
    if (boostTime) { coinBalance += 40; boostTime = false; }
    saveCoins();
  }

  function toggleBoost(kind) {
    if (state !== 'intro' || MODE !== 'stage') return;
    var cost = kind === 'bomb' ? 50 : 40;
    var flag = kind === 'bomb' ? boostBomb : boostTime;
    if (!flag && coinBalance < cost) { sfxNo(); toastNotEnough(); return; }
    if (flag) {
      coinBalance += cost;
      if (kind === 'bomb') boostBomb = false; else boostTime = false;
    } else {
      coinBalance -= cost;
      if (kind === 'bomb') boostBomb = true; else boostTime = true;
    }
    saveCoins();
    sfxClick();
  }
  function toastNotEnough() {
    pushPop(t('notEnough'), W / 2, H * 0.45, '#B0446E', 20);
  }

  /* =========================================================
     16. 캔버스 UI 도구 — 히트 영역 · 스프링 버튼 · 아이콘 · 그라디언트
     ========================================================= */
  var nowMs = 0;
  var hits = [];
  var btnSt = {};
  var activePress = null;
  var uiTx = { active: false, mu: 1, ox: 0, oy: 0 };
  var bgMenuCv = document.createElement('canvas');
  var bgPlayCv = document.createElement('canvas');
  var bokeh = [];
  var glowSprites = {};

  var uiOff = { x: 0, y: 0 };
  function addHitRect(id, x, y, w, h) {
    if (uiTx.active) {
      hits.push({ id: id, kind: 'rect', x: uiTx.ox + x * uiTx.mu, y: uiTx.oy + y * uiTx.mu, w: w * uiTx.mu, h: h * uiTx.mu });
    } else hits.push({ id: id, kind: 'rect', x: x + uiOff.x, y: y + uiOff.y, w: w, h: h });
  }
  function addHitCircle(id, x, y, r) {
    if (uiTx.active) hits.push({ id: id, kind: 'circle', x: uiTx.ox + x * uiTx.mu, y: uiTx.oy + y * uiTx.mu, r: r * uiTx.mu });
    else hits.push({ id: id, kind: 'circle', x: x + uiOff.x, y: y + uiOff.y, r: r });
  }
  /* v42: scaled menu also keeps at least minCss pixels of touch target */
  function addHitRectMin(id, x, y, w, h, minCss) {
    if (uiTx.active && uiTx.mu > 0) {
      var md = minCss / uiTx.mu;
      if (h < md) { y -= (md - h) / 2; h = md; }
      if (w < md) { x -= (md - w) / 2; w = md; }
    }
    addHitRect(id, x, y, w, h);
  }
  function addHitCircleMin(id, x, y, r, minCss) {
    var rr = r;
    if (uiTx.active && uiTx.mu > 0) rr = Math.max(r, (minCss / 2) / uiTx.mu);
    addHitCircle(id, x, y, rr);
  }
  function hitAt(x, y) {
    for (var i = hits.length - 1; i >= 0; i--) {
      var h = hits[i];
      if (h.kind === 'circle') { if (Math.hypot(x - h.x, y - h.y) <= h.r) return h; }
      else if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
    }
    return null;
  }
  function bst(id) {
    return btnSt[id] || (btnSt[id] = { p: 0, v: 0, target: 0 });
  }
  function stepButtons(dt) {
    for (var k in btnSt) {
      var s = btnSt[k];
      s.v += (s.target - s.p) * 320 * dt;
      s.v *= Math.exp(-13 * dt);
      s.p += s.v * dt;
    }
  }
  function releaseAllButtons() {
    for (var k in btnSt) btnSt[k].target = 0;
  }

  function makeGlowSprite(rgb) {
    var c = document.createElement('canvas');
    c.width = 96; c.height = 96;
    var g = c.getContext('2d');
    var rg = g.createRadialGradient(48, 48, 0, 48, 48, 48);
    rg.addColorStop(0, 'rgba(' + rgb + ',1)');
    rg.addColorStop(0.45, 'rgba(' + rgb + ',.42)');
    rg.addColorStop(1, 'rgba(' + rgb + ',0)');
    g.fillStyle = rg;
    g.fillRect(0, 0, 96, 96);
    return c;
  }
  function initSprites() {
    glowSprites.warm = makeGlowSprite('255,226,180');
    glowSprites.pink = makeGlowSprite('255,170,205');
    glowSprites.gold = makeGlowSprite('255,214,120');
    glowSprites.white = makeGlowSprite('255,248,240');
    glowSprites.ice = makeGlowSprite('150,210,255');
    bokeh = [];
    for (var i = 0; i < 26; i++) {
      bokeh.push({
        x: Math.random(), y: Math.random(), r: rnd(10, 46), sp: rnd(0.004, 0.014),
        ph: rnd(0, TAU), a: rnd(0.05, 0.16), kind: i % 3 === 0 ? 'gold' : (i % 3 === 1 ? 'warm' : 'pink')
      });
    }
  }

  function drawSparkle(g, x, y, r, color, alpha, rot) {
    g.save();
    g.translate(x, y);
    g.rotate(rot || 0);
    g.globalAlpha = alpha;
    g.fillStyle = color;
    g.beginPath();
    g.moveTo(0, -r);
    g.quadraticCurveTo(r * 0.16, -r * 0.16, r, 0);
    g.quadraticCurveTo(r * 0.16, r * 0.16, 0, r);
    g.quadraticCurveTo(-r * 0.16, r * 0.16, -r, 0);
    g.quadraticCurveTo(-r * 0.16, -r * 0.16, 0, -r);
    g.fill();
    g.restore();
  }

  /* 벨벳 배경 굽기 — 블러시 핑크 · 장미빛 벨벳 주름 · 펄 글로우 · 비네트 */
  function bakeBgCanvas(dark) {
    var c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(VW * VDPR));
    c.height = Math.max(1, Math.round(VH * VDPR));
    var g = c.getContext('2d');
    g.setTransform(VDPR, 0, 0, VDPR, 0, 0);

    /* v42 타이틀 배경 — 승인 시안의 벨벳 더스티로즈 → 플럼 그라디언트 */
    if (!dark) {
      var mb = g.createLinearGradient(0, 0, 0, VH);
      mb.addColorStop(0, '#C4739A');
      mb.addColorStop(0.20, '#AA567F');
      mb.addColorStop(0.42, '#853360');
      mb.addColorStop(0.64, '#5A183C');
      mb.addColorStop(0.82, '#38102A');
      mb.addColorStop(1, '#2B0819');
      g.fillStyle = mb; g.fillRect(0, 0, VW, VH);
      var mh = g.createRadialGradient(VW * 0.18, VH * 0.06, 4, VW * 0.18, VH * 0.06, VW * 0.62);
      mh.addColorStop(0, 'rgba(255,196,220,.24)'); mh.addColorStop(1, 'rgba(255,196,220,0)');
      g.fillStyle = mh; g.fillRect(0, 0, VW, VH);
      var ms = g.createRadialGradient(VW * 0.86, VH * 0.58, 4, VW * 0.86, VH * 0.58, VW * 0.72);
      ms.addColorStop(0, 'rgba(30,4,20,.42)'); ms.addColorStop(1, 'rgba(30,4,20,0)');
      g.fillStyle = ms; g.fillRect(0, 0, VW, VH);
      var md2 = g.createLinearGradient(0, 0, 0, VH);
      md2.addColorStop(0, 'rgba(255,205,225,.08)');
      md2.addColorStop(0.18, 'rgba(255,205,225,0)');
      md2.addColorStop(1, 'rgba(18,3,12,.42)');
      g.fillStyle = md2; g.fillRect(0, 0, VW, VH);
      g.save();
      for (var mq = 0; mq < 520; mq++) {
        g.globalAlpha = Math.random() * 0.035;
        g.fillStyle = Math.random() < 0.5 ? '#FFFFFF' : '#2A0616';
        g.fillRect(Math.random() * VW, Math.random() * VH, 1.2, 1.2);
      }
      g.restore();
      var mv = g.createRadialGradient(VW / 2, VH * 0.46, Math.min(VW, VH) * 0.36, VW / 2, VH * 0.5, Math.max(VW, VH) * 0.82);
      mv.addColorStop(0, 'rgba(20,3,12,0)'); mv.addColorStop(1, 'rgba(20,3,12,.46)');
      g.fillStyle = mv; g.fillRect(0, 0, VW, VH);
      return c;
    }

    var base = g.createLinearGradient(0, 0, 0, VH);
    if (dark) {
      base.addColorStop(0, '#4E1631');
      base.addColorStop(0.42, '#6E2143');
      base.addColorStop(0.8, '#40112A');
      base.addColorStop(1, '#26081A');
    } else {
      base.addColorStop(0, '#732247');
      base.addColorStop(0.36, '#9A3360');
      base.addColorStop(0.72, '#6B1F42');
      base.addColorStop(1, '#33101F');
    }
    g.fillStyle = base;
    g.fillRect(0, 0, VW, VH);

    /* 위쪽 펄 글로우 — 메뉴 히어로 뒤에서 퍼지는 분홍빛 크림 */
    var gy = dark ? VH * 0.08 : VH * 0.185;
    var rg = g.createRadialGradient(VW * 0.5, gy, 8, VW * 0.5, gy, VH * 0.62);
    rg.addColorStop(0, dark ? 'rgba(255,206,224,.55)' : 'rgba(255,232,238,.96)');
    rg.addColorStop(0.18, dark ? 'rgba(255,170,200,.30)' : 'rgba(255,200,216,.66)');
    rg.addColorStop(0.5, dark ? 'rgba(220,110,150,.12)' : 'rgba(232,124,160,.30)');
    rg.addColorStop(1, 'rgba(120,30,70,0)');
    g.fillStyle = rg;
    g.fillRect(0, 0, VW, VH);

    /* 벨벳 주름 — 아주 옅은 곡선 띠 3겹 */
    for (var i = 0; i < 3; i++) {
      g.save();
      g.globalAlpha = 0.055 + i * 0.012;
      g.strokeStyle = i % 2 ? '#FFD9E4' : '#2A0616';
      g.lineWidth = 46 + i * 14;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(-40, VH * (0.42 + i * 0.2));
      g.bezierCurveTo(VW * 0.3, VH * (0.3 + i * 0.2), VW * 0.7, VH * (0.62 + i * 0.18), VW + 40, VH * (0.5 + i * 0.2));
      g.stroke();
      g.restore();
    }

    /* 미세 입자 — 종이/벨벳 질감 */
    g.save();
    for (var k = 0; k < 900; k++) {
      g.globalAlpha = Math.random() * 0.045;
      g.fillStyle = Math.random() < 0.5 ? '#FFFFFF' : '#2A0616';
      g.fillRect(Math.random() * VW, Math.random() * VH, 1.2, 1.2);
    }
    g.restore();

    /* 비네트 */
    var vg = g.createRadialGradient(VW / 2, VH * 0.46, Math.min(VW, VH) * 0.32, VW / 2, VH * 0.5, Math.max(VW, VH) * 0.78);
    vg.addColorStop(0, 'rgba(20,3,12,0)');
    vg.addColorStop(1, 'rgba(20,3,12,.62)');
    g.fillStyle = vg;
    g.fillRect(0, 0, VW, VH);
    return c;
  }
  function bakeBackgrounds() {
    bgMenuCv = bakeBgCanvas(false);
    bgPlayCv = bakeBgCanvas(true);
  }

  function drawBackdrop(g, now, dark) {
    g.drawImage(dark ? bgPlayCv : bgMenuCv, 0, 0, VW, VH);
    /* 떠다니는 보케 */
    var span = VH + 120;
    for (var i = 0; i < bokeh.length; i++) {
      var p = bokeh[i];
      var yy = ((p.y * span - now * p.sp * 0.06) % span + span) % span - 60;
      var xx = p.x * VW + Math.sin(now * 0.00035 + p.ph) * 16;
      var a = p.a * (0.65 + 0.35 * Math.sin(now * 0.0011 + p.ph * 2));
      var sp = glowSprites[p.kind] || glowSprites.warm;
      g.save();
      g.globalAlpha = a;
      g.drawImage(sp, xx - p.r, yy - p.r, p.r * 2, p.r * 2);
      g.restore();
    }
    /* 반짝이 몇 점 */
    for (var s = 0; s < 7; s++) {
      var tx = ((s * 137.5 + 40) % VW);
      var ty = ((s * 211.3 + 90) % (VH * 0.8));
      var tw = 0.5 + 0.5 * Math.sin(now * 0.0016 + s * 1.7);
      drawSparkle(g, tx, ty, 4 + (s % 3) * 2, '#FFF4DC', (dark ? 0.18 : 0.3) * tw, now * 0.0004 + s);
    }
  }

  /* 금빛 글자 — 세로 그라디언트 + 부드러운 그림자 */
  function goldFill(g, y0, y1) {
    var gr = g.createLinearGradient(0, y0, 0, y1);
    gr.addColorStop(0, '#FFF8E2');
    gr.addColorStop(0.42, '#FFDF9A');
    gr.addColorStop(0.78, '#EBA94E');
    gr.addColorStop(1, '#C97E35');
    return gr;
  }
  function label(g, text, x, y, font, fill, align, baseline, maxW) {
    g.font = font;
    g.textAlign = align || 'left';
    g.textBaseline = baseline || 'alphabetic';
    g.fillStyle = fill;
    if (maxW) g.fillText(text, x, y, maxW); else g.fillText(text, x, y);
  }
  function spaced(g, text, x, y, font, fill, spacing, align) {
    g.save();
    g.font = font; g.fillStyle = fill; g.textBaseline = 'middle';
    var total = 0, i;
    for (i = 0; i < text.length; i++) total += g.measureText(text[i]).width + spacing;
    total -= spacing;
    var cx = align === 'center' ? x - total / 2 : align === 'right' ? x - total : x;
    g.textAlign = 'left';
    for (i = 0; i < text.length; i++) { g.fillText(text[i], cx, y); cx += g.measureText(text[i]).width + spacing; }
    g.restore();
  }

  /* ---------- 아이콘 (모두 캔버스 벡터 — 이모지 없음) ---------- */
  function icoStar(g, cx, cy, r, fill, stroke, lw) {
    g.beginPath();
    for (var i = 0; i < 10; i++) {
      var rr = (i % 2 === 0) ? r : r * 0.46;
      var a = -Math.PI / 2 + i * Math.PI / 5;
      var x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr;
      if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.closePath();
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 1.2; g.lineJoin = 'round'; g.stroke(); }
  }
  function icoSnow(g, cx, cy, s, color, lw) {
    g.save();
    g.strokeStyle = color; g.lineWidth = lw || 1.8; g.lineCap = 'round';
    for (var i = 0; i < 6; i++) {
      var a = i * Math.PI / 3;
      var dx = Math.cos(a), dy = Math.sin(a);
      g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + dx * s, cy + dy * s); g.stroke();
      var bx = cx + dx * s * 0.6, by = cy + dy * s * 0.6;
      for (var k = -1; k <= 1; k += 2) {
        var a2 = a + k * 0.72;
        g.beginPath(); g.moveTo(bx, by); g.lineTo(bx + Math.cos(a2) * s * 0.34, by + Math.sin(a2) * s * 0.34); g.stroke();
      }
    }
    g.restore();
  }
  function icoFlame(g, cx, cy, s, c1, c2) {
    g.save();
    g.beginPath();
    g.moveTo(cx, cy - s);
    g.bezierCurveTo(cx + s * 0.9, cy - s * 0.2, cx + s * 0.75, cy + s * 0.85, cx, cy + s * 0.9);
    g.bezierCurveTo(cx - s * 0.75, cy + s * 0.85, cx - s * 0.9, cy - s * 0.2, cx, cy - s);
    g.closePath();
    g.fillStyle = c1; g.fill();
    g.beginPath();
    g.moveTo(cx, cy - s * 0.25);
    g.bezierCurveTo(cx + s * 0.45, cy + s * 0.15, cx + s * 0.35, cy + s * 0.7, cx, cy + s * 0.72);
    g.bezierCurveTo(cx - s * 0.35, cy + s * 0.7, cx - s * 0.45, cy + s * 0.15, cx, cy - s * 0.25);
    g.fillStyle = c2; g.fill();
    g.restore();
  }
  function icoLock(g, cx, cy, s, color) {
    g.save();
    g.strokeStyle = color; g.fillStyle = color; g.lineWidth = Math.max(1.6, s * 0.16); g.lineCap = 'round';
    g.beginPath(); g.arc(cx, cy - s * 0.16, s * 0.34, Math.PI, 0); g.stroke();
    rrect(g, cx - s * 0.5, cy - s * 0.12, s, s * 0.7, s * 0.18); g.fill();
    g.restore();
  }
  function icoCheck(g, cx, cy, s, color, lw) {
    g.save();
    g.strokeStyle = color; g.lineWidth = lw || 2.6; g.lineCap = 'round'; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(cx - s * 0.5, cy + s * 0.02); g.lineTo(cx - s * 0.12, cy + s * 0.4); g.lineTo(cx + s * 0.55, cy - s * 0.38); g.stroke();
    g.restore();
  }
  function icoPause(g, cx, cy, s, color) {
    g.fillStyle = color;
    rrect(g, cx - s * 0.42, cy - s * 0.5, s * 0.3, s, s * 0.12); g.fill();
    rrect(g, cx + s * 0.12, cy - s * 0.5, s * 0.3, s, s * 0.12); g.fill();
  }
  function icoPlay(g, cx, cy, s, color) {
    g.fillStyle = color;
    g.beginPath();
    g.moveTo(cx - s * 0.36, cy - s * 0.5);
    g.lineTo(cx + s * 0.52, cy);
    g.lineTo(cx - s * 0.36, cy + s * 0.5);
    g.closePath();
    g.fill();
  }
  function icoSound(g, cx, cy, s, color, off) {
    g.save();
    g.fillStyle = color; g.strokeStyle = color; g.lineWidth = Math.max(1.6, s * 0.14); g.lineCap = 'round';
    g.beginPath();
    g.moveTo(cx - s * 0.62, cy - s * 0.2); g.lineTo(cx - s * 0.3, cy - s * 0.2);
    g.lineTo(cx + s * 0.06, cy - s * 0.52); g.lineTo(cx + s * 0.06, cy + s * 0.52);
    g.lineTo(cx - s * 0.3, cy + s * 0.2); g.lineTo(cx - s * 0.62, cy + s * 0.2);
    g.closePath(); g.fill();
    if (off) {
      g.beginPath(); g.moveTo(cx + s * 0.28, cy - s * 0.28); g.lineTo(cx + s * 0.76, cy + s * 0.28);
      g.moveTo(cx + s * 0.76, cy - s * 0.28); g.lineTo(cx + s * 0.28, cy + s * 0.28); g.stroke();
    } else {
      g.beginPath(); g.arc(cx + s * 0.1, cy, s * 0.36, -0.85, 0.85); g.stroke();
      g.beginPath(); g.arc(cx + s * 0.1, cy, s * 0.64, -0.8, 0.8); g.stroke();
    }
    g.restore();
  }
  function icoGlobe(g, cx, cy, s, color) {
    g.save();
    g.strokeStyle = color; g.lineWidth = Math.max(1.6, s * 0.13); g.fillStyle = 'none';
    g.beginPath(); g.arc(cx, cy, s * 0.58, 0, TAU); g.stroke();
    g.beginPath(); g.ellipse(cx, cy, s * 0.26, s * 0.58, 0, 0, TAU); g.stroke();
    g.beginPath(); g.moveTo(cx - s * 0.56, cy); g.lineTo(cx + s * 0.56, cy); g.stroke();
    g.beginPath(); g.moveTo(cx - s * 0.46, cy - s * 0.3); g.lineTo(cx + s * 0.46, cy - s * 0.3); g.stroke();
    g.beginPath(); g.moveTo(cx - s * 0.46, cy + s * 0.3); g.lineTo(cx + s * 0.46, cy + s * 0.3); g.stroke();
    g.restore();
  }
  function icoCoin(g, cx, cy, r) {
    g.save();
    var gr = g.createRadialGradient(cx - r * 0.3, cy - r * 0.35, r * 0.1, cx, cy, r);
    gr.addColorStop(0, '#FFF6CF'); gr.addColorStop(0.55, '#FFD469'); gr.addColorStop(1, '#C9862B');
    g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(255,248,220,.9)'; g.lineWidth = Math.max(1, r * 0.14);
    g.beginPath(); g.arc(cx, cy, r * 0.98, 0, TAU); g.stroke();
    g.strokeStyle = 'rgba(150,90,25,.65)'; g.lineWidth = Math.max(1, r * 0.12);
    g.beginPath(); g.arc(cx, cy, r * 0.68, 0, TAU); g.stroke();
    g.fillStyle = 'rgba(150,90,25,.75)';
    g.beginPath(); g.arc(cx, cy, r * 0.24, 0, TAU); g.fill();
    g.restore();
  }
  function icoHammer(g, cx, cy, s, color) {
    g.save();
    g.translate(cx, cy); g.rotate(-0.72);
    g.fillStyle = color;
    rrect(g, -s * 0.5, -s * 0.16, s * 1.0, s * 0.34, s * 0.12); g.fill();
    rrect(g, -s * 0.1, -s * 0.12, s * 0.2, s * 0.85, s * 0.1); g.fill();
    g.restore();
  }
  function icoShuffle(g, cx, cy, s, color) {
    g.save();
    g.strokeStyle = color; g.lineWidth = Math.max(1.8, s * 0.15); g.lineCap = 'round'; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(cx - s * 0.6, cy - s * 0.34); g.bezierCurveTo(cx - s * 0.1, cy - s * 0.34, cx - s * 0.1, cy + s * 0.34, cx + s * 0.44, cy + s * 0.34); g.stroke();
    g.beginPath(); g.moveTo(cx - s * 0.6, cy + s * 0.34); g.bezierCurveTo(cx - s * 0.1, cy + s * 0.34, cx - s * 0.1, cy - s * 0.34, cx + s * 0.44, cy - s * 0.34); g.stroke();
    g.beginPath(); g.moveTo(cx + s * 0.3, cy - s * 0.58); g.lineTo(cx + s * 0.58, cy - s * 0.34); g.lineTo(cx + s * 0.3, cy - s * 0.1); g.stroke();
    g.beginPath(); g.moveTo(cx + s * 0.3, cy + s * 0.1); g.lineTo(cx + s * 0.58, cy + s * 0.34); g.lineTo(cx + s * 0.3, cy + s * 0.58); g.stroke();
    g.restore();
  }
  function icoArrow(g, cx, cy, s, color) {
    g.save();
    g.strokeStyle = color; g.lineWidth = Math.max(2, s * 0.2); g.lineCap = 'round'; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(cx - s * 0.5, cy); g.lineTo(cx + s * 0.5, cy);
    g.moveTo(cx + s * 0.1, cy - s * 0.4); g.lineTo(cx + s * 0.5, cy); g.lineTo(cx + s * 0.1, cy + s * 0.4);
    g.stroke();
    g.restore();
  }
  function icoClose(g, cx, cy, s, color) {
    g.save();
    g.strokeStyle = color; g.lineWidth = Math.max(2, s * 0.2); g.lineCap = 'round';
    g.beginPath();
    g.moveTo(cx - s * 0.4, cy - s * 0.4); g.lineTo(cx + s * 0.4, cy + s * 0.4);
    g.moveTo(cx + s * 0.4, cy - s * 0.4); g.lineTo(cx - s * 0.4, cy + s * 0.4);
    g.stroke();
    g.restore();
  }

  /* 원형 아이콘 버튼 — 유리 알약 위에 아이콘 */
  function drawRoundIconButton(g, id, cx, cy, r, iconName, opt) {
    opt = opt || {};
    var st = bst(id);
    var p = clamp(st.p, -0.5, 1.2);
    g.save();
    g.translate(cx, cy);
    g.scale(1 - 0.1 * p, 1 - 0.1 * p);
    g.save();
    g.shadowColor = 'rgba(20,4,12,.5)'; g.shadowBlur = 10; g.shadowOffsetY = 4;
    g.fillStyle = 'rgba(60,15,35,.72)';
    g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill();
    g.restore();
    var rg = g.createLinearGradient(0, -r, 0, r);
    rg.addColorStop(0, 'rgba(255,238,244,.28)'); rg.addColorStop(0.5, 'rgba(255,200,220,.10)'); rg.addColorStop(1, 'rgba(60,15,35,.15)');
    g.fillStyle = rg;
    g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill();
    g.strokeStyle = opt.on ? '#FFD98A' : 'rgba(255,220,180,.65)';
    g.lineWidth = opt.on ? 2 : 1.4;
    g.beginPath(); g.arc(0, 0, r - 0.7, 0, TAU); g.stroke();
    g.restore();
    g.save();
    g.translate(cx, cy);
    g.scale(1 - 0.1 * p, 1 - 0.1 * p);
    if (iconName === 'sound') icoSound(g, 0, 0, r * 0.55, opt.off ? 'rgba(255,220,230,.7)' : '#FFF3E0', opt.off);
    else if (iconName === 'globe') icoGlobe(g, 0, 0, r * 0.62, '#FFF3E0');
    else if (iconName === 'pause') icoPause(g, 0, 0, r * 0.5, '#FFF3E0');
    else if (iconName === 'close') icoClose(g, 0, 0, r * 0.5, '#FFF3E0');
    g.restore();
    addHitCircleMin(id, cx, cy, r + 6, 44);
  }

  /* 3D 금빛/장미/고스트 버튼 — 누르면 스프링으로 찌그러졌다 튀어 오른다 */
  function drawButton(g, o) {
    var st = bst(o.id);
    var p = clamp(st.p, -0.5, 1.3);
    var sc = 1 - 0.06 * p;
    var cx = o.x + o.w / 2, cy = o.y + o.h / 2;
    g.save();
    g.translate(cx, cy + o.h * 0.03 * clamp(p, 0, 1));
    g.scale(sc, sc);
    g.translate(-cx, -cy);
    var x = o.x, y = o.y, w = o.w, h = o.h;
    var r = o.r != null ? o.r : h / 2;
    var dis = !!o.disabled;

    if (o.style === 'gold') {
      g.save();
      g.shadowColor = 'rgba(25,4,14,.55)'; g.shadowBlur = 16; g.shadowOffsetY = 7;
      g.fillStyle = '#8E521C'; rrect(g, x, y + 5, w, h, r); g.fill();
      g.restore();
      var dg = g.createLinearGradient(0, y + 5, 0, y + h + 6);
      dg.addColorStop(0, '#C57B30'); dg.addColorStop(1, '#7E4717');
      g.fillStyle = dg; rrect(g, x, y + 4, w, h, r); g.fill();
      var fg = g.createLinearGradient(0, y, 0, y + h);
      fg.addColorStop(0, '#FFF4D4'); fg.addColorStop(0.30, '#F8D895'); fg.addColorStop(0.66, '#EAB661'); fg.addColorStop(1, '#D1953E');
      g.fillStyle = fg; rrect(g, x, y, w, h, r); g.fill();
      g.save(); rrect(g, x, y, w, h, r); g.clip();
      var gg = g.createLinearGradient(0, y, 0, y + h * 0.5);
      gg.addColorStop(0, 'rgba(255,255,255,.78)'); gg.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gg; rrect(g, x + 5, y + 2, w - 10, h * 0.46, Math.max(2, r - 4)); g.fill();
      g.restore();
      g.lineWidth = 1.6; g.strokeStyle = 'rgba(255,248,220,.92)'; rrect(g, x + 0.8, y + 0.8, w - 1.6, h - 1.6, r); g.stroke();
      if (o.sub) {
        label(g, o.label, cx, cy - 2, '800 ' + Math.round(o.size || h * 0.34) + 'px ' + FONT, '#4A1B26', 'center', 'middle');
        spaced(g, o.sub, cx, cy + h * 0.27, '700 ' + Math.max(9, Math.round(h * 0.155)) + 'px ' + FONT, 'rgba(90,40,25,.82)', 1.4, 'center');
      } else if (o.play) {
        var fs = Math.round(o.size || h * 0.4);
        var playFont = '800 ' + fs + 'px ' + FONT;
        g.save(); g.font = playFont;
        var pltxt = o.label, plw = g.measureText(pltxt).width;
        g.restore();
        var ptotal = 15 + 10 + plw;
        var psx = cx - ptotal / 2;
        icoPlay(g, psx + 7.5, cy, 16, '#35170A');
        label(g, pltxt, psx + 25, cy + 1, playFont, '#35170A', 'left', 'middle');
      } else {
        label(g, o.label, cx, cy + 1, '800 ' + Math.round(o.size || h * 0.4) + 'px ' + FONT, '#4A1B26', 'center', 'middle');
      }
    } else if (o.style === 'rose') {
      g.save();
      g.shadowColor = 'rgba(25,4,14,.5)'; g.shadowBlur = 14; g.shadowOffsetY = 6;
      g.fillStyle = '#8C2350'; rrect(g, x, y + 4, w, h, r); g.fill();
      g.restore();
      var rg2 = g.createLinearGradient(0, y, 0, y + h);
      rg2.addColorStop(0, '#FFB1CE'); rg2.addColorStop(0.45, '#F0679B'); rg2.addColorStop(1, '#C33F76');
      g.fillStyle = rg2; rrect(g, x, y, w, h, r); g.fill();
      g.save(); rrect(g, x, y, w, h, r); g.clip();
      var gg2 = g.createLinearGradient(0, y, 0, y + h * 0.5);
      gg2.addColorStop(0, 'rgba(255,255,255,.55)'); gg2.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gg2; rrect(g, x + 5, y + 2, w - 10, h * 0.46, Math.max(2, r - 4)); g.fill();
      g.restore();
      g.lineWidth = 1.5; g.strokeStyle = 'rgba(255,235,242,.85)'; rrect(g, x + 0.8, y + 0.8, w - 1.6, h - 1.6, r); g.stroke();
      label(g, o.label, cx, cy + 1, '800 ' + Math.round(o.size || h * 0.38) + 'px ' + FONT, '#FFF8F2', 'center', 'middle');
    } else if (o.style === 'ghost') {
      g.save();
      g.fillStyle = 'rgba(48,12,30,.6)';
      rrect(g, x, y, w, h, r); g.fill();
      var gl = g.createLinearGradient(0, y, 0, y + h);
      gl.addColorStop(0, 'rgba(255,232,240,.16)'); gl.addColorStop(1, 'rgba(255,232,240,.02)');
      g.fillStyle = gl; rrect(g, x, y, w, h, r); g.fill();
      g.lineWidth = 1.4; g.strokeStyle = o.on ? '#FFD98A' : 'rgba(255,214,170,.55)';
      rrect(g, x + 0.7, y + 0.7, w - 1.4, h - 1.4, r); g.stroke();
      g.restore();
      label(g, o.label, cx, cy + 1, '700 ' + Math.round(o.size || h * 0.4) + 'px ' + FONT, o.on ? '#FFE6A6' : '#FFF1E4', 'center', 'middle');
    } else if (o.style === 'link') {
      label(g, o.label, cx, cy + 1, '600 ' + Math.round(o.size || 14) + 'px ' + FONT, 'rgba(255,224,210,.82)', 'center', 'middle');
    }
    if (dis) {
      g.fillStyle = 'rgba(30,6,18,.45)';
      rrect(g, x, y, w, h, r); g.fill();
    }
    g.restore();
    if (!dis) addHitRect(o.id, x - 2, y - 2, w + 4, h + 4);
  }

  /* ---------- 캐릭터 메달리온 ---------- */
  function drawMedallion(g, cx, cy, r, char, unlocked, opt) {
    opt = opt || {};
    g.save();
    /* 펄 접시 */
    var pg = g.createRadialGradient(cx - r * 0.3, cy - r * 0.35, r * 0.1, cx, cy, r);
    pg.addColorStop(0, '#FFF8F1');
    pg.addColorStop(0.7, '#FFE3EB');
    pg.addColorStop(1, '#F3BCCF');
    g.fillStyle = pg;
    g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fill();
    /* 캐릭터 */
    g.save();
    g.beginPath(); g.arc(cx, cy, r - 0.5, 0, TAU); g.clip();
    var img = char ? charImgs[char.id] : null;
    if (img && img.complete && img.naturalWidth) {
      g.globalAlpha = unlocked ? 1 : 0.2;
      g.drawImage(img, cx - r, cy - r, r * 2, r * 2);
      if (!unlocked) {
        g.globalAlpha = 1;
        g.fillStyle = 'rgba(46,10,26,.55)';
        g.fillRect(cx - r, cy - r, r * 2, r * 2);
      }
    } else if (unlocked) {
      g.fillStyle = '#FF9CC5';
      g.beginPath(); g.arc(cx, cy, r * 0.6, 0, TAU); g.fill();
    }
    g.restore();
    /* 테두리 */
    if (unlocked) {
      g.save();
      g.shadowColor = 'rgba(255,205,130,.9)'; g.shadowBlur = opt.glow || 8;
      var ring = g.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
      ring.addColorStop(0, '#FFF1C8'); ring.addColorStop(0.5, '#E7A487'); ring.addColorStop(1, '#C57B30');
      g.strokeStyle = ring; g.lineWidth = Math.max(1.8, r * 0.07);
      g.beginPath(); g.arc(cx, cy, r - 0.6, 0, TAU); g.stroke();
      g.restore();
    } else {
      g.strokeStyle = 'rgba(255,214,170,.35)'; g.lineWidth = Math.max(1.2, r * 0.05);
      g.beginPath(); g.arc(cx, cy, r - 0.6, 0, TAU); g.stroke();
      icoLock(g, cx, cy, r * 0.5, 'rgba(255,226,196,.85)');
    }
    g.restore();
  }

  /* =========================================================
     17. 메뉴 화면 — 벨벳 로즈 럭셔리 (설계 좌표 390×844, uiTx로 스케일)
     ========================================================= */
  var MENU_W = 390, MENU_H = 844;

  function spacedWidth(g, text, font, spacing) {
    g.save(); g.font = font;
    var w = 0;
    for (var i = 0; i < text.length; i++) w += g.measureText(text[i]).width + spacing;
    g.restore();
    return w - spacing;
  }

  function glassPanel(g, x, y, w, h, r) {
    g.save();
    rrect(g, x, y, w, h, r);
    var gr = g.createLinearGradient(0, y, 0, y + h);
    gr.addColorStop(0, 'rgba(88,27,54,.82)');
    gr.addColorStop(1, 'rgba(42,10,26,.88)');
    g.fillStyle = gr; g.fill();
    g.save(); rrect(g, x, y, w, h, r); g.clip();
    var hl = g.createLinearGradient(0, y, 0, y + Math.min(20, h * 0.5));
    hl.addColorStop(0, 'rgba(255,235,240,.20)'); hl.addColorStop(1, 'rgba(255,235,240,0)');
    g.fillStyle = hl; g.fillRect(x, y, w, Math.min(20, h * 0.5));
    g.restore();
    g.lineWidth = 1.2; g.strokeStyle = 'rgba(255,214,170,.42)';
    rrect(g, x + 0.6, y + 0.6, w - 1.2, h - 1.2, r - 0.6); g.stroke();
    g.restore();
  }

  function drawGoalIcon(g, goal, cx, cy, size) {
    var k = goal.kind;
    if (k === 'bead') {
      var im = beadImgs[goal.type];
      if (im && im.complete && im.naturalWidth) { g.drawImage(im, cx - size / 2, cy - size / 2, size, size); return; }
      g.fillStyle = (TYPES[goal.type] || TYPES[0]).color;
      g.beginPath(); g.arc(cx, cy, size * 0.42, 0, TAU); g.fill();
      return;
    }
    if (k === 'bomb') {
      drawClassicBomb(g, cx, cy + size * 0.14, size * 0.43, nowMs / 1000, 1);
      return;
    }
    if (k === 'ice') { icoSnow(g, cx, cy, size * 0.44, '#2E8FD8', size * 0.095); return; }
    if (k === 'special') { icoStar(g, cx, cy, size * 0.42, '#FF9A3D', '#B9510A', size * 0.09); return; }
    if (k === 'combo') {
      g.save(); g.font = '900 ' + Math.round(size * 0.78) + 'px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillStyle = '#C4457C'; g.fillText('×', cx, cy + 1); g.restore(); return;
    }
    if (k === 'score') { icoStar(g, cx, cy, size * 0.42, '#FFD469', '#B9510A', size * 0.09); return; }
    /* pop */
    g.save();
    var rg = g.createRadialGradient(cx - size * 0.12, cy - size * 0.14, 1, cx, cy, size * 0.42);
    rg.addColorStop(0, '#FFD3E2'); rg.addColorStop(0.6, '#FF7FAE'); rg.addColorStop(1, '#D93C7C');
    g.fillStyle = rg; g.beginPath(); g.arc(cx, cy, size * 0.4, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 1.4;
    g.beginPath(); g.arc(cx, cy, size * 0.4, 0, TAU); g.stroke();
    g.restore();
  }

  function drawBoosterChip(g, id, x, y, w, h, kind, text, cost, on) {
    var st = bst(id);
    var p = clamp(st.p, -0.5, 1.2);
    var can = on || coinBalance >= cost;
    g.save();
    g.translate(x + w / 2, y + h / 2); g.scale(1 - 0.06 * p, 1 - 0.06 * p); g.translate(-(x + w / 2), -(y + h / 2));
    rrect(g, x, y, w, h, h / 2);
    if (on) {
      var gg = g.createLinearGradient(0, y, 0, y + h);
      gg.addColorStop(0, '#FFE9B8'); gg.addColorStop(1, '#E7A050');
      g.fillStyle = gg;
    } else {
      g.fillStyle = 'rgba(48,12,30,.62)';
    }
    g.fill();
    g.lineWidth = on ? 1.8 : 1.2;
    g.strokeStyle = on ? '#FFF3C4' : 'rgba(255,214,170,.45)';
    rrect(g, x + 0.6, y + 0.6, w - 1.2, h - 1.2, h / 2); g.stroke();
    var col = on ? '#4A1B26' : (can ? '#FFF1E0' : 'rgba(255,224,206,.45)');
    var ix = x + 20, iy = y + h / 2;
    if (kind === 'bomb') {
      drawClassicBomb(g, ix, iy + 2, 8.6, nowMs / 1000, on || can ? 1 : 0.45);
    } else icoArrow(g, ix, iy, 14, col);
    label(g, text, x + 38, iy + 1, '700 11.5px ' + FONT, col, 'left', 'middle');
    icoCoin(g, x + w - 40, iy, 7);
    label(g, String(cost), x + w - 14, iy + 1, '800 11.5px ' + FONT, col, 'right', 'middle');
    g.restore();
    addHitRect(id, x, y, w, h);
  }

  function drawModalBooster(g, id, x, y, w, h, kind, text, cost, on) {
    var st = bst(id);
    var p = clamp(st.p, -0.5, 1.2);
    var can = on || coinBalance >= cost;
    g.save();
    g.translate(x + w / 2, y + h / 2); g.scale(1 - 0.06 * p, 1 - 0.06 * p); g.translate(-(x + w / 2), -(y + h / 2));
    rrect(g, x, y, w, h, h / 2);
    if (on) {
      var gg = g.createLinearGradient(0, y, 0, y + h);
      gg.addColorStop(0, '#FFE9B8'); gg.addColorStop(1, '#E7A050');
      g.fillStyle = gg;
    } else g.fillStyle = 'rgba(48,12,30,.62)';
    g.fill();
    g.lineWidth = on ? 1.8 : 1.2;
    g.strokeStyle = on ? '#FFF3C4' : 'rgba(255,214,170,.45)';
    rrect(g, x + 0.6, y + 0.6, w - 1.2, h - 1.2, h / 2); g.stroke();
    var col = on ? '#4A1B26' : (can ? '#FFF1E0' : 'rgba(255,224,206,.45)');
    var ix = x + 18, iy = y + h / 2;
    if (kind === 'bomb') drawClassicBomb(g, ix, iy + 2, 8.2, nowMs / 1000, on || can ? 1 : 0.45);
    else icoArrow(g, ix, iy, 13, col);
    label(g, text, x + 33, iy + 1, '700 10.5px ' + FONT, col, 'left', 'middle', Math.max(20, w - 33 - 38));
    icoCoin(g, x + w - 35, iy, 6.5);
    label(g, String(cost), x + w - 11, iy + 1, '800 10.5px ' + FONT, col, 'right', 'middle');
    g.restore();
    addHitRect(id, x, y, w, h);
  }

  var LANG_SHORT = { ko: 'KO', en: 'EN', ja: 'JA', zh: 'ZH', 'zh-tw': 'TW', es: 'ES', fr: 'FR', de: 'DE', pt: 'PT', ru: 'RU', id: 'ID', vi: 'VI' };

  function drawTitleDiamond(g, x, y, r, fill) {
    g.save(); g.translate(x, y); g.rotate(Math.PI / 4); g.fillStyle = fill; g.fillRect(-r, -r, r * 2, r * 2); g.restore();
  }

  function drawTitleRule(g, x1, x2, y, leftToRight) {
    var gr = g.createLinearGradient(x1, y, x2, y);
    if (leftToRight) { gr.addColorStop(0, 'rgba(242,213,164,0)'); gr.addColorStop(1, 'rgba(242,213,164,.8)'); }
    else { gr.addColorStop(0, 'rgba(242,213,164,.8)'); gr.addColorStop(1, 'rgba(242,213,164,0)'); }
    g.save(); g.strokeStyle = gr; g.lineWidth = 1; g.beginPath(); g.moveTo(x1, y); g.lineTo(x2, y); g.stroke(); g.restore();
  }

  function drawTitleTopbar(g) {
    /* 왼쪽 언어 알약 — KO ⌄ */
    var code = LANG_SHORT[LANG] || String(LANG).toUpperCase().slice(0, 2);
    var stL = bst('lang'); var pL = clamp(stL.p, -0.5, 1.2); var scL = 1 - 0.05 * pL;
    g.save(); g.font = '700 12px ' + FONT; var tw = g.measureText(code).width; g.restore();
    var lw = Math.max(54, 13 + tw + 5 + 9 + 11), lx = 20, ly = 20, lh = 32;
    g.save();
    g.translate(lx + lw / 2, ly + lh / 2); g.scale(scL, scL); g.translate(-(lx + lw / 2), -(ly + lh / 2));
    g.save(); g.shadowColor = 'rgba(20,4,12,.35)'; g.shadowBlur = 8; g.shadowOffsetY = 3;
    g.fillStyle = 'rgba(43,8,25,.5)'; rrect(g, lx, ly, lw, lh, 16); g.fill(); g.restore();
    g.fillStyle = 'rgba(255,238,244,.10)'; rrect(g, lx, ly, lw, lh, 16); g.fill();
    g.lineWidth = 1.2; g.strokeStyle = 'rgba(242,213,164,.5)'; rrect(g, lx + 0.6, ly + 0.6, lw - 1.2, lh - 1.2, 15.4); g.stroke();
    label(g, code, lx + 13, ly + lh / 2 + 1, '700 12px ' + FONT, '#FFE9F0', 'left', 'middle');
    var chx = lx + lw - 11 - 9, chy = ly + lh / 2 - 2.2;
    g.strokeStyle = '#FFE9F0'; g.lineWidth = 1.5; g.lineCap = 'round'; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(chx, chy); g.lineTo(chx + 4.5, chy + 4.5); g.lineTo(chx + 9, chy); g.stroke();
    g.restore();
    addHitRectMin('lang', lx - 4, ly - 6, lw + 8, lh + 12, 44);

    /* 오른쪽 소리 버튼 */
    drawRoundIconButton(g, 'sound', 350, 36, 20, 'sound', { off: muted });

    /* 그 왼쪽에 지금 코인 잔액 칩 */
    var txt = fmt(coinBalance);
    g.save(); g.font = '800 13px ' + FONT; var cw = g.measureText(txt).width; g.restore();
    var chipW = 5 + 22 + 6 + cw + 12, chipX = 322 - chipW, chipY = 20, chipH = 32;
    g.save(); g.shadowColor = 'rgba(20,4,12,.35)'; g.shadowBlur = 8; g.shadowOffsetY = 3;
    g.fillStyle = 'rgba(43,8,25,.5)'; rrect(g, chipX, chipY, chipW, chipH, 16); g.fill(); g.restore();
    g.fillStyle = 'rgba(255,238,244,.10)'; rrect(g, chipX, chipY, chipW, chipH, 16); g.fill();
    g.lineWidth = 1.2; g.strokeStyle = 'rgba(242,213,164,.42)'; rrect(g, chipX + 0.6, chipY + 0.6, chipW - 1.2, chipH - 1.2, 15.4); g.stroke();
    var ccx = chipX + 5 + 11, ccy = chipY + chipH / 2;
    g.save();
    var cg = g.createRadialGradient(ccx - 3, ccy - 4, 1, ccx, ccy, 11);
    cg.addColorStop(0, '#FFF6D2'); cg.addColorStop(0.5, '#F2C871'); cg.addColorStop(1, '#B8782D');
    g.fillStyle = cg; g.beginPath(); g.arc(ccx, ccy, 10, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(255,240,196,.55)'; g.lineWidth = 1; g.beginPath(); g.arc(ccx, ccy, 8.1, 0, TAU); g.stroke();
    icoStar(g, ccx, ccy + 0.3, 4.3, 'rgba(122,74,18,.82)', null);
    g.restore();
    label(g, txt, chipX + 5 + 22 + 6, ccy + 1, '800 13px ' + FONT, '#FFE7B4', 'left', 'middle');
  }

  /* 승인 시안 pop.html 의 3구슬 1→2→3 리본 그림 (350×232 로컬 좌표) */
  function drawTitleCue(g, now) {
    /* 3번 구슬 뒤 폭발 글로우 + 짧은 빛살 */
    var bg = g.createRadialGradient(298, 140, 0, 298, 140, 66);
    bg.addColorStop(0, 'rgba(255,226,180,.5)'); bg.addColorStop(1, 'rgba(255,226,180,0)');
    g.fillStyle = bg; g.beginPath(); g.arc(298, 140, 66, 0, TAU); g.fill();
    var pulse = 0.84 + 0.16 * (0.5 + 0.5 * Math.sin(now / 520));
    g.save(); g.strokeStyle = '#FFDFAE'; g.lineWidth = 3; g.lineCap = 'round'; g.globalAlpha = 0.92 * pulse;
    var rays = [[298, 94, 298, 83], [271, 102, 264, 93], [325, 102, 332, 93], [248, 140, 238, 140], [348, 140, 350, 140], [272, 178, 265, 187], [324, 178, 331, 187]];
    for (var i = 0; i < rays.length; i++) { var ry = rays[i]; g.beginPath(); g.moveTo(ry[0], ry[1]); g.lineTo(ry[2], ry[3]); g.stroke(); }
    g.restore();

    /* 로즈골드 리본 — 1에서 2를 거쳐 3으로 */
    var rib = g.createLinearGradient(52, 144, 298, 144);
    rib.addColorStop(0, '#FFE9CC'); rib.addColorStop(0.5, '#F6C594'); rib.addColorStop(1, '#F0A9A0');
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = rib; g.globalAlpha = 0.62; g.lineWidth = 11;
    g.shadowColor = 'rgba(255,205,160,.9)'; g.shadowBlur = 16;
    g.beginPath(); g.moveTo(52, 144); g.lineTo(175, 54); g.lineTo(298, 144); g.stroke();
    g.shadowBlur = 0; g.globalAlpha = 1; g.lineWidth = 5.5;
    g.beginPath(); g.moveTo(52, 144); g.lineTo(175, 54); g.lineTo(298, 144); g.stroke();
    g.fillStyle = '#FFE9C8';
    g.beginPath(); g.moveTo(104.5, 101.2); g.lineTo(117.4, 96.8); g.lineTo(112, 108.4); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(228, 96.6); g.lineTo(241.2, 101.4); g.lineTo(234, 108.9); g.closePath(); g.fill();
    g.restore();

    /* 진짜 핑크 코미 구슬 3개 (char-4.webp) */
    var img = charImgs[4];
    var bubs = [[52, 144, '1', 52, 104], [175, 54, '2', 175, 14], [298, 144, '3', 298, 104]];
    for (var b = 0; b < bubs.length; b++) {
      var bx = bubs[b][0], by = bubs[b][1];
      g.save();
      g.shadowColor = 'rgba(24,3,14,.5)'; g.shadowBlur = 15; g.shadowOffsetY = 8;
      if (img && img.complete && img.naturalWidth) {
        g.drawImage(img, bx - 40, by - 40, 80, 80);
      } else {
        g.fillStyle = '#FF8FB8'; g.beginPath(); g.arc(bx, by, 40, 0, TAU); g.fill();
      }
      g.restore();
    }
    /* 1 · 2 · 3 번호 배지 */
    for (var n = 0; n < bubs.length; n++) {
      var nx = bubs[n][3], ny = bubs[n][4], num = bubs[n][2];
      g.save();
      g.shadowColor = 'rgba(30,4,16,.5)'; g.shadowBlur = 8; g.shadowOffsetY = 3;
      var ng = g.createLinearGradient(0, ny - 11, 0, ny + 11);
      ng.addColorStop(0, '#FFF3D8'); ng.addColorStop(0.55, '#F3CB95'); ng.addColorStop(1, '#DE9F62');
      g.fillStyle = ng; g.beginPath(); g.arc(nx, ny, 11, 0, TAU); g.fill();
      g.restore();
      g.save(); g.strokeStyle = 'rgba(255,240,214,.72)'; g.lineWidth = 1.5; g.beginPath(); g.arc(nx, ny, 10.4, 0, TAU); g.stroke(); g.restore();
      label(g, num, nx, ny + 1, '900 11.5px ' + FONT, '#3E1220', 'center', 'middle');
    }

    /* 손가락 터치 점 — 은은하게 숨 쉬는 글로우 */
    var fp = 0.80 + 0.20 * Math.sin(now / 620);
    g.save();
    var fgrd = g.createRadialGradient(88, 146, 2, 88, 146, 36);
    fgrd.addColorStop(0, 'rgba(255,240,214,' + (0.42 * fp).toFixed(3) + ')');
    fgrd.addColorStop(0.55, 'rgba(255,225,190,' + (0.20 * fp).toFixed(3) + ')');
    fgrd.addColorStop(1, 'rgba(255,225,190,0)');
    g.fillStyle = fgrd; g.beginPath(); g.arc(88, 146, 36, 0, TAU); g.fill();
    g.shadowColor = 'rgba(255,222,180,.9)'; g.shadowBlur = 12;
    g.fillStyle = '#FFF4E2'; g.beginPath(); g.arc(88, 146, 7.5, 0, TAU); g.fill();
    g.restore();

    /* 팡! 골드 알약 배지 */
    var ptxt = t('titlePang');
    g.save(); g.font = '900 14.5px ' + FONT; var ptw = g.measureText(ptxt).width; g.restore();
    var pw = ptw + 24, ph = 30;
    g.save();
    g.translate(262 + pw / 2, 186 + ph / 2); g.rotate(-6 * Math.PI / 180);
    g.save(); g.shadowColor = 'rgba(24,3,14,.5)'; g.shadowBlur = 12; g.shadowOffsetY = 5;
    var pg = g.createLinearGradient(0, -ph / 2, 0, ph / 2);
    pg.addColorStop(0, '#FFF1CE'); pg.addColorStop(0.5, '#F4CE90'); pg.addColorStop(1, '#DE9F58');
    g.fillStyle = pg; rrect(g, -pw / 2, -ph / 2, pw, ph, ph / 2); g.fill(); g.restore();
    g.lineWidth = 1.2; g.strokeStyle = 'rgba(255,255,255,.6)'; rrect(g, -pw / 2 + 0.6, -ph / 2 + 0.6, pw - 1.2, ph - 1.2, ph / 2); g.stroke();
    label(g, ptxt, 0, 1, '900 14.5px ' + FONT, '#38101F', 'center', 'middle');
    g.restore();
  }

  function drawTitleDrawer(g, cx, cy, alpha) {
    var id = 'menuCollection';
    var st = bst(id); var p = clamp(st.p, -0.5, 1.2); var sc = 1 - 0.05 * p;
    var text = t('titleDrawer');
    g.save(); g.font = '700 13px ' + FONT; var tw = g.measureText(text).width; g.restore();
    var w = tw + 70, h = 38, x = cx - w / 2, y = cy - h / 2;
    g.save(); g.globalAlpha = alpha;
    g.translate(cx, cy); g.scale(sc, sc); g.translate(-cx, -cy);
    g.save(); g.shadowColor = 'rgba(20,4,14,.35)'; g.shadowBlur = 12; g.shadowOffsetY = 4;
    g.fillStyle = 'rgba(43,8,25,.52)'; rrect(g, x, y, w, h, 19); g.fill(); g.restore();
    var hl = g.createLinearGradient(0, y, 0, y + h);
    hl.addColorStop(0, 'rgba(255,240,210,.12)'); hl.addColorStop(1, 'rgba(255,240,210,0)');
    g.fillStyle = hl; rrect(g, x, y, w, h, 19); g.fill();
    g.lineWidth = 1.2; g.strokeStyle = 'rgba(242,213,164,.45)'; rrect(g, x + 0.6, y + 0.6, w - 1.2, h - 1.2, 18.4); g.stroke();
    /* 4칸 아이콘 */
    g.save(); g.strokeStyle = '#F2D5A4'; g.lineWidth = 1.5; g.lineJoin = 'round';
    var ix = x + 15, iy = cy - 7.5;
    for (var rr = 0; rr < 2; rr++) for (var cc = 0; cc < 2; cc++) { rrect(g, ix + cc * 7.2, iy + rr * 7.2, 5.2, 5.2, 1.5); g.stroke(); }
    g.restore();
    label(g, text, x + 38, cy + 1, '700 13px ' + FONT, '#FFE9F0', 'left', 'middle');
    var chx = x + w - 14 - 10, chy = cy - 2.5;
    g.save(); g.strokeStyle = '#F2D5A4'; g.lineWidth = 1.6; g.lineCap = 'round'; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(chx, chy); g.lineTo(chx + 5, chy + 5); g.lineTo(chx + 10, chy); g.stroke(); g.restore();
    g.restore();
    addHitRectMin(id, x - 6, cy - h / 2, w + 12, h, 44);
  }

  function drawTitleSecondary(g, cx, cy, alpha) {
    var text = t('menuEndless');
    g.save(); g.font = '600 13.5px ' + FONT; var tw = g.measureText(text).width; g.restore();
    g.save(); g.globalAlpha = alpha; g.shadowColor = 'rgba(30,4,16,.55)'; g.shadowBlur = 8; g.shadowOffsetY = 1;
    label(g, text, cx, cy + 1, '600 13.5px ' + FONT, '#F2D5A4', 'center', 'middle');
    g.restore();
    addHitRectMin('endless', cx - tw / 2 - 14, cy - 12, tw + 28, 24, 44);
  }

  function drawMenu(g, now) {
    var t0 = (now - introT0) / 1000;
    var cx = 195;
    var mu = uiTx.active ? uiTx.mu : 1;
    var compact = mu < 0.95;
    var cueSc = compact ? 0.82 : 1;
    var cueX = cx - 175 * cueSc;
    var cueY = compact ? 350 : 365;
    var drawerY = compact ? 585 : 643;
    var btnTop = compact ? 630 : 678;
    var btnH = compact ? 64 : 60;
    var secY = compact ? 734 : 763;

    /* 배경 반짝이 4점 */
    var bgStars = [[38, 128, 7, .52, 0.2], [341, 97, 5, .42, 1.4], [30, 570, 5.5, .34, 2.6], [356, 638, 4.5, .40, 3.7]];
    for (var bs = 0; bs < bgStars.length; bs++) {
      var bst4 = bgStars[bs];
      var tw4 = 0.76 + 0.24 * Math.sin(now / 880 + bst4[4]);
      drawSparkle(g, bst4[0], bst4[1], bst4[2], '#FFDFC2', bst4[3] * tw4, now / 8000 + bst4[4]);
    }

    /* 상단 바 */
    drawTitleTopbar(g);

    /* ---- 히어로: 왕관 모모 엠블럼 ---- */
    var eH = spr(t0, 0.02, 12, 0.62);
    var bob = Math.sin(now / 780) * 2.6;
    var hy = 146 + bob + (1 - eH) * 22;
    var hd = 136 * (0.84 + 0.16 * clamp(eH, 0, 1.2));
    g.save();
    g.globalAlpha = 0.42 * clamp(eH, 0, 1);
    g.drawImage(glowSprites.gold, cx - 124, hy - 124, 248, 248);
    g.globalAlpha = 0.20 * clamp(eH, 0, 1);
    g.drawImage(glowSprites.pink, cx - 160, hy - 150, 320, 320);
    g.restore();
    if (heroImg.complete && heroImg.naturalWidth) {
      g.save();
      g.globalAlpha = clamp(eH * 1.4, 0, 1);
      g.shadowColor = 'rgba(50,8,26,.5)'; g.shadowBlur = 20; g.shadowOffsetY = 8;
      g.drawImage(heroImg, cx - hd / 2, hy - hd / 2, hd, hd);
      g.restore();
    }
    var sp4 = [[cx - 74, hy - 44, 8, 0.9, 0.1], [cx + 71, hy - 23, 5, 0.82, 1.7], [cx + 58, hy + 56, 6, 0.76, 2.9]];
    for (var q = 0; q < sp4.length; q++) {
      var sq = sp4[q];
      drawSparkle(g, sq[0], sq[1], sq[2], '#FFE7C6', sq[3] * clamp(eH, 0, 1) * (0.78 + 0.22 * Math.sin(now / 900 + sq[4])), q);
    }

    /* ---- 타이틀: KOMI & MOMO ---- */
    var eT = spr(t0, 0.12, 14, 0.62);
    g.save();
    g.globalAlpha = clamp(eT * 1.25, 0, 1);
    g.translate(cx, 250 + (1 - eT) * 16);
    g.font = '800 42px ' + SERIF;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.shadowColor = 'rgba(40,6,20,.55)'; g.shadowBlur = 12; g.shadowOffsetY = 3;
    g.fillStyle = goldFill(g, -21, 21);
    g.fillText('KOMI & MOMO', 0, 1);
    g.shadowBlur = 0; g.shadowOffsetY = 0;
    g.lineWidth = 0.8; g.strokeStyle = 'rgba(255,246,220,.32)';
    g.strokeText('KOMI & MOMO', 0, 1);
    g.restore();

    /* ---- 장르: ◆ 이어 긋기 ◆ ---- */
    g.save();
    g.globalAlpha = clamp((eT - 0.25) * 1.6, 0, 1);
    var genre = t('titleGenre');
    var gFont = '700 14px ' + FONT, gSp = 4.6;
    var gW = spacedWidth(g, genre, gFont, gSp);
    if (gW > 200) { gSp = Math.max(1.4, gSp - (gW - 200) / Math.max(1, genre.length - 1)); gW = spacedWidth(g, genre, gFont, gSp); }
    spaced(g, genre, cx, 292, gFont, '#F8DDB6', gSp, 'center');
    drawTitleDiamond(g, cx - gW / 2 - 13.5, 292, 2.9, '#F2D5A4');
    drawTitleDiamond(g, cx + gW / 2 + 13.5, 292, 2.9, '#F2D5A4');
    drawTitleRule(g, cx - gW / 2 - 66, cx - gW / 2 - 27, 292, true);
    drawTitleRule(g, cx + gW / 2 + 27, cx + gW / 2 + 66, 292, false);
    g.restore();

    /* ---- 한 줄 행동 약속 ---- */
    g.save();
    g.globalAlpha = clamp((eT - 0.35) * 1.6, 0, 1);
    var promise = t('titlePromise');
    g.font = '700 18px ' + FONT;
    var prW = g.measureText(promise).width;
    var prSize = prW > 346 ? Math.max(12.5, 18 * 346 / prW) : 18;
    g.shadowColor = 'rgba(30,4,16,.6)'; g.shadowBlur = 10; g.shadowOffsetY = 1;
    label(g, promise, cx, 322, '700 ' + prSize.toFixed(2) + 'px ' + FONT, '#FFF6EA', 'center', 'middle');
    g.restore();

    /* ---- 3구슬 리본 그림 ---- */
    var eCue = spr(t0, 0.2, 14, 0.62);
    g.save();
    g.globalAlpha = clamp(eCue * 1.3, 0, 1);
    g.translate(cueX, cueY + (1 - eCue) * 14);
    g.scale(cueSc, cueSc);
    drawTitleCue(g, now);
    g.restore();

    /* ---- 도감 · 스테이지 접힘 칩 ---- */
    var eD = spr(t0, 0.3, 14, 0.62);
    drawTitleDrawer(g, cx, drawerY, clamp(eD * 1.3, 0, 1));

    /* ---- ▶ 플레이 (하나뿐인 시작 버튼) ---- */
    var eP = spr(t0, 0.4, 14, 0.58);
    g.save();
    g.globalAlpha = clamp(eP * 1.3, 0, 1);
    drawButton(g, {
      id: 'play', x: 20, y: btnTop + (1 - eP) * 14, w: 350, h: btnH, r: btnH / 2, style: 'gold',
      label: t('menuPlay'), size: 21, play: true
    });
    g.restore();

    /* ---- 무한 60초 (보조 링크 하나만) ---- */
    drawTitleSecondary(g, cx, secY, clamp(eP * 1.3, 0, 1));
  }

  /* =========================================================
     18. 플레이 HUD — 라운드 · 점수 · 목표 · 이동 · 피버 · 콤보
     ========================================================= */
  function drawGoalChip(g, goal, x, y, w, h) {
    var got = goalGot(goal);
    var shown = Math.min(got, goal.need);
    var frac = clamp(got / goal.need, 0, 1);
    var done = got >= goal.need;

    if (goal._shown == null) goal._shown = got;
    if (got > goal._shown && !done) goal._hit = 1;
    if (done && goal._shown < goal.need) goal._hit = 1;
    goal._shown = got;
    var hop = goal._hit > 0 ? Math.sin(clamp(goal._hit, 0, 1) * Math.PI) : 0;

    g.save();
    g.translate(x + w / 2, y + h / 2);
    g.scale(1 + 0.08 * hop, 1 + 0.08 * hop);
    g.translate(-(x + w / 2), -(y + h / 2));

    rrect(g, x, y, w, h, 14);
    var gr = g.createLinearGradient(0, y, 0, y + h);
    if (done) { gr.addColorStop(0, '#FFF7DA'); gr.addColorStop(1, '#FFD995'); }
    else { gr.addColorStop(0, 'rgba(255,248,240,.97)'); gr.addColorStop(1, 'rgba(255,226,234,.95)'); }
    g.fillStyle = gr;
    g.fill();
    if (done) { g.save(); g.shadowColor = 'rgba(255,200,110,.8)'; g.shadowBlur = 12; g.fillStyle = 'rgba(255,215,120,.25)'; g.fill(); g.restore(); }
    g.lineWidth = done ? 2 : 1.2;
    g.strokeStyle = done ? '#E7A032' : 'rgba(226,150,120,.85)';
    rrect(g, x + 0.6, y + 0.6, w - 1.2, h - 1.2, 14); g.stroke();

    var ir = Math.min(15, h * 0.33);
    var icx = x + 12 + ir, icy = y + h / 2;
    g.fillStyle = 'rgba(255,255,255,.78)';
    g.beginPath(); g.arc(icx, icy, ir, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(226,150,120,.5)'; g.lineWidth = 1;
    g.beginPath(); g.arc(icx, icy, ir, 0, TAU); g.stroke();
    drawGoalIcon(g, goal, icx, icy, Math.min(24, h * 0.52));

    var tx = x + 12 + ir * 2 + 6;
    g.font = '600 ' + (h < 44 ? 9 : 9.5) + 'px ' + FONT; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
    g.fillStyle = done ? '#8A5A12' : '#9A5B70';
    g.fillText(goalLabel(goal), tx, y + h * 0.34, w - (tx - x) - 8);

    g.font = '800 ' + (h < 44 ? 14 : 15) + 'px ' + FONT;
    g.fillStyle = done ? '#7A4E0A' : '#4A1B2D';
    var gotS = goal.kind === 'score' ? fmt(shown) : String(shown);
    g.fillText(gotS, tx, y + h * 0.74);
    var gw2 = g.measureText(gotS).width;
    g.font = '600 10.5px ' + FONT;
    g.fillStyle = done ? '#A57A2B' : 'rgba(122,51,80,.72)';
    g.fillText('/' + goalNeedText(goal), tx + gw2 + 2, y + h * 0.74);

    var bx = x + 12, bw = w - 24, byy = y + h - 5.5;
    g.fillStyle = 'rgba(180,110,130,.25)'; rrect(g, bx, byy, bw, 2.8, 1.4); g.fill();
    if (frac > 0) {
      var pg = g.createLinearGradient(bx, 0, bx + bw, 0);
      pg.addColorStop(0, '#FF8FB6'); pg.addColorStop(1, done ? '#E7A032' : '#FF6FA5');
      g.fillStyle = pg; rrect(g, bx, byy, Math.max(2.8, bw * frac), 2.8, 1.4); g.fill();
    }
    if (done) {
      g.fillStyle = '#E7A032';
      g.beginPath(); g.arc(x + w - 13, y + h - 12, 7.5, 0, TAU); g.fill();
      g.strokeStyle = 'rgba(255,248,220,.95)'; g.lineWidth = 1.4; g.stroke();
      icoCheck(g, x + w - 13, y + h - 12, 7.5, '#4A1B26', 2);
    }
    g.restore();
  }

  function drawPlayHud(g, now) {
    var t0 = (now - playT0) / 1000;
    var e1 = spr(t0, 0.02, 14, 0.62);

    /* ---------- 1행: 라운드 · 점수 · 코인 · 일시정지 ---------- */
    var rx = 10, ry = 10 + (1 - e1) * 10, rw = 128, rh = 36;
    glassPanel(g, rx, ry, rw, rh, 18);
    if (MODE === 'stage') {
      var rwLbl = spacedWidth(g, t('roundWord'), '700 9px ' + FONT, 1.1);
      spaced(g, t('roundWord'), rx + 12, ry + rh / 2 + 0.5, '700 9px ' + FONT, 'rgba(255,214,150,.95)', 1.1, 'left');
      var numX = rx + 12 + rwLbl + 7;
      label(g, String(stageNo), numX, ry + rh / 2 + 1, '800 19px ' + FONT, '#FFF7EC', 'left', 'middle');
      var nw = g.measureText(String(stageNo)).width;
      g.font = '800 19px ' + FONT;
      nw = g.measureText(String(stageNo)).width;
      label(g, roundTotalText(stageNo), numX + nw + 4, ry + rh / 2 + 2, '600 10.5px ' + FONT, 'rgba(255,224,210,.72)', 'left', 'middle');
    } else {
      icoFlame(g, rx + 20, ry + rh / 2, 8, '#FFB66B', '#FFF0D6');
      label(g, t('modeInfinite'), rx + 32, ry + rh / 2 + 1, '700 12px ' + FONT, '#FFF3E4', 'left', 'middle');
    }

    var sx0 = 148;
    spaced(g, t('score'), sx0, ry + 11, '700 8.5px ' + FONT, 'rgba(255,214,150,.92)', 1.2, 'left');
    var sp = 1 + 0.2 * scorePulse;
    g.save();
    g.translate(sx0, ry + 26);
    g.scale(sp, sp);
    label(g, fmt(score), 0, 0, '800 20px ' + FONT, '#FFF8EE', 'left', 'middle');
    g.restore();

    /* 코인 알약 */
    var cw = 74, cx0 = VW - 46 - 6 - cw, cy0 = 15, chh = 28;
    glassPanel(g, cx0, cy0, cw, chh, 14);
    icoCoin(g, cx0 + 15, cy0 + chh / 2, 7.5);
    label(g, fmt(coinBalance), cx0 + cw - 9, cy0 + chh / 2 + 1, '800 11.5px ' + FONT, '#FFEFD2', 'right', 'middle');

    /* 일시정지 */
    drawRoundIconButton(g, 'pause', VW - 28, 29, 18, 'pause');

    /* ---------- 2행: 목표 칩 (3개까지 1줄 · 4개는 2×2) ---------- */
    var HL = hudLayout();
    if (MODE === 'stage' && goals.length) {
      var e2 = spr(t0, 0.06, 14, 0.62);
      var gy = HL.goalTop + (1 - e2) * 8;
      var gn = goals.length, ggap = 6;
      if (HL.rows === 2) {
        var gw2x = (VW - 20 - ggap) / 2;
        for (var k4 = 0; k4 < gn; k4++) {
          drawGoalChip(g, goals[k4], 10 + (k4 % 2) * (gw2x + ggap), gy + Math.floor(k4 / 2) * (HL.chipH + 5), gw2x, HL.chipH);
        }
      } else {
        var gw = Math.min(190, (VW - 20 - ggap * (gn - 1)) / gn);
        var gx0 = (VW - (gw * gn + ggap * (gn - 1))) / 2;
        for (var i = 0; i < gn; i++) drawGoalChip(g, goals[i], gx0 + i * (gw + ggap), gy, gw, HL.chipH);
      }
    }

    /* ---------- 3행: 이동(또는 시간) · 별 · 피버 ---------- */
    var e3 = spr(t0, 0.1, 14, 0.62);
    var my = HL.row3Y + (1 - e3) * 8;
    var mw = 118, mh = 48;
    var mv = movesMode ? movesLeft : Math.max(0, Math.ceil(timeLeft));
    var live = state === 'play' && !finishing;
    var danger = live && (movesMode ? mv <= 5 : timeLeft <= 10);
    var amber = live && movesMode && mv <= 8 && mv > 5;
    var pulse = danger ? (0.5 + 0.5 * Math.sin(now / 90)) : 0;
    var jx = danger ? Math.sin(now / 26) * 1.8 * pulse : 0;

    g.save();
    g.translate(jx, 0);
    glassPanel(g, 10, my, mw, mh, 16);
    if (danger) {
      g.save();
      g.shadowColor = 'rgba(255,80,110,.95)'; g.shadowBlur = 14 * pulse + 6;
      g.strokeStyle = 'rgba(255,100,124,' + (0.55 + 0.45 * pulse) + ')';
      g.lineWidth = 2.4; rrect(g, 10, my, mw, mh, 16); g.stroke();
      g.restore();
    } else if (amber) {
      g.save();
      g.strokeStyle = 'rgba(255,190,95,' + (0.6 + 0.3 * Math.sin(now / 200)) + ')';
      g.lineWidth = 2; rrect(g, 10, my, mw, mh, 16); g.stroke();
      g.restore();
    }
    var numCol = danger ? '#FF8095' : amber ? '#FFC66F' : '#FFF8EE';
    g.save();
    g.translate(36, my + mh / 2);
    var msc = 1 + (danger ? 0.14 * pulse : 0) + 0.06 * movesPulse;
    g.scale(msc, msc);
    label(g, String(mv), 0, 1, '800 26px ' + FONT, numCol, 'center', 'middle');
    g.restore();
    label(g, movesMode ? t('movesWord') : t('time'), 66, my + mh / 2 + 1, '700 11px ' + FONT, danger ? '#FFD0D6' : 'rgba(255,226,208,.92)', 'left', 'middle');
    g.restore();

    /* 별 미리보기 (스테이지) */
    if (MODE === 'stage') {
      var spv = starPreview();
      for (var s = 0; s < 3; s++) {
        var on = s < spv;
        icoStar(g, VW - 18 - (2 - s) * 15, my + 8, 6.2, on ? '#FFD469' : 'rgba(44,11,28,.8)', on ? '#FFF1C4' : 'rgba(255,214,170,.35)', 1.1);
      }
    }

    /* 피버 게이지 */
    var fx = 136, fy = my + 20, fw = VW - 10 - fx, fh = 26;
    var fv = feverLeft > 0 ? (feverLeft / FEVER_DUR) : (feverGauge / 100);
    rrect(g, fx, fy, fw, fh, 13);
    g.fillStyle = 'rgba(38,9,24,.62)'; g.fill();
    g.lineWidth = 1.2; g.strokeStyle = 'rgba(255,214,170,.36)';
    rrect(g, fx + 0.6, fy + 0.6, fw - 1.2, fh - 1.2, 13); g.stroke();
    if (fv > 0.005) {
      g.save();
      rrect(g, fx, fy, fw, fh, 13); g.clip();
      var fgr = g.createLinearGradient(fx, 0, fx + fw, 0);
      if (feverLeft > 0) { fgr.addColorStop(0, '#FFE27A'); fgr.addColorStop(0.5, '#FF8E5A'); fgr.addColorStop(1, '#FF5C9D'); }
      else { fgr.addColorStop(0, '#FFC2D8'); fgr.addColorStop(0.6, '#FF8FB6'); fgr.addColorStop(1, '#FFD08A'); }
      g.fillStyle = fgr;
      rrect(g, fx, fy, Math.max(fh, fw * clamp(fv, 0, 1)), fh, 13); g.fill();
      var shx = fx + ((now / 14) % (fw + 80)) - 80;
      var sg = g.createLinearGradient(shx, 0, shx + 70, 0);
      sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(0.5, 'rgba(255,255,255,.34)'); sg.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = sg; g.fillRect(shx, fy, 70, fh);
      g.restore();
    }
    if (feverLeft > 0) {
      g.save(); g.shadowColor = 'rgba(255,170,90,.9)'; g.shadowBlur = 12 + 6 * Math.sin(now / 110);
      g.strokeStyle = 'rgba(255,230,170,.9)'; g.lineWidth = 1.8; rrect(g, fx + 0.9, fy + 0.9, fw - 1.8, fh - 1.8, 13); g.stroke();
      g.restore();
    }
    icoFlame(g, fx + 16, fy + fh / 2, 7, feverLeft > 0 ? '#FFF3C4' : '#FFB66B', feverLeft > 0 ? '#FF7B2E' : 'rgba(255,240,210,.9)');
    spaced(g, feverLeft > 0 ? (t('feverWord') + '!') : t('feverWord'), fx + 28, fy + fh / 2 + 1, '800 10px ' + FONT, '#FFF6EA', 1.2, 'left');
    if (feverLeft > 0) label(g, '×2', fx + fw - 10, fy + fh / 2 + 1, '800 12px ' + FONT, fv > 0.8 ? '#4A1B26' : '#FFF6EA', 'right', 'middle');
    else if (fv > 0.01) label(g, Math.round(fv * 100) + '%', fx + fw - 10, fy + fh / 2 + 1, '800 9.5px ' + FONT, fv > 0.78 ? '#5A2038' : 'rgba(255,240,224,.85)', 'right', 'middle');

    /* ---------- 콤보 배지 ---------- */
    if (combo >= 2 && comboT > 0 && state === 'play') {
      var cbx = board.x + board.w - 38, cby = board.y + 20;
      g.save();
      g.translate(cbx, cby);
      var cs = 1 + clamp(comboBump, 0, 0.4);
      g.scale(cs, cs);
      rrect(g, -36, -12, 72, 24, 12);
      var cg = g.createLinearGradient(0, -12, 0, 12);
      cg.addColorStop(0, '#FFF0BE'); cg.addColorStop(1, '#EFA24A');
      g.fillStyle = cg; g.fill();
      g.strokeStyle = 'rgba(255,248,220,.95)'; g.lineWidth = 1.5; g.stroke();
      label(g, t('combo') + ' ×' + combo, 0, 1, '800 11.5px ' + FONT, '#4A1B26', 'center', 'middle');
      g.restore();
    }
  }

  /* ---------- 하단 아이템 독 ---------- */
  function drawDock(g, now) {
    var t0 = (now - playT0) / 1000;
    var e = spr(t0, 0.12, 14, 0.62);
    var w = (VW - 20 - 16) / 3, h = 78;
    var y = VH - 8 - h + (1 - e) * 14;
    var kinds = ['hammer', 'bomb', 'shuffle'];
    for (var i = 0; i < 3; i++) {
      var kind = kinds[i];
      var x = 10 + i * (w + 8);
      var id = 'item_' + kind;
      var st = bst(id);
      var p = clamp(st.p, -0.5, 1.2);
      var armed = armedItem === kind;
      var off = items[kind] <= 0;

      g.save();
      g.translate(x + w / 2, y + h / 2 - (armed ? 3 : 0));
      g.scale(1 - 0.06 * p, 1 - 0.06 * p);
      g.translate(-(x + w / 2), -(y + h / 2));
      rrect(g, x, y, w, h, 20);
      var gr = g.createLinearGradient(0, y, 0, y + h);
      if (armed) { gr.addColorStop(0, '#FFE9B8'); gr.addColorStop(1, '#E7A050'); }
      else { gr.addColorStop(0, 'rgba(86,27,54,.9)'); gr.addColorStop(1, 'rgba(42,10,26,.94)'); }
      g.fillStyle = gr; g.fill();
      g.lineWidth = armed ? 2.4 : 1.3;
      g.strokeStyle = armed ? '#FFF3C4' : 'rgba(255,214,170,.45)';
      rrect(g, x + 0.7, y + 0.7, w - 1.4, h - 1.4, 20); g.stroke();
      if (armed) { g.save(); g.shadowColor = 'rgba(255,210,120,.95)'; g.shadowBlur = 18; g.strokeStyle = 'rgba(255,224,150,.6)'; g.lineWidth = 2; rrect(g, x, y, w, h, 20); g.stroke(); g.restore(); }

      var col = armed ? '#4A1B26' : (off ? 'rgba(255,224,206,.35)' : '#FFF1E0');
      var icx = x + w / 2, icy = y + 30;
      if (kind === 'hammer') icoHammer(g, icx, icy, 26, col);
      else if (kind === 'bomb') {
        drawClassicBomb(g, icx, icy + 3, 14, now / 1000, off && !armed ? 0.4 : 1);
      } else icoShuffle(g, icx, icy, 26, col);
      label(g, t(kind === 'hammer' ? 'itemHammer' : kind === 'bomb' ? 'itemBomb' : 'itemShuffle'), icx, y + 58, '700 11.5px ' + FONT, col, 'center', 'middle');

      g.beginPath(); g.arc(x + w - 16, y + 15, 11, 0, TAU);
      g.fillStyle = armed ? '#4A1B26' : '#FFD469'; g.fill();
      g.strokeStyle = 'rgba(255,248,220,.9)'; g.lineWidth = 1.4; g.stroke();
      label(g, String(items[kind]), x + w - 16, y + 16, '800 11px ' + FONT, armed ? '#FFE9B8' : '#4A1B26', 'center', 'middle');
      g.restore();

      if (state === 'play' && modal === null && !paused) addHitRect(id, x, y - 4, w, h + 8);
    }
  }

  /* =========================================================
     19. 판 그리기 — 구슬 · 연결선 · 폭발 · 경계 비네트
     ========================================================= */
  function drawBeadSprite(cache, x, y, scale) {
    if (!cache) return;
    var w = cache.css * scale;
    ctx.drawImage(cache.cv, x - w / 2, y - w / 2, w, w);
  }
  function drawBombRing(b, now) {
    var ph = now / 220;
    ctx.save();
    ctx.globalAlpha = 0.72 + 0.28 * Math.sin(ph);
    ctx.strokeStyle = '#FFD033';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r * 1.02, 0, TAU);
    ctx.stroke();
    ctx.globalAlpha = 0.42;
    ctx.strokeStyle = '#FFF3C4';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r * (1.09 + 0.03 * Math.sin(ph * 1.3)), 0, TAU);
    ctx.stroke();
    ctx.restore();
  }
  function drawIce(b, now) {
    var r = b.r * 1.04;
    var gl = ctx.createRadialGradient(b.x - r * 0.35, b.y - r * 0.4, r * 0.1, b.x, b.y, r);
    gl.addColorStop(0, 'rgba(255,255,255,.44)');
    gl.addColorStop(0.5, 'rgba(206,240,255,.26)');
    gl.addColorStop(0.88, 'rgba(140,210,255,.38)');
    gl.addColorStop(1, 'rgba(96,186,246,.64)');
    ctx.save();
    ctx.beginPath();
    ctx.arc(b.x, b.y, r, 0, TAU);
    ctx.fillStyle = gl;
    ctx.fill();

    ctx.shadowColor = 'rgba(96,186,246,.6)';
    ctx.shadowBlur = 8;
    ctx.lineWidth = 3.2;
    ctx.strokeStyle = 'rgba(255,255,255,.95)';
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = 'rgba(74,168,232,.95)';
    ctx.beginPath();
    ctx.arc(b.x, b.y, r * 0.965, 0, TAU);
    ctx.stroke();

    ctx.globalAlpha = 0.8;
    ctx.strokeStyle = 'rgba(255,255,255,.95)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(b.x - r * 0.55, b.y - r * 0.18);
    ctx.lineTo(b.x - r * 0.1, b.y - r * 0.05);
    ctx.lineTo(b.x + r * 0.16, b.y + r * 0.3);
    ctx.moveTo(b.x + r * 0.1, b.y - r * 0.62);
    ctx.lineTo(b.x + r * 0.24, b.y - r * 0.12);
    ctx.moveTo(b.x - r * 0.4, b.y + r * 0.45);
    ctx.lineTo(b.x - r * 0.16, b.y + r * 0.14);
    ctx.stroke();

    var tw = 0.55 + 0.45 * Math.sin(now / 260 + b.id);
    ctx.globalAlpha = 0.7 * tw;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(b.x + r * 0.44, b.y - r * 0.52, 2.4, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  function drawStarShape(x, y, r, color, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, y - r);
    ctx.quadraticCurveTo(x + r * 0.22, y - r * 0.22, x + r, y);
    ctx.quadraticCurveTo(x + r * 0.22, y + r * 0.22, x, y + r);
    ctx.quadraticCurveTo(x - r * 0.22, y + r * 0.22, x - r, y);
    ctx.quadraticCurveTo(x - r * 0.22, y - r * 0.22, x, y - r);
    ctx.fill();
    ctx.restore();
  }
  function drawRainbowRing(b, now) {
    var cols = ['#FF4E92', '#FFA23D', '#FFE45C', '#5BD6A0', '#4FA8FF', '#A46BFF'];
    ctx.save();
    ctx.lineWidth = 3;
    for (var i = 0; i < 6; i++) {
      var a0 = now / 460 + i * TAU / 6;
      ctx.beginPath();
      ctx.globalAlpha = 0.82;
      ctx.strokeStyle = cols[i];
      ctx.arc(b.x, b.y, b.r * 1.34, a0, a0 + TAU / 7.5);
      ctx.stroke();
    }
    ctx.restore();
  }
  function drawSpecial(b, now, s) {
    var r = b.r * s;
    if (b.sp === 'blast') {
      drawBeadSprite(beadCache.bomb, b.x, b.y, s * 0.84);
      var d = b.r * 1.0;
      ctx.save();
      ctx.strokeStyle = '#FF7A1A';
      ctx.lineWidth = 2.4;
      ctx.globalAlpha = 0.9;
      rrect(ctx, b.x - d, b.y - d, d * 2, d * 2, b.r * 0.4);
      ctx.stroke();
      ctx.globalAlpha = 0.32 + 0.24 * Math.sin(now / 190);
      ctx.strokeStyle = '#FFC46B';
      ctx.lineWidth = 2;
      rrect(ctx, b.x - d * 1.2, b.y - d * 1.2, d * 2.4, d * 2.4, b.r * 0.5);
      ctx.stroke();
      ctx.restore();
      return;
    }
    var col = TYPES[b.colorType >= 0 ? b.colorType : 0].color;
    ctx.save();
    drawBeadSprite(beadCache[b.colorType >= 0 ? b.colorType : 0], b.x, b.y, s);
    ctx.save();
    ctx.beginPath();
    ctx.arc(b.x, b.y, r * 0.99, 0, TAU);
    ctx.clip();
    ctx.globalAlpha = 0.66;
    ctx.fillStyle = col;
    if (b.sp === 'row') rrect(ctx, b.x - r * 1.15, b.y - r * 0.3, r * 2.3, r * 0.6, r * 0.3);
    else rrect(ctx, b.x - r * 0.3, b.y - r * 1.15, r * 0.6, r * 2.3, r * 0.3);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.font = '900 ' + Math.round(r * 1.02) + 'px ' + FONT;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    var glyph = b.sp === 'row' ? '↔' : '↕';
    ctx.lineWidth = Math.max(3, r * 0.24);
    ctx.strokeStyle = 'rgba(255,255,255,.92)';
    ctx.shadowColor = 'rgba(80,20,60,.35)';
    ctx.shadowBlur = 5;
    ctx.strokeText(glyph, b.x, b.y + r * 0.02);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(glyph, b.x, b.y + r * 0.02);
    ctx.restore();

    ctx.lineWidth = Math.max(2, r * 0.09);
    ctx.strokeStyle = 'rgba(255,255,255,.9)';
    ctx.beginPath();
    ctx.arc(b.x, b.y, r * 0.99, 0, TAU);
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = 0.5 + 0.3 * Math.sin(now / 240 + b.id);
    ctx.strokeStyle = col;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(b.x, b.y, r * 1.07, 0, TAU);
    ctx.stroke();
    ctx.restore();
  }

  /* =========================================================
     19-b. 진화 캐릭터 폭탄 그리기 — 판 위 캐릭터 스프라이트 + 단계별 발광 링
     ========================================================= */
  function drawCharBomb(b, now, s) {
    var tier = b.cb.tier, def = CHAR_BOMBS[tier];
    var r = b.r * s;
    var img = charBombImg(b.cb.key);
    var pulse = 0.5 + 0.5 * Math.sin(now / 190 + b.id);
    /* 캐릭터 구슬이 그려지는 반지름 — 링이 구슬 가장자리에 빈틈 0px 로 밀착한다 */
    var cr = r * 1.04;

    ctx.save();
    /* 금빛 스파크 후광 */
    var ag = ctx.createRadialGradient(b.x, b.y, r * 0.5, b.x, b.y, r * 1.9);
    ag.addColorStop(0, 'rgba(' + def.glow + ',' + (0.5 + 0.16 * pulse).toFixed(3) + ')');
    ag.addColorStop(0.55, 'rgba(' + def.glow + ',0.22)');
    ag.addColorStop(1, 'rgba(' + def.glow + ',0)');
    ctx.fillStyle = ag;
    ctx.beginPath(); ctx.arc(b.x, b.y, r * 1.9, 0, TAU); ctx.fill();

    /* Tier 4 — 대왕: 회전하는 골드 광선 (구슬 뒤에서만 보이도록 먼저) */
    if (tier === 4) {
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(now / 1600);
      ctx.globalAlpha = 0.42 + 0.24 * pulse;
      for (var k = 0; k < 12; k++) {
        ctx.rotate(TAU / 12);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(r * 1.5, -r * 0.09);
        ctx.lineTo(r * 1.5, r * 0.09);
        ctx.closePath();
        ctx.fillStyle = k % 2 ? 'rgba(255,214,90,.32)' : 'rgba(255,244,196,.22)';
        ctx.fill();
      }
      ctx.restore();
    }

    /* 매칭 컬러 배경 판 — 캐릭터 구슬 아래 원(r * 1.04)에 깔아 안쪽 밝은 판이 비치지 않게 */
    var bg = ctx.createRadialGradient(b.x, b.y, r * 0.25, b.x, b.y, cr);
    bg.addColorStop(0, 'rgba(' + def.glow + ',0.55)');
    bg.addColorStop(0.72, 'rgba(' + def.glow + ',0.43)');
    bg.addColorStop(1, 'rgba(' + def.glow + ',0.28)');
    ctx.fillStyle = bg;
    ctx.beginPath(); ctx.arc(b.x, b.y, cr, 0, TAU); ctx.fill();

    /* 캐릭터 스프라이트 — 실제 chars/ 이미지 그대로, 구슬을 꽉 차게(r * 1.04) */
    if (img && img.complete && img.naturalWidth) {
      ctx.drawImage(img, b.x - cr, b.y - cr, cr * 2, cr * 2);
    } else {
      ctx.fillStyle = def.ring;
      ctx.beginPath(); ctx.arc(b.x, b.y, cr, 0, TAU); ctx.fill();
    }

    /* 단계별 발광 링 — 실선 + 회전 점선 이중링 (구슬 가장자리에 밀착) */
    ctx.save();
    ctx.shadowColor = def.ring;
    ctx.shadowBlur = def.shadow + 5 * pulse;
    ctx.strokeStyle = def.ring;
    ctx.lineWidth = 2.2 + tier * 0.7;
    ctx.beginPath(); ctx.arc(b.x, b.y, r * 1.03, 0, TAU); ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = def.ring2;
    ctx.lineWidth = 1.3 + tier * 0.25;
    ctx.setLineDash([r * 0.42, r * 0.3]);
    ctx.lineDashOffset = -(now / 28) * (tier >= 3 ? 1.6 : 1);
    ctx.beginPath(); ctx.arc(b.x, b.y, r * 1.09, 0, TAU); ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    /* Tier 3 — 왕비: 붉은·금빛 쌍링 / Tier 4 — 대왕: 별 */
    if (tier === 4) {
      for (var s4 = 0; s4 < 5; s4++) {
        var a4 = -now / 1400 + s4 * TAU / 5;
        var sx4 = b.x + Math.cos(a4) * r * 1.2, sy4 = b.y + Math.sin(a4) * r * 1.2;
        drawSparkle(ctx, sx4, sy4, r * 0.16, '#FFF3C4', 0.5 + 0.5 * pulse, a4);
        drawStarShape(sx4, sy4, r * 0.13, '#FFD24A', 0.85);
      }
    } else if (tier === 3) {
      ctx.save();
      ctx.strokeStyle = '#FFD36B';
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.55 + 0.35 * pulse;
      ctx.beginPath(); ctx.arc(b.x, b.y, r * 1.06, 0, TAU); ctx.stroke();
      ctx.restore();
    }

    /* 공전하는 골든 스파크 */
    for (var i = 0; i < def.sparks; i++) {
      var a = now / 900 + i * TAU / def.sparks;
      var sr = r * (1.19 + 0.04 * Math.sin(now / 260 + i * 1.7));
      drawSparkle(ctx, b.x + Math.cos(a) * sr, b.y + Math.sin(a) * sr,
        (2.6 + tier * 0.5) * (0.7 + 0.3 * pulse), i % 2 ? '#FFF3C4' : '#FFD24A', 0.75 + 0.25 * pulse, a);
    }

    /* LV 배지 — 링 아래쪽 */
    var badge = 'LV.' + tier;
    ctx.save();
    ctx.font = '800 ' + Math.round(9 + tier * 0.5) + 'px ' + FONT;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    var bw = ctx.measureText(badge).width + 12, bh = 13 + tier * 0.5;
    var byy = b.y + r * 1.04;
    rrect(ctx, b.x - bw / 2, byy - bh / 2, bw, bh, bh / 2);
    ctx.fillStyle = tier === 4 ? '#7A4A00' : 'rgba(48,12,30,.9)';
    ctx.fill();
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = def.ring;
    ctx.stroke();
    ctx.fillStyle = tier === 4 ? '#FFF0B8' : '#FFE9C4';
    ctx.fillText(badge, b.x, byy + 0.5);
    ctx.restore();

    ctx.restore();
  }

  function drawBoardScene(g, now) {
    var sx = 0, sy = 0, rot = 0;
    if (shakeT > 0) {
      var k = Math.min(1, shakeT * 5);
      sx = rnd(-1, 1) * shakeMag * k * 0.55;
      sy = rnd(-1, 1) * shakeMag * k * 0.55;
      rot = rnd(-1, 1) * shakeMag * k * 0.0007;
    }
    var bx = board.x, by = board.y, bw = board.w, bh = board.h;

    /* 판 그림자 */
    g.save();
    g.shadowColor = 'rgba(20,3,12,.6)'; g.shadowBlur = 26; g.shadowOffsetY = 12;
    rrect(g, bx, by, bw, bh, 26);
    g.fillStyle = '#FFE9EF';
    g.fill();
    g.restore();

    g.save();
    g.translate(bx + bw / 2 + sx, by + bh / 2 + sy);
    g.rotate(rot);
    g.translate(-bw / 2, -bh / 2);
    rrect(g, 0, 0, bw, bh, 26);
    g.clip();
    g.drawImage(boardCv, 0, 0, bw, bh);

    if (feverLeft > 0) {
      var fg = g.createRadialGradient(W / 2, H * 0.42, 10, W / 2, H * 0.5, Math.max(W, H) * 0.85);
      fg.addColorStop(0, 'rgba(255,214,120,' + (0.14 + 0.05 * Math.sin(now / 150)) + ')');
      fg.addColorStop(0.65, 'rgba(255,150,90,.05)');
      fg.addColorStop(1, 'rgba(255,110,170,.02)');
      g.fillStyle = fg;
      g.fillRect(0, 0, W, H);
    }

    var inChain = {};
    var i;
    for (i = 0; i < chain.length; i++) inChain[chain[i].id] = i + 1;

    for (i = 0; i < beads.length; i++) {
      var b = beads[i];
      if (b.y < -b.r * 2.4) continue;
      var s = b.scale;
      var ci = inChain[b.id];
      if (ci) s *= 1.1;
      if (b.cb) {
        drawCharBomb(b, now, s);
      } else if (b.bomb) {
        drawBeadSprite(beadCache.bomb, b.x, b.y, s);
        drawBombRing(b, now);
        drawRainbowRing(b, now);
      } else if (b.sp) {
        drawSpecial(b, now, s);
      } else {
        drawBeadSprite(beadCache[b.type], b.x, b.y, s);
      }
      if (b.flash > 0) {
        g.save();
        g.globalAlpha = b.flash * 0.8;
        g.strokeStyle = '#FFF';
        g.lineWidth = 3;
        g.beginPath();
        g.arc(b.x, b.y, b.r * 1.05, 0, TAU);
        g.stroke();
        g.restore();
      }
      if (b.ice) drawIce(b, now);
    }

    for (i = 0; i < ghosts.length; i++) {
      var gh = ghosts[i];
      var kk = clamp((gh.t - gh.delay) / gh.dur, 0, 1);
      if (kk <= 0) continue;
      var tp = TYPES[gh.type] || TYPES[0];
      g.save();
      g.globalAlpha = (1 - kk) * 0.95;
      if (gh.cb) {
        var gimg = charBombImg(gh.cb.key);
        var gw = gh.r * 2 * (1 + kk * 0.62);
        if (gimg && gimg.complete && gimg.naturalWidth) g.drawImage(gimg, gh.x - gw / 2, gh.y - gw / 2, gw, gw);
        else drawBeadSprite(beadCache.bomb, gh.x, gh.y, 1 + kk * 0.62);
      } else {
        drawBeadSprite(gh.bomb ? beadCache.bomb : beadCache[gh.type], gh.x, gh.y, 1 + kk * 0.62);
      }
      g.globalAlpha = (1 - kk) * 0.7;
      g.strokeStyle = tp.color;
      g.lineWidth = 3 * (1 - kk) + 1;
      g.beginPath();
      g.arc(gh.x, gh.y, gh.r * (1 + kk * 1.2), 0, TAU);
      g.stroke();
      g.restore();
    }

    for (i = 0; i < waves.length; i++) {
      var wv = waves[i];
      var wk = wv.t / wv.dur;
      g.save();
      g.globalAlpha = (1 - wk) * 0.85;
      g.strokeStyle = wv.color;
      g.lineWidth = 9 * (1 - wk) + 1;
      g.beginPath();
      g.arc(wv.x, wv.y, wv.r + (wv.r1 - wv.r) * wk, 0, TAU);
      g.stroke();
      g.restore();
    }

    for (i = 0; i < beams.length; i++) {
      var bm = beams[i];
      var bk = bm.t / bm.dur;
      g.save();
      g.lineCap = 'round';
      g.globalAlpha = (1 - bk) * 0.85;
      g.strokeStyle = bm.color;
      g.lineWidth = 22 * (1 - bk) + 3;
      g.beginPath();
      g.moveTo(bm.x0, bm.y0);
      g.lineTo(bm.x1, bm.y1);
      g.stroke();
      g.globalAlpha = (1 - bk) * 0.95;
      g.strokeStyle = '#FFFFFF';
      g.lineWidth = 7 * (1 - bk) + 1;
      g.stroke();
      g.restore();
    }

    /* 한붓 연결 — 발광 트레일 + 흐르는 점선 + 길이 배지 */
    if (chain.length) {
      var ct = TYPES[chainType] || TYPES[0];
      if (chain.length > 1) {
        var pulse = 0.5 + 0.18 * Math.sin(now / 140);
        g.save();
        g.lineCap = 'round';
        g.lineJoin = 'round';
        g.beginPath();
        g.moveTo(chain[0].x, chain[0].y);
        for (i = 1; i < chain.length; i++) g.lineTo(chain[i].x, chain[i].y);
        g.shadowColor = ct.color;
        g.shadowBlur = 26;
        g.strokeStyle = hexA(ct.color, pulse);
        g.lineWidth = R * 0.56;
        g.stroke();
        g.shadowBlur = 10;
        g.strokeStyle = 'rgba(255,255,255,.96)';
        g.lineWidth = R * 0.3;
        g.stroke();
        g.shadowBlur = 0;
        g.strokeStyle = ct.color;
        g.lineWidth = R * 0.1;
        g.stroke();
        /* 트레일을 따라 흐르는 빛 입자 */
        g.setLineDash([2, R * 0.62]);
        g.lineDashOffset = -(now / 5) % (R * 0.62 + 2);
        g.strokeStyle = 'rgba(255,255,255,.95)';
        g.lineWidth = R * 0.16;
        g.stroke();
        g.setLineDash([]);
        g.restore();
      }
      for (i = 0; i < chain.length; i++) {
        var cb = chain[i];
        g.save();
        g.strokeStyle = 'rgba(255,255,255,.98)';
        g.lineWidth = 3.5;
        g.shadowColor = ct.color;
        g.shadowBlur = 14;
        g.beginPath();
        g.arc(cb.x, cb.y, cb.r * 0.99, 0, TAU);
        g.stroke();
        g.restore();
      }

      if (chain.length >= 2) {
        var lastB = chain[chain.length - 1];
        var pbx = lastB.x, pby = lastB.y - lastB.r * 1.35;
        g.save();
        g.fillStyle = ct.color;
        g.shadowColor = 'rgba(255,255,255,.9)';
        g.shadowBlur = 8;
        g.beginPath();
        g.arc(pbx, pby, 12, 0, TAU);
        g.fill();
        g.shadowBlur = 0;
        g.strokeStyle = '#fff';
        g.lineWidth = 2;
        g.stroke();
        g.fillStyle = '#fff';
        g.font = '900 14px ' + FONT;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText(String(chain.length), pbx, pby + 0.5);
        g.restore();
      }
    }

    for (i = 0; i < parts.length; i++) {
      var pt = parts[i];
      var pk = 1 - pt.t / pt.dur;
      if (pt.star) { drawStarShape(pt.x, pt.y, pt.r * pk * 1.7, pt.color, pk); continue; }
      g.globalAlpha = pk;
      g.fillStyle = pt.color;
      g.beginPath();
      g.arc(pt.x, pt.y, pt.r * pk, 0, TAU);
      g.fill();
    }
    g.globalAlpha = 1;

    for (i = 0; i < texts.length; i++) {
      var tx = texts[i];
      var tk = tx.t / tx.dur;
      var alpha = tk < 0.12 ? tk / 0.12 : 1 - Math.max(0, (tk - 0.62) / 0.38);
      g.save();
      g.globalAlpha = Math.max(0, alpha);
      g.font = '900 ' + tx.size + 'px ' + FONT;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      if (tx.pop) {
        var sc = 1 - Math.exp(-tk * 16) * Math.cos(tk * 20);
        sc = Math.max(0.06, sc);
        g.translate(tx.x, tx.y - 10 * tk);
        g.scale(sc, sc);
        g.lineWidth = 6;
        g.strokeStyle = 'rgba(255,255,255,.95)';
        g.strokeText(tx.text, 0, 0);
        g.fillStyle = tx.color;
        g.fillText(tx.text, 0, 0);
      } else {
        var rise = 26 * tk;
        g.lineWidth = 4;
        g.strokeStyle = 'rgba(255,255,255,.92)';
        g.strokeText(tx.text, tx.x, tx.y - rise);
        g.fillStyle = tx.color;
        g.fillText(tx.text, tx.x, tx.y - rise);
      }
      g.restore();
    }

    if (flash > 0) {
      g.fillStyle = 'rgba(255,250,244,' + Math.min(0.6, flash * 0.55) + ')';
      g.fillRect(0, 0, W, H);
    }
    g.restore();

    /* 판 테두리 비네트 — 시선을 판 가운데로 모은다 */
    g.save();
    rrect(g, bx, by, bw, bh, 26);
    g.clip();
    var vg = g.createRadialGradient(bx + bw / 2, by + bh * 0.48, Math.min(bw, bh) * 0.34, bx + bw / 2, by + bh * 0.5, Math.max(bw, bh) * 0.68);
    vg.addColorStop(0, 'rgba(90,20,50,0)');
    vg.addColorStop(1, 'rgba(90,20,50,.24)');
    g.fillStyle = vg;
    g.fillRect(bx, by, bw, bh);
    /* 위쪽 안쪽 그림자 */
    var ts = g.createLinearGradient(0, by, 0, by + 26);
    ts.addColorStop(0, 'rgba(90,20,50,.16)'); ts.addColorStop(1, 'rgba(90,20,50,0)');
    g.fillStyle = ts; g.fillRect(bx, by, bw, 26);
    g.restore();

    /* 목표 달성 배너 (클리어 2초 전) */
    if (finishing && bannerT < 2) {
      var bs = spr(bannerT, 0, 15, 0.58);
      g.save();
      g.globalAlpha = clamp(bs * 1.4, 0, 1);
      g.translate(bx + bw / 2, by + bh * 0.42);
      g.scale(0.6 + 0.4 * bs, 0.6 + 0.4 * bs);
      var bwid = Math.min(bw - 36, 320), bhgt = 74;
      g.save();
      g.shadowColor = 'rgba(30,5,15,.55)'; g.shadowBlur = 20; g.shadowOffsetY = 8;
      rrect(g, -bwid / 2, -bhgt / 2, bwid, bhgt, 22);
      var bg = g.createLinearGradient(0, -bhgt / 2, 0, bhgt / 2);
      bg.addColorStop(0, 'rgba(88,27,54,.96)'); bg.addColorStop(1, 'rgba(42,10,26,.96)');
      g.fillStyle = bg; g.fill();
      g.restore();
      g.lineWidth = 2; g.strokeStyle = '#FFD98A';
      rrect(g, -bwid / 2, -bhgt / 2, bwid, bhgt, 22); g.stroke();
      label(g, t('bannerDone'), 0, -8, '800 23px ' + FONT, goldFill(g, -26, 8), 'center', 'middle');
      g.font = '600 10.5px ' + FONT; g.fillStyle = 'rgba(255,232,214,.9)'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(goalsSummary(), 0, 20, bwid - 24);
      g.restore();
    }
  }

  /* =========================================================
     20. 팝업 — 클리어 · 최종 · 실패 · 무한 · 일시정지 · 도감 · 언어
     ========================================================= */
  function dimScreen(g, a) {
    g.fillStyle = 'rgba(22,4,13,' + a + ')';
    g.fillRect(0, 0, VW, VH);
  }

  function drawModalCard(g, x, y, w, h, r) {
    g.save();
    g.shadowColor = 'rgba(10,2,7,.72)'; g.shadowBlur = 30; g.shadowOffsetY = 14;
    rrect(g, x, y, w, h, r);
    var bg = g.createLinearGradient(0, y, 0, y + h);
    bg.addColorStop(0, '#5C1836'); bg.addColorStop(0.5, '#45112B'); bg.addColorStop(1, '#2B0819');
    g.fillStyle = bg; g.fill();
    g.restore();

    g.save();
    rrect(g, x, y, w, h, r); g.clip();
    var rg = g.createRadialGradient(x + w / 2, y + 8, 6, x + w / 2, y + h * 0.22, h * 0.82);
    rg.addColorStop(0, 'rgba(255,190,215,.30)'); rg.addColorStop(0.5, 'rgba(255,150,190,.10)'); rg.addColorStop(1, 'rgba(255,150,190,0)');
    g.fillStyle = rg; g.fillRect(x, y, w, h);
    /* 회전하는 빛살 — 클리어의 순간을 비춘다 */
    g.save();
    g.translate(x + w / 2, y + 30);
    g.rotate((nowMs || 0) / 6000);
    for (var i = 0; i < 14; i++) {
      g.rotate(TAU / 14);
      g.beginPath();
      g.moveTo(0, 0); g.lineTo(170, -16); g.lineTo(170, 16); g.closePath();
      g.fillStyle = i % 2 ? 'rgba(255,220,170,.055)' : 'rgba(255,190,220,.045)';
      g.fill();
    }
    g.restore();
    var hl = g.createLinearGradient(0, y, 0, y + 26);
    hl.addColorStop(0, 'rgba(255,240,244,.18)'); hl.addColorStop(1, 'rgba(255,240,244,0)');
    g.fillStyle = hl; g.fillRect(x, y, w, 26);
    g.restore();

    g.save();
    var eg = g.createLinearGradient(x, y, x + w, y + h);
    eg.addColorStop(0, 'rgba(255,236,190,.95)'); eg.addColorStop(0.5, 'rgba(231,164,135,.9)'); eg.addColorStop(1, 'rgba(255,220,170,.9)');
    g.lineWidth = 1.8; g.strokeStyle = eg;
    rrect(g, x + 0.9, y + 0.9, w - 1.8, h - 1.8, r - 0.9); g.stroke();
    g.restore();
  }

  function drawStarsRow(g, cx, y, r, n, t0, delay) {
    for (var i = 0; i < 3; i++) {
      var sc = spr(t0, delay + i * 0.11, 16, 0.5);
      var on = i < n;
      var x = cx + (i - 1) * r * 2.5;
      g.save();
      g.translate(x, y);
      g.scale(Math.max(0.001, sc), Math.max(0.001, sc));
      if (on) {
        g.shadowColor = 'rgba(255,200,90,.95)'; g.shadowBlur = 16;
        icoStar(g, 0, 0, r, goldFill(g, -r, r), '#FFF6DC', 1.6);
      } else {
        icoStar(g, 0, 0, r, 'rgba(40,10,24,.8)', 'rgba(255,214,170,.35)', 1.4);
      }
      g.restore();
    }
  }

  function wrapLines(g, text, maxW) {
    var words = String(text).split(' ');
    var lines = [], cur = '';
    for (var i = 0; i < words.length; i++) {
      var test = cur ? cur + ' ' + words[i] : words[i];
      if (g.measureText(test).width > maxW && cur) { lines.push(cur); cur = words[i]; }
      else cur = test;
    }
    if (cur) lines.push(cur);
    return lines;
  }

  function drawItemGlyph(g, kind, cx, cy, s, color) {
    if (kind === 'bomb') {
      drawClassicBomb(g, cx, cy + s * 0.08, s * 0.4, nowMs / 1000, 1);
      return;
    }
    if (kind === 'shuffle') { icoShuffle(g, cx, cy, s * 0.78, color || '#FFE2A8'); return; }
    icoHammer(g, cx, cy, s * 0.78, color || '#FFE2A8');
  }

  /* ---------- 클리어 ---------- */
  function drawClearModal(g, now) {
    var t0 = (now - modalT0) / 1000;
    dimScreen(g, 0.66 * clamp(t0 * 5, 0, 1));
    var w = Math.min(VW - 24, 368), x = (VW - w) / 2;
    var pad = 20;
    var unlock = appearedChar;
    var hGoals = goals.length * 24 + 6;
    var hUnlock = unlock ? 112 : 0;
    var h = pad + 44 + 58 + 56 + hGoals + 42 + (hUnlock ? hUnlock + 12 : 0) + 24 + 56 + 8 + 38 + pad - 6;
    var y = Math.max(24, (VH - h) / 2 - 8);
    var e = spr(t0, 0, 15, 0.62);
    var offY = (1 - clamp(e, 0, 1.2)) * 26;
    uiOff.y = offY;

    g.save();
    g.globalAlpha = clamp(e * 1.6, 0, 1);
    g.translate(0, offY);
    drawModalCard(g, x, y, w, h, 28);

    var cx = x + w / 2;
    var cy = y + pad;
    spaced(g, tf('roundOf', { n: stageNo, total: TOTAL_ROUNDS }), cx, cy + 6, '700 10px ' + FONT, 'rgba(255,214,150,.96)', 1.6, 'center');
    cy += 12;
    g.save();
    g.font = '800 27px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.shadowColor = 'rgba(40,6,20,.6)'; g.shadowBlur = 10; g.shadowOffsetY = 3;
    g.fillStyle = goldFill(g, cy, cy + 30);
    g.fillText(t('clearTitle'), cx, cy + 16, w - 30);
    g.restore();
    cy += 36;

    drawStarsRow(g, cx, cy + 26, 22, starsWon, t0, 0.14);
    cy += 58;

    label(g, fmt(score), cx, cy + 16, '800 32px ' + FONT, '#FFF8EE', 'center', 'middle');
    spaced(g, t('score'), cx, cy + 42, '700 9px ' + FONT, 'rgba(255,214,150,.9)', 1.4, 'center');
    cy += 56;

    /* 클리어 이유 — 목표별 체크 */
    for (var i = 0; i < goals.length; i++) {
      var goal = goals[i];
      var got = Math.min(goalGot(goal), goal.need);
      var rowY = cy + 12 + i * 24;
      g.save();
      rrect(g, x + pad, rowY - 11, w - pad * 2, 22, 11);
      g.fillStyle = 'rgba(255,240,225,.08)'; g.fill();
      g.restore();
      drawGoalIcon(g, goal, x + pad + 14, rowY, 18);
      label(g, goalLabel(goal), x + pad + 28, rowY + 1, '600 11.5px ' + FONT, 'rgba(255,240,230,.94)', 'left', 'middle', w - pad * 2 - 110);
      label(g, (goal.kind === 'score' ? fmt(got) : got) + ' / ' + goalNeedText(goal), x + w - pad - 26, rowY + 1, '800 11.5px ' + FONT, '#FFE2A8', 'right', 'middle');
      icoCheck(g, x + w - pad - 10, rowY, 8, '#9BE7A8', 2.6);
    }
    cy += hGoals;

    /* 보상 — 아이템을 받지 못한 판에는 빈 칩 없이 코인 칩 하나가 가득 차게 그린다 */
    var hasItem = itemWonN > 0 && !!itemWonKey;
    var rw2 = hasItem ? (w - pad * 2 - 8) / 2 : (w - pad * 2);
    for (var r = 0; r < (hasItem ? 2 : 1); r++) {
      var rx = x + pad + r * (rw2 + 8);
      rrect(g, rx, cy, rw2, 36, 18);
      g.fillStyle = 'rgba(255,240,225,.09)'; g.fill();
      g.strokeStyle = 'rgba(255,214,170,.4)'; g.lineWidth = 1.1; g.stroke();
      if (r === 0) {
        icoCoin(g, rx + 22, cy + 18, 8.5);
        label(g, '+' + fmt(coinsWon), rx + 38, cy + 19, '800 15px ' + FONT, '#FFE7A8', 'left', 'middle');
      } else {
        drawItemGlyph(g, itemWonKey || 'hammer', rx + 22, cy + 18, 22, '#FFE2A8');
        label(g, t(itemWonKey === 'bomb' ? 'itemBomb' : itemWonKey === 'shuffle' ? 'itemShuffle' : 'itemHammer'), rx + 38, cy + 19, '700 11px ' + FONT, 'rgba(255,238,226,.92)', 'left', 'middle', rw2 - 78);
        label(g, '+' + itemWonN, rx + rw2 - 12, cy + 19, '800 15px ' + FONT, '#FFE7A8', 'right', 'middle');
      }
    }
    cy += 42;

    /* 새 캐릭터 해금 카드 */
    if (unlock) {
      var ux = x + pad, uw = w - pad * 2, uh = 104, uy = cy;
      g.save();
      rrect(g, ux, uy, uw, uh, 20);
      var ug = g.createLinearGradient(0, uy, 0, uy + uh);
      ug.addColorStop(0, 'rgba(255,226,168,.26)'); ug.addColorStop(1, 'rgba(255,150,190,.14)');
      g.fillStyle = ug; g.fill();
      g.shadowColor = 'rgba(255,200,120,.8)'; g.shadowBlur = 12;
      g.lineWidth = 1.8; g.strokeStyle = '#FFD98A';
      rrect(g, ux + 0.8, uy + 0.8, uw - 1.6, uh - 1.6, 20); g.stroke();
      g.restore();

      var ur = 38;
      var mcx = ux + 56, mcy = uy + uh / 2;
      var pr2 = 0.5 + 0.5 * Math.sin(now / 240);
      g.save();
      g.strokeStyle = 'rgba(255,220,150,' + (0.45 + 0.45 * pr2) + ')'; g.lineWidth = 2.4;
      g.beginPath(); g.arc(mcx, mcy, ur + 6 + 3.5 * pr2, 0, TAU); g.stroke();
      g.restore();
      drawMedallion(g, mcx, mcy, ur, unlock, true, { glow: 20 });
      for (var sp = 0; sp < 4; sp++) {
        var sa = now / 1300 + sp * TAU / 4;
        drawSparkle(g, mcx + Math.cos(sa) * (ur + 16), mcy + Math.sin(sa) * (ur + 14), 5, '#FFF2C8', 0.5 + 0.5 * Math.abs(Math.sin(now / 400 + sp)), sa);
      }
      spaced(g, t('newChar'), ux + 108, uy + 24, '800 9px ' + FONT, '#FFE0A0', 1.3, 'left');
      label(g, charName(unlock), ux + 108, uy + 52, '800 19px ' + FONT, '#FFF7EC', 'left', 'middle', uw - 118);
      label(g, charStep(unlock), ux + 108, uy + 78, '700 12px ' + FONT, '#FFB9D2', 'left', 'middle');
      cy += uh + 12;
    }

    /* 다음 해금 예고 */
    var nl = nextLockedChar();
    var teaser = nl ? (t('nextUnlockLbl') + '  ✦  ' + charName(nl) + '  ·  ROUND ' + nl.round) : t('menuAllUnlocked');
    label(g, teaser, cx, cy + 12, '700 11px ' + FONT, 'rgba(255,226,170,.95)', 'center', 'middle', w - 30);
    cy += 24;

    drawButton(g, { id: 'next', x: x + pad, y: cy, w: w - pad * 2, h: 56, r: 28, style: 'gold', label: t('nextStage'), size: 20 });
    cy += 56 + 8;
    var hw = (w - pad * 2 - 8) / 2;
    drawButton(g, { id: 'retry', x: x + pad, y: cy, w: hw, h: 38, r: 19, style: 'ghost', label: t('retry'), size: 14 });
    drawButton(g, { id: 'menu', x: x + pad + hw + 8, y: cy, w: hw, h: 38, r: 19, style: 'ghost', label: t('menuBtn'), size: 14 });
    g.restore();
    uiOff.y = 0;
  }

  /* ---------- 최종 라운드 그랜드 클리어 ---------- */
  function drawFinalModal(g, now) {
    var t0 = (now - modalT0) / 1000;
    dimScreen(g, 0.7 * clamp(t0 * 5, 0, 1));
    var w = Math.min(VW - 20, 372), x = (VW - w) / 2, pad = 18;
    var unlock = appearedChar;
    var h = pad + 34 + 40 + 48 + 52 + 52 + (unlock ? 146 : 0) + 54 + 58 + 8 + 40 + 38 + pad;
    var y = Math.max(14, (VH - h) / 2 - 8);
    var e = spr(t0, 0, 15, 0.62);
    var offY = (1 - clamp(e, 0, 1.2)) * 26;
    uiOff.y = offY;

    g.save();
    g.globalAlpha = clamp(e * 1.6, 0, 1);
    g.translate(0, offY);
    drawModalCard(g, x, y, w, h, 28);
    var cx = x + w / 2;
    var cy = y + pad;

    g.save();
    g.translate(cx, cy + 26);
    g.rotate(now / 5000);
    for (var i = 0; i < 16; i++) {
      g.rotate(TAU / 16);
      g.beginPath(); g.moveTo(0, 0); g.lineTo(130, -12); g.lineTo(130, 12); g.closePath();
      g.fillStyle = i % 2 ? 'rgba(255,214,120,.14)' : 'rgba(255,180,210,.10)';
      g.fill();
    }
    g.restore();
    g.save();
    g.shadowColor = 'rgba(255,200,90,.95)'; g.shadowBlur = 22;
    icoStar(g, cx, cy + 26, 24, goldFill(g, cy + 2, cy + 50), '#FFF6DC', 1.8);
    g.restore();
    cy += 56;

    spaced(g, tf('roundOf', { n: TOTAL_ROUNDS, total: TOTAL_ROUNDS }), cx, cy + 6, '700 10px ' + FONT, 'rgba(255,214,150,.96)', 1.6, 'center');
    cy += 12;
    g.save();
    g.font = '700 32px ' + SERIF; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.shadowColor = 'rgba(40,6,20,.6)'; g.shadowBlur = 12; g.shadowOffsetY = 3;
    g.fillStyle = goldFill(g, cy, cy + 32);
    g.fillText(t('finalTitle'), cx, cy + 16, w - 30);
    g.restore();
    cy += 38;

    g.font = '500 12px ' + FONT;
    var lines = wrapLines(g, t('finalDesc'), w - 2 * pad - 20);
    g.fillStyle = 'rgba(255,236,226,.9)'; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (var l = 0; l < lines.length && l < 2; l++) g.fillText(lines[l], cx, cy + 10 + l * 17);
    cy += (Math.min(2, lines.length)) * 17 + 6;

    drawStarsRow(g, cx, cy + 22, 19, starsWon, t0, 0.2);
    cy += 46;

    label(g, fmt(score), cx, cy + 14, '800 28px ' + FONT, '#FFF8EE', 'center', 'middle');
    spaced(g, t('score'), cx, cy + 38, '700 9px ' + FONT, 'rgba(255,214,150,.9)', 1.4, 'center');
    cy += 52;

    if (unlock) {
      var ur = 46, mcy = cy + 48;
      var pr = 0.5 + 0.5 * Math.sin(now / 240);
      g.save();
      g.strokeStyle = 'rgba(255,220,150,' + (0.45 + 0.45 * pr) + ')'; g.lineWidth = 2.6;
      g.beginPath(); g.arc(cx, mcy, ur + 7 + 4 * pr, 0, TAU); g.stroke();
      g.restore();
      drawMedallion(g, cx, mcy, ur, unlock, true, { glow: 22 });
      for (var sp = 0; sp < 5; sp++) {
        var sa = now / 1300 + sp * TAU / 5;
        drawSparkle(g, cx + Math.cos(sa) * (ur + 20), mcy + Math.sin(sa) * (ur + 18), 5.5, '#FFF2C8', 0.5 + 0.5 * Math.abs(Math.sin(now / 400 + sp)), sa);
      }
      spaced(g, t('finalUnlock'), cx, cy + 106, '800 9.5px ' + FONT, '#FFE0A0', 1.4, 'center');
      label(g, charName(unlock), cx, cy + 126, '800 16px ' + FONT, '#FFF7EC', 'center', 'middle', w - 40);
      cy += 146;
    }

    /* 누적 기록 3칸 */
    var tw3 = (w - pad * 2 - 16) / 3;
    for (var k = 0; k < 3; k++) {
      var bx = x + pad + k * (tw3 + 8);
      rrect(g, bx, cy, tw3, 46, 14);
      g.fillStyle = 'rgba(255,240,225,.09)'; g.fill();
      g.strokeStyle = 'rgba(255,214,170,.36)'; g.lineWidth = 1.1; g.stroke();
      var v = k === 0 ? fmt(totalStars()) : k === 1 ? fmt(coinBalance) : clearedCount() + '/' + TOTAL_ROUNDS;
      label(g, v, bx + tw3 / 2, cy + 18, '800 15px ' + FONT, '#FFE9B0', 'center', 'middle');
      label(g, k === 0 ? t('totalStars') : k === 1 ? t('totalCoins') : t('albumCleared'), bx + tw3 / 2, cy + 35, '600 9px ' + FONT, 'rgba(255,230,214,.8)', 'center', 'middle');
    }
    cy += 54;

    drawButton(g, { id: 'finalRestart', x: x + pad, y: cy, w: w - pad * 2, h: 54, r: 27, style: 'gold', label: t('restartRounds'), size: 18 });
    cy += 54 + 8;
    drawButton(g, { id: 'finalFree', x: x + pad, y: cy, w: w - pad * 2, h: 38, r: 19, style: 'ghost', label: t('freeChallenge'), size: 14 });
    cy += 38 + 6;
    drawButton(g, { id: 'menu', x: x + pad, y: cy, w: w - pad * 2, h: 30, r: 15, style: 'link', label: t('menuBtn'), size: 13 });
    g.restore();
    uiOff.y = 0;
  }

  /* ---------- 실패 ---------- */
  function drawFailModal(g, now) {
    var t0 = (now - modalT0) / 1000;
    dimScreen(g, 0.66 * clamp(t0 * 5, 0, 1));
    var w = Math.min(VW - 28, 350), x = (VW - w) / 2, pad = 20;
    var h = pad + 26 + 36 + 22 + goals.length * 26 + 52 + 56 + 8 + 38 + pad;
    var y = Math.max(40, (VH - h) / 2);
    var e = spr(t0, 0, 15, 0.62);
    g.save();
    g.globalAlpha = clamp(e * 1.6, 0, 1);
    var offY = (1 - clamp(e, 0, 1.2)) * 24;
    uiOff.y = offY;
    g.translate(0, offY);
    drawModalCard(g, x, y, w, h, 28);
    var cx = x + w / 2, cy = y + pad;
    spaced(g, tf('roundOf', { n: stageNo, total: TOTAL_ROUNDS }), cx, cy + 6, '700 10px ' + FONT, 'rgba(255,180,190,.95)', 1.6, 'center');
    cy += 14;
    g.font = '800 25px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = '#FFE9EC';
    g.fillText(movesMode ? t('failTitleMoves') : t('failTitle'), cx, cy + 16, w - 30);
    cy += 34;
    g.font = '500 11.5px ' + FONT;
    var lines = wrapLines(g, movesMode ? t('failDescMoves') : t('failDesc'), w - pad * 2 - 10);
    g.fillStyle = 'rgba(255,230,224,.85)'; g.textAlign = 'center';
    for (var l = 0; l < lines.length && l < 2; l++) g.fillText(lines[l], cx, cy + 10 + l * 16);
    cy += Math.min(2, lines.length) * 16 + 10;

    for (var i = 0; i < goals.length; i++) {
      var goal = goals[i];
      var got = Math.min(goalGot(goal), goal.need);
      var rowY = cy + 12 + i * 26;
      rrect(g, x + pad, rowY - 12, w - pad * 2, 24, 12);
      g.fillStyle = 'rgba(255,240,225,.08)'; g.fill();
      drawGoalIcon(g, goal, x + pad + 15, rowY, 18);
      label(g, goalLabel(goal), x + pad + 30, rowY + 1, '600 11.5px ' + FONT, 'rgba(255,240,230,.94)', 'left', 'middle', w - pad * 2 - 110);
      label(g, (goal.kind === 'score' ? fmt(got) : got) + ' / ' + goalNeedText(goal), x + w - pad - 12, rowY + 1, '800 11.5px ' + FONT, got >= goal.need ? '#9BE7A8' : '#FFC0CC', 'right', 'middle');
    }
    cy += goals.length * 26;

    label(g, fmt(score), cx, cy + 18, '800 26px ' + FONT, '#FFF4EC', 'center', 'middle');
    cy += 52;
    drawButton(g, { id: 'retry', x: x + pad, y: cy, w: w - pad * 2, h: 54, r: 27, style: 'gold', label: t('retry'), size: 19 });
    cy += 54 + 8;
    drawButton(g, { id: 'menu', x: x + pad, y: cy, w: w - pad * 2, h: 38, r: 19, style: 'ghost', label: t('menuBtn'), size: 14 });
    g.restore();
    uiOff.y = 0;
  }

  /* ---------- 무한 60초 결과 ---------- */
  function drawOverModal(g, now) {
    var t0 = (now - modalT0) / 1000;
    dimScreen(g, 0.66 * clamp(t0 * 5, 0, 1));
    var w = Math.min(VW - 28, 350), x = (VW - w) / 2, pad = 20;
    var h = pad + 26 + 60 + 26 + 20 + 70 + 56 + 8 + 38 + pad;
    var y = Math.max(40, (VH - h) / 2);
    var e = spr(t0, 0, 15, 0.62);
    g.save();
    g.globalAlpha = clamp(e * 1.6, 0, 1);
    var offY = (1 - clamp(e, 0, 1.2)) * 24;
    uiOff.y = offY;
    g.translate(0, offY);
    drawModalCard(g, x, y, w, h, 28);
    var cx = x + w / 2, cy = y + pad;
    spaced(g, t('overTitle'), cx, cy + 6, '700 10px ' + FONT, 'rgba(255,214,150,.95)', 1.6, 'center');
    cy += 16;
    label(g, fmt(score), cx, cy + 30, '800 44px ' + FONT, goldFill(g, cy + 8, cy + 52), 'center', 'middle');
    cy += 62;
    if (endSandbox.isRecord) {
      label(g, t('newRecord'), cx, cy + 10, '800 14px ' + FONT, '#FFE27A', 'center', 'middle');
    }
    label(g, t('overDesc'), cx, cy + (endSandbox.isRecord ? 30 : 10), '500 11.5px ' + FONT, 'rgba(255,232,224,.82)', 'center', 'middle');
    cy += 46;

    var tw3 = (w - pad * 2 - 16) / 3;
    var vals = ['×' + Math.max(1, maxCombo), String(maxChain), fmt(poppedTotal)];
    var lbls = [t('maxCombo'), t('longest'), t('popped')];
    for (var k = 0; k < 3; k++) {
      var bx = x + pad + k * (tw3 + 8);
      rrect(g, bx, cy, tw3, 54, 14);
      g.fillStyle = 'rgba(255,240,225,.09)'; g.fill();
      g.strokeStyle = 'rgba(255,214,170,.36)'; g.lineWidth = 1.1; g.stroke();
      label(g, vals[k], bx + tw3 / 2, cy + 20, '800 16px ' + FONT, '#FFE9B0', 'center', 'middle');
      label(g, lbls[k], bx + tw3 / 2, cy + 40, '600 9px ' + FONT, 'rgba(255,230,214,.8)', 'center', 'middle', tw3 - 8);
    }
    cy += 54 + 4;

    drawButton(g, { id: 'again', x: x + pad, y: cy, w: w - pad * 2, h: 54, r: 27, style: 'gold', label: t('playAgain'), size: 19 });
    cy += 54 + 8;
    drawButton(g, { id: 'menu', x: x + pad, y: cy, w: w - pad * 2, h: 38, r: 19, style: 'ghost', label: t('menuBtn'), size: 14 });
    g.restore();
    uiOff.y = 0;
  }

  /* ---------- 일시정지 ---------- */
  function drawPauseModal(g, now) {
    var t0 = (now - modalT0) / 1000;
    dimScreen(g, 0.62 * clamp(t0 * 5, 0, 1));
    var w = Math.min(VW - 40, 330), x = (VW - w) / 2, pad = 20;
    var h = pad + 34 + 22 + 54 + 6 + 44 * 4 + 3 * 8 + pad;
    var y = Math.max(60, (VH - h) / 2);
    var e = spr(t0, 0, 15, 0.62);
    g.save();
    g.globalAlpha = clamp(e * 1.6, 0, 1);
    var offY = (1 - clamp(e, 0, 1.2)) * 24;
    uiOff.y = offY;
    g.translate(0, offY);
    drawModalCard(g, x, y, w, h, 28);
    var cx = x + w / 2, cy = y + pad;
    drawRoundIconButton(g, 'resumeX', cx, cy + 14, 20, 'pause');
    cy += 40;
    g.font = '800 24px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = goldFill(g, cy, cy + 26);
    g.fillText(t('pauseTitle'), cx, cy + 10);
    cy += 24;
    if (MODE === 'stage') {
      spaced(g, tf('roundOf', { n: stageNo, total: TOTAL_ROUNDS }), cx, cy + 8, '700 10px ' + FONT, 'rgba(255,214,150,.95)', 1.6, 'center');
    } else spaced(g, t('modeInfinite'), cx, cy + 8, '700 10px ' + FONT, 'rgba(255,214,150,.95)', 1.6, 'center');
    cy += 22;

    drawButton(g, { id: 'resume', x: x + pad, y: cy, w: w - pad * 2, h: 52, r: 26, style: 'gold', label: t('resume'), size: 19 });
    cy += 52 + 8;
    drawButton(g, { id: 'restart', x: x + pad, y: cy, w: w - pad * 2, h: 42, r: 21, style: 'ghost', label: t('restart'), size: 15 });
    cy += 42 + 8;
    drawButton(g, { id: 'sound', x: x + pad, y: cy, w: w - pad * 2, h: 42, r: 21, style: 'ghost', label: muted ? t('soundOn') : t('soundOff'), size: 15, on: !muted });
    cy += 42 + 8;
    drawButton(g, { id: 'menu', x: x + pad, y: cy, w: w - pad * 2, h: 42, r: 21, style: 'ghost', label: t('menuBtn'), size: 15 });
    g.restore();
    uiOff.y = 0;
  }

  /* ---------- 캐릭터 도감 ---------- */
  function drawAlbumModal(g, now) {
    var t0 = (now - modalT0) / 1000;
    dimScreen(g, 0.74 * clamp(t0 * 5, 0, 1));
    var w = Math.min(VW - 18, 376), x = (VW - w) / 2, pad = 14;
    var h = Math.min(VH - 32, 566);
    var y = (VH - h) / 2;
    var e = spr(t0, 0, 15, 0.62);
    g.save();
    g.globalAlpha = clamp(e * 1.6, 0, 1);
    var offY = (1 - clamp(e, 0, 1.2)) * 24;
    uiOff.y = offY;
    g.translate(0, offY);
    drawModalCard(g, x, y, w, h, 26);

    var cx = x + w / 2, cy = y + 14;
    g.font = '800 20px ' + FONT; g.textAlign = 'left'; g.textBaseline = 'middle';
    g.fillStyle = goldFill(g, cy, cy + 24);
    g.fillText(t('albumTitle'), x + pad + 6, cy + 14);
    drawRoundIconButton(g, 'albumClose', x + w - 28, cy + 14, 15, 'close');
    cy += 36;

    /* 요약 */
    spaced(g, unlockedCount() + ' / ' + CHARS.length, x + pad + 6, cy + 6, '800 11px ' + FONT, '#FFE9B0', 1.2, 'left');
    label(g, t('totalCoins') + ' ' + fmt(coinBalance), x + w - pad - 6, cy + 6, '600 10.5px ' + FONT, 'rgba(255,232,214,.85)', 'right', 'middle');
    var starTxtW = 0;
    g.font = '600 10.5px ' + FONT;
    var starStr = t('totalStars') + ' ' + fmt(totalStars());
    var clearStr = t('clearedWord') + ' ' + clearedCount() + '/' + TOTAL_ROUNDS;
    label(g, clearStr, x + w - pad - 6, cy + 22, '600 10.5px ' + FONT, 'rgba(255,232,214,.85)', 'right', 'middle');
    label(g, starStr, x + w - pad - 6 - g.measureText(clearStr).width - 14, cy + 22, '600 10.5px ' + FONT, 'rgba(255,232,214,.85)', 'right', 'middle');
    cy += 32;

    /* 부스터 — 도감·스테이지 접힘 칩 안에서도 그대로 켜고 끌 수 있다 (v42) */
    spaced(g, t('boostTitle'), x + pad + 6, cy + 4, '700 9.5px ' + FONT, 'rgba(255,214,150,.95)', 1.5, 'left');
    cy += 10;
    var mbw = (w - pad * 2 - 8) / 2;
    drawModalBooster(g, 'boostBomb', x + pad, cy, mbw, 34, 'bomb', t('boostBomb'), 50, boostBomb);
    drawModalBooster(g, 'boostTime', x + pad + mbw + 8, cy, mbw, 34, 'moves', tf('boostMoves', { n: 5 }), 40, boostTime);
    cy += 42;

    /* 캐릭터 10종 — 2열 × 5줄 */
    var colW = (w - pad * 2 - 8) / 2;
    var rowH = 46;
    for (var i = 0; i < CHARS.length; i++) {
      var cc = CHARS[i];
      var col = i % 2, row = Math.floor(i / 2);
      var bx = x + pad + col * (colW + 8);
      var by = cy + row * rowH;
      var un = charUnlocked(i);
      g.save();
      rrect(g, bx, by, colW, rowH - 5, 13);
      g.fillStyle = un ? 'rgba(255,236,210,.12)' : 'rgba(255,240,225,.05)';
      g.fill();
      g.strokeStyle = un ? 'rgba(255,214,150,.55)' : 'rgba(255,214,150,.2)'; g.lineWidth = 1.1; g.stroke();
      g.restore();
      drawMedallion(g, bx + 22, by + (rowH - 5) / 2, 17.5, cc, un, { glow: 6 });
      label(g, charName(cc), bx + 46, by + 15, '800 11.5px ' + FONT, un ? '#FFF6EA' : 'rgba(255,230,220,.55)', 'left', 'middle', colW - 52);
      var subTxt = charStep(cc) + ' · ' + (un ? '✓' : 'R' + cc.round);
      label(g, subTxt, bx + 46, by + 31, '600 9.5px ' + FONT, un ? '#FFC7DD' : 'rgba(255,214,170,.7)', 'left', 'middle', colW - 52);
    }
    cy += 5 * rowH + 4;

    /* 라운드 별 진행 — 5×4 격자 */
    spaced(g, t('roundsLabel'), x + pad + 6, cy + 6, '700 9.5px ' + FONT, 'rgba(255,214,150,.95)', 1.5, 'left');
    cy += 16;
    var cw5 = (w - pad * 2 - 4 * 5) / 5, ch5 = Math.min(36, (y + h - 12 - cy - 3 * 5) / 4);
    var opened = Math.max(maxStage, 1);
    for (var r = 1; r <= TOTAL_ROUNDS; r++) {
      var rr = Math.floor((r - 1) / 5), c5 = (r - 1) % 5;
      var rx = x + pad + c5 * (cw5 + 5);
      var ry2 = cy + rr * (ch5 + 5);
      var st = starsOf[r] || 0;
      var isOpen = r <= opened;
      var isCur = r === stageNo;
      rrect(g, rx, ry2, cw5, ch5, 10);
      if (st > 0) {
        var cg = g.createLinearGradient(0, ry2, 0, ry2 + ch5);
        cg.addColorStop(0, 'rgba(255,226,160,.9)'); cg.addColorStop(1, 'rgba(231,160,80,.9)');
        g.fillStyle = cg;
      } else g.fillStyle = isOpen ? 'rgba(255,240,225,.12)' : 'rgba(255,240,225,.05)';
      g.fill();
      g.lineWidth = isCur ? 2 : 1;
      g.strokeStyle = isCur ? '#FFF3C4' : (isOpen ? 'rgba(255,214,150,.5)' : 'rgba(255,214,150,.2)');
      rrect(g, rx + 0.5, ry2 + 0.5, cw5 - 1, ch5 - 1, 10); g.stroke();
      label(g, String(r), rx + cw5 / 2, ry2 + ch5 * 0.36, '800 12px ' + FONT, st > 0 ? '#4A1B26' : (isOpen ? '#FFF1E0' : 'rgba(255,220,200,.4)'), 'center', 'middle');
      for (var s = 0; s < 3; s++) {
        icoStar(g, rx + cw5 / 2 + (s - 1) * 9, ry2 + ch5 * 0.72, 3.4, s < st ? (st > 0 ? '#7A3E10' : '#FFD469') : 'rgba(255,214,150,.22)', null);
      }
      if (isOpen) addHitRect('round_' + r, rx, ry2, cw5, ch5);
      else icoLock(g, rx + cw5 - 10, ry2 + 10, 7, 'rgba(255,220,200,.45)');
    }
    g.restore();
    uiOff.y = 0;
  }

  /* ---------- 언어 선택 ---------- */
  function drawLangModal(g, now) {
    var t0 = (now - modalT0) / 1000;
    dimScreen(g, 0.72 * clamp(t0 * 5, 0, 1));
    var w = Math.min(VW - 30, 344), x = (VW - w) / 2;
    var rows = 6, bh = 40, gap = 5;
    var h = 50 + rows * (bh + gap) + 12;
    var y = (VH - h) / 2;
    var e = spr(t0, 0, 15, 0.62);
    g.save();
    g.globalAlpha = clamp(e * 1.6, 0, 1);
    var offY = (1 - clamp(e, 0, 1.2)) * 24;
    uiOff.y = offY;
    g.translate(0, offY);
    drawModalCard(g, x, y, w, h, 24);
    g.font = '800 18px ' + FONT; g.textAlign = 'left'; g.textBaseline = 'middle';
    g.fillStyle = goldFill(g, y + 12, y + 36);
    g.fillText(t('lang'), x + 18, y + 26);
    drawRoundIconButton(g, 'langClose', x + w - 26, y + 26, 14, 'close');
    var cw = (w - 24 - 8) / 2;
    for (var i = 0; i < LANGS.length; i++) {
      var code = LANGS[i];
      var col = i % 2, row = Math.floor(i / 2);
      var bx = x + 12 + col * (cw + 8);
      var by = y + 48 + row * (bh + gap);
      var on = code === LANG;
      g.save();
      rrect(g, bx, by, cw, bh, 14);
      if (on) {
        var gg = g.createLinearGradient(0, by, 0, by + bh);
        gg.addColorStop(0, '#FFE9B8'); gg.addColorStop(1, '#E7A050');
        g.fillStyle = gg;
      } else g.fillStyle = 'rgba(48,12,30,.6)';
      g.fill();
      g.lineWidth = on ? 1.8 : 1.1;
      g.strokeStyle = on ? '#FFF3C4' : 'rgba(255,214,170,.42)';
      rrect(g, bx + 0.6, by + 0.6, cw - 1.2, bh - 1.2, 14); g.stroke();
      g.font = (on ? '800 ' : '600 ') + '12.5px ' + FONT;
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillStyle = on ? '#4A1B26' : '#FFF2E6';
      g.fillText(NATIVE[code], bx + cw / 2, by + bh / 2 + 1, cw - 14);
      g.restore();
      addHitRect('lang_' + code, bx, by, cw, bh);
    }
    g.restore();
  }

  /* =========================================================
     21. 매 프레임 갱신
     ========================================================= */
  function update(dt) {
    var i;

    /* 클리어 직전 2초는 보드를 멈춘다 — 콤보 도중 화면이 튀지 않고 '왜 깼는지' 배너를 읽게 */
    /* 히트스톱 — 긴 연결(6·8+)과 폭발 순간 아주 짧게 물리를 멈춰 타격감을 남긴다 */
    if (hitStop > 0) {
      hitStop = Math.max(0, hitStop - dt);
    } else if (!paused && !finishing) {
      acc += dt;
      var fixed = 1 / 120, guard = 0;
      while (acc >= fixed && guard < 8) {
        stepPhysics(fixed);
        acc -= fixed;
        guard++;
      }
      if (guard >= 8) acc = 0;
    }

    if (state === 'play' && !paused && modal === null) {
      if (finishing) {
        finishDelay -= dt;
        bannerT += dt;
        if (finishDelay <= 0) finishStage();
      } else {
        if (movesMode) {
          /* 이동 제한 — 마지막 수의 폭발을 보여 준 뒤 실패 판정 */
          if (endTimer > 0) {
            endTimer -= dt;
            if (endTimer <= 0) { movesLeft = 0; failStage(); }
          }
        } else {
          timeLeft -= dt;
          if (timeLeft <= 0) {
            timeLeft = 0;
            if (MODE === 'stage') failStage(); else endSandbox();
          }
        }
        if (state === 'play') {
          if (combo > 0) {
            comboT -= dt;
            if (comboT <= 0) combo = 0;
          }
          if (feverLeft > 0) {
            feverLeft -= dt;
            feverGauge = clamp(100 * (feverLeft / FEVER_DUR), 0, 100);
            if (feverLeft <= 0) { feverLeft = 0; feverGauge = 0; }
          }
          processSpawns(dt);
          /* 막힘 방지 — 판이 가라앉았는데 놓을 수 있는 연결이 없으면 저절로 섞는다 */
          if (!dragging && pending <= 0 && boomQueue.length === 0 && ghosts.length === 0) {
            deadT += dt;
            if (deadT > 0.4) {
              deadT = 0;
              if (!hasValidMove()) autoShuffle();
            }
          } else {
            deadT = 0;
          }
        }
      }

      for (i = boomQueue.length - 1; i >= 0; i--) {
        boomQueue[i].t -= dt;
        if (boomQueue[i].t <= 0) {
          var bb = boomQueue[i].b;
          boomQueue.splice(i, 1);
          fireSpecial(bb);
        }
      }
    }

    for (i = 0; i < beads.length; i++) {
      var b = beads[i];
      if (b.scale < 1) b.scale = Math.min(1, b.scale + dt * 4.2);
      if (b.flash > 0) b.flash = Math.max(0, b.flash - dt * 2.2);
      if (b.crack > 0) b.crack = Math.max(0, b.crack - dt * 2.4);
      if (b.trail > 0) b.trail = Math.max(0, b.trail - dt);
    }
    for (i = ghosts.length - 1; i >= 0; i--) {
      ghosts[i].t += dt;
      if (ghosts[i].t > ghosts[i].dur + ghosts[i].delay) ghosts.splice(i, 1);
    }
    for (i = parts.length - 1; i >= 0; i--) {
      var p = parts[i];
      p.t += dt;
      if (p.t >= p.dur) { parts.splice(i, 1); continue; }
      p.vy += p.g * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
    for (i = texts.length - 1; i >= 0; i--) {
      texts[i].t += dt;
      if (texts[i].t >= texts[i].dur) texts.splice(i, 1);
    }
    for (i = waves.length - 1; i >= 0; i--) {
      waves[i].t += dt;
      if (waves[i].t >= waves[i].dur) waves.splice(i, 1);
    }
    for (i = beams.length - 1; i >= 0; i--) {
      beams[i].t += dt;
      if (beams[i].t >= beams[i].dur) beams.splice(i, 1);
    }
    if (fxTimer > 0) {
      fxTimer = Math.max(0, fxTimer - dt);
      if (fxTimer === 0) fxChain = 0;
    }
    if (shakeT > 0) { shakeT = Math.max(0, shakeT - dt); if (shakeT === 0) shakeMag = 0; }
    if (flash > 0) flash = Math.max(0, flash - dt * 2.6);
    if (scorePulse > 0) scorePulse = Math.max(0, scorePulse - dt * 1.4);
    if (comboBump > 0) comboBump = Math.max(0, comboBump - dt * 1.6);
    if (movesPulse > 0) movesPulse = Math.max(0, movesPulse - dt * 1.8);
    for (i = 0; i < goals.length; i++) {
      if (goals[i]._hit > 0) goals[i]._hit = Math.max(0, goals[i]._hit - dt * 4);
    }
  }

  /* =========================================================
     22. 렌더 파이프라인
     ========================================================= */
  function render(now) {
    hits = [];
    ctx.setTransform(VDPR, 0, 0, VDPR, 0, 0);
    ctx.clearRect(0, 0, VW, VH);

    if (state === 'intro') {
      drawBackdrop(ctx, now, false);
      uiTx.active = true;
      var mu = Math.min(VW / MENU_W, VH / MENU_H);
      uiTx.mu = mu;
      uiTx.ox = (VW - MENU_W * mu) / 2;
      uiTx.oy = (VH - MENU_H * mu) / 2;
      ctx.save();
      ctx.translate(uiTx.ox, uiTx.oy);
      ctx.scale(mu, mu);
      if (ready) drawMenu(ctx, now);
      ctx.restore();
      uiTx.active = false;
      if (modal) {
        hits = [];
        if (modal === 'album') drawAlbumModal(ctx, now);
        else if (modal === 'lang') drawLangModal(ctx, now);
      }
      syncPromo();
      return;
    }

    drawBackdrop(ctx, now, true);
    drawBoardScene(ctx, now);
    drawPlayHud(ctx, now);
    drawDock(ctx, now);

    if (modal) {
      hits = [];
      if (modal === 'pause') drawPauseModal(ctx, now);
      else if (modal === 'clear') drawClearModal(ctx, now);
      else if (modal === 'final') drawFinalModal(ctx, now);
      else if (modal === 'fail') drawFailModal(ctx, now);
      else if (modal === 'over') drawOverModal(ctx, now);
      else if (modal === 'album') drawAlbumModal(ctx, now);
      else if (modal === 'lang') drawLangModal(ctx, now);
    }
    syncPromo();
  }

  /* =========================================================
     22b. 타이틀 하단 홍보 링크(Ajak Studio ↗ · Ajak ↗)
     실제 <a href> 두 개 — 캔버스 클릭 핸들러가 아니라 DOM 링크라 팝업 차단에 걸리지 않고
     보조기술에도 그대로 노출된다. 타이틀(intro)에서만 보이고 플레이·클리어·실패·일시정지·
     모달에서는 즉시 hidden. 위치는 캔버스 메뉴(설계 좌표 390×844 · uiTx)의 옛 푸터 자리.
     ========================================================= */
  var promoNav = document.getElementById('promo-row');
  var promoOn = null;
  var promoSafeB = 0;
  var promoPos = '';
  function readSafeBottom() {
    try {
      promoSafeB = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--safe-bottom')) || 0;
    } catch (e) { promoSafeB = 0; }
  }
  function syncPromo() {
    if (!promoNav) return;
    var show = state === 'intro' && modal === null;
    if (!show) {
      if (promoOn !== false) { promoNav.hidden = true; promoOn = false; }
      return;
    }
    var cx = VW * 0.5;                          /* uiTx.ox + 195 * mu — 언제나 가로 가운데 */
    var cy = uiTx.oy + 817 * uiTx.mu;           /* v42 첫 화면 새 푸터 자리 */
    var maxCy = VH - promoSafeB - 4 - 22;       /* 44px 터치 영역(위아래 22)이 안전영역 위로 */
    if (cy > maxCy) cy = maxCy;
    var pos = cx.toFixed(2) + ',' + cy.toFixed(2);
    if (pos !== promoPos) {
      promoPos = pos;
      promoNav.style.left = cx.toFixed(2) + 'px';
      promoNav.style.top = cy.toFixed(2) + 'px';
    }
    if (promoOn !== true) { promoNav.hidden = false; promoOn = true; }
  }

  function frame(ts) {
    requestAnimationFrame(frame);
    if (!lastFrame) lastFrame = ts;
    var dt = Math.min(0.05, Math.max(0, (ts - lastFrame) / 1000));
    lastFrame = ts;
    nowMs = ts;
    stepButtons(dt);
    update(dt);
    render(ts);
  }

  /* =========================================================
     23. 포인터 · 키보드 — 캔버스 위 히트 영역이 먼저, 그다음 판 조작
     ========================================================= */
  function screenPoint(ev) {
    var r = cv.getBoundingClientRect();
    return { x: ev.clientX - r.left, y: ev.clientY - r.top };
  }
  function toBoard(p) { return { x: p.x - board.x, y: p.y - board.y }; }

  function boardDown(ev, p) {
    var bp = toBoard(p);
    if (armedItem) { useItemAt(armedItem, bp); return; }
    var b = beadAt(bp.x, bp.y, 1.06);
    qaEv.down++;
    if (b) qaEv.hits++;
    if (!b) return;
    try { cv.setPointerCapture(ev.pointerId); } catch (e) {}
    if (b.bomb || b.sp) {
      queueSpecial(b, 0);
      sfxClick();
      return;
    }
    dragging = true;
    chain = [b];
    chainType = b.type;
    dragLast = bp;
    b.flash = 0.3;
    sfxChain(0);
  }

  function releasePointer() {
    if (!dragging) return;
    dragging = false;
    commitChain();
  }

  cv.addEventListener('pointerdown', function (ev) {
    if (ev.button != null && ev.button !== 0) return;
    ev.preventDefault();
    var p = screenPoint(ev);
    var h = hitAt(p.x, p.y);
    if (h) {
      var s = bst(h.id);
      s.target = 1;
      activePress = { id: h.id };
      try { cv.setPointerCapture(ev.pointerId); } catch (e) {}
      return;
    }
    if (state === 'play' && !locked()) boardDown(ev, p);
  });

  cv.addEventListener('pointermove', function (ev) {
    if (!dragging) return;
    ev.preventDefault();
    qaEv.move++;
    var list = ev.getCoalescedEvents ? ev.getCoalescedEvents() : null;
    if (list && list.length) {
      for (var i = 0; i < list.length; i++) {
        var q = toBoard(screenPoint(list[i]));
        extendPath(dragLast.x, dragLast.y, q.x, q.y);
        dragLast = q;
      }
    } else {
      var bp = toBoard(screenPoint(ev));
      extendPath(dragLast.x, dragLast.y, bp.x, bp.y);
      dragLast = bp;
    }
  });

  cv.addEventListener('pointerup', function (ev) {
    ev.preventDefault();
    var p = screenPoint(ev);
    if (activePress) {
      var id = activePress.id;
      activePress = null;
      var s = bst(id);
      if (s) s.target = 0;
      var h = hitAt(p.x, p.y);
      if (h && h.id === id) fireHit(id);
      return;
    }
    if (dragging) { qaEv.up++; releasePointer(); }
  });

  cv.addEventListener('pointercancel', function () {
    activePress = null;
    releaseAllButtons();
    dragging = false;
    chain = [];
    chainType = -1;
  });
  cv.addEventListener('contextmenu', function (ev) { ev.preventDefault(); });
  document.addEventListener('gesturestart', function (ev) { ev.preventDefault(); });

  function fireHit(id) {
    if (id === 'sound') { toggleSound(); return; }
    if (id === 'lang') { openLang(); return; }
    if (id === 'langClose') { closeLang(); return; }
    if (id.indexOf('lang_') === 0) { pickLang(id.slice(5)); closeLang(); return; }
    if (id === 'albumClose') { closeAlbum(); return; }

    if (state === 'intro') {
      if (id === 'play') { sfxClick(); startStage(maxStage > TOTAL_ROUNDS ? 1 : stageNo); return; }
      if (id === 'endless') { sfxClick(); startSandbox(); return; }
      if (id === 'menuCollection') { openAlbum(); return; }
      if (id === 'boostBomb') { toggleBoost('bomb'); return; }
      if (id === 'boostTime') { toggleBoost('time'); return; }
      return;
    }

    if (id.indexOf('round_') === 0) {
      var n = parseInt(id.slice(6), 10);
      if (n >= 1 && n <= Math.max(maxStage, 1)) { closeAlbum(); sfxClick(); startStage(n); }
      return;
    }
    if (id === 'pause') { openPause(); return; }
    if (id === 'resume' || id === 'resumeX') { closePause(); return; }
    if (id === 'restart') { sfxClick(); retryRound(); return; }
    if (id === 'menu') { sfxClick(); showIntro(); return; }
    if (id === 'next') { sfxClick(); nextRound(); return; }
    if (id === 'retry') { sfxClick(); retryRound(); return; }
    if (id === 'again') { sfxClick(); startSandbox(); return; }
    if (id === 'finalRestart') { sfxClick(); startStage(1); return; }
    if (id === 'finalFree') {
      sfxClick();
      if (maxStage < TOTAL_ROUNDS + 1) { maxStage = TOTAL_ROUNDS + 1; saveStage(); }
      startStage(TOTAL_ROUNDS + 1);
      return;
    }
    if (id.indexOf('item_') === 0) { armItem(id.slice(5)); return; }
  }

  window.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape') {
      if (modal === 'album') { closeAlbum(); return; }
      if (modal === 'lang') { closeLang(); return; }
      if (modal === 'pause') { closePause(); return; }
      if (state === 'play' && modal === null) { openPause(); return; }
      return;
    }
    if (ev.code === 'Space' || ev.key === ' ') {
      if (modal) return;
      if (state === 'play') { ev.preventDefault(); shuffle(); }
      else if (state === 'intro') { ev.preventDefault(); sfxClick(); startStage(maxStage > TOTAL_ROUNDS ? 1 : stageNo); }
      else if (state === 'clear') { ev.preventDefault(); nextRound(); }
      else if (state === 'fail') { ev.preventDefault(); retryRound(); }
    }
  });

  document.addEventListener('visibilitychange', function () {
    if (document.hidden && state === 'play' && modal === null && !finishing) openPause();
    if (!document.hidden) lastFrame = 0;
  });

  /* =========================================================
     24. 시작
     ========================================================= */
  function onImagesReady() {
    if (ready) return;
    ready = true;
    buildSprites();
    fillBoard();
  }

  function loadImages() {
    var list = [], i;
    for (i = 0; i < TYPES.length; i++) {
      var im = new Image();
      im.src = TYPES[i].file;
      list.push(im);
      beadImgs.push(im);
    }
    for (i = 0; i < CHARS.length; i++) {
      var cim = new Image();
      cim.src = CHARS[i].img;
      charImgs.push(cim);
      list.push(cim);
    }
    heroImg.src = 'chars/hero-king.webp';
    list.push(heroImg);

    var left2 = 0;
    function done() { if (left2 > 0 && --left2 === 0) onImagesReady(); }
    for (i = 0; i < list.length; i++) {
      if (list[i].complete && list[i].naturalWidth) continue;
      left2++;
      list[i].addEventListener('load', done);
      list[i].addEventListener('error', done);
    }
    if (left2 === 0) { onImagesReady(); return; }
    setTimeout(function () { if (!ready) onImagesReady(); }, 1600);
  }

  var resizeTimer = 0;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      applyLayout();
      if (state === 'intro') fillBoard();
    }, 120);
  });
  window.addEventListener('orientationchange', function () {
    setTimeout(function () { applyLayout(); if (state === 'intro') fillBoard(); }, 260);
  });

  initSprites();
  applyLang(LANG);
  applyLayout();
  introT0 = (window.performance && performance.now) ? performance.now() : Date.now();
  loadImages();
  requestAnimationFrame(frame);

  /* =========================================================
     25. QA(검수용) — ?qa=1 일 때만 열린다
     ========================================================= */
  if (QA_ON) {
    window.addEventListener('error', function (ev) {
      if (window.__KOMI_QA) window.__KOMI_QA.errors.push(String(ev.message || ev.error));
    });
    window.__KOMI_QA = {
      errors: window.__KOMI_ERR || [],
      info: function () {
        return {
          state: state, modal: modal, mode: MODE, stage: stageNo, maxStage: maxStage, totalRounds: TOTAL_ROUNDS,
          score: score, combo: combo, maxCombo: maxCombo, maxChain: maxChain,
          popped: poppedTotal, time: timeLeft, timeLimit: timeLimit,
          movesMode: movesMode, movesLeft: movesLeft, moveLimit: moveLimit, endTimer: endTimer,
          fever: feverLeft, gauge: feverGauge,
          beads: beads.length, pending: pending, R: R, W: W, H: H, chain: chain.length,
          board: { x: board.x, y: board.y, w: board.w, h: board.h },
          goals: goals.map(function (g) { return { kind: g.kind, type: g.type, need: g.need, got: goalGot(g) }; }),
          ice: iceBroken, iceOnBoard: iceOnBoard(), bombs: bombsPopped,
          specials: specialsPopped, lines: lineClears, onBoard: specialCount(), fxChain: fxChain,
          coins: coinBalance, starsWon: starsWon, coinsWon: coinsWon, bonus: bonusWon,
          items: { hammer: items.hammer, bomb: items.bomb, shuffle: items.shuffle },
          armed: armedItem, itemWon: itemWonKey + ' +' + itemWonN,
          appearedChar: appearedChar ? appearedChar.id : -1,
          chars: Object.keys(charSet).map(Number).filter(function (k) { return !!charSet[k]; }),
          starsOf: starsOf, finishing: finishing,
          panels: { intro: state === 'intro', pause: modal === 'pause', clear: modal === 'clear', fail: modal === 'fail', over: modal === 'over', final: modal === 'final', album: modal === 'album', lang: modal === 'lang' },
          tier: activeTypes.length,
          econV2: recall(S_ECON),
          charBombs: cbCount(),
          cbFired: cbFired.slice(-12),
          ev: qaEv
        };
      },
      hits: function () {
        return hits.map(function (h) { return { id: h.id, kind: h.kind, x: h.x, y: h.y, w: h.w || 0, h: h.h || 0, r: h.r || 0 }; });
      },
      fire: function (id) { fireHit(id); },
      press: function (id) {
        var h = null;
        for (var i = 0; i < hits.length; i++) if (hits[i].id === id) h = hits[i];
        if (!h) return null;
        return { x: h.kind === 'circle' ? h.x : h.x + h.w / 2, y: h.kind === 'circle' ? h.y : h.y + h.h / 2 };
      },
      step: function (sec) {
        var n = Math.max(1, Math.round((sec || 0.1) * 60));
        for (var i = 0; i < n; i++) update(1 / 60);
      },
      beads: function () {
        return beads.map(function (b) { return { x: b.x, y: b.y, r: b.r, type: b.type, bomb: b.bomb, ice: b.ice, sp: b.sp, colorType: b.colorType, cb: b.cb ? b.cb.tier : 0, cbKey: b.cb ? b.cb.key : '' }; });
      },
      tapSpecial: function (kind) {
        for (var i = 0; i < beads.length; i++) {
          var b = beads[i];
          if (kind === 'rainbow' ? b.bomb : b.sp === kind) { fireSpecial(b); return { x: b.x, y: b.y }; }
        }
        return null;
      },
      fireSpecials: function () {
        var list = [], i;
        for (i = 0; i < beads.length; i++) if (beads[i].bomb || beads[i].sp) list.push(beads[i]);
        for (i = 0; i < list.length; i++) fireSpecial(list[i]);
        return list.length;
      },
      moves: function (n) { movesLeft = n; lastMoves = -1; },
      spawn: function (kind) { spawnSpecial(kind, W * 0.5, H * 0.5, 0); },
      spawnChar: function (tier, x, y, key, colorType) {
        var b = spawnCharBombAt(tier, x == null ? W * 0.5 : x, y == null ? H * 0.5 : y, colorType == null ? 0 : colorType, key);
        return { x: b.x, y: b.y, r: b.r, tier: b.cb.tier, key: b.cb.key };
      },
      fireCharTier: function (tier) {
        for (var i = 0; i < beads.length; i++) {
          var b = beads[i];
          if (b.cb && (!tier || b.cb.tier === tier)) { fireSpecial(b); return { x: b.x, y: b.y, tier: b.cb.tier, key: b.cb.key }; }
        }
        return null;
      },
      pathOf: function (n, type) {
        var pool = [], i;
        for (i = 0; i < beads.length; i++) {
          var b = beads[i];
          if (b.bomb || b.sp || b.type < 0) continue;
          pool.push(b);
        }
        if (!pool.length) return null;
        if (type == null) type = pool[(Math.random() * pool.length) | 0].type;
        var seeds = pool.filter(function (b) { return b.type === type; });
        for (var s = 0; s < seeds.length; s++) {
          var cur = seeds[s], list = [cur], used = [cur];
          if (beadAt(cur.x, cur.y, 1.06) !== cur) continue;
          while (list.length < n) {
            var next = null, bd = 1e9;
            for (var j = 0; j < seeds.length; j++) {
              var c = seeds[j];
              if (used.indexOf(c) >= 0) continue;
              var d = Math.hypot(c.x - cur.x, c.y - cur.y);
              if (d < bd && d < (c.r + cur.r) * 1.8) { bd = d; next = c; }
            }
            if (!next) break;
            list.push(next); used.push(next); cur = next;
          }
          if (list.length >= n) return list.map(function (b) { return [b.x, b.y]; });
        }
        return null;
      },
      drag: function (pts) {
        if (!pts || !pts.length) return null;
        var b = beadAt(pts[0][0], pts[0][1], 1.06);
        if (!b || b.bomb || b.sp) return null;
        chain = [b]; chainType = b.type; dragging = true;
        dragLast = { x: pts[0][0], y: pts[0][1] };
        for (var i = 1; i < pts.length; i++) {
          extendPath(dragLast.x, dragLast.y, pts[i][0], pts[i][1]);
          dragLast = { x: pts[i][0], y: pts[i][1] };
        }
        var len = chain.length;
        dragging = false;
        commitChain();
        return { len: len };
      },
      dragType: function (type, maxN) {
        var list = [];
        for (var i = 0; i < beads.length; i++) if (beads[i].type === type && !beads[i].bomb) list.push(beads[i]);
        if (list.length < 3) return null;
        var path = [];
        var cur = list[0];
        path.push([cur.x, cur.y]);
        var used = [cur];
        for (var step = 0; step < (maxN || 8); step++) {
          var next = null, bd = 1e9;
          for (var j = 0; j < list.length; j++) {
            var cand = list[j];
            if (used.indexOf(cand) >= 0) continue;
            var d = Math.hypot(cand.x - cur.x, cand.y - cur.y);
            if (d < bd && d < cur.r * 2.4) { bd = d; next = cand; }
          }
          if (!next) break;
          used.push(next);
          path.push([next.x, next.y]);
          cur = next;
        }
        return this.drag(path);
      },
      tapBomb: function () {
        for (var i = 0; i < beads.length; i++) {
          if (beads[i].bomb) { fireSpecial(beads[i]); return true; }
        }
        return false;
      },
      start: function (n) { startStage(n || stageNo); },
      sandbox: startSandbox,
      intro: showIntro,
      pause: openPause,
      resume: closePause,
      next: nextRound,
      retry: retryRound,
      album: openAlbum,
      closeAlbum: closeAlbum,
      setLang: function (code) { pickLang(code); },
      addFever: function (v) { addFever(v); },
      setGoals: function (arr) {
        goals = arr.map(function (g) { return { kind: g.kind, type: g.type == null ? -1 : g.type, need: g.need }; });
      },
      grant: function (n) { coinBalance += n; saveCoins(); },
      setItems: function (o) {
        for (var k in o) if (typeof items[k] === 'number') items[k] = o[k];
        saveItems();
        return { hammer: items.hammer, bomb: items.bomb, shuffle: items.shuffle };
      },
      arm: function (kind) { armItem(kind); return armedItem; },
      useItem: function (kind, x, y) {
        var r = useItemAt(kind, (x == null ? null : { x: x, y: y }));
        return { ok: r, items: { hammer: items.hammer, bomb: items.bomb, shuffle: items.shuffle }, armed: armedItem };
      },
      seedIce: seedIce,
      hasValidMove: hasValidMove,
      autoShuffle: autoShuffle,
      forceTypes: function (arr) {
        var b = 0;
        for (var i = 0; i < beads.length && b < arr.length; i++) {
          if (beads[i].bomb || beads[i].sp || beads[i].type < 0) continue;
          beads[i].type = arr[b++];
        }
        return b;
      },
      setProgress: function (stars, coins, stage, chars) {
        for (var k in stars) starsOf[k] = stars[k];
        saveStars();
        if (coins != null) { coinBalance = coins; saveCoins(); }
        if (stage != null) { maxStage = stage; stageNo = Math.min(stage, TOTAL_ROUNDS); saveStage(); }
        if (chars) { for (var c = 0; c < chars.length; c++) charSet[chars[c]] = 1; saveChars(); }
      },
      resetSave: function () {
        store(S_CUR, null); store(S_STARS, null); store(S_COINS, null); store(S_CHARS, null); store(S_ITEMS, null); store(S_ECON, null);
      }
    };
  }

})();
