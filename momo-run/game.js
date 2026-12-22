/* MOMO ADVENTURE RUN — game.js v50 (가로 16:9 풀스크린 · 세로 확대 · 큰 보폭 A→tuck→B→tuck 교차 러닝)
   ─────────────────────────────────────────────────────────────
   가상 좌표: 가로 VW(가로 1280 고정 / 세로는 660으로 좁혀 모모·간식·코인을 큼직하게), 높이는 화면 비율에 따라 늘어난다(VH) — 16:9면 720.
   배경은 새 16:9 배경 5장(bg3)을 좌우 미러 타일로 심리스 수평 스크롤한다.
   · 바닥 레인(GROUND_Y)은 스테이지별 배경의 돌길 윗선(gf)에 맞춘다 (약 0.81~0.84)
   · 하트 3 · 길거리 음식(+50점·코인·콤보) · 피버(무적 질주 + 황금 발바닥 코인)
   · 장애물: 아래는 점프/2단 점프, 위는 슬라이드. 점프 예약(input buffer 0.14s)으로 손맛 UP
   · 아이템 딱 3종: 👟 날개 신발(4초 광속질주·무적 돌파) · 🧲 간식 자석(8.5초) · 🛡️ 보호막(1회)
   · 낮→노을→밤 색 필터(구간 조명) 없음! 스테이지 배경 빛 그대로 유지
   · 기본 스테이지 속도는 일정 — 빨라지는 건 오직 날개 신발과 피버뿐
*/
(function () {
  'use strict';

  /* 화면 오류를 모아 두면 검수 때 한 번에 확인할 수 있다 */
  window.__momoErr = [];
  window.addEventListener('error', (e) => { window.__momoErr.push('error: ' + (e.message || e.type)); });
  window.addEventListener('unhandledrejection', (e) => { window.__momoErr.push('reject: ' + e.reason); });

  /* ── 좌표계 (가로 16:9) ─────────────────────────────── */
  let VW = 1280;                   // 가로 고정 · v50: 세로(h > w)일 때는 660으로 좁혀 모모·간식·코인이 화면 폭의 ~25%로 큼직하게
  const H16 = 720;                 // 16:9 기준 높이 (배경·레인 좌표 기준)
  let VH = 720;                    // 화면 비율에 따라 (844×390 → ≈591)
  let GROUND_Y = 605;              // 모모 발이 닿는 레인 선
  let PLAYER_X = 300;              // 화면 속 모모의 x (세로에서는 VW의 ~22%로 앞을 넓게 본다)

  /* ── 스테이지 ───────────────────────────────────────── */
  /* goal = 클리어까지 달릴 거리(m) · foodGoal = 3별 조건 음식 수  (한 판 ≈ 1분 15초)
     gf   = 16:9 배경 안에서 바닥 돌길 윗선이 있는 세로 위치(0~1)
     spd  = 스테이지 내내 일정한 기본 속도 (숨은 가속 없음! 빨라지는 건 날개 신발·피버뿐)
     gapMul : 장애물 사이 간격 배율 (작을수록 촘촘)
     topRate: 위(슬라이드) 장애물 기본 비율 · mixRate: 위+아래 복합 패턴 비율 */
  const STAGES = [
    { n: 1, key: 'myeongdong', bg: 'stage1', gf: 0.775, food: ['s1-1', 's1-2', 's1-3'],
      ground: ['s1-4', 's1-5'], top: 's3-6', goal: 1720, foodGoal: 60, dash: '#ffd2e2',
      spd: 540, gapMul: 1.16, topRate: 0.30, mixRate: 0.03,
      missions: [{ type: 'food', goal: 30 }, { type: 'fever', goal: 1 }, { type: 'combo', goal: 12 }],
      sec: ['sec1_1', 'sec1_2', 'sec1_3'] },
    { n: 2, key: 'bukchon', bg: 'stage2', gf: 0.77, food: ['s2-1', 's2-2', 's2-3'],
      ground: ['s2-4', 's2-5'], top: 's2-6', goal: 1800, foodGoal: 64, dash: '#ffe6c2',
      spd: 565, gapMul: 1.05, topRate: 0.33, mixRate: 0.09,
      missions: [{ type: 'food', goal: 34 }, { type: 'fever', goal: 1 }, { type: 'combo', goal: 15 }],
      sec: ['sec2_1', 'sec2_2', 'sec2_3'] },
    { n: 3, key: 'namsan', bg: 'stage3', gf: 0.865, food: ['s3-1', 's3-2', 's3-3'],
      ground: ['s3-4', 's3-5'], top: 's3-6', goal: 1880, foodGoal: 68, dash: '#ffe2b8',
      spd: 590, gapMul: 0.95, topRate: 0.36, mixRate: 0.17,
      missions: [{ type: 'food', goal: 38 }, { type: 'fever', goal: 1 }, { type: 'combo', goal: 15 }],
      sec: ['sec3_1', 'sec3_2', 'sec3_3'] },
    { n: 4, key: 'jagalchi', bg: 'stage4', gf: 0.855, food: ['s4-1', 's4-2', 's4-3'],
      ground: ['s4-4', 's4-6'], top: 's4-5', goal: 1960, foodGoal: 72, dash: '#cfeaff',
      spd: 615, gapMul: 0.87, topRate: 0.38, mixRate: 0.25,
      missions: [{ type: 'food', goal: 42 }, { type: 'fever', goal: 1 }, { type: 'coins', goal: 60 }],
      sec: ['sec4_1', 'sec4_2', 'sec4_3'] },
    { n: 5, key: 'jeju', bg: 'stage5', gf: 0.83, food: ['s5-1', 's5-2', 's5-3'],
      ground: ['s5-4', 's5-5'], top: 's5-6', goal: 2080, foodGoal: 76, dash: '#fff0bd',
      spd: 640, gapMul: 0.79, topRate: 0.40, mixRate: 0.33,
      missions: [{ type: 'food', goal: 46 }, { type: 'fever', goal: 1 }, { type: 'coins', goal: 70 }],
      sec: ['sec5_1', 'sec5_2', 'sec5_3'] }
  ];

  /* ── 판별 미션 — 스테이지마다 쉬운 미션 3개 ─────────────── */
  const ENDLESS_MISSIONS = [{ type: 'food', goal: 40 }, { type: 'fever', goal: 2 }, { type: 'combo', goal: 20 }];
  const MISSION_COIN = 10;          // 미션 하나 완료 보너스 코인
  const MISSION_ALL_COIN = 20;      // 세 개 모두 완료하면 추가 보너스
  const OPEN_DIST = 5500;           // 첫 10초 손맛 구간(단위) — 리듬 있는 간식 줄

  const ASSET_V = '11';             // 이미지 교체 시 올린다 — 폰 캐시에 옛 그림이 남지 않게
  /* 새 3D 모모 — 오른쪽을 향한 3/4~측면. v50 큰 보폭 180° 교차 러닝 사이클:
       stride-a (먼 앞발이 오른쪽으로 길게 뻗음 + 반대쪽 뒷다리 뒤로 뻗음) → tuck (공중 수축, 짧은 전환)
     → stride-b (앞발 두 개가 땅을 딛고 뒷다리 두 개가 뒤로 높이 차올라 있음) → tuck
     세 장 모두 640×480 공통 캔버스(가운데 정렬 여백 +91.5px, 머리 위치·크기 run-0과 동일)에 같은 스케일로 들어 있다 */
  const RUN_FRAMES = [
    'assets/sprites/momo-run-stride-a.webp?v=' + ASSET_V,
    'assets/sprites/momo-run-tuck.webp?v=' + ASSET_V,
    'assets/sprites/momo-run-stride-b.webp?v=' + ASSET_V,
    'assets/sprites/momo-run-tuck.webp?v=' + ASSET_V
  ];
  const RUN_POSES = ['strideA', 'tuck', 'strideB', 'tuck'];   // POSE_FIT(액세서리 앵커) 키
  const RUN_FPS = 13;               // 사이클 기본 속도 — A·B는 길게, tuck은 짧은 전환(가중치)으로 교차, 속도(날개 신발·피버)에 비례해 빨라진다
  const RUN_CYCLE = (function () {
    const w = [1.15, 0.55, 1.15, 0.55];   // stride-a · tuck(짧게) · stride-b · tuck(짧게)
    const cum = []; let acc = 0;
    w.forEach((x) => { acc += x; cum.push(acc); });
    return { w: w, cum: cum, total: acc };
  })();
  function runFrameAt(phase) {
    const n = RUN_CYCLE.total;
    const p = ((phase % n) + n) % n;
    for (let i = 0; i < RUN_CYCLE.cum.length; i++) if (p < RUN_CYCLE.cum[i]) return i;
    return RUN_CYCLE.cum.length - 1;
  }
  const SPRITE_SRC = {
    run: 'assets/sprites/momo-run-0.webp?v=' + ASSET_V,   // 기존 단일 키 호환(상점 미리보기·로드 실패 폴백 — 457×480 구 프레임)
    runFrames: RUN_FRAMES,
    jump: 'assets/sprites/momo-jump.webp?v=' + ASSET_V,
    djump: 'assets/sprites/momo-djump.webp?v=' + ASSET_V,
    slide: 'assets/sprites/momo-slide.webp?v=' + ASSET_V,
    idle: 'assets/sprites/momo-idle.webp?v=' + ASSET_V,
    victory: 'assets/sprites/momo-victory.webp?v=' + ASSET_V,
    wave: 'assets/sprites/momo-wave.webp?v=' + ASSET_V
  };

  /* ── 크기·물리 ──────────────────────────────────────── */
  const M_PER_UNIT = 1 / 24;      // 24 단위 = 1m
  const PLAYER_H = 170;           // 스프라이트 높이(단위) — v49 확대(×1.13)로 존재감 UP · 판정 상자(HIT_W/HIT_H)는 그대로
  const HIT_W = 62;
  const HIT_H = 113;              // 위 장애물 판정 높이 — TOP_GAP보다 반드시 커야 "서서는 못 지나간다"
  const SLIDE_HIT_H = 55;
  const TOP_GAP = 102;            // 위 장애물의 아래 끝 = 지면선 - 102 (슬라이드 높이 55 → 눈으로 봐도 여유)
  const GRAVITY = 3300;
  const JUMP_V = 1120;            // 최고 높이 ≈ 190 단위
  const DJUMP_V = 980;
  const SLIDE_TIME = 0.58;        // 한 번 탭했을 때 숙이고 있는 시간 — 짧고 경쾌하게
  const SLIDE_HOLD_MAX = 1.40;    // 꾹 누르고 있어도 이 이상은 못 버틴다
  const SLIDE_MIN = 0.33;         // 손을 일찍 떼도 최소 이만큼은 숙인 자세 유지
  const FAST_DROP_V = 1900;       // 공중에서 슬라이드 → 바닥으로 빠르게 내려온다
  const JUMP_BUFFER = 0.14;       // 점프 예약 — 착지 직전에 눌러도 착지 즉시 점프
  const FEVER_TIME = 7.2;
  const FEVER_MAX = 100;
  const FEVER_SPD = 1.15;         // 피버 중 속도만 명확하게 UP
  const COMBO_KEEP = 2.6;
  const COMBO_STEP = 10;          // 콤보 10마다 보너스
  const SAVE_KEY = 'momoRun.v1';
  const BG_PARALLAX = 0.55;       // 배경 수평 스크롤 = worldX × 0.55
  const CELEBRATE_SRC = 'assets/celebration/record.webp?v=2';

  /* ── 파워업 아이템 3종 ─────────────────────────────── */
  /*   shoe   : 4.0초 속도 1.12배(기분 좋게 12%만 경쾌하게) + 발밑 황금/민트 파문 링 + 무적 장애물 격파
     magnet : 8.5초 주변 간식·코인 흡수
     shield : 1회 충돌 방어 (파란 보호막 버블 1종만!) */
  const POWER = {
    shoe: { id: 'shoe', dur: 4.0, color: '#ffc531', soft: 'rgba(255,197,49,.38)', spd: 1.12 },
    magnet: { id: 'magnet', dur: 8.5, color: '#ff6fae', soft: 'rgba(255,111,174,.34)' },
    shield: { id: 'shield', dur: 0, color: '#5fc8ff', soft: 'rgba(95,200,255,.34)' }   /* 1회 방어 */
  };
  const POWER_KEYS = ['shoe', 'magnet', 'shield'];
  const POWER_WAIT_MIN = 7.0;      // 다음 아이템이 나오기까지(초)
  const POWER_WAIT_MAX = 12.0;
  const MAGNET_R = 470;            // 자석 흡수 반경(단위)

  /* ── 코스튬(모모 꾸미기) ───────────────────────────────
     누적 간식 / 최고 점수 / 전 지역 클리어로 하나씩 열린다. */
  const SKINS = [
    { id: 'momo', name: 'skinMomo', need: null, grade: null },
    { id: 'ribbon', name: 'skinRibbon', need: { foods: 120 }, grade: 'saturate(1.06)' },
    { id: 'hero', name: 'skinHero', need: { score: 6000 }, grade: 'saturate(1.14) contrast(1.04)' },
    { id: 'shades', name: 'skinShades', need: { score: 15000 }, grade: 'sepia(.22) saturate(1.18) brightness(1.05) hue-rotate(-6deg)' },
    { id: 'crown', name: 'skinCrown', need: { allClear: true }, grade: 'saturate(1.1) brightness(1.03)' }
  ];

  /* ── 코스튬 액세서리 자세별 기준 ─────────────────────────
     새 3D 모모는 오른쪽을 향한 3/4~측면 얼굴이라, 눈 중앙(eyes)만으로는 왕관·리본·망토·별이
     제자리에 안 붙는다. 자세마다 실제 픽셀 위치를 u(가로 0~1)·v(세로 0~1)로 박아 둔다:
       eyes   = 두 눈의 가운데 (선글라스 기준)   span = 눈 간격(h 대비)
       crown  = 머리 위 왕관 밑면 중심          ribbon = 리본 매듭 위치
       star   = 후디 가슴의 황금 별               cape   = 등 위 망토 걸이(위쪽 중심)
     좌표는 각 프레임(457×480 등)에서 눈 하이라이트·머리 정수리를 실측해 맞췄다. */
  const POSE_FIT = {
    run0:    { eyes: [0.725, 0.412], tilt: -0.050, span: 0.191, crown: [0.670, 0.235], ribbon: [0.585, 0.245], star: [0.700, 0.720], cape: [0.470, 0.500] },
    run1:    { eyes: [0.720, 0.393], tilt: -0.090, span: 0.190, crown: [0.670, 0.215], ribbon: [0.585, 0.228], star: [0.700, 0.700], cape: [0.465, 0.490] },
    run2:    { eyes: [0.764, 0.411], tilt: -0.139, span: 0.198, crown: [0.720, 0.255], ribbon: [0.605, 0.268], star: [0.755, 0.775], cape: [0.500, 0.520] },
    /* run-alt: 머리·얼굴이 run-0과 같은 위치·같은 크기(얼굴 템플릿 일치 0.999)라 앵커도 run-0과 동일 */
    runAlt:  { eyes: [0.725, 0.412], tilt: -0.050, span: 0.191, crown: [0.670, 0.235], ribbon: [0.585, 0.245], star: [0.700, 0.720], cape: [0.470, 0.500] },
    /* v50 큰 보폭 3프레임(640×480 공통 캔버스) — 머리·얼굴이 run-0과 같은 픽셀 위치(가운데 여백 +91.5px)라
       u만 (u*457+91.5)/640 로 환산 — v·span·tilt 는 그대로 (span 은 h 기준) */
    strideA: { eyes: [0.661, 0.412], tilt: -0.050, span: 0.191, crown: [0.621, 0.235], ribbon: [0.561, 0.245], star: [0.643, 0.720], cape: [0.479, 0.500] },
    tuck:    { eyes: [0.661, 0.412], tilt: -0.050, span: 0.191, crown: [0.621, 0.235], ribbon: [0.561, 0.245], star: [0.643, 0.720], cape: [0.479, 0.500] },
    strideB: { eyes: [0.661, 0.412], tilt: -0.050, span: 0.191, crown: [0.621, 0.235], ribbon: [0.561, 0.245], star: [0.643, 0.720], cape: [0.479, 0.500] },
    run:     { eyes: [0.725, 0.412], tilt: -0.050, span: 0.191, crown: [0.670, 0.235], ribbon: [0.585, 0.245], star: [0.700, 0.720], cape: [0.470, 0.500] },
    idle:    { eyes: [0.730, 0.383], tilt:  0.065, span: 0.200, crown: [0.680, 0.210], ribbon: [0.560, 0.225], star: [0.700, 0.740], cape: [0.495, 0.520] },
    jump:    { eyes: [0.705, 0.425], tilt: -0.048, span: 0.206, crown: [0.610, 0.280], ribbon: [0.520, 0.280], star: [0.720, 0.715], cape: [0.450, 0.560] },
    djump:   { eyes: [0.700, 0.362], tilt: -0.020, span: 0.193, crown: [0.610, 0.205], ribbon: [0.520, 0.215], star: [0.720, 0.695], cape: [0.460, 0.520] },
    slide:   { eyes: [0.825, 0.510], tilt:  0.000, span: 0.140, crown: [0.615, 0.285], ribbon: [0.545, 0.330], star: [0.800, 0.760], cape: [0.480, 0.500] },
    victory: { eyes: [0.730, 0.383], tilt:  0.065, span: 0.200, crown: [0.680, 0.210], ribbon: [0.560, 0.225], star: [0.700, 0.740], cape: [0.495, 0.520] },
    wave:    { eyes: [0.540, 0.380], tilt: -0.008, span: 0.226, crown: [0.540, 0.190], ribbon: [0.360, 0.235], star: [0.540, 0.730], cape: [0.400, 0.470] }
  };

  const DEFAULT_SAVE = {
    unlocked: 1, stars: {}, best: {}, coins: 0, muted: false, endlessBest: 0,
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
    multBadge: $('multBadge'),
    stageChip: $('stageChip'), goalDist: $('goalDist'),
    missionRow: $('missionRow'),
    progFill: $('progFill'), progPup: $('progPup'),
    comboTag: $('comboTag'), feverWrap: $('feverWrap'), feverFill: $('feverFill'),
    powerRow: $('powerRow'),
    pwr: { shoe: $('pwrShoe'), magnet: $('pwrMagnet'), shield: $('pwrShield') },
    pwrFill: { shoe: $('pwrShoeFill'), magnet: $('pwrMagnetFill'), shield: $('pwrShieldFill') },
    screenShop: $('screenShop'), skinGrid: $('skinGrid'), trophyGrid: $('trophyGrid'),
    shopFoods: $('shopFoods'), trophyCount: $('trophyCount'), clearBonus: $('clearBonus'),
    clearFresh: $('clearFresh'), overFresh: $('overFresh'),
    clearMissions: $('clearMissions'), overMissions: $('overMissions'),
    clearMissionBonus: $('clearMissionBonus'), overMissionBonus: $('overMissionBonus'),
    nextSkin: $('nextSkin'), nextSkinPrev: $('nextSkinPrev'), nextSkinName: $('nextSkinName'),
    nextSkinFill: $('nextSkinFill'), nextSkinNeed: $('nextSkinNeed'),
    btnSound: $('btnSound'), btnLang: $('btnLang'), btnPause: $('btnPause'), btnFull: $('btnFull'),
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
    loadingVeil: $('loadingVeil'), toast: $('toast'),
    rotateVeil: $('rotateVeil'), btnRotateDismiss: $('btnRotateDismiss'), portraitBanner: $('portraitBanner')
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
  function skinProgressText(sk) {
    if (!sk.need) return '';
    if (sk.need.foods) return (save.foods || 0) + ' / ' + sk.need.foods;
    if (sk.need.score) return bestOverall() + ' / ' + sk.need.score;
    if (sk.need.allClear) return clearedStages() + ' / ' + STAGES.length;
    return '';
  }
  function refreshNextSkin() {
    const box = els.nextSkin;
    if (!box) return;
    let next = null;
    for (let i = 0; i < SKINS.length; i++) {
      if (!skinOwned(SKINS[i])) { next = SKINS[i]; break; }
    }
    if (!next) { box.hidden = true; return; }
    box.hidden = false;
    if (els.nextSkinName) els.nextSkinName.textContent = T(next.name);
    if (els.nextSkinFill) els.nextSkinFill.style.width = Math.round(skinProgress(next) * 100) + '%';
    if (els.nextSkinNeed) els.nextSkinNeed.textContent = skinNeedText(next) + ' · ' + skinProgressText(next);
    drawSkinPreview(els.nextSkinPrev, next);
    if (!IMG[SPRITE_SRC.run]) {
      loadImg(SPRITE_SRC.run).then((im) => { if (im && S.scene === 'title') drawSkinPreview(els.nextSkinPrev, next); });
    }
  }
  function currentSkin() {
    for (let i = 0; i < SKINS.length; i++) {
      if (SKINS[i].id === save.skin) return skinOwned(SKINS[i]) ? SKINS[i] : SKINS[0];
    }
    return SKINS[0];
  }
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
  function bgSrc(st) { return 'assets/bg3/' + st.bg + '.webp?v=' + ASSET_V; }
  function thumbSrc(st) { return 'assets/bg2/thumb-' + st.n + '.webp?v=' + ASSET_V; }
  function itemSrc(id) { return 'assets/items/' + id + '.webp?v=' + ASSET_V; }
  function stageAssets(st) {
    const list = [bgSrc(st), itemSrc(st.top)].concat(SPRITE_SRC.runFrames, [
      SPRITE_SRC.idle, SPRITE_SRC.jump, SPRITE_SRC.djump, SPRITE_SRC.slide,
      SPRITE_SRC.victory, SPRITE_SRC.wave]);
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
    function whoosh(dur, gain, f0, f1, q) {
      if (save.muted) return;
      const a = ensure(); if (!a) return;
      const t0 = a.currentTime;
      const len = Math.max(1, Math.floor(a.sampleRate * dur));
      const buf = a.createBuffer(1, len, a.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        const t = i / len;
        const env = Math.sin(Math.PI * Math.pow(t, 0.75));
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
      slide() {
        whoosh(0.34, 0.24, 700, 3800, 1.3);
        tone(1450, 0.2, 'sine', 0.055, 2600);
        tone(2300, 0.1, 'sine', 0.03, 3400, 0.09);
      },
      coin(i) {
        const base = 880 * Math.pow(1.0595, Math.min(12, i || 0));
        tone(base, 0.09, 'sine', 0.14); tone(base * 1.5, 0.11, 'sine', 0.1, null, 0.05);
      },
      hit() { tone(220, 0.3, 'sawtooth', 0.2, 90); noise(0.22, 0.16, 300); },
      fever() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.2, 'triangle', 0.14, null, i * 0.07)); },
      clear() { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.32, 'triangle', 0.13, null, i * 0.1)); },
      fanfare() {
        [523, 659, 784, 1046, 1318, 1568, 2093].forEach((f, i) => tone(f, 0.3, 'square', 0.1, null, i * 0.075));
        [523, 659, 784, 1046].forEach((f) => tone(f, 1.5, 'triangle', 0.075, null, 0.52));
        [1046, 1318, 1568].forEach((f, i) => tone(f, 0.6, 'sine', 0.05, null, 0.8 + i * 0.06));
        noise(0.45, 0.1, 2600);
      },
      firework() { tone(1200 + Math.random() * 700, 0.12, 'sine', 0.05, 240); noise(0.16, 0.045, 2200); },
      /* 파워업 획득음 — 종류마다 다른 결 */
      power(kind) {
        if (kind === 'shoe') { [660, 880, 1174, 1568, 2093].forEach((f, i) => tone(f, 0.14, 'square', 0.09, null, i * 0.045)); whoosh(0.3, 0.12, 500, 3200, 1.4); }
        else if (kind === 'magnet') { [740, 990, 1240].forEach((f, i) => tone(f, 0.16, 'triangle', 0.12, null, i * 0.06)); }
        else { tone(420, 0.3, 'sine', 0.14, 980); noise(0.2, 0.06, 1500); }
      },
      smash() { tone(190, 0.16, 'square', 0.16, 80); noise(0.2, 0.14, 900); tone(1320, 0.1, 'sine', 0.08, 2000, 0.02); },
      section() { [659, 880, 1318].forEach((f, i) => tone(f, 0.22, 'triangle', 0.1, null, i * 0.08)); noise(0.24, 0.05, 2400); },
      comboMilestone(n) {
        const b = 620 * Math.pow(1.06, Math.min(14, n || 1));
        tone(b, 0.12, 'square', 0.1, b * 1.5);
        tone(b * 2, 0.1, 'sine', 0.06, null, 0.05);
      },
      shieldBlock() { tone(880, 0.2, 'sine', 0.14, 1500); noise(0.14, 0.08, 1200); },
      mission() { [784, 988, 1318].forEach((f, i) => tone(f, 0.18, 'triangle', 0.12, null, i * 0.07)); noise(0.12, 0.04, 2600); },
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
    speed: 540,
    score: 0, coins: 0, runCoins: 0,
    hearts: 3,
    combo: 0, comboTimer: 0, bestCombo: 0,
    fever: 0, feverTimer: 0, feverCount: 0,
    foodGot: 0, distGoal: 0, foodGoal: 0,
    missions: [], missionBonus: 0, openStep: 0,
    pawCount: 0, pawStep: 0, nextPaw: 0,
    nextSpawn: 780,
    section: 0, sectionFlash: 0, sectionPop: '',
    power: { shoe: 0, magnet: 0, shield: 0 },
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
    squash: 1, runPhase: 0, runAnim: 0, runFrame: 0, dustT: 0
  };

  let objects = [];
  let foods = [];
  let paws = [];
  let gems = [];
  let parts = [];
  let pops = [];
  let confetti = [];
  let jumpBuffer = 0;

  /* ── 크기/배율 ──────────────────────────────────────── */
  let dpr = 1;
  function bgGeom(st) {
    const img = IMG[bgSrc(st)];
    const iw = img ? img.width : 1344;
    const ih = img ? img.height : 756;
    const sc = Math.max(VW / iw, VH / ih);
    const bw = iw * sc, bh = ih * sc;
    return { img: img, bw: bw, bh: bh, top: VH - bh };
  }
  function computeGround() {
    const g = bgGeom(S.stage);
    GROUND_Y = VH - g.bh * (1 - (S.stage.gf || 0.82));
  }
  /* v50 화면 모드 — 폰 세로(h > w)일 때는 논리 가로 폭을 660으로 좁혀
     모모(화면 폭의 ≈25%)·간식·코인이 큼직하고 귀엽게 보이게 한다. 가로는 기존 1280 그대로. */
  const PORTRAIT_VW = 660;
  function resize() {
    const rect = els.wrap.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    const cw = Math.max(320, Math.round(rect.width * dpr));
    const ch = Math.max(200, Math.round(rect.height * dpr));
    if (canvas.width !== cw || canvas.height !== ch) {
      canvas.width = cw; canvas.height = ch;
    }
    const portrait = rect.height > rect.width * 1.02;
    const prevGround = GROUND_Y;
    VW = portrait ? PORTRAIT_VW : 1280;
    PLAYER_X = portrait ? Math.round(VW * 0.22) : 300;
    VH = VW * (rect.height / Math.max(1, rect.width));
    computeGround();
    const dy = GROUND_Y - prevGround;
    if (Math.abs(dy) > 0.5 && (S.scene === 'playing' || S.scene === 'paused')) shiftWorldY(dy);
    // HUD/CSS 배율 — 가로: v49 전체 시인성 확대(844×390 ≈ 1.055 · 1280×720 = 1.3)
    //                    세로: 폰 폭(390) 기준으로 키워 미션칩·버튼·패드가 읽기 좋게 (≈ 0.93 · --hu ≈ 1.08)
    const s = portrait
      ? Math.max(0.62, Math.min(1.2, Math.min(rect.width / 420, rect.height / 760)))
      : Math.max(0.6, Math.min(1.3, Math.min(rect.width / 800, rect.height / 368)));
    document.documentElement.style.setProperty('--s', s.toFixed(4));
    syncFsButton();
    updateRotateVeil();
  }
  function shiftWorldY(dy) {
    objects.forEach((o) => { o.y += dy; });
    foods.forEach((f) => { f.y += dy; });
    paws.forEach((p) => { p.y += dy; });
    gems.forEach((g) => { g.y += dy; });
  }

  /* ── 세로 모드 안내 오버레이 ─────────────────────────── */
  let rotateDismissed = false;
  function isPortrait() {
    return els.wrap.clientHeight > els.wrap.clientWidth * 1.02;
  }
  function updateRotateVeil() {
    if (!els.rotateVeil) return;
    /* 타이틀 첫 화면(세로)에는 카드를 가리지 않고 상단 슬림 배너로만 안내한다 */
    const show = isPortrait() && !rotateDismissed && S.scene !== 'title';
    els.rotateVeil.hidden = !show;
  }
  function dismissRotate() {
    if (rotateDismissed) return;
    rotateDismissed = true;
    updateRotateVeil();
    Sfx.ui();
  }
  if (els.rotateVeil) {
    els.rotateVeil.addEventListener('click', dismissRotate);
  }
  if (els.portraitBanner) {
    els.portraitBanner.addEventListener('click', () => { tryLandscapeLock(); dismissRotate(); });
    els.portraitBanner.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tryLandscapeLock(); dismissRotate(); }
    });
  }
  /* 가로 잠금은 '지원 기기에서만' 조용히 시도 — 실패해도 강제하지 않는다 */
  function tryLandscapeLock() {
    try {
      if (screen.orientation && typeof screen.orientation.lock === 'function') {
        const p = screen.orientation.lock('landscape');
        if (p && typeof p.catch === 'function') p.catch(() => {});
      }
    } catch (e) {}
  }

  /* ── 전체화면 (Fullscreen API) ──────────────────────────
     안드로이드 인앱 브라우저의 주소창·바를 넘어 진짜 게임처럼 꽉 채운다.
     · 우상단 [⛶] 버튼으로 토글   · '달리기 시작'(사용자 제스처) 때도 조용히 요청
     · 지원하지 않는 기기/브라우저에서는 조용히 무시한다 */
  function fsElement() {
    return document.fullscreenElement || document.webkitFullscreenElement || null;
  }
  function requestFs() {
    try {
      if (fsElement()) return;
      const el = document.documentElement;
      const fn = el.requestFullscreen || el.webkitRequestFullscreen;
      if (!fn) return;
      const p = fn.call(el, { navigationUI: 'hide' });
      if (p && typeof p.catch === 'function') p.catch(() => {});
    } catch (e) {}
  }
  function exitFs() {
    try {
      if (!fsElement()) return;
      const fn = document.exitFullscreen || document.webkitExitFullscreen;
      if (!fn) return;
      const p = fn.call(document);
      if (p && typeof p.catch === 'function') p.catch(() => {});
    } catch (e) {}
  }
  function toggleFullscreen() {
    if (fsElement()) exitFs();
    else { requestFs(); tryLandscapeLock(); }
  }
  function syncFsButton() {
    if (!els.btnFull) return;
    const on = !!fsElement();
    els.btnFull.classList.toggle('fs-on', on);
    els.btnFull.setAttribute('aria-pressed', on ? 'true' : 'false');
    els.btnFull.setAttribute('aria-label', T(on ? 'fullscreenExit' : 'fullscreen'));
  }
  if (els.btnFull) els.btnFull.addEventListener('click', () => { toggleFullscreen(); Sfx.ui(); });
  document.addEventListener('fullscreenchange', syncFsButton);
  document.addEventListener('webkitfullscreenchange', syncFsButton);

  /* ── 화면 전환 ──────────────────────────────────────── */
  function showScreen(name) {
    [['title', els.screenTitle], ['stages', els.screenStages], ['clear', els.screenClear],
     ['over', els.screenOver], ['pause', els.screenPause], ['shop', els.screenShop]].forEach(([k, el]) => {
      el.hidden = (k !== name);
    });
    updateRotateVeil();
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
    computeGround();
    hideToast();
    els.loadingVeil.hidden = false;
    Sfx.unlock();
    tryLandscapeLock();

    await preload(stageAssets(S.stage));
    els.loadingVeil.hidden = true;

    S.worldX = 0; S.speed = S.stage.spd || 540; S.score = 0; S.coins = 0; S.runCoins = 0;
    S.hearts = 3; S.combo = 0; S.comboTimer = 0; S.bestCombo = 0;
    S.fever = 0; S.feverTimer = 0; S.feverCount = 0; S.foodGot = 0;
    S.nextSpawn = 780; S.openStep = 0;
    S.missionBonus = 0; S.pawCount = 0; S.pawStep = 0; S.nextPaw = 0;
    const mdefs = S.endless ? ENDLESS_MISSIONS : (S.stage.missions || []);
    S.missions = mdefs.map((m) => ({ type: m.type, goal: m.goal, done: false }));
    S.section = 0; S.sectionFlash = 0; S.sectionPop = '';
    S.power.shoe = 0; S.power.magnet = 0; S.power.shield = 0;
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
    jumpBuffer = 0;

    objects = []; foods = []; paws = []; gems = []; parts = []; pops = []; confetti = [];

    S.scene = 'playing';
    showScreen(null);
    hudOn(true);
    syncHud(true);
    updateStageChip();
  }

  function updateStageChip() {
    els.stageChip.textContent = S.endless ? T('endless') : T('stage' + S.stage.n);
    hudCache.goal = null;
    hudCache.misKey = null;
    syncGoal();
    syncMissions();
  }

  /* ── HUD ────────────────────────────────────────────── */
  let hudCache = {};

  function missionValue(m) {
    if (m.type === 'food') return S.foodGot;
    if (m.type === 'fever') return S.feverCount;
    if (m.type === 'combo') return S.bestCombo;
    if (m.type === 'coins') return S.runCoins;
    return 0;
  }
  function missionShort(m) { return T('mis_' + m.type); }
  function missionFull(m) {
    const key = m.type.charAt(0).toUpperCase() + m.type.slice(1);
    return T('mis' + key).replace('{n}', String(m.goal));
  }

  function syncGoal() {
    const meters = S.worldX * M_PER_UNIT;
    const goal = S.distGoal || 1;
    const p = S.endless ? 0 : Math.min(1, meters / goal);
    const pct = (p * 100).toFixed(1) + '%';
    if (hudCache.pct !== pct) {
      els.progFill.style.width = pct;
      els.progPup.style.left = pct;
      hudCache.pct = pct;
    }
    const cur = Math.floor(S.endless ? meters : Math.min(meters, goal));
    const txt = S.endless ? (cur + 'm') : (cur + ' / ' + Math.round(goal) + 'm');
    if (hudCache.goal !== txt) {
      els.goalDist.textContent = txt;
      hudCache.goal = txt;
    }
  }

  function syncMissions() {
    const box = els.missionRow;
    if (!box) return;
    const chips = box.children;
    for (let i = 0; i < chips.length; i++) {
      const m = S.missions[i];
      const chip = chips[i];
      if (!m) { chip.hidden = true; continue; }
      chip.hidden = false;
      const v = Math.min(m.goal, missionValue(m));
      const key = (m.done ? '1' : '0') + '|' + missionShort(m) + '|' + v + '/' + m.goal;
      if (chip.dataset.k === key) continue;
      chip.dataset.k = key;
      chip.classList.toggle('done', m.done);
      chip.innerHTML = '<i>' + (m.done ? '✓' : '') + '</i><span>' + missionShort(m) + ' ' + v + '/' + m.goal + '</span>';
    }
  }

  function checkMissions() {
    if (!S.missions.length) return;
    let changed = false;
    for (let i = 0; i < S.missions.length; i++) {
      const m = S.missions[i];
      if (m.done || missionValue(m) < m.goal) continue;
      m.done = true; changed = true;
      S.missionBonus += MISSION_COIN;
      const all = S.missions.every((x) => x.done);
      if (all) S.missionBonus += MISSION_ALL_COIN;
      const msg = all
        ? T('misAllToast').replace('{c}', String(MISSION_COIN + MISSION_ALL_COIN))
        : T('misToast').replace('{n}', missionFull(m)).replace('{c}', String(MISSION_COIN));
      showToast('✓ ' + msg);
      addPop(PLAYER_X + 70, GROUND_Y - (all ? 225 : 205), '✓ ' + missionShort(m), '#b9f7c9', true);
      Sfx.mission();
      buzz([12, 30, 12]);
    }
    if (changed) hudCache.misKey = null;
  }

  let toastTimer = 0;
  function showToast(text) {
    if (!els.toast) return;
    els.toast.textContent = text;
    els.toast.hidden = false;
    requestAnimationFrame(() => els.toast.classList.add('on'));
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      els.toast.classList.remove('on');
      setTimeout(() => { els.toast.hidden = true; }, 240);
    }, 2000);
  }
  function hideToast() {
    if (!els.toast) return;
    clearTimeout(toastTimer);
    els.toast.classList.remove('on');
    els.toast.hidden = true;
  }

  function renderMissions(which) {
    const list = which === 'over' ? els.overMissions : els.clearMissions;
    const bonusEl = which === 'over' ? els.overMissionBonus : els.clearMissionBonus;
    if (!list) return;
    list.innerHTML = '';
    S.missions.forEach((m) => {
      const li = document.createElement('li');
      li.className = m.done ? 'on' : '';
      li.innerHTML = '<i>' + (m.done ? '✓' : '') + '</i>' +
        '<span>' + missionFull(m) + '</span>' +
        '<b>' + (m.done ? '+' + MISSION_COIN : '') + '</b>';
      list.appendChild(li);
    });
    if (bonusEl) {
      const total = S.missionBonus;
      bonusEl.hidden = total <= 0;
      bonusEl.textContent = T('missionBonus') + ' +' + total + ' ' + T('coins');
    }
    if (bonusEl) bonusEl.classList.toggle('on', S.missionBonus > 0);
  }

  function syncHud(force) {
    if (force) hudCache = {};
    if (hudCache.score !== S.score) {
      els.scoreVal.textContent = String(Math.round(S.score));
      hudCache.score = S.score;
    }
    const shownCoins = save.coins + S.runCoins + S.missionBonus;
    if (hudCache.coins !== shownCoins) {
      els.coinVal.textContent = String(shownCoins);
      hudCache.coins = shownCoins;
    }
    if (hudCache.hearts !== S.hearts) {
      const hs = els.hearts.children;
      for (let i = 0; i < hs.length; i++) hs[i].classList.toggle('lost', i >= Math.min(3, S.hearts));
      hudCache.hearts = S.hearts;
    }
    syncGoal();
    if (hudCache.combo !== S.combo) {
      els.comboTag.textContent = (S.combo > 1 ? S.combo + ' ' + T('combo') : '');
      els.comboTag.classList.toggle('on', S.combo > 1);
      hudCache.combo = S.combo;
    }
    const feverOn = S.feverTimer > 0;
    const fp = Math.round(feverOn ? 100 : Math.min(100, S.fever));
    if (hudCache.fever !== fp || hudCache.feverOn !== feverOn) {
      els.feverFill.style.width = (feverOn ? 100 : fp) + '%';
      els.feverWrap.classList.toggle('full', feverOn);
      if (els.multBadge) els.multBadge.hidden = !feverOn;
      if (els.wrap) els.wrap.classList.toggle('fever', feverOn);
      hudCache.fever = fp;
      hudCache.feverOn = feverOn;
    }
    syncMissions();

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
    if (player.jumps >= 2) {
      /* 점프 예약 — 착지 직전에 눌러도 0.14초 안이면 착지 즉시 점프 */
      jumpBuffer = JUMP_BUFFER;
      return;
    }
    jumpBuffer = 0;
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
    player.slideHold = true;
    if (player.sliding > 0) return;
    player.sliding = SLIDE_TIME;
    player.slideElapsed = 0;
    player.squash = 0.9;
    if (player.jumps > 0 || player.y < 0) {
      player.vy = Math.max(player.vy, FAST_DROP_V);
      puff(PLAYER_X, GROUND_Y + player.y, 4, '#fff');
    } else {
      puff(PLAYER_X - 34, GROUND_Y, 8, '#ffffff');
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
    if (on) player.slideHold = false;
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
    S.worldX = 0;
    S.section = 0;
    hudOn(false);
    showScreen('title');
    els.titleBest.textContent = String(bestOverall());
    els.titleCoins.textContent = String(save.coins);
    S.stage = STAGES[0];
    computeGround();
    preload(SPRITE_SRC.runFrames.concat([SPRITE_SRC.idle, bgSrc(STAGES[0]), itemSrc(STAGES[0].food[0])]));
    refreshNextSkin();
  }

  function buildStageGrid() {
    els.stageGrid.innerHTML = '';
    STAGES.forEach((st) => {
      const locked = st.n > save.unlocked;
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'stage-card' + (locked ? ' locked' : '');
      card.style.backgroundImage = 'url("' + thumbSrc(st) + '")';
      const stars = save.stars[st.n] || 0;
      const starHtml = [1, 2, 3].map((i) => '<i class="' + (i <= stars ? 'on' : '') + '">★</i>').join('');
      card.innerHTML =
        '<span class="sc-body">' +
          '<span class="sc-no">STAGE ' + st.n + '</span>' +
          '<span class="sc-name">' + T('stage' + st.n) + '</span>' +
          '<span class="sc-stars">' + starHtml + '</span>' +
        '</span>';
      if (!locked) card.addEventListener('click', () => { Sfx.ui(); requestFs(); startStage(st.n, false); });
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
    if (!endlessLocked) e.addEventListener('click', () => { Sfx.ui(); requestFs(); startStage(STAGES.length, true); });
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
        : '<span class="sk-state">' + T('skinLocked') + ' · ' + Math.round(skinProgress(sk) * 100) + '%</span>' +
          '<span class="sk-need">' + skinNeedText(sk) + '</span>' +
          '<i class="sk-bar"><b style="width:' + Math.round(skinProgress(sk) * 100) + '%"></b></i>' +
          '<em class="sk-num">' + skinProgressText(sk) + '</em>';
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

  function drawSkinPreview(cv, sk) {
    if (!cv) return;
    const c = cv.getContext('2d');
    c.clearRect(0, 0, cv.width, cv.height);
    const img = IMG[SPRITE_SRC.run];
    if (!img) return;
    const h = cv.height * 0.84;
    const w = h * img.width / img.height;
    const cx = cv.width / 2;
    const bottom = cv.height * 0.98;
    c.save();
    c.filter = 'drop-shadow(0 6px 10px rgba(40,10,50,.35))';
    if (sk.id === 'hero') drawCape(c, img, cx, bottom, h, 'run', 0, 1, 1);
    c.restore();
    c.save();
    if (sk.grade) c.filter = sk.grade;
    c.drawImage(img, cx - w / 2, bottom - h, w, h);
    c.restore();
    drawAccessory(c, sk.id, img, cx, bottom, h, 'run', 0, 1, 1);
  }

  function showShop() {
    S.scene = 'shop';
    buildShop();
    showScreen('shop');
    hudOn(false);
    Sfx.ui();
  }

  $('btnPlay').addEventListener('click', () => { Sfx.unlock(); Sfx.ui(); requestFs(); startStage(save.unlocked, false); });
  $('btnStages').addEventListener('click', showStages);
  $('btnShop').addEventListener('click', showShop);
  $('btnShopBack').addEventListener('click', () => { Sfx.ui(); goTitle(); });
  $('btnStagesBack').addEventListener('click', () => { Sfx.ui(); goTitle(); });
  $('btnRetryClear').addEventListener('click', () => { Sfx.ui(); requestFs(); startStage(S.stage.n, S.endless); });
  $('btnNext').addEventListener('click', () => {
    Sfx.ui(); requestFs();
    if (S.endless) startStage(STAGES.length, true);
    else startStage(Math.min(STAGES.length, S.stage.n + 1), false);
  });
  $('btnToList').addEventListener('click', () => { Sfx.ui(); showStages(); });
  $('btnRetryOver').addEventListener('click', () => { Sfx.ui(); requestFs(); startStage(S.stage.n, S.endless); });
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
    if (S.scene === 'title') refreshNextSkin();
    if (S.bannerTimer > 0) S.bannerSub = T('stage' + S.stage.n);
    updateStageChip();
    refreshRecordText();
  };

  /* ── 스폰 ───────────────────────────────────────────── */
  /* 첫 10초 — 점프 호를 따라 촘촘하게 흐르는 간식 리듬 (쉬운 낮은 장애물만) */
  function spawnOpening() {
    let cursor = S.nextSpawn;
    const step = S.openStep++ % 4;
    if (step === 0) {
      cursor = spawnFoodArc(cursor, 5, 160);
      cursor += 470;
    } else if (step === 1) {
      const ob = makeGround(cursor);
      objects.push(ob);
      cursor = spawnFoodArc(cursor - 66, 4, 145);
      cursor = Math.max(cursor, ob.x + ob.w + 360);
    } else if (step === 2) {
      cursor = spawnFoodArc(cursor, 5, 82);
      cursor += 500;
    } else {
      const ob = makeGround(cursor);
      objects.push(ob);
      cursor = spawnFoodArc(cursor - 78, 5, 152);
      cursor = Math.max(cursor, ob.x + ob.w + 360);
    }
    S.nextSpawn = Math.max(cursor, S.nextSpawn + 300);
  }

  function spawnPattern() {
    if (!S.endless && S.worldX < OPEN_DIST) { spawnOpening(); return; }
    const st = S.stage;
    const diff = S.endless
      ? Math.min(1, S.runTime / 120)
      : Math.min(1, (S.worldX * M_PER_UNIT) / Math.max(1, S.distGoal));
    const gapMul = st.gapMul || 1;
    const baseGap = (795 - diff * 165) * gapMul;
    const pMix = Math.max(0, (st.mixRate || 0) * (0.55 + diff * 0.45));
    const pFood = Math.max(0.06, 0.21 - pMix * 0.42);
    const pTop = Math.max(0.2, (st.topRate || 0.36) - pMix * 0.1);
    const pick = Math.random();
    let cursor = S.nextSpawn;

    if (pick < pMix) {
      /* 위 + 아래 복합: 슬라이드로 위를 지나 곧바로 점프 */
      const top = makeTop(cursor);
      objects.push(top);
      cursor = top.x + top.w + Math.max(330, S.speed * 0.58);
      const g = makeGround(cursor);
      objects.push(g);
      cursor = g.x + g.w + 170;
      cursor = spawnFoodArc(cursor + 20, 3, 125);
      cursor += baseGap * (0.95 + Math.random() * 0.25);
    } else if (pick < pMix + pTop) {
      const top = makeTop(cursor);
      objects.push(top);
      cursor = top.x + top.w + 130;
      cursor = spawnFoodArc(cursor + 64, 4, 135);
      cursor += baseGap * (0.9 + Math.random() * 0.3);
    } else if (pick < pMix + pTop + pFood) {
      cursor = spawnFoodLine(cursor, 4 + Math.floor(Math.random() * 3));
      cursor += baseGap * (0.55 + Math.random() * 0.2);
    } else {
      const dbl = Math.min(0.62, 0.26 + diff * 0.18 + (1 - gapMul) * 0.5);
      const n = Math.random() < dbl ? 2 : 1;
      for (let i = 0; i < n; i++) {
        const g = makeGround(cursor);
        objects.push(g);
        cursor = g.x + g.w + 250 + Math.random() * 64;
      }
      cursor = spawnFoodArc(cursor + 20, 3 + Math.floor(Math.random() * 2), 108);
      cursor += baseGap * (0.85 + Math.random() * 0.3);
    }
    S.nextSpawn = Math.max(cursor, S.nextSpawn + 340);
  }

  function makeGround(x) {
    const id = S.stage.ground[Math.random() < 0.7 ? 0 : 1];
    const img = IMG[itemSrc(id)];
    const h = 58 + Math.random() * 22;
    const ww = img ? h * img.width / img.height : 60;
    return { kind: 'ground', x: x, y: GROUND_Y, w: ww, h: h, img: img };
  }
  function makeTop(x) {
    const img = IMG[itemSrc(S.stage.top)];
    const h = 88 + Math.random() * 18;
    const ww = img ? h * img.width / img.height : 56;
    return { kind: 'top', x: x, y: GROUND_Y - TOP_GAP, w: ww, h: h, img: img };
  }
  function spawnFoodArc(x, count, lift) {
    let cx = x;
    for (let i = 0; i < count; i++) {
      const t = count === 1 ? 0.5 : i / (count - 1);
      const y = GROUND_Y - 42 - Math.sin(t * Math.PI) * lift;
      foods.push(makeFood(cx, y, i));
      cx += 138;
    }
    return cx;
  }
  function spawnFoodLine(x, count) {
    let cx = x;
    const high = Math.random() < 0.3;
    for (let i = 0; i < count; i++) {
      const y = high ? GROUND_Y - 138 - Math.sin(i / count * Math.PI) * 25 : GROUND_Y - 40;
      foods.push(makeFood(cx, y, i));
      cx += 134;
    }
    return cx;
  }
  function makeFood(x, y, i) {
    const id = S.stage.food[(i + Math.floor(Math.random() * 3)) % S.stage.food.length];
    const img = IMG[itemSrc(id)];
    return { x: x, y: y + (Math.random() - 0.5) * 6, id: id, img: img, size: 52, spin: Math.random() * 6.28, done: false };   // v49: 간식 크기 42 → 52 (×1.24)
  }

  /* ── 구간 진행 (배경 빛은 그대로 · 구간 보너스만) ─────────── */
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
    addPop(PLAYER_X + 56, GROUND_Y - 182, '+' + bonus, '#ffe9a8', true);
    if (idx === 2) {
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
      if (o.x - o.w / 2 < cx + 320) cx = Math.max(cx, o.x + o.w / 2 + 380);
    }
    const y = GROUND_Y - 64 - Math.random() * 22;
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
    addPop(sx, g.y - 34, T('power' + g.kind.charAt(0).toUpperCase() + g.kind.slice(1)), def.color, true);
    addPop(sx, g.y - 4, '+100', '#fff6d2', false);
    sparkle(sx, g.y, def.color);
    if (g.kind === 'shoe') { addPop(sx + 20, g.y - 76, T('shoeStart'), '#6ff5d0', true); S.shake = Math.max(S.shake, 0.4); }
    Sfx.power(g.kind);
    buzz(g.kind === 'shield' ? [12, 28, 12] : [16]);
  }

  /* ── 피버 황금 발바닥 코인 러시 ──────────────────────── */
  function spawnPawGroup(startOffset) {
    const startX = S.worldX + (startOffset || (VW + 90));
    const mode = S.pawStep++ % 3;
    for (let i = 0; i < 5; i++) {
      let y;
      if (mode === 0) y = GROUND_Y - 44 - Math.sin((i / 4) * Math.PI) * 84;
      else if (mode === 1) y = GROUND_Y - 46;
      else y = GROUND_Y - 52 - i * 11;
      paws.push({ x: startX + i * 110, y: y, spin: Math.random() * 6.28, gone: false });
    }
  }
  function takePaw(pw, sx) {
    pw.gone = true;
    S.pawCount++;
    const mult = S.feverTimer > 0 ? 2 : 1;
    const gain = Math.round(40 * mult);
    S.score += gain;
    if (S.pawCount % 2 === 0) S.runCoins++;
    addPop(sx, pw.y - 16, '+' + gain, '#ffe27a', S.pawCount % 5 === 0);
    sparkle(sx, pw.y, '#ffd75e');
    Sfx.coin(Math.min(12, 4 + (S.pawCount % 6)));
    if (S.pawCount % 4 === 0) buzz(8);
  }

  /* ── 파티클 ─────────────────────────────────────────── */
  function puff(x, y, n, color) {
    for (let i = 0; i < n; i++) {
      parts.push({
        x: x + (Math.random() - 0.5) * 26, y: y - Math.random() * 12,
        vx: -70 - Math.random() * 140, vy: -Math.random() * 90,
        life: 0.5 + Math.random() * 0.4, t: 0, r: 4 + Math.random() * 8,
        color: color || '#fff', kind: 'puff'
      });
    }
  }
  function ring(x, y) {
    parts.push({ x: x, y: y, vx: 0, vy: 0, life: 0.5, t: 0, r: 10, color: '#ffe9a8', kind: 'ring' });
  }
  function sparkle(x, y, color) {
    for (let i = 0; i < 8; i++) {
      const a = Math.random() * 6.28;
      const sp = 70 + Math.random() * 170;
      parts.push({
        x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40,
        life: 0.45 + Math.random() * 0.3, t: 0, r: 2.5 + Math.random() * 4,
        color: color || '#ffd75e', kind: 'spark'
      });
    }
  }
  function addPop(x, y, text, color, big) {
    if (pops.length > 4) pops.shift();
    const step = pops.filter((p) => p.t < 0.3).length;
    pops.push({
      x: x + 24 + (Math.random() - 0.5) * 14,
      y: y - 20 - Math.min(3, step) * 22,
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
      if (isRecord) showCelebrationArt();
      else els.celebrateArt.hidden = true;
    }
    if (which === 'clear') buildConfettiLayer(isRecord);
    return isRecord;
  }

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
      s.style.setProperty('--w', (4 + Math.random() * 6).toFixed(1) + 'px');
      s.style.setProperty('--h', (3 + Math.random() * 5).toFixed(1) + 'px');
      layer.appendChild(s);
    }
  }

  function refreshRecordText() {
    if (S.recordPrev === null) return;
    if (S.scene === 'clear') renderRecordBanner('clear', S.recordPrev, S.recordNow);
    else if (S.scene === 'over') renderRecordBanner('over', S.recordPrev, S.recordNow);
  }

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
    goldWave(110);
    S.celebrate = 3.0;
    S.celebrateNext = 0;
    Sfx.fanfare();
    buzz([18, 50, 18, 50, 120]);
  }

  function goldWave(n) {
    for (let i = 0; i < n; i++) {
      const gold = i % 5 !== 0;
      confetti.push({
        x: Math.random() * VW, y: -40 - Math.random() * 260,
        vx: (Math.random() - 0.5) * 180, vy: 90 + Math.random() * 190,
        rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 12,
        t: 0, gold: gold,
        color: gold
          ? ['#ffd75e', '#ffb02e', '#fff3b0', '#ffe08a'][Math.floor(Math.random() * 4)]
          : ['#ff5d9b', '#6fd3ff', '#3ecf8e', '#ff8a5b', '#b98bff'][Math.floor(Math.random() * 5)],
        w: 5 + Math.random() * 8, h: 3 + Math.random() * 6
      });
    }
  }

  function recordWave() {
    goldWave(60);
    S.celebrate = Math.max(S.celebrate, 2.0);
  }

  function fireworkBurst(x, y) {
    const gold = Math.random() < 0.72;
    const n = 18 + Math.floor(Math.random() * 10);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.28 + Math.random() * 0.24;
      const sp = 140 + Math.random() * 230;
      parts.push({
        x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
        life: 0.75 + Math.random() * 0.7, t: 0, r: 2 + Math.random() * 3,
        color: gold
          ? ['#ffe7a0', '#ffd75e', '#ffb02e', '#fffbe0'][Math.floor(Math.random() * 4)]
          : 'hsl(' + Math.floor(Math.random() * 360) + ',95%,72%)',
        kind: 'firework'
      });
    }
    parts.push({ x: x, y: y, vx: 0, vy: 0, life: 0.42, t: 0, r: 16, color: '#fff4c2', kind: 'ring' });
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

    /* 기본 속도는 스테이지 내내 일정 — 날개 신발(1.12배) 아니면 피버(1.15배) 때만 빨라진다 */
    let target = S.stage.spd || 540;
    if (S.power.shoe > 0) target *= POWER.shoe.spd;
    else if (S.feverTimer > 0) target *= FEVER_SPD;
    S.speed += (target - S.speed) * Math.min(1, dt * 9);

    S.worldX += S.speed * dt;

    if (S.bannerTimer > 0) S.bannerTimer -= dt;
    if (S.hitFlash > 0) S.hitFlash -= dt * 2.4;
    if (S.feverFlash > 0) S.feverFlash -= dt * 2;
    if (S.shake > 0) S.shake = Math.max(0, S.shake - dt * 3.2);
    if (S.pwrFlash > 0) S.pwrFlash = Math.max(0, S.pwrFlash - dt * 1.5);
    if (S.sectionFlash > 0) S.sectionFlash = Math.max(0, S.sectionFlash - dt * 1.5);

    /* 아이템 남은 시간 */
    if (S.power.shoe > 0) S.power.shoe = Math.max(0, S.power.shoe - dt);
    if (S.power.magnet > 0) S.power.magnet = Math.max(0, S.power.magnet - dt);
    if (S.runTime >= S.nextPower) {
      spawnGem(S.worldX + VW + 300);
      S.nextPower = S.runTime + POWER_WAIT_MIN + Math.random() * (POWER_WAIT_MAX - POWER_WAIT_MIN);
    }

    /* 피버 중 — 황금 발바닥 코인이 줄지어 쏟아진다 */
    if (S.feverTimer > 0 && S.runTime >= S.nextPaw) {
      spawnPawGroup();
      S.nextPaw = S.runTime + 0.9;
    }

    if (S.combo > 0) {
      S.comboTimer -= dt;
      if (S.comboTimer <= 0) S.combo = 0;
    }
    if (S.feverTimer > 0) {
      S.feverTimer -= dt;
      if (S.feverTimer <= 0) { S.fever = 0; S.feverFlash = 0.6; }
    }

    if (jumpBuffer > 0) jumpBuffer = Math.max(0, jumpBuffer - dt);

    if (player.sliding > 0) {
      player.slideElapsed += dt;
      const room = SLIDE_HOLD_MAX - player.slideElapsed;
      const keepDown = room > 0 && (player.slideHold || underTopObstacle());
      if (keepDown) {
        player.sliding = Math.max(0.02, Math.min(0.5, room));
      } else {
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
        if (jumpBuffer > 0) {          /* 착지 직전에 눌러 둔 점프가 있으면 즉시 점프! */
          jumpBuffer = 0;
          doJump();
        }
      }
    }
    player.squash += (1 - player.squash) * Math.min(1, dt * 9);
    player.runPhase += dt * (6 + S.speed / 170);

    /* v50 큰 보폭 교차 러닝 사이클 — stride-a → tuck(짧은 전환) → stride-b → tuck(짧은 전환) · 속도에 비례해 빨라진다 */
    if (player.jumps === 0 && player.sliding <= 0 && !player.dead) {
      const spdRatio = Math.max(0.85, Math.min(1.8, S.speed / (S.stage.spd || 540)));
      player.runAnim = (player.runAnim + dt * RUN_FPS * spdRatio) % RUN_CYCLE.total;
      player.runFrame = runFrameAt(player.runAnim);
    }

    if (player.jumps === 0 && player.sliding <= 0) {
      player.dustT -= dt;
      if (player.dustT <= 0) {
        player.dustT = 0.12;
        parts.push({
          x: PLAYER_X - 20, y: GROUND_Y - 4, vx: -S.speed * 0.4, vy: -34 - Math.random() * 40,
          life: 0.4, t: 0, r: 2.5 + Math.random() * 4.5, color: 'rgba(255,255,255,.42)', kind: 'puff'
        });
      }
    }
    if (Math.random() < dt * 1.2) {
      parts.push({
        x: VW + 20, y: 40 + Math.random() * VH * 0.42,
        vx: -60 - Math.random() * 50, vy: 12 + Math.random() * 18,
        life: 3.2, t: 0, r: 2 + Math.random() * 3, color: 'rgba(255,220,236,.7)', kind: 'petal'
      });
    }
    for (let i = 0; i < parts.length; i++) {
      const pp = parts[i];
      if (pp.kind === 'petal') pp.x += Math.sin(S.time * 1.6 + pp.y * 0.02) * 16 * dt;
    }

    /* v49: 모모 뒤 잔상(고스트 실루엣)·꼬리 스파크 완전 삭제 — 날개 신발·피버는 발밑 파문 링 + 배경 스피드 라인으로만 표현 */

    while (S.nextSpawn < S.worldX + VW + 340) spawnPattern();

    const px = PLAYER_X;
    const pTop = GROUND_Y - (player.sliding > 0 ? SLIDE_HIT_H : HIT_H) + player.y;
    const pBot = GROUND_Y + player.y;
    const pHalf = (player.sliding > 0 ? 42 : HIT_W / 2);

    for (let i = objects.length - 1; i >= 0; i--) {
      const o = objects[i];
      const sx = o.x - S.worldX;
      if (sx < -260 || o.dead) { objects.splice(i, 1); continue; }
      if (player.dead) continue;
      const ox = sx - o.w / 2;
      const oBottom = o.y;
      const oTop = o.y - o.h;
      const overlapX = (px + pHalf * 0.7) > ox && (px - pHalf * 0.7) < ox + o.w;
      const overlapY = pBot > oTop + 5 && pTop < oBottom - 4;
      if (overlapX && overlapY && player.inv <= 0) {
        if (S.power.shoe > 0) smashObstacle(o, sx);
        else if (S.feverTimer > 0) { /* 피버 — 무적 통과 */ }
        else hitObstacle(o);
      } else if (!o.scored && sx + o.w / 2 < px - 50) { o.scored = true; onDodge(); }
    }

    for (let i = foods.length - 1; i >= 0; i--) {
      const f = foods[i];
      let sx = f.x - S.worldX;
      if (sx < -90) { foods.splice(i, 1); continue; }
      f.spin += dt * 2.4;
      if (f.done || player.dead) continue;
      const pullR = S.power.magnet > 0 ? MAGNET_R : (S.feverTimer > 0 ? 360 : 0);
      if (pullR > 0) {
        const ddx = px - sx, ddy = (GROUND_Y - 60 + player.y) - f.y;
        const d = Math.hypot(ddx, ddy);
        const pullSp = S.power.magnet > 0 ? 800 : 580;
        if (d < pullR && d > 1) {
          f.x += (ddx / d) * pullSp * dt;
          f.y += (ddy / d) * pullSp * dt;
          sx = f.x - S.worldX;
        }
      }
      const rr = f.size * 0.44;
      const bodyH = player.sliding > 0 ? SLIDE_HIT_H : HIT_H;
      const cy = pBot - bodyH / 2;
      if (Math.abs(sx - px) < rr + 30 && Math.abs(f.y - cy) < rr + bodyH / 2 + 8) {
        eatFood(f, sx);
        foods.splice(i, 1);
      }
    }

    /* 피버 황금 발바닥 코인 — 가까우면 빨려오고 닿으면 쓸어 담는다 */
    for (let i = paws.length - 1; i >= 0; i--) {
      const pw = paws[i];
      let sx = pw.x - S.worldX;
      if (sx < -100) { paws.splice(i, 1); continue; }
      if (player.dead || pw.gone) continue;
      if (S.feverTimer > 0) {
        const ddx = px - sx, ddy = (GROUND_Y - 70 + player.y) - pw.y;
        const d = Math.hypot(ddx, ddy);
        if (d < 440 && d > 1) {
          pw.x += (ddx / d) * 850 * dt;
          pw.y += (ddy / d) * 850 * dt;
          sx = pw.x - S.worldX;
        }
      }
      const pawBodyH = player.sliding > 0 ? SLIDE_HIT_H : HIT_H;
      const cyy = pBot - pawBodyH / 2;
      if (Math.abs(sx - px) < 54 && Math.abs(pw.y - cyy) < pawBodyH / 2 + 30) {
        takePaw(pw, sx);
        paws.splice(i, 1);
      }
    }

    /* 파워업 아이템 획득 */
    for (let i = gems.length - 1; i >= 0; i--) {
      const g = gems[i];
      let sx = g.x - S.worldX;
      if (sx < -110) { gems.splice(i, 1); continue; }
      g.spin += dt * 2.2;
      if (player.dead) continue;
      if (S.power.magnet > 0) {
        const ddx = px - sx, ddy = (GROUND_Y - 70 + player.y) - g.y;
        const d = Math.hypot(ddx, ddy);
        if (d < MAGNET_R && d > 1) {
          g.x += (ddx / d) * 760 * dt;
          g.y += (ddy / d) * 760 * dt;
          sx = g.x - S.worldX;
        }
      }
      const bodyH = player.sliding > 0 ? SLIDE_HIT_H : HIT_H;
      const cy = pBot - bodyH / 2;
      if (Math.abs(sx - px) < 58 && Math.abs(g.y - cy) < bodyH / 2 + 40) {
        takePower(g, sx);
        gems.splice(i, 1);
      }
    }

    updateParticles(dt);
    checkMissions();

    if (!S.endless && meters >= S.distGoal) stageClear();
    syncHud();
  }

  /* 모모의 몸 폭 안에 위(슬라이드) 장애물이 걸려 있는가 */
  function underTopObstacle() {
    const half = 42 * 0.7;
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
        S.celebrateNext = 0.26;
        fireworkBurst(VW * (0.12 + Math.random() * 0.76), VH * (0.05 + Math.random() * 0.28));
      }
    }
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.t += dt;
      if (p.t >= p.life) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.kind === 'puff') p.vy -= 40 * dt;
      if (p.kind === 'spark') p.vy += 260 * dt;
      if (p.kind === 'firework') { p.vy += 180 * dt; p.vx *= 0.985; }
    }
    for (let i = pops.length - 1; i >= 0; i--) {
      const p = pops[i];
      p.t += dt; p.y -= 44 * dt;
      if (p.t >= p.life) pops.splice(i, 1);
    }
    for (let i = confetti.length - 1; i >= 0; i--) {
      const c = confetti[i];
      c.t += dt; c.x += c.vx * dt; c.y += c.vy * dt; c.vy += 170 * dt; c.rot += c.vr * dt;
      if (c.t > 4) confetti.splice(i, 1);
    }
  }

  function updateAmbient(dt) {
    player.runPhase += dt * 5;
    updateParticles(dt);
    if (Math.random() < dt * 4) {
      parts.push({
        x: VW + 40, y: 80 + Math.random() * (VH * 0.5), vx: -60 - Math.random() * 50, vy: 20,
        life: 2.6, t: 0, r: 2.5 + Math.random() * 4, color: 'rgba(255,214,234,.8)', kind: 'petal'
      });
    }
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      if (p.kind === 'petal') p.x += Math.sin(S.time * 2 + p.y) * 14 * dt;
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
    addPop(PLAYER_X + 16, GROUND_Y - 170, '−1 ♥', '#ff5577', true);
    sparkle(PLAYER_X + 16, GROUND_Y - 70, '#ff8fa8');
    if (S.hearts <= 0) gameOver();
  }

  /* 날개 신발 — 장애물을 그냥 부수고 돌파한다 */
  function smashObstacle(o, sx) {
    o.dead = true;
    S.score += 25;
    S.shake = Math.max(S.shake, 0.32);
    addPop(sx, o.y - o.h - 6, T('shoeSmash') + ' +25', '#6ff5d0', false);
    sparkle(sx, o.y - o.h * 0.5, '#ffd23f');
    sparkle(sx, o.y - o.h * 0.5, '#6ff5d0');
    Sfx.smash();
    buzz(10);
    S.combo++;
    S.comboTimer = COMBO_KEEP;
    S.bestCombo = Math.max(S.bestCombo, S.combo);
  }

  /* 장애물을 깨끗하게 넘겼을 때 — 점프·슬라이드 성공도 콤보로 이어진다 */
  function onDodge() {
    S.combo++;
    S.comboTimer = COMBO_KEEP;
    S.bestCombo = Math.max(S.bestCombo, S.combo);
    if (S.feverTimer <= 0) S.fever = Math.min(FEVER_MAX, S.fever + 2);
    if (S.combo % COMBO_STEP === 0) {
      const cbonus = Math.round(60 + S.combo * 4);
      S.score += cbonus;
      addPop(PLAYER_X + 110, GROUND_Y - 180, T('comboBonus') + ' +' + cbonus, '#b9f7c9', true);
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
    addPop(PLAYER_X + 22, GROUND_Y - 160, T('shieldBlock'), '#9ee6ff', true);
    ring(PLAYER_X, GROUND_Y - 70);
    sparkle(PLAYER_X + 8, GROUND_Y - 80, '#9ee6ff');
    sparkle(PLAYER_X - 24, GROUND_Y - 60, '#d9f6ff');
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
    const gain = Math.round(50 * mult * feverMult);
    S.score += gain;
    S.coins += 1;
    S.runCoins += 1;
    S.foodGot++;
    save.foods = (save.foods || 0) + 1;
    if (S.feverTimer <= 0) {
      S.fever = Math.min(FEVER_MAX, S.fever + 9);
      if (S.fever >= FEVER_MAX) startFever();
    } else {
      S.feverTimer = Math.min(FEVER_TIME + 2.4, S.feverTimer + 0.28);
    }

    if (S.combo % COMBO_STEP === 0) {
      const cbonus = Math.round(100 + S.combo * 8);
      S.score += cbonus;
      S.fever = Math.min(FEVER_MAX, S.fever + 6);
      addPop(sx + 96, f.y - 54, T('comboBonus') + ' +' + cbonus, '#8ef0ff', true);
      sparkle(sx, f.y, '#8ef0ff');
      Sfx.comboMilestone(S.combo / COMBO_STEP);
      buzz(14);
    }
    addPop(sx, f.y - 10, '+' + gain + ' ' + T(foodNameKey(f.id)), '#ffe9a8', S.combo > 4 && S.combo % 5 === 0);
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
    const fbonus = 250;
    S.score += fbonus;
    save.fevers = (save.fevers || 0) + 1;
    S.pawCount = 0; S.pawStep = 0; S.nextPaw = S.runTime + 0.35;
    Sfx.fever();
    buzz([20, 30, 20, 30, 60]);
    addPop(PLAYER_X, GROUND_Y - 228, T('feverStart'), '#ffe27a', true);
    addPop(PLAYER_X + 12, GROUND_Y - 200, T('feverX2'), '#ffe27a', true);
    addPop(PLAYER_X + 24, GROUND_Y - 175, T('feverBonus') + ' +' + fbonus, '#ffe9a8', true);
    ring(PLAYER_X, GROUND_Y - 70);
    spawnPawGroup(VW * 0.45);
    for (let i = 0; i < 22; i++) {
      parts.push({
        x: PLAYER_X + (Math.random() - 0.5) * 50, y: GROUND_Y - 50,
        vx: (Math.random() - 0.5) * 480, vy: -140 - Math.random() * 360,
        life: 0.9, t: 0, r: 3.5 + Math.random() * 6, color: 'hsl(' + (Math.random() * 360) + ',95%,70%)', kind: 'spark'
      });
    }
  }

  /* ── 클리어 / 게임오버 ──────────────────────────────── */
  function stageClear() {
    S.scene = 'clear';
    hudOn(false);
    hideToast();
    checkMissions();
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
    const totalCoins = S.runCoins + S.missionBonus;
    save.coins += totalCoins;
    save.earned = (save.earned || 0) + totalCoins;
    save.runs = (save.runs || 0) + 1;
    save.bestCombo = Math.max(save.bestCombo || 0, S.bestCombo || 0);
    const fresh = checkUnlocks();
    writeSave();

    els.clearStars.children[0].className = stars >= 1 ? 'on' : '';
    els.clearStars.children[1].className = stars >= 2 ? 'on' : '';
    els.clearStars.children[2].className = stars >= 3 ? 'on' : '';
    els.clearScore.textContent = String(now);
    els.clearCoins.textContent = '+' + totalCoins;
    els.clearBest.textContent = String(save.best[bestKey]);
    els.clearSub.textContent = T('clearSub');
    els.clearBonus.textContent = T('clearBonus') + ' +' + bonus;
    els.clearBonus.hidden = false;
    renderMissions('clear');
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

    for (let i = 0; i < (isRecord ? 70 : 46); i++) {
      confetti.push({
        x: Math.random() * VW, y: -40 - Math.random() * 220,
        vx: (Math.random() - 0.5) * 110, vy: 130 + Math.random() * 180,
        rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 10,
        t: 0, color: ['#ff5d9b', '#ffd75e', '#6fd3ff', '#3ecf8e', '#ff8a5b'][Math.floor(Math.random() * 5)],
        w: 5 + Math.random() * 7, h: 3 + Math.random() * 5
      });
    }
    Sfx.clear();
    buzz([15, 40, 15, 40, 90]);
    if (isRecord) celebrateRecord();
    setTimeout(() => {
      showScreen('clear');
      if (isRecord) recordWave();
    }, 720);
  }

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
    hideToast();
    checkMissions();
    const now = Math.round(S.score);
    const key = S.endless ? 'endless' : String(S.stage.n);
    const prevBest = save.best[key] || 0;
    const isRecord = now > prevBest;
    save.best[key] = Math.max(prevBest, now);
    const totalCoins = S.runCoins + S.missionBonus;
    save.coins += totalCoins;
    save.earned = (save.earned || 0) + totalCoins;
    save.runs = (save.runs || 0) + 1;
    save.bestCombo = Math.max(save.bestCombo || 0, S.bestCombo || 0);
    const fresh = checkUnlocks();
    writeSave();

    els.overScore.textContent = String(now);
    els.overDist.textContent = Math.round(S.worldX * M_PER_UNIT) + 'm';
    els.overCoins.textContent = '+' + totalCoins;
    renderMissions('over');
    showFresh(els.overFresh, fresh);
    S.recordPrev = prevBest; S.recordNow = now;
    renderRecordBanner('over', prevBest, now);
    if (isRecord) { sparkle(PLAYER_X, GROUND_Y - 130, '#ffd75e'); sparkle(PLAYER_X, GROUND_Y - 80, '#fff3b0'); }
    Sfx.over();
    buzz(120);
    setTimeout(() => { hudOn(false); showScreen('over'); }, 900);
  }

  /* ── 그리기 ─────────────────────────────────────────── */
  function draw() {
    const k = canvas.width / VW;
    ctx.setTransform(k, 0, 0, k, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    const shake = S.shake;
    const shakeX = shake > 0 ? (Math.random() - 0.5) * 18 * shake : 0;
    const shakeY = shake > 0 ? (Math.random() - 0.5) * 12 * shake : 0;
    ctx.save();
    ctx.translate(shakeX, shakeY);

    drawBackground(shakeX, shakeY);
    drawGround();
    drawSectionFlash();
    if (S.scene === 'playing' || S.scene === 'paused' || S.scene === 'clear' || S.scene === 'over') {
      drawObjects();
      drawFoods();
      drawPaws();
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

  /* 배경: 새 16:9 배경 5장을 좌우 페더(겹침) 접합 타일로 심리스 수평 스크롤 (낮/밤 색 필터 없음)
     v49 — 세로 이음새 0px:
       · 타일 생성: 소스 가장자리 1px을 잘라쓴다(크롭) + 겹침 19%를 코사인(0→1)으로 픽셀 보간(항상 불투명 alpha=255).
         타일 첫 픽셀 = 이미지[1+L], 끝 픽셀 = 이미지[L] → 다음 타일 첫 픽셀 이미지[L+1]과 바로 이어진다.
       · 타일 그리기: 캔버스 기기 픽셀 정수 좌표(Math.round)에 오른쪽 1px 겹침으로 그려
         소수점 가장자리에서 drawImage가 안티앨리어싱되며 생기던 1px 밝은 세로 실금을 없앴다. */
  const TILES = {};
  function getBgTile(st) {
    const src = bgSrc(st);
    const img = IMG[src];
    if (!img) return null;
    if (TILES[src] && TILES[src].img === img) return TILES[src];
    const iw = img.width, ih = img.height;
    const crop = 1;                                   // 소스 가장자리 1px은 버린다
    const S0 = crop, W = iw - crop * 2;
    const L = Math.max(2, Math.round(W * 0.19));     // 19% 부드러운 코사인 크로스페이드
    const P = W - L;                                  // 타일 폭(이미지 px)
    const c = document.createElement('canvas');
    c.width = P; c.height = ih;
    const g = c.getContext('2d');
    g.imageSmoothingQuality = 'high';
    g.drawImage(img, S0 + L, 0, P, ih, 0, 0, P, ih);
    if (L > 1) {
      const base = g.getImageData(P - L, 0, L, ih);
      const tmp = document.createElement('canvas');
      tmp.width = L; tmp.height = ih;
      const tg = tmp.getContext('2d');
      tg.drawImage(img, S0, 0, L, ih, 0, 0, L, ih);
      const over = tg.getImageData(0, 0, L, ih);
      const bd = base.data, od = over.data;
      for (let x = 0; x < L; x++) {
        const t = (x + 0.5) / L;
        const w = 0.5 - 0.5 * Math.cos(Math.PI * t);  // 0 → 1 코사인
        const iw2 = 1 - w;
        for (let y = 0; y < ih; y++) {
          const i = (y * L + x) * 4;
          bd[i]     = Math.round(bd[i]     * iw2 + od[i]     * w);
          bd[i + 1] = Math.round(bd[i + 1] * iw2 + od[i + 1] * w);
          bd[i + 2] = Math.round(bd[i + 2] * iw2 + od[i + 2] * w);
          bd[i + 3] = 255;                             // 항상 불투명
        }
      }
      g.putImageData(base, P - L, 0);
    }
    TILES[src] = { img: img, canvas: c, tw: P, th: ih, iw: iw, ih: ih };
    return TILES[src];
  }

  function drawBackground(shakeX, shakeY) {
    const st = S.stage;
    const g = bgGeom(st);
    ctx.fillStyle = st.n === 3 ? '#0c1236' : '#c9e9fb';
    ctx.fillRect(0, 0, VW, VH);
    const tile = getBgTile(st);
    if (!tile) return;
    const kd = canvas.width / VW;                 // 기기 px / 논리 px (dpr 반영)
    const sc = g.bw / tile.iw;                    // 논리 px / 이미지 px
    const tw = tile.tw * sc, th = tile.th * sc;
    const cw = canvas.width;
    const dtw = Math.max(2, Math.round(tw * kd));
    const dth = Math.round(th * kd) + 1;
    const dtop = Math.round(g.top * kd);
    const sh = (((S.worldX * BG_PARALLAX) % tw) + tw) % tw;
    let dsh = Math.round(sh * kd) % dtw;
    if (dsh < 0) dsh += dtw;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, Math.round((shakeX || 0) * kd), Math.round((shakeY || 0) * kd));
    for (let x = -dsh; x < cw; x += dtw) ctx.drawImage(tile.canvas, x, dtop, dtw + 1, dth);
    ctx.restore();
  }

  /* 바닥 레인 — 접지 그림자 + 빠르게 흐르는 속도 대시 (배경 밝기는 그대로) */
  function drawGround() {
    const st = S.stage;
    ctx.save();
    const cg = ctx.createLinearGradient(0, GROUND_Y - 4, 0, GROUND_Y + 30);
    cg.addColorStop(0, 'rgba(34,20,44,.24)');
    cg.addColorStop(1, 'rgba(34,20,44,0)');
    ctx.fillStyle = cg;
    ctx.fillRect(0, GROUND_Y - 4, VW, 34);
    ctx.restore();

    const boost = (S.power.shoe > 0 ? 0.55 : 0) + (S.feverTimer > 0 ? 0.3 : 0);
    ctx.save();
    ctx.strokeStyle = st.dash || '#ffffff';
    ctx.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      const y = GROUND_Y + 14 + i * 19;
      const period = 330 + i * 34;
      const shift = (S.worldX * (1 + i * 0.07)) % period;
      ctx.globalAlpha = (0.36 - i * 0.07) + boost * 0.18;
      ctx.lineWidth = 3.2 - i * 0.5;
      for (let j = -1; j < 5; j++) {
        const x = j * period - shift;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + 86 + i * 20, y);
        ctx.stroke();
      }
    }
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = 0.34;
    ctx.fillStyle = 'rgba(255,255,255,.7)';
    ctx.fillRect(0, GROUND_Y - 1.5, VW, 1.5);
    ctx.restore();
  }

  /* 구간 전환 — 반짝 번쩍 (색 필터·조명 없음) */
  function drawSectionFlash() {
    if (S.sectionFlash > 0) {
      ctx.save();
      ctx.globalAlpha = S.sectionFlash * 0.2;
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = '#fff3d6';
      ctx.fillRect(0, 0, VW, VH);
      ctx.restore();
    }
  }

  function drawTitleMomo() {
    const f = runFrameAt(S.time * 9);
    const img = IMG[SPRITE_SRC.runFrames[f]] || IMG[SPRITE_SRC.run];
    if (!img) return;
    const pose = RUN_POSES[f] || 'run';
    const skin = currentSkin();
    const bob = Math.sin(player.runPhase) * 4;
    const x = VW * 0.5;
    const h = PLAYER_H * 1.0;
    ctx.save();
    ctx.globalAlpha = 0.3;
    ctx.fillStyle = '#120c1c';
    ctx.beginPath();
    ctx.ellipse(x, GROUND_Y + 4, 48, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    if (skin.id === 'hero') drawCape(ctx, img, x, GROUND_Y + bob, h, pose, 0, 1, 1);
    ctx.save();
    if (skin.grade) ctx.filter = skin.grade;
    drawSprite(img, x, GROUND_Y + bob, h);
    ctx.restore();
    drawAccessory(ctx, skin.id, img, x, GROUND_Y + bob, h, pose, 0, 1, 1);
  }

  function drawSprite(img, cx, bottomY, h, opt) {
    opt = opt || {};
    const w = h * img.width / img.height;
    ctx.save();
    if (opt.alpha !== undefined) ctx.globalAlpha *= opt.alpha;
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
    const runIdx = p.runFrame || 0;
    let img = IMG[SPRITE_SRC.runFrames[runIdx]] || IMG[SPRITE_SRC.run];
    let pose = RUN_POSES[runIdx] || 'run';
    let h = PLAYER_H;
    let rot = 0;
    let sy = p.squash;

    /* 모든 새 스프라이트는 공통 480 캔버스와 같은 캐릭터 스케일 → 기본 h = PLAYER_H.
       상반신만 큰 서있는 포즈(victory·wave)는 원본 세로가 길어(737·734) 비율로 키우면 PLAYER_H를 넘는다
       → v50: 어떤 상태든 모모 그리기 높이는 PLAYER_H를 넘지 않게 통일(피격 후 -1♥ 순간 거대 모모 버그 수정) */
    if (S.scene === 'clear') {
      img = IMG[SPRITE_SRC.victory]; pose = 'victory';
      if (img) h = Math.min(PLAYER_H, PLAYER_H * (img.height / 480));
      sy = 1 + Math.sin(S.time * 6) * 0.03;
    } else if (p.dead) {
      img = IMG[SPRITE_SRC.wave]; pose = 'wave';
      if (img) h = Math.min(PLAYER_H, PLAYER_H * (img.height / 480));
    } else if (p.sliding > 0) {
      img = IMG[SPRITE_SRC.slide]; pose = 'slide';
      h = PLAYER_H;
      rot = 0.02;
    } else if (inAir) {
      img = p.jumps >= 2 ? IMG[SPRITE_SRC.djump] : IMG[SPRITE_SRC.jump];
      pose = p.jumps >= 2 ? 'djump' : 'jump';
      h = PLAYER_H;
      rot = p.vy < 0 ? -0.05 : 0.05;
    }
    if (!img) { img = IMG[SPRITE_SRC.run]; pose = 'run'; }
    if (!img) return;
    if (h > PLAYER_H) h = PLAYER_H;   // 어떤 상태에서도 모모는 PLAYER_H를 넘지 않는다

    const bottom = GROUND_Y + p.y;
    const bob = (!inAir && p.sliding <= 0 && S.scene === 'playing') ? Math.sin(p.runPhase * 2) * 1.2 : 0;
    const shrink = Math.max(0.3, 1 - (-p.y) / 420);

    ctx.save();
    ctx.globalAlpha = 0.34 * shrink + 0.1;
    ctx.fillStyle = '#1a0f24';
    ctx.beginPath();
    ctx.ellipse(PLAYER_X, GROUND_Y + 5, 50 * shrink, 8.5 * shrink, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    /* v49: 잔상(고스트) 삭제 — 날개 신발·피버는 모모 본체를 선명하게 두고 발밑 얇은 파문 링으로만 표현 */
    if ((S.power.shoe > 0 || S.feverTimer > 0) && !p.dead) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const shoeOn = S.power.shoe > 0;
      /* 링이 바깥으로 잔잔히 퍼지는 파문 2겹 (얇게) — 민트/골드 */
      const ph = (S.time * 1.9) % 1;            // 0→1 퍼짐 위상
      const rr = 46 + ph * 26;
      const fade = (1 - ph) * (shoeOn ? 0.62 : 0.5);
      ctx.lineWidth = shoeOn ? 3 : 2.4;
      ctx.strokeStyle = shoeOn ? 'rgba(120,255,220,' + fade.toFixed(3) + ')' : 'rgba(255,214,90,' + fade.toFixed(3) + ')';
      ctx.beginPath(); ctx.ellipse(PLAYER_X, GROUND_Y + 4, rr * 1.5, 10 + ph * 4, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = 'rgba(255,210,80,' + (fade * 0.8).toFixed(3) + ')';
      ctx.beginPath(); ctx.ellipse(PLAYER_X, GROUND_Y + 4, (rr + 14) * 1.7, 13 + ph * 5, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }

    let alpha = 1;
    if (p.inv > 0 && S.feverTimer <= 0 && S.power.shoe <= 0) alpha = (Math.floor(p.inv * 16) % 2) ? 0.6 : 1;
    const skin = currentSkin();
    const sprW = h * img.width / img.height;

    /* 망토는 몸 뒤에서 펄럭인다 */
    if (skin.id === 'hero' && !p.dead) drawCape(ctx, img, PLAYER_X, bottom + bob, h, pose, rot, sy, alpha);

    // 몸 뒤 옅은 그림자 실루엣 — 밝은 배경과 겹쳐도 모모가 또렷하게 보인다
    ctx.save();
    ctx.globalAlpha = alpha < 0.99 ? alpha * 0.22 : 0.3;
    ctx.filter = 'brightness(0)';
    drawSprite(img, PLAYER_X + 2, bottom + bob + 3, h, { rotate: rot, sy: sy });
    ctx.restore();

    ctx.save();
    if (p.hurt > 0) ctx.filter = 'saturate(.55) brightness(1.05)';
    else if (skin.grade) ctx.filter = skin.grade;
    drawSprite(img, PLAYER_X, bottom + bob, h, { rotate: rot, alpha: alpha, sy: sy });
    ctx.restore();

    drawAccessory(ctx, skin.id, img, PLAYER_X, bottom + bob, h, pose, rot, sy, alpha);

    /* 보호막 — 파란 반투명 버블 1종만! (피버·신발 때도 보호막 버블을 대신 그리지 않는다) */
    if (S.power.shield > 0 && !p.dead) {
      const bw = sprW * 0.54;   // v50: 넓어진 640 캔버스(큰 보폭 앞발까지)를 감싸는 버블 폭
      const bh = h * 0.58;
      const cyy = bottom - h * 0.5;
      ctx.save();
      const sg = ctx.createRadialGradient(PLAYER_X, cyy, bh * 0.35, PLAYER_X, cyy, bh);
      sg.addColorStop(0, 'rgba(120,215,255,0)');
      sg.addColorStop(0.7, 'rgba(120,215,255,.14)');
      sg.addColorStop(1, 'rgba(175,235,255,.46)');
      ctx.fillStyle = sg;
      ctx.beginPath(); ctx.ellipse(PLAYER_X, cyy, bw, bh, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(215,247,255,' + (0.5 + Math.sin(S.time * 6) * 0.16) + ')';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(PLAYER_X, cyy, bw, bh, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
  }

  /* ── 코스튬 액세서리 — 자세별 실측 앵커(눈·정수리·등·가슴)에 붙는다 ── */
  function accTransform(g, img, cx, bottom, h, anchor, rot, sy, spin) {
    const w = h * img.width / img.height;
    g.translate(cx, bottom);
    if (rot) g.rotate(rot);
    if (sy && sy !== 1) g.scale(1, sy);
    g.translate(-w / 2 + anchor[0] * w, -h + anchor[1] * h);
    if (spin) g.rotate(spin);
  }

  function star4(g, x, y, r, color, alpha) {
    g.save();
    g.globalAlpha = Math.max(0, Math.min(1, alpha));
    g.translate(x, y);
    g.fillStyle = color;
    g.beginPath();
    g.moveTo(0, -r);
    g.quadraticCurveTo(r * 0.16, -r * 0.16, r, 0);
    g.quadraticCurveTo(r * 0.16, r * 0.16, 0, r);
    g.quadraticCurveTo(-r * 0.16, r * 0.16, -r, 0);
    g.quadraticCurveTo(-r * 0.16, -r * 0.16, 0, -r);
    g.closePath();
    g.fill();
    g.restore();
  }

  function drawShades(g, h, span) {
    const sep = span * h;
    const lw = sep * 0.66;
    const lh = sep * 0.50;
    const cx = sep / 2;
    const oy = sep * 0.015;
    g.save();
    g.globalAlpha *= 0.28;
    g.fillStyle = '#0d0716';
    g.beginPath();
    g.ellipse(0, oy + lh * 0.12, sep * 0.86, lh * 0.62, 0, 0, Math.PI * 2);
    g.fill();
    g.restore();
    g.save();
    g.lineJoin = 'round';
    g.strokeStyle = '#17161f';
    g.lineWidth = lh * 0.24;
    g.fillStyle = '#17161f';
    roundRectPath(g, -cx - lw / 2, oy - lh / 2, lw, lh, lh * 0.46);
    g.fill(); g.stroke();
    roundRectPath(g, cx - lw / 2, oy - lh / 2, lw, lh, lh * 0.46);
    g.fill(); g.stroke();
    roundRectPath(g, -lw * 0.34, oy - lh * 0.34, lw * 0.68, lh * 0.3, lh * 0.12);
    g.fill();
    const lg = g.createLinearGradient(0, oy - lh / 2, 0, oy + lh / 2);
    lg.addColorStop(0, '#2c3a52');
    lg.addColorStop(0.5, '#1a2338');
    lg.addColorStop(1, '#0f1626');
    g.fillStyle = lg;
    roundRectPath(g, -cx - lw / 2 + lw * 0.1, oy - lh / 2 + lh * 0.14, lw * 0.8, lh * 0.72, lh * 0.34);
    g.fill();
    roundRectPath(g, cx - lw / 2 + lw * 0.1, oy - lh / 2 + lh * 0.14, lw * 0.8, lh * 0.72, lh * 0.34);
    g.fill();
    g.strokeStyle = 'rgba(140,225,255,.72)';
    g.lineWidth = lh * 0.11;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(-cx - lw * 0.26, oy - lh * 0.12);
    g.lineTo(-cx + lw * 0.02, oy - lh * 0.3);
    g.stroke();
    g.beginPath();
    g.moveTo(cx - lw * 0.26, oy - lh * 0.12);
    g.lineTo(cx + lw * 0.02, oy - lh * 0.3);
    g.stroke();
    g.strokeStyle = '#17161f';
    g.lineWidth = lh * 0.18;
    g.beginPath();
    g.moveTo(-cx - lw / 2 - lh * 0.06, oy - lh * 0.12);
    g.lineTo(-sep * 0.92, oy - lh * 0.34);
    g.moveTo(cx + lw / 2 + lh * 0.06, oy - lh * 0.12);
    g.lineTo(sep * 0.92, oy - lh * 0.34);
    g.stroke();
    g.restore();
  }

  function drawCrown(g, h) {
    const cw = h * 0.27, ch = h * 0.155;
    const x0 = -cw / 2, yb = -h * 0.185;
    const cw2 = cw * 0.5, top = yb - ch;
    g.save();
    g.globalAlpha *= 0.3;
    g.fillStyle = '#3a1c00';
    g.beginPath();
    g.ellipse(0, yb + ch * 0.1, cw * 0.55, ch * 0.28, 0, 0, Math.PI * 2);
    g.fill();
    g.restore();
    g.save();
    g.lineJoin = 'round';
    const gold = g.createLinearGradient(0, top, 0, yb);
    gold.addColorStop(0, '#fff8c9');
    gold.addColorStop(0.42, '#ffd640');
    gold.addColorStop(1, '#e3980c');
    g.fillStyle = gold;
    g.beginPath();
    g.moveTo(x0, yb);
    g.lineTo(x0 + cw * 0.03, yb - ch * 0.55);
    g.lineTo(x0 + cw * 0.27, yb - ch * 0.24);
    g.lineTo(x0 + cw2, top);
    g.lineTo(x0 + cw * 0.73, yb - ch * 0.24);
    g.lineTo(x0 + cw * 0.97, yb - ch * 0.55);
    g.lineTo(x0 + cw, yb);
    g.closePath();
    g.fill();
    g.strokeStyle = '#9a6100';
    g.lineWidth = Math.max(1.2, h * 0.0085);
    g.stroke();
    const band = g.createLinearGradient(0, yb - ch * 0.3, 0, yb);
    band.addColorStop(0, '#ffe57a');
    band.addColorStop(1, '#f0a614');
    g.fillStyle = band;
    roundRectPath(g, x0 - cw * 0.02, yb - ch * 0.32, cw * 1.04, ch * 0.34, ch * 0.12);
    g.fill();
    g.strokeStyle = '#9a6100';
    g.lineWidth = Math.max(1, h * 0.007);
    g.stroke();
    g.fillStyle = '#ff4f93';
    g.beginPath(); g.arc(0, yb - ch * 0.15, ch * 0.085, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#57c8ff';
    g.beginPath(); g.arc(-cw * 0.3, yb - ch * 0.15, ch * 0.065, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(cw * 0.3, yb - ch * 0.15, ch * 0.065, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#fffbe8';
    [[x0 + cw * 0.03, yb - ch * 0.55], [x0 + cw2, top], [x0 + cw * 0.97, yb - ch * 0.55]].forEach((p) => {
      g.beginPath(); g.arc(p[0], p[1], ch * 0.075, 0, Math.PI * 2); g.fill();
    });
    g.restore();
    const tw1 = 0.5 + 0.5 * Math.sin(S.time * 5.2);
    const tw2 = 0.5 + 0.5 * Math.sin(S.time * 4.1 + 1.7);
    star4(g, x0 + cw * 0.82, top + ch * 0.02, ch * (0.22 + tw1 * 0.12), '#fffbe0', 0.5 + tw1 * 0.5);
    star4(g, x0 + cw * 0.1, yb - ch * 0.5, ch * (0.14 + tw2 * 0.1), '#fff6c0', 0.35 + tw2 * 0.55);
  }

  function drawRibbon(g, h) {
    const s = h * 0.072;
    g.save();
    g.translate(-h * 0.13, -h * 0.145);
    g.rotate(-0.16);
    const t = S.time;
    const sway = Math.sin(t * 8) * 0.12;
    const sway2 = Math.sin(t * 8 + 0.9) * 0.12;
    g.fillStyle = '#ff5d9b';
    g.strokeStyle = '#b62c68';
    g.lineWidth = Math.max(1, h * 0.007);
    g.lineJoin = 'round';
    g.save();
    g.translate(-s * 0.12, s * 0.35);
    g.rotate(0.28 + sway);
    g.beginPath();
    g.moveTo(-s * 0.32, 0);
    g.lineTo(s * 0.32, 0);
    g.lineTo(s * 0.42, s * 1.9);
    g.lineTo(0, s * 1.52);
    g.lineTo(-s * 0.42, s * 1.9);
    g.closePath();
    g.fill(); g.stroke();
    g.restore();
    g.save();
    g.translate(s * 0.12, s * 0.35);
    g.rotate(-0.18 + sway2);
    g.beginPath();
    g.moveTo(-s * 0.32, 0);
    g.lineTo(s * 0.32, 0);
    g.lineTo(s * 0.4, s * 1.75);
    g.lineTo(0, s * 1.4);
    g.lineTo(-s * 0.4, s * 1.75);
    g.closePath();
    g.fill(); g.stroke();
    g.restore();
    const loop = (dir) => {
      g.save();
      g.rotate(dir * (0.34 + Math.sin(t * 8 + (dir > 0 ? 0 : 0.6)) * 0.04));
      const lg = g.createLinearGradient(0, -s, 0, s);
      lg.addColorStop(0, '#ffa3c8');
      lg.addColorStop(0.55, '#ff5d9b');
      lg.addColorStop(1, '#d6337a');
      g.fillStyle = lg;
      g.beginPath();
      g.ellipse(dir * s * 1.12, 0, s * 1.12, s * 0.76, 0, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      g.strokeStyle = 'rgba(180,36,100,.55)';
      g.lineWidth = Math.max(1, h * 0.006);
      g.beginPath();
      g.moveTo(dir * s * 0.5, 0);
      g.lineTo(dir * s * 1.5, 0);
      g.stroke();
      g.fillStyle = 'rgba(255,255,255,.55)';
      g.beginPath();
      g.ellipse(dir * s * 1.0, -s * 0.32, s * 0.5, s * 0.18, dir * -0.2, 0, Math.PI * 2);
      g.fill();
      g.restore();
    };
    loop(-1); loop(1);
    const kg = g.createRadialGradient(-s * 0.15, -s * 0.15, s * 0.05, 0, 0, s * 0.6);
    kg.addColorStop(0, '#ffd3e4');
    kg.addColorStop(0.6, '#ff6fae');
    kg.addColorStop(1, '#c72d6d');
    g.fillStyle = kg;
    g.strokeStyle = '#b62c68';
    g.beginPath(); g.arc(0, 0, s * 0.52, 0, Math.PI * 2); g.fill(); g.stroke();
    g.restore();
    const tw = 0.5 + 0.5 * Math.sin(S.time * 4.6 + 0.6);
    star4(g, -h * 0.13 + s * 1.4, -h * 0.145 - s * 0.8, s * (0.5 + tw * 0.3), '#ffffff', 0.35 + tw * 0.5);
  }

  function drawAccessory(g, id, img, cx, bottom, h, pose, rot, sy, alpha) {
    if (!id || id === 'momo' || !img) return;
    const fit = POSE_FIT[pose] || POSE_FIT.run;
    const tilt = fit.tilt || 0;
    g.save();
    if (alpha !== undefined && alpha < 1) g.globalAlpha = alpha;
    g.lineJoin = 'round';
    g.lineCap = 'round';
    if (id === 'ribbon') {
      accTransform(g, img, cx, bottom, h, fit.ribbon || fit.eyes, rot, sy, tilt * 0.9);
      drawRibbon(g, h);
    } else if (id === 'crown') {
      /* drawCrown 은 밑면이 -0.185h 위에 있도록 그린다 → 앵커(밑면 중심)를 0으로 맞춘다 */
      accTransform(g, img, cx, bottom, h, fit.crown || fit.eyes, rot, sy, tilt * 0.5);
      g.translate(0, h * 0.185);
      drawCrown(g, h);
    } else if (id === 'shades') {
      accTransform(g, img, cx, bottom, h, fit.eyes, rot, sy, tilt);
      drawShades(g, h, fit.span);
    } else if (id === 'hero') {
      accTransform(g, img, cx, bottom, h, fit.star || fit.eyes, rot, sy, tilt * 0.4);
      g.translate(0, -h * 0.22);
      g.save();
      g.strokeStyle = '#ffd75e';
      g.lineWidth = Math.max(1.5, h * 0.012);
      g.beginPath();
      g.moveTo(-h * 0.17, h * 0.175);
      g.quadraticCurveTo(-h * 0.06, h * 0.24, -h * 0.02, h * 0.215);
      g.moveTo(h * 0.13, h * 0.175);
      g.quadraticCurveTo(h * 0.06, h * 0.24, h * 0.02, h * 0.215);
      g.stroke();
      const cg = g.createRadialGradient(-h * 0.012, h * 0.208, h * 0.004, 0, h * 0.22, h * 0.05);
      cg.addColorStop(0, '#fff6c0');
      cg.addColorStop(0.55, '#ffd23f');
      cg.addColorStop(1, '#c9860a');
      g.fillStyle = cg;
      g.strokeStyle = '#8c5a00';
      g.lineWidth = Math.max(1, h * 0.008);
      g.beginPath(); g.arc(0, h * 0.22, h * 0.036, 0, Math.PI * 2); g.fill(); g.stroke();
      g.restore();
    }
    g.restore();
  }

  function drawCape(g, img, cx, bottom, h, pose, rot, sy, alpha) {
    if (!img) return;
    const fit = POSE_FIT[pose] || POSE_FIT.run;
    const t = S.time;
    const flap = Math.sin(t * 8) * h * 0.03;
    const flap2 = Math.sin(t * 8 + 1.2) * h * 0.024;
    g.save();
    if (alpha !== undefined && alpha < 1) g.globalAlpha = alpha;
    /* 앵커 = 등 위 망토 걸이(위쪽 중심). 거기서부터 아래·뒤(왼쪽)로 펄럭인다 */
    accTransform(g, img, cx, bottom, h, fit.cape || fit.eyes, rot, sy, (fit.tilt || 0) * 0.5);
    const yTop = 0, yBot = h * 0.44;
    const grad = g.createLinearGradient(0, yTop, 0, yBot);
    grad.addColorStop(0, '#e63a55');
    grad.addColorStop(0.55, '#c82646');
    grad.addColorStop(1, '#98153a');
    g.fillStyle = grad;
    g.beginPath();
    g.moveTo(-h * 0.22, yTop);
    g.quadraticCurveTo(-h * 0.34 + flap * 0.5, h * 0.20, -h * 0.46 + flap, yBot);
    g.quadraticCurveTo(-h * 0.12, yBot - h * 0.07, h * 0.10 + flap2, yBot - h * 0.015);
    g.quadraticCurveTo(h * 0.25 + flap2 * 0.4, h * 0.22, h * 0.20, yTop);
    g.closePath();
    g.fill();
    g.strokeStyle = 'rgba(92,10,28,.6)';
    g.lineWidth = Math.max(1.1, h * 0.008);
    g.stroke();
    g.fillStyle = 'rgba(255,128,150,.34)';
    g.beginPath();
    g.moveTo(-h * 0.16, yTop + h * 0.03);
    g.quadraticCurveTo(-h * 0.25 + flap * 0.4, h * 0.20, -h * 0.34 + flap, yBot - h * 0.06);
    g.quadraticCurveTo(-h * 0.04, yBot - h * 0.11, h * 0.12 + flap2, yBot - h * 0.065);
    g.quadraticCurveTo(h * 0.2, h * 0.22, h * 0.15, yTop + h * 0.03);
    g.closePath();
    g.fill();
    g.restore();
  }

  function drawObjects() {
    for (const o of objects) {
      if (o.dead) continue;
      const sx = o.x - S.worldX;
      if (sx < -160 || sx > VW + 200) continue;
      ctx.save();
      ctx.globalAlpha = 0.26;
      ctx.fillStyle = '#160c20';
      ctx.beginPath();
      ctx.ellipse(sx, o.kind === 'ground' ? o.y + 3 : o.y + 1, o.w * 0.42, 5.5, 0, 0, Math.PI * 2);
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
        ctx.strokeStyle = 'rgba(40,26,52,.4)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(sx, 0);
        ctx.lineTo(sx, o.y - o.h + 5);
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  function drawFoods() {
    for (const f of foods) {
      if (f.done) continue;
      const sx = f.x - S.worldX;
      if (sx < -70 || sx > VW + 70) continue;
      const bob = Math.sin(S.time * 3 + sx * 0.02) * 3;
      const s = f.size;
      ctx.save();
      ctx.globalAlpha = 0.15;
      ctx.fillStyle = '#1a0f24';
      ctx.beginPath();
      ctx.ellipse(sx, GROUND_Y + 4, s * 0.32, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.globalAlpha = 0.42;
      ctx.strokeStyle = 'rgba(255,255,255,.7)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(sx, f.y + bob, s * 0.58, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      if (f.img) {
        const w = s * f.img.width / f.img.height;
        const wob = Math.sin(S.time * 2.2 + f.spin) * 2;
        ctx.drawImage(f.img, sx - w / 2, f.y + bob - s / 2 + wob, w, s);
      } else {
        ctx.fillStyle = '#ffd75e';
        ctx.beginPath();
        ctx.arc(sx, f.y + bob, s / 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  /* 피버 황금 발바닥 코인 — 반짝이는 금화에 발바닥 무늬 */
  function drawPaws() {
    for (let i = 0; i < paws.length; i++) {
      const p = paws[i];
      const sx = p.x - S.worldX;
      if (sx < -70 || sx > VW + 90) continue;
      const bob = Math.sin(S.time * 7 + p.spin) * 3;
      const y = p.y + bob;
      const r = 20;                 // v49: 발바닥 코인 16 → 20 (×1.25)
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const rg = ctx.createRadialGradient(sx, y, 1, sx, y, r * 2.6);
      rg.addColorStop(0, 'rgba(255,214,90,.55)');
      rg.addColorStop(1, 'rgba(255,214,90,0)');
      ctx.fillStyle = rg;
      ctx.beginPath(); ctx.arc(sx, y, r * 2.6, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.translate(sx, y);
      const spin = Math.cos(S.time * 5 + p.spin);
      ctx.scale(0.55 + Math.abs(spin) * 0.45, 1);
      const gd = ctx.createLinearGradient(0, -r, 0, r);
      gd.addColorStop(0, '#fff6c2');
      gd.addColorStop(0.45, '#ffc928');
      gd.addColorStop(1, '#e08900');
      ctx.fillStyle = gd;
      ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
      ctx.lineWidth = 2.2; ctx.strokeStyle = '#a25e00'; ctx.stroke();
      ctx.lineWidth = 1.3; ctx.strokeStyle = 'rgba(255,250,214,.85)';
      ctx.beginPath(); ctx.arc(0, 0, r * 0.78, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#b56a00';
      ctx.beginPath(); ctx.ellipse(0, r * 0.16, r * 0.34, r * 0.27, 0, 0, Math.PI * 2); ctx.fill();
      [[-0.36, -0.14], [-0.14, -0.34], [0.14, -0.34], [0.36, -0.14]].forEach((t) => {
        ctx.beginPath(); ctx.ellipse(t[0] * r, t[1] * r, r * 0.115, r * 0.15, t[0] * 0.4, 0, Math.PI * 2); ctx.fill();
      });
      ctx.strokeStyle = 'rgba(255,255,255,.85)';
      ctx.lineWidth = 1.6;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(0, 0, r * 0.62, -2.5, -1.7); ctx.stroke();
      ctx.restore();
    }
  }

  /* 파워업 아이템 — 사진 위에서도 눈에 띄도록 빛무리 + 흰 테두리 배지 */
  function drawGems() {
    for (let i = 0; i < gems.length; i++) {
      const g = gems[i];
      const sx = g.x - S.worldX;
      if (sx < -110 || sx > VW + 110) continue;
      const def = POWER[g.kind];
      const bob = Math.sin(S.time * 2.6 + g.spin) * 5;
      const y = g.y + bob;
      const r = 34 * (1 + Math.sin(S.time * 5 + i) * 0.04);   // v49: 아이템 배지 28 → 34 (×1.21)

      ctx.save();
      ctx.globalAlpha = 0.18;
      ctx.fillStyle = '#1a0f24';
      ctx.beginPath();
      ctx.ellipse(sx, GROUND_Y + 4, 26, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const rg = ctx.createRadialGradient(sx, y, 3, sx, y, r * 2.4);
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
      ctx.lineWidth = 3;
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

  /* 배지 안쪽 그림 — 날개 신발 / 자석 / 방패 */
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
    } else if (kind === 'shoe') {
      /* 날개 달린 운동화 — 민트·골드 배지 위에 흰 실루엣 */
      ctx.fillStyle = '#fff';
      /* 날개 */
      ctx.beginPath();
      ctx.moveTo(-r * 0.2, -r * 0.06);
      ctx.lineTo(-r * 0.68, -r * 0.44);
      ctx.lineTo(-r * 0.4, -r * 0.2);
      ctx.lineTo(-r * 0.7, -r * 0.1);
      ctx.lineTo(-r * 0.38, -r * 0.04);
      ctx.lineTo(-r * 0.56, r * 0.12);
      ctx.closePath();
      ctx.fill();
      /* 신발 몸통 */
      ctx.beginPath();
      ctx.moveTo(-r * 0.42, r * 0.32);
      ctx.lineTo(-r * 0.42, r * 0.02);
      ctx.lineTo(-r * 0.16, r * 0.02);
      ctx.lineTo(-r * 0.02, -r * 0.16);
      ctx.lineTo(r * 0.18, -r * 0.16);
      ctx.lineTo(r * 0.26, r * 0.06);
      ctx.lineTo(r * 0.46, r * 0.18);
      ctx.lineTo(r * 0.52, r * 0.32);
      ctx.closePath();
      ctx.fill();
      /* 밑창 */
      roundRectPath(ctx, -r * 0.5, r * 0.32, r * 1.04, r * 0.11, r * 0.05);
      ctx.fill();
      /* 끈 — 배지 색 */
      ctx.strokeStyle = POWER.shoe.color;
      ctx.lineWidth = r * 0.07;
      ctx.beginPath();
      ctx.moveTo(-r * 0.02, -r * 0.05); ctx.lineTo(r * 0.14, -r * 0.07);
      ctx.moveTo(r * 0.02, r * 0.05); ctx.lineTo(r * 0.2, r * 0.02);
      ctx.stroke();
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
        ctx.lineWidth = 2.6 * a;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r + (1 - a) * 46, 0, Math.PI * 2);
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
        ctx.arc(p.x, p.y, Math.max(0.5, p.r * a), 0, Math.PI * 2);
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
      const scale = p.big ? 1.1 + Math.sin(p.t * 12) * 0.05 : 1;
      ctx.save();
      ctx.globalAlpha = Math.max(0, a);
      ctx.translate(p.x, p.y);
      ctx.scale(scale, scale);
      ctx.font = '900 ' + (p.big ? 28 : 20) + 'px "Apple SD Gothic Neo","Noto Sans KR",system-ui,sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = p.big ? 6 : 5;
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
      if (c.gold) { ctx.shadowColor = 'rgba(255, 205, 80, .95)'; ctx.shadowBlur = 7; }
      ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
      ctx.restore();
    }
  }

  function drawFeverFx() {
    /* 날개 신발 — 민트+골드 스피드 라인과 화면 가장자리 빛 */
    if (S.power.shoe > 0) {
      const a = Math.min(1, S.power.shoe / 0.8);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const g1 = ctx.createLinearGradient(0, 0, VW, 0);
      g1.addColorStop(0, 'rgba(255,205,60,' + (0.26 * a) + ')');
      g1.addColorStop(0.16, 'rgba(255,205,60,0)');
      g1.addColorStop(0.84, 'rgba(90,245,205,0)');
      g1.addColorStop(1, 'rgba(90,245,205,' + (0.28 * a) + ')');
      ctx.fillStyle = g1;
      ctx.fillRect(0, 0, VW, VH);
      ctx.lineCap = 'round';
      for (let i = 0; i < 14; i++) {
        const y = ((i * 97 + (S.time * 1500) % (VH + 160)) % (VH + 160)) - 80;
        const len = 130 + (i % 5) * 70;
        const x = VW - ((S.time * 2800 + i * 190) % (VW + 560));
        ctx.strokeStyle = (i % 2 === 0) ? 'rgba(255,226,120,' + (0.3 * a) + ')' : 'rgba(120,255,220,' + (0.28 * a) + ')';
        ctx.lineWidth = 3 + (i % 3);
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + len, y); ctx.stroke();
      }
      ctx.restore();
    } else if (S.feverTimer > 0) {
      /* 피버 — 황금 테두리 글로우(DO도) + 황금 스피드 라인. 보호막 버블은 그리지 않는다 */
      const a = Math.min(0.22, S.feverTimer < 1 ? S.feverTimer * 0.22 : 0.22);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createLinearGradient(0, 0, VW, 0);
      g.addColorStop(0, 'rgba(255,205,70,' + a + ')');
      g.addColorStop(0.5, 'rgba(255,225,120,' + (a * 0.4) + ')');
      g.addColorStop(1, 'rgba(255,205,70,' + a + ')');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, VW, VH);
      ctx.strokeStyle = 'rgba(255,240,190,.6)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 10; i++) {
        const y = ((i * 83 + (S.time * 900) % (VH + 120)) % (VH + 120)) - 60;
        const len = 110 + (i % 4) * 70;
        const x = VW - ((S.time * 1900 + i * 230) % (VW + 460));
        ctx.globalAlpha = 0.14 + (i % 3) * 0.05;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + len, y);
        ctx.stroke();
      }
      ctx.restore();
    }
    if (S.feverFlash > 0) {
      ctx.save();
      ctx.globalAlpha = S.feverFlash * 0.45;
      ctx.fillStyle = '#ffe08a';
      ctx.fillRect(0, 0, VW, VH);
      ctx.restore();
    }
    if (S.hitFlash > 0) {
      ctx.save();
      const g = ctx.createRadialGradient(VW / 2, VH / 2, VH * 0.18, VW / 2, VH / 2, VH * 0.72);
      g.addColorStop(0, 'rgba(255,60,90,0)');
      g.addColorStop(1, 'rgba(255,40,80,' + (0.5 * S.hitFlash) + ')');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, VW, VH);
      ctx.restore();
    }
  }

  function drawBanner() {
    if (S.bannerTimer <= 0) return;
    const t = S.bannerTimer;
    const a = t > 2.0 ? (2.4 - t) / 0.4 : Math.min(1, t / 0.5);
    /* v49: 상단 HUD(미션 칩·파워 줄)와 픽셀도 겹치지 않도록 — HUD 실제 아랫선을 재서 그 아래로 내린다 */
    let yBase = VH * 0.25 + 58;
    if (els.wrap && els.missionRow) {
      const wr = els.wrap.getBoundingClientRect();
      const mr = els.missionRow.parentElement.getBoundingClientRect();
      if (wr.height > 0 && mr.height > 0) {
        const hudBot = (mr.bottom - wr.top) * (VH / wr.height);   // HUD 아랫선(논리 px)
        yBase = Math.max(yBase, hudBot + 10 + 56 + 22 + 16);      // 10 여백 + STAGE 기준선(56) + 글자 높이(22) + 슬라이드인(16)
      }
    }
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, a));
    ctx.textAlign = 'center';
    ctx.translate(VW / 2, yBase - (1 - Math.min(1, (2.4 - t) * 4)) * 16);
    ctx.font = '900 22px "Apple SD Gothic Neo","Noto Sans KR",system-ui,sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,.92)';
    ctx.lineWidth = 5;
    ctx.strokeStyle = 'rgba(30,14,38,.5)';
    ctx.strokeText(S.bannerText, 0, -56);
    ctx.fillText(S.bannerText, 0, -56);
    ctx.font = '900 54px "Apple SD Gothic Neo","Noto Sans KR",system-ui,sans-serif';
    ctx.lineWidth = 9;
    ctx.strokeStyle = 'rgba(30,14,38,.55)';
    ctx.strokeText(S.bannerSub, 0, 10);
    const grd = ctx.createLinearGradient(0, -40, 0, 30);
    grd.addColorStop(0, '#fff');
    grd.addColorStop(1, '#ffd75e');
    ctx.fillStyle = grd;
    ctx.fillText(S.bannerSub, 0, 10);
    ctx.restore();
  }

  function drawVignette() {
    ctx.save();
    const g = ctx.createRadialGradient(VW / 2, VH * 0.45, VH * 0.42, VW / 2, VH * 0.5, VH * 1.1);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, 'rgba(20,10,30,.26)');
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
        give(kind) { takePower({ kind: kind, y: GROUND_Y - 64 }, PLAYER_X + 90); },
        addGem(kind, dx) { gems.push({ x: S.worldX + (dx || 700), y: GROUND_Y - 64, kind: kind, spin: 0, t: 0 }); },
        gems() { return gems; },
        mkFood(dx) { foods.push(makeFood(S.worldX + (dx || 300), GROUND_Y - 42, 0)); },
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
        ground() { return GROUND_Y; },
        vh() { return VH; },
        vw() { return VW; },
        px() { return PLAYER_X; },
        runCycle() { return { fps: RUN_FPS, w: RUN_CYCLE.w, total: RUN_CYCLE.total, frames: RUN_FRAMES }; },
        runFrameAt(p) { return runFrameAt(p); },
        hit() { if (S.scene === 'playing' && !player.dead) hitObstacle({}); },
        tuning() { return { HIT_H, SLIDE_HIT_H, TOP_GAP, SLIDE_TIME, SLIDE_HOLD_MAX, SLIDE_MIN, FAST_DROP_V, JUMP_BUFFER, PLAYER_H }; },
        objs() { return objects; },
        clearObjs() { objects.length = 0; foods.length = 0; },
        mkTop(x, h) {
          const img = IMG[itemSrc(S.stage.top)];
          const hh = h || 96;
          return { kind: 'top', x: x, y: GROUND_Y - TOP_GAP, w: img ? hh * img.width / img.height : 56, h: hh, img: img };
        },
        mkGround(x, h) {
          const img = IMG[itemSrc(S.stage.ground[0])];
          const hh = h || 70;
          return { kind: 'ground', x: x, y: GROUND_Y, w: img ? hh * img.width / img.height : 58, h: hh, img: img };
        },
        push(o) { objects.push(o); },
        span() { return { x: PLAYER_X, half: HIT_W / 2 }; },
        missions() { return S.missions; },
        feverNow() { startFever(); },
        shoe() { S.power.shoe = POWER.shoe.dur; },
        power() { return { shoe: S.power.shoe, magnet: S.power.magnet, shield: S.power.shield, fever: S.feverTimer }; },
        pushShoe(d) { S.power.shoe = Math.max(S.power.shoe, d || POWER.shoe.dur); },
        kill() { if (S.scene === 'playing') gameOver(); },
        paws() { return paws.length; },
        pawCount() { return S.pawCount; },
        missionBonus() { return S.missionBonus; },
        skinList() { return SKINS; },
        pickSkin(id) { save.skin = id; writeSave(); buildShop(); refreshNextSkin(); },
        forceMission(i) {
          const m = S.missions[i];
          if (!m) return;
          if (m.type === 'food') S.foodGot = m.goal;
          else if (m.type === 'fever') S.feverCount = m.goal;
          else if (m.type === 'combo') S.bestCombo = m.goal;
          else if (m.type === 'coins') S.runCoins = Math.max(S.runCoins, m.goal);
        },
        openStep() { return S.openStep; },
        toastText() { return els.toast ? els.toast.textContent : ''; },
        toastOn() { return !!(els.toast && !els.toast.hidden && els.toast.classList.contains('on')); },
        foodList() { return foods.map((f) => ({ x: Math.round(f.x), y: Math.round(f.y) })); },
        objList() { return objects.map((o) => ({ kind: o.kind, x: Math.round(o.x), w: Math.round(o.w) })); },
        pawList() { return paws.map((pw) => ({ x: Math.round(pw.x), y: Math.round(pw.y) })); },
        seconds() { return S.runTime; },
        speed() { return S.speed; },
        scene() { return S.scene; },
        jump() { doJump(); },
        slide() { doSlide(); },
        endSlide() { endSlide(); },
        buffer() { return jumpBuffer; },
        hudText() {
          return {
            goal: els.goalDist ? els.goalDist.textContent : '',
            chip: els.stageChip ? els.stageChip.textContent : '',
            mis: Array.prototype.map.call(els.missionRow.children, (c) => c.textContent + (c.classList.contains('done') ? '*' : '')),
            mult: els.multBadge ? (els.multBadge.hidden ? '' : els.multBadge.textContent) : '',
            fever: els.wrap ? els.wrap.classList.contains('fever') : false,
            powers: Array.prototype.map.call(els.powerRow.querySelectorAll('.pwr'), (b) => ({ id: b.id, hidden: b.hidden }))
          };
        }
      };
    }
  }

  document.addEventListener('pointerdown', () => Sfx.unlock(), { once: true });

  boot();
})();
