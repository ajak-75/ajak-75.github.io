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
    name: 'Ajak',
    status: 'building',
    icon: './apps/ajak.png?v=6',
    icon2x: './apps/ajak-512.png?v=6',
    iconBg: 'transparent'
  },

  {
    id: 'komi-diary',
    name: 'KOMI-Diary',
    status: 'live',
    category: 'K-Culture · Community',
    url: 'https://ajak-75.github.io/KOMI-Diary/',
    icon: './apps/komi-diary.png?v=3',
    icon2x: './apps/komi-diary-512.png?v=3',
    iconBg: 'transparent',
    desc: {
      ko: '전 세계 케미(Kemi)들이 모이는 K-컬처 팬덤 다이어리 · 모모 샵 · K-스타 케미 궁합 · 16개국어와 전 세계 언어를 자동 번역합니다.',
      en: 'A K-culture fandom diary where Kemis around the world meet — Momo Shop, K-star compatibility, and automatic translation into 16 languages and beyond.',
      ja: '世界中のケミ（Kemi）が集まるK-カルチャーファンダムダイアリー。モモショップ、Kスター相性診断、16言語＋世界の言語を自動翻訳。',
      zh: '全球Kemi汇聚的K-Culture粉丝日记。莫莫商店、K明星缘分测试，16种语言及全球语言自动翻译。',
      'zh-tw': '全球Kemi齊聚的K-Culture粉絲日記。莫莫商店、K明星緣分測驗，16種語言及全球語言自動翻譯。',
      es: 'El diario de fandom K-culture donde se encuentran Kemis de todo el mundo: Momo Shop, afinidad con estrellas K y traducción automática a 16 idiomas y más.',
      fr: 'Le journal de fandom K-culture où se retrouvent les Kemis du monde entier : Momo Shop, affinités avec les stars K et traduction automatique en 16 langues et plus.',
      de: 'Das K-Culture-Fandom-Tagebuch, in dem Kemis aus aller Welt zusammenkommen: Momo Shop, K-Star-Kompatibilität und automatische Übersetzung in 16 Sprachen und mehr.',
      pt: 'O diário de fandom K-culture onde Kemis do mundo todo se encontram: Momo Shop, afinidade com estrelas K e tradução automática para 16 idiomas e mais.',
      it: 'Il diario fandom K-culture dove si incontrano i Kemi di tutto il mondo: Momo Shop, affinità con le star K e traduzione automatica in 16 lingue e oltre.',
      ru: 'Дневник K-культурного фандома, где встречаются Kemi со всего мира: Momo Shop, совместимость со звёздами K и автоперевод на 16 языков и более.',
      id: 'Diari fandom K-culture tempat Kemi dari seluruh dunia berkumpul: Momo Shop, kecocokan dengan bintang K, dan terjemahan otomatis ke 16 bahasa dan lainnya.',
      vi: 'Nhật ký fandom K-culture nơi các Kemi khắp thế giới gặp nhau: Momo Shop, độ hợp với các ngôi sao K và dịch tự động sang 16 ngôn ngữ trở lên.',
      th: 'ไดอารี่แฟนดอม K-culture ที่เหล่า Kemi ทั่วโลกมาพบกัน: Momo Shop การเช็กดวงกับศิลปิน K และแปลอัตโนมัติกว่า 16 ภาษา',
      ar: 'مفكرة فاندوم K-culture حيث يلتقي الكيمي من كل العالم: متجر مومو، وتوافق نجوم K، وترجمة تلقائية إلى 16 لغة وأكثر.'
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
    status: 'live',
    category: 'Game · Runner',
    url: 'https://ajak-75.github.io/momo-run/',
    icon: './apps/momo-run.png?v=2',
    icon2x: './apps/momo-run-512.png?v=2',
    iconBg: 'transparent',
    desc: {
      ko: '명동·북촌·남산·자갈치·제주를 달리는 세로형 2D 러너. 길거리 음식을 먹어 점수·코인·콤보를 쌓고 피버 질주를 터뜨리세요. 5개 지역 목표 거리를 넘으면 다음 지역이 열리고, 모두 깨면 무한 질주가 시작됩니다.',
      en: 'A portrait 2D runner across Myeongdong, Bukchon, Namsan, Jagalchi and Jeju. Grab street food for score, coins and combo, then fire a Fever dash. Clear five region goals to unlock the next, and finish them all for the endless run.',
      ja: '明洞・北村・南山・チャガルチ・済州を走る縦画面2Dランナー。屋台のたべものでスコア・コイン・コンボを伸ばし、フィーバーダッシュを発動！ 5つの地域の目標距離を超えると次が解放され、全部クリアでエンドレスランへ。',
      zh: '竖屏穿越明洞、北村、南山、札嘎其、济州的2D跑酷。吃街头小吃攒分数、金币和连击，攒满触发狂热冲刺。跑过五个地区的目标距离即可解锁下一地区，全部通关后开启无尽奔跑。',
      'zh-tw': '直式穿越明洞、北村、南山、札嘎其、濟州的2D跑酷。吃街頭小吃累積分數、金幣與連擊，集滿觸發狂熱衝刺。跑過五個地區的目標距離即可解鎖下一地區，全部通關後開啟無盡奔跑。',
      es: 'Un runner 2D de desplazamiento lateral por Myeongdong, Bukchon, Namsan, Jagalchi y Jeju. Recoge comida callejera para sumar puntos, monedas y combo, y activa el impulso Fiebre. Supera el objetivo de cada región para abrir la siguiente y, al terminar las cinco, llega la carrera infinita.',
      fr: 'Un runner 2D à défilement latéral à travers Myeongdong, Bukchon, Namsan, Jagalchi et Jeju. Ramassez la street food pour les points, les pièces et le combo, puis déclenchez la ruée Fièvre. Atteignez l’objectif de chaque région pour ouvrir la suivante et, après les cinq, place à la course infinie.',
      de: 'Ein seitlich scrollender 2D-Runner durch Myeongdong, Bukchon, Namsan, Jagalchi und Jeju. Sammle Streetfood für Punkte, Münzen und Combo und löse den Fieber-Sprint aus. Erreiche das Ziel jeder Region, um die nächste freizuschalten – nach allen fünf startet der Endlos-Lauf.',
      pt: 'Um runner 2D de rolagem lateral por Myeongdong, Bukchon, Namsan, Jagalchi e Jeju. Pegue comida de rua para pontos, moedas e combo, e dispare o avanço Febre. Cumpra a meta de cada região para abrir a seguinte e, depois das cinco, começa a corrida infinita.',
      it: 'Un runner 2D a scorrimento laterale tra Myeongdong, Bukchon, Namsan, Jagalchi e Jeju. Raccogli lo street food per punti, monete e combo e scatena lo scatto Febbre. Raggiungi l’obiettivo di ogni regione per aprire la successiva e, dopo tutte e cinque, parte la corsa infinita.',
      ru: 'Двухмерный раннер с боковой прокруткой по Мёндону, Пукчхону, Намсану, Чагальчхи и Чеджу. Собирайте уличную еду ради очков, монет и комбо и запускайте рывок «Жар». Пройдите цель каждого района, чтобы открыть следующий, а после всех пяти начнётся бесконечный забег.',
      id: 'Runner 2D bergulir samping melintasi Myeongdong, Bukchon, Namsan, Jagalchi, dan Jeju. Kumpulkan jajanan jalanan untuk skor, koin, dan kombo, lalu picu ledakan Fever. Capai target tiap wilayah untuk membuka wilayah berikutnya, dan setelah kelimanya dimulai lari tanpa akhir.',
      vi: 'Game runner 2D cuộn ngang qua Myeongdong, Bukchon, Namsan, Jagalchi và Jeju. Nhặt đồ ăn đường phố để tăng điểm, xu và combo, rồi kích hoạt cú lao Fever. Đạt mục tiêu từng vùng để mở vùng kế tiếp, và khi xong cả năm sẽ mở chế độ chạy vô tận.',
      th: 'เกมวิ่ง 2D แบบเลื่อนด้านข้างผ่านมยองดง บุกชอน นัมซาน จากัลชี และเชจู เก็บอาหารข้างทางเพื่อเพิ่มคะแนน เหรียญ และคอมโบ แล้วปล่อยพลังฟีเวอร์ ผ่านเป้าหมายของแต่ละพื้นที่เพื่อปลดล็อกพื้นที่ถัดไป และเมื่อครบทั้งห้าจะเปิดโหมดวิ่งไม่รู้จบ',
      ar: 'لعبة جري ثنائية الأبعاد بتمرير جانبي عبر ميونغدونغ وبوكشون ونامسان وجاغالتشي وجيجو. اجمع طعام الشارع لزيادة النقاط والعملات والتسلسل، ثم أطلق اندفاعة الحماس. حقّق هدف كل منطقة لفتح التالية، وبعد الخمس جميعًا تبدأ الجولة اللانهائية.'
    }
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
