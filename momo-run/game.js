/* MOMO ADVENTURE RUN — game.js (세로형 · 375×812 기준)
   ─────────────────────────────────────────────────────────────
   가상 좌표: 폭 1000 단위 고정, 높이는 화면 비율에 따라 늘어난다(VH).
   배경은 클린 사진 한 장(좌우 반전 없음)을 세로 화면에 맞춰 그리고 아주 천천히 좌우로 흔든다.
   바닥 도로는 지면선 아래에서 빠르게 흐르는 표시(대시·먼지)로 속도를 보여 준다.
   · 하트 3 · 길거리 음식(+50점·코인·콤보) · 피버(무적 질주)
   · 아래 장애물은 점프/2단 점프, 위 장애물은 슬라이드로 피한다
   · 스테이지 목표 거리를 채우면 클리어 → 별점, localStorage 저장, 다음 지역 해금
   · 5개 지역 이후엔 무한 질주
*/
(function () {
  'use strict';

  /* 화면 오류를 모아 두면 검수 때 한 번에 확인할 수 있다 */
  window.__momoErr = [];
  window.addEventListener('error', (e) => { window.__momoErr.push('error: ' + (e.message || e.type)); });
  window.addEventListener('unhandledrejection', (e) => { window.__momoErr.push('reject: ' + e.reason); });

  /* ── 좌표계 (세로형) ───────────────────────────────── */
  const VW = 1000;                 // 가로는 고정
  let VH = 2165;                   // 세로는 화면 비율로 (375×812 → 2165)
  let GROUND_Y = 1665;             // 모모 발이 닿는 선
  const FLOOR_H = 500;             // 지면선 아래 여유(단위)
  const PLAYER_X = 250;            // 화면 속 모모의 x

  /* ── 스테이지 ───────────────────────────────────────── */
  /* goal = 클리어까지 달릴 거리(m) · foodGoal = 3별 조건 음식 수  (한 판 ≈ 1분 10초)
     난이도 축 — 1탄 명동은 부담 없이, 5탄 제주로 갈수록 스릴 있게
       spdStart / spdMax : 시작·최고 속도(단위/초)
       gapMul            : 장애물 사이 간격 배율 (작을수록 촘촘)
       topRate           : 위(슬라이드) 장애물 기본 비율
       mixRate           : 위+아래 복합 패턴 비율 (뒤로 갈수록 늘어난다)
       rampPow           : 거리 대비 속도 상승 곡선 (작을수록 빨리 빨라진다) */
  /* ── 구간 조명(낮 → 노을 → 밤) ────────────────────────
     배경 사진은 그대로 두고 화면 위에 색온도 한 겹을 덮어, 한 판 안에서도
     아침이 저녁으로 바뀌는 느낌을 준다.
       a     = 덮는 세기 · blend = 합성 방식
       spd   = 그 구간의 속도 배율 · gap = 장애물 간격 배율 · night = 별·불빛 표시 */
  const L_DAY = null;
  const L_DUSK = { a: 0.30, top: 'rgba(255,196,120,1)', bot: 'rgba(255,104,132,1)', blend: 'color', spd: 1.03, gap: 0.95 };
  const L_NIGHT = { a: 0.40, top: 'rgba(34,54,132,1)', bot: 'rgba(112,52,140,1)', blend: 'color', spd: 1.07, gap: 0.90, night: 1 };
  const L_DEEP = { a: 0.46, top: 'rgba(18,30,96,1)', bot: 'rgba(78,28,104,1)', blend: 'color', spd: 1.10, gap: 0.86, night: 1 };

  const STAGES = [
    { n: 1, key: 'myeongdong', bg: 'stage1', food: ['s1-1', 's1-2', 's1-3'],
      ground: ['s1-4', 's1-5'], top: 's3-6', goal: 1720, foodGoal: 60, dash: '#ffd2e2',
      spdStart: 380, spdMax: 600, gapMul: 1.16, topRate: 0.30, mixRate: 0.03, rampPow: 1.15,
      sec: ['sec1_1', 'sec1_2', 'sec1_3'], tints: [L_DAY, L_DUSK, L_NIGHT] },
    { n: 2, key: 'bukchon', bg: 'stage2', food: ['s2-1', 's2-2', 's2-3'],
      ground: ['s2-4', 's2-5'], top: 's2-6', goal: 1800, foodGoal: 64, dash: '#ffe6c2',
      spdStart: 400, spdMax: 635, gapMul: 1.05, topRate: 0.33, mixRate: 0.09, rampPow: 1.02,
      sec: ['sec2_1', 'sec2_2', 'sec2_3'], tints: [L_DAY, L_DUSK, L_NIGHT] },
    { n: 3, key: 'namsan', bg: 'stage3', food: ['s3-1', 's3-2', 's3-3'],
      ground: ['s3-4', 's3-5'], top: 's3-6', goal: 1880, foodGoal: 68, dash: '#ffd9b8',
      spdStart: 420, spdMax: 670, gapMul: 0.95, topRate: 0.36, mixRate: 0.17, rampPow: 0.92,
      sec: ['sec3_1', 'sec3_2', 'sec3_3'], tints: [L_DUSK, L_NIGHT, L_DEEP] },
    { n: 4, key: 'jagalchi', bg: 'stage4', food: ['s4-1', 's4-2', 's4-3'],
      ground: ['s4-4', 's4-6'], top: 's4-5', goal: 1960, foodGoal: 72, dash: '#cfeaff',
      spdStart: 440, spdMax: 705, gapMul: 0.87, topRate: 0.38, mixRate: 0.25, rampPow: 0.84,
      sec: ['sec4_1', 'sec4_2', 'sec4_3'], tints: [L_DAY, L_DUSK, L_NIGHT] },
    { n: 5, key: 'jeju', bg: 'stage5', food: ['s5-1', 's5-2', 's5-3'],
      ground: ['s5-4', 's5-5'], top: 's5-6', goal: 2080, foodGoal: 76, dash: '#fff0bd',
      spdStart: 460, spdMax: 740, gapMul: 0.79, topRate: 0.40, mixRate: 0.33, rampPow: 0.76,
      sec: ['sec5_1', 'sec5_2', 'sec5_3'], tints: [L_DAY, L_DUSK, L_DEEP] }
  ];

  const ASSET_V = '7';           // 이미지 교체 시 올린다 — 폰 캐시에 옛 그림이 남지 않게
  const SPRITE_SRC = {
    run: 'assets/sprites/momo-run.webp?v=' + ASSET_V,
    jump: 'assets/sprites/momo-jump.webp?v=' + ASSET_V,
    djump: 'assets/sprites/momo-djump.webp?v=' + ASSET_V,
    slide: 'assets/sprites/momo-slide.webp?v=' + ASSET_V,
    idle: 'assets/sprites/momo-idle.webp?v=' + ASSET_V,
    victory: 'assets/sprites/momo-victory.webp?v=' + ASSET_V,
    wave: 'assets/sprites/momo-wave.webp?v=' + ASSET_V
  };

  /* ── 크기·물리 ──────────────────────────────────────── */
  const M_PER_UNIT = 1 / 22;      // 22 단위 = 1m
  const PLAYER_H = 360;           // 스프라이트 높이(단위) — 3D 모모 실사형 비율(머리·귀 포함)에 맞춰 키움
  const HIT_W = 148;
  const HIT_H = 272;              // 위 장애물 판정 높이 — TOP_GAP보다 반드시 커야 "서서는 못 지나간다"
  const SLIDE_HIT_H = 132;
  const TOP_GAP = 246;            // 위 장애물의 아래 끝 = 지면선 - 246 (슬라이드 스프라이트 높이 202보다 44 위 → 눈으로 봐도 여유)
  const GRAVITY = 2700;
  const JUMP_V = 1180;            // 최고 높이 ≈ 258 단위
  const DJUMP_V = 1080;
  const SLIDE_TIME = 0.58;        // 한 번 탭했을 때 숙이고 있는 시간 — 짧고 경쾌하게(넓은 위 장애물은 밑 보호가 이어받는다)
  const SLIDE_HOLD_MAX = 1.40;    // 꾹 누르고 있어도 이 이상은 못 버틴다(너무 쉬워지지 않게)
  const SLIDE_MIN = 0.33;         // 손을 일찍 떼도 최소 이만큼은 숙인 자세 유지
  const FAST_DROP_V = 1900;       // 공중에서 슬라이드 → 바닥으로 빠르게 내려온다
  const SPEED_START = 400;        // 스테이지 값이 없을 때의 기본값
  const SPEED_MAX = 690;
  const CELEBRATE_SRC = 'assets/celebration/record.webp?v=2';   // 사용자가 보내 줄 축하 이미지 자리
  const FEVER_TIME = 7.2;
  const FEVER_MAX = 100;
  const COMBO_KEEP = 2.6;
  const COMBO_STEP = 10;          // 콤보 10마다 보너스
  const SAVE_KEY = 'momoRun.v1';

  /* ── 파워업 아이템 3종 ─────────────────────────────── */
  const POWER = {
    magnet: { id: 'magnet', dur: 9.0, color: '#ff6fae', soft: 'rgba(255,111,174,.34)' },
    shield: { id: 'shield', dur: 0, color: '#5fc8ff', soft: 'rgba(95,200,255,.34)' },   /* 1회 방어 */
    double: { id: 'double', dur: 10.0, color: '#ffc633', soft: 'rgba(255,198,51,.34)' }
  };
  const POWER_KEYS = ['magnet', 'shield', 'double'];
  const POWER_WAIT_MIN = 7.0;      // 다음 아이템이 나오기까지(초)
  const POWER_WAIT_MAX = 12.0;
  const MAGNET_R = 430;            // 자석 흡수 반경(단위)

  /* ── 코스튬(모모 꾸미기) ───────────────────────────────
     누적 간식 / 최고 점수 / 전 지역 클리어로 하나씩 열린다. */
  const SKINS = [
    { id: 'momo', name: 'skinMomo', need: null, grade: null },
    { id: 'ribbon', name: 'skinRibbon', need: { foods: 120 }, grade: 'saturate(1.06)' },
    { id: 'hero', name: 'skinHero', need: { score: 6000 }, grade: 'saturate(1.14) contrast(1.04)' },
    { id: 'shades', name: 'skinShades', need: { score: 15000 }, grade: 'sepia(.22) saturate(1.18) brightness(1.05) hue-rotate(-6deg)' },
    { id: 'crown', name: 'skinCrown', need: { allClear: true }, grade: 'saturate(1.1) brightness(1.03)' }
  ];

  const DEFAULT_SAVE = {
    unlocked: 1, stars: {}, best: {}, coins: 0, muted: false, endlessBest: 0,
    /* 1차 재미 업그레이드에서 늘어난 기록 */
    foods: 0, earned: 0, runs: 0, bestCombo: 0, fevers: 0, powerups: 0,
    skin: 'momo', skins: ['momo'], trophies: {}
  };
  let save = Object.assign({}, DEFAULT_SAVE);

  /* ── DOM ────────────────────────────────────────────── */
  const $ = (id) => document.getElementById(id);
  const canvas = $('game');
  const ctx = canvas.getContext('2d', { alpha: false });
  const els = {
    wrap: $('stageWrap'), hud: $('hud'), controls: $('controls'),
    hearts: $('hearts'), scoreVal: $('scoreVal'), coinVal: $('coinVal'),
    stageChip: $('stageChip'), stageGoalChip: $('stageGoalChip'),
    progFill: $('progFill'), progPup: $('progPup'),
    comboTag: $('comboTag'), feverWrap: $('feverWrap'), feverFill: $('feverFill'),
    powerRow: $('powerRow'),
    pwr: { magnet: $('pwrMagnet'), shield: $('pwrShield'), double: $('pwrDouble') },
    pwrFill: { magnet: $('pwrMagnetFill'), shield: $('pwrShieldFill'), double: $('pwrDoubleFill') },
    screenShop: $('screenShop'), skinGrid: $('skinGrid'), trophyGrid: $('trophyGrid'),
    shopFoods: $('shopFoods'), trophyCount: $('trophyCount'), clearBonus: $('clearBonus'),
    clearFresh: $('clearFresh'), overFresh: $('overFresh'),
    btnSound: $('btnSound'), btnLang: $('btnLang'), btnPause: $('btnPause'),
    btnJump: $('btnJump'), btnSlide: $('btnSlide'),
    screenTitle: $('screenTitle'), screenStages: $('screenStages'),
    screenClear: $('screenClear'), screenOver: $('screenOver'), screenPause: $('screenPause'),
    stageGrid: $('stageGrid'), titleBest: $('titleBest'), titleCoins: $('titleCoins'),
    stagesCoins: $('stagesCoins'),
    clearStars: $('clearStars'), clearScore: $('clearScore'), clearCoins: $('clearCoins'),
    clearBest: $('clearBest'), clearUnlock: $('clearUnlock'), clearSub: $('clearSub'),
    clearRecordBanner: $('clearRecordBanner'), clearRecordBadge: $('clearRecordBadge'), clearRecordGap: $('clearRecordGap'),
    celebrateArt: $('celebrateArt'), celebrateLayer: $('celebrateLayer'),
    overScore: $('overScore'), overDist: $('overDist'), overCoins: $('overCoins'),
    overRecordBanner: $('overRecordBanner'), overRecordBadge: $('overRecordBadge'), overRecordGap: $('overRecordGap'),
    loadingVeil: $('loadingVeil'), toast: $('toast')
  };

  const T = (k) => (window.MomoI18n ? window.MomoI18n.t(k) : k);

  /* ── 저장 ───────────────────────────────────────────── */

  function loadSave() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) save = Object.assign({}, DEFAULT_SAVE, JSON.parse(raw));
    } catch (e) {}
    save.stars = save.stars || {};
    save.best = save.best || {};
    save.skins = Array.isArray(save.skins) ? save.skins.slice() : ['momo'];
    save.trophies = save.trophies || {};
    if (save.skins.indexOf('momo') < 0) save.skins.unshift('momo');
  }
  function writeSave() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) {}
  }

  /* 트로피·코스튬에서 쓰는 계산값 */
  function clearedStages() {
    return STAGES.filter((st) => (save.stars[String(st.n)] || 0) > 0).length;
  }
  function bestOverall() {
    let b = 0;
    Object.keys(save.best || {}).forEach((k) => { b = Math.max(b, save.best[k] || 0); });
    return Math.max(b, save.endlessBest || 0);
  }
  const TROPHIES = [
    { id: 'first', ico: 'paw', name: 'tFirst', desc: 'tFirstD', goal: 1, value: () => save.runs || 0 },
    { id: 'food', ico: 'bowl', name: 'tFood', desc: 'tFoodD', goal: 100, value: () => save.foods || 0 },
    { id: 'combo', ico: 'flame', name: 'tCombo', desc: 'tComboD', goal: 20, value: () => save.bestCombo || 0 },
    { id: 'fever', ico: 'bolt', name: 'tFever', desc: 'tFeverD', goal: 5, value: () => save.fevers || 0 },
    { id: 'coin', ico: 'coin', name: 'tCoin', desc: 'tCoinD', goal: 500, value: () => save.earned || 0 },
    { id: 'clear', ico: 'flag', name: 'tClear', desc: 'tClearD', goal: 5, value: () => clearedStages() },
    { id: 'score', ico: 'star', name: 'tScore', desc: 'tScoreD', goal: 10000, value: () => bestOverall() },
    { id: 'power', ico: 'shield', name: 'tPower', desc: 'tPowerD', goal: 10, value: () => save.powerups || 0 }
  ];
  function trophyDone(t) { return !!(save.trophies && save.trophies[t.id]); }
  function skinOwned(sk) {
    return (save.skins || []).indexOf(sk.id) >= 0 || skinUnlocked(sk);
  }
  function skinUnlocked(sk) {
    return skinProgress(sk) >= 1;
  }
  /* 해금까지 얼마나 남았는지 0~1 로 돌려준다(조건이 없으면 1) */
  function skinProgress(sk) {
    if (!sk.need) return 1;
    if (sk.need.foods) return Math.min(1, (save.foods || 0) / sk.need.foods);
    if (sk.need.score) return Math.min(1, bestOverall() / sk.need.score);
    if (sk.need.allClear) return Math.min(1, clearedStages() / STAGES.length);
    return 1;
  }
  function skinNeedText(sk) {
    if (!sk.need) return T('skinMomo');
    if (sk.need.foods) return T('needFoods').replace('{n}', String(sk.need.foods));
    if (sk.need.score) return T('needScore').replace('{n}', String(sk.need.score));
    if (sk.need.allClear) return T('needAllClear');
    return '';
  }
  function currentSkin() {
    for (let i = 0; i < SKINS.length; i++) {
      if (SKINS[i].id === save.skin) return skinOwned(SKINS[i]) ? SKINS[i] : SKINS[0];
    }
    return SKINS[0];
  }
  /* 새로 열린 코스튬·트로피를 찾아 저장하고 목록으로 돌려준다 */
  function checkUnlocks() {
    const fresh = [];
    SKINS.forEach((sk) => {
      if (skinUnlocked(sk) && (save.skins || []).indexOf(sk.id) < 0) {
        save.skins.push(sk.id);
        fresh.push({ kind: 'skin', id: sk.id, name: T(sk.name) });
      }
    });
    TROPHIES.forEach((t) => {
      if (!trophyDone(t) && t.value() >= t.goal) {
        save.trophies[t.id] = 1;
        fresh.push({ kind: 'trophy', id: t.id, name: T(t.name) });
      }
    });
    if (fresh.length) writeSave();
    return fresh;
  }

  /* ── 이미지 ─────────────────────────────────────────── */
  const IMG = {};
  function loadImg(src) {
    if (IMG[src]) return Promise.resolve(IMG[src]);
    return new Promise((res) => {
      const im = new Image();
      im.decoding = 'async';
      im.onload = () => { IMG[src] = im; res(im); };
      im.onerror = () => { IMG[src] = null; res(null); };
      im.src = src;
    });
  }
  function bgSrc(st) { return 'assets/bg2/' + st.bg + '.webp?v=' + ASSET_V; }
  function itemSrc(id) { return 'assets/items/' + id + '.webp?v=' + ASSET_V; }
  function stageAssets(st) {
    const list = [bgSrc(st), itemSrc(st.top)];
    st.food.forEach((f) => list.push(itemSrc(f)));
    st.ground.forEach((g) => list.push(itemSrc(g)));
    return list;
  }
  function preload(list) { return Promise.all(list.map(loadImg)); }

  /* ── 소리 ───────────────────────────────────────────── */
  const Sfx = (function () {
    let ac = null;
    function ensure() {
      if (!ac) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        ac = new AC();
      }
      if (ac.state === 'suspended') ac.resume();
      return ac;
    }
    function tone(freq, dur, type, gain, slideTo, delay) {
      if (save.muted) return;
      const a = ensure(); if (!a) return;
      const t0 = a.currentTime + (delay || 0);
      const o = a.createOscillator();
      const g = a.createGain();
      o.type = type || 'sine';
      o.frequency.setValueAtTime(freq, t0);
      if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), t0 + dur);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(gain || 0.18, t0 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g); g.connect(a.destination);
      o.start(t0); o.stop(t0 + dur + 0.03);
    }
    function noise(dur, gain, hp) {
      if (save.muted) return;
      const a = ensure(); if (!a) return;
      const len = Math.floor(a.sampleRate * dur);
      const buf = a.createBuffer(1, len, a.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const s = a.createBufferSource(); s.buffer = buf;
      const f = a.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp || 700;
      const g = a.createGain(); g.gain.value = gain || 0.12;
      s.connect(f); f.connect(g); g.connect(a.destination); s.start();
    }
    /* 바람 소리 — 노이즈를 밴드패스로 걸러 위로 쓸어올려 "슈욱~" 공기 흐름을 만든다.
       저역은 하이패스로 깎아내 충돌음(hit)의 묵직한 저음과 절대 겹치지 않게 한다. */
    function whoosh(dur, gain, f0, f1, q) {
      if (save.muted) return;
      const a = ensure(); if (!a) return;
      const t0 = a.currentTime;
      const len = Math.max(1, Math.floor(a.sampleRate * dur));
      const buf = a.createBuffer(1, len, a.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        const t = i / len;
        const env = Math.sin(Math.PI * Math.pow(t, 0.75));   /* 중반에 부풀었다 사라지는 공기 */
        d[i] = (Math.random() * 2 - 1) * env;
      }
      const s = a.createBufferSource(); s.buffer = buf;
      const bp = a.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = q || 1.2;
      bp.frequency.setValueAtTime(f0, t0);
      bp.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
      const hp = a.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 900;
      const g = a.createGain(); g.gain.value = gain || 0.12;
      s.connect(bp); bp.connect(hp); hp.connect(g); g.connect(a.destination);
      s.start(t0); s.stop(t0 + dur + 0.03);
    }
    return {
      unlock() { ensure(); },
      jump() { tone(520, 0.16, 'square', 0.1, 880); },
      djump() { tone(660, 0.18, 'square', 0.1, 1180); tone(990, 0.12, 'sine', 0.06, 1320, 0.04); },
      /* 슬라이드 — 가볍고 경쾌한 "슈욱~" 바람 (충돌음과 음높이·음색·파형 모두 다르게) */
      slide() {
        whoosh(0.34, 0.24, 700, 3800, 1.3);        /* 공기 흐름: 중역→고역으로 쓸어올리는 노이즈 */
        tone(1450, 0.2, 'sine', 0.055, 2600);       /* 쓩~ 가볍게 미끄러지는 휘파람 */
        tone(2300, 0.1, 'sine', 0.03, 3400, 0.09);  /* 끝에 사라지는 잔향 */
      },
      coin(i) {
        const base = 880 * Math.pow(1.0595, Math.min(12, i || 0));
        tone(base, 0.09, 'sine', 0.14); tone(base * 1.5, 0.11, 'sine', 0.1, null, 0.05);
      },
      hit() { tone(220, 0.3, 'sawtooth', 0.2, 90); noise(0.22, 0.16, 300); },
      fever() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.2, 'triangle', 0.14, null, i * 0.07)); },
      clear() { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.32, 'triangle', 0.13, null, i * 0.1)); },
      /* 신기록 팡파르 — 밝은 아르페지오 + 화음 + 반짝임 */
      fanfare() {
        [523, 659, 784, 1046, 1318, 1568, 2093].forEach((f, i) => tone(f, 0.3, 'square', 0.1, null, i * 0.075));
        [523, 659, 784, 1046].forEach((f) => tone(f, 1.5, 'triangle', 0.075, null, 0.52));
        [1046, 1318, 1568].forEach((f, i) => tone(f, 0.6, 'sine', 0.05, null, 0.8 + i * 0.06));
        noise(0.45, 0.1, 2600);
      },
      firework() { tone(1200 + Math.random() * 700, 0.12, 'sine', 0.05, 240); noise(0.16, 0.045, 2200); },
      /* 파워업 획득음 — 종류마다 다른 결 */
      power(kind) {
        if (kind === 'magnet') { [740, 990, 1240].forEach((f, i) => tone(f, 0.16, 'triangle', 0.12, null, i * 0.06)); }
        else if (kind === 'shield') { tone(420, 0.3, 'sine', 0.14, 980); noise(0.2, 0.06, 1500); }
        else { [880, 1174, 1568, 2093].forEach((f, i) => tone(f, 0.14, 'square', 0.09, null, i * 0.05)); }
      },
      /* 구간이 바뀔 때 짧게 올라가는 종소리 */
      section() { [659, 880, 1318].forEach((f, i) => tone(f, 0.22, 'triangle', 0.1, null, i * 0.08)); noise(0.24, 0.05, 2400); },
      comboMilestone(n) {
        const b = 620 * Math.pow(1.06, Math.min(14, n || 1));
        tone(b, 0.12, 'square', 0.1, b * 1.5);
        tone(b * 2, 0.1, 'sine', 0.06, null, 0.05);
      },
      shieldBlock() { tone(880, 0.2, 'sine', 0.14, 1500); noise(0.14, 0.08, 1200); },
      over() { [440, 349, 294, 220].forEach((f, i) => tone(f, 0.34, 'triangle', 0.14, null, i * 0.12)); },
      ui() { tone(700, 0.07, 'sine', 0.08); }
    };
  })();

  function buzz(pattern) {
    if (save.muted) return;
    try { if (navigator.vibrate) navigator.vibrate(pattern); } catch (e) {}
  }

  /* ── 상태 ───────────────────────────────────────────── */
  const S = {
    scene: 'boot',
    stage: STAGES[0],
    endless: false,
    worldX: 0,
    speed: SPEED_START,
    score: 0, coins: 0, runCoins: 0,
    hearts: 3,
    combo: 0, comboTimer: 0, bestCombo: 0,
    fever: 0, feverTimer: 0, feverCount: 0,
    foodGot: 0, distGoal: 0, foodGoal: 0,
    nextSpawn: 0,
    section: 0, sectionFlash: 0, sectionPop: '',
    power: { magnet: 0, shield: 0, double: 0 },
    powerMax: { magnet: POWER.magnet.dur, shield: 1, double: POWER.double.dur },
    pwrFlash: 0, lastPower: '',
    nextPower: 0, powerCount: 0,
    clearBonus: 0,
    recordPrev: null, recordNow: 0,
    celebrate: 0, celebrateNext: 0,
    hitFlash: 0, feverFlash: 0, shake: 0,
    time: 0, runTime: 0,
    bannerTimer: 0, bannerText: '', bannerSub: '',
    ready: false
  };

  const player = {
    y: 0, vy: 0, jumps: 0, sliding: 0, hurt: 0, inv: 0, dead: false,
    slideHold: false, slideElapsed: 0,
    squash: 1, runPhase: 0, dustT: 0, trailT: 0
  };

  let objects = [];
  let foods = [];
  let gems = [];
  let parts = [];
  let pops = [];
  let confetti = [];

  /* ── 크기/배율 ──────────────────────────────────────── */
  let dpr = 1;
  function resize() {
    const rect = els.wrap.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.max(240, Math.round(rect.width * dpr));
    const h = Math.max(400, Math.round(rect.height * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w; canvas.height = h;
    }
    VH = VW * (rect.height / rect.width);
    GROUND_Y = VH - FLOOR_H;
    // HUD/CSS 배율 — 폰(375 폭)에서 0.89
    const s = Math.max(0.72, Math.min(1.55, rect.width / 421));
    document.documentElement.style.setProperty('--s', s.toFixed(4));
  }

  /* ── 화면 전환 ──────────────────────────────────────── */
  function showScreen(name) {
    [['title', els.screenTitle], ['stages', els.screenStages], ['clear', els.screenClear],
     ['over', els.screenOver], ['pause', els.screenPause], ['shop', els.screenShop]].forEach(([k, el]) => {
      el.hidden = (k !== name);
    });
  }
  function hudOn(on) {
    els.hud.classList.toggle('on', on);
    els.controls.classList.toggle('on', on);
  }

  /* ── 스테이지 시작 ──────────────────────────────────── */
  async function startStage(n, endless) {
    S.endless = !!endless;
    S.stage = STAGES[Math.max(0, Math.min(STAGES.length - 1, n - 1))];
    S.distGoal = S.stage.goal;
    S.foodGoal = S.stage.foodGoal;
    els.loadingVeil.hidden = false;
    Sfx.unlock();

    await preload(stageAssets(S.stage));
    els.loadingVeil.hidden = true;

    S.worldX = 0; S.speed = S.stage.spdStart || SPEED_START; S.score = 0; S.coins = 0; S.runCoins = 0;
    S.hearts = 3; S.combo = 0; S.comboTimer = 0; S.bestCombo = 0;
    S.fever = 0; S.feverTimer = 0; S.feverCount = 0; S.foodGot = 0;
    S.nextSpawn = 1200;
    S.section = 0; S.sectionFlash = 0; S.sectionPop = '';
    S.power.magnet = 0; S.power.shield = 0; S.power.double = 0;
    S.pwrFlash = 0; S.lastPower = '';
    S.nextPower = 6.5; S.powerCount = 0; S.clearBonus = 0;
    S.hitFlash = 0; S.feverFlash = 0; S.shake = 0; S.runTime = 0;
    S.recordPrev = null; S.recordNow = 0; S.celebrate = 0; S.celebrateNext = 0;
    S.bannerTimer = 2.4;
    S.bannerText = 'STAGE ' + S.stage.n;
    S.bannerSub = T('stage' + S.stage.n);

    player.y = 0; player.vy = 0; player.jumps = 0; player.sliding = 0;
    player.slideHold = false; player.slideElapsed = 0;
    player.hurt = 0; player.inv = 0; player.dead = false; player.squash = 1;

    objects = []; foods = []; gems = []; parts = []; pops = []; confetti = [];

    S.scene = 'playing';
    showScreen(null);
    hudOn(true);
    syncHud(true);
    updateStageChip();
  }

  function updateStageChip() {
    els.stageChip.textContent = S.endless ? T('endless') : T('stage' + S.stage.n);
    els.stageGoalChip.textContent = S.endless ? '' : (T('food') + ' ' + S.foodGot + '/' + S.foodGoal);
  }

  /* ── HUD ────────────────────────────────────────────── */
  let hudCache = {};
  function syncHud(force) {
    if (force) hudCache = {};
    if (hudCache.score !== S.score) {
      els.scoreVal.textContent = String(Math.round(S.score));
      hudCache.score = S.score;
    }
    if (hudCache.coins !== save.coins + S.runCoins) {
      els.coinVal.textContent = String(save.coins + S.runCoins);
      hudCache.coins = save.coins + S.runCoins;
    }
    if (hudCache.hearts !== S.hearts) {
      const hs = els.hearts.children;
      for (let i = 0; i < hs.length; i++) hs[i].classList.toggle('lost', i >= Math.min(3, S.hearts));
      hudCache.hearts = S.hearts;
    }
    const meters = S.worldX * M_PER_UNIT;
    const p = S.endless ? 0 : Math.min(1, meters / S.distGoal);
    const pct = (p * 100).toFixed(1) + '%';
    if (hudCache.pct !== pct) {
      els.progFill.style.width = pct;
      els.progPup.style.left = pct;
      hudCache.pct = pct;
    }
    if (hudCache.combo !== S.combo) {
      els.comboTag.textContent = (S.combo > 1 ? S.combo + ' ' + T('combo') : '');
      els.comboTag.classList.toggle('on', S.combo > 1);
      hudCache.combo = S.combo;
    }
    const fp = Math.round(S.feverTimer > 0 ? 100 : Math.min(100, S.fever));
    if (hudCache.fever !== fp) {
      els.feverFill.style.width = (S.feverTimer > 0 ? 100 : fp) + '%';
      els.feverWrap.classList.toggle('full', S.feverTimer > 0);
      hudCache.fever = fp;
    }
    if (hudCache.food !== S.foodGot) {
      els.stageGoalChip.textContent = S.endless ? '' : (T('food') + ' ' + S.foodGot + '/' + S.foodGoal);
      hudCache.food = S.foodGot;
    }

    /* 아이템 게이지 — 획득한 아이템만 남은 시간과 함께 보인다 */
    for (let i = 0; i < POWER_KEYS.length; i++) {
      const k = POWER_KEYS[i];
      const box = els.pwr[k];
      if (!box) continue;
      const on = k === 'shield' ? S.power.shield > 0 : S.power[k] > 0;
      if (box.hidden !== !on) box.hidden = !on;
      if (!on) continue;
      const pct = k === 'shield' ? 100 : Math.round((S.power[k] / POWER[k].dur) * 100);
      const cacheKey = 'p_' + k;
      if (hudCache[cacheKey] !== pct) {
        els.pwrFill[k].style.width = pct + '%';
        box.classList.toggle('low', pct <= 28);
        hudCache[cacheKey] = pct;
      }
    }
  }

  /* ── 입력 ───────────────────────────────────────────── */
  function doJump() {
    if (S.scene !== 'playing' || player.dead) return;
    if (player.jumps >= 2) return;
    player.vy = player.jumps === 0 ? -JUMP_V : -DJUMP_V;
    player.jumps++;
    player.sliding = 0;
    player.slideHold = false;
    player.slideElapsed = 0;
    player.squash = 0.86;
    if (player.jumps === 1) { Sfx.jump(); puff(PLAYER_X, GROUND_Y, 6, '#fff'); }
    else { Sfx.djump(); ring(PLAYER_X, GROUND_Y + player.y - PLAYER_H * 0.5); buzz(12); }
  }
  function doSlide() {
    if (S.scene !== 'playing' || player.dead) return;
    player.slideHold = true;              // 누르고 있는 동안은 계속 숙인다(아래 update에서 상한 판단)
    if (player.sliding > 0) return;       // 이미 숙인 중이면 홀드만 갱신
    player.sliding = SLIDE_TIME;
    player.slideElapsed = 0;
    player.squash = 0.9;
    if (player.jumps > 0 || player.y < 0) {
      /* 공중에서 누르면 곧바로 아래로 — 바닥에 닿자마자 슬라이드가 이어진다 */
      player.vy = Math.max(player.vy, FAST_DROP_V);
      puff(PLAYER_X, GROUND_Y + player.y, 4, '#fff');
    } else {
      puff(PLAYER_X - 40, GROUND_Y, 8, '#ffffff');
    }
    Sfx.slide();
    buzz(8);
  }
  function endSlide() {
    player.slideHold = false;
  }
  function bindPad(btn, fn, onUp) {
    const down = (e) => { e.preventDefault(); btn.classList.add('down'); fn(); Sfx.unlock(); };
    const up = (e) => { if (e) e.preventDefault(); btn.classList.remove('down'); if (onUp) onUp(); };
    btn.addEventListener('pointerdown', down);
    btn.addEventListener('pointerup', up);
    btn.addEventListener('pointercancel', up);
    btn.addEventListener('pointerleave', up);
    btn.addEventListener('contextmenu', (e) => e.preventDefault());
  }
  bindPad(els.btnJump, doJump);
  bindPad(els.btnSlide, doSlide, endSlide);

  canvas.addEventListener('pointerdown', (e) => {
    if (S.scene !== 'playing') return;
    e.preventDefault();
    Sfx.unlock();
    const r = canvas.getBoundingClientRect();
    if ((e.clientX - r.left) / r.width < 0.45) doSlide(); else doJump();
  });
  canvas.addEventListener('pointerup', endSlide);
  canvas.addEventListener('pointercancel', endSlide);

  window.addEventListener('keydown', (e) => {
    if (S.scene === 'playing') {
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') { e.preventDefault(); doJump(); }
      else if (e.code === 'ArrowDown' || e.code === 'KeyS') { e.preventDefault(); doSlide(); }
      else if (e.code === 'Escape' || e.code === 'KeyP') { e.preventDefault(); togglePause(true); }
    } else if (S.scene === 'paused') {
      if (e.code === 'Escape' || e.code === 'KeyP' || e.code === 'Space') { e.preventDefault(); togglePause(false); }
    } else if (S.scene === 'title') {
      if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); startStage(save.unlocked, false); }
    }
  });
  window.addEventListener('keyup', (e) => {
    if (e.code === 'ArrowDown' || e.code === 'KeyS') endSlide();
  });

  /* ── 일시정지 ───────────────────────────────────────── */
  function togglePause(on) {
    if (on && S.scene !== 'playing') return;
    if (!on && S.scene !== 'paused') return;
    S.scene = on ? 'paused' : 'playing';
    if (on) player.slideHold = false;      // 쉬는 동안엔 누른 상태를 풀어 둔다
    showScreen(on ? 'pause' : null);
    hudOn(!on);
    Sfx.ui();
  }
  els.btnPause.addEventListener('click', () => togglePause(true));
  $('btnResume').addEventListener('click', () => togglePause(false));
  $('btnQuit').addEventListener('click', () => { togglePause(false); goTitle(); });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && S.scene === 'playing') togglePause(true);
  });

  /* ── 타이틀 / 지역 선택 ─────────────────────────────── */
  function goTitle() {
    S.scene = 'title';
    S.section = 0;              /* 타이틀 배경은 항상 1구간(낮) 색으로 */
    hudOn(false);
    showScreen('title');
    els.titleBest.textContent = String(bestOverall());
    els.titleCoins.textContent = String(save.coins);
    S.stage = STAGES[0];
    preload([SPRITE_SRC.run, SPRITE_SRC.idle, bgSrc(STAGES[0]), itemSrc(STAGES[0].food[0])]);
  }

  function buildStageGrid() {
    els.stageGrid.innerHTML = '';
    STAGES.forEach((st) => {
      const locked = st.n > save.unlocked;
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'stage-card' + (locked ? ' locked' : '');
      card.style.backgroundImage = 'url("assets/bg2/thumb-' + st.n + '.webp?v=' + ASSET_V + '")';
      const stars = save.stars[st.n] || 0;
      const starHtml = [1, 2, 3].map((i) => '<i class="' + (i <= stars ? 'on' : '') + '">★</i>').join('');
      card.innerHTML =
        '<span class="sc-body">' +
          '<span class="sc-no">STAGE ' + st.n + '</span>' +
          '<span class="sc-name">' + T('stage' + st.n) + '</span>' +
          '<span class="sc-stars">' + starHtml + '</span>' +
        '</span>';
      if (!locked) card.addEventListener('click', () => { Sfx.ui(); startStage(st.n, false); });
      els.stageGrid.appendChild(card);
    });

    const endlessLocked = !(save.stars[5] > 0);
    const e = document.createElement('button');
    e.type = 'button';
    e.className = 'stage-card endless' + (endlessLocked ? ' locked' : '');
    e.innerHTML =
      '<span class="sc-body">' +
        '<span class="sc-no">∞</span>' +
        '<span class="sc-name">' + T('endless') + '</span>' +
        '<span class="sc-stars"><i class="on">' + (save.endlessBest || 0) + '</i></span>' +
      '</span>';
    if (!endlessLocked) e.addEventListener('click', () => { Sfx.ui(); startStage(STAGES.length, true); });
    els.stageGrid.appendChild(e);
    els.stagesCoins.textContent = String(save.coins);
  }

  function showStages() {
    S.scene = 'stages';
    buildStageGrid();
    showScreen('stages');
    hudOn(false);
    Sfx.ui();
  }

  /* ── 코스튬 · 트로피 ───────────────────────────────── */
  const TR_ICON = {
    paw: '<circle cx="8" cy="8" r="2.3"/><circle cx="16" cy="8" r="2.3"/><circle cx="5" cy="13" r="2.1"/><circle cx="19" cy="13" r="2.1"/><path d="M12 11.2c3 0 5 2.2 5 4.4 0 1.6-1.5 2.6-3.2 2.2-1.2-.3-2.4-.3-3.6 0-1.7.4-3.2-.6-3.2-2.2 0-2.2 2-4.4 5-4.4z"/>',
    bowl: '<path d="M3.6 11.2h16.8a8.4 8.4 0 0 1-16.8 0z"/><path d="M9 7.6c0-1 .8-1.5 0-2.6M13.4 7.6c0-1 .8-1.5 0-2.6"/>',
    flame: '<path d="M12 3c1.6 3 4.5 4.4 4.5 8a4.5 4.5 0 0 1-9 0c0-2 .9-2.8 2-4 .3 1 1 1.6 1.6 2.1C12 7.5 12.3 5 12 3z"/>',
    bolt: '<path d="M13.4 2.4 5.2 13.2h4.9l-1 8.4 8.4-11.4h-4.6z"/>',
    coin: '<circle cx="12" cy="12" r="8.6"/><path d="M8.4 9h7.2M8.4 11.8h7.2M12 9v7.4"/>',
    flag: '<path d="M6.2 20.8V3.6h9.6l-1.6 3.7 1.6 3.7H6.2"/>',
    star: '<path d="m12 3.4 2.7 5.4 6 .9-4.3 4.2 1 6-5.4-2.9-5.4 2.9 1-6L3.3 9.7l6-.9z"/>',
    shield: '<path d="M12 3.2 19 6v6.1c0 4.3-3 7.3-7 8.7-4-1.4-7-4.4-7-8.7V6z"/><path d="m8.8 12.1 2.3 2.3 4.2-4.4"/>'
  };
  function trIco(name) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (TR_ICON[name] || '') + '</svg>';
  }

  function buildShop() {
    els.shopFoods.textContent = String(save.foods || 0);
    els.skinGrid.innerHTML = '';
    SKINS.forEach((sk) => {
      const owned = skinOwned(sk);
      const on = save.skin === sk.id;
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'skin-card' + (owned ? '' : ' locked') + (on ? ' on' : '');
      const state = owned
        ? '<span class="sk-state">' + (on ? T('wearing') : T('wear')) + '</span>'
        : '<span class="sk-state">' + T('skinLocked') + '</span>' +
          '<span class="sk-need">' + skinNeedText(sk) + '</span>' +
          '<i class="sk-bar"><b style="width:' + Math.round(skinProgress(sk) * 100) + '%"></b></i>';
      card.innerHTML =
        '<canvas class="skin-prev" width="168" height="168"></canvas>' +
        '<span class="sk-name">' + T(sk.name) + '</span>' + state;
      card.addEventListener('click', () => {
        if (!skinOwned(sk)) { Sfx.ui(); return; }
        if (save.skin === sk.id) return;
        save.skin = sk.id;
        writeSave();
        Sfx.ui();
        buildShop();
      });
      els.skinGrid.appendChild(card);
      drawSkinPreview(card.querySelector('canvas'), sk);
    });

    els.trophyGrid.innerHTML = '';
    let done = 0;
    TROPHIES.forEach((t) => {
      const got = trophyDone(t);
      if (got) done++;
      const v = Math.min(t.goal, t.value());
      const el = document.createElement('div');
      el.className = 'trophy' + (got ? ' on' : '');
      el.innerHTML =
        '<span class="tr-ico">' + trIco(t.ico) + '</span>' +
        '<span class="tr-body"><b>' + T(t.name) + '</b><em>' + T(t.desc) + '</em>' +
          '<i class="tr-bar"><b style="width:' + Math.round(Math.min(1, v / t.goal) * 100) + '%"></b></i></span>' +
        (got ? '<span class="tr-ok">✓</span>' : '<span class="tr-num">' + v + '/' + t.goal + '</span>');
      els.trophyGrid.appendChild(el);
    });
    els.trophyCount.textContent = T('unlockedCount').replace('{a}', String(done)).replace('{b}', String(TROPHIES.length));

    if (!IMG[SPRITE_SRC.run]) loadImg(SPRITE_SRC.run).then(() => { if (S.scene === 'shop') buildShop(); });
  }

  /* 코스튬 카드 안의 작은 모모 미리보기 — 게임 속 모습과 같은 화가로 그린다 */
  function drawSkinPreview(cv, sk) {
    if (!cv) return;
    const c = cv.getContext('2d');
    c.clearRect(0, 0, cv.width, cv.height);
    const img = IMG[SPRITE_SRC.run];
    if (!img) return;
    const h = cv.height * 0.86;
    const w = h * img.width / img.height;
    const cx = cv.width / 2;
    const bottom = cv.height * 0.97;
    c.save();
    c.filter = 'drop-shadow(0 6px 10px rgba(40,10,50,.35))';
    if (sk.id === 'hero') drawCape(c, cx, bottom, h, 1, 0);
    c.restore();
    c.save();
    if (sk.grade) c.filter = sk.grade;
    c.drawImage(img, cx - w / 2, bottom - h, w, h);
    c.restore();
    drawAccessory(c, sk.id, cx, bottom, h, w, 1, 0, 1);
  }

  function showShop() {
    S.scene = 'shop';
    buildShop();
    showScreen('shop');
    hudOn(false);
    Sfx.ui();
  }

  $('btnPlay').addEventListener('click', () => { Sfx.unlock(); Sfx.ui(); startStage(save.unlocked, false); });
  $('btnStages').addEventListener('click', showStages);
  $('btnShop').addEventListener('click', showShop);
  $('btnShopBack').addEventListener('click', () => { Sfx.ui(); goTitle(); });
  $('btnStagesBack').addEventListener('click', () => { Sfx.ui(); goTitle(); });
  $('btnRetryClear').addEventListener('click', () => { Sfx.ui(); startStage(S.stage.n, S.endless); });
  $('btnNext').addEventListener('click', () => {
    Sfx.ui();
    if (S.endless) startStage(STAGES.length, true);
    else startStage(Math.min(STAGES.length, S.stage.n + 1), false);
  });
  $('btnToList').addEventListener('click', () => { Sfx.ui(); showStages(); });
  $('btnRetryOver').addEventListener('click', () => { Sfx.ui(); startStage(S.stage.n, S.endless); });
  $('btnOverList').addEventListener('click', () => { Sfx.ui(); showStages(); });

  els.btnSound.addEventListener('click', () => {
    save.muted = !save.muted; writeSave();
    els.btnSound.classList.toggle('muted', save.muted);
    els.btnSound.setAttribute('aria-label', T(save.muted ? 'soundOff' : 'soundOn'));
    if (!save.muted) Sfx.ui();
  });
  els.btnLang.addEventListener('click', () => {
    window.MomoI18n.next();
    Sfx.ui();
    if (S.scene === 'stages') buildStageGrid();
    updateStageChip();
    hudCache = {};
    syncHud(true);
  });
  window.onMomoLangChange = function () {
    if (S.scene === 'stages') buildStageGrid();
    if (S.scene === 'shop') buildShop();
    if (S.bannerTimer > 0) S.bannerSub = T('stage' + S.stage.n);
    updateStageChip();
    refreshRecordText();
  };

  /* ── 스폰 ───────────────────────────────────────────── */
  /* 스테이지 난이도 = 속도(update) + 간격(gapMul) + 복합 패턴(mixRate) + 2연속 장애물
     같은 스테이지 안에서도 골인 지점에 가까울수록 조금씩 더 조여진다. */
  function spawnPattern() {
    const st = S.stage;
    const diff = S.endless
      ? Math.min(1, S.runTime / 120)
      : Math.min(1, (S.worldX * M_PER_UNIT) / Math.max(1, S.distGoal));
    const gapMul = (st.gapMul || 1) * ((sectionTint() && sectionTint().gap) || 1);
    const baseGap = (620 - diff * 130) * gapMul;
    const pMix = Math.max(0, (st.mixRate || 0) * (0.55 + diff * 0.45));
    const pFood = Math.max(0.06, 0.21 - pMix * 0.42);
    const pTop = Math.max(0.2, (st.topRate || 0.36) - pMix * 0.1);
    const pick = Math.random();
    let cursor = S.nextSpawn;

    if (pick < pMix) {
      /* 위 + 아래 복합: 슬라이드로 위를 지나 곧바로 점프 */
      const wTop = 200 + Math.random() * 70;
      objects.push(makeTop(cursor, wTop));
      cursor += wTop + Math.max(260, S.speed * 0.58);
      const wg = 120 + Math.random() * 50;
      objects.push(makeGround(cursor, wg));
      cursor += wg + 140;
      cursor = spawnFoodArc(cursor + 20, 3, 175);
      cursor += baseGap * (0.95 + Math.random() * 0.25);
    } else if (pick < pMix + pTop) {
      const w = 210 + Math.random() * 70;
      objects.push(makeTop(cursor, w));
      cursor += w + 110;
      cursor = spawnFoodArc(cursor + 50, 4, 190);
      cursor += baseGap * (0.9 + Math.random() * 0.3);
    } else if (pick < pMix + pTop + pFood) {
      cursor = spawnFoodLine(cursor, 4 + Math.floor(Math.random() * 3));
      cursor += baseGap * (0.55 + Math.random() * 0.2);
    } else {
      const dbl = Math.min(0.62, 0.26 + diff * 0.18 + (1 - gapMul) * 0.5);
      const n = Math.random() < dbl ? 2 : 1;
      for (let i = 0; i < n; i++) {
        const w = 110 + Math.random() * 60;
        objects.push(makeGround(cursor, w));
        cursor += w + 190 + Math.random() * 50;
      }
      cursor = spawnFoodArc(cursor + 20, 3 + Math.floor(Math.random() * 2), 150);
      cursor += baseGap * (0.85 + Math.random() * 0.3);
    }
    S.nextSpawn = Math.max(cursor, S.nextSpawn + 260);
  }

  function makeGround(x, w) {
    const id = S.stage.ground[Math.random() < 0.7 ? 0 : 1];
    const img = IMG[itemSrc(id)];
    const h = 132 + Math.random() * 42;
    const ww = img ? h * img.width / img.height : w;
    return { kind: 'ground', x: x, y: GROUND_Y, w: ww, h: h, img: img };
  }
  function makeTop(x, w) {
    const img = IMG[itemSrc(S.stage.top)];
    const h = 210 + Math.random() * 40;
    const ww = img ? h * img.width / img.height : w;
    return { kind: 'top', x: x, y: GROUND_Y - TOP_GAP, w: ww, h: h, img: img };
  }
  function spawnFoodArc(x, count, lift) {
    let cx = x;
    for (let i = 0; i < count; i++) {
      const t = count === 1 ? 0.5 : i / (count - 1);
      const y = GROUND_Y - 96 - Math.sin(t * Math.PI) * lift;
      foods.push(makeFood(cx, y, i));
      cx += 108;
    }
    return cx;
  }
  function spawnFoodLine(x, count) {
    let cx = x;
    const high = Math.random() < 0.3;
    for (let i = 0; i < count; i++) {
      const y = high ? GROUND_Y - 330 - Math.sin(i / count * Math.PI) * 60 : GROUND_Y - 92;
      foods.push(makeFood(cx, y, i));
      cx += 104;
    }
    return cx;
  }
  function makeFood(x, y, i) {
    const id = S.stage.food[(i + Math.floor(Math.random() * 3)) % S.stage.food.length];
    const img = IMG[itemSrc(id)];
    return { x: x, y: y + (Math.random() - 0.5) * 12, id: id, img: img, size: 96, spin: Math.random() * 6.28, done: false };
  }

  /* ── 구간 진행 (한 판을 낮 → 노을 → 밤으로) ─────────────── */
  function sectionTint() {
    const t = S.stage.tints || [];
    return t[S.section] || null;
  }
  function updateSection(meters) {
    const span = S.endless ? 560 : Math.max(1, S.distGoal) / 3;
    const idx = Math.min(2, Math.floor(meters / span));
    if (idx === S.section) return;
    S.section = idx;
    const bonus = idx === 2 ? 400 : 200;
    S.score += bonus;
    S.sectionFlash = 1;
    S.bannerTimer = 2.4;
    S.bannerText = T('sect') + ' ' + (idx + 1) + ' · +' + bonus;
    S.bannerSub = T((S.stage.sec || [])[idx] || '') || ('STAGE ' + S.stage.n);
    S.comboTimer = COMBO_KEEP;
    Sfx.section();
    buzz([10, 26, 10]);
    addPop(PLAYER_X + 70, GROUND_Y - 430, '+' + bonus, '#ffe9a8', true);
    if (idx === 2) {
      /* 마지막 구간에 들어가면 피버 게이지를 조금 채워 준다 — 마무리 질주를 위한 선물 */
      S.fever = Math.min(FEVER_MAX, S.fever + 18);
      if (S.fever >= FEVER_MAX && S.feverTimer <= 0) startFever();
    }
  }

  /* ── 파워업 아이템 ─────────────────────────────────── */
  function spawnGem(x) {
    const kind = POWER_KEYS[Math.floor(Math.random() * POWER_KEYS.length)];
    let cx = x;
    for (let i = 0; i < objects.length; i++) {
      const o = objects[i];
      if (o.x - o.w / 2 < cx + 240) cx = Math.max(cx, o.x + o.w / 2 + 300);
    }
    const y = GROUND_Y - 150 - Math.random() * 40;
    gems.push({ x: cx, y: y, kind: kind, spin: Math.random() * 6.28, t: 0 });
  }
  function takePower(g, sx) {
    const def = POWER[g.kind];
    if (g.kind === 'shield') S.power.shield = 1;
    else S.power[g.kind] = def.dur;
    S.powerCount++;
    save.powerups = (save.powerups || 0) + 1;
    S.pwrFlash = 1;
    S.score += 100;
    addPop(sx, g.y - 46, T('power' + g.kind.charAt(0).toUpperCase() + g.kind.slice(1)), def.color, true);
    addPop(sx, g.y - 6, '+100', '#fff6d2', false);
    sparkle(sx, g.y, def.color);
    Sfx.power(g.kind);
    buzz(g.kind === 'shield' ? [12, 28, 12] : [16]);
  }

  /* ── 파티클 ─────────────────────────────────────────── */
  function puff(x, y, n, color) {
    for (let i = 0; i < n; i++) {
      parts.push({
        x: x + (Math.random() - 0.5) * 40, y: y - Math.random() * 20,
        vx: -100 - Math.random() * 180, vy: -Math.random() * 140,
        life: 0.5 + Math.random() * 0.4, t: 0, r: 7 + Math.random() * 13,
        color: color || '#fff', kind: 'puff'
      });
    }
  }
  function ring(x, y) {
    parts.push({ x: x, y: y, vx: 0, vy: 0, life: 0.5, t: 0, r: 18, color: '#ffe9a8', kind: 'ring' });
  }
  function sparkle(x, y, color) {
    for (let i = 0; i < 8; i++) {
      const a = Math.random() * 6.28;
      const sp = 90 + Math.random() * 200;
      parts.push({
        x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60,
        life: 0.45 + Math.random() * 0.3, t: 0, r: 3.5 + Math.random() * 5,
        color: color || '#ffd75e', kind: 'spark'
      });
    }
  }
  function addPop(x, y, text, color, big) {
    if (pops.length > 4) pops.shift();
    // 겹치지 않게 위로 계단처럼 쌓는다
    const step = pops.filter((p) => p.t < 0.3).length;
    pops.push({
      x: x + 34 + (Math.random() - 0.5) * 18,
      y: y - 34 - Math.min(3, step) * 30,
      text: text, color: color || '#fff', t: 0, life: big ? 1.05 : 0.8, big: !!big
    });
  }

  /* ── 기록 비교 · 신기록 축하 ──────────────────────── */
  function gapText(prev, now) {
    if (!prev) return T('recordFirst');
    if (now > prev) return T('recordBeat').replace('{n}', String(now - prev));
    if (now === prev) return T('recordTie');
    return T('recordBehind').replace('{n}', String(prev - now));
  }

  /* 결과 카드의 기록 줄 — 신기록이면 배지, 아니면 최고기록과의 차이를 보여 준다 */
  function renderRecordBanner(which, prev, now) {
    const banner = which === 'over' ? els.overRecordBanner : els.clearRecordBanner;
    const badge = which === 'over' ? els.overRecordBadge : els.clearRecordBadge;
    const gap = which === 'over' ? els.overRecordGap : els.clearRecordGap;
    if (!banner || !badge || !gap) return false;
    const isRecord = now > prev;
    banner.hidden = false;
    banner.classList.toggle('is-record', isRecord);
    badge.hidden = !isRecord;
    gap.textContent = gapText(prev, now);
    if (which === 'clear' && els.celebrateArt) {
      /* 사용자가 보내 준 축하 이미지(assets/celebration/record.webp)가 있으면 신기록 카드에 꽂아 준다.
         이미지는 필요할 때만 한 번 확인하고, 없으면 조용히 비워 둔다. */
      if (isRecord) showCelebrationArt();
      else els.celebrateArt.hidden = true;
    }
    if (which === 'clear') buildConfettiLayer(isRecord);   // 카드 위로 내리는 황금 색종이(결과 화면 층)
    return isRecord;
  }

  /* 결과 화면 위 색종이 — 캔버스 파티클은 어두운 오버레이에 가리므로, 카드 둘레에 떨어지는 층을 따로 그린다 */
  function buildConfettiLayer(on) {
    const layer = els.celebrateLayer;
    if (!layer) return;
    layer.innerHTML = '';
    els.screenClear.classList.toggle('is-record', !!on);
    if (!on) return;
    const colors = ['#ffd75e', '#ffb02e', '#fff3b0', '#ffe08a', '#ff8fd0', '#6fd3ff'];
    for (let i = 0; i < 26; i++) {
      const s = document.createElement('i');
      s.style.left = (Math.random() * 100).toFixed(1) + '%';
      s.style.animationDelay = (Math.random() * 2.6).toFixed(2) + 's';
      s.style.animationDuration = (2.8 + Math.random() * 2.2).toFixed(2) + 's';
      s.style.setProperty('--c', colors[i % colors.length]);
      s.style.setProperty('--w', (6 + Math.random() * 8).toFixed(1) + 'px');
      s.style.setProperty('--h', (4 + Math.random() * 7).toFixed(1) + 'px');
      layer.appendChild(s);
    }
  }

  function refreshRecordText() {
    if (S.recordPrev === null) return;
    if (S.scene === 'clear') renderRecordBanner('clear', S.recordPrev, S.recordNow);
    else if (S.scene === 'over') renderRecordBanner('over', S.recordPrev, S.recordNow);
  }

  /* 신기록 축하 이미지 자리 — 파일을 넣어 두면 자동으로 뜨고, 없으면 아무 일도 일어나지 않는다 */
  let celebrateProbe = null;
  function showCelebrationArt() {
    const art = els.celebrateArt;
    if (!art) return;
    if (IMG[CELEBRATE_SRC]) {
      if (art.getAttribute('src') !== CELEBRATE_SRC) art.src = CELEBRATE_SRC;
      art.hidden = false;
      return;
    }
    if (celebrateProbe === null) celebrateProbe = loadImg(CELEBRATE_SRC);
    celebrateProbe.then((im) => {
      if (!im) return;
      if (art.getAttribute('src') !== CELEBRATE_SRC) art.src = CELEBRATE_SRC;
      if (S.scene === 'clear' && S.recordNow > (S.recordPrev || 0)) art.hidden = false;
    });
  }

  function celebrateRecord() {
    // 황금 색종이 퍼레이드 + 폭죽 + 팡파르
    goldWave(150);
    S.celebrate = 3.4;
    S.celebrateNext = 0;
    Sfx.fanfare();
    buzz([18, 50, 18, 50, 120]);
  }

  /* 황금 색종이 한 무리 — 결과 카드가 뜬 순간에도 한 번 더 터뜨린다 */
  function goldWave(n) {
    for (let i = 0; i < n; i++) {
      const gold = i % 5 !== 0;
      confetti.push({
        x: Math.random() * VW, y: -60 - Math.random() * 380,
        vx: (Math.random() - 0.5) * 240, vy: 120 + Math.random() * 260,
        rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 12,
        t: 0, gold: gold,
        color: gold
          ? ['#ffd75e', '#ffb02e', '#fff3b0', '#ffe08a'][Math.floor(Math.random() * 4)]
          : ['#ff5d9b', '#6fd3ff', '#3ecf8e', '#ff8a5b', '#b98bff'][Math.floor(Math.random() * 5)],
        w: 7 + Math.random() * 11, h: 4 + Math.random() * 8
      });
    }
  }

  function recordWave() {
    goldWave(90);
    S.celebrate = Math.max(S.celebrate, 2.2);
  }

  function fireworkBurst(x, y) {
    const gold = Math.random() < 0.72;
    const n = 22 + Math.floor(Math.random() * 12);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.28 + Math.random() * 0.24;
      const sp = 190 + Math.random() * 300;
      parts.push({
        x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
        life: 0.75 + Math.random() * 0.7, t: 0, r: 3 + Math.random() * 4,
        color: gold
          ? ['#ffe7a0', '#ffd75e', '#ffb02e', '#fffbe0'][Math.floor(Math.random() * 4)]
          : 'hsl(' + Math.floor(Math.random() * 360) + ',95%,72%)',
        kind: 'firework'
      });
    }
    parts.push({ x: x, y: y, vx: 0, vy: 0, life: 0.42, t: 0, r: 26, color: '#fff4c2', kind: 'ring' });
    Sfx.firework();
  }

  /* ── 업데이트 ───────────────────────────────────────── */
  function update(dt) {
    S.time += dt;
    if (S.scene === 'title' || S.scene === 'stages') { updateAmbient(dt); return; }
    if (S.scene !== 'playing') { updateParticles(dt); return; }

    S.runTime += dt;

    const meters = S.worldX * M_PER_UNIT;
    updateSection(meters);
    const tint = sectionTint();
    const ramp = Math.min(1, Math.pow(S.endless ? Math.min(1, S.runTime / 130) : Math.min(1, meters / Math.max(1, S.distGoal)), S.stage.rampPow || 1));
    const sStart = S.stage.spdStart || SPEED_START;
    const sMax = S.stage.spdMax || SPEED_MAX;
    let target = sStart + (sMax - sStart) * ramp;
    if (tint) target *= tint.spd;
    if (S.feverTimer > 0) target *= 1.18;
    if (S.power.double > 0) target *= 1.05;
    S.speed += (target - S.speed) * Math.min(1, dt * 1.6);

    S.worldX += S.speed * dt;

    if (S.bannerTimer > 0) S.bannerTimer -= dt;
    if (S.hitFlash > 0) S.hitFlash -= dt * 2.4;
    if (S.feverFlash > 0) S.feverFlash -= dt * 2;
    if (S.shake > 0) S.shake = Math.max(0, S.shake - dt * 3.2);
    if (S.pwrFlash > 0) S.pwrFlash = Math.max(0, S.pwrFlash - dt * 1.5);
    if (S.sectionFlash > 0) S.sectionFlash = Math.max(0, S.sectionFlash - dt * 1.5);

    /* 아이템 남은 시간 */
    if (S.power.magnet > 0) S.power.magnet = Math.max(0, S.power.magnet - dt);
    if (S.power.double > 0) S.power.double = Math.max(0, S.power.double - dt);
    if (S.runTime >= S.nextPower) {
      spawnGem(S.worldX + VW + 240);
      S.nextPower = S.runTime + POWER_WAIT_MIN + Math.random() * (POWER_WAIT_MAX - POWER_WAIT_MIN);
    }

    if (S.combo > 0) {
      S.comboTimer -= dt;
      if (S.comboTimer <= 0) S.combo = 0;
    }
    if (S.feverTimer > 0) {
      S.feverTimer -= dt;
      if (S.feverTimer <= 0) { S.fever = 0; S.feverFlash = 0.6; }
    }

    if (player.sliding > 0) {
      player.slideElapsed += dt;
      const room = SLIDE_HOLD_MAX - player.slideElapsed;      // 이번 슬라이드에 남은 여유
      /* 손을 떼도 지금 위 장애물 밑에 있으면 상한까지는 계속 숙인다 —
         "넓은 장애물 도중에 일어나 걸리는" 억울함을 없앤다 */
      const keepDown = room > 0 && (player.slideHold || underTopObstacle());
      if (keepDown) {
        /* 장애물 밑이거나 꾹 누르는 동안은 시간을 흘려보내지 않고 계속 숙인다.
           밑에서는 장애물 폭과 관계없이 조금 더 숙이는 쪽으로만 쓴다 */
        player.sliding = Math.max(0.02, Math.min(0.5, room));
      } else {
        /* 숙인 시간은 누적 시간으로만 센다 — 장애물을 벗어나거나 손을 떼면
           그 프레임에 곧바로 일어난다(남은 시간을 따로 세지 않는다) */
        const remain = Math.max(SLIDE_TIME, SLIDE_MIN) - player.slideElapsed;
        player.sliding = remain > 0 ? remain : 0;
      }
    }
    if (player.hurt > 0) player.hurt = Math.max(0, player.hurt - dt);
    if (player.inv > 0) player.inv = Math.max(0, player.inv - dt);

    if (player.jumps > 0 || player.y < 0) {
      player.vy += GRAVITY * dt;
      player.y += player.vy * dt;
      if (player.y >= 0) {
        if (player.jumps > 0) { puff(PLAYER_X, GROUND_Y, 5, '#fff'); buzz(6); }
        player.y = 0; player.vy = 0; player.jumps = 0; player.squash = 1.14;
      }
    }
    player.squash += (1 - player.squash) * Math.min(1, dt * 9);
    player.runPhase += dt * (6 + S.speed / 170);

    if (player.jumps === 0 && player.sliding <= 0) {
      player.dustT -= dt;
      if (player.dustT <= 0) {
        player.dustT = 0.12;
        parts.push({
          x: PLAYER_X - 26, y: GROUND_Y - 6, vx: -S.speed * 0.4, vy: -50 - Math.random() * 60,
          life: 0.4, t: 0, r: 4 + Math.random() * 7, color: 'rgba(255,255,255,.38)', kind: 'puff'
        });
      }
    }
    if (Math.random() < dt * 1.6) {
      parts.push({
        x: VW + 20, y: 60 + Math.random() * VH * 0.42,
        vx: -60 - Math.random() * 50, vy: 12 + Math.random() * 18,
        life: 3.2, t: 0, r: 3 + Math.random() * 4, color: 'rgba(255,220,236,.7)', kind: 'petal'
      });
    }
    for (let i = 0; i < parts.length; i++) {
      const pp = parts[i];
      if (pp.kind === 'petal') pp.x += Math.sin(S.time * 1.6 + pp.y * 0.02) * 22 * dt;
    }

    if (S.feverTimer > 0) {
      player.trailT -= dt;
      if (player.trailT <= 0) {
        player.trailT = 0.04;
        const hue = (S.time * 320) % 360;
        parts.push({
          x: PLAYER_X - 30, y: GROUND_Y - 70 - Math.random() * 120, vx: -220, vy: -20 + Math.random() * 40,
          life: 0.5, t: 0, r: 10 + Math.random() * 12, color: 'hsla(' + hue + ',95%,68%,.85)', kind: 'spark'
        });
      }
    }

    while (S.nextSpawn < S.worldX + VW + 300) spawnPattern();

    const px = PLAYER_X;
    const pTop = GROUND_Y - (player.sliding > 0 ? SLIDE_HIT_H : HIT_H) + player.y;
    const pBot = GROUND_Y + player.y;
    const pHalf = (player.sliding > 0 ? 96 : HIT_W / 2);

    for (let i = objects.length - 1; i >= 0; i--) {
      const o = objects[i];
      const sx = o.x - S.worldX;
      if (sx < -420 || o.dead) { objects.splice(i, 1); continue; }
      if (player.dead) continue;
      const ox = sx - o.w / 2;
      const oBottom = o.y;
      const oTop = o.y - o.h;
      const overlapX = (px + pHalf * 0.7) > ox && (px - pHalf * 0.7) < ox + o.w;
      const overlapY = pBot > oTop + 8 && pTop < oBottom - 6;
      if (overlapX && overlapY && player.inv <= 0 && S.feverTimer <= 0) hitObstacle(o);
      else if (!o.scored && sx + o.w / 2 < px - 70) { o.scored = true; onDodge(); }
    }

    for (let i = foods.length - 1; i >= 0; i--) {
      const f = foods[i];
      let sx = f.x - S.worldX;
      if (sx < -140) { foods.splice(i, 1); continue; }
      f.spin += dt * 2.4;
      if (f.done || player.dead) continue;
      const pullR = S.power.magnet > 0 ? MAGNET_R : (S.feverTimer > 0 ? 320 : 0);
      if (pullR > 0) {
        const ddx = px - sx, ddy = (GROUND_Y - 110 + player.y) - f.y;
        const d = Math.hypot(ddx, ddy);
        const pullSp = S.power.magnet > 0 ? 780 : 560;
        if (d < pullR && d > 1) {
          f.x += (ddx / d) * pullSp * dt;
          f.y += (ddy / d) * pullSp * dt;
          sx = f.x - S.worldX;
        }
      }
      const rr = f.size * 0.44;
      const bodyH = player.sliding > 0 ? SLIDE_HIT_H : HIT_H;
      const cy = pBot - bodyH / 2;
      if (Math.abs(sx - px) < rr + 52 && Math.abs(f.y - cy) < rr + bodyH / 2 + 10) {
        eatFood(f, sx);
        foods.splice(i, 1);        // 먹은 그 음식만 즉시 목록에서 제거(못 먹은 음식은 왼쪽으로 계속 흘러간다)
      }
    }

    /* 파워업 아이템 획득 */
    for (let i = gems.length - 1; i >= 0; i--) {
      const g = gems[i];
      let sx = g.x - S.worldX;
      if (sx < -180) { gems.splice(i, 1); continue; }
      g.spin += dt * 2.2;
      if (player.dead) continue;
      if (S.power.magnet > 0) {
        const ddx = px - sx, ddy = (GROUND_Y - 150 + player.y) - g.y;
        const d = Math.hypot(ddx, ddy);
        if (d < MAGNET_R && d > 1) {
          g.x += (ddx / d) * 700 * dt;
          g.y += (ddy / d) * 700 * dt;
          sx = g.x - S.worldX;
        }
      }
      const bodyH = player.sliding > 0 ? SLIDE_HIT_H : HIT_H;
      const cy = pBot - bodyH / 2;
      if (Math.abs(sx - px) < 92 && Math.abs(g.y - cy) < bodyH / 2 + 64) {
        takePower(g, sx);
        gems.splice(i, 1);
      }
    }

    updateParticles(dt);

    if (!S.endless && meters >= S.distGoal) stageClear();
    syncHud();
  }
  /* 모모의 몸 폭 안에 위(슬라이드) 장애물이 걸려 있는가 */
  function underTopObstacle() {
    const half = 96 * 0.7;
    for (let i = 0; i < objects.length; i++) {
      const o = objects[i];
      if (o.kind !== 'top') continue;
      const ox = (o.x - S.worldX) - o.w / 2;
      if (PLAYER_X + half > ox && PLAYER_X - half < ox + o.w) return true;
    }
    return false;
  }

  function updateParticles(dt) {
    if (S.celebrate > 0) {
      S.celebrate -= dt;
      S.celebrateNext -= dt;
      if (S.celebrateNext <= 0) {
        S.celebrateNext = 0.24;
        fireworkBurst(VW * (0.12 + Math.random() * 0.76), VH * (0.04 + Math.random() * 0.26));
      }
    }
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.t += dt;
      if (p.t >= p.life) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.kind === 'puff') p.vy -= 60 * dt;
      if (p.kind === 'spark') p.vy += 380 * dt;
      if (p.kind === 'firework') { p.vy += 260 * dt; p.vx *= 0.985; }
    }
    for (let i = pops.length - 1; i >= 0; i--) {
      const p = pops[i];
      p.t += dt; p.y -= 60 * dt;
      if (p.t >= p.life) pops.splice(i, 1);
    }
    for (let i = confetti.length - 1; i >= 0; i--) {
      const c = confetti[i];
      c.t += dt; c.x += c.vx * dt; c.y += c.vy * dt; c.vy += 220 * dt; c.rot += c.vr * dt;
      if (c.t > 4) confetti.splice(i, 1);
    }
  }

  function updateAmbient(dt) {
    player.runPhase += dt * 5;
    updateParticles(dt);
    if (Math.random() < dt * 5) {
      parts.push({
        x: VW + 40, y: 200 + Math.random() * (VH * 0.5), vx: -80 - Math.random() * 60, vy: 26,
        life: 2.6, t: 0, r: 4 + Math.random() * 6, color: 'rgba(255,214,234,.8)', kind: 'petal'
      });
    }
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      if (p.kind === 'petal') p.x += Math.sin(S.time * 2 + p.y) * 18 * dt;
    }
  }

  function hitObstacle(o) {
    if (S.power.shield > 0) { blockWithShield(o); return; }
    o.scored = true;
    S.hearts--;
    const hs = els.hearts.children[S.hearts];
    if (hs) { hs.classList.add('hit'); setTimeout(() => hs.classList.remove('hit'), 460); }
    player.inv = 1.5;
    player.hurt = 0.55;
    S.combo = 0;
    S.shake = 1;
    S.hitFlash = 1;
    Sfx.hit();
    buzz([30, 40, 60]);
    addPop(PLAYER_X + 20, GROUND_Y - 330, '−1 ♥', '#ff5577', true);
    sparkle(PLAYER_X + 20, GROUND_Y - 150, '#ff8fa8');
    if (S.hearts <= 0) gameOver();
  }

  /* 장애물을 깨끗하게 넘겼을 때 — 점프·슬라이드 성공도 콤보로 이어진다 */
  function onDodge() {
    S.combo++;
    S.comboTimer = COMBO_KEEP;
    S.bestCombo = Math.max(S.bestCombo, S.combo);
    if (S.feverTimer <= 0) S.fever = Math.min(FEVER_MAX, S.fever + 2);
    if (S.combo % COMBO_STEP === 0) {
      const cbonus = Math.round((60 + S.combo * 4) * (S.power.double > 0 ? 2 : 1));
      S.score += cbonus;
      addPop(PLAYER_X + 170, GROUND_Y - 470, T('comboBonus') + ' +' + cbonus, '#b9f7c9', true);
      Sfx.comboMilestone(S.combo / COMBO_STEP);
    }
  }

  /* 보호막 — 장애물을 한 번 막고 그 자리에서 부숴 버린다 */
  function blockWithShield(o) {
    S.power.shield = 0;
    player.inv = 1.2;
    S.combo = Math.max(S.combo, 1);
    S.comboTimer = COMBO_KEEP;
    S.shake = 0.55;
    S.pwrFlash = 1;
    o.dead = true;
    addPop(PLAYER_X + 30, GROUND_Y - 340, T('shieldBlock'), '#9ee6ff', true);
    ring(PLAYER_X, GROUND_Y - 150);
    sparkle(PLAYER_X + 10, GROUND_Y - 160, '#9ee6ff');
    sparkle(PLAYER_X - 30, GROUND_Y - 120, '#d9f6ff');
    Sfx.shieldBlock();
    buzz([10, 24, 10, 24, 40]);
  }

  function eatFood(f, sx) {
    f.done = true;
    S.combo++;
    S.comboTimer = COMBO_KEEP;
    S.bestCombo = Math.max(S.bestCombo, S.combo);
    const mult = 1 + Math.min(20, S.combo - 1) * 0.1;
    const feverMult = S.feverTimer > 0 ? 2 : 1;
    const doubleMult = S.power.double > 0 ? 2 : 1;
    const gain = Math.round(50 * mult * feverMult * doubleMult);
    S.score += gain;
    S.coins += 1;
    S.runCoins += 1;
    S.foodGot++;
    save.foods = (save.foods || 0) + 1;
    if (S.feverTimer <= 0) {
      S.fever = Math.min(FEVER_MAX, S.fever + 9);
      if (S.fever >= FEVER_MAX) startFever();
    } else {
      /* 피버 중에 먹으면 질주가 조금 더 이어진다 */
      S.feverTimer = Math.min(FEVER_TIME + 2.4, S.feverTimer + 0.28);
    }

    /* 콤보 10마다 보너스 — 연속으로 먹을수록 손맛이 커진다 */
    if (S.combo % COMBO_STEP === 0) {
      const cbonus = Math.round((100 + S.combo * 8) * doubleMult);
      S.score += cbonus;
      S.fever = Math.min(FEVER_MAX, S.fever + 6);
      addPop(sx + 150, f.y - 190, T('comboBonus') + ' +' + cbonus, '#8ef0ff', true);
      sparkle(sx, f.y, '#8ef0ff');
      Sfx.comboMilestone(S.combo / COMBO_STEP);
      buzz(14);
    }
    addPop(sx, f.y - 26, '+' + gain + ' ' + T(foodNameKey(f.id)), '#ffe9a8', S.combo > 4 && S.combo % 5 === 0);
    sparkle(sx, f.y, '#ffd75e');
    Sfx.coin(S.combo);
    buzz(10);
  }

  function foodNameKey(id) {
    const m = /^s(\d)-(\d)$/.exec(id);
    if (!m) return 'food';
    return 'food' + m[1] + '_' + m[2];
  }

  function startFever() {
    S.feverTimer = FEVER_TIME;
    S.feverCount++;
    S.feverFlash = 1;
    S.shake = Math.max(S.shake, 0.5);
    S.score += Math.round(250 * (S.power.double > 0 ? 2 : 1));
    save.fevers = (save.fevers || 0) + 1;
    Sfx.fever();
    buzz([20, 30, 20, 30, 60]);
    addPop(PLAYER_X, GROUND_Y - 460, T('feverStart'), '#8ef0ff', true);
    addPop(PLAYER_X + 20, GROUND_Y - 400, T('feverBonus') + ' +' + Math.round(250 * (S.power.double > 0 ? 2 : 1)), '#ffe9a8', true);
    ring(PLAYER_X, GROUND_Y - 170);
    for (let i = 0; i < 26; i++) {
      parts.push({
        x: PLAYER_X + (Math.random() - 0.5) * 70, y: GROUND_Y - 120,
        vx: (Math.random() - 0.5) * 620, vy: -180 - Math.random() * 460,
        life: 0.9, t: 0, r: 5 + Math.random() * 9, color: 'hsl(' + (Math.random() * 360) + ',95%,70%)', kind: 'spark'
      });
    }
  }

  /* ── 클리어 / 게임오버 ──────────────────────────────── */
  function stageClear() {
    S.scene = 'clear';
    hudOn(false);
    /* 클리어 보너스 — 남은 하트와 모은 간식이 많을수록 커진다 */
    const bonus = 300 + S.hearts * 150 + Math.min(300, S.foodGot * 3);
    S.clearBonus = bonus;
    S.score += bonus;
    const now = Math.round(S.score);
    const alive = S.hearts;
    const stars = (alive >= 3 && S.foodGot >= S.foodGoal) ? 3 : (alive >= 2 ? 2 : 1);
    const key = String(S.stage.n);
    const prevStars = S.endless ? 0 : (save.stars[key] || 0);
    if (!S.endless) {
      save.stars[key] = Math.max(prevStars, stars);
      save.unlocked = Math.max(save.unlocked, Math.min(STAGES.length, S.stage.n + 1));
    } else {
      save.endlessBest = Math.max(save.endlessBest || 0, now);
    }
    const bestKey = S.endless ? 'endless' : key;
    const prevBest = save.best[bestKey] || 0;
    save.best[bestKey] = Math.max(prevBest, now);
    save.coins += S.runCoins;
    save.earned = (save.earned || 0) + S.runCoins;
    save.runs = (save.runs || 0) + 1;
    save.bestCombo = Math.max(save.bestCombo || 0, S.bestCombo || 0);
    const fresh = checkUnlocks();
    writeSave();

    els.clearStars.children[0].className = stars >= 1 ? 'on' : '';
    els.clearStars.children[1].className = stars >= 2 ? 'on' : '';
    els.clearStars.children[2].className = stars >= 3 ? 'on' : '';
    els.clearScore.textContent = String(now);
    els.clearCoins.textContent = '+' + S.runCoins;
    els.clearBest.textContent = String(save.best[bestKey]);
    els.clearSub.textContent = T('clearSub');
    els.clearBonus.textContent = T('clearBonus') + ' +' + bonus;
    els.clearBonus.hidden = false;
    S.bannerTimer = 1.1;
    S.bannerText = T('clearBonus') + ' +' + bonus;
    S.bannerSub = T('stageClear');
    showFresh(els.clearFresh, fresh);

    S.recordPrev = prevBest; S.recordNow = now;
    const isRecord = renderRecordBanner('clear', prevBest, now);

    if (S.endless) {
      els.clearUnlock.textContent = T('endlessTag');
      els.clearUnlock.hidden = false;
    } else if (S.stage.n < STAGES.length) {
      els.clearUnlock.textContent = T('unlocked') + ' → ' + T('stage' + (S.stage.n + 1));
      els.clearUnlock.hidden = false;
    } else {
      els.clearUnlock.textContent = T('allClear');
      els.clearUnlock.hidden = false;
    }
    const nextBtn = $('btnNext');
    nextBtn.textContent = (S.endless || S.stage.n >= STAGES.length) ? T('endless') : T('nextStage');
    nextBtn.hidden = false;

    for (let i = 0; i < (isRecord ? 90 : 60); i++) {
      confetti.push({
        x: Math.random() * VW, y: -60 - Math.random() * 300,
        vx: (Math.random() - 0.5) * 140, vy: 180 + Math.random() * 240,
        rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 10,
        t: 0, color: ['#ff5d9b', '#ffd75e', '#6fd3ff', '#3ecf8e', '#ff8a5b'][Math.floor(Math.random() * 5)],
        w: 7 + Math.random() * 9, h: 4 + Math.random() * 7
      });
    }
    Sfx.clear();
    buzz([15, 40, 15, 40, 90]);
    if (isRecord) celebrateRecord();          // 기록을 깼을 때만 성대하게
    setTimeout(() => {
      showScreen('clear');
      if (isRecord) recordWave();             // 카드가 뜨는 순간 황금 색종이 한 번 더
    }, 720);
  }

  /* 새로 열린 코스튬·트로피를 결과 카드에 한 줄로 알린다 */
  function showFresh(el, fresh) {
    if (!el) return;
    if (!fresh || !fresh.length) { el.hidden = true; el.textContent = ''; return; }
    const skins = fresh.filter((f) => f.kind === 'skin').map((f) => f.name);
    const trs = fresh.filter((f) => f.kind === 'trophy').map((f) => f.name);
    const parts = [];
    if (skins.length) parts.push(T('skinUnlocked') + ' ' + skins.join(' · '));
    if (trs.length) parts.push(T('trophies') + ' · ' + trs.join(' · '));
    el.textContent = parts.join('   /   ');
    el.hidden = false;
  }

  function gameOver() {
    player.dead = true;
    S.scene = 'over';
    const now = Math.round(S.score);
    const key = S.endless ? 'endless' : String(S.stage.n);
    const prevBest = save.best[key] || 0;
    const isRecord = now > prevBest;
    save.best[key] = Math.max(prevBest, now);
    save.coins += S.runCoins;
    save.earned = (save.earned || 0) + S.runCoins;
    save.runs = (save.runs || 0) + 1;
    save.bestCombo = Math.max(save.bestCombo || 0, S.bestCombo || 0);
    const fresh = checkUnlocks();
    writeSave();

    els.overScore.textContent = String(now);
    els.overDist.textContent = Math.round(S.worldX * M_PER_UNIT) + 'm';
    els.overCoins.textContent = '+' + S.runCoins;
    showFresh(els.overFresh, fresh);
    S.recordPrev = prevBest; S.recordNow = now;
    renderRecordBanner('over', prevBest, now);
    if (isRecord) { sparkle(PLAYER_X, GROUND_Y - 300, '#ffd75e'); sparkle(PLAYER_X, GROUND_Y - 200, '#fff3b0'); }
    Sfx.over();
    buzz(120);
    setTimeout(() => { hudOn(false); showScreen('over'); }, 900);
  }
  /* ── 그리기 ─────────────────────────────────────────── */
  function draw() {
    const k = canvas.height / VH;
    ctx.setTransform(k, 0, 0, k, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    const shake = S.shake;
    const shakeX = shake > 0 ? (Math.random() - 0.5) * 24 * shake : 0;
    const shakeY = shake > 0 ? (Math.random() - 0.5) * 16 * shake : 0;
    ctx.save();
    ctx.translate(shakeX, shakeY);

    drawBackground();
    drawGround();
    drawSectionLight();
    if (S.scene === 'playing' || S.scene === 'paused' || S.scene === 'clear' || S.scene === 'over') {
      drawObjects();
      drawFoods();
      drawGems();
      drawPlayer();
    } else {
      drawTitleMomo();
    }
    drawParticles();
    drawPops();
    drawConfetti();
    drawFeverFx();
    drawBanner();
    ctx.restore();
    drawVignette();
  }

  /* 배경: 사진 한 장을 세로 화면에 맞춰 그리고 아주 천천히 좌우로 흔든다(반전·반복 없음) */
  function drawBackground() {
    const st = S.stage;
    const img = IMG[bgSrc(st)];
    const g = ctx.createLinearGradient(0, 0, 0, VH);
    g.addColorStop(0, '#191024');
    g.addColorStop(0.5, '#241634');
    g.addColorStop(1, '#0f0a18');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, VW, VH);
    if (!img) return;

    const zoom = 1.10;
    const sc = Math.max(VW / img.width, VH / img.height) * zoom;
    const w = img.width * sc;
    const h = img.height * sc;
    const panMax = Math.max(0, (w - VW) / 2);
    const pan = (Math.sin(S.time * 0.11) * 0.5 + Math.sin(S.time * 0.037 + 1.2) * 0.5) * panMax * 0.85;
    const x = (VW - w) / 2 + pan;
    const y = VH - h * 1.01;
    ctx.drawImage(img, x, y, w, h);
  }

  /* 지면 아래: 빠르게 흐르는 도로 표시 + 접지 그림자 */
  function drawGround() {
    const st = S.stage;
    const top = GROUND_Y - 150;
    const g = ctx.createLinearGradient(0, top, 0, VH);
    g.addColorStop(0, 'rgba(16,9,22,0)');
    g.addColorStop(0.28, 'rgba(16,9,22,.34)');
    g.addColorStop(0.5, 'rgba(14,8,20,.6)');
    g.addColorStop(1, 'rgba(10,6,16,.78)');
    ctx.fillStyle = g;
    ctx.fillRect(0, top, VW, VH - top);

    // 발밑 접지 띠 — 사진 앞쪽 소품 위로 모모가 서 있는 느낌을 준다
    const cg = ctx.createLinearGradient(0, GROUND_Y - 60, 0, GROUND_Y + 90);
    cg.addColorStop(0, 'rgba(12,7,18,0)');
    cg.addColorStop(1, 'rgba(12,7,18,.55)');
    ctx.fillStyle = cg;
    ctx.fillRect(0, GROUND_Y - 60, VW, 150);

    // 속도 대시 — 지면선 근처에서 빠르게 흐른다
    const span = 340;
    const off = (S.worldX * 1.35) % span;
    ctx.save();
    ctx.globalAlpha = 0.5;
    ctx.strokeStyle = st.dash || '#ffffff';
    ctx.lineWidth = 3;
    for (let i = -1; i < 6; i++) {
      const y = GROUND_Y + 24 + i * 62;
      const len = 90 + (i % 3) * 40;
      for (let j = 0; j < 5; j++) {
        const x = ((j * span * 1.6) - off + i * 70) % (VW + span) - span * 0.5;
        ctx.globalAlpha = 0.3 - i * 0.03;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + len, y);
        ctx.stroke();
      }
    }
    ctx.restore();

    // 지면선 하이라이트
    ctx.save();
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = 'rgba(255,255,255,.5)';
    ctx.fillRect(0, GROUND_Y - 2, VW, 2);
    ctx.restore();
  }

  /* 구간 조명 — 배경 사진 위에 시간(낮·노을·밤)을 입힌다 */
  function drawSectionLight() {
    const t = sectionTint();
    if (t) {
      const g = ctx.createLinearGradient(0, 0, 0, VH * 0.95);
      g.addColorStop(0, t.top);
      g.addColorStop(1, t.bot);
      ctx.save();
      ctx.globalCompositeOperation = t.blend || 'soft-light';
      ctx.globalAlpha = t.a;
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, VW, VH);
      ctx.restore();

      if (t.night) {
        /* 별 — 위쪽 하늘에만 아주 옅게 */
        for (let i = 0; i < 24; i++) {
          const sx = (i * 379.7) % VW;
          const sy = (i * 97.3) % (VH * 0.4);
          const tw = 0.35 + 0.65 * Math.abs(Math.sin(S.time * 1.3 + i));
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = 0.45 * tw;
          ctx.fillStyle = '#fff6d8';
          ctx.beginPath();
          ctx.arc(sx, sy, 1.6 + (i % 3), 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        /* 거리 불빛 — 지면 근처에 따뜻한 빛망울이 천천히 흐른다 */
        for (let i = 0; i < 9; i++) {
          const lx = ((i * 149 + 60 - S.worldX * 0.3) % (VW + 240)) - 120;
          const ly = GROUND_Y - 110 - ((i * 61) % 170);
          const rad = 46 + (i % 3) * 18;
          const lg = ctx.createRadialGradient(lx, ly, 2, lx, ly, rad);
          lg.addColorStop(0, 'rgba(255,216,140,.34)');
          lg.addColorStop(1, 'rgba(255,190,90,0)');
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.fillStyle = lg;
          ctx.beginPath(); ctx.arc(lx, ly, rad, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }
        const mg = ctx.createRadialGradient(VW * 0.82, VH * 0.1, 10, VW * 0.82, VH * 0.1, VH * 0.32);
        mg.addColorStop(0, 'rgba(255,244,214,.26)');
        mg.addColorStop(1, 'rgba(255,244,214,0)');
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = mg;
        ctx.fillRect(0, 0, VW, VH * 0.6);
        ctx.restore();
      }
    }

    /* 구간이 바뀌는 순간 — 화면이 한 번 밝게 번쩍인다 */
    if (S.sectionFlash > 0) {
      ctx.save();
      ctx.globalAlpha = S.sectionFlash * 0.22;
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = '#ffe9c2';
      ctx.fillRect(0, 0, VW, VH);
      ctx.restore();
    }
  }

  function drawTitleMomo() {
    const img = IMG[SPRITE_SRC.run];
    if (!img) return;
    const skin = currentSkin();
    const bob = Math.sin(player.runPhase) * 6;
    const x = VW * 0.5;
    const h = PLAYER_H * 0.94;
    const w = h * img.width / img.height;
    ctx.save();
    ctx.globalAlpha = 0.45;
    ctx.fillStyle = '#120c1c';
    ctx.beginPath();
    ctx.ellipse(x, GROUND_Y + 6, 110, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    if (skin.id === 'hero') drawCape(ctx, x, GROUND_Y + bob, h, 1, 0);
    ctx.save();
    if (skin.grade) ctx.filter = skin.grade;
    drawSprite(img, x, GROUND_Y + bob, h);
    ctx.restore();
    drawAccessory(ctx, skin.id, x, GROUND_Y + bob, h, w, 1, 0, 1);
  }

  function drawSprite(img, cx, bottomY, h, opt) {
    opt = opt || {};
    const w = h * img.width / img.height;
    ctx.save();
    if (opt.alpha !== undefined) ctx.globalAlpha = opt.alpha;
    ctx.translate(cx, bottomY);
    if (opt.rotate) ctx.rotate(opt.rotate);
    if (opt.sx || opt.sy) ctx.scale(opt.sx || 1, opt.sy || 1);
    ctx.drawImage(img, -w / 2, -h, w, h);
    ctx.restore();
    return w;
  }

  function drawPlayer() {
    const p = player;
    const inAir = p.jumps > 0 || p.y < 0;
    let img = IMG[SPRITE_SRC.run];
    let h = PLAYER_H;
    let rot = 0;
    let sy = p.squash;

    if (S.scene === 'clear') {
      img = IMG[SPRITE_SRC.victory]; h = PLAYER_H * 1.02;
      sy = 1 + Math.sin(S.time * 6) * 0.03;
    } else if (p.dead) {
      img = IMG[SPRITE_SRC.wave]; h = PLAYER_H * 0.86;
    } else if (p.sliding > 0) {
      img = IMG[SPRITE_SRC.slide]; h = PLAYER_H * 0.56;
      rot = 0.02;
    } else if (inAir) {
      img = p.jumps >= 2 ? IMG[SPRITE_SRC.djump] : IMG[SPRITE_SRC.jump];
      h = PLAYER_H * 0.98;
      rot = p.vy < 0 ? -0.05 : 0.05;
    }
    if (!img) img = IMG[SPRITE_SRC.run];
    if (!img) return;

    const bottom = GROUND_Y + p.y;
    const bob = (!inAir && p.sliding <= 0 && S.scene === 'playing') ? Math.sin(p.runPhase * 2) * 3 : 0;
    const shrink = Math.max(0.25, 1 - (-p.y) / 700);

    ctx.save();
    ctx.globalAlpha = 0.32 * shrink + 0.08;
    ctx.fillStyle = '#1a0f24';
    ctx.beginPath();
    ctx.ellipse(PLAYER_X, GROUND_Y + 8, 104 * shrink, 16 * shrink, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    if (S.feverTimer > 0) {
      const hue = (S.time * 260) % 360;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const rg = ctx.createRadialGradient(PLAYER_X, bottom - h * 0.5, 10, PLAYER_X, bottom - h * 0.5, h * 0.95);
      rg.addColorStop(0, 'hsla(' + hue + ',100%,72%,.42)');
      rg.addColorStop(1, 'hsla(' + hue + ',100%,72%,0)');
      ctx.fillStyle = rg;
      ctx.fillRect(PLAYER_X - 300, bottom - h * 1.4, 600, h * 1.6);
      ctx.restore();
    }

    let alpha = 1;
    if (p.inv > 0 && S.feverTimer <= 0) alpha = (Math.floor(p.inv * 16) % 2) ? 0.6 : 1;
    const skin = currentSkin();
    const sprW = h * img.width / img.height;

    /* 망토는 몸 뒤에서 펄럭인다 */
    if (skin.id === 'hero' && !p.dead) drawCape(ctx, PLAYER_X, bottom + bob, h, sy, rot);

    // 몸 뒤 옅은 그림자 실루엣 — 사진 배경과 겹쳐도 모모가 또렷하게 보인다
    ctx.save();
    if (alpha < 0.99) ctx.globalAlpha = 0.2;
    else ctx.globalAlpha = 0.32;
    ctx.filter = 'brightness(0)';
    drawSprite(img, PLAYER_X + 3, bottom + bob + 4, h, { rotate: rot, sy: sy });
    ctx.restore();

    ctx.save();
    if (p.hurt > 0) ctx.filter = 'saturate(.55) brightness(1.05)';
    else if (skin.grade) ctx.filter = skin.grade;
    drawSprite(img, PLAYER_X, bottom + bob, h, { rotate: rot, alpha: alpha, sy: sy });
    ctx.restore();

    drawAccessory(ctx, skin.id, PLAYER_X, bottom + bob, h, sprW, sy, rot, alpha);

    /* 보호막 — 모모를 감싸는 푸른 막 */
    if (S.power.shield > 0 && !p.dead) {
      const bw = sprW * 0.62;
      const bh = h * 0.58;
      const cyy = bottom - h * 0.5;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const sg = ctx.createRadialGradient(PLAYER_X, cyy, bh * 0.35, PLAYER_X, cyy, bh);
      sg.addColorStop(0, 'rgba(120,215,255,0)');
      sg.addColorStop(0.7, 'rgba(120,215,255,.13)');
      sg.addColorStop(1, 'rgba(175,235,255,.42)');
      ctx.fillStyle = sg;
      ctx.beginPath(); ctx.ellipse(PLAYER_X, cyy, bw, bh, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(215,247,255,' + (0.42 + Math.sin(S.time * 6) * 0.14) + ')';
      ctx.lineWidth = 4.5;
      ctx.beginPath(); ctx.ellipse(PLAYER_X, cyy, bw, bh, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }

    /* 2배 부스터 — 발밑 황금 고리 + ×2 배지 */
    if (S.power.double > 0 && !p.dead) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = 'rgba(255,214,90,' + (0.5 + Math.sin(S.time * 7) * 0.18) + ')';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.ellipse(PLAYER_X, GROUND_Y + 6, 118 + Math.sin(S.time * 7) * 6, 26, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      ctx.save();
      ctx.translate(PLAYER_X + sprW * 0.5, bottom - h * 0.86);
      ctx.rotate(-0.12);
      ctx.fillStyle = 'rgba(255,198,51,.95)';
      roundRectPath(ctx, -34, -22, 68, 44, 14);
      ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 3.5; ctx.stroke();
      ctx.fillStyle = '#4a2600';
      ctx.font = '900 30px "Apple SD Gothic Neo","Noto Sans KR",system-ui,sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('×2', 0, 2);
      ctx.restore();
    }
  }

  /* 코스튬 액세서리 — 스프라이트 위에 얄게 얹는다 */
  function drawAccessory(g, id, cx, bottom, h, w, sy, rot, alpha) {
    if (!id || id === 'momo') return;
    g.save();
    g.globalAlpha = alpha === undefined ? 1 : alpha;
    g.translate(cx, bottom);
    if (rot) g.rotate(rot);
    if (sy) g.scale(1, sy);
    g.lineJoin = 'round';
    g.lineCap = 'round';

    if (id === 'ribbon') {
      const bx = -w * 0.19, by = -h * 0.735, s = w * 0.105;
      g.fillStyle = '#ff6fae';
      g.strokeStyle = 'rgba(255,255,255,.85)';
      g.lineWidth = 3;
      /* 두 개의 고리 */
      g.save(); g.translate(bx, by); g.rotate(-0.35);
      g.beginPath(); g.ellipse(-s * 0.62, 0, s * 0.72, s * 0.5, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      g.beginPath(); g.ellipse(s * 0.62, 0, s * 0.72, s * 0.5, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      g.fillStyle = '#ffd0e2';
      g.beginPath(); g.arc(0, 0, s * 0.3, 0, Math.PI * 2); g.fill(); g.stroke();
      g.restore();
    } else if (id === 'crown') {
      const cw = w * 0.28, ch = h * 0.1, cyy = -h * 0.905, cox = w * 0.085;
      g.fillStyle = '#ffd23f';
      g.strokeStyle = '#b8790a';
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(cox - cw / 2, cyy + ch);
      g.lineTo(cox - cw / 2, cyy + ch * 0.32);
      g.lineTo(cox - cw * 0.26, cyy + ch * 0.62);
      g.lineTo(cox, cyy);
      g.lineTo(cox + cw * 0.26, cyy + ch * 0.62);
      g.lineTo(cox + cw / 2, cyy + ch * 0.32);
      g.lineTo(cox + cw / 2, cyy + ch);
      g.closePath();
      g.fill(); g.stroke();
      g.fillStyle = '#ff5d9b';
      g.beginPath(); g.arc(cox, cyy + ch * 0.62, cw * 0.055, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#6fd3ff';
      g.beginPath(); g.arc(cox - cw * 0.3, cyy + ch * 0.72, cw * 0.04, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(cox + cw * 0.3, cyy + ch * 0.72, cw * 0.04, 0, Math.PI * 2); g.fill();
    } else if (id === 'hero') {
      /* 망토 여밈 — 목 아래 금색 단추 */
      g.fillStyle = '#ffd75e';
      g.strokeStyle = '#a8760a';
      g.lineWidth = 3;
      g.beginPath(); g.arc(w * 0.02, -h * 0.665, w * 0.04, 0, Math.PI * 2); g.fill(); g.stroke();
    } else if (id === 'shades') {
      const gw = w * 0.42, gh = h * 0.07, gy = -h * 0.527, gx = w * 0.078;
      g.save();
      g.translate(gx, gy);
      g.rotate(-0.04);
      g.fillStyle = '#1c1d24';
      g.strokeStyle = 'rgba(255,255,255,.9)';
      g.lineWidth = 4;
      roundRectPath(g, -gw / 2, -gh / 2, gw, gh, gh * 0.45);
      g.fill(); g.stroke();
      g.fillStyle = 'rgba(120,200,255,.42)';
      roundRectPath(g, -gw * 0.44, -gh * 0.28, gw * 0.34, gh * 0.46, gh * 0.2);
      g.fill();
      roundRectPath(g, gw * 0.1, -gh * 0.28, gw * 0.34, gh * 0.46, gh * 0.2);
      g.fill();
      /* 안경 다리 */
      g.strokeStyle = '#1c1d24';
      g.lineWidth = gh * 0.3;
      g.beginPath();
      g.moveTo(-gw / 2, 0); g.lineTo(-gw * 0.62, -gh * 0.1);
      g.moveTo(gw / 2, 0); g.lineTo(gw * 0.62, -gh * 0.1);
      g.stroke();
      g.restore();
    }
    g.restore();
  }

  /* 망토 — 어깨에서 바닥까지 펄럭이는 천 */
  function drawCape(g, cx, bottom, h, sy, rot) {
    const w = h * 0.54;
    const flap = Math.sin(S.time * 7) * 0.06;
    g.save();
    g.translate(cx, bottom);
    if (rot) g.rotate(rot);
    if (sy) g.scale(1, sy);
    g.fillStyle = '#d8324f';
    g.beginPath();
    g.moveTo(-w * 0.42, -h * 0.66);
    g.quadraticCurveTo(-w * 0.95, -h * 0.4, -w * 0.82 + flap * w, -h * 0.03);
    g.quadraticCurveTo(0, -h * 0.12, w * 0.82 + flap * w, -h * 0.03);
    g.quadraticCurveTo(w * 0.95, -h * 0.4, w * 0.42, -h * 0.66);
    g.closePath();
    g.fill();
    g.strokeStyle = 'rgba(120,10,30,.5)';
    g.lineWidth = 3;
    g.stroke();
    /* 안감 하이라이트 */
    g.fillStyle = 'rgba(255,120,140,.45)';
    g.beginPath();
    g.moveTo(-w * 0.28, -h * 0.6);
    g.quadraticCurveTo(-w * 0.6, -h * 0.34, -w * 0.5, -h * 0.09);
    g.quadraticCurveTo(0, -h * 0.18, w * 0.5, -h * 0.09);
    g.quadraticCurveTo(w * 0.6, -h * 0.34, w * 0.28, -h * 0.6);
    g.closePath();
    g.fill();
    g.restore();
  }

  function drawObjects() {
    for (const o of objects) {
      if (o.dead) continue;
      const sx = o.x - S.worldX;
      if (sx < -320 || sx > VW + 320) continue;
      ctx.save();
      ctx.globalAlpha = 0.28;
      ctx.fillStyle = '#160c20';
      ctx.beginPath();
      ctx.ellipse(sx, o.kind === 'ground' ? o.y + 6 : o.y + 2, o.w * 0.4, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      if (o.img) {
        const ww = o.h * o.img.width / o.img.height;
        ctx.drawImage(o.img, sx - ww / 2, o.y - o.h, ww, o.h);
      } else {
        ctx.fillStyle = '#ff5d9b';
        ctx.fillRect(sx - o.w / 2, o.y - o.h, o.w, o.h);
      }
      if (o.kind === 'top') {
        ctx.save();
        ctx.strokeStyle = 'rgba(40,26,52,.45)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(sx, 0);
        ctx.lineTo(sx, o.y - o.h + 10);
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  function drawFoods() {
    for (const f of foods) {
      if (f.done) continue;      // 이미 먹힌 음식은 한 프레임도 그리지 않는다
      const sx = f.x - S.worldX;
      if (sx < -140 || sx > VW + 140) continue;
      const bob = Math.sin(S.time * 3 + sx * 0.02) * 5;
      const s = f.size;
      ctx.save();
      ctx.globalAlpha = 0.16;
      ctx.fillStyle = '#1a0f24';
      ctx.beginPath();
      ctx.ellipse(sx, GROUND_Y + 6, s * 0.3, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.globalAlpha = 0.45;
      ctx.strokeStyle = 'rgba(255,255,255,.6)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(sx, f.y + bob, s * 0.56, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      if (f.img) {
        const w = s * f.img.width / f.img.height;
        const wob = Math.sin(S.time * 2.2 + f.spin) * 3;
        ctx.drawImage(f.img, sx - w / 2, f.y + bob - s / 2 + wob, w, s);
      } else {
        ctx.fillStyle = '#ffd75e';
        ctx.beginPath();
        ctx.arc(sx, f.y + bob, s / 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  /* 파워업 아이템 — 사진 위에서도 눈에 띄도록 빛무리 + 흰 테두리 배지 */
  function drawGems() {
    for (let i = 0; i < gems.length; i++) {
      const g = gems[i];
      const sx = g.x - S.worldX;
      if (sx < -200 || sx > VW + 200) continue;
      const def = POWER[g.kind];
      const bob = Math.sin(S.time * 2.6 + g.spin) * 7;
      const y = g.y + bob;
      const r = 62 * (1 + Math.sin(S.time * 5 + i) * 0.04);

      ctx.save();
      ctx.globalAlpha = 0.2;
      ctx.fillStyle = '#1a0f24';
      ctx.beginPath();
      ctx.ellipse(sx, GROUND_Y + 6, 44, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const rg = ctx.createRadialGradient(sx, y, 6, sx, y, r * 2.4);
      rg.addColorStop(0, def.soft);
      rg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = rg;
      ctx.beginPath(); ctx.arc(sx, y, r * 2.4, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.translate(sx, y);
      ctx.rotate(Math.sin(S.time * 1.5 + g.spin) * 0.1);
      const grd = ctx.createLinearGradient(0, -r, 0, r);
      grd.addColorStop(0, '#ffffff');
      grd.addColorStop(0.42, def.color);
      grd.addColorStop(1, def.color);
      ctx.fillStyle = grd;
      roundRectPath(ctx, -r * 0.8, -r * 0.8, r * 1.6, r * 1.6, r * 0.46);
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = 'rgba(255,255,255,.94)';
      ctx.stroke();
      drawPowerIcon(g.kind, r);
      ctx.restore();
    }
  }

  function roundRectPath(g, x, y, w, h, rad) {
    const r = Math.min(rad, w / 2, h / 2);
    g.beginPath();
    g.moveTo(x + r, y);
    g.lineTo(x + w - r, y);
    g.quadraticCurveTo(x + w, y, x + w, y + r);
    g.lineTo(x + w, y + h - r);
    g.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    g.lineTo(x + r, y + h);
    g.quadraticCurveTo(x, y + h, x, y + h - r);
    g.lineTo(x, y + r);
    g.quadraticCurveTo(x, y, x + r, y);
    g.closePath();
  }

  /* 배지 안쪽 그림 — 자석 / 방패 / ×2 */
  function drawPowerIcon(kind, r) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (kind === 'magnet') {
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = r * 0.19;
      ctx.beginPath();
      ctx.arc(0, r * 0.02, r * 0.38, Math.PI, 0);
      ctx.moveTo(-r * 0.38, r * 0.02); ctx.lineTo(-r * 0.38, r * 0.42);
      ctx.moveTo(r * 0.38, r * 0.02); ctx.lineTo(r * 0.38, r * 0.42);
      ctx.stroke();
      ctx.fillStyle = '#fff6c9';
      ctx.fillRect(-r * 0.52, r * 0.34, r * 0.28, r * 0.17);
      ctx.fillRect(r * 0.24, r * 0.34, r * 0.28, r * 0.17);
    } else if (kind === 'shield') {
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.52);
      ctx.lineTo(r * 0.44, -r * 0.3);
      ctx.lineTo(r * 0.44, r * 0.06);
      ctx.quadraticCurveTo(r * 0.44, r * 0.44, 0, r * 0.56);
      ctx.quadraticCurveTo(-r * 0.44, r * 0.44, -r * 0.44, r * 0.06);
      ctx.lineTo(-r * 0.44, -r * 0.3);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = POWER.shield.color;
      ctx.lineWidth = r * 0.15;
      ctx.beginPath();
      ctx.moveTo(-r * 0.17, 0);
      ctx.lineTo(-r * 0.02, r * 0.16);
      ctx.lineTo(r * 0.21, -r * 0.17);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#fff';
      ctx.font = '900 ' + Math.round(r * 0.82) + 'px "Apple SD Gothic Neo","Noto Sans KR",system-ui,sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('×2', 0, r * 0.04);
    }
    ctx.restore();
  }

  function drawParticles() {
    for (const p of parts) {
      const a = 1 - p.t / p.life;
      ctx.save();
      ctx.globalAlpha = Math.max(0, a) * (p.kind === 'petal' ? 0.85 : 0.9);
      if (p.kind === 'ring') {
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 4 * a;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r + (1 - a) * 70, 0, Math.PI * 2);
        ctx.stroke();
      } else if (p.kind === 'petal') {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, p.r, p.r * 0.6, S.time * 2 + p.x * 0.01, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'firework') {
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(0.6, p.r * a), 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * (p.kind === 'spark' ? a : 1), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function drawPops() {
    for (const p of pops) {
      const a = 1 - Math.pow(p.t / p.life, 2);
      const scale = p.big ? 1.15 + Math.sin(p.t * 12) * 0.05 : 1;
      ctx.save();
      ctx.globalAlpha = Math.max(0, a);
      ctx.translate(p.x, p.y);
      ctx.scale(scale, scale);
      ctx.font = '900 ' + (p.big ? 32 : 23) + 'px "Apple SD Gothic Neo","Noto Sans KR",system-ui,sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 7;
      ctx.strokeStyle = 'rgba(38,20,44,.72)';
      ctx.strokeText(p.text, 0, 0);
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, 0, 0);
      ctx.restore();
    }
  }

  function drawConfetti() {
    for (const c of confetti) {
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(c.rot);
      ctx.fillStyle = c.color;
      ctx.globalAlpha = Math.max(0, 1 - c.t / 4);
      if (c.gold) { ctx.shadowColor = 'rgba(255, 205, 80, .95)'; ctx.shadowBlur = 9; }
      ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
      ctx.restore();
    }
  }

  function drawFeverFx() {
    /* 2배 부스터 — 화면 가장자리에 은은한 황금빛 */
    if (S.power.double > 0) {
      const a = Math.min(1, S.power.double / 1.4) * 0.2;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const dg = ctx.createLinearGradient(0, 0, 0, VH);
      dg.addColorStop(0, 'rgba(255,205,90,' + (a * 0.75) + ')');
      dg.addColorStop(0.5, 'rgba(255,190,70,0)');
      dg.addColorStop(1, 'rgba(255,228,150,' + (a * 0.55) + ')');
      ctx.fillStyle = dg;
      ctx.fillRect(0, 0, VW, VH);
      ctx.restore();
    }
    if (S.feverTimer > 0) {
      const a = Math.min(0.2, S.feverTimer < 1 ? S.feverTimer * 0.2 : 0.2);
      const hue = (S.time * 200) % 360;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createLinearGradient(0, 0, VW, 0);
      g.addColorStop(0, 'hsla(' + hue + ',100%,65%,' + a + ')');
      g.addColorStop(0.5, 'hsla(' + ((hue + 120) % 360) + ',100%,65%,' + (a * 0.5) + ')');
      g.addColorStop(1, 'hsla(' + ((hue + 240) % 360) + ',100%,65%,' + a + ')');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, VW, VH);
      ctx.strokeStyle = 'rgba(255,255,255,.55)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 12; i++) {
        const y = ((i * 181 + (S.time * 900) % VH) % VH);
        const len = 140 + (i % 4) * 90;
        ctx.globalAlpha = 0.12 + (i % 3) * 0.05;
        ctx.beginPath();
        ctx.moveTo(VW - ((S.time * 1600 + i * 230) % (VW + 420)), y);
        ctx.lineTo(VW - ((S.time * 1600 + i * 230) % (VW + 420)) + len, y);
        ctx.stroke();
      }
      ctx.restore();
    }
    if (S.feverFlash > 0) {
      ctx.save();
      ctx.globalAlpha = S.feverFlash * 0.5;
      ctx.fillStyle = '#ffd75e';
      ctx.fillRect(0, 0, VW, VH);
      ctx.restore();
    }
    if (S.hitFlash > 0) {
      ctx.save();
      const g = ctx.createRadialGradient(VW / 2, VH / 2, VH * 0.15, VW / 2, VH / 2, VH * 0.7);
      g.addColorStop(0, 'rgba(255,60,90,0)');
      g.addColorStop(1, 'rgba(255,40,80,' + (0.55 * S.hitFlash) + ')');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, VW, VH);
      ctx.restore();
    }
  }

  function drawBanner() {
    if (S.bannerTimer <= 0) return;
    const t = S.bannerTimer;
    const a = t > 2.0 ? (2.4 - t) / 0.4 : Math.min(1, t / 0.5);
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, a));
    ctx.textAlign = 'center';
    ctx.translate(VW / 2, VH * 0.3 - (1 - Math.min(1, (2.4 - t) * 4)) * 20);
    ctx.font = '900 30px "Apple SD Gothic Neo","Noto Sans KR",system-ui,sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,.88)';
    ctx.fillText(S.bannerText, 0, -78);
    ctx.font = '900 78px "Apple SD Gothic Neo","Noto Sans KR",system-ui,sans-serif';
    ctx.lineWidth = 12;
    ctx.strokeStyle = 'rgba(30,14,38,.5)';
    ctx.strokeText(S.bannerSub, 0, 20);
    const grd = ctx.createLinearGradient(0, -50, 0, 46);
    grd.addColorStop(0, '#fff');
    grd.addColorStop(1, '#ffd75e');
    ctx.fillStyle = grd;
    ctx.fillText(S.bannerSub, 0, 20);
    ctx.restore();
  }

  function drawVignette() {
    ctx.save();
    const g = ctx.createRadialGradient(VW / 2, VH * 0.45, VH * 0.3, VW / 2, VH * 0.5, VH * 0.95);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, 'rgba(16,8,24,.42)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, VW, VH);
    ctx.restore();
  }

  /* ── 루프 ───────────────────────────────────────────── */
  let last = 0;
  let acc = 0;
  const STEP = 1 / 120;

  function frame(now) {
    if (!last) last = now;
    let dt = (now - last) / 1000;
    last = now;
    if (dt > 0.25) dt = 0.25;
    acc += dt;
    let guard = 0;
    while (acc >= STEP && guard < 12) {
      update(STEP);
      acc -= STEP;
      guard++;
    }
    draw();
    requestAnimationFrame(frame);
  }

  /* ── 시작 ───────────────────────────────────────────── */
  function boot() {
    loadSave();
    els.btnSound.classList.toggle('muted', !!save.muted);
    window.MomoI18n.apply();
    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('orientationchange', () => setTimeout(resize, 120));
    goTitle();
    requestAnimationFrame(frame);
    /* 검수용 훅 — 주소에 ?test=1 이 붙었을 때만 열린다. 일반 플레이에는 영향이 없다. */
    if (/[?&]test=1/.test(location.search)) {
      window.__momoTest = {
        S: S, player: player, save: save, stages: STAGES,
        goal(n) { const st = STAGES[n - 1]; return st ? { goal: st.goal, foodGoal: st.foodGoal } : null; },
        clearNow() {
          if (S.endless) return;
          S.worldX = S.distGoal / M_PER_UNIT + 5;
        },
        world(m) { S.worldX = m / M_PER_UNIT; },
        give(kind) { takePower({ kind: kind, y: GROUND_Y - 150 }, PLAYER_X + 120); },
        addGem(kind, dx) { gems.push({ x: S.worldX + (dx || 700), y: GROUND_Y - 150, kind: kind, spin: 0, t: 0 }); },
        gems() { return gems; },
        mkFood(dx) { foods.push(makeFood(S.worldX + (dx || 300), GROUND_Y - 96, 0)); },
        count() { return { foods: foods.length, gems: gems.length, objects: objects.length }; },
        unlockAll() {
          save.foods = Math.max(save.foods || 0, 200);
          save.best = save.best || {};
          STAGES.forEach((st) => { save.stars[String(st.n)] = 3; });
          save.best['1'] = Math.max(save.best['1'] || 0, 16000);
          save.unlocked = STAGES.length;
          checkUnlocks(); writeSave();
        },
        score(v) { S.score = v; },
        counts() { return { confetti: confetti.length, parts: parts.length, celebrate: S.celebrate }; },
        invuln(on) { player.inv = on ? 9999 : 0; },
        start(n, endless) { startStage(n, endless); },
        /* ── 장애물 판정 검수용 (슬라이드/점프 타이밍 시험) ── */
        ground() { return GROUND_Y; },
        tuning() { return { HIT_H, SLIDE_HIT_H, TOP_GAP, SLIDE_TIME, SLIDE_HOLD_MAX, SLIDE_MIN, FAST_DROP_V }; },
        objs() { return objects; },
        clearObjs() { objects.length = 0; foods.length = 0; },
        mkTop(x, h) {
          const img = IMG[itemSrc(S.stage.top)];
          const hh = h || 230;
          return { kind: 'top', x: x, y: GROUND_Y - TOP_GAP, w: img ? hh * img.width / img.height : 240, h: hh, img: img };
        },
        mkGround(x, h) {
          const img = IMG[itemSrc(S.stage.ground[0])];
          const hh = h || 150;
          return { kind: 'ground', x: x, y: GROUND_Y, w: img ? hh * img.width / img.height : 140, h: hh, img: img };
        },
        push(o) { objects.push(o); },
        span() { return { x: PLAYER_X, half: 96 * 0.7 }; }
      };
    }
  }

  document.addEventListener('pointerdown', () => Sfx.unlock(), { once: true });

  boot();
})();
