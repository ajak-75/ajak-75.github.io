/* Ajak Studio — apps.js
   쇼케이스에 올라가는 앱 목록. 새 앱은 이 배열에 항목 하나만 추가하면 카드로 자동 렌더된다.
   desc 는 언어별 문구(ko·en·ja·zh·zh-tw·es 내장). 그 밖의 언어는 app.js가 자동 번역해 캐시한다.
   ─────────────────────────────────────────────────────────────
   status : 'live' (지금 사용 가능 — 아이콘·이름·태그·설명·열기 링크 표시)
            | 'building' (제작 중 — 아이콘·이름·'제작 중' 배지만. desc·category·url 은 두지 않는다)
   url    : 카드 전체를 눌렀을 때 열리는 주소 (live 카드만)
   icon / icon2x : 카드 아이콘(192·512px)
   iconBg : 아이콘 뒤 배경(투명 PNG 대비) — 생략하면 흰색, 'transparent'면 흰 박스 없이 그림자만
*/
window.AJAK_STUDIO_APPS = [
  {
    id: 'ajak',
    name: '단디',
    status: 'building',
    icon: './apps/dandi.png?v=dandi2',
    icon2x: './apps/dandi-512.png?v=dandi2',
    iconBg: 'transparent'
  },

  {
    id: 'komi-diary',
    name: 'Ajak',
    status: 'live',
    category: 'K-Culture · Community',
    url: 'https://komi.ajakstudio.com/',
    icon: './apps/ajak-main.png?v=ajak2',
    icon2x: './apps/ajak-main-512.png?v=ajak2',
    iconBg: 'transparent',
    desc: {
      ko: '전 세계 케미(Kemi)들이 모이는 K-컬처 팬덤 다이어리 · 모모 샵 · K-스타 케미 궁합 · 휴대폰 언어에 맞춰 자동으로 바뀌고, 어떤 언어로도 자동 번역됩니다.',
      en: 'A K-culture fandom diary where Kemis around the world meet — Momo Shop, K-star compatibility, and a diary that follows your phone’s language, with any language translated automatically.',
      ja: '世界中のケミ（Kemi）が集まるK-カルチャーファンダムダイアリー。モモショップ、Kスター相性診断。スマホの言語に合わせて自動で切り替わり、どの言語も自動翻訳されます。',
      zh: '全球Kemi汇聚的K-Culture粉丝日记。莫莫商店、K明星缘分测试。自动跟随手机语言切换，任何语言都会自动翻译。',
      'zh-tw': '全球Kemi齊聚的K-Culture粉絲日記。莫莫商店、K明星緣分測驗。自動跟隨手機語言切換，任何語言都會自動翻譯。',
      es: 'El diario de fandom K-culture donde se encuentran Kemis de todo el mundo: Momo Shop, afinidad con estrellas K y un diario que sigue el idioma de tu teléfono, con traducción automática a cualquier idioma.',
      fr: 'Le journal de fandom K-culture où se retrouvent les Kemis du monde entier : Momo Shop, affinités avec les stars K et un journal qui suit la langue de votre téléphone, avec traduction automatique dans toutes les langues.',
      de: 'Das K-Culture-Fandom-Tagebuch, in dem Kemis aus aller Welt zusammenkommen: Momo Shop, K-Star-Kompatibilität und ein Tagebuch, das der Sprache deines Handys folgt – mit automatischer Übersetzung in jede Sprache.',
      pt: 'O diário de fandom K-culture onde Kemis do mundo todo se encontram: Momo Shop, afinidade com estrelas K e um diário que segue o idioma do seu celular, com tradução automática para qualquer idioma.',
      it: 'Il diario fandom K-culture dove si incontrano i Kemi di tutto il mondo: Momo Shop, affinità con le star K e un diario che segue la lingua del tuo telefono, con traduzione automatica in qualsiasi lingua.',
      ru: 'Дневник K-культурного фандома, где встречаются Kemi со всего мира: Momo Shop, совместимость со звёздами K и дневник, который следует языку вашего телефона, с автопереводом на любой язык.',
      id: 'Diari fandom K-culture tempat Kemi dari seluruh dunia berkumpul: Momo Shop, kecocokan dengan bintang K, dan diari yang mengikuti bahasa ponselmu, dengan terjemahan otomatis ke bahasa apa pun.',
      vi: 'Nhật ký fandom K-culture nơi các Kemi khắp thế giới gặp nhau: Momo Shop, độ hợp với các ngôi sao K và một cuốn nhật ký theo ngôn ngữ điện thoại của bạn, với bản dịch tự động sang mọi ngôn ngữ.',
      th: 'ไดอารี่แฟนดอม K-culture ที่เหล่า Kemi ทั่วโลกมาพบกัน: Momo Shop การเช็กดวงกับศิลปิน K และไดอารี่ที่ปรับตามภาษาของโทรศัพท์คุณอัตโนมัติ พร้อมแปลอัตโนมัติทุกภาษา',
      ar: 'مفكرة فاندوم K-culture حيث يلتقي الكيمي من كل العالم: متجر مومو، وتوافق نجوم K، ومفكرة تتبع لغة هاتفك تلقائيًا مع ترجمة تلقائية إلى أي لغة.'
    }
  },
  {
    id: 'komi-pop',
    name: 'KOMI & MOMO POP',
    status: 'live',
    category: 'Game · Link',
    url: 'https://ajak-75.github.io/komi-pop/',
    icon: './apps/komi-pop.png?v=6',
    icon2x: './apps/komi-pop-512.png?v=6',
    iconBg: 'transparent',
    desc: {
      ko: '같은 코미·모모 구슬을 3개 이상 한붓으로 이어 터뜨리는 라인 링크 퍼즐. 1라운드부터 20라운드 최종 라운드까지, 라운드마다 주어진 이동 횟수(25~40수) 안에 목표를 채우면 코인과 부스터(망치·폭탄·섞기)를 받아요. 시간을 다투는 무한 60초 모드도 있고, 최고 점수는 기기에 저장됩니다.',
      en: 'A line-link puzzle: join three or more matching Komi and Momo beads in one stroke and pop them. Reach each round’s target within its move budget (25–40 moves) from round 1 to the final round 20, and you earn coins and boosters (hammer, bomb, shuffle). There is also an endless 60-second arcade mode, and your best score stays on your device.',
      ja: '同じコミ・モモの玉を3つ以上ひと筆でつないで弾けさせるラインツーズパズル。第1ラウンドから最終第20ラウンドまで、ラウンドごとの移動回数（25〜40手）以内に目標を達成するとコインとブースター（ハンマー・ボム・シャッフル）がもらえます。時間を競う無限60秒モードもあり、ベストスコアは端末に保存されます。',
      zh: '把三颗以上相同的科米、莫莫珠子一笔连起来爆掉的连线消除拼图。从第1关到最终的第20关，在每关限定的移动次数（25~40步）内完成目标，就能拿到金币和道具（锤子、炸弹、洗牌）。还有比拼时间的无限60秒模式，最高分保存在设备上。',
      'zh-tw': '把三顆以上相同的科米、莫莫珠子一筆連起來爆掉的連線消除拼圖。從第1關到最終第20關，在每關限定的移動次數（25~40步）內完成目標，就能拿到金幣和道具（鎚子、炸彈、洗牌）。還有比拼時間的無限60秒模式，最高分保存在裝置上。',
      es: 'Un puzle de líneas: une tres o más cuentas iguales de Komi y Momo con un solo trazo y reviéntalas. Supera el objetivo de cada ronda dentro de su límite de movimientos (25–40) desde la ronda 1 hasta la 20 final, y ganas monedas y potenciadores (martillo, bomba, mezcla). También hay un modo arcade de 60 segundos sin fin, y tu récord se queda en tu dispositivo.',
      fr: 'Un puzzle de lignes : reliez trois billes identiques de Komi et Momo ou plus d’un seul trait et faites-les éclater. Atteignez l’objectif de chaque manche dans sa limite de coups (25 à 40) de la manche 1 à la manche finale 20, et vous gagnez pièces et bonus (marteau, bombe, mélange). Un mode arcade de 60 secondes en continu est aussi là, et votre record reste sur votre appareil.',
      de: 'Ein Linien-Puzzle: Verbinde drei oder mehr gleiche Komi- und Momo-Kugeln mit einem Strich und lass sie platzen. Erreiche in jeder Runde das Ziel innerhalb ihres Zuglimits (25–40 Züge) von Runde 1 bis zur finalen Runde 20 und gewinne Münzen und Booster (Hammer, Bombe, Mischen). Dazu gibt es einen endlosen 60-Sekunden-Arcade-Modus, und dein Bestwert bleibt auf deinem Gerät.',
      pt: 'Um quebra-cabeça de linhas: ligue três ou mais contas iguais de Komi e Momo com um só traço e estoure. Cumpra a meta de cada rodada dentro do limite de jogadas (25–40), da rodada 1 até a rodada final 20, e ganhe moedas e turbos (martelo, bomba, misturar). Há também um modo arcade de 60 segundos sem fim, e seu recorde fica no aparelho.',
      it: 'Un puzzle di linee: unisci tre o più perline uguali di Komi e Momo con un solo tratto e falli scoppiare. Raggiungi l’obiettivo di ogni round entro il limite di mosse (25–40) dal round 1 al round finale 20, e ottieni monete e potenziamenti (martello, bomba, mescola). C’è anche una modalità arcade da 60 secondi senza fine, e il record resta sul tuo dispositivo.',
      ru: 'Головоломка-линия: соедините три и больше одинаковых шариков Коми и Момо одним штрихом и лопните их. Достигайте цели каждого раунда в пределах его лимита ходов (25–40) с 1-го по финальный 20-й раунд и получайте монеты и усилители (молот, бомба, перемешивание). Есть и бесконечный аркадный режим на 60 секунд, а рекорд хранится на вашем устройстве.',
      id: 'Puzzle sambung garis: hubungkan tiga bola Komi dan Momo yang sama atau lebih dengan satu garis dan ledakkan. Capai target tiap ronde dalam batas langkahnya (25–40 langkah) dari ronde 1 sampai ronde final 20, lalu dapatkan koin dan penguat (palu, bom, acak). Ada juga mode arkade 60 detik tanpa akhir, dan rekor tersimpan di perangkatmu.',
      vi: 'Trò chơi nối dòng: nối ba viên Komi và Momo giống nhau trở lên bằng một nét và làm nổ. Đạt mục tiêu của từng vòng trong giới hạn lượt (25–40 lượt) từ vòng 1 đến vòng cuối 20 để nhận xu và vật phẩm hỗ trợ (búa, bom, xáo). Còn có chế độ arcade 60 giây không giới hạn, và kỷ lục lưu trên thiết bị của bạn.',
      th: 'เกมลากเส้นเชื่อม: เชื่อมลูกโคมิและโมโม่ที่เหมือนกันตั้งแต่สามลูกขึ้นไปในเส้นเดียวแล้วทำให้แตก ผ่านเป้าหมายของแต่ละรอบภายในจำนวนตาที่กำหนด (25–40 ตา) ตั้งแต่รอบ 1 จนถึงรอบสุดท้ายที่ 20 แล้วได้เหรียญและไอเทมช่วยเล่น (ค้อน ระเบิด สลับ) มีโหมดอาร์เคด 60 วินาทีไม่จำกัดด้วย และสถิติสูงสุดเก็บไว้ในเครื่อง',
      ar: 'لعبة ربط الخطوط: اربط ثلاث كرات أو أكثر متشابهة من كومي ومومو بخط واحد وفجّرها. حقّق هدف كل جولة ضمن عدد الحركات المتاح لها (٢٥–٤٠ حركة) من الجولة الأولى حتى الجولة العشرين الأخيرة، وتربح عملات ومعزّزات (مطرقة، قنبلة، خلط). وهناك أيضًا وضع أركيد ٦٠ ثانية بلا نهاية، وأفضل نتيجة تُحفظ على جهازك.'
    }
  },
  {
    id: 'momo-run',
    name: 'MOMO ADVENTURE RUN',
    status: 'building',
    icon: './apps/momo-run.png?v=2',
    icon2x: './apps/momo-run-512.png?v=2',
    iconBg: 'transparent'
  },

  {
    id: 'k-sajoo',
    name: 'K-Sajoo',
    status: 'building',
    icon: './apps/k-sajoo.png?v=4',
    icon2x: './apps/k-sajoo-512.png?v=4',
    iconBg: 'transparent'
  },

  {
    id: 'abi',
    name: 'ABI',
    status: 'building',
    icon: './apps/abi.png?v=4',
    icon2x: './apps/abi-512.png?v=4',
    iconBg: 'transparent'
  },

  {
    id: 'bubble-shooter',
    name: 'KOMI & MOMO BUBBLE SHOOTER',
    status: 'live',
    category: 'Casual Shooter · Web Game',
    url: 'https://ajak-75.github.io/komi-momo-bubble-merge/',
    icon: './apps/bubble-merge.png?v=3',
    icon2x: './apps/bubble-merge-512.png?v=3',
    iconBg: 'transparent',
    desc: {
      ko: '코미와 모모를 대포로 쏘아 같은 버블 3개를 터뜨리는 클래식 버블 슈터. 천장이 내려오는 20 스테이지에서 한 판 40~100발을 쏘고, 클리어 이유를 그대로 보여 주는 클리어 패널과 코인·폭탄·무지개 보상이 따라옵니다. 설치 없이 브라우저에서 바로, 최고 기록은 기기에 남아요.',
      en: 'A classic bubble shooter: fire Komi and Momo from the cannon and pop three of a kind. Across 20 stages with a descending ceiling you shoot 40–100 bubbles a round, and each clear shows exactly why it cleared, with coins, bombs and rainbow rewards. No install — it runs in the browser, and your best record stays on your device.',
      ja: 'コミとモモを大砲で撃って同じバブル3個を弾けさせるクラシックなバブルシューター。天井が下りてくる20ステージで1プレイ40〜100発を撃ち、クリア理由をそのまま見せるクリアパネルとコイン・ボム・レインボーの報酬が付いてきます。インストール不要でブラウザですぐ、ベスト記録は端末に残ります。',
      zh: '用大炮发射科米和莫莫，三个同色泡泡就爆开的经典泡泡射击游戏。天花板不断下压的20个关卡里，一局要打出40~100颗泡泡，通关面板会直接说明过关原因，并附上金币、炸弹、彩虹奖励。免安装，浏览器打开即玩，最高纪录保存在设备上。',
      'zh-tw': '用大砲發射科米與莫莫，三顆同色泡泡就爆開的經典泡泡射擊遊戲。天花板不斷下壓的20個關卡裡，一局要打出40~100顆泡泡，過關面板會直接說明過關原因，並附上金幣、炸彈、彩虹獎勵。免安裝，瀏覽器打開即玩，最高紀錄保存在裝置上。',
      es: 'Un bubble shooter clásico: dispara a Komi y Momo desde el cañón y revienta tres burbujas iguales. A lo largo de 20 niveles con el techo que baja, disparas 40–100 burbujas por partida, y cada nivel muestra por qué lo superaste, con monedas, bombas y arcoíris de premio. Sin instalar, en el navegador, y tu récord se queda en tu dispositivo.',
      fr: 'Un bubble shooter classique : tirez Komi et Momo au canon et faites éclater trois bulles identiques. Sur 20 niveaux au plafond qui descend, vous tirez 40 à 100 bulles par partie, et chaque victoire affiche sa raison, avec pièces, bombes et arcs-en-ciel en récompense. Sans installation, dans le navigateur, et votre record reste sur votre appareil.',
      de: 'Ein klassischer Bubble Shooter: Schieße Komi und Momo aus der Kanone und lass drei gleiche Blasen platzen. In 20 Leveln mit sinkender Decke verschießt du 40–100 Blasen pro Runde, und jeder Sieg zeigt genau, warum er zählt – mit Münzen, Bomben und Regenbogen als Belohnung. Ohne Installation im Browser, dein Rekord bleibt auf dem Gerät.',
      pt: 'Um bubble shooter clássico: dispare Komi e Momo pelo canhão e estoure três bolhas iguais. Em 20 fases com o teto descendo, você dispara 40–100 bolhas por partida, e cada vitória mostra o motivo da limpeza, com moedas, bombas e arco-íris de recompensa. Sem instalar, direto no navegador, e seu recorde fica no aparelho.',
      it: 'Un classico bubble shooter: spara Komi e Momo dal cannone e fai scoppiare tre bolle uguali. In 20 livelli con il soffitto che scende spari 40–100 bolle a partita, e ogni vittoria mostra perché è pulita, con monete, bombe e arcobaleni in premio. Senza installare, nel browser, e il record resta sul tuo dispositivo.',
      ru: 'Классический bubble shooter: стреляйте Коми и Момо из пушки и лопайте три одинаковых пузыря. На 20 этапах с опускающимся потолком вы выпускаете 40–100 пузырей за раунд, а панель победы прямо объясняет, почему уровень пройден, — с монетами, бомбами и радугой в награду. Без установки, в браузере, рекорд хранится на устройстве.',
      id: 'Bubble shooter klasik: tembak Komi dan Momo dari meriam dan ledakkan tiga gelembung sama. Di 20 tahap dengan langit-langit menurun, satu putaran menembakkan 40–100 gelembung, dan panel kemenangan menunjukkan alasan tembusnya, lengkap dengan koin, bom, dan pelangi. Tanpa instal, langsung di browser, rekor tersimpan di perangkat.',
      vi: 'Bubble shooter kinh điển: bắn Komi và Momo từ khẩu pháo và làm nổ ba bong bóng cùng loại. Qua 20 màn với trần ngày càng hạ xuống, mỗi lượt bắn 40–100 bong bóng, bảng thắng hiện rõ lý do qua màn, kèm xu, bom và cầu vồng. Không cần cài, chơi ngay trên trình duyệt, kỷ lục lưu trên thiết bị.',
      th: 'เกมยิงบับเบิลคลาสสิก ยิงโคมิและโมโม่จากปืนใหญ่ให้บับเบิลสีเดียวกันแตกครบสามลูก ใน 20 ด่านที่เพดานค่อย ๆ ลดลง แต่ละรอบยิง 40–100 ลูก และหน้าสรุปจะบอกเหตุผลที่ผ่านด่าน พร้อมเหรียญ ระเบิด และรุ้งเป็นรางวัล ไม่ต้องติดตั้ง เล่นในเบราว์เซอร์ได้เลย สถิติเก็บไว้ในเครื่อง',
      ar: 'لعبة قذف الفقاعات الكلاسيكية: أطلق كومي ومومو من المدفع وفجّر ثلاث فقاعات متشابهة. في عشرين مرحلة ينزل سقفها تدريجيًا تطلق ٤٠–١٠٠ فقاعة في الجولة، ولوحة الفوز تشرح سبب اجتياز المرحلة، مع عملات وقنابل وقوس قزح كمكافأة. بلا تثبيت، في المتصفح، وأفضل نتيجة تبقى على جهازك.'
    }
  },
  {
    id: 'komi-match',
    name: 'KOMI & MOMO MATCH',
    status: 'live',
    category: 'Game · Match 3',
    url: 'https://ajak-75.github.io/komi-match/',
    icon: './apps/komi-match.png?v=1',
    icon2x: './apps/komi-match-512.png?v=1',
    iconBg: 'transparent',
    desc: {
      ko: '코미와 모모의 네모 보석 타일을 밀거나 두 번 탭해 바꿔 3개 이상 맞추는 매치 3 퍼즐. 10개 스테이지와 60초 타임어택, 5가지 색 타일에 4개 일렬 → 단청꽃 줄폭탄, 5개 일렬 → 왕관 코미(같은 색 모두 제거), ㄱ·ㄴ·T자 → 왕관 커플(3×3 폭발) 특수 타일이 터져요. 설치 없이 브라우저에서 바로, 최고 기록은 기기에 저장됩니다.',
      en: 'A match-3 puzzle where you slide or double-tap Komi and Momo’s square jewel tiles to line up three or more. Ten stages plus a 60-second time attack, five tile colours, and special tiles: four in a row makes a Dancheong flower line bomb, five in a row a Crown Komi that clears every tile of that colour, and an L or T shape a Crown Couple with a 3×3 blast. No install — it runs in the browser, and your best record stays on your device.',
      ja: 'コミとモモの四角い宝石タイルをスライドまたはダブルタップで入れ替え、3つ以上そろえるマッチ3パズル。10ステージと60秒タイムアタック、5色のタイルに、4つ並べば丹青花のライン爆弾、5つ並べばクラウン・コミ（同色をすべて消す）、L字・T字ならクラウン・カップル（3×3爆発）の特殊タイルが生まれます。インストール不要でブラウザですぐ遊べ、ベスト記録は端末に保存されます。',
      zh: '滑动或双击交换科米与莫莫的方形宝石方块，三个以上同色连成一线即可消除的消消乐。10个关卡加60秒限时挑战，五种颜色方块，还有特殊方块：四个连成一线变成丹青花行炸弹，五个连成一线变成皇冠科米（清除同色全部方块），L形或T形则是皇冠情侣（3×3爆炸）。免安装，浏览器打开即玩，最高纪录保存在设备上。',
      'zh-tw': '滑動或雙擊交換科米與莫莫的方形寶石方塊，三個以上同色連成一線即可消除的消消樂。10個關卡加60秒限時挑戰，五種顏色方塊，還有特殊方塊：四個連成一線變成丹青花直線炸彈，五個連成一線變成皇冠科米（清除同色全部方塊），L形或T形則是皇冠情侶（3×3爆炸）。免安裝，瀏覽器打開即玩，最高紀錄保存在裝置上。',
      es: 'Un puzle de combinar tres: desliza o toca dos veces las fichas cuadradas de joya de Komi y Momo para alinear tres o más iguales. Diez niveles y un ataque contra reloj de 60 segundos, cinco colores de ficha y fichas especiales: cuatro en línea crean una bomba de línea flor Dancheong, cinco en línea una Komi coronada que quita todas las de ese color, y una forma en L o T una Pareja Coronada con explosión de 3×3. Sin instalar, en el navegador, y tu récord queda en tu dispositivo.',
      fr: 'Un puzzle match-3 : faites glisser ou tapez deux fois les tuiles carrées en joyau de Komi et Momo pour aligner trois exemplaires ou plus. Dix niveaux et une attaque chrono de 60 secondes, cinq couleurs de tuile et des tuiles spéciales : quatre alignées créent une bombe ligne fleur Dancheong, cinq alignées une Komi couronnée qui efface toutes celles de sa couleur, et une forme en L ou T un Couple Couronné avec explosion 3×3. Sans installation, dans le navigateur, et votre record reste sur votre appareil.',
      de: 'Ein Match-3-Puzzle: Schiebe oder tippe die quadratischen Juwelen-Steine von Komi und Momo doppelt, um drei oder mehr gleiche anzuordnen. Zehn Level plus ein 60-Sekunden-Zeitangriff, fünf Steinfarben und Spezialsteine: Vier in einer Reihe ergeben eine Dancheong-Blumen-Linienbombe, fünf eine gekrönte Komi, die alle Steine dieser Farbe räumt, und eine L- oder T-Form ein gekröntes Paar mit 3×3-Explosion. Ohne Installation im Browser, dein Rekord bleibt auf dem Gerät.',
      pt: 'Um quebra-cabeça de combinar três: deslize ou toque duas vezes nas peças quadradas de joia da Komi e do Momo para alinhar três ou mais iguais. Dez fases e um desafio contra o relógio de 60 segundos, cinco cores de peça e peças especiais: quatro em linha criam uma bomba de linha flor Dancheong, cinco em linha uma Komi coroada que limpa todas daquela cor, e um formato em L ou T um Casal Coroado com explosão 3×3. Sem instalar, no navegador, e o seu recorde fica no aparelho.',
      it: 'Un puzzle match-3: fai scorrere o tocca due volte le tessere quadrate di gemma di Komi e Momo per allineare tre o più uguali. Dieci livelli e un attacco a tempo di 60 secondi, cinque colori di tessera e tessere speciali: quattro in fila creano una bomba di linea fiore Dancheong, cinque in fila una Komi incoronata che elimina tutte quelle del colore, e una forma a L o T una Coppia Incoronata con esplosione 3×3. Senza installare, nel browser, e il record resta sul tuo dispositivo.',
      ru: 'Головоломка «три в ряд»: сдвигайте или дважды коснитесь квадратных кристальных фишек Коми и Момо, чтобы составить три или больше одинаковых. Десять этапов и 60-секундный режим на время, пять цветов фишек и особые фишки: четыре в ряд дают цветочную линейную бомбу Данчхон, пять в ряд — Корону Коми, убирающую все фишки этого цвета, а форма буквой Г или Т — Коронованную пару со взрывом 3×3. Без установки, в браузере, рекорд хранится на устройстве.',
      id: 'Puzzle match-3: geser atau ketuk dua kali ubin permata persegi Komi dan Momo untuk menyusun tiga atau lebih yang sama. Sepuluh tahap plus serangan waktu 60 detik, lima warna ubin, dan ubin khusus: empat sebaris menjadi bom garis bunga Dancheong, lima sebaris menjadi Komi bermahkota yang menghapus semua warna itu, dan bentuk L atau T menjadi Pasangan Bermahkota dengan ledakan 3×3. Tanpa instal, langsung di browser, rekor tersimpan di perangkat.',
      vi: 'Game ghép ba: trượt hoặc chạm hai lần viên ngọc vuông của Komi và Momo để xếp ba viên cùng loại trở lên. Mười màn và chế độ tính giờ 60 giây, năm màu ô và ô đặc biệt: bốn viên thẳng hàng tạo bom hàng hoa Dancheong, năm viên tạo Komi vương miện xóa tất cả ô cùng màu, còn hình chữ L hoặc T tạo Cặp đôi vương miện nổ 3×3. Không cần cài, chơi ngay trên trình duyệt, kỷ lục lưu trên thiết bị.',
      th: 'เกมแมตช์ 3 เลื่อนหรือแตะสองครั้งที่แผ่นอัญมณีสี่เหลี่ยมของโคมิและโมโม่เพื่อเรียงให้ครบสามขึ้นไป มี 10 ด่านและโหมดจับเวลา 60 วินาที ห้าสี และแผ่นพิเศษ: เรียงสี่จะได้ระเบิดแถวดอกดันชอง เรียงห้าจะได้โคมิสวมมงกุฎล้างสีเดียวกันทั้งหมด ส่วนรูปตัว L หรือ T จะได้คู่สวมมงกุฎระเบิด 3×3 ไม่ต้องติดตั้ง เล่นในเบราว์เซอร์ได้เลย สถิติเก็บไว้ในเครื่อง',
      ar: 'لغز مطابقة الثلاثة: حرّك أو انقر مرتين على بلاطات الجواهر المربعة لكومي ومومو لتجمع ثلاث بلاطات متشابهة أو أكثر. عشرة مراحل وسباق زمني ٦٠ ثانية، وخمسة ألوان، وبلاطات خاصة: أربع في صف تصنع قنبلة خط زهرة الدانتشونغ، وخمس في صف تصنع كومي المتوَّجة التي تمسح كل بلاطات اللون، وشكل L أو T يصنع الزوجين المتوَّجين مع انفجار ٣×٣. بلا تثبيت، في المتصفح، وأفضل نتيجة تبقى على جهازك.'
    }
  },
  {
    id: 'snap-rate',
    name: 'SnapRate',
    status: 'building',
    icon: './apps/snap-rate.png?v=2',
    icon2x: './apps/snap-rate-512.png?v=2',
    iconBg: 'transparent'
  },

  {
    id: 'kiddo-gallery',
    name: 'Kiddo Gallery',
    status: 'building',
    icon: './apps/kiddo-gallery.png?v=3',
    icon2x: './apps/kiddo-gallery-512.png?v=3',
    iconBg: 'transparent'
  }
];
