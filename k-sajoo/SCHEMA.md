# K-Sajoo engine — API 규격 (v2.0.0)

`engine.js`는 화면과 완전히 분리된 순수 계산 모듈입니다. UI 테마를 바꾸거나 모바일 앱으로 옮겨도
이 파일은 고치지 않습니다. 모든 화면(시안 1·2·3·4)은 아래 **하나의 표준 JSON**만 받아 그립니다.

- 의존성 없음, 전역 `KSajoo` (브라우저) / `module.exports` (Node·번들러)
- 결과에 **한자 필드가 없습니다.** 값은 숫자·코드·ISO 문자열뿐이고, 사람이 읽는 표기는 UI의 i18n이 맡습니다.
- 계산 기준: 태양 겉보기 황경(VSOP87 축약 + 장동 + 광행차)으로 24절기 시각을 구하고,
  IANA 타임존으로 서머타임을 반영한 뒤, 표준시 또는 진태양시(경도 + 균시차)로 시주·일주를 정합니다.
- 음력: 1900~2050년 한국천문연구원(KASI) 음력 표를 연 단위 비트로 담았습니다. `tools/verify_lunar.py`가
  1900~2050년 **모든 음력 날짜와 모든 양력 날짜(110,243건)** 를 KASI 기준 라이브러리와 대조해 0건 불일치를 확인합니다.

## 요청 (Request)

```js
KSajoo.compute({
  birthDate: '1990-04-26',        // 'YYYY-MM-DD' — calendarType에 따라 양력 또는 음력
  birthTime: '14:30',             // 'HH:mm' — timeUnknown 이면 생략 가능
  timeUnknown: false,             // true면 년·월·일 3주(6글자)로 계산
  timezone: 'Asia/Seoul',         // IANA 타임존 (기본 Asia/Seoul)
  longitude: 126.978,             // 출생 국가 대표 경도 (기본 126.978, 대한민국)
  trueSolarTime: true,            // 진태양시 보정 (기본 true)
  calendarType: 'lunar',          // 'solar'(기본) | 'lunar'
  lunarLeap: false,               // calendarType='lunar'일 때 윤달 여부
  gender: 'female',               // 'male' | 'female' — 대운 계산에 사용. 없으면 daeun: null
  jasi: 'midnight',               // 'midnight'(기본, 00시 넘김) | 'classic'(23시 넘김)
  refYear: 2026                   // 심층 풀이의 '올해' (기본: 오늘의 연도)
})
```

| 필드 | 형식 | 기본값 | 설명 |
|---|---|---|---|
| `birthDate` | `YYYY-MM-DD` | — | 생년월일. 양력은 1900~2100년, 음력은 1900~2050년 |
| `birthTime` | `HH:mm` | — | 출생 국가 현지 시각 |
| `timeUnknown` | boolean | `false` | 시간을 모르면 `true` |
| `timezone` | IANA string | `Asia/Seoul` | 서머타임 자동 반영 |
| `longitude` | number | `126.978` | 진태양시 경도 보정 |
| `trueSolarTime` | boolean | `true` | `false`면 표준시(벽시계) 기준 |
| `calendarType` | string | `solar` | `lunar`면 양력으로 바꿔 계산 |
| `lunarLeap` | boolean | `false` | 음력 윤달 입력 |
| `gender` | string | `null` | 대운 방향 결정 |
| `jasi` | string | `midnight` | 자시설 |
| `refYear` | number | 오늘의 연도 | 올해·내년 흐름의 기준 연도 |

## 응답 (Response)

```jsonc
{
  "ok": true,
  "meta": {
    "engine": "k-sajoo-engine", "version": "2.0.0",
    "birthDate": "1990-05-20",                  // 계산에 쓴 양력 날짜
    "inputDate": "1990-04-26",                  // 사용자가 넣은 값 그대로
    "birthTime": "14:30", "timeUnknown": false,
    "calendarType": "lunar",
    "lunar": { "year": 1990, "month": 4, "day": 26, "leap": false, "monthDays": 29 },
    "timezone": "Asia/Seoul", "longitude": 126.978, "trueSolarTime": true,
    "gender": "female", "jasi": "midnight",
    "utc": "1990-05-20T05:30:00.000Z", "kst": "1990-05-20T14:30:00.000Z",
    "offsetMinutes": 540,
    "solarTime": "1990-05-20T14:01",
    "solarCorrectionMinutes": -28.6,
    "sajuYear": 1990, "monthIndex": 4, "refYear": 2026,
    "term": { "angle": 75, "at": "…", "nextAngle": 105, "nextAt": "…", "nearBoundary": false }
  },
  "pillars": { "year": { … }, "month": { … }, "day": { … }, "hour": { … } },
  "fiveElements": { "counts": {}, "percent": {}, "total": 8, "dominant": "fire", "absent": "wood" },
  "dayMaster": { "index": 1, "element": "wood", "yang": false },
  "tenGods": { "byPillar": {}, "counts": {} },
  "daeun": { "forward": true, "startAge": 5, "list": [ … ] },
  "reading": {
    "strength": "weak",                 // 'strong' | 'balanced' | 'weak'
    "strengthScore": 0.25,
    "dominantTenGod": "jeonggwan",
    "monthElement": "fire",
    "resourceElement": "water",         // 인성(나를 낳는 오행)
    "wealthElement": "earth",           // 재성
    "authorityElement": "metal",        // 관성
    "outputElement": "fire",            // 식상
    "yinYang": { "yang": 2, "yin": 6 },
    "yearFlows": [
      { "year": 2026, "stem": 2, "branch": 6, "stemElement": "fire", "branchElement": "fire",
        "tenGod": "sangwan", "relation": "none", "yearRelation": "punish" }
    ],
    "today": {
      "date": "2026-12-10", "dayIndex": 54, "stem": 4, "branch": 6, "element": "earth",
      "tenGod": "jeongjae", "luckyElement": "water", "luckyNumbers": [4, 5]
    }
  }
}
```

### 코드 값

| 필드 | 값 |
|---|---|
| `stem` | `0`~`9` — 갑·을·병·정·무·기·경·신·임·계 |
| `branch` | `0`~`11` — 자·축·인·묘·진·사·오·미·신·유·술·해 |
| `stemElement`, `branchElement` | `wood` `fire` `earth` `metal` `water` |
| `tenGod` | `self` `bigyeon` `geopjae` `siksin` `sangwan` `pyeonjae` `jeongjae` `pyeongwan` `jeonggwan` `pyeonin` `jeongin` |
| `strength` | `strong` `balanced` `weak` |
| 지지 관계 (`relation`) | `combine`(육합) `triad`(삼합) `clash`(충) `punish`(형) `harm`(해) `none` |
| `monthIndex` | `0`(인월) ~ `11`(축월) |
| `error` | `missing_date` `invalid_date` `invalid_time` `out_of_range` `calendar_type_unsupported` `invalid_lunar_date` `lunar_out_of_range` `term_range` |

### 음력 변환 함수 (UI·테스트용)

```js
KSajoo.lunarToSolar(1990, 4, 26, false)   // → { ok, year: 1990, month: 5, day: 20, jdn }
KSajoo.solarToLunar(1990, 5, 20)          // → { year: 1990, month: 4, day: 26, leap: false, jdn }
KSajoo.lunarLeapMonth(2025)               // → 6   (그 해 윤달, 없으면 0)
KSajoo.lunarMonthLength(2025, 6, true)    // → 29
KSajoo.LUNAR_BASE_YEAR / KSajoo.LUNAR_LAST_YEAR   // 1900 / 2050
```

## 궁합 (K-스타 — 자유 입력)

```js
KSajoo.compat(reqA, reqB)   // reqA·reqB는 compute()의 요청과 같은 모양
```

정해진 스타 명단은 없습니다. 화면은 **이름 + 생년월일**을 그대로 받아 `reqB`를 만들고,
상대 생일도 양력·음력·음력 윤달을 고를 수 있습니다(`calendarType`·`lunarLeap`).
시간은 기본이 '모름'(세 기둥)이고, 넣으면 네 기둥으로 계산합니다.
이름은 엔진에 들어가지 않습니다 — 결과 카드에만 쓰는 화면 값입니다.

```jsonc
{
  "ok": true,
  "score": 65,                       // 18~98
  "band": "steady",                  // 'soul' | 'spark' | 'steady' | 'work' | 'friction'
  "breakdown": { "element": 44, "dayMaster": 90, "branch": 52, "tenGod": 88 },
  "reasons": [
    { "code": "daySupport" },
    { "code": "branchHarm", "value": "punish" },
    { "code": "fill", "element": "water", "value": 30 },
    { "code": "gapFill", "element": "earth" }
  ],
  "dayRelation": "generating",
  "branchRelation": "none",
  "stemCombine": false,
  "a": { "birthDate": "…", "dayStem": 1, "dayBranch": 9, "dayElement": "wood", "percent": {…}, … },
  "b": { … }
}
```

점수는 **오행 보완도 38 + 일간 관계 30 + 일지 관계 20 + 십성 관계 12** 로 만듭니다.
두 사람의 오행 비율에서 서로 모자란 만큼을 채워 주는 정도, 일간의 상생·상극·천간합, 일지의 육합·삼합·충·형·해,
그리고 상대 일간이 나에게 어떤 십성인지를 봅니다. 점수는 두 사람의 순서를 바꿔도 같습니다(대칭).
이유 코드는 `stemCombine` `daySupport` `daySame` `dayTension` `branchCombine` `branchClash` `branchHarm`
`fill` `gapFill` 이고, 문장은 `i18n-v2.js`가 만듭니다.

## 화면 표기 원칙

1. 화면에 나가는 이름은 전부 i18n이 만듭니다. 엔진은 이름을 만들지 않습니다.
2. 한국어 화면에는 한자를 쓰지 않습니다. (갑목·자(쥐)·양의 나무처럼 한글만)
3. 일본어·중국어 로케일은 그 언어의 자연스러운 표기를 씁니다.
4. 언어를 더할 때는 `i18n.js` + `i18n-v2.js`에 항목 하나만 추가하면 되고, 엔진은 그대로입니다.

## 테스트

```bash
node test/run.mjs             # Node
python3 test/run_quickjs.py   # Node 없이 (개발용, 319개 검사)
```

브라우저에서는 `test/run.html`을 엽니다. 절기 값은 한국천문연구원(KASI) 달력자료의
2023~2026년 표와 대조하고, 입춘 1분 전/후·경칩 1분 전/후·서머타임·윤년·시간 모름·대운을 확인합니다.
v2에서는 여기에 **음력 설날·추석·윤달 표본, 양음력 왕복, 심층 풀이 코드, 궁합(점수 대칭·이유 코드·
상대 음력·윤달 입력·네 기둥 상대), 11개 언어 키 완비·자리표시자 일치·한국어 한자 0자** 검사를 더했습니다.

`tools/verify_lunar.py` 는 KASI 기준 라이브러리와 1900~2050년 전 날짜를 대조하는 개발용 스크립트입니다.
`tools/shoot_preview.py` 는 390×844 뷰에서 화면을 캡처하고 콘솔 오류 0건을 확인합니다.
