import { type FeelingSongDraft, short } from "./types";

// The short songs of P-08 (8 December 2026): one to each everyday story that already stands, sung at the story's end
// and later as a video of its own. Each chorus carries the very step its story shows – stamping on the cushion and
// blowing the anger away (U-07), holding Teddy and blowing like a candle at the prick (U-04), the goodbye of a kiss on
// the nose, a hug and a wave, with the promise of the morning (U-05) – and the two verses sing the story's moments.
// Written English first, then each language in its own rhyming words; the rules of `../feelingSongDrafts.ts` hold
// (said by the grown-up, no praise of a trait, nothing that changes for boy or girl, no character names).

/** The songs to the everyday stories (P-08). */
export const STORY_SONGS: FeelingSongDraft[] = [
  {
    id: "wut-lied",
    emoji: "🌋",
    title: "Das Wut-Lied „Wut darf sein“",
    ideas: ["P-08", "U-07"],
    about:
      "Ein kurzes Lied zur Geschichte „Wenn die Wut kommt“ zum Thema „Gefühle dürfen sein“: Der Refrain singt genau den Schritt der Geschichte – Wut darf sein, aufs Kissen stampfen, langsam auspusten, bis die Hände wieder weich sind – und dass der Große dabeibleibt. Die erste Strophe ist der umgefallene Turm und die Wut („du bist wütend – ja, ich weiß“), die zweite sagt, was statt Werfen geht (Hand halten, stampfen), dann kuscheln und den Turm zusammen neu bauen. Bewegung dazu: bei „stampf“ mit den Füßen stampfen, bei „Fuuuh“ lang auspusten, bei „weiche Hände“ die Fäuste öffnen. Etwas zügiger (96 BPM), damit es unter anderthalb Minuten bleibt, akustisch, dieselbe warme Frauenstimme wie das Mutmach-Lied. Es kommt am Ende der Geschichte und als eigenes Video, das auf sie zeigt.",
    voice: "female",
    bpm: 96,
    style:
      "gentle warm family song for toddlers, 96 BPM, D major, simple singable melody with few notes, one warm natural mature female alto voice, a mother singing softly to her child, relaxed low-middle range, unprocessed, clear diction, soft acoustic guitar, gentle piano, light shaker, calm and tender, a short chorus repeated to sing along, same tempo all the way, ends on a soft final chord, about a minute and a half",
    exclude: "choir, child vocals, auto-tune, drums",
    names: {
      de: "Wut darf sein",
      en: "Feeling Angry Is Okay",
      es: "Sentir rabia está bien",
      ru: "Злиться можно",
      zh: "生气也可以",
      hi: "गुस्सा आए तो",
      ar: "لا بأس بالغضب",
    },
    words: {
      en: short(
        ["Feeling angry is okay,", "stamp the cushion, stamp away.", "Blow it out now: fooo, fooo, fooo,", "soft hands again – I'm here with you."],
        [
          ["Block on block, up to the sky,", "crash! It falls – oh no, oh my!", "Hot red face and fists so tight,", "you're so angry – that's all right."],
          ["Want to throw? Come, hold my hand,", "feet can stamp – I understand.", "Cuddle close, the storm is through,", "then we build it, me and you."],
        ],
      ),
      de: short(
        ["Wut darf sein, ich bleib bei dir,", "stampf aufs Kissen, hier bei mir.", "Puste aus, ganz lang: Fuuuh –", "weiche Hände, ich und du."],
        [
          ["Klotz auf Klotz bis an die Decke,", "krach! Der Turm fällt in die Ecke.", "Fäuste fest, der Kopf ganz heiß –", "du bist wütend. Ja, ich weiß."],
          [
            "Willst du werfen? Nimm meine Hand,",
            "stampfen darfst du, stampf im Stand.",
            "Kuscheln, bis der Sturm vorbei,",
            "dann baun wir neu – eins, zwei, drei.",
          ],
        ],
      ),
      es: short(
        ["Sentir rabia está muy bien,", "pisa el cojín: uno, dos, tres.", "Sopla lento, fuuu, así,", "manos suaves – estoy aquí."],
        [
          ["Bloque a bloque, hasta el cielo,", "¡cataplán! Se cae al suelo.", "Cara roja, puño cerrado,", "sientes rabia – estoy a tu lado."],
          ["¿Quieres lanzar? Toma mi mano,", "con los pies pisamos – ¡claro!", "Un abrazo, ya pasó,", "otra torre: tú y yo."],
        ],
      ),
      ru: short(
        ["Злиться можно, так бывает,", "топай – ножка помогает.", "Дуем: фу-у-у – и тише, тише,", "ручки мягкие – я слышу."],
        [
          ["Кубик к кубику – до неба,", "бах! И башни больше нету.", "Щёки красные, кулак –", "злишься, вижу. Это так."],
          ["Бросить хочется? Держу.", "По подушке топ – я покажу.", "Обниму тебя – и вот:", "строим вместе, башня растёт."],
        ],
      ),
      zh: short(
        ["生气也可以，没关系，", "踩踩软垫子，一二一。", "慢慢吹气，呼——呼——呼，", "小手软软，我陪你。"],
        [
          ["积木搭呀搭得高，", "哗啦啦，塔倒了。", "小拳头，脸红红，", "你生气了，我懂。"],
          ["想扔东西？牵我手，", "跺跺小脚，可以哟。", "抱一抱，气全消，", "一起再把塔搭高。"],
        ],
      ),
      hi: short(
        ["गुस्सा आए, कोई बात नहीं,", "तकिए पे पैर पटको, यहीं।", "फूँक मारो – फ़ूऊऊ, फ़ूऊऊ,", "नरम हाथ, मैं पास हूँ।"],
        [
          ["ऊँची मीनार, ऊपर तक,", "धड़ाम! गिरी – एकदम, अचानक।", "लाल है चेहरा, मुट्ठी तंग,", "गुस्सा आया – मैं हूँ संग।"],
          ["फेंकने का मन? हाथ पकड़ो,", "पैर पटको, धम-धम करो।", "गले लगो, तूफ़ान गया,", "चलो बनाएँ फिर से नया।"],
        ],
      ),
      ar: short(
        ["لا بأس، لا بأس بالغضب،", "هيّا ندوس الوسادة: دُب، دُب.", "هيّا ننفخ: فووو، فووو، فووو،", "أيدٍ ليّنة، وأنا بالقرب."],
        [
          ["مكعّبٌ فوق مكعّب، عالٍ عالٍ،", "طاخ! وقع البرجُ في الحال.", "خدٌّ أحمر، كفٌّ تشتدّ،", "أرى الغضب – ويدي أمدّ."],
          ["رغبةٌ في الرمي؟ يدي هنا،", "هيّا ندقّ بأقدامنا معًا.", "حضنٌ طويل، والهدوء يعود،", "هيّا نبني البرج من جديد."],
        ],
      ),
    },
    file: "wut",
  },
  {
    id: "pieks-lied",
    emoji: "💉",
    title: "Das Pieks-Lied „Mut darf klein sein“",
    ideas: ["P-08", "U-04"],
    about:
      "Ein kurzes Lied zur Geschichte „Der kleine Pieks“ zum Thema „Mut darf klein sein“: Der Refrain singt, was beim Pieks hilft – den Teddy fest halten, pusten wie bei einer Kerze, ehrlich „kurz ein Pieks, dann ist’s vorbei“ und „ich halt dich fest“. Die erste Strophe ist der Weg hin (ehrlich gesagt, dass es kurz piekst, auf dem Schoß im Wartezimmer die Fische ansehen und pusten üben), die zweite der Pieks selbst (Aua und Tränen dürfen sein, Mut darf winzig klein sein), dann das Pflaster mit dem gelben Stern und eins für den Teddy. Bewegung dazu: die Arme um ein Kuscheltier legen und bei „Fuuuh“ die Kerze auspusten. Ruhig (92 BPM), akustisch mit Spieluhr, dieselbe warme Frauenstimme. Es kommt am Ende der Geschichte, als eigenes Video und passt auch vor einem echten Arztbesuch.",
    voice: "female",
    bpm: 92,
    style:
      "gentle warm family song for toddlers, 92 BPM, F major, simple singable melody with few notes, one warm natural mature female alto voice, a mother singing softly to her child, relaxed low-middle range, unprocessed, clear diction, soft acoustic guitar, gentle piano, music box, calm and tender, a short chorus repeated to sing along, same tempo all the way, ends on a soft final chord, about a minute and a half",
    exclude: "choir, child vocals, auto-tune, drums",
    names: {
      de: "Mut darf klein sein",
      en: "Courage Can Be Tiny",
      es: "Un valor chiquito",
      ru: "Смелость-крошка",
      zh: "小小勇气",
      hi: "छोटी-सी हिम्मत",
      ar: "شجاعة صغيرة",
    },
    words: {
      en: short(
        ["Hold your teddy, snug and tight,", "blow, blow, blow the candle light.", "A little prick, and then it's done,", "I hold you close, my little one."],
        [
          ["Off we go, the doctor's day,", "it pricks a moment – and I stay.", "On my lap we sit and see", "fishes swimming – blow with me."],
          ["Ouch! It hurts – a tear or two,", "courage can be tiny too.", "Pick a plaster, yellow star,", "Teddy gets one – there you are."],
        ],
      ),
      de: short(
        ["Halt den Teddy ganz, ganz nah,", "puste: Fuuuh – ich bin ja da.", "Kurz ein Pieks, dann ist’s vorbei,", "ich halt dich fest, ich bin dabei."],
        [
          ["Heute piekst’s, gleich geht es los,", "nur ganz kurz – komm auf den Schoß.", "Fische schwimmen hin und her,", "Kerze pusten – gar nicht schwer."],
          ["Aua! Tränen, das darf sein,", "Mut darf klein sein, winzig klein.", "Pflaster mit dem gelben Stern,", "Teddy kriegt auch eins – so gern."],
        ],
      ),
      es: short(
        ["Abraza fuerte a tu osito,", "sopla: fuuu, despacito.", "Un pinchazo y ya pasó,", "en mis brazos te tengo yo."],
        [
          ["Hoy al médico vamos,", "pincha un momento – aquí estamos.", "En mis piernas, mira el pez,", "soplamos velas otra vez."],
          ["¡Ay! Duele, y lloras un poquito,", "el valor puede ser chiquito.", "Una curita con estrellas,", "y al osito, una de ellas."],
        ],
      ),
      ru: short(
        ["Мишку крепко обнимай,", "свечку дуем: фу-у-у, давай!", "Чуть кольнёт – совсем чуть-чуть,", "я держу, я рядом тут."],
        [
          ["Едем к доктору сейчас,", "честно: колет только раз.", "На коленках посиди,", "рыбки плавают – гляди."],
          ["Ой! И слёзы – плакать можно,", "смелость крохотная – тоже.", "Пластырь с жёлтою звездой,", "и у мишки – вот такой."],
        ],
      ),
      zh: short(
        ["抱紧小熊，靠着我，", "吹吹蜡烛，呼——呼——呼。", "扎一下下，很快好，", "我抱着你，抱牢牢。"],
        [
          ["今天要去打针啦，", "会疼一下，说真话。", "坐我腿上看小鱼，", "一起练习吹蜡烛。"],
          ["哎哟好疼，想哭就哭，", "勇气小小，也算数。", "黄星星的创可贴，", "小熊也来贴一贴。"],
        ],
      ),
      hi: short(
        ["भालू को कसके पकड़ो,", "फूँक मारो – फ़ूऊऊ – ऐसे करो।", "चुभेगा थोड़ा, बस पल भर,", "मैं थामूँ तुमको गोद पर।"],
        [
          ["आज चलें डॉक्टर के पास,", "सच कहूँ – चुभेगा, बस एक साँस।", "गोद में बैठो, मछली देखो,", "मोमबत्ती फूँको – ऐसे सीखो।"],
          ["आह! दुखा तो रो लो, हाँ,", "छोटी हिम्मत भी है यहाँ।", "पीले तारों वाली पट्टी,", "भालू को भी लगा दो छोटी।"],
        ],
      ),
      ar: short(
        ["هيّا نضمّ الدبدوب بقوّة،", "هيّا ننفخ الشمعة: فووو،", "وخزةٌ صغيرة وتمضي،", "وأنا أضمّك في حضني."],
        [
          ["اليوم نزور الطبيبة،", "بصدقٍ: وخزةٌ صغيرة.", "في حضني نرى الأسماك،", "هيّا ننفخ: فووو، هناك."],
          ["آه، يؤلم! والدمعُ يسيل،", "شجاعةٌ صغيرة – وهذا جميل.", "لاصقةٌ بنجمةٍ صفراء،", "وللدبدوب واحدةٌ سواء."],
        ],
      ),
    },
    file: "pieks",
  },
  {
    id: "komm-wieder-lied",
    emoji: "🧣",
    title: "Das Abschiedslied „Ich komm wieder“",
    ideas: ["P-08", "U-05"],
    about:
      "Ein kurzes Lied zur Geschichte „Mama kommt wieder“ zum Thema „Ich komm wieder“: Der Refrain ist das Abschiedsritual der Geschichte – Kuss auf die Nase, fest drücken, am Fenster winken – und das Versprechen in Kinderzeit: „Wenn du aufwachst, bin ich da.“ Die erste Strophe nimmt den Abschied ernst (traurig sein darf sein) und gibt das Halstuch, das nach dem Großen riecht; die zweite ist der Abend mit dem Babysitter (Abendbrot, Buch, mit dem Halstuch einschlafen) und das Wecken am Morgen. Bewegung dazu: Nasenkuss, sich selbst drücken, winken. Langsam (88 BPM), wie ein Abendlied, akustisch mit Cello, dieselbe warme Frauenstimme. Es kommt am Ende der Geschichte, als eigenes Video und lässt sich beim echten Abschied mitsingen.",
    voice: "female",
    bpm: 88,
    style:
      "gentle warm family song for toddlers, 88 BPM, C major, simple singable melody with few notes, one warm natural mature female alto voice, a mother singing softly to her child, relaxed low-middle range, unprocessed, clear diction, soft acoustic guitar, gentle piano, warm cello, calm and tender evening mood, a short chorus repeated to sing along, same tempo all the way, ends on a soft final chord, about a minute and a half",
    exclude: "choir, child vocals, auto-tune, drums",
    names: {
      de: "Ich komm wieder",
      en: "Back in the Morning",
      es: "Yo vuelvo",
      ru: "Утром я с тобой",
      zh: "早上我就在",
      hi: "मैं लौट के आऊँ",
      ar: "وعدي: أعود",
    },
    words: {
      en: short(
        [
          "Kiss on the nose, a hug so tight,",
          "wave at the window, wave goodnight.",
          "I come back, I come back to you,",
          "in the morning I'm here – it's true.",
        ],
        [
          ["Coat goes on – you call, “Don't go!”", "Sad is okay – I know, I know.", "Here's my scarf, it smells like me,", "hold it close as close can be."],
          ["Crunch your supper, read a book,", "snuggle in your sleepy nook.", "While you sleep, I come back home,", "when you wake, you're not alone."],
        ],
      ),
      de: short(
        ["Nasenkuss und Drücken, ja,", "winke, winke – ich komm zurück.", "Wenn du aufwachst, bin ich da,", "ich komm wieder, du mein Glück."],
        [
          [
            "Mantel an – „Geh nicht!“, rufst du,",
            "traurig sein darf sein – ich hör zu.",
            "Hier mein Halstuch, riech mal dran,",
            "es riecht nach mir – kuschel dich an.",
          ],
          ["Abendbrot und dann ein Buch,", "kuscheln mit dem Halstuch.", "Wenn du schläfst, dann komm ich heim,", "morgens weck ich dich mit Sonnenschein."],
        ],
      ),
      es: short(
        ["Un beso en la nariz,", "un abrazo grande, así.", "Adiós, adiós, en la ventana,", "yo vuelvo – y te veo mañana."],
        [
          ["Abrigo puesto: “¡No, no, no!”,", "la pena está bien, lo sé yo.", "Mi bufanda huele a mí,", "abrázala – me tienes aquí."],
          ["Pan y pepino, crac, crac, crac,", "un cuento y a la cama ya.", "Mientras duermes, vuelvo a casa,", "y al despertar, aquí me abrazas."],
        ],
      ),
      ru: short(
        ["В носик чмок – и обниму,", "у окна рукой махну.", "Я вернусь, вернусь домой,", "утром – снова я с тобой."],
        [
          ["Я в пальто – «Не уходи!»", "Грустно, знаю. Подойди.", "Вот мой шарфик – пахнет мной,", "обними его рукой."],
          ["Хрум – огурчик, книжки час,", "глазки сонные сейчас.", "Ты уснёшь – домой приду,", "утром к кроватке подойду."],
        ],
      ),
      zh: short(
        ["亲亲鼻子，大拥抱，", "窗前挥手，摇呀摇。", "我会回来，回来哟，", "早上醒来我就到。"],
        [
          ["穿上外套，“别走！别走！”", "有点难过，没关系哟。", "我的围巾，有我的味道，", "抱着它呀，抱得牢。"],
          ["黄瓜面包，咔嚓嚓，", "讲个故事，睡觉啦。", "你睡着了，我回家，", "早上醒来，我在呀。"],
        ],
      ),
      hi: short(
        ["नाक पे चुम्मी, गले लगाऊँ,", "खिड़की से फिर हाथ हिलाऊँ।", "मैं लौटूँ, हाँ, लौट के आऊँ,", "सुबह-सवेरे तुम्हें जगाऊँ।"],
        [
          ["कोट पहनूँ – तुम कहो, “ना जाओ!”", "उदास हो? ठीक है, पास आओ।", "मेरा स्कार्फ़ – इसमें मेरी ख़ुशबू,", "इसे पकड़ लो, कसके, यूँ।"],
          ["खीरा, रोटी – कुरकुर, कुर,", "फिर एक कहानी, नींद भरपूर।", "जब तुम सोओ, घर मैं आऊँ,", "सुबह उठो तो मुझको पाओ।"],
        ],
      ),
      ar: short(
        ["قبلةٌ على الأنف، وضمّةٌ كبيرة،", "ونلوّح من النافذة الصغيرة.", "أعود، أعود، هذا وعدي،", "وفي الصباح أنت عندي."],
        [
          ["ألبسُ معطفي: «لا، لا، لا!»", "الحزنُ يأتي، ولا بأس هنا.", "وشاحي هنا، فيه رائحتي،", "هيّا نضمّه، مثل ضمّتي."],
          ["خبزٌ وخيار – قرش، قرش،", "وحكايةٌ، ثم الفراش.", "وحين يأتي النوم، أعود إلى الدار،", "وفي الصباح: ها أنا، مع النهار."],
        ],
      ),
    },
    file: "komm-wieder",
  },
];
