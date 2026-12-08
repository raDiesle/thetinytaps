import { type FeelingSongDraft, short } from "./types";

// Three short songs about what happens between children (P-19): comforting, taking turns and being friends, each with a
// movement two do together (a child and a friend, or child and grown-up), each meant for the end of its everyday story.
// The feelings song with a verse per feeling is J-10 and is not repeated here. Every „I“ in them can be sung by either
// of the two, so the same words fit the child comforting a friend and the grown-up comforting the child.

const STYLE_END = "a short chorus repeated to sing along, same tempo all the way, ends on a soft final chord";

/** The drafts of the comforting song, the turn-taking song and the friends song. */
export const TOGETHER_SONGS: FeelingSongDraft[] = [
  {
    id: "troest-lied",
    emoji: "🧸",
    title: "Das Trost-Lied „Bist du traurig, bin ich da“",
    ideas: ["P-19", "U-23"],
    about:
      "Ein ruhiges Lied vom Trösten: Der Refrain singt „Bist du traurig, bin ich da, setz mich zu dir“, die erste Strophe, wie jemand hinfällt und weint und das andere fragt „Tut es weh?“ und sein Kuscheltier bringt, die zweite Hand in Hand schaukeln, tief atmen und weiterspielen, wann das traurige Kind es sagt. Bewegung dazu: nebeneinander sitzen und dem anderen in Kreisen über den Rücken streicheln, in der zweiten Strophe Hände halten und hin und her schaukeln. Langsam (88 BPM), Gitarre und Klavier, eine warme Frauenstimme, gut anderthalb Minuten. Am Ende von „Bärenkind tröstet“ (U-23) und als Mitsing-Video (P-10).",
    voice: "female",
    bpm: 88,
    style: `gentle tender family song for toddlers, 88 BPM, D major, softly swaying, simple singable melody with few notes, one warm natural mature female alto voice, a mother singing softly to her child, relaxed low-middle range, unprocessed, clear diction, soft acoustic guitar, warm piano, light glockenspiel, comforting and calm, ${STYLE_END}, about 90 seconds`,
    exclude: "choir, child vocals, auto-tune, drums",
    names: {
      de: "Bist du traurig, bin ich da",
      en: "I Sit With You",
      es: "Me quedo aquí",
      ru: "Сяду рядом",
      zh: "你难过，我陪你",
      hi: "पास बैठूँ",
      ar: "أجلس بقربك",
    },
    words: {
      de: short(
        [
          "Bist du traurig, bin ich da,",
          "setz mich zu dir, ganz nah, ganz nah.",
          "Streichel, streichel, Kreis um Kreis,",
          "ich bleib bei dir, ganz sacht und leis.",
        ],
        [
          ["Plumps! Du fällst und weinst ganz laut,", "ich komm her, hab hingeschaut.", "„Tut es weh?“ – ich bin bei dir,", "nimm mein Kuscheltier von mir."],
          ["Hand in Hand, wir schaukeln hin,", "Tränen kullern übers Kinn.", "Atmen wir ganz tief und lang,", "dann spielen wir – du sagst, wann."],
        ],
      ),
      en: short(
        ["When you're sad, I sit with you,", "sit with you, sit with you.", "Stroke your back, slow and round,", "side by side here on the ground."],
        [
          ["Bump! You fall and start to cry,", "I come over, sit close by.", "“Does it hurt? I'm here with you,", "here's my teddy, hold it too.”"],
          ["Hold my hand, we sway, sway, sway,", "tears can roll and roll away.", "Breathe in deep and breathe out slow,", "we play again when you say so."],
        ],
      ),
      es: short(
        ["Cuando hay pena, aquí estoy,", "a tu lado me siento hoy.", "Te acaricio suavecito,", "me quedo aquí un ratito."],
        [
          ["¡Pum! Te caes y lloras ya,", "vengo pronto, vengo acá.", "«¿Te duele?», pregunto yo,", "toma mi osito, te lo doy."],
          ["Nos mecemos de la mano,", "lágrimas que van rodando.", "Respiramos lento, lento,", "y jugamos a tu tiempo."],
        ],
      ),
      ru: short(
        ["Если грустно, я приду,", "сяду рядом, подожду.", "Глажу спинку – круг за кругом,", "мы сидим с тобой друг с другом."],
        [
          ["Бух! – ты падаешь – ой-ой!", "Я бегу, я здесь, с тобой.", "«Больно?» – мишку дам: держи,", "где болит, ты мне скажи."],
          ["Ручку в ручку – и качаться,", "слёзки могут покататься.", "Вдох и выдох – не спеша,", "поиграем, скажешь «да»."],
        ],
      ),
      zh: short(
        ["你难过，我陪你，", "坐一坐，在一起。", "摸摸背呀，转圈圈，", "我就在这儿陪着你。"],
        [
          ["砰！摔倒了，哭起来，", "我跑过来，坐下来。", "“疼不疼？”我问你，", "我的小熊借给你。"],
          ["手拉手，晃一晃，", "眼泪慢慢都擦光。", "吸吸气，呼呼气，", "你说玩，再一起。"],
        ],
      ),
      hi: short(
        ["जब मन उदास, मैं पास बैठूँ,", "साथ तुम्हारे, पास बैठूँ।", "पीठ सहलाऊँ, गोल-गोल,", "धीरे-धीरे, मीठे बोल।"],
        [
          ["धप्प! गिरना, आँसू आएँ,", "दौड़ के आऊँ, पास बैठ जाएँ।", "“दर्द है क्या?” – धीरे पूछूँ,", "अपना भालू तुमको दूँ।"],
          ["हाथ पकड़कर झूमें हम,", "आँसू बहते, होते कम।", "लंबी साँस लो, धीरे छोड़ो,", "खेलें फिर, जब तुम बोलो।"],
        ],
      ),
      ar: short(
        ["إن كان حزن في قلبك،", "أجلس هنا بقربك.", "أمسح على ظهرك،", "بلطف، بلطف، أنا معك."],
        [
          ["بُم! وقعة، ودموع تنزل،", "أركض إليك، وبلطف أسأل:", "«هل يؤلم؟» – دبدوبي معك،", "دبدوبي الصغير يضمّك."],
          ["يدًا بيد، هيّا نتمايل،", "والدموع شيئًا فشيئًا تقلّ.", "شهيق طويل، زفير طويل،", "ونلعب حين يحلو لك، بعد قليل."],
        ],
      ),
    },
    file: "troestlied",
  },
  {
    id: "abwechsel-lied",
    emoji: "⚽",
    title: "Das Abwechsel-Lied „Rolle, rolle, hin und her“",
    ideas: ["P-19", "U-12"],
    about:
      "Ein fröhliches Lied vom Abwechseln: Der Refrain singt, wie der Ball hin und her rollt, „erst zu dir, dann zu mir“, und dass jeder mal dran ist. Die erste Strophe sagt, dass Warten schwer ist, und zählt an den Fingern bis fünf, bis der Ball zurückkommt (wie das Zählen auf der Schaukel in „Erst du, dann ich“), die zweite gibt ihn weiter, und alle sitzen im Kreis. Bewegung dazu: zwei sitzen sich mit gegrätschten Beinen gegenüber und rollen den Ball im Takt hin und her, bei den Zahlen zählen die Finger mit. Mittleres Tempo (108 BPM), Gitarre, Ukulele und leises Klatschen, eine warme Frauenstimme, gut eine Minute. Am Ende von „Erst du, dann ich“ (U-12) und als Mitsing-Video (P-10).",
    voice: "female",
    bpm: 108,
    style: `cheerful gentle family song for toddlers, 108 BPM, C major, light rolling bounce, simple singable melody with few notes, one warm natural mature female alto voice, a mother singing softly to her child, relaxed low-middle range, unprocessed, clear diction, acoustic guitar, ukulele, soft hand claps, playful and calm, ${STYLE_END}, about 80 seconds`,
    exclude: "choir, child vocals, auto-tune, drums",
    names: {
      de: "Rolle, rolle, hin und her",
      en: "Roll It, You and Me",
      es: "Rueda, rueda",
      ru: "Катим мячик",
      zh: "滚呀滚",
      hi: "लुढ़क-लुढ़क गेंद चली",
      ar: "دحرجة، دحرجة",
    },
    words: {
      de: short(
        ["Rolle, rolle, hin und her,", "erst zu dir, dann zu mir her.", "Rundherum, so wie der Wind,", "dran kommt jeder, jedes Kind."],
        [
          [
            "Warten ist schwer, ich weiß, ich weiß,",
            "wir zählen Finger, leis, ganz leis:",
            "eins, zwei, drei, vier, fünf – hurra,",
            "und schon ist der Ball für dich da.",
          ],
          ["Bin ich fertig, geht er weiter,", "rollt zum Nächsten, froh und heiter.", "Alle sitzen rund im Kreis,", "singen mit, ob laut, ob leis."],
        ],
      ),
      en: short(
        ["Roll it, roll it, you and me,", "first it's you and then it's me.", "Round and round the ball will go,", "everyone gets a turn, you know."],
        [
          ["Waiting can be hard, it's true,", "let's count fingers, me and you:", "one, two, three, four, five – hooray,", "now the ball comes back your way."],
          ["When I'm done, I pass it on,", "roll it softly to someone.", "Everyone sits in a ring,", "round it goes, and we all sing."],
        ],
      ),
      es: short(
        ["Rueda, rueda, para ti,", "luego vuelve para mí.", "La pelota va y viene,", "cada quien su turno tiene."],
        [
          ["Esperar cuesta, lo sé,", "contamos con los dedos, ¿ves?", "Uno, dos, tres, cuatro, cinco,", "¡y hacia ti va de un brinco!"],
          ["Cuando acabo, la paso ya,", "rueda suave hacia allá.", "Todos en ronda, a cantar,", "la pelota va a girar."],
        ],
      ),
      ru: short(
        ["Катим мячик – ты и я,", "очередь твоя, моя.", "Мяч по кругу – раз и два,", "каждый будет с ним – ура!"],
        [
          ["Ждать непросто – знаю я,", "пальцы посчитаем, да?", "Раз, два, три, четыре, пять –", "мяч к тебе бежит опять!"],
          ["Поиграю – дальше дам,", "мячик катится к друзьям.", "Сядем в круг, и мяч идёт,", "каждый песенку поёт."],
        ],
      ),
      zh: short(
        ["滚呀滚，你和我，", "先是你，再是我。", "皮球转呀转一圈，", "人人轮一次，乐呵呵。"],
        [
          ["等一等，不容易，", "数数手指，我和你。", "一、二、三、四、五，", "皮球滚回你这里。"],
          ["玩好了，传一传，", "轻轻滚到下一边。", "大家围成一个圈，", "滚呀唱呀笑开颜。"],
        ],
      ),
      hi: short(
        ["लुढ़क-लुढ़क गेंद चली,", "पहले तुम्हारी, फिर मेरी।", "गोल-गोल घूमे गेंद हमारी,", "आएगी सबकी बारी।"],
        [
          ["इंतज़ार मुश्किल, सच है ये,", "चलो गिनें उँगलियाँ ये:", "एक, दो, तीन, चार, पाँच –", "गेंद आई तुम्हारे पास!"],
          ["मेरी बारी पूरी हुई,", "धीरे से गेंद आगे गई।", "सब बैठें घेरा बनाकर,", "गाएँ मिलकर, गेंद घुमाकर।"],
        ],
      ),
      ar: short(
        ["دحرجة، دحرجة، لك ولي،", "دورك أوّلًا، ثمّ دوري.", "الكرة تدور وتدور،", "ولكلّ واحد دور."],
        [
          ["الانتظار صعب، أعلم،", "هيّا نعدّ ونبتسم:", "واحد، اثنان، ثلاثة،", "والكرة إليك بخفّة."],
          ["انتهى دوري، هيّا نمرّرها،", "بلطف، بلطف، ندحرجها.", "كلّنا في دائرة،", "نغنّي والكرة دائرة."],
        ],
      ),
    },
    file: "abwechsellied",
  },
  {
    id: "freunde-lied",
    emoji: "🏰",
    title: "Das Freundschafts-Lied „Hand auf Hand“",
    ideas: ["P-19", "U-22"],
    about:
      "Ein Lied vom Freundsein: Der Refrain baut „Hand auf Hand“ einen Turm, so hoch es geht, und singt, dass Freunde streiten, wieder lachen und neu anfangen. Die erste Strophe baut zusammen eine Sandburg (einer schaufelt, einer füllt), in der zweiten wollen beide die Schaufel, die Burg fällt um, und nach dem Atmen sagt eines, was es wollte – wie in „Wieder gut“. Bewegung dazu: zwei legen abwechselnd ihre Hände übereinander zu einem Turm, klopfen bei „klopf, klopf“ und strecken bei „hoch, hoch, hoch“ die Arme zusammen nach oben. Mittleres Tempo (112 BPM), Gitarre, Klavier und Glockenspiel, eine warme Frauenstimme, gut eine Minute. Am Ende von „Wieder gut“ (U-22) und „Stopp statt hauen“ (U-11), wo die beiden zum Schluss zusammen baggern, und als Mitsing-Video (P-10).",
    voice: "female",
    bpm: 112,
    style: `warm playful family song for toddlers, 112 BPM, G major, light bounce, simple singable melody with few notes, one warm natural mature female alto voice, a mother singing softly to her child, relaxed low-middle range, unprocessed, clear diction, acoustic guitar, piano, glockenspiel, soft hand claps, friendly and calm, ${STYLE_END}, about 80 seconds`,
    exclude: "choir, child vocals, auto-tune, drums",
    names: {
      de: "Hand auf Hand",
      en: "Hand on Hand",
      es: "Mano sobre mano",
      ru: "Ладошки строят башню",
      zh: "手叠手",
      hi: "हाथ पे हाथ",
      ar: "يد فوق يد",
    },
    words: {
      de: short(
        ["Hand auf Hand, wir baun ganz hoch,", "du und ich – und höher noch!", "Streiten, wieder lachen – dann", "hoch, hoch, hoch, wir fangen an!"],
        [
          [
            "Du kannst schaufeln, ich füll ein,",
            "klopf, klopf, klopf, ganz fest und fein.",
            "Höher, höher, Seit' an Seit',",
            "unsre Burg wird groß und breit.",
          ],
          ["Beide wolln die Schaufel – ziehn!", "Bumm! Die Burg ist hin, ganz hin.", "Erst mal atmen, still, ganz still,", "dann sag ich, was ich will."],
        ],
      ),
      en: short(
        ["Hand on hand, we build it high,", "you and me up to the sky.", "Friends can quarrel, then make up,", "laugh and build it, up, up, up!"],
        [
          ["You can dig and I can fill,", "pat it, pat it, smooth and still.", "Higher, higher, side by side,", "our sand castle, big and wide."],
          [
            "Both want the shovel – tug of war,",
            "crash! The castle is no more.",
            "Breathe in, breathe out, then we say:",
            "“I want to dig!” – let's find a way.",
          ],
        ],
      ),
      es: short(
        ["Mano sobre mano, arriba,", "la torre sube, ¡viva!", "Peleamos, nos reímos,", "y otra vez construimos."],
        [
          ["Tú cavas y yo lleno,", "palmadita, ¡qué bueno!", "Sube, sube, lado a lado,", "nuestro castillo, alto y ancho."],
          ["Los dos queremos la pala,", "¡pum! Se cae, qué cosa mala.", "Respiramos poco a poco,", "digo: «Quiero cavar un poco»."],
        ],
      ),
      ru: short(
        ["Ладошки строят башню ввысь,", "ты и я – держись, держись!", "Спор, а после – смех опять,", "будем строить и играть."],
        [
          ["Ты копаешь, я несу,", "хлоп-хлоп – гладим красоту.", "Выше, выше – рядом мы,", "замок из песка – смотри!"],
          ["Лопатку тянем – ты и я,", "бух! – и замок – вот беда.", "Подышим: вдох и выдох – раз,", "«Я хочу копать!» – скажу сейчас."],
        ],
      ),
      zh: short(
        ["手叠手，高高高，", "你和我，搭城堡。", "吵一吵，笑一笑，", "再搭起来，高高高！"],
        [
          ["你来挖，我来填，", "拍一拍，真好看。", "高一点，肩并肩，", "沙子城堡大又宽。"],
          ["都想要那把铲，", "砰！城堡倒一边。", "吸口气，静一静，", "说出来：“我也想铲！”"],
        ],
      ),
      hi: short(
        ["हाथ पे हाथ, ऊँचा बनाएँ,", "तुम और मैं, आसमान तक जाएँ।", "थोड़ा झगड़ें, फिर हँस दें,", "मिलकर फिर से ऊँचा कर दें।"],
        [
          ["तुम खोदो, मैं भरूँ,", "थप-थप-थप, ठीक करूँ।", "ऊँचा-ऊँचा, साथ-साथ,", "रेत का महल, बड़ी बात!"],
          ["दोनों खींचें एक ही फावड़ा,", "धम्म! गिरा महल हमारा।", "लंबी साँस लें, शांत हो जाएँ,", "“मुझे भी खोदना है” – बताएँ।"],
        ],
      ),
      ar: short(
        ["يد فوق يد، نبني ونعلو،", "أنا وأنت، والبرج يعلو.", "نختلف، ثمّ نضحك،", "ونبني من جديد، معك."],
        [
          ["واحد يحفر، واحد يملأ،", "طب، طب، طب، نرتّب ونهدأ.", "أعلى، أعلى، جنبًا لجنب،", "قصر الرمل كبير ورحب."],
          ["كلانا يشدّ المجرفة،", "بُم! صار القصر كومة.", "نتنفّس ببطء ونصبر،", "وأقول: «أريد الحفر»."],
        ],
      ),
    },
    file: "freundelied",
  },
];
