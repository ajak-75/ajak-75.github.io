/* K-Sajoo — i18n-v2.js
   v2에서 더한 화면 문장: 달력 기준(양력·음력), 심층 풀이, K-스타 궁합·2인 궁합.
   i18n.js 뒤에 불러오면 각 언어에 합쳐진다. 화면에 나가는 문장은 여기에만 있다.
   인덱스 규칙은 engine.js·i18n.js와 같다 (stems 0~9, animals 0~11, elements 0~4, tenGods 0~9).
   한국어에는 한자를 쓰지 않는다. */
(function (root) {
  'use strict';
  var I = root.KSAJOO_I18N = root.KSAJOO_I18N || {};

  var V2 = {};

  /* ── 한국어 ─────────────────────────────────────────────── */
  V2.ko = {
    ui: {
      calendarType: '달력 기준',
      calSolar: '양력',
      calLunar: '음력',
      calLunarLeap: '음력 윤달',
      calHint: '음력 생일이면 음력을 고르고, 윤달이면 윤달까지 선택하세요.',
      lunarNote: '음력 {lunar} → 양력 {solar}로 계산했습니다.',
      lunarBirth: '음력 {date}',
      leapAvailable: '{year}년 윤달은 {month}월입니다.',
      leapNone: '이 해에는 윤달이 없습니다.',
      unitYear: '년',
      unitMonth: '월',
      unitDay: '일',
      leapWord: '윤달',
      plainWord: '평달',
      errLunarRange: '음력은 1900년부터 2050년까지 볼 수 있습니다.',
      errLunarDate: '그 음력 날짜는 없습니다. 달력을 확인해 주세요.',
      readingEyebrow: '심층 풀이',
      readingTitle: '타고난 결, 앞으로의 흐름',
      readingLead: '네 기둥과 오행에서 읽은 성격·재물·인연, 그리고 올해와 내년의 흐름입니다.',
      traitLabel: '타고난 성격·기질',
      strengthLabel: '기운의 세기',
      strengthStrong: '기운이 단단한 편',
      strengthBalanced: '기운이 고른 편',
      strengthWeak: '기운이 여린 편',
      wealthLabel: '재물·사업운',
      relationLabel: '연애·가족·인연',
      flowLabel: '{y1}년 · {y2}년 흐름',
      flowLine: '{year}년 {ganzhi} — {tenGod}의 해',
      dailyLabel: '오늘의 한 수',
      dailyColor: '행운의 색',
      dailyNumbers: '행운의 숫자',
      dailyAdvice: '오늘의 조언',
      dailyToday: '오늘은 {date}, {tenGod}의 날입니다',
      chemiEyebrow: 'K-스타 궁합',
      chemiTitle: '나와 이 사람의 케미',
      chemiLead: '좋아하는 스타, 연인, 친구 — 이름과 생년월일을 넣으면 케미 지수를 계산합니다.',
      chemiPartnerName: '이름',
      chemiPartnerDate: '생년월일',
      chemiNamePlaceholder: '예: 아이유, 차은우, 내 최애 스타',
      chemiHint: '이름과 생년월일만 알면 됩니다. 시간을 몰라도 세 기둥으로 계산합니다.',
      errChemiName: '궁합을 볼 상대의 이름을 넣어 주세요.',
      chemiPartnerTime: '상대 태어난 시간',
      chemiPartnerUnknown: '시간을 몰라요',
      chemiSubmit: '궁합 보기',
      chemiScore: '케미 지수',
      chemiReasons: '어울리는 이유',
      chemiLine: '한 줄 케미',
      chemiSave: '궁합 카드 저장 (PNG)',
      chemiChange: '다른 상대 보기',
      chemiMe: '나',
      chemiBreakdown: '점수 구성',
      bdElement: '오행 보완',
      bdDayMaster: '일간 케미',
      bdBranch: '일지 케미',
      bdTenGod: '십성 케미',
      chemiNeedChart: '내 명식을 먼저 보면 궁합을 볼 수 있습니다.',
      chemiDisclaimer: '궁합은 두 사람의 명식을 재미로 견주는 문화적 해석입니다.',
      chemiScoreOf: '{score}점'
    },
    terms: {
      relation: { combine: '육합', triad: '삼합', clash: '충', punish: '형', harm: '해', none: '무관' }
    },
    deep: {
      traits: [
        '곧게 뻗으려는 마음이 먼저 움직입니다. 목표가 서면 비탈도 길로 만들어 걷고, 남이 흔들릴 때 기준을 잡아 줍니다. 다만 한 번 꺾이면 회복이 늦으니, 휘어질 줄 아는 유연함이 약이 됩니다.',
        '부드럽게 감아 오르다 결국 닿는 사람입니다. 눈치가 빠르고 분위기를 읽어 사람들 사이를 잇습니다. 싫은 소리를 삼키다 속으로 곪지 않도록, 한 번은 정면으로 말해 보세요.',
        '한낮의 해처럼 환하게 드러내는 사람입니다. 분위기를 밝히고 사람을 불러 모으며, 숨기기보다 나누는 쪽을 택합니다. 연료가 떨어지는 순간을 알아채고 쉬어야 오래 빛납니다.',
        '촛불처럼 가까운 곳을 따뜻하게 비추는 사람입니다. 한 사람에게 깊고 섬세하며, 말보다 눈빛으로 마음을 읽습니다. 혼자 다 태우지 말고 손을 내미는 연습이 필요합니다.',
        '산처럼 한자리를 지키는 사람입니다. 흔들리지 않는 중심으로 사람과 일을 받아 내고, 약속을 오래 기억합니다. 고집이 되지 않도록 가끔 자리를 옮겨 보세요.',
        '기름진 밭처럼 키워 내는 사람입니다. 돌보고 챙기는 손이 빨라 주변이 편해지고, 실무에서 강합니다. 남의 몫까지 떠안지 않도록 경계를 그어 두면 더 오래 갑니다.',
        '단단한 쇠처럼 결단이 빠른 사람입니다. 군더더기를 덜어 내고 기준을 세우며, 한번 정하면 밀고 나갑니다. 날이 서면 사람이 다칠 수 있으니 말끝을 한 번 더 다듬으세요.',
        '보석처럼 결을 다듬는 사람입니다. 감각이 예리해 미세한 차이를 알아채고, 완성도를 끝까지 올립니다. 스스로에게 엄격한 만큼 나를 칭찬해 주는 연습이 필요합니다.',
        '큰 강처럼 넓게 흐르는 사람입니다. 생각이 깊고 스케일이 크며, 막히면 돌아갈 길을 압니다. 흐르기만 하면 방향을 잃으니 댐을 하나 두고 집중하세요.',
        '이슬비처럼 조용히 스며드는 사람입니다. 섬세한 관찰과 직관으로 마음을 알아채고, 오래 곁을 지킵니다. 안으로만 스며들지 말고 원하는 것을 소리 내어 말해 보세요.'
      ],
      strength: {
        strong: '기운이 단단합니다. 밀어붙이는 힘이 크니, 쉬는 시간을 일정에 먼저 넣어 두면 오래 갑니다.',
        balanced: '기운이 고르게 서 있습니다. 어느 한쪽에 치우치지 않아 어떤 판에도 적응이 빠릅니다.',
        weak: '기운이 여립니다. 혼자 다 짊어지기보다 사람과 도구를 곁에 두고, 작게 시작해 쌓는 방식이 맞습니다.'
      },
      wealth: [
        '재물은 키워서 버는 쪽입니다. 사람을 길러 주고 콘텐츠·교육·유통처럼 시간이 자산이 되는 일에서 돈이 붙습니다. 한 번에 크게 벌기보다 거두는 주기를 정해 두면 새지 않습니다.',
        '재물은 드러내서 버는 쪽입니다. 이름과 평판이 곧 매출이라 보이고 말하는 일에서 돈이 모입니다. 기세가 오를 때 벌어 두고, 흥분한 결제와 지출은 하루 미루세요.',
        '재물은 쌓아서 버는 쪽입니다. 부동산·실물처럼 손에 잡히는 자산에서 돈이 남습니다. 사람 좋아 마구 빌려주는 지출이 새는 구멍이니 선을 정해 두세요.',
        '재물은 정리해서 버는 쪽입니다. 기준과 절차를 세우면 이익이 남고, 숫자가 보이는 일에 강합니다. 사람을 값으로만 재지 않도록 관계에도 여유를 두세요.',
        '재물은 흐르게 해서 버는 쪽입니다. 정보와 흐름을 읽어 옮기는 일, 여러 길이 동시에 열리는 일에서 돈이 모입니다. 들어온 만큼 새는 곳을 막는 장부가 필요합니다.'
      ],
      wealthNote: {
        none: '다만 재물 별이 비어 있어, 돈은 버는 힘보다 지키는 습관에서 갈립니다. 통장을 나누고 자동이체 날짜를 정해 두세요.',
        many: '재물 별이 여럿이라 돈이 오가는 통로가 많습니다. 여러 곳에서 들어오는 대신 관리가 흩어지기 쉬우니 큰 통장 하나를 중심에 두세요.'
      },
      relation: [
        '인연은 함께 자라는 사람에게 열립니다. 나를 존중하면서 같은 방향을 보는 사람, 말보다 꾸준함을 보여 주는 사람과 오래갑니다. 지나친 간섭은 관계를 비틀어요.',
        '인연은 나를 밝혀 주는 사람에게 열립니다. 솔직한 표현을 반가워하는 사람, 함께 있으면 표정이 밝아지는 사람이 맞습니다. 열기가 식는 순간이 와도 주기적으로 새 불씨를 넣으면 됩니다.',
        '인연은 기대도 되는 사람에게 열립니다. 약속을 지키고 밥 한 끼를 챙기는 다정함에 마음이 열리고, 가족과 가까운 사이를 오래 돌봅니다. 다만 참는 것을 사랑으로 착각하지 마세요.',
        '인연은 예의를 지키는 사람에게 열립니다. 말과 행동이 일치하고 선을 지켜 주는 사람이 편안합니다. 서운한 것을 쌓아 두면 어느 날 한 번에 터지니 그날 말하세요.',
        '인연은 깊이를 알아봐 주는 사람에게 열립니다. 말없이도 흐름을 함께 읽는 사람, 내 시간을 존중하는 사람과 오래갑니다. 생각을 너무 오래 담아 두면 상대는 문이 닫힌 줄 압니다.'
      ],
      relationNote: {
        none: '나를 세워 주는 별이 드물어 스스로 결정하는 힘이 큽니다. 관계에서 정해 주기만 기다리지 말고 먼저 청하면 훨씬 편해집니다.',
        many: '나를 세우는 별이 여러 개라 사람과의 약속이 삶을 크게 좌우합니다. 모두의 기대에 맞추다 내 몫을 잃지 않도록 거절하는 문장을 하나 준비해 두세요.'
      },
      flow: [
        '내 힘으로 밀고 나가는 해입니다. 동업보다 단독 결정, 새 시작에 유리하지만 독단은 금물입니다.',
        '경쟁과 지출이 늘어나는 해입니다. 돈 나갈 구멍을 먼저 막고, 사람과의 이해관계는 문서로 남기세요.',
        '재능이 돈이 되는 해입니다. 만들고 표현하는 일을 늘리면 길이 열리고, 몸을 혹사하지 않는 선에서 하세요.',
        '말과 재주가 드러나는 해입니다. 창작·홍보·강의에 강하지만 윗사람과의 말실수를 조심하세요.',
        '뜻밖의 돈과 기회가 오가는 해입니다. 크게 걸기보다 여러 판을 얇게 깔아 두면 한 곳에서 터집니다.',
        '착실히 쌓이는 해입니다. 월급·계약·저축처럼 정해진 돈이 강하고, 결혼이나 매매 같은 큰 결정에 좋습니다.',
        '압박과 변화가 함께 오는 해입니다. 힘으로 밀기보다 판을 바꾸면 오히려 크게 성장합니다.',
        '자리가 잡히는 해입니다. 승진·임명·공식 절차에 유리하고, 규칙을 지키는 사람이 이깁니다.',
        '새로운 공부와 도구가 들어오는 해입니다. 배움·자격·이사에 좋지만 생각이 많아 실행이 늦어지기 쉽습니다.',
        '돌봄과 후원이 들어오는 해입니다. 윗사람과 가족의 도움을 받고, 문서·계약·공부가 잘 풀립니다.'
      ],
      flowRelation: {
        combine: '일지와 맞물리는 해라 사람 인연과 협업이 부드럽게 풀립니다.',
        clash: '일지와 부딪히는 해라 이사·이직·관계의 변화가 생기기 쉽습니다. 서두르지 말고 확인하며 가세요.',
        harm: '일지와 어긋나는 해라 말과 서류에서 작은 마찰이 생깁니다. 계약서를 두 번 읽으세요.',
        none: '일지와 특별한 마찰이 없는 해라 내 속도대로 가면 됩니다.'
      },
      daily: [
        '오늘은 내 페이스가 잘 맞습니다. 미뤄 둔 내 일 하나를 먼저 끝내 보세요.',
        '오늘은 지출과 경쟁이 붙기 쉽습니다. 지갑을 한 번 더 확인하고 비교보다 정리에 집중하세요.',
        '오늘은 만들고 말하기 좋은 날입니다. 아이디어를 하나 적어 두면 곧 돈이 됩니다.',
        '오늘은 말이 빨라지는 날입니다. 보내기 전에 한 번 더 읽고, 창작에는 마음껏 쓰세요.',
        '오늘은 예상 밖의 돈과 인연이 스칩니다. 작게 시도하고 크게 걸지 마세요.',
        '오늘은 숫자와 약속에 강한 날입니다. 정산·저축·계약을 오늘 처리하면 깔끔합니다.',
        '오늘은 압박이 들어오는 날입니다. 맞서기보다 순서를 바꾸면 숨이 트입니다.',
        '오늘은 공적인 일에 유리한 날입니다. 미뤄 둔 신고·서류·연락을 끝내세요.',
        '오늘은 배움이 잘 들어오는 날입니다. 모르던 것을 하나 물어보면 길이 열립니다.',
        '오늘은 도움을 받기 좋은 날입니다. 혼자 붙들지 말고 사람에게 물어보세요.'
      ],
      colors: ['연둣빛 · 청록', '붉은 주홍', '노란 황토', '흰색 · 은빛', '남색 · 검정']
    },
    chemi: {
      band: {
        soul: '말하지 않아도 통하는 사이 — 오래 곁에 두고 싶은 인연입니다.',
        spark: '부딪히면서도 자꾸 끌리는 사이 — 서로에게 새로운 자극입니다.',
        steady: '편안하게 오래 가는 사이 — 큰 사건보다 매일이 쌓입니다.',
        work: '다른 점이 많은 사이 — 역할을 나누면 좋은 동료가 됩니다.',
        friction: '온도 차가 큰 사이 — 가까워질수록 서로의 속도를 존중해야 합니다.'
      },
      reason: {
        stemCombine: '일간끼리 천간합({a}·{b})이라 처음부터 끌림이 강합니다.',
        daySupport: '일간이 서로를 낳아 주는 관계라 함께 있으면 기운이 채워집니다.',
        daySame: '같은 기운의 일간이라 말이 통하고 속도를 맞추기 쉽습니다.',
        dayTension: '일간이 서로를 누르는 관계라 가까울수록 역할과 경계를 정해야 합니다.',
        branchCombine: '일지가 {relation}로 맺어져 생활 리듬이 잘 맞습니다.',
        branchClash: '일지가 서로 부딪혀 생활 습관에서 부딪히기 쉽습니다.',
        branchHarm: '일지에 형·해가 있어 말이 앞서면 상처가 남기 쉽습니다.',
        fill: '상대의 {element} 기운이 내게 모자란 곳을 {value}만큼 채워 줍니다.',
        gapFill: '내게 없는 {element} 기운을 상대가 가지고 있어 균형이 잡힙니다.'
      }
    }
  };

  /* ── English ────────────────────────────────────────────── */
  V2.en = {
    ui: {
      calendarType: 'Calendar',
      calSolar: 'Solar',
      calLunar: 'Lunar',
      calLunarLeap: 'Lunar leap',
      calHint: 'Choose lunar if that is how your birthday is kept, and tick the leap month if it applies.',
      lunarNote: 'Your lunar date {lunar} was converted to {solar} for the chart.',
      lunarBirth: 'Lunar {date}',
      leapAvailable: 'The leap month of {year} is month {month}.',
      leapNone: 'This year has no leap month.',
      unitYear: '',
      unitMonth: '',
      unitDay: '',
      leapWord: 'leap',
      plainWord: 'regular',
      errLunarRange: 'Lunar dates are available from 1900 to 2050.',
      errLunarDate: 'That lunar date does not exist — please check the calendar.',
      readingEyebrow: 'IN DEPTH',
      readingTitle: 'The grain you were born with, the road ahead',
      readingLead: 'Character, money, relationships and the current year, read from your four pillars and five elements.',
      traitLabel: 'Character and temperament',
      strengthLabel: 'Strength of your energy',
      strengthStrong: 'Your energy is firm',
      strengthBalanced: 'Your energy is even',
      strengthWeak: 'Your energy is delicate',
      wealthLabel: 'Money and work',
      relationLabel: 'Love, family, bonds',
      flowLabel: 'The flow of {y1} and {y2}',
      flowLine: '{year} · {ganzhi} — a year of {tenGod}',
      dailyLabel: 'Today’s one move',
      dailyColor: 'Lucky colour',
      dailyNumbers: 'Lucky numbers',
      dailyAdvice: 'Today’s advice',
      dailyToday: 'Today, {date}, carries {tenGod}',
      chemiEyebrow: 'K-STAR CHEMISTRY',
      chemiTitle: 'Your chemistry with this person',
      chemiLead: 'A favourite star, a partner, a friend — put in a name and a birth date and the chemistry score is worked out.',
      chemiPartnerName: 'Name',
      chemiPartnerDate: 'Date of birth',
      chemiNamePlaceholder: 'e.g. IU, Cha Eun-woo, my favourite star',
      chemiHint: 'A name and a birth date are all you need. Without a birth time it is read on three pillars.',
      errChemiName: 'Please enter the name of the person to compare.',
      chemiPartnerTime: 'Their time of birth',
      chemiPartnerUnknown: 'I don’t know the time',
      chemiSubmit: 'Read the chemistry',
      chemiScore: 'Chemistry',
      chemiReasons: 'Why you fit',
      chemiLine: 'One-line chemistry',
      chemiSave: 'Save chemistry card (PNG)',
      chemiChange: 'Compare someone else',
      chemiMe: 'You',
      chemiBreakdown: 'How the score is made',
      bdElement: 'Elements fill',
      bdDayMaster: 'Day Masters',
      bdBranch: 'Day branches',
      bdTenGod: 'Ten Gods',
      chemiNeedChart: 'Read your own chart first, then the chemistry opens.',
      chemiDisclaimer: 'Chemistry is a cultural reading that sets two charts side by side, for enjoyment.',
      chemiScoreOf: '{score}'
    },
    terms: {
      relation: { combine: 'harmonious pair', triad: 'triangle of support', clash: 'clash', punish: 'friction', harm: 'mismatch', none: 'no direct link' }
    },
    deep: {
      traits: [
        'Something in you wants to grow straight up. Once a goal is set you turn slopes into roads, and you give others a standard to hold when they waver. You recover slowly from being bent, so learning to flex is your medicine.',
        'You climb by winding softly, and you still arrive. You read a room quickly and stitch people together. Speak one difficult thing out loud before it hardens inside you.',
        'You show things plainly, like the midday sun. You brighten a room and gather people, and you would rather share than hide. You last longer when you notice the fuel running low and rest.',
        'You warm what is close, like a candle. You go deep with one person, notice what words leave out, and read faces well. Practise reaching out instead of burning down alone.',
        'You hold your ground like a mountain. People and work settle on your centre, and you remember promises for years. Move your seat now and then so steadiness does not turn into stubbornness.',
        'You grow things like a rich field. Your hands are quick to look after people, which puts everyone at ease, and you are strong in practical work. Draw a boundary so you are not carrying other people’s share.',
        'You decide fast, like hard metal. You strip out the extra, set the standard, and once decided you push it through. Sharpen the last word too — a keen edge can cut people.',
        'You refine the grain, like a jewel. Your senses are sharp enough to catch small differences, and you take quality all the way. Be as generous with praise for yourself as you are strict.',
        'You flow wide, like a great river. Your thinking runs deep and large, and when blocked you find the way around. Put one dam in place so flowing does not become drifting.',
        'You seep in quietly, like fine rain. Careful observation and intuition tell you what people feel, and you stay for a long time. Say what you want out loud instead of only soaking inward.'
      ],
      strength: {
        strong: 'Your energy is firm. You can push hard, so put the rest days on the calendar first and you will go far.',
        balanced: 'Your energy stands evenly. You lean nowhere in particular, so you adapt quickly to any table you sit at.',
        weak: 'Your energy is delicate. Rather than carrying everything alone, keep people and tools close and build in small steps.'
      },
      wealth: [
        'Money comes from growing things. You earn where time becomes an asset — teaching, content, distribution, raising people. Set a harvest cycle instead of aiming for one big strike.',
        'Money comes from being seen. Your name and reputation are the revenue, so work that shows and speaks pays you. Bank it while the momentum is up, and hold an excited purchase for a day.',
        'Money comes from what accumulates. Property and tangible assets keep the value. Lending generously to people is your leak — draw the line in advance.',
        'Money comes from order. Set the rule and the process and profit stays, and you are strong where numbers are visible. Leave room in relationships so people never become only a price.',
        'Money comes from flow. You earn by reading movement and moving information, and by keeping several routes open at once. You need a ledger that blocks the leaks as fast as money enters.'
      ],
      wealthNote: {
        none: 'Your wealth star is empty, so money is decided less by earning power than by keeping habits. Split the accounts and fix the automatic transfer dates.',
        many: 'Several wealth stars mean many channels. Money arrives from many sides, but so does scattered management — keep one main account at the centre.'
      },
      relation: [
        'Bonds open with people who grow alongside you. You stay with those who respect you, look the same way, and show up steadily rather than talk. Too much steering twists the relation.',
        'Bonds open with people who light you up. You fit those who welcome plain speech and whose face brightens when you arrive. When the heat drops, add a new spark rather than fear it.',
        'Bonds open with people you can lean on. You warm to kept promises and a meal remembered, and you look after family for a long time. Do not mistake endurance for love.',
        'Bonds open with people who keep their manners. You are at ease with those whose words match their acts and who respect the line. Say the small hurt on the day, before it collects.',
        'Bonds open with people who see your depth. You stay with those who read the current without words and respect your time. Keep thoughts sealed too long and the other side reads a closed door.'
      ],
      relationNote: {
        none: 'The star that steadies you is rare here, so you decide for yourself. Rather than waiting to be chosen, ask first and the relation gets much easier.',
        many: 'Several steadying stars mean commitments shape your life strongly. Keep one sentence of refusal ready so you do not lose your share while meeting everyone’s expectations.'
      },
      flow: [
        'A year to push with your own strength. Solo decisions and new starts go well; do not go it alone without telling anyone.',
        'A year of competition and spending. Plug the leaks first, and put agreements with people in writing.',
        'A year when talent turns into money. Make and express more, without driving your body past its limit.',
        'A year when words and craft show. You are strong in creation, promotion and teaching — watch what you say upward.',
        'A year of unexpected money and chances. Rather than one big bet, lay several thin bets and one of them breaks open.',
        'A year that quietly accumulates. Salary, contracts and savings are strong, and it suits big decisions like marriage or a purchase.',
        'A year of pressure and change together. Push less and change the board instead — the growth is larger.',
        'A year when position settles. Promotion, appointment and official process favour you; the rule-keeper wins.',
        'A year of new study and tools. Good for learning, licences and moving house, though too much thinking delays action.',
        'A year of care and support arriving. Help comes from seniors and family, and papers, contracts and study go well.'
      ],
      flowRelation: {
        combine: 'The year links with your day branch, so bonds and cooperation run smoothly.',
        clash: 'The year meets your day branch head-on, so moves, job changes and relationship shifts are likely. Check twice, hurry never.',
        harm: 'The year sits at an angle to your day branch, bringing small friction in words and papers. Read the contract twice.',
        none: 'No particular friction with your day branch — go at your own pace.'
      },
      daily: [
        'Today suits your own pace. Finish one thing you put off for yourself.',
        'Spending and competition attach easily today. Check the wallet again and tidy rather than compare.',
        'A good day to make and to speak. Write one idea down; it turns into money soon.',
        'Words come fast today. Read once more before sending, and spend the speed on creating.',
        'Unexpected money and meetings skim past today. Try small, bet nothing large.',
        'Numbers and promises are strong today. Settle accounts, savings and contracts now and it stays clean.',
        'Pressure arrives today. Change the order of things rather than pushing back, and you can breathe.',
        'Official matters favour you today. Finish the filing, the paperwork and the call you postponed.',
        'Learning lands well today. Ask about one thing you did not know and a door opens.',
        'A good day to receive help. Do not hold it alone — ask someone.'
      ],
      colors: ['Sprout green · teal', 'Vermilion red', 'Yellow ochre', 'White · silver', 'Indigo · black']
    },
    chemi: {
      band: {
        soul: 'Understood without a word — a bond you want to keep near for a long time.',
        spark: 'You collide and keep drawing closer — a new stimulus for each other.',
        steady: 'Comfortable and long-lasting — built by ordinary days rather than big events.',
        work: 'Very different people — divide the roles and you become fine colleagues.',
        friction: 'Different temperatures — the closer you get, the more each pace must be respected.'
      },
      reason: {
        stemCombine: 'Your Day Masters form a heavenly pair ({a}·{b}), so the pull is strong from the start.',
        daySupport: 'Your Day Masters feed each other, so being together fills your energy.',
        daySame: 'Day Masters of the same element — words land and paces align easily.',
        dayTension: 'Your Day Masters press against each other, so roles and boundaries matter more as you get closer.',
        branchCombine: 'Your day branches form a {relation}, so daily rhythms fit well.',
        branchClash: 'Your day branches clash, so habits of daily life are where you bump.',
        branchHarm: 'Your day branches carry friction, so fast words leave marks.',
        fill: 'Their {element} energy fills the gap on your side by {value}.',
        gapFill: 'They carry the {element} your chart lacks, which brings you into balance.'
      }
    }
  };

  /* ── 日本語 ──────────────────────────────────────────────── */
  V2.ja = {
    ui: {
      calendarType: '暦の基準',
      calSolar: '新暦',
      calLunar: '旧暦',
      calLunarLeap: '旧暦 閏月',
      calHint: '旧暦の誕生日なら旧暦を選び、閏月なら閏月まで選んでください。',
      lunarNote: '旧暦 {lunar} を新暦 {solar} に直して計算しました。',
      lunarBirth: '旧暦 {date}',
      leapAvailable: '{year}年の閏月は{month}月です。',
      leapNone: 'この年には閏月がありません。',
      unitYear: '年',
      unitMonth: '月',
      unitDay: '日',
      leapWord: '閏月',
      plainWord: '平月',
      errLunarRange: '旧暦は1900年から2050年まで見られます。',
      errLunarDate: 'その旧暦の日付はありません。暦を確認してください。',
      readingEyebrow: '深読み',
      readingTitle: '生まれ持った質と、これからの流れ',
      readingLead: '四柱と五行から読む性格・財・縁、そして今年と来年の流れです。',
      traitLabel: '生まれ持った性格・気質',
      strengthLabel: '気の強さ',
      strengthStrong: '気がしっかりしている方',
      strengthBalanced: '気が均している方',
      strengthWeak: '気が繊細な方',
      wealthLabel: '財運・仕事運',
      relationLabel: '恋愛・家族・ご縁',
      flowLabel: '{y1}年・{y2}年の流れ',
      flowLine: '{year}年 {ganzhi} — {tenGod}の年',
      dailyLabel: '今日の一手',
      dailyColor: 'ラッキーカラー',
      dailyNumbers: 'ラッキーナンバー',
      dailyAdvice: '今日の助言',
      dailyToday: '今日 {date} は {tenGod}の日',
      chemiEyebrow: 'Kスター相性',
      chemiTitle: '私とこの人のケミ',
      chemiLead: '好きなスター、恋人、友だち — 名前と生年月日を入れるとケミ指数を出します。',
      chemiPartnerName: '名前',
      chemiPartnerDate: '生年月日',
      chemiNamePlaceholder: '例：IU、チャ・ウヌ、推しのスター',
      chemiHint: '名前と生年月日だけで大丈夫です。時間が分からなくても三柱で読みます。',
      errChemiName: '相性を見る相手の名前を入れてください。',
      chemiPartnerTime: '相手の出生時刻',
      chemiPartnerUnknown: '時間が分からない',
      chemiSubmit: '相性を見る',
      chemiScore: 'ケミ指数',
      chemiReasons: '惹かれ合う理由',
      chemiLine: 'ひとことケミ',
      chemiSave: '相性カードを保存（PNG）',
      chemiChange: '別の人と比べる',
      chemiMe: '私',
      chemiBreakdown: '点数の内訳',
      bdElement: '五行の補い',
      bdDayMaster: '日干ケミ',
      bdBranch: '日支ケミ',
      bdTenGod: '通変星ケミ',
      chemiNeedChart: '先に自分の命式を見ると相性が開きます。',
      chemiDisclaimer: '相性は二人の命式を並べて楽しむ文化的な読み解きです。',
      chemiScoreOf: '{score}点'
    },
    terms: {
      relation: { combine: '六合', triad: '三合', clash: '冲', punish: '刑', harm: '害', none: '直接の関係なし' }
    },
    deep: {
      traits: [
        'まっすぐ伸びようとする心が先に動きます。目標が決まれば坂も道に変えて歩き、人が揺らぐとき基準を示します。ただ一度折れると戻りが遅いので、しなやかさが薬になります。',
        '柔らかく絡みながら、最後には届く人です。空気を読むのが速く、人の間をつなぎます。言いにくいことを飲み込んで内側で腐らせないよう、一度は正面から伝えてみましょう。',
        '真昼の太陽のように明るく差し出す人です。場を明るくし人を集め、隠すより分ける方を選びます。燃料が切れる瞬間に気づいて休むと、長く輝けます。',
        'ろうそくのように近くを温める人です。一人に深く繊細で、言葉より目線で心を読みます。一人で燃え尽きず、手を差し出す練習が必要です。',
        '山のように一つの場所を守る人です。揺れない中心で人と仕事を受け止め、約束を長く覚えています。頑固にならないよう、ときどき席を移してみましょう。',
        '肥えた畑のように育てる人です。世話の手が速く周りが楽になり、実務に強い。人の分まで抱え込まないよう線を引くと、長く続きます。',
        '硬い鉄のように決断が速い人です。余分を削り基準を立て、一度決めたら押し進めます。刃が立つと人が傷つくので、語尾をもう一度整えましょう。',
        '宝石のように質を磨く人です。感覚が鋭く微差に気づき、完成度を最後まで上げます。自分に厳しい分、自分を褒める練習も必要です。',
        '大きな川のように広く流れる人です。思考が深く規模が大きく、詰まれば回る道を知っています。流れっぱなしでは向きを失うので、ダムを一つ置いて集中しましょう。',
        '霧雨のように静かに染みる人です。繊細な観察と直感で心を察し、長くそばにいます。内側にだけ染み込まず、望みを声に出してみましょう。'
      ],
      strength: {
        strong: '気がしっかりしています。押し進める力が大きいので、休む時間を先に予定に入れると長く続きます。',
        balanced: '気が均しています。どちらにも寄らないので、どんな場にも早くなじめます。',
        weak: '気が繊細です。一人で抱えず人と道具をそばに置き、小さく始めて積む進め方が合っています。'
      },
      wealth: [
        '財は「育てて得る」側です。人を育て、コンテンツ・教育・流通のように時間が資産になる仕事でお金がつきます。一度に大きく稼ぐより、収穫の周期を決めると漏れません。',
        '財は「見せて得る」側です。名前と評判がそのまま売上になり、見せて語る仕事でお金が集まります。勢いがあるうちに貯え、興奮した支払いは一日延ばしましょう。',
        '財は「積んで得る」側です。不動産や実物のように手に残る資産でお金が残ります。人が好きで気前よく貸す支出が漏れ口なので、線を決めておきましょう。',
        '財は「整えて得る」側です。基準と手順を決めると利益が残り、数字が見える仕事に強い。人を値段だけで測らないよう、関係にも余白を。',
        '財は「流して得る」側です。情報と流れを読んで移す仕事、複数の道が同時に開く仕事でお金が集まります。入った分だけ漏れを塞ぐ帳簿が必要です。'
      ],
      wealthNote: {
        none: 'ただし財の星が空いているので、お金は稼ぐ力より守る習慣で分かれます。口座を分け、自動振替の日を決めておきましょう。',
        many: '財の星が複数あり、お金の通り道が多いです。あちこちから入る代わりに管理が散らばりやすいので、大きな口座を一つ中心に。'
      },
      relation: [
        '縁は一緒に育つ人に開きます。私を尊重し同じ方向を見る人、言葉より続ける姿を見せる人と長く続きます。過度な干渉は関係をねじります。',
        '縁は私を照らす人に開きます。率直な表現を歓迎する人、一緒にいると表情が明るくなる人が合います。熱が冷める瞬間が来ても、定期的に新しい火を入れれば大丈夫。',
        '縁は頼れる人に開きます。約束を守り食事を気にかける優しさに心が開き、家族や近い間柄を長く世話します。ただ我慢を愛と取り違えないで。',
        '縁は礼を守る人に開きます。言葉と行いが一致し線を守ってくれる人が楽です。不満を溜めるとある日一度に爆発するので、その日のうちに伝えましょう。',
        '縁は深さを見てくれる人に開きます。無言でも流れを一緒に読む人、私の時間を尊重する人と長く続きます。考えを長く閉じ込めると、相手は扉が閉じたと思います。'
      ],
      relationNote: {
        none: '私を支える星が少なく自分で決める力が大きいです。決めてもらうのを待たず、先に頼むとぐっと楽になります。',
        many: '支えてくれる星が複数あり、人との約束が人生を大きく左右します。全員の期待に合わせて自分の分を失わないよう、断る一言を用意しておきましょう。'
      },
      flow: [
        '自分の力で押し進める年です。共同より単独の決断、新しい始まりに有利ですが、独断は禁物です。',
        '競争と出費が増える年です。お金の漏れ口を先に塞ぎ、人との利害は文書に残しましょう。',
        '才能がお金になる年です。作り表現する仕事を増やすと道が開きます。体を酷使しない範囲で。',
        '言葉と技が表に出る年です。創作・広報・講義に強いが、目上の人への失言に注意。',
        '思いがけないお金と機会が行き交う年です。大きく賭けるより、複数の場に薄く張ると一つで当たります。',
        '着実に積み上がる年です。給与・契約・貯蓄のような決まったお金が強く、結婚や売買の大きな決断に向きます。',
        '圧力と変化が一緒に来る年です。力で押すより場を変えると、むしろ大きく成長します。',
        '立場が定まる年です。昇進・任命・公式な手続きに有利で、規則を守る人が勝ちます。',
        '新しい学びと道具が入る年です。学習・資格・引っ越しに良いが、考えすぎて実行が遅れがち。',
        '世話と後援が入る年です。目上や家族の助けを受け、書類・契約・勉強がよく進みます。'
      ],
      flowRelation: {
        combine: '日支とかみ合う年なので、人との縁や協働が滑らかに進みます。',
        clash: '日支とぶつかる年なので、引っ越し・転職・関係の変化が起きやすい。急がず確かめながら。',
        harm: '日支とずれる年なので、言葉と書類で小さな摩擦が起きます。契約書は二度読みましょう。',
        none: '日支と特別な摩擦のない年なので、自分のペースで進めば大丈夫です。'
      },
      daily: [
        '今日は自分のペースがよく合います。後回しにした自分の用事を一つ先に終えましょう。',
        '今日は出費と競争がつきやすい。財布をもう一度確かめ、比べるより片づけに集中を。',
        '今日は作り話すのに良い日です。アイデアを一つ書き留めると、やがてお金になります。',
        '今日は言葉が速くなる日です。送る前にもう一度読み、創作には存分に使ってください。',
        '今日は思いがけないお金と縁がかすめます。小さく試して、大きく賭けないで。',
        '今日は数字と約束に強い日です。精算・貯蓄・契約を今日済ませるとすっきりします。',
        '今日は圧力が入る日です。向き合うより順番を変えると息が通ります。',
        '今日は公的なことに有利な日です。後回しの届け出・書類・連絡を終えましょう。',
        '今日は学びがよく入る日です。知らなかったことを一つ尋ねると道が開けます。',
        '今日は助けを受けるのに良い日です。一人で抱えず人に聞いてみましょう。'
      ],
      colors: ['若草色・青緑', '朱色', '黄土色', '白・銀', '藍・黒']
    },
    chemi: {
      band: {
        soul: '言葉がなくても通じる間柄 — 長くそばに置きたい縁です。',
        spark: 'ぶつかりながらも惹かれ合う間柄 — 互いに新しい刺激です。',
        steady: '心地よく長く続く間柄 — 大きな出来事より毎日が積み重なります。',
        work: '違いの多い間柄 — 役割を分けると良い仲間になります。',
        friction: '温度差の大きい間柄 — 近づくほど互いの速度を尊重する必要があります。'
      },
      reason: {
        stemCombine: '日干どうしが天干合（{a}・{b}）なので、最初から引きが強いです。',
        daySupport: '日干が互いを生む関係なので、一緒にいると気が満たされます。',
        daySame: '同じ気の日干なので、話が通じ速度を合わせやすいです。',
        dayTension: '日干が互いを押す関係なので、近づくほど役割と境界を決める必要があります。',
        branchCombine: '日支が{relation}で結ばれ、生活のリズムがよく合います。',
        branchClash: '日支がぶつかり、生活習慣で衝突しやすいです。',
        branchHarm: '日支に刑・害があり、言葉が先に出ると傷が残りやすいです。',
        fill: '相手の{element}の気が、私に足りないところを{value}だけ満たします。',
        gapFill: '私にない{element}の気を相手が持っていて、均衡が取れます。'
      }
    }
  };

  /* ── 简体中文 ─────────────────────────────────────────────── */
  V2.zh = {
    ui: {
      calendarType: '历法基准',
      calSolar: '阳历',
      calLunar: '农历',
      calLunarLeap: '农历闰月',
      calHint: '生日按农历记就选农历，有闰月就把闰月也选上。',
      lunarNote: '已把农历 {lunar} 换算成阳历 {solar} 计算。',
      lunarBirth: '农历 {date}',
      leapAvailable: '{year}年的闰月是{month}月。',
      leapNone: '这一年没有闰月。',
      unitYear: '年',
      unitMonth: '月',
      unitDay: '日',
      leapWord: '闰月',
      plainWord: '平月',
      errLunarRange: '农历可看 1900 年至 2050 年。',
      errLunarDate: '没有这个农历日期，请核对日历。',
      readingEyebrow: '深度解读',
      readingTitle: '天生的质地，接下来的走势',
      readingLead: '从四柱与五行读出性格、财运、缘分，以及今年和明年的走势。',
      traitLabel: '天生的性格与气质',
      strengthLabel: '气的强弱',
      strengthStrong: '气比较坚实',
      strengthBalanced: '气比较均衡',
      strengthWeak: '气比较纤细',
      wealthLabel: '财运与事业',
      relationLabel: '爱情、家庭、缘分',
      flowLabel: '{y1}年 · {y2}年走势',
      flowLine: '{year}年 {ganzhi} — {tenGod}之年',
      dailyLabel: '今天的一步',
      dailyColor: '幸运色',
      dailyNumbers: '幸运数字',
      dailyAdvice: '今日建议',
      dailyToday: '今天 {date} 是{tenGod}之日',
      chemiEyebrow: 'K-明星契合',
      chemiTitle: '我和这个人的默契',
      chemiLead: '喜欢的明星、恋人、朋友——输入名字和生日，就能算出默契指数。',
      chemiPartnerName: '名字',
      chemiPartnerDate: '生日',
      chemiNamePlaceholder: '例如：车银优、IU、我最爱的明星',
      chemiHint: '只要名字和生日就够了。不知时间也能按三柱来算。',
      errChemiName: '请输入要对照的人的名字。',
      chemiPartnerTime: '对方出生时间',
      chemiPartnerUnknown: '不知道时间',
      chemiSubmit: '看默契',
      chemiScore: '默契指数',
      chemiReasons: '合拍的理由',
      chemiLine: '一句话默契',
      chemiSave: '保存默契卡（PNG）',
      chemiChange: '换一个人',
      chemiMe: '我',
      chemiBreakdown: '分数构成',
      bdElement: '五行互补',
      bdDayMaster: '日主默契',
      bdBranch: '日支默契',
      bdTenGod: '十神默契',
      chemiNeedChart: '先看自己的命盘，才能看契合。',
      chemiDisclaimer: '契合是把两张命盘放在一起玩味的文化解读。',
      chemiScoreOf: '{score}分'
    },
    terms: {
      relation: { combine: '六合', triad: '三合', clash: '冲', punish: '刑', harm: '害', none: '无直接关系' }
    },
    deep: {
      traits: [
        '想笔直向上生长的念头先动。目标立住，坡也能走成路；别人动摇时，你会给出标准。只是被折一次恢复得慢，学会弯曲才是药。',
        '柔软地缠绕，最后仍能到达的人。你很快读懂气氛，把人连在一起。别把难听的话吞下去让它在心里发烂，至少正面说一次。',
        '像正午的太阳一样明亮地拿出来的人。你把场面照亮、把人聚来，宁愿分享也不藏。察觉燃料见底就先休息，才能亮得久。',
        '像烛火一样温暖近处的人。对一个人很深很细，用眼神比用话读心。别一个人烧完，练习先伸出手。',
        '像山一样守住一个位置的人。以不动的中心接住人和事，把约定记得很久。别让稳定变成固执，偶尔换个位置。',
        '像肥田一样养育人的人。照顾人的手很快，身边因此轻松，实务上很强。画一条线，别把别人的份也背上。',
        '像硬铁一样决断快的人。去掉多余、立好标准，一旦决定就推到底。刀锋太利会伤人，话尾再修一次。',
        '像宝石一样打磨质地的人。感觉锐利，能看出细微差别，把完成度推到最后一格。对自己严，也要练习夸自己。',
        '像大江一样宽广流动的人。想得深、格局大，堵住时知道绕回去。只流动会失去方向，立一座水坝来集中。',
        '像细雨一样安静渗入的人。用细致的观察和直觉懂人心，也陪得长久。别只往内渗，把想要的说出声。'
      ],
      strength: {
        strong: '气很坚实。推动力大，所以先把休息排进日程，才能走得久。',
        balanced: '气站得均匀。不偏哪一边，坐进任何局面都适应得快。',
        weak: '气比较纤细。别一个人全扛，把人和工具放在身边，小步积累更适合你。'
      },
      wealth: [
        '财来自“养出来”。你靠养人、内容、教育、流通这类时间会变成资产的事赚钱。与其一次赚大，不如定好收割的周期。',
        '财来自“露出来”。名字和口碑就是收入，展示与表达的活会聚财。势头好时先存，兴奋时的支付先放一天。',
        '财来自“堆起来”。房子、实物这类抓得住的资产才留钱。心软乱借是漏洞，先定好界线。',
        '财来自“理出来”。立好标准与流程，利润就留下；你在看得见数字的工作上最强。别只用价格衡量人，关系也要留白。',
        '财来自“流起来”。靠解读流动、搬运信息，以及多条路同时打开的事聚财。进多少就要堵住漏多少，需要一本账。'
      ],
      wealthNote: {
        none: '不过你的财星是空的，钱不在賺的能力，而在守的习惯。分开账户，把自动转账的日期定下来。',
        many: '财星有多个，钱的通道很多。从多处进来的代价是管理容易散，留一个大账户在中心。'
      },
      relation: [
        '缘分向一起成长的人打开。尊重你、看同一个方向、用坚持而不是言语证明的人能走得久。过度的干涉会把关系扭歪。',
        '缘分向照亮你的人打开。欢迎坦白表达的人、在一起表情就变亮的人最适合。热度降下来时，定期添一把新火就好。',
        '缘分向可以依靠的人打开。守住约定、记得一顿饭的温柔会打开你的心，你会长期照顾家人。别把忍耐当成爱。',
        '缘分向守礼的人打开。言行一致、守住界线的人让你自在。委屈攒着总有一天一次爆开，当天就说。',
        '缘分向看得见你深度的人打开。不用说话就读懂流向、尊重你时间的人能走得久。想法闭得太久，对方会以为门关了。'
      ],
      relationNote: {
        none: '撑住你的星很少，所以你自己决定的力气很大。别等别人安排，先开口请求会轻松得多。',
        many: '撑住你的星有好几个，与人的约定很能左右人生。别为了满足所有人而丢掉自己那份，备一句拒绝的话。'
      },
      flow: [
        '靠自己推进的一年。适合独自决定、新的开始，但不要独断。',
        '竞争与支出变多的一年。先堵住花钱的漏洞，与人的利害要写下来。',
        '才华变成钱的一年。多做创作与表达，路会打开，但别把身体逼过头。',
        '话与手艺显出来的一年。创作、宣传、讲课都强，注意对上级的失言。',
        '意外的钱与机会来来去去的一年。别押大的，多铺几摊薄的，会有一处开。',
        '踏实累积的一年。工资、合约、储蓄这类定钱很强，也适合结婚、买卖等大决定。',
        '压力与变化一起来的一年。硬推不如换局，反而会长得更大。',
        '位置定下来的一年。利于升迁、任命、正式流程，守规则的人赢。',
        '新的学习与工具进来的一年。适合进修、考证、搬家，但想太多会拖慢执行。',
        '照顾与后援进来的一年。得到长辈与家人的帮助，文书、合约、学习都顺。'
      ],
      flowRelation: {
        combine: '这一年与你的日支相合，人情与协作都顺。',
        clash: '这一年冲你的日支，容易搬家、换工作、关系变动。别急，边确认边走。',
        harm: '这一年与日支相刑害，说话和文书上会有小摩擦。合约读两遍。',
        none: '与日支没有特别的摩擦，按自己的节奏走就好。'
      },
      daily: [
        '今天很合自己的节奏。先把搁着的自己的事做完一件。',
        '今天容易沾上花费与竞争。再确认一次钱包，比起比较先整理。',
        '今天适合做东西、说话。记下一个点子，不久就会变成钱。',
        '今天话会变快。发送前再读一遍，把这份速度用在创作上。',
        '今天有意外的钱和缘擦身而过。小试一下，别押大。',
        '今天数字与约定很强。结账、存款、合约今天办完最干净。',
        '今天压力会进来。别硬碰，换个顺序就能喘气。',
        '今天利于公事。把拖着的申报、文件、联络都收尾。',
        '今天学得进去。问一件不知道的事，路就开了。',
        '今天适合接受帮助。别一个人撑着，问问别人。'
      ],
      colors: ['嫩绿 · 青绿', '朱红', '黄土黄', '白 · 银', '靛蓝 · 黑']
    },
    chemi: {
      band: {
        soul: '不用说也懂的关系 —— 想长久留在身边的缘分。',
        spark: '碰着碰着就互相吸引 —— 彼此都是新的刺激。',
        steady: '舒服而长久的关系 —— 不是大事，而是每天在累积。',
        work: '差别很大的一对 —— 分好角色就是好伙伴。',
        friction: '温度差很大的一对 —— 越靠近越要尊重彼此的速度。'
      },
      reason: {
        stemCombine: '两个日主形成天干合（{a}·{b}），一开始吸引力就很强。',
        daySupport: '两个日主互相生扶，在一起气就被填满。',
        daySame: '同一种气的日主，话容易通、速度也容易对上。',
        dayTension: '两个日主互相压制，越靠近越要定好角色与界线。',
        branchCombine: '日支成{relation}，生活节奏很合。',
        branchClash: '日支相冲，生活习惯最容易碰。',
        branchHarm: '日支带刑害，话说太快容易留下伤。',
        fill: '对方的{element}之气把你缺的地方补上了 {value}。',
        gapFill: '你没有的{element}之气对方有，于是平衡了。'
      }
    }
  };

  /* ── 繁體中文 ─────────────────────────────────────────────── */
  V2['zh-tw'] = {
    ui: {
      calendarType: '曆法基準',
      calSolar: '陽曆',
      calLunar: '農曆',
      calLunarLeap: '農曆閏月',
      calHint: '生日按農曆記就選農曆，有閏月就把閏月也選上。',
      lunarNote: '已把農曆 {lunar} 換算成陽曆 {solar} 計算。',
      lunarBirth: '農曆 {date}',
      leapAvailable: '{year}年的閏月是{month}月。',
      leapNone: '這一年沒有閏月。',
      unitYear: '年',
      unitMonth: '月',
      unitDay: '日',
      leapWord: '閏月',
      plainWord: '平月',
      errLunarRange: '農曆可看 1900 年至 2050 年。',
      errLunarDate: '沒有這個農曆日期，請核對曆表。',
      readingEyebrow: '深度解讀',
      readingTitle: '天生的質地，接下來的走勢',
      readingLead: '從四柱與五行讀出性格、財運、緣分，以及今年和明年的走勢。',
      traitLabel: '天生的性格與氣質',
      strengthLabel: '氣的強弱',
      strengthStrong: '氣比較堅實',
      strengthBalanced: '氣比較均衡',
      strengthWeak: '氣比較纖細',
      wealthLabel: '財運與事業',
      relationLabel: '愛情、家庭、緣分',
      flowLabel: '{y1}年 · {y2}年走勢',
      flowLine: '{year}年 {ganzhi} — {tenGod}之年',
      dailyLabel: '今天的一步',
      dailyColor: '幸運色',
      dailyNumbers: '幸運數字',
      dailyAdvice: '今日建議',
      dailyToday: '今天 {date} 是{tenGod}之日',
      chemiEyebrow: 'K-明星契合',
      chemiTitle: '我和這個人的默契',
      chemiLead: '喜歡的明星、戀人、朋友——輸入名字和生日，就能算出默契指數。',
      chemiPartnerName: '名字',
      chemiPartnerDate: '生日',
      chemiNamePlaceholder: '例如：車銀優、IU、我最愛的明星',
      chemiHint: '只要名字和生日就夠了。不知時間也能按三柱來算。',
      errChemiName: '請輸入要對照的人的名字。',
      chemiPartnerTime: '對方出生時間',
      chemiPartnerUnknown: '不知道時間',
      chemiSubmit: '看默契',
      chemiScore: '默契指數',
      chemiReasons: '合拍的理由',
      chemiLine: '一句話默契',
      chemiSave: '儲存默契卡（PNG）',
      chemiChange: '換一個人',
      chemiMe: '我',
      chemiBreakdown: '分數構成',
      bdElement: '五行互補',
      bdDayMaster: '日主默契',
      bdBranch: '日支默契',
      bdTenGod: '十神默契',
      chemiNeedChart: '先看自己的命盤，才能看契合。',
      chemiDisclaimer: '契合是把兩張命盤放在一起玩味的文化解讀。',
      chemiScoreOf: '{score}分'
    },
    terms: {
      relation: { combine: '六合', triad: '三合', clash: '沖', punish: '刑', harm: '害', none: '無直接關係' }
    },
    deep: {
      traits: [
        '想筆直向上生長的念頭先動。目標立住，坡也能走成路；別人動搖時，你會給出標準。只是被折一次恢復得慢，學會彎曲才是藥。',
        '柔軟地纏繞，最後仍能到達的人。你很快讀懂氣氛，把人連在一起。別把難聽的話吞下去讓它在心裡發爛，至少正面說一次。',
        '像正午的太陽一樣明亮地拿出來的人。你把場面照亮、把人聚來，寧願分享也不藏。察覺燃料見底就先休息，才能亮得久。',
        '像燭火一樣溫暖近處的人。對一個人很深很細，用眼神比用話讀心。別一個人燒完，練習先伸出手。',
        '像山一樣守住一個位置的人。以不動的中心接住人和事，把約定記得許久。別讓穩定變成固執，偶爾換個位置。',
        '像肥田一樣養育人的人。照顧人的手很快，身邊因此輕鬆，實務上很強。畫一條線，別把別人的份也背上。',
        '像硬鐵一樣決斷快的人。去掉多餘、立好標準，一旦決定就推到底。刀鋒太利會傷人，話尾再修一次。',
        '像寶石一樣打磨質地的人。感覺銳利，能看出細微差別，把完成度推到最後一格。對自己嚴，也要練習誇自己。',
        '像大江一樣寬廣流動的人。想得深、格局大，堵住時知道繞回去。只流動會失去方向，立一座水壩來集中。',
        '像細雨一樣安靜滲入的人。用細緻的觀察和直覺懂人心，也陪得長久。別只往內滲，把想要的說出聲。'
      ],
      strength: {
        strong: '氣很堅實。推動力大，所以先把休息排進日程，才能走得久。',
        balanced: '氣站得均勻。不偏哪一邊，坐進任何局面都適應得快。',
        weak: '氣比較纖細。別一個人全扛，把人和工具放在身邊，小步累積更適合你。'
      },
      wealth: [
        '財來自「養出來」。你靠養人、內容、教育、流通這類時間會變成資產的事賺錢。與其一次賺大，不如定好收割的週期。',
        '財來自「露出來」。名字和口碑就是收入，展示與表達的活會聚財。勢頭好時先存，興奮時的支付先放一天。',
        '財來自「堆起來」。房子、實物這類抓得住的資產才留錢。心軟亂借是漏洞，先定好界線。',
        '財來自「理出來」。立好標準與流程，利潤就留下；你在看得見數字的工作上最強。別只用價格衡量人，關係也要留白。',
        '財來自「流起來」。靠解讀流動、搬運資訊，以及多條路同時打開的事聚財。進多少就要堵住漏多少，需要一本帳。'
      ],
      wealthNote: {
        none: '不過你的財星是空的，錢不在賺的能力，而在守的習慣。分開帳戶，把自動轉帳的日期定下來。',
        many: '財星有多個，錢的通道很多。從多處進來的代價是管理容易散，留一個大帳戶在中心。'
      },
      relation: [
        '緣分向一起成長的人打開。尊重你、看同一個方向、用堅持而不是言語證明的人能走得久。過度的干涉會把關係扭歪。',
        '緣分向照亮你的人打開。歡迎坦白表達的人、在一起表情就變亮的人最適合。熱度降下來時，定期添一把新火就好。',
        '緣分向可以依靠的人打開。守住約定、記得一頓飯的溫柔會打開你的心，你會長期照顧家人。別把忍耐當成愛。',
        '緣分向守禮的人打開。言行一致、守住界線的人讓你自在。委屈攢著總有一天一次爆開，當天就說。',
        '緣分向看得見你深度的人打開。不用說話就讀懂流向、尊重你時間的人能走得久。想法閉得太久，對方會以為門關了。'
      ],
      relationNote: {
        none: '撐住你的星很少，所以你自己決定的力氣很大。別等別人安排，先開口請求會輕鬆得多。',
        many: '撐住你的星有好幾個，與人的約定很能左右人生。別為了滿足所有人而丟掉自己那份，備一句拒絕的話。'
      },
      flow: [
        '靠自己推進的一年。適合獨自決定、新的開始，但不要獨斷。',
        '競爭與支出變多的一年。先堵住花錢的漏洞，與人的利害要寫下來。',
        '才華變成錢的一年。多做創作與表達，路會打開，但別把身體逼過頭。',
        '話與手藝顯出來的一年。創作、宣傳、講課都強，注意對上級的失言。',
        '意外的錢與機會來來去去的一年。別押大的，多鋪幾攤薄的，會有一處開。',
        '踏實累積的一年。工資、合約、儲蓄這類定錢很強，也適合結婚、買賣等大決定。',
        '壓力與變化一起來的一年。硬推不如換局，反而會長得更大。',
        '位置定下來的一年。利於升遷、任命、正式流程，守規則的人贏。',
        '新的學習與工具進來的一年。適合進修、考證、搬家，但想太多會拖慢執行。',
        '照顧與後援進來的一年。得到長輩與家人的幫助，文書、合約、學習都順。'
      ],
      flowRelation: {
        combine: '這一年與你的日支相合，人情與協作都順。',
        clash: '這一年沖你的日支，容易搬家、換工作、關係變動。別急，邊確認邊走。',
        harm: '這一年與日支相刑害，說話和文書上會有小摩擦。合約讀兩遍。',
        none: '與日支沒有特別的摩擦，按自己的節奏走就好。'
      },
      daily: [
        '今天很合自己的節奏。先把擱著的自己的事做完一件。',
        '今天容易沾上花費與競爭。再確認一次錢包，比起比較先整理。',
        '今天適合做東西、說話。記下一個點子，不久就會變成錢。',
        '今天話會變快。送出前再讀一遍，把這份速度用在創作上。',
        '今天有意外的錢和緣擦身而過。小試一下，別押大。',
        '今天數字與約定很強。結帳、存款、合約今天辦完最乾淨。',
        '今天壓力會進來。別硬碰，換個順序就能喘氣。',
        '今天利於公事。把拖著的申報、文件、聯絡都收尾。',
        '今天學得進去。問一件不知道的事，路就開了。',
        '今天適合接受幫助。別一個人撐著，問問別人。'
      ],
      colors: ['嫩綠 · 青綠', '朱紅', '黃土黃', '白 · 銀', '靛藍 · 黑']
    },
    chemi: {
      band: {
        soul: '不用說也懂的關係 —— 想長久留在身邊的緣分。',
        spark: '碰著碰著就互相吸引 —— 彼此都是新的刺激。',
        steady: '舒服而長久的關係 —— 不是大事，而是每天在累積。',
        work: '差別很大的一對 —— 分好角色就是好夥伴。',
        friction: '溫度差很大的一對 —— 越靠近越要尊重彼此的速度。'
      },
      reason: {
        stemCombine: '兩個日主形成天干合（{a}·{b}），一開始吸引力就很強。',
        daySupport: '兩個日主互相生扶，在一起氣就被填滿。',
        daySame: '同一種氣的日主，話容易通、速度也容易對上。',
        dayTension: '兩個日主互相壓制，越靠近越要定好角色與界線。',
        branchCombine: '日支成{relation}，生活節奏很合。',
        branchClash: '日支相沖，生活習慣最容易碰。',
        branchHarm: '日支帶刑害，話說太快容易留下傷。',
        fill: '對方的{element}之氣把你缺的地方補上了 {value}。',
        gapFill: '你沒有的{element}之氣對方有，於是平衡了。'
      }
    }
  };

  /* ── Español ─────────────────────────────────────────────── */
  V2.es = {
    ui: {
      calendarType: 'Calendario',
      calSolar: 'Solar',
      calLunar: 'Lunar',
      calLunarLeap: 'Lunar bisiesto',
      calHint: 'Elige lunar si tu cumpleaños se guarda así, y marca el mes bisiesto si corresponde.',
      lunarNote: 'Tu fecha lunar {lunar} se convirtió a {solar} para la carta.',
      lunarBirth: 'Lunar {date}',
      leapAvailable: 'El mes bisiesto de {year} es el mes {month}.',
      leapNone: 'Este año no tiene mes bisiesto.',
      unitYear: '',
      unitMonth: '',
      unitDay: '',
      leapWord: 'bisiesto',
      plainWord: 'común',
      errLunarRange: 'Las fechas lunares van de 1900 a 2050.',
      errLunarDate: 'Esa fecha lunar no existe; revisa el calendario.',
      readingEyebrow: 'A FONDO',
      readingTitle: 'La fibra que traes y el camino que viene',
      readingLead: 'Carácter, dinero, vínculos y el año en curso, leídos en tus cuatro pilares y tus cinco elementos.',
      traitLabel: 'Carácter y temperamento',
      strengthLabel: 'Fuerza de tu energía',
      strengthStrong: 'Tu energía es firme',
      strengthBalanced: 'Tu energía es pareja',
      strengthWeak: 'Tu energía es delicada',
      wealthLabel: 'Dinero y trabajo',
      relationLabel: 'Amor, familia, vínculos',
      flowLabel: 'El flujo de {y1} y {y2}',
      flowLine: '{year} · {ganzhi} — un año de {tenGod}',
      dailyLabel: 'El paso de hoy',
      dailyColor: 'Color de suerte',
      dailyNumbers: 'Números de suerte',
      dailyAdvice: 'Consejo de hoy',
      dailyToday: 'Hoy, {date}, trae {tenGod}',
      chemiEyebrow: 'QUÍMICA CON K-STARS',
      chemiTitle: 'Tu química con esta persona',
      chemiLead: 'Una estrella favorita, tu pareja o un amigo: pon el nombre y la fecha de nacimiento y la puntuación de química se calcula sola.',
      chemiPartnerName: 'Nombre',
      chemiPartnerDate: 'Fecha de nacimiento',
      chemiNamePlaceholder: 'ej.: IU, Cha Eun-woo, mi estrella favorita',
      chemiHint: 'Solo hacen falta el nombre y la fecha de nacimiento. Sin la hora se lee con tres pilares.',
      errChemiName: 'Escribe el nombre de la persona con quien comparar.',
      chemiPartnerTime: 'Su hora de nacimiento',
      chemiPartnerUnknown: 'No sé la hora',
      chemiSubmit: 'Ver la química',
      chemiScore: 'Química',
      chemiReasons: 'Por qué encajan',
      chemiLine: 'Química en una línea',
      chemiSave: 'Guardar tarjeta (PNG)',
      chemiChange: 'Comparar con otra persona',
      chemiMe: 'Tú',
      chemiBreakdown: 'Cómo se forma la nota',
      bdElement: 'Elementos',
      bdDayMaster: 'Maestros del Día',
      bdBranch: 'Ramas del día',
      bdTenGod: 'Diez Dioses',
      chemiNeedChart: 'Primero lee tu carta y la química se abre.',
      chemiDisclaimer: 'La química es una lectura cultural que pone dos cartas lado a lado, por diversión.',
      chemiScoreOf: '{score}'
    },
    terms: {
      relation: { combine: 'pareja armoniosa', triad: 'triángulo de apoyo', clash: 'choque', punish: 'roce', harm: 'desajuste', none: 'sin vínculo directo' }
    },
    deep: {
      traits: [
        'Algo en ti quiere crecer recto hacia arriba. Con la meta fijada conviertes las cuestas en caminos, y das a otros un criterio cuando dudan. Te cuesta recuperarte de una quebradura: aprender a flexionar es tu remedio.',
        'Subes enroscándote con suavidad y aun así llegas. Lees rápido un ambiente y unes a la gente. Di una vez en voz alta lo difícil, antes de que se endurezca dentro.',
        'Muestras las cosas de frente, como el sol del mediodía. Iluminas la sala y reúnes gente, y prefieres compartir a esconder. Durarás más si notas cuando baja el combustible y descansas.',
        'Calientas lo cercano, como una vela. Vas profundo con una persona, notas lo que las palabras callan y lees rostros. Practica tender la mano en vez de consumirte solo.',
        'Mantienes el sitio como una montaña. La gente y el trabajo se asientan en tu centro, y recuerdas las promesas durante años. Muévete de sitio a veces para que la firmeza no sea terquedad.',
        'Cultivas como un campo fértil. Tus manos cuidan rápido y eso alivia a todos; eres fuerte en lo práctico. Marca un límite para no cargar también la parte ajena.',
        'Decides rápido, como el metal duro. Quitas lo que sobra, pones la norma y, decidido, lo empujas. Afila también la última palabra: un filo corta a la gente.',
        'Pules la veta como una joya. Tus sentidos captan diferencias mínimas y llevas la calidad hasta el final. Sé tan generoso alabándote como exigente eres.',
        'Fluyes ancho como un gran río. Piensas hondo y en grande, y cuando algo se atasca encuentras la vuelta. Pon una presa para que fluir no sea a la deriva.',
        'Te filtras en silencio como la lluvia fina. La observación y la intuición te dicen qué sienten los demás, y te quedas mucho tiempo. Di lo que quieres en voz alta, no solo hacia dentro.'
      ],
      strength: {
        strong: 'Tu energía es firme. Empujas fuerte, así que pon los descansos primero en la agenda y llegarás lejos.',
        balanced: 'Tu energía está pareja. No te inclinas a ningún lado, así que te adaptas rápido a cualquier mesa.',
        weak: 'Tu energía es delicada. En vez de cargarlo todo, ten cerca personas y herramientas y construye paso a paso.'
      },
      wealth: [
        'El dinero llega de criar cosas. Ganas donde el tiempo es activo: enseñanza, contenido, distribución, formar gente. Fija un ciclo de cosecha en vez de buscar un golpe único.',
        'El dinero llega de ser visto. Tu nombre y reputación son la facturación, así que el trabajo que muestra y habla te paga. Guarda mientras dura el impulso y deja una compra impulsiva para mañana.',
        'El dinero llega de lo que se acumula. Inmuebles y bienes tangibles conservan el valor. Prestar por generosidad es tu fuga: fija la línea por adelantado.',
        'El dinero llega del orden. Con regla y proceso el beneficio se queda, y eres fuerte donde los números se ven. Deja aire en los vínculos para que nadie sea solo un precio.',
        'El dinero llega del flujo. Ganas leyendo el movimiento y moviendo información, y manteniendo varias rutas abiertas. Necesitas un libro que tape las fugas al mismo ritmo que entra.'
      ],
      wealthNote: {
        none: 'Tu estrella de riqueza está vacía, así que el dinero se decide más por hábitos de guardar que por cuánto ganas. Separa las cuentas y fija las fechas de débito automático.',
        many: 'Varias estrellas de riqueza significan muchos canales. El dinero llega por varios lados, y con él la gestión dispersa: deja una cuenta principal en el centro.'
      },
      relation: [
        'Los vínculos se abren con quien crece a tu lado. Te quedas con quien te respeta, mira en la misma dirección y aparece con constancia, no con discursos. Dirigir demasiado tuerce el vínculo.',
        'Los vínculos se abren con quien te ilumina. Encajas con quien recibe la palabra clara y a quien se le ilumina la cara cuando llegas. Cuando baje el calor, añade una chispa nueva sin miedo.',
        'Los vínculos se abren con quien es de fiar. Te ablandan las promesas cumplidas y una comida recordada, y cuidas a la familia por años. No confundas aguantar con amar.',
        'Los vínculos se abren con quien guarda las formas. Estás a gusto con quien hace lo que dice y respeta la línea. Di la pequeña molestia ese día, antes de que se acumule.',
        'Los vínculos se abren con quien ve tu profundidad. Te quedas con quien lee la corriente sin palabras y respeta tu tiempo. Si callas demasiado, el otro lee una puerta cerrada.'
      ],
      relationNote: {
        none: 'La estrella que te sostiene es escasa, así que decides por ti. En vez de esperar a que te elijan, pide primero y todo se vuelve más fácil.',
        many: 'Varias estrellas que sostienen hacen que los compromisos marquen tu vida. Ten lista una frase para negarte, y no pierdas tu parte por cumplir la de todos.'
      },
      flow: [
        'Un año para empujar con tu propia fuerza. Las decisiones en solitario y los comienzos van bien; no lo hagas sin contarlo.',
        'Un año de competencia y gasto. Tapa primero las fugas y deja por escrito lo acordado con la gente.',
        'Un año en que el talento se vuelve dinero. Crea y expresa más, sin pasar el límite de tu cuerpo.',
        'Un año en que se ven las palabras y el oficio. Fuerte en creación, promoción y enseñanza; cuida lo que dices hacia arriba.',
        'Un año de dinero y ocasiones inesperadas. Mejor varias apuestas finas que una grande: una se abrirá.',
        'Un año que acumula en silencio. Sueldo, contratos y ahorro son fuertes, y va bien para decisiones grandes como casarse o comprar.',
        'Un año de presión y cambio a la vez. Empuja menos y cambia el tablero: el crecimiento es mayor.',
        'Un año en que se asienta la posición. Favorece ascensos, nombramientos y trámites; gana quien respeta la norma.',
        'Un año de nuevos estudios y herramientas. Bueno para aprender, certificarse y mudarse, aunque pensar mucho retrasa la acción.',
        'Un año en que llega cuidado y apoyo. Ayuda de mayores y familia, y papeles, contratos y estudio salen bien.'
      ],
      flowRelation: {
        combine: 'El año enlaza con tu rama del día, así que los vínculos y la colaboración fluyen.',
        clash: 'El año choca con tu rama del día: mudanzas, cambios de trabajo y giros en vínculos. No corras, ve confirmando.',
        harm: 'El año queda en ángulo con tu rama del día y trae roces en palabras y papeles. Lee el contrato dos veces.',
        none: 'Sin roce especial con tu rama del día: ve a tu ritmo.'
      },
      daily: [
        'Hoy va bien tu propio ritmo. Termina primero algo que aplazaste para ti.',
        'Hoy se pegan el gasto y la competencia. Revisa la cartera y ordena en vez de comparar.',
        'Buen día para hacer y hablar. Apunta una idea: pronto se vuelve dinero.',
        'Hoy las palabras van rápido. Lee una vez más antes de enviar y usa la velocidad para crear.',
        'Hoy pasan de largo dinero y encuentros inesperados. Prueba pequeño, no apuestes grande.',
        'Hoy los números y las promesas están fuertes. Cierra cuentas, ahorro y contratos y queda limpio.',
        'Hoy llega la presión. Cambia el orden en vez de empujar y podrás respirar.',
        'Hoy lo oficial te favorece. Termina el trámite, el papel y la llamada pendientes.',
        'Hoy el aprendizaje entra bien. Pregunta una cosa que no sabías y se abre una puerta.',
        'Buen día para recibir ayuda. No lo sostengas solo: pregunta a alguien.'
      ],
      colors: ['Verde brote · turquesa', 'Rojo bermellón', 'Ocre amarillo', 'Blanco · plata', 'Índigo · negro']
    },
    chemi: {
      band: {
        soul: 'Se entienden sin hablar: un vínculo que quieres tener cerca mucho tiempo.',
        spark: 'Chocan y se acercan otra vez: un estímulo nuevo para cada uno.',
        steady: 'Cómodo y duradero: se construye en días comunes, no en grandes sucesos.',
        work: 'Personas muy distintas: si reparten los papeles, son grandes colegas.',
        friction: 'Temperaturas distintas: cuanto más cerca, más hay que respetar el ritmo del otro.'
      },
      reason: {
        stemCombine: 'Sus Maestros del Día forman pareja celeste ({a}·{b}), así que la atracción es fuerte desde el inicio.',
        daySupport: 'Sus Maestros del Día se alimentan, así que estar juntos llena la energía.',
        daySame: 'Maestros del Día del mismo elemento: las palabras llegan y los ritmos se alinean.',
        dayTension: 'Sus Maestros del Día se presionan, así que los papeles y límites importan más al acercarse.',
        branchCombine: 'Sus ramas del día forman {relation}, así que el ritmo diario encaja.',
        branchClash: 'Sus ramas del día chocan, así que los hábitos son donde se tropieza.',
        branchHarm: 'Sus ramas del día llevan roce: las palabras rápidas dejan marca.',
        fill: 'La energía de {element} del otro llena tu hueco en {value}.',
        gapFill: 'El otro tiene el {element} que falta en tu carta, y eso te equilibra.'
      }
    }
  };

  /* ── Français ─────────────────────────────────────────────── */
  V2.fr = {
    ui: {
      calendarType: 'Calendrier',
      calSolar: 'Solaire',
      calLunar: 'Lunaire',
      calLunarLeap: 'Lunaire bis',
      calHint: 'Choisissez lunaire si votre anniversaire se garde ainsi, et cochez le mois intercalaire le cas échéant.',
      lunarNote: 'Votre date lunaire {lunar} a été convertie en {solar} pour la carte.',
      lunarBirth: 'Lunaire {date}',
      leapAvailable: 'Le mois intercalaire de {year} est le mois {month}.',
      leapNone: 'Cette année n’a pas de mois intercalaire.',
      unitYear: '',
      unitMonth: '',
      unitDay: '',
      leapWord: 'intercalaire',
      plainWord: 'courant',
      errLunarRange: 'Les dates lunaires vont de 1900 à 2050.',
      errLunarDate: 'Cette date lunaire n’existe pas ; vérifiez le calendrier.',
      readingEyebrow: 'EN PROFONDEUR',
      readingTitle: 'Le grain de naissance et la route à venir',
      readingLead: 'Caractère, argent, liens et l’année en cours, lus dans vos quatre piliers et vos cinq éléments.',
      traitLabel: 'Caractère et tempérament',
      strengthLabel: 'Force de votre énergie',
      strengthStrong: 'Votre énergie est solide',
      strengthBalanced: 'Votre énergie est équilibrée',
      strengthWeak: 'Votre énergie est délicate',
      wealthLabel: 'Argent et travail',
      relationLabel: 'Amour, famille, liens',
      flowLabel: 'Le courant de {y1} et {y2}',
      flowLine: '{year} · {ganzhi} — une année de {tenGod}',
      dailyLabel: 'Le geste du jour',
      dailyColor: 'Couleur porte-bonheur',
      dailyNumbers: 'Nombres porte-bonheur',
      dailyAdvice: 'Conseil du jour',
      dailyToday: 'Aujourd’hui, {date}, porte {tenGod}',
      chemiEyebrow: 'ALCHIMIE K-STAR',
      chemiTitle: 'Votre alchimie avec cette personne',
      chemiLead: 'Une star préférée, votre moitié, un ami : indiquez un nom et une date de naissance, et la note d’alchimie se calcule.',
      chemiPartnerName: 'Nom',
      chemiPartnerDate: 'Date de naissance',
      chemiNamePlaceholder: 'ex. : IU, Cha Eun-woo, ma star préférée',
      chemiHint: 'Un nom et une date de naissance suffisent. Sans l’heure, la lecture se fait sur trois piliers.',
      errChemiName: 'Indiquez le nom de la personne à comparer.',
      chemiPartnerTime: 'Son heure de naissance',
      chemiPartnerUnknown: 'Je ne sais pas l’heure',
      chemiSubmit: 'Voir l’alchimie',
      chemiScore: 'Alchimie',
      chemiReasons: 'Pourquoi ça colle',
      chemiLine: 'Alchimie en une ligne',
      chemiSave: 'Enregistrer la carte (PNG)',
      chemiChange: 'Comparer quelqu’un d’autre',
      chemiMe: 'Vous',
      chemiBreakdown: 'Composition de la note',
      bdElement: 'Éléments',
      bdDayMaster: 'Maîtres du Jour',
      bdBranch: 'Branches du jour',
      bdTenGod: 'Dix Dieux',
      chemiNeedChart: 'Lisez d’abord votre carte, l’alchimie s’ouvre ensuite.',
      chemiDisclaimer: 'L’alchimie est une lecture culturelle qui met deux cartes côte à côte, pour le plaisir.',
      chemiScoreOf: '{score}'
    },
    terms: {
      relation: { combine: 'paire harmonieuse', triad: 'triangle de soutien', clash: 'opposition', punish: 'frottement', harm: 'décalage', none: 'aucun lien direct' }
    },
    deep: {
      traits: [
        'Quelque chose en vous veut pousser droit. Un but posé, vous faites des pentes des routes, et vous donnez un repère aux autres quand ils vacillent. Vous vous remettez lentement d’un pli : apprendre à fléchir est votre remède.',
        'Vous montez en s’enroulant doucement, et vous arrivez quand même. Vous lisez vite une pièce et reliez les gens. Dites une fois tout haut ce qui est difficile, avant que cela ne durcisse en vous.',
        'Vous montrez les choses de face, comme le soleil de midi. Vous éclairez la pièce et rassemblez, et vous préférez partager que cacher. Durez plus longtemps en remarquant la baisse de carburant et en vous reposant.',
        'Vous réchauffez ce qui est proche, comme une bougie. Vous allez loin avec une personne, entendez ce que les mots taisent et lisez les visages. Entraînez-vous à tendre la main plutôt qu’à brûler seul.',
        'Vous tenez votre place comme une montagne. Les gens et le travail s’appuient sur votre centre, et vous retenez les promesses des années. Déplacez-vous parfois pour que la fermeté ne devienne pas entêtement.',
        'Vous cultivez comme un champ riche. Vos mains soignent vite, ce qui met tout le monde à l’aise, et vous êtes fort dans le concret. Tracez une limite pour ne pas porter la part des autres.',
        'Vous décidez vite, comme le métal dur. Vous retirez le superflu, fixez la règle et, une fois décidé, vous poussez. Affinez aussi le dernier mot : une lame coupe les gens.',
        'Vous polissez la matière comme une pierre précieuse. Vos sens saisissent les écarts infimes et vous menez la qualité jusqu’au bout. Soyez aussi généreux en compliments envers vous qu’exigeant.',
        'Vous coulez large comme un grand fleuve. Votre pensée va loin et grand, et bloquée, elle trouve le détour. Posez un barrage pour que couler ne devienne pas dériver.',
        'Vous vous infiltrez en silence comme une pluie fine. L’observation et l’intuition vous disent ce que ressentent les autres, et vous restez longtemps. Dites tout haut ce que vous voulez, pas seulement vers l’intérieur.'
      ],
      strength: {
        strong: 'Votre énergie est solide. Vous poussez fort : inscrivez d’abord les repos au calendrier et vous irez loin.',
        balanced: 'Votre énergie est équilibrée. Vous ne penchez d’aucun côté, donc vous vous adaptez vite à toute table.',
        weak: 'Votre énergie est délicate. Plutôt que tout porter, gardez gens et outils près de vous et construisez par petits pas.'
      },
      wealth: [
        'L’argent vient de ce que l’on fait grandir. Vous gagnez là où le temps devient un actif : enseignement, contenu, distribution, former des gens. Fixez un cycle de récolte plutôt que viser un coup unique.',
        'L’argent vient d’être vu. Votre nom et votre réputation sont le chiffre d’affaires, donc le travail qui se montre et se raconte vous paie. Mettez de côté tant que l’essor dure, et reportez d’un jour l’achat impulsif.',
        'L’argent vient de ce qui s’accumule. L’immobilier et les biens tangibles gardent la valeur. Prêter par générosité est votre fuite : fixez la limite d’avance.',
        'L’argent vient de l’ordre. Avec règle et procédure le bénéfice reste, et vous êtes fort là où les chiffres se voient. Laissez de l’air aux relations pour que personne ne devienne un prix.',
        'L’argent vient du flux. Vous gagnez en lisant le mouvement et en déplaçant l’information, et en gardant plusieurs routes ouvertes. Il vous faut un registre qui bouche les fuites au rythme des entrées.'
      ],
      wealthNote: {
        none: 'Votre étoile de richesse est vide : l’argent se décide moins par ce que vous gagnez que par vos habitudes de garder. Séparez les comptes et fixez les dates de prélèvement.',
        many: 'Plusieurs étoiles de richesse font beaucoup de canaux. L’argent arrive de partout, et la gestion se disperse : gardez un compte principal au centre.'
      },
      relation: [
        'Les liens s’ouvrent avec ceux qui grandissent à vos côtés. Vous restez avec qui vous respecte, regarde dans la même direction et se montre régulièrement plutôt qu’en paroles. Trop diriger tord le lien.',
        'Les liens s’ouvrent avec ceux qui vous éclairent. Vous vous accordez avec qui accueille une parole franche et dont le visage s’éclaire quand vous arrivez. Quand la chaleur baisse, ajoutez une étincelle sans peur.',
        'Les liens s’ouvrent avec ceux sur qui compter. Les promesses tenues et un repas dont on se souvient vous ouvrent, et vous prenez soin de la famille longtemps. Ne confondez pas endurer et aimer.',
        'Les liens s’ouvrent avec ceux qui gardent les formes. Vous êtes à l’aise avec qui fait ce qu’il dit et respecte la limite. Dites la petite blessure le jour même, avant qu’elle ne s’accumule.',
        'Les liens s’ouvrent avec ceux qui voient votre profondeur. Vous restez avec qui lit le courant sans mots et respecte votre temps. Taire trop longtemps et l’autre lit une porte fermée.'
      ],
      relationNote: {
        none: 'L’étoile qui vous soutient est rare, donc vous décidez seul. Plutôt que d’attendre d’être choisi, demandez d’abord : le lien devient bien plus simple.',
        many: 'Plusieurs étoiles de soutien font que les engagements pèsent sur votre vie. Gardez une phrase de refus prête pour ne pas perdre votre part en répondant à toutes les attentes.'
      },
      flow: [
        'Une année pour pousser par votre propre force. Décisions en solo et débuts vont bien ; ne le faites pas sans le dire.',
        'Une année de concurrence et de dépenses. Bouchez d’abord les fuites et mettez par écrit les accords avec les gens.',
        'Une année où le talent devient argent. Créez et exprimez davantage, sans dépasser les limites du corps.',
        'Une année où les mots et le métier se voient. Fort en création, promotion, enseignement ; surveillez ce que vous dites vers le haut.',
        'Une année d’argent et d’occasions inattendus. Plutôt qu’un gros pari, posez plusieurs petits paris : l’un s’ouvrira.',
        'Une année qui s’accumule discrètement. Salaire, contrats et épargne sont forts, et elle convient aux grandes décisions comme le mariage ou un achat.',
        'Une année de pression et de changement ensemble. Poussez moins et changez le plateau : la croissance est plus grande.',
        'Une année où la position se fixe. Favorable aux promotions, nominations et démarches ; gagne qui respecte la règle.',
        'Une année d’études et d’outils nouveaux. Bonne pour apprendre, se certifier et déménager, mais trop penser retarde l’action.',
        'Une année où arrivent soin et soutien. L’aide vient des aînés et de la famille, et papiers, contrats et études avancent.'
      ],
      flowRelation: {
        combine: 'L’année s’accorde à votre branche du jour : liens et coopération coulent bien.',
        clash: 'L’année heurte votre branche du jour : déménagements, changements de poste et virages relationnels probables. Ne courez pas, vérifiez.',
        harm: 'L’année est en biais avec votre branche du jour et apporte des frottements dans les mots et les papiers. Lisez le contrat deux fois.',
        none: 'Pas de frottement particulier avec votre branche du jour : allez à votre rythme.'
      },
      daily: [
        'Aujourd’hui convient à votre rythme. Terminez d’abord une chose que vous aviez remise pour vous.',
        'Aujourd’hui dépenses et concurrence s’accrochent. Revérifiez le portefeuille et rangez plutôt que comparer.',
        'Bon jour pour faire et parler. Notez une idée : elle deviendra de l’argent bientôt.',
        'Les mots vont vite aujourd’hui. Relisez avant d’envoyer et mettez cette vitesse au service de la création.',
        'Argent et rencontres inattendus passent en frôlant. Essayez petit, ne pariez pas gros.',
        'Chiffres et promesses sont forts aujourd’hui. Réglez comptes, épargne et contrats et tout reste net.',
        'La pression arrive aujourd’hui. Changez l’ordre des choses plutôt que pousser, et vous respirerez.',
        'L’officiel vous favorise aujourd’hui. Terminez la déclaration, le papier et l’appel reportés.',
        'L’apprentissage entre bien aujourd’hui. Posez une question sur ce que vous ignoriez et une porte s’ouvre.',
        'Bon jour pour recevoir de l’aide. Ne portez pas seul : demandez à quelqu’un.'
      ],
      colors: ['Vert jeune · bleu-vert', 'Rouge vermillon', 'Ocre jaune', 'Blanc · argent', 'Indigo · noir']
    },
    chemi: {
      band: {
        soul: 'Se comprendre sans un mot : un lien que l’on veut garder près longtemps.',
        spark: 'Se heurter et se rapprocher encore : un stimulus neuf l’un pour l’autre.',
        steady: 'Confortable et durable : bâti par les jours ordinaires plutôt que les grands événements.',
        work: 'Très différents : partagez les rôles et vous devenez de bons collègues.',
        friction: 'Températures différentes : plus on se rapproche, plus il faut respecter le rythme de l’autre.'
      },
      reason: {
        stemCombine: 'Vos Maîtres du Jour forment une paire céleste ({a}·{b}) : l’attirance est forte dès le départ.',
        daySupport: 'Vos Maîtres du Jour se nourrissent : être ensemble remplit l’énergie.',
        daySame: 'Maîtres du Jour du même élément : les mots passent et les rythmes s’alignent.',
        dayTension: 'Vos Maîtres du Jour se pressent : les rôles et les limites comptent davantage en se rapprochant.',
        branchCombine: 'Vos branches du jour forment un {relation} : le rythme quotidien s’accorde.',
        branchClash: 'Vos branches du jour s’opposent : les habitudes sont le terrain des heurts.',
        branchHarm: 'Vos branches du jour portent un frottement : les mots rapides laissent des marques.',
        fill: 'L’énergie {element} de l’autre comble votre manque de {value}.',
        gapFill: 'L’autre porte le {element} qui manque à votre carte : cela vous équilibre.'
      }
    }
  };

  /* ── Deutsch ─────────────────────────────────────────────── */
  V2.de = {
    ui: {
      calendarType: 'Kalender',
      calSolar: 'Sonne',
      calLunar: 'Mond',
      calLunarLeap: 'Mond-Schalt',
      calHint: 'Wähle Mondkalender, wenn dein Geburtstag so geführt wird, und markiere den Schaltmonat, falls er zutrifft.',
      lunarNote: 'Dein Monddatum {lunar} wurde für das Chart in {solar} umgerechnet.',
      lunarBirth: 'Mondkalender {date}',
      leapAvailable: 'Der Schaltmonat von {year} ist Monat {month}.',
      leapNone: 'Dieses Jahr hat keinen Schaltmonat.',
      unitYear: '',
      unitMonth: '',
      unitDay: '',
      leapWord: 'Schaltmonat',
      plainWord: 'Normalmonat',
      errLunarRange: 'Monddaten gibt es von 1900 bis 2050.',
      errLunarDate: 'Dieses Monddatum gibt es nicht – bitte den Kalender prüfen.',
      readingEyebrow: 'TIEFER GELESEN',
      readingTitle: 'Die Mitgift deiner Geburt, der Weg davor',
      readingLead: 'Charakter, Geld, Beziehungen und das laufende Jahr, gelesen aus vier Säulen und fünf Elementen.',
      traitLabel: 'Charakter und Temperament',
      strengthLabel: 'Kraft deiner Energie',
      strengthStrong: 'Deine Energie ist fest',
      strengthBalanced: 'Deine Energie ist ausgeglichen',
      strengthWeak: 'Deine Energie ist fein',
      wealthLabel: 'Geld und Beruf',
      relationLabel: 'Liebe, Familie, Bindungen',
      flowLabel: 'Der Fluss von {y1} und {y2}',
      flowLine: '{year} · {ganzhi} — ein Jahr des {tenGod}',
      dailyLabel: 'Der Schritt von heute',
      dailyColor: 'Glücksfarbe',
      dailyNumbers: 'Glückszahlen',
      dailyAdvice: 'Rat für heute',
      dailyToday: 'Heute, {date}, trägt {tenGod}',
      chemiEyebrow: 'K-STAR-CHEMIE',
      chemiTitle: 'Deine Chemie mit dieser Person',
      chemiLead: 'Lieblingsstar, Partner, Freundin: Name und Geburtsdatum eingeben, und die Chemie-Note wird berechnet.',
      chemiPartnerName: 'Name',
      chemiPartnerDate: 'Geburtsdatum',
      chemiNamePlaceholder: 'z. B. IU, Cha Eun-woo, mein Lieblingsstar',
      chemiHint: 'Name und Geburtsdatum genügen. Ohne Uhrzeit wird mit drei Säulen gelesen.',
      errChemiName: 'Bitte gib den Namen der Person ein.',
      chemiPartnerTime: 'Ihre Geburtszeit',
      chemiPartnerUnknown: 'Ich kenne die Zeit nicht',
      chemiSubmit: 'Chemie ansehen',
      chemiScore: 'Chemie',
      chemiReasons: 'Warum ihr passt',
      chemiLine: 'Chemie in einer Zeile',
      chemiSave: 'Chemie-Karte speichern (PNG)',
      chemiChange: 'Mit jemand anderem vergleichen',
      chemiMe: 'Du',
      chemiBreakdown: 'Wie die Note entsteht',
      bdElement: 'Elemente',
      bdDayMaster: 'Tagesmeister',
      bdBranch: 'Tageszweige',
      bdTenGod: 'Zehn Götter',
      chemiNeedChart: 'Lies zuerst dein eigenes Chart, dann öffnet sich die Chemie.',
      chemiDisclaimer: 'Chemie ist eine kulturelle Lesung, die zwei Charts zum Vergnügen nebeneinanderlegt.',
      chemiScoreOf: '{score}'
    },
    terms: {
      relation: { combine: 'harmonisches Paar', triad: 'Stützdreieck', clash: 'Gegensatz', punish: 'Reibung', harm: 'Fehlpassung', none: 'keine direkte Verbindung' }
    },
    deep: {
      traits: [
        'Etwas in dir will gerade nach oben wachsen. Ist ein Ziel gesetzt, machst du aus Hängen Wege, und du gibst anderen einen Maßstab, wenn sie schwanken. Vom Gebogenwerden erholst du dich langsam – sich zu beugen ist dein Mittel.',
        'Du steigst, indem du dich sanft windest, und kommst trotzdem an. Du liest einen Raum schnell und nähst Menschen zusammen. Sag das Schwierige einmal laut, bevor es in dir hart wird.',
        'Du zeigst die Dinge offen, wie die Mittagssonne. Du hellst den Raum auf und sammelst Menschen, und teilst lieber, als zu verbergen. Du hältst länger, wenn du den sinkenden Vorrat bemerkst und ruhst.',
        'Du wärmst, was nahe ist, wie eine Kerze. Mit einem Menschen gehst du tief, hörst, was Worte verschweigen, und liest Gesichter. Übe, die Hand zu reichen, statt allein abzubrennen.',
        'Du hältst deinen Platz wie ein Berg. Menschen und Arbeit ruhen auf deiner Mitte, und du behältst Versprechen über Jahre. Wechsle den Platz, damit Standhaftigkeit nicht Starrheit wird.',
        'Du ziehst heran wie ein fettes Feld. Deine Hände sorgen schnell, was alle entlastet, und im Praktischen bist du stark. Zieh eine Grenze, damit du nicht auch den Anteil anderer trägst.',
        'Du entscheidest schnell, wie hartes Metall. Du nimmst das Überflüssige weg, setzt die Regel, und einmal entschieden drückst du es durch. Schärfe auch das letzte Wort – eine Klinge schneidet Menschen.',
        'Du polierst die Maserung wie ein Juwel. Deine Sinne fangen kleinste Unterschiede, und du führst Qualität bis zum Ende. Sei so großzügig im eigenen Lob, wie du streng bist.',
        'Du fließt breit wie ein großer Strom. Dein Denken geht tief und weit, und blockiert findest du den Umweg. Setz einen Damm, damit Fließen nicht Treiben wird.',
        'Du sickerst still hinein wie feiner Regen. Beobachtung und Intuition sagen dir, was andere fühlen, und du bleibst lange. Sag laut, was du willst, statt nur nach innen zu ziehen.'
      ],
      strength: {
        strong: 'Deine Energie ist fest. Du drückst kräftig, also setz die Ruhetage zuerst in den Kalender, dann kommst du weit.',
        balanced: 'Deine Energie steht gleichmäßig. Du neigst zu keiner Seite und passt dich schnell jedem Tisch an.',
        weak: 'Deine Energie ist fein. Statt alles allein zu tragen, halte Menschen und Werkzeuge nah und baue in kleinen Schritten.'
      },
      wealth: [
        'Geld kommt vom Wachsenlassen. Du verdienst, wo Zeit zum Kapital wird – Lehre, Inhalte, Vertrieb, Menschen ausbilden. Setz einen Erntezyklus, statt auf einen großen Schlag zu zielen.',
        'Geld kommt vom Gesehenwerden. Name und Ruf sind der Umsatz, also zahlt Arbeit, die zeigt und spricht. Leg beiseite, solange der Schwung da ist, und schieb einen aufgeregten Kauf einen Tag auf.',
        'Geld kommt von dem, was sich ansammelt. Immobilien und greifbare Werte halten den Wert. Aus Großzügigkeit zu verleihen ist dein Leck – setz die Grenze vorher.',
        'Geld kommt von der Ordnung. Mit Regel und Ablauf bleibt der Gewinn, und du bist stark, wo Zahlen sichtbar sind. Lass Luft in Beziehungen, damit niemand nur ein Preis wird.',
        'Geld kommt vom Fluss. Du verdienst, indem du Bewegung liest und Information bewegst und mehrere Wege offen hältst. Du brauchst ein Buch, das Lecks im Takt des Eingangs schließt.'
      ],
      wealthNote: {
        none: 'Dein Reichtumsstern ist leer, darum entscheidet weniger dein Verdienst als deine Spargewohnheit über Geld. Trenn die Konten und setz feste Lastschrifttermine.',
        many: 'Mehrere Reichtumssterne bedeuten viele Kanäle. Geld kommt von vielen Seiten, ebenso die Zersplitterung – halte ein Hauptkonto in der Mitte.'
      },
      relation: [
        'Bindungen öffnen sich mit Menschen, die mit dir wachsen. Du bleibst bei denen, die dich achten, in dieselbe Richtung schauen und regelmäßig da sind statt zu reden. Zu viel Lenken verbiegt die Beziehung.',
        'Bindungen öffnen sich mit Menschen, die dich erhellen. Du passt zu denen, die klare Worte mögen und deren Gesicht heller wird, wenn du kommst. Wenn die Hitze sinkt, leg einen neuen Funken nach, ohne Angst.',
        'Bindungen öffnen sich mit Menschen, auf die man sich verlassen kann. Gehaltene Versprechen und ein gemerktes Essen öffnen dich, und du sorgst lange für Familie. Verwechsle Dulden nicht mit Lieben.',
        'Bindungen öffnen sich mit Menschen, die die Form wahren. Du bist ruhig bei denen, deren Worte zu den Taten passen und die die Grenze achten. Sag den kleinen Kummer am selben Tag, bevor er sich sammelt.',
        'Bindungen öffnen sich mit Menschen, die deine Tiefe sehen. Du bleibst bei denen, die die Strömung ohne Worte lesen und deine Zeit achten. Schweigst du zu lange, liest der andere eine geschlossene Tür.'
      ],
      relationNote: {
        none: 'Der Stern, der dich stützt, ist selten, also entscheidest du selbst. Statt zu warten, gewählt zu werden, frag zuerst – dann wird es viel leichter.',
        many: 'Mehrere stützende Sterne lassen Zusagen dein Leben stark bestimmen. Halte einen Satz zum Absagen bereit, damit du deinen Anteil nicht verlierst, während du alle Erwartungen erfüllst.'
      },
      flow: [
        'Ein Jahr, um mit eigener Kraft zu drücken. Alleinentscheidungen und Neuanfänge laufen gut; mach es nicht, ohne es zu sagen.',
        'Ein Jahr von Wettbewerb und Ausgaben. Stopf zuerst die Lecks und halte Absprachen schriftlich fest.',
        'Ein Jahr, in dem Talent zu Geld wird. Mach und drück mehr aus, ohne den Körper zu überziehen.',
        'Ein Jahr, in dem Worte und Handwerk sichtbar werden. Stark in Gestaltung, Werbung, Lehre – achte auf Worte nach oben.',
        'Ein Jahr unerwarteten Geldes und unerwarteter Chancen. Lieber mehrere dünne Wetten als eine große: eine öffnet sich.',
        'Ein Jahr, das still anwächst. Gehalt, Verträge und Sparen sind stark, und es passt zu großen Entscheidungen wie Heirat oder Kauf.',
        'Ein Jahr von Druck und Wandel zugleich. Drück weniger und wechsle das Brett – das Wachstum ist größer.',
        'Ein Jahr, in dem die Position sich setzt. Förderlich für Beförderung, Ernennung und Verfahren; wer die Regel hält, gewinnt.',
        'Ein Jahr neuer Studien und Werkzeuge. Gut zum Lernen, für Zertifikate und Umzug, doch zu viel Denken bremst die Tat.',
        'Ein Jahr, in dem Fürsorge und Unterstützung kommen. Hilfe von Älteren und Familie, und Papiere, Verträge und Lernen laufen gut.'
      ],
      flowRelation: {
        combine: 'Das Jahr verbindet sich mit deinem Tageszweig, darum laufen Bindungen und Zusammenarbeit weich.',
        clash: 'Das Jahr stößt auf deinen Tageszweig: Umzüge, Jobwechsel und Beziehungswechsel sind wahrscheinlich. Prüfe zweimal, eile nie.',
        harm: 'Das Jahr steht schräg zu deinem Tageszweig und bringt kleine Reibung in Worten und Papieren. Lies den Vertrag zweimal.',
        none: 'Keine besondere Reibung mit deinem Tageszweig – geh in deinem Tempo.'
      },
      daily: [
        'Heute passt dein eigenes Tempo. Erledige zuerst eine Sache, die du für dich aufgeschoben hast.',
        'Heute hängen sich Ausgaben und Wettbewerb an. Prüf die Geldbörse noch einmal und ordne statt zu vergleichen.',
        'Ein guter Tag zum Machen und Reden. Notier eine Idee – sie wird bald Geld.',
        'Heute gehen Worte schnell. Lies vor dem Senden noch einmal und nutz das Tempo zum Gestalten.',
        'Unerwartetes Geld und Begegnungen streifen heute vorbei. Probier klein, setz nichts Großes.',
        'Zahlen und Zusagen sind heute stark. Rechne ab, spar und schließ Verträge heute ab, dann bleibt es sauber.',
        'Heute kommt Druck. Ändere die Reihenfolge statt dagegenzudrücken, dann kannst du atmen.',
        'Amtliches begünstigt dich heute. Beende den Aufschub bei Meldung, Papier und Anruf.',
        'Lernen kommt heute gut an. Frag nach einer Sache, die du nicht wusstest, und eine Tür öffnet sich.',
        'Ein guter Tag, Hilfe zu bekommen. Trag es nicht allein – frag jemanden.'
      ],
      colors: ['zartes Grün · Blaugrün', 'Zinnoberrot', 'Ockergelb', 'Weiß · Silber', 'Indigo · Schwarz']
    },
    chemi: {
      band: {
        soul: 'Ohne Worte verstanden – eine Bindung, die du lange nah halten willst.',
        spark: 'Ihr stoßt zusammen und kommt euch wieder näher – ein neuer Reiz füreinander.',
        steady: 'Bequem und dauerhaft – gebaut aus gewöhnlichen Tagen, nicht aus großen Ereignissen.',
        work: 'Sehr verschiedene Menschen – teilt die Rollen, dann werdet ihr gute Kollegen.',
        friction: 'Verschiedene Temperaturen – je näher, desto mehr muss jedes Tempo geachtet werden.'
      },
      reason: {
        stemCombine: 'Eure Tagesmeister bilden ein Himmelspaar ({a}·{b}), darum ist die Anziehung von Anfang an stark.',
        daySupport: 'Eure Tagesmeister nähren einander, darum füllt das Zusammensein die Energie.',
        daySame: 'Tagesmeister gleichen Elements – Worte kommen an und Tempi passen sich leicht an.',
        dayTension: 'Eure Tagesmeister drücken einander, darum zählen Rollen und Grenzen mehr, je näher ihr kommt.',
        branchCombine: 'Eure Tageszweige bilden ein {relation}, darum passt der Alltagsrhythmus gut.',
        branchClash: 'Eure Tageszweige stoßen zusammen, darum reibt es in den Alltagsgewohnheiten.',
        branchHarm: 'Eure Tageszweige tragen Reibung, darum hinterlassen schnelle Worte Spuren.',
        fill: 'Die {element}-Energie des anderen füllt deine Lücke um {value}.',
        gapFill: 'Der andere trägt das {element}, das deinem Chart fehlt – das bringt dich ins Gleichgewicht.'
      }
    }
  };

  /* ── Português ─────────────────────────────────────────────── */
  V2.pt = {
    ui: {
      calendarType: 'Calendário',
      calSolar: 'Solar',
      calLunar: 'Lunar',
      calLunarLeap: 'Lunar bissexto',
      calHint: 'Escolha lunar se o seu aniversário é guardado assim, e marque o mês bissexto se houver.',
      lunarNote: 'Sua data lunar {lunar} foi convertida para {solar} no mapa.',
      lunarBirth: 'Lunar {date}',
      leapAvailable: 'O mês bissexto de {year} é o mês {month}.',
      leapNone: 'Este ano não tem mês bissexto.',
      unitYear: '',
      unitMonth: '',
      unitDay: '',
      leapWord: 'bissexto',
      plainWord: 'comum',
      errLunarRange: 'Datas lunares vão de 1900 a 2050.',
      errLunarDate: 'Essa data lunar não existe; confira o calendário.',
      readingEyebrow: 'A FUNDO',
      readingTitle: 'A fibra que você trouxe e o caminho adiante',
      readingLead: 'Caráter, dinheiro, vínculos e o ano corrente, lidos nos seus quatro pilares e cinco elementos.',
      traitLabel: 'Caráter e temperamento',
      strengthLabel: 'Força da sua energia',
      strengthStrong: 'Sua energia é firme',
      strengthBalanced: 'Sua energia é equilibrada',
      strengthWeak: 'Sua energia é delicada',
      wealthLabel: 'Dinheiro e trabalho',
      relationLabel: 'Amor, família, laços',
      flowLabel: 'O fluxo de {y1} e {y2}',
      flowLine: '{year} · {ganzhi} — um ano de {tenGod}',
      dailyLabel: 'O passo de hoje',
      dailyColor: 'Cor da sorte',
      dailyNumbers: 'Números da sorte',
      dailyAdvice: 'Conselho de hoje',
      dailyToday: 'Hoje, {date}, traz {tenGod}',
      chemiEyebrow: 'QUÍMICA COM K-STARS',
      chemiTitle: 'Sua química com esta pessoa',
      chemiLead: 'Uma estrela favorita, o par ou um amigo: informe um nome e uma data de nascimento e a nota de química é calculada.',
      chemiPartnerName: 'Nome',
      chemiPartnerDate: 'Data de nascimento',
      chemiNamePlaceholder: 'ex.: IU, Cha Eun-woo, minha estrela favorita',
      chemiHint: 'Basta o nome e a data de nascimento. Sem a hora, a leitura é feita com três pilares.',
      errChemiName: 'Escreva o nome da pessoa para comparar.',
      chemiPartnerTime: 'Hora de nascimento dela',
      chemiPartnerUnknown: 'Não sei a hora',
      chemiSubmit: 'Ver a química',
      chemiScore: 'Química',
      chemiReasons: 'Por que combinam',
      chemiLine: 'Química em uma linha',
      chemiSave: 'Salvar cartão (PNG)',
      chemiChange: 'Comparar outra pessoa',
      chemiMe: 'Você',
      chemiBreakdown: 'Como a nota é feita',
      bdElement: 'Elementos',
      bdDayMaster: 'Mestres do Dia',
      bdBranch: 'Ramos do dia',
      bdTenGod: 'Dez Deuses',
      chemiNeedChart: 'Leia primeiro o seu mapa; a química abre depois.',
      chemiDisclaimer: 'Química é uma leitura cultural que coloca dois mapas lado a lado, por diversão.',
      chemiScoreOf: '{score}'
    },
    terms: {
      relation: { combine: 'par harmonioso', triad: 'triângulo de apoio', clash: 'choque', punish: 'atrito', harm: 'descompasso', none: 'sem ligação direta' }
    },
    deep: {
      traits: [
        'Algo em você quer crescer reto para cima. Com a meta posta, transforma ladeiras em caminhos e dá aos outros um critério quando vacilam. Recupera-se devagar de um dobrado: aprender a ceder é o seu remédio.',
        'Você sobe enrolando com jeito e ainda chega. Lê rápido um ambiente e costura as pessoas. Diga uma vez em voz alta o que é difícil, antes que endureça dentro de você.',
        'Você mostra as coisas de frente, como o sol do meio-dia. Ilumina o lugar e reúne gente, e prefere dividir a esconder. Dura mais quando percebe o combustível baixando e descansa.',
        'Você aquece o que está perto, como uma vela. Vai fundo com uma pessoa, escuta o que as palavras calam e lê rostos. Pratique estender a mão em vez de queimar sozinho.',
        'Você mantém o lugar como uma montanha. Gente e trabalho se apoiam no seu centro, e você lembra promessas por anos. Mude de lugar às vezes para que a firmeza não vire teimosia.',
        'Você cultiva como um campo fértil. Suas mãos cuidam rápido, o que alivia todos, e você é forte no prático. Trace um limite para não carregar também a parte do outro.',
        'Você decide rápido, como metal duro. Tira o excesso, fixa a regra e, decidido, empurra. Afie também a última palavra: um fio corta pessoas.',
        'Você apura a veia como uma joia. Seus sentidos pegam diferenças mínimas e você leva a qualidade até o fim. Seja tão generoso no elogio a si quanto é exigente.',
        'Você corre largo como um grande rio. Pensa fundo e grande, e travado encontra o desvio. Ponha uma barragem para que correr não vire deriva.',
        'Você se infiltra em silêncio como chuva fina. Observação e intuição dizem o que os outros sentem, e você fica muito tempo. Diga em voz alta o que quer, não só para dentro.'
      ],
      strength: {
        strong: 'Sua energia é firme. Você empurra forte, então coloque os descansos primeiro na agenda e irá longe.',
        balanced: 'Sua energia está parelha. Você não pende para lado nenhum, então se adapta rápido a qualquer mesa.',
        weak: 'Sua energia é delicada. Em vez de carregar tudo, mantenha pessoas e ferramentas perto e construa em passos pequenos.'
      },
      wealth: [
        'O dinheiro vem de fazer crescer. Você ganha onde o tempo vira ativo: ensino, conteúdo, distribuição, formar gente. Fixe um ciclo de colheita em vez de mirar um golpe único.',
        'O dinheiro vem de ser visto. Seu nome e reputação são o faturamento, então o trabalho que mostra e fala paga. Guarde enquanto o impulso dura e adie uma compra empolgada em um dia.',
        'O dinheiro vem do que se acumula. Imóveis e bens tangíveis seguram o valor. Emprestar por generosidade é o seu vazamento: fixe a linha antes.',
        'O dinheiro vem da ordem. Com regra e processo o lucro fica, e você é forte onde os números aparecem. Deixe espaço nas relações para que ninguém seja só um preço.',
        'O dinheiro vem do fluxo. Você ganha lendo movimento e movendo informação, e mantendo várias rotas abertas. Precisa de um livro que tampe os vazamentos no ritmo da entrada.'
      ],
      wealthNote: {
        none: 'Sua estrela de riqueza está vazia, então o dinheiro se decide mais pelo hábito de guardar do que pelo quanto ganha. Separe as contas e marque as datas de débito automático.',
        many: 'Várias estrelas de riqueza significam muitos canais. O dinheiro chega de vários lados, e a gestão se espalha: deixe uma conta principal no centro.'
      },
      relation: [
        'Os laços abrem com quem cresce ao seu lado. Você fica com quem respeita, olha na mesma direção e aparece com constância, não com discurso. Dirigir demais torce a relação.',
        'Os laços abrem com quem ilumina você. Combina com quem acolhe a palavra franca e cujo rosto clareia quando você chega. Quando o calor baixar, ponha uma faísca nova sem medo.',
        'Os laços abrem com quem é confiável. Promessas cumpridas e uma refeição lembrada abrem você, e cuida da família por muito tempo. Não confunda aguentar com amar.',
        'Os laços abrem com quem guarda as formas. Você fica à vontade com quem faz o que diz e respeita a linha. Diga a mágoa pequena no mesmo dia, antes de acumular.',
        'Os laços abrem com quem vê sua profundidade. Você fica com quem lê a corrente sem palavras e respeita seu tempo. Calar demais e o outro lê uma porta fechada.'
      ],
      relationNote: {
        none: 'A estrela que te sustenta é rara, então você decide sozinho. Em vez de esperar ser escolhido, peça primeiro e tudo fica muito mais fácil.',
        many: 'Várias estrelas de sustento fazem os compromissos pesarem na sua vida. Tenha uma frase de recusa pronta para não perder sua parte enquanto atende a todos.'
      },
      flow: [
        'Um ano para empurrar com a própria força. Decisões solo e começos vão bem; não faça sem contar a ninguém.',
        'Um ano de competição e gasto. Tampe os vazamentos primeiro e registre por escrito o combinado com as pessoas.',
        'Um ano em que o talento vira dinheiro. Crie e expresse mais, sem passar do limite do corpo.',
        'Um ano em que palavras e ofício aparecem. Forte em criação, divulgação e aula; cuide do que diz para cima.',
        'Um ano de dinheiro e chances inesperadas. Melhor várias apostas finas que uma grande: uma vai abrir.',
        'Um ano que acumula em silêncio. Salário, contratos e poupança são fortes, e serve para decisões grandes como casar ou comprar.',
        'Um ano de pressão e mudança juntas. Empurre menos e troque o tabuleiro: o crescimento é maior.',
        'Um ano em que a posição se firma. Favorece promoção, nomeação e processos; ganha quem respeita a regra.',
        'Um ano de novos estudos e ferramentas. Bom para aprender, certificar e mudar de casa, embora pensar demais atrase a ação.',
        'Um ano em que chegam cuidado e apoio. Ajuda dos mais velhos e da família, e papéis, contratos e estudo correm bem.'
      ],
      flowRelation: {
        combine: 'O ano se enlaça com seu ramo do dia, então vínculos e cooperação fluem.',
        clash: 'O ano choca com seu ramo do dia: mudanças de casa, de trabalho e de relação são prováveis. Não corra, vá confirmando.',
        harm: 'O ano fica em ângulo com seu ramo do dia e traz atrito em palavras e papéis. Leia o contrato duas vezes.',
        none: 'Sem atrito especial com seu ramo do dia: siga no seu ritmo.'
      },
      daily: [
        'Hoje combina com o seu ritmo. Termine primeiro algo que adiou para você.',
        'Hoje gasto e competição grudam. Confira a carteira de novo e organize em vez de comparar.',
        'Bom dia para fazer e falar. Anote uma ideia: logo vira dinheiro.',
        'Hoje as palavras correm. Leia mais uma vez antes de enviar e use a velocidade para criar.',
        'Dinheiro e encontros inesperados passam de raspão hoje. Tente pequeno, não aposte grande.',
        'Hoje números e promessas estão fortes. Acerte contas, poupança e contratos e fica limpo.',
        'Hoje chega pressão. Mude a ordem em vez de empurrar e você respira.',
        'O oficial favorece você hoje. Termine a declaração, o papel e a ligação pendentes.',
        'Hoje o aprendizado entra bem. Pergunte uma coisa que não sabia e uma porta abre.',
        'Bom dia para receber ajuda. Não segure sozinho: pergunte a alguém.'
      ],
      colors: ['Verde broto · turquesa', 'Vermelho carmim', 'Ocre amarelo', 'Branco · prata', 'Índigo · preto']
    },
    chemi: {
      band: {
        soul: 'Se entendem sem falar: um laço que você quer manter por perto por muito tempo.',
        spark: 'Colidem e se aproximam de novo: um estímulo novo um para o outro.',
        steady: 'Confortável e duradouro: feito de dias comuns, não de grandes acontecimentos.',
        work: 'Pessoas muito diferentes: dividam os papéis e viram bons colegas.',
        friction: 'Temperaturas diferentes: quanto mais perto, mais é preciso respeitar o ritmo do outro.'
      },
      reason: {
        stemCombine: 'Seus Mestres do Dia formam par celeste ({a}·{b}), então a atração é forte desde o início.',
        daySupport: 'Seus Mestres do Dia se alimentam, então estar juntos enche a energia.',
        daySame: 'Mestres do Dia do mesmo elemento: as palavras chegam e os ritmos se alinham.',
        dayTension: 'Seus Mestres do Dia se pressionam, então papéis e limites contam mais ao se aproximar.',
        branchCombine: 'Seus ramos do dia formam {relation}, então o ritmo diário encaixa.',
        branchClash: 'Seus ramos do dia se chocam, então os hábitos são onde se tropeça.',
        branchHarm: 'Seus ramos do dia trazem atrito: palavras rápidas deixam marca.',
        fill: 'A energia de {element} do outro preenche sua lacuna em {value}.',
        gapFill: 'O outro tem o {element} que falta no seu mapa, e isso equilibra você.'
      }
    }
  };

  /* ── Tiếng Việt ─────────────────────────────────────────────── */
  V2.vi = {
    ui: {
      calendarType: 'Lịch',
      calSolar: 'Dương lịch',
      calLunar: 'Âm lịch',
      calLunarLeap: 'Âm nhuận',
      calHint: 'Chọn âm lịch nếu ngày sinh của bạn ghi theo âm lịch, và đánh dấu tháng nhuận nếu có.',
      lunarNote: 'Ngày âm lịch {lunar} đã được đổi sang {solar} để lập lá số.',
      lunarBirth: 'Âm lịch {date}',
      leapAvailable: 'Tháng nhuận của năm {year} là tháng {month}.',
      leapNone: 'Năm này không có tháng nhuận.',
      unitYear: '',
      unitMonth: '',
      unitDay: '',
      leapWord: 'nhuận',
      plainWord: 'thường',
      errLunarRange: 'Âm lịch xem được từ 1900 đến 2050.',
      errLunarDate: 'Ngày âm lịch này không có, vui lòng kiểm tra lịch.',
      readingEyebrow: 'LUẬN SÂU',
      readingTitle: 'Chất trời cho và dòng chảy phía trước',
      readingLead: 'Tính cách, tiền bạc, duyên phận và năm nay, đọc từ bốn trụ và năm hành.',
      traitLabel: 'Tính cách, khí chất bẩm sinh',
      strengthLabel: 'Độ mạnh của khí',
      strengthStrong: 'Khí của bạn vững',
      strengthBalanced: 'Khí của bạn đều',
      strengthWeak: 'Khí của bạn mảnh',
      wealthLabel: 'Tiền bạc và sự nghiệp',
      relationLabel: 'Tình cảm, gia đình, duyên',
      flowLabel: 'Dòng chảy {y1} và {y2}',
      flowLine: '{year} · {ganzhi} — năm của {tenGod}',
      dailyLabel: 'Một bước hôm nay',
      dailyColor: 'Màu may mắn',
      dailyNumbers: 'Số may mắn',
      dailyAdvice: 'Lời khuyên hôm nay',
      dailyToday: 'Hôm nay {date} mang {tenGod}',
      chemiEyebrow: 'HỢP NHAU CÙNG K-STAR',
      chemiTitle: 'Độ hợp giữa bạn và người này',
      chemiLead: 'Thần tượng bạn thích, người yêu hay một người bạn — nhập tên và ngày sinh là tính ra điểm hợp nhau.',
      chemiPartnerName: 'Tên',
      chemiPartnerDate: 'Ngày sinh',
      chemiNamePlaceholder: 'ví dụ: IU, Cha Eun-woo, thần tượng của tôi',
      chemiHint: 'Chỉ cần tên và ngày sinh. Không biết giờ vẫn xem được bằng ba trụ.',
      errChemiName: 'Hãy nhập tên người bạn muốn xem.',
      chemiPartnerTime: 'Giờ sinh của người ấy',
      chemiPartnerUnknown: 'Không biết giờ',
      chemiSubmit: 'Xem độ hợp',
      chemiScore: 'Độ hợp',
      chemiReasons: 'Vì sao hợp nhau',
      chemiLine: 'Một dòng về độ hợp',
      chemiSave: 'Lưu thiệp hợp nhau (PNG)',
      chemiChange: 'So với người khác',
      chemiMe: 'Bạn',
      chemiBreakdown: 'Cách tính điểm',
      bdElement: 'Bù đắp ngũ hành',
      bdDayMaster: 'Nhật chủ',
      bdBranch: 'Chi ngày',
      bdTenGod: 'Thập thần',
      chemiNeedChart: 'Xem lá số của bạn trước thì phần độ hợp mới mở.',
      chemiDisclaimer: 'Độ hợp là cách đọc văn hóa, đặt hai lá số cạnh nhau để vui.',
      chemiScoreOf: '{score}'
    },
    terms: {
      relation: { combine: 'lục hợp', triad: 'tam hợp', clash: 'xung', punish: 'hình', harm: 'hại', none: 'không liên hệ trực tiếp' }
    },
    deep: {
      traits: [
        'Có gì trong bạn muốn vươn thẳng lên. Khi đã đặt mục tiêu, bạn biến dốc thành đường, và cho người khác một chuẩn khi họ chao đảo. Bị bẻ một lần thì lâu hồi, nên biết uốn là liều thuốc của bạn.',
        'Bạn leo bằng cách quấn mềm, và vẫn tới nơi. Bạn đọc nhanh không khí và nối người với người. Hãy nói thẳng một lần điều khó nói, trước khi nó cứng lại trong lòng.',
        'Bạn phơi ra rõ ràng như mặt trời giữa trưa. Bạn làm sáng cả gian và kéo người lại, thà chia sẻ hơn che giấu. Nhận ra lúc nhiên liệu cạn mà nghỉ thì sẽ sáng lâu.',
        'Bạn sưởi ấm cái gần mình như ngọn nến. Bạn sâu và tinh với một người, nghe được điều lời nói bỏ qua, và đọc được ánh mắt. Tập đưa tay ra thay vì tự cháy một mình.',
        'Bạn giữ một chỗ như ngọn núi. Người và việc dựa vào cái tâm không lay của bạn, và bạn nhớ lời hứa nhiều năm. Thỉnh thoảng đổi chỗ để vững không thành cố chấp.',
        'Bạn nuôi lớn như thửa ruộng tốt. Tay bạn chăm nhanh nên quanh bạn dễ chịu, và bạn mạnh ở việc thực. Vạch một ranh giới để không mang cả phần của người khác.',
        'Bạn quyết nhanh như sắt cứng. Bạn bỏ phần thừa, đặt chuẩn, và đã quyết là đẩy tới. Mài lại câu cuối nữa, vì lưỡi sắc làm người khác đau.',
        'Bạn chuốt vân như viên ngọc. Giác quan bạn bắt được khác biệt nhỏ, và bạn đưa độ hoàn thiện tới cuối. Hãy rộng tay khen mình như bạn nghiêm với mình.',
        'Bạn chảy rộng như dòng sông lớn. Nghĩ sâu và lớn, và khi tắc bạn biết đường vòng. Đặt một cái đập để chảy không thành trôi.',
        'Bạn thấm vào lặng lẽ như mưa bụi. Quan sát và trực giác nói cho bạn biết người khác cảm gì, và bạn ở rất lâu. Hãy nói ra điều mình muốn, đừng chỉ thấm vào trong.'
      ],
      strength: {
        strong: 'Khí của bạn vững. Bạn đẩy mạnh, nên đưa ngày nghỉ vào lịch trước thì sẽ đi xa.',
        balanced: 'Khí của bạn đều. Bạn không nghiêng bên nào nên thích nghi nhanh với mọi cuộc.',
        weak: 'Khí của bạn mảnh. Đừng mang hết một mình, hãy để người và công cụ bên cạnh và xây từng bước nhỏ.'
      },
      wealth: [
        'Tiền đến từ việc nuôi lớn. Bạn kiếm ở nơi thời gian thành tài sản: dạy học, nội dung, phân phối, đào tạo người. Đặt chu kỳ thu hoạch thay vì chờ một cú lớn.',
        'Tiền đến từ việc được thấy. Tên và tiếng là doanh thu, nên việc trình bày và nói sẽ trả cho bạn. Gửi tiết kiệm khi đà còn, và hoãn một ngày món mua lúc hứng.',
        'Tiền đến từ cái tích lại. Nhà đất và của cải hữu hình giữ giá. Cho vay vì thương là lỗ hổng của bạn, hãy đặt ranh giới trước.',
        'Tiền đến từ trật tự. Có quy tắc và quy trình thì lợi nhuận ở lại, và bạn mạnh ở nơi con số hiện ra. Để khoảng thở trong quan hệ để người không thành cái giá.',
        'Tiền đến từ dòng chảy. Bạn kiếm bằng đọc chuyển động và chuyển thông tin, và giữ nhiều đường cùng mở. Bạn cần một cuốn sổ chặn chỗ rỉ đúng nhịp tiền vào.'
      ],
      wealthNote: {
        none: 'Sao tài của bạn trống, nên tiền quyết ở thói quen giữ hơn là sức kiếm. Tách tài khoản và đặt ngày tự động chuyển.',
        many: 'Có nhiều sao tài nghĩa là nhiều đường tiền. Tiền vào từ nhiều phía, nhưng quản lý dễ tản, hãy để một tài khoản chính ở giữa.'
      },
      relation: [
        'Duyên mở với người lớn lên cùng bạn. Bạn ở lại với người tôn trọng mình, nhìn cùng hướng và xuất hiện đều đặn chứ không nói suông. Can thiệp quá sẽ làm cong quan hệ.',
        'Duyên mở với người làm bạn sáng lên. Bạn hợp với người đón nhận lời thẳng và mặt sáng lên khi bạn tới. Khi hơi nóng giảm, hãy thêm một tia lửa mới, đừng sợ.',
        'Duyên mở với người có thể dựa vào. Lời hứa giữ và một bữa ăn được nhớ làm bạn mềm, và bạn chăm gia đình rất lâu. Đừng nhầm chịu đựng với yêu thương.',
        'Duyên mở với người giữ lễ. Bạn dễ chịu với người nói đi đôi làm và tôn trọng ranh giới. Nói điều tủi nhỏ ngay hôm đó, trước khi nó chất lại.',
        'Duyên mở với người thấy được chiều sâu của bạn. Bạn ở lại với người đọc dòng chảy không cần lời và tôn trọng thời gian của bạn. Giữ kín quá lâu, người kia đọc thành cửa đóng.'
      ],
      relationNote: {
        none: 'Sao nâng đỡ bạn hiếm, nên bạn tự quyết rất mạnh. Đừng chờ được chọn, hãy hỏi trước và mọi thứ nhẹ hơn nhiều.',
        many: 'Nhiều sao nâng đỡ khiến lời hứa với người chi phối đời bạn. Chuẩn bị sẵn một câu từ chối để không mất phần của mình khi chiều tất cả.'
      },
      flow: [
        'Năm để đẩy bằng sức mình. Tự quyết và khởi đầu thuận, nhưng đừng làm một mình mà không nói.',
        'Năm cạnh tranh và chi tiêu tăng. Bịt chỗ rỉ trước, và ghi lại bằng giấy những gì thỏa thuận với người.',
        'Năm tài năng thành tiền. Làm và bày tỏ nhiều hơn, trong giới hạn không hành xác cơ thể.',
        'Năm lời nói và tay nghề lộ ra. Mạnh ở sáng tạo, quảng bá, giảng dạy, nhưng coi chừng lời với người trên.',
        'Năm tiền và cơ hội bất ngờ đi qua. Đặt vài cược mỏng hơn một cược lớn, sẽ có chỗ mở.',
        'Năm tích đều. Lương, hợp đồng, tiết kiệm mạnh, và hợp cho quyết định lớn như cưới hay mua bán.',
        'Năm áp lực và thay đổi cùng tới. Đẩy ít hơn mà đổi bàn cờ thì lại lớn hơn.',
        'Năm vị trí được định. Thuận cho thăng chức, bổ nhiệm, thủ tục, và người giữ luật thắng.',
        'Năm học và công cụ mới đi vào. Tốt cho học, chứng chỉ, chuyển nhà, nhưng nghĩ nhiều dễ chậm làm.',
        'Năm chăm sóc và hậu thuẫn tới. Được người trên và gia đình giúp, giấy tờ, hợp đồng, học hành đều xuôi.'
      ],
      flowRelation: {
        combine: 'Năm ăn khớp với chi ngày của bạn nên duyên và hợp tác êm.',
        clash: 'Năm xung chi ngày, dễ có chuyển nhà, đổi việc, đổi quan hệ. Đừng vội, vừa đi vừa xác nhận.',
        harm: 'Năm lệch với chi ngày nên lời nói và giấy tờ có ma sát nhỏ. Đọc hợp đồng hai lần.',
        none: 'Không có ma sát đặc biệt với chi ngày, cứ đi theo nhịp của mình.'
      },
      daily: [
        'Hôm nay hợp nhịp của bạn. Làm xong trước một việc bạn đã hoãn cho mình.',
        'Hôm nay chi tiêu và cạnh tranh dễ dính. Xem lại ví lần nữa, và dọn dẹp thay vì so sánh.',
        'Ngày tốt để làm và nói. Ghi lại một ý, chẳng bao lâu nó thành tiền.',
        'Hôm nay lời nói nhanh. Đọc lại lần nữa trước khi gửi, và dùng tốc độ đó để sáng tạo.',
        'Hôm nay tiền và duyên bất ngờ chỉ lướt qua. Thử nhỏ, đừng cược lớn.',
        'Hôm nay con số và lời hứa mạnh. Quyết toán, tiết kiệm, hợp đồng làm hôm nay thì gọn.',
        'Hôm nay áp lực đi vào. Đổi thứ tự thay vì đối đầu thì sẽ thở được.',
        'Hôm nay việc công thuận. Kết thúc khai báo, giấy tờ, liên lạc còn treo.',
        'Hôm nay học vào tốt. Hỏi một điều mình chưa biết là mở được đường.',
        'Ngày tốt để nhận giúp đỡ. Đừng giữ một mình, hãy hỏi ai đó.'
      ],
      colors: ['Xanh mầm · xanh ngọc', 'Đỏ son', 'Vàng đất', 'Trắng · bạc', 'Chàm · đen']
    },
    chemi: {
      band: {
        soul: 'Hiểu nhau không cần nói — mối duyên muốn giữ bên mình thật lâu.',
        spark: 'Va vào nhau rồi lại gần nhau — mỗi người là kích thích mới cho người kia.',
        steady: 'Dễ chịu và bền — dựng bằng ngày thường chứ không bằng biến cố lớn.',
        work: 'Khác nhau nhiều — chia vai thì thành đồng nghiệp tốt.',
        friction: 'Nhiệt độ khác nhau — càng gần càng phải tôn trọng nhịp của nhau.'
      },
      reason: {
        stemCombine: 'Nhật chủ của hai người tạo thiên can hợp ({a}·{b}), nên sức hút mạnh ngay từ đầu.',
        daySupport: 'Nhật chủ của hai người nuôi nhau, nên ở cạnh nhau là khí được đầy.',
        daySame: 'Nhật chủ cùng hành — lời nói dễ tới và nhịp dễ khớp.',
        dayTension: 'Nhật chủ của hai người ép nhau, nên càng gần càng phải định vai và ranh giới.',
        branchCombine: 'Chi ngày tạo {relation}, nên nhịp sống rất khớp.',
        branchClash: 'Chi ngày xung nhau, nên thói quen sinh hoạt là chỗ va.',
        branchHarm: 'Chi ngày có hình hại, nên lời nói nhanh dễ để lại vết.',
        fill: 'Khí {element} của người ấy bù cho chỗ thiếu của bạn {value}.',
        gapFill: 'Người ấy có {element} mà lá số bạn thiếu, nên cân lại.'
      }
    }
  };

  /* ── Bahasa Indonesia ─────────────────────────────────────── */
  V2.id = {
    ui: {
      calendarType: 'Kalender',
      calSolar: 'Masehi',
      calLunar: 'Imlek',
      calLunarLeap: 'Imlek kabisat',
      calHint: 'Pilih imlek bila tanggal lahirmu dicatat begitu, dan tandai bulan kabisat bila ada.',
      lunarNote: 'Tanggal imlek {lunar} diubah ke {solar} untuk bagan.',
      lunarBirth: 'Imlek {date}',
      leapAvailable: 'Bulan kabisat {year} adalah bulan {month}.',
      leapNone: 'Tahun ini tidak ada bulan kabisat.',
      unitYear: '',
      unitMonth: '',
      unitDay: '',
      leapWord: 'kabisat',
      plainWord: 'biasa',
      errLunarRange: 'Tanggal imlek tersedia 1900 sampai 2050.',
      errLunarDate: 'Tanggal imlek itu tidak ada, periksa kalender.',
      readingEyebrow: 'TELAAH MENDALAM',
      readingTitle: 'Watak bawaan dan arus ke depan',
      readingLead: 'Watak, uang, hubungan, dan tahun berjalan, dibaca dari empat pilar dan lima unsur.',
      traitLabel: 'Watak dan temperamen',
      strengthLabel: 'Kekuatan energimu',
      strengthStrong: 'Energimu kokoh',
      strengthBalanced: 'Energimu seimbang',
      strengthWeak: 'Energimu halus',
      wealthLabel: 'Uang dan pekerjaan',
      relationLabel: 'Cinta, keluarga, ikatan',
      flowLabel: 'Arus {y1} dan {y2}',
      flowLine: '{year} · {ganzhi} — tahun {tenGod}',
      dailyLabel: 'Satu langkah hari ini',
      dailyColor: 'Warna keberuntungan',
      dailyNumbers: 'Angka keberuntungan',
      dailyAdvice: 'Saran hari ini',
      dailyToday: 'Hari ini, {date}, membawa {tenGod}',
      chemiEyebrow: 'KIMIA K-STAR',
      chemiTitle: 'Kimia kamu dengan orang ini',
      chemiLead: 'Idola favorit, pasangan, atau teman — masukkan nama dan tanggal lahir, skor kimia langsung dihitung.',
      chemiPartnerName: 'Nama',
      chemiPartnerDate: 'Tanggal lahir',
      chemiNamePlaceholder: 'mis. IU, Cha Eun-woo, idola favoritku',
      chemiHint: 'Cukup nama dan tanggal lahir. Tanpa jam pun dibaca dengan tiga pilar.',
      errChemiName: 'Masukkan nama orang yang ingin dibandingkan.',
      chemiPartnerTime: 'Jam lahir dia',
      chemiPartnerUnknown: 'Saya tidak tahu jamnya',
      chemiSubmit: 'Lihat kimia',
      chemiScore: 'Kimia',
      chemiReasons: 'Kenapa cocok',
      chemiLine: 'Kimia dalam satu baris',
      chemiSave: 'Simpan kartu (PNG)',
      chemiChange: 'Bandingkan orang lain',
      chemiMe: 'Kamu',
      chemiBreakdown: 'Cara skor terbentuk',
      bdElement: 'Unsur',
      bdDayMaster: 'Tuan Hari',
      bdBranch: 'Cabang hari',
      bdTenGod: 'Sepuluh Dewa',
      chemiNeedChart: 'Baca baganmu dulu, lalu kimia terbuka.',
      chemiDisclaimer: 'Kimia adalah bacaan budaya yang menyejajarkan dua bagan, untuk hiburan.',
      chemiScoreOf: '{score}'
    },
    terms: {
      relation: { combine: 'pasangan harmonis', triad: 'segitiga penopang', clash: 'benturan', punish: 'gesekan', harm: 'ketidakcocokan', none: 'tanpa kaitan langsung' }
    },
    deep: {
      traits: [
        'Ada sesuatu dalam dirimu yang ingin tumbuh lurus ke atas. Bila tujuan sudah ditetapkan, tanjakan pun kau jadikan jalan, dan kau memberi orang lain patokan saat mereka goyah. Kau lambat pulih dari tertekuk, jadi belajar melentur adalah obatmu.',
        'Kau memanjat dengan melilit lembut, dan tetap sampai. Kau cepat membaca suasana dan menyambung orang. Katakan sekali dengan lantang hal yang sulit, sebelum mengeras di dalam.',
        'Kau menampakkan hal terbuka seperti matahari tengah hari. Kau menerangi ruangan dan mengumpulkan orang, dan lebih suka berbagi daripada menyembunyikan. Kau bertahan lebih lama bila sadar bahan bakar menipis lalu beristirahat.',
        'Kau menghangatkan yang dekat seperti lilin. Kau dalam dan halus pada satu orang, mendengar yang tidak diucapkan kata, dan membaca wajah. Latih mengulurkan tangan alih-alih terbakar sendiri.',
        'Kau menjaga tempat seperti gunung. Orang dan pekerjaan bersandar pada pusatmu yang tak bergeser, dan kau mengingat janji bertahun-tahun. Sesekali pindah tempat agar kokoh tak jadi keras kepala.',
        'Kau menumbuhkan seperti ladang subur. Tanganmu cepat merawat sehingga sekeliling jadi ringan, dan kau kuat di kerja nyata. Tarik batas agar tidak ikut memikul bagian orang lain.',
        'Kau memutuskan cepat seperti logam keras. Kau membuang yang berlebih, memasang patokan, dan sekali putus mendorongnya. Asah juga ujung kalimat: mata pisau melukai orang.',
        'Kau menghaluskan urat seperti permata. Indramu menangkap beda kecil, dan kau membawa mutu sampai akhir. Bersikap murah memuji diri seperti kau tegas pada diri.',
        'Kau mengalir lebar seperti sungai besar. Pikiranmu dalam dan besar, dan saat tersumbat kau tahu jalan memutar. Pasang satu bendungan agar mengalir tak jadi hanyut.',
        'Kau meresap diam seperti hujan halus. Pengamatan dan intuisi memberitahu apa yang orang rasakan, dan kau tinggal lama. Katakan keinginanmu dengan suara, bukan hanya meresap ke dalam.'
      ],
      strength: {
        strong: 'Energimu kokoh. Kau mendorong kuat, jadi masukkan hari istirahat di jadwal lebih dulu dan kau akan jauh.',
        balanced: 'Energimu seimbang. Kau tak condong ke mana pun, jadi cepat menyesuaikan pada meja apa pun.',
        weak: 'Energimu halus. Daripada memikul semua, dekatkan orang dan alat, lalu bangun dengan langkah kecil.'
      },
      wealth: [
        'Uang datang dari menumbuhkan. Kau berpenghasilan di tempat waktu menjadi aset: mengajar, konten, distribusi, membina orang. Tetapkan siklus panen daripada mengejar satu hantaman besar.',
        'Uang datang dari terlihat. Nama dan reputasimu adalah pendapatan, jadi kerja yang tampil dan bicara membayarmu. Simpan saat momentum naik, dan tunda sehari pembelian yang menggebu.',
        'Uang datang dari yang menumpuk. Properti dan aset nyata menahan nilai. Meminjamkan karena baik hati adalah kebocoranmu: tetapkan batas lebih dulu.',
        'Uang datang dari keteraturan. Dengan aturan dan proses laba bertahan, dan kau kuat di tempat angka terlihat. Sisakan ruang pada hubungan agar orang tak jadi sekadar harga.',
        'Uang datang dari aliran. Kau berpenghasilan dengan membaca gerak dan memindahkan informasi, dan menjaga banyak jalur terbuka. Kau butuh buku yang menutup kebocoran secepat uang masuk.'
      ],
      wealthNote: {
        none: 'Bintang rezekimu kosong, jadi uang lebih ditentukan kebiasaan menyimpan daripada besar penghasilan. Pisahkan rekening dan tetapkan tanggal autodebet.',
        many: 'Beberapa bintang rezeki berarti banyak jalur. Uang datang dari banyak sisi, tapi pengelolaan mudah menyebar: simpan satu rekening utama di tengah.'
      },
      relation: [
        'Ikatan terbuka pada orang yang tumbuh bersamamu. Kau bertahan dengan yang menghormatimu, melihat arah yang sama, dan hadir rutin bukan hanya bicara. Terlalu mengatur akan memelintir hubungan.',
        'Ikatan terbuka pada orang yang menerangimu. Kau cocok dengan yang menerima kata terus terang dan wajahnya cerah saat kau datang. Saat panas menurun, tambahkan percikan baru tanpa takut.',
        'Ikatan terbuka pada orang yang bisa diandalkan. Janji yang ditepati dan makan yang diingat membukamu, dan kau merawat keluarga lama. Jangan salah artikan menahan diri sebagai cinta.',
        'Ikatan terbuka pada orang yang menjaga tata. Kau nyaman dengan yang perbuatannya sesuai ucapan dan menghormati batas. Katakan luka kecil hari itu juga, sebelum menumpuk.',
        'Ikatan terbuka pada orang yang melihat kedalamanmu. Kau bertahan dengan yang membaca arus tanpa kata dan menghormati waktumu. Terlalu lama menutup pikiran, yang lain membaca pintu tertutup.'
      ],
      relationNote: {
        none: 'Bintang yang menopangmu jarang, jadi kau sangat menentukan sendiri. Daripada menunggu dipilih, mintalah lebih dulu dan semuanya jadi jauh lebih ringan.',
        many: 'Beberapa bintang penopang membuat janji dengan orang sangat menentukan hidupmu. Siapkan satu kalimat penolakan agar kau tak kehilangan bagianmu saat memenuhi semua harapan.'
      },
      flow: [
        'Tahun untuk mendorong dengan tenaga sendiri. Keputusan sendiri dan awal baru lancar; jangan lakukan tanpa memberi tahu.',
        'Tahun persaingan dan pengeluaran. Tutup kebocoran dulu, dan catat kesepakatan dengan orang secara tertulis.',
        'Tahun bakat menjadi uang. Lebih banyak berkarya dan menyatakan, tanpa memaksa tubuh melewati batas.',
        'Tahun kata dan keterampilan terlihat. Kuat di kreasi, promosi, pengajaran; jaga ucapan ke atasan.',
        'Tahun uang dan kesempatan tak terduga. Lebih baik beberapa taruhan tipis daripada satu besar: satu akan terbuka.',
        'Tahun yang menumpuk diam-diam. Gaji, kontrak, dan tabungan kuat, dan cocok untuk keputusan besar seperti menikah atau membeli.',
        'Tahun tekanan dan perubahan bersama. Kurangi mendorong dan ganti papan: pertumbuhannya lebih besar.',
        'Tahun posisi menetap. Menguntungkan promosi, pengangkatan, dan proses resmi; yang menaati aturan menang.',
        'Tahun studi dan alat baru masuk. Baik untuk belajar, sertifikasi, pindah rumah, tapi terlalu banyak berpikir memperlambat tindakan.',
        'Tahun perhatian dan dukungan datang. Bantuan dari senior dan keluarga, dan dokumen, kontrak, studi berjalan baik.'
      ],
      flowRelation: {
        combine: 'Tahun menyambung dengan cabang harimu, jadi ikatan dan kerja sama mengalir halus.',
        clash: 'Tahun membentur cabang harimu: pindah rumah, ganti kerja, dan perubahan hubungan mudah terjadi. Jangan tergesa, sambil memastikan.',
        harm: 'Tahun berselisih sudut dengan cabang harimu dan membawa gesekan kecil di kata dan dokumen. Baca kontrak dua kali.',
        none: 'Tidak ada gesekan khusus dengan cabang harimu: jalan dengan ritmemu.'
      },
      daily: [
        'Hari ini cocok dengan ritmemu. Selesaikan dulu satu hal yang kau tunda untuk dirimu.',
        'Hari ini pengeluaran dan persaingan mudah menempel. Periksa dompet sekali lagi dan rapikan daripada membandingkan.',
        'Hari baik untuk membuat dan bicara. Catat satu ide, sebentar lagi jadi uang.',
        'Hari ini kata-kata cepat. Baca sekali lagi sebelum mengirim, dan pakai kecepatan itu untuk berkarya.',
        'Hari ini uang dan pertemuan tak terduga melintas. Coba kecil, jangan bertaruh besar.',
        'Hari ini angka dan janji kuat. Selesaikan tagihan, tabungan, kontrak hari ini agar bersih.',
        'Hari ini tekanan masuk. Ubah urutan daripada mendorong balik, dan kau bisa bernapas.',
        'Hari ini urusan resmi menguntungkanmu. Selesaikan laporan, dokumen, dan panggilan yang tertunda.',
        'Hari ini belajar masuk dengan baik. Tanyakan satu hal yang belum kau tahu dan pintu terbuka.',
        'Hari baik untuk menerima bantuan. Jangan menahan sendiri: tanya seseorang.'
      ],
      colors: ['Hijau tunas · hijau toska', 'Merah vermilion', 'Kuning oker', 'Putih · perak', 'Nila · hitam']
    },
    chemi: {
      band: {
        soul: 'Saling paham tanpa kata — ikatan yang ingin kau dekatkan lama.',
        spark: 'Bertumbukan lalu mendekat lagi — saling jadi rangsangan baru.',
        steady: 'Nyaman dan bertahan — dibangun hari biasa, bukan peristiwa besar.',
        work: 'Sangat berbeda — bagi peran dan kalian jadi rekan baik.',
        friction: 'Suhu berbeda — makin dekat, makin harus menghormati ritme masing-masing.'
      },
      reason: {
        stemCombine: 'Tuan Hari kalian membentuk pasangan langit ({a}·{b}), jadi tarikannya kuat sejak awal.',
        daySupport: 'Tuan Hari kalian saling menghidupi, jadi bersama membuat energi terisi.',
        daySame: 'Tuan Hari berunsur sama — kata mudah sampai dan ritme mudah sejajar.',
        dayTension: 'Tuan Hari kalian saling menekan, jadi peran dan batas makin penting saat mendekat.',
        branchCombine: 'Cabang hari kalian membentuk {relation}, jadi ritme harian cocok.',
        branchClash: 'Cabang hari kalian berbenturan, jadi kebiasaan sehari-hari tempat bertabrakan.',
        branchHarm: 'Cabang hari kalian membawa gesekan, jadi kata cepat meninggalkan bekas.',
        fill: 'Energi {element} dia mengisi kekuranganmu sebesar {value}.',
        gapFill: 'Dia membawa {element} yang tidak ada di baganmu, dan itu menyeimbangkanmu.'
      }
    }
  };

  Object.keys(V2).forEach(function (code) {
    var lang = I[code];
    if (!lang) return;
    var add = V2[code];
    if (add.ui) for (var k in add.ui) lang.ui[k] = add.ui[k];
    ['deep', 'chemi', 'terms'].forEach(function (sec) { if (add[sec]) lang[sec] = add[sec]; });
  });
  root.KSAJOO_I18N_V2 = V2;
}(typeof globalThis !== 'undefined' ? globalThis : this));
