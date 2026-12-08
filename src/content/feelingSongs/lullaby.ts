import { type FeelingSongDraft, song } from "./types";

// The encouraging lullaby (P-09): the evening's sentences of the poster sung very slowly, to follow the good-night
// sentence of the Tagesplan (P-03). Its own words and melody, never a line, title or tune of a known lullaby. Russian
// sings the anger in the present („если злишься ты порой“), since its past tense would change for boy or girl.

/** The draft of „Wiegen, wiegen, sacht“. */
export const LULLABY: FeelingSongDraft = {
  id: "mutmach-schlaflied",
  emoji: "🌙",
  title: "Das Mutmach-Schlaflied „Wiegen, wiegen, sacht“",
  ideas: ["P-09", "P-03"],
  about:
    "Ein Wiegenlied aus den Mutmach-Sätzen für den Abend: Der Refrain singt „Schön, dass du da bist“ und „Ich bin nah, ganz nah bei dir“, die drei Strophen „Ich hab dich lieb mit Haut und Haar“, „Lieb hab ich dich auch mit Wut“ (Gefühle kommen und gehen) und „Morgen ist ein neuer Tag“. Bewegung dazu: bei „Wiegen, wiegen“ das Kind im Arm sacht hin und her schaukeln, die Hand ruhig auf Brust oder Rücken. Sehr langsam (64 BPM), nur Klavier und Spieluhr, eine leise warme Frauenstimme, zum Schluss leiser und leiser bis zum Ausblenden. In der App folgt es dem Gute-Nacht-Satz im Tagesplan (P-03) und kann am Ende von „Schlaf gut“ stehen, auf YouTube als ruhiges Gute-Nacht-Video (Y-34).",
  voice: "female",
  bpm: 64,
  style:
    "very slow tender lullaby, 64 BPM, F major, gently rocking 6/8 feel, simple singable melody with few notes, one warm natural mature female alto voice, a mother singing softly to her child, hushed and close, relaxed low-middle range, unprocessed, clear diction, solo soft felt piano and music box, sparse and calm, a short chorus repeated to sing along, same slow tempo all the way, softer and softer towards the end, fades out quietly, about 3 minutes",
  exclude: "choir, child vocals, auto-tune, drums",
  names: {
    de: "Wiegen, wiegen, sacht",
    en: "Rock and Sway, I Am Near",
    es: "Te mezo suavecito",
    ru: "Тише, тише, ночь идёт",
    zh: "轻轻地，夜来到",
    hi: "धीरे-धीरे आई रात",
    ar: "على مهل جاء المساء",
  },
  words: {
    de: song(
      ["Leise kommt die gute Nacht,", "schön, dass du da bist, bei mir.", "Wiegen, wiegen, sacht, ganz sacht,", "ich bin nah, ganz nah bei dir."],
      [
        ["Lampe leuchtet warm und klein,", "Decke kuschelt dich ganz ein.", "Ich hab dich lieb mit Haut und Haar,", "heut und morgen, jedes Jahr."],
        ["War heut Wut in deinem Bauch,", "stampfen, schreien – gibt es auch.", "Lieb hab ich dich auch mit Wut,", "Gefühle gehn, dann wird es gut."],
        ["Was schwer war, zieht wie Wolken weit,", "deine Hand in meiner – Schlafenszeit.", "Morgen ist ein neuer Tag,", "mit Sonne, die dich wecken mag."],
      ],
      ["Ich bin nah, ganz nah bei dir,", "schön, dass du da bist, hier bei mir.", "Wiegen, wiegen, sacht, ganz sacht,", "leise, leise, gute Nacht."],
    ),
    en: song(
      ["Softly, softly, night has come,", "I'm so glad that you are here.", "Rock and sway, my little one,", "I am near, so very near."],
      [
        ["Now the lamp is warm and low,", "blanket soft from head to toe.", "I love you, every bit of you,", "all the day and all night through."],
        ["Was there anger in your day?", "Big feelings come and float away.", "I love you when you're angry too,", "I still love you through and through."],
        ["What was hard can float away,", "tomorrow is a brand-new day.", "Morning sun will come and shine,", "your small hand still here in mine."],
      ],
      ["I am near, so very near,", "I'm so glad that you are here.", "Softly, softly, night has come,", "night-night, night-night, little one."],
    ),
    es: song(
      ["Llega la noche, quietita,", "qué bonito que estés aquí.", "Te mezo suave, suavecito,", "estoy cerquita, junto a ti."],
      [
        ["La lámpara alumbra bajito,", "la manta te cubre los pies.", "Te quiero tal como eres,", "hoy, mañana y cada vez."],
        ["Si hubo enojo en tu día,", "pisotones, algún grito,", "te quiero igual, vida mía,", "y el enojo se va solito."],
        ["Lo que pesa se va volando,", "tu mano en mi mano está.", "Mañana es un día nuevo,", "con sol que te despertará."],
      ],
      ["Estoy cerquita, junto a ti,", "qué bonito que estés aquí.", "Te mezo suave, suavecito,", "llega la noche, quietita."],
    ),
    ru: song(
      ["Тише, тише, ночь идёт,", "хорошо, что ты со мной.", "Я качаю, сон плывёт,", "рядом я, я здесь, с тобой."],
      [
        ["Лампа светит еле-еле,", "плед пушистый на постели.", "Я люблю тебя всегда,", "в день и в ночь, через года."],
        ["Если злишься ты порой,", "топнешь, крикнешь – ой-ой-ой,", "я люблю тебя и в гневе,", "злость уйдёт, как тучка в небе."],
        ["Всё, что трудно, улетит,", "ручка в руке моей лежит.", "Завтра – новый, светлый день,", "убежит ночная тень."],
      ],
      ["Рядом я, я здесь, с тобой,", "хорошо, что ты со мной.", "Тише, тише, ночь идёт,", "сон тихонечко плывёт."],
    ),
    zh: song(
      ["轻轻地，夜来到，", "有你在，真是好。", "抱着你，慢慢晃，", "我陪着你，睡好觉。"],
      [
        ["小台灯，暖又亮，", "软被子，盖身上。", "我爱你，全部的你，", "白天黑夜都一样。"],
        ["今天也许生过气，", "跺跺脚呀喊几声。", "生气的时候也爱你，", "心情会来也会去。"],
        ["难过的事飞走了，", "小手放在我手里。", "明天又是新的一天，", "太阳出来叫醒你。"],
      ],
      ["我陪着你，在身边，", "有你在，真是好。", "轻轻地，夜来到，", "睡好觉，睡好觉。"],
    ),
    hi: song(
      ["धीरे-धीरे आई रात,", "तुम हो यहाँ – अच्छी बात।", "हौले-हौले तुम्हें झुलाऊँ,", "मैं हूँ पास, तुम्हारे साथ।"],
      [
        ["दीया जलता मद्धम-मद्धम,", "नरम रज़ाई, गरम-गरम।", "प्यार है तुमसे, जैसे भी हो,", "हर दिन, हर रात, हर पल, हर दम।"],
        ["आज अगर ग़ुस्सा आया,", "पाँव पटककर शोर मचाया,", "ग़ुस्से में भी तुमसे प्यार,", "आते-जाते भाव हज़ार।"],
        ["जो भारी था, उड़ जाएगा,", "कल फिर नया दिन आएगा।", "हाथ तुम्हारा मेरे हाथ,", "सूरज होगा कल फिर साथ।"],
      ],
      ["मैं हूँ पास, तुम्हारे साथ,", "तुम हो यहाँ – अच्छी बात।", "हौले-हौले तुम्हें झुलाऊँ,", "धीरे-धीरे आई रात।"],
    ),
    ar: song(
      ["على مهل، جاء المساء،", "وجودك هنا فرح وهناء.", "أهزّك بلطف، رويدًا رويدًا،", "أنا بقربك، أنا هنا."],
      [
        ["المصباح ضوؤه خفيف،", "والغطاء دافئ لطيف.", "أحبّك كما أنت،", "في كلّ يوم، في كلّ وقت."],
        ["إن كان في يومك غضب،", "ودبيب قدم وصخب،", "أحبّك حتى في الغضب،", "فالمشاعر تأتي وتذهب."],
        ["ما كان صعبًا سيطير،", "مثل غيمة، مثل طير.", "وغدًا يوم جديد،", "بشمس الصباح السعيد."],
      ],
      ["أنا بقربك، أنا هنا،", "وجودك فرح وهناء.", "أهزّك بلطف، رويدًا،", "على مهل جاء المساء."],
    ),
  },
  file: "schlaflied",
  intro: "[Intro – 2 bars, soft music box]",
  ending: "[Fade out, softer and softer]",
  // Made 8 December 2026 with v6, Variety Off, Vocal Gender female, two takes per language; each judged by asking
  // `audio-listen` several ways whether a grown woman or a child sings, and checked with Suno's word alignment (all
  // nine sections in order, the last line sung, a soft end). Russian and Hindi had the contralto words in the style and
  // gave the clearest grown-up voices; German, Spanish and Arabic, with the „mature alto“ words, sang like a girl in
  // both takes and wait for new ones with the contralto words. English and Chinese pass narrowly (a light, youthful
  // head voice): listen once before building them in. Nothing downloaded yet: the month's downloads were spent.
  takes: {
    en: { id: "c6a8b072-cb03-4065-a382-8d70d32315a1", how: "knapp erwachsen, leichte Kopfstimme – vor dem Einbau anhören", downloaded: false },
    ru: { id: "d94545da-5a9b-4895-82a6-5a74d1a181ac", how: "mit „deep warm female contralto, a woman in her forties“ im Stil", downloaded: false },
    zh: { id: "817c33df-3751-4e20-9a0b-b727d5650ef5", how: "knapp erwachsen, jugendlich hell – vor dem Einbau anhören", downloaded: false },
    hi: { id: "5780f33c-6f8c-43e1-a543-ce07677af260", how: "mit „deep warm female contralto, a woman in her forties“ im Stil", downloaded: false },
  },
};
