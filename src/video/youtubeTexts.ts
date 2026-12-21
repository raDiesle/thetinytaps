// Title and description of a YouTube video made from a game (Y-18): the title from the YouTube searches looked up for
// it (research „youtube-suchen“ on /management/recherchen/), the description the video's own words (`about`): what this
// one video shows, never the game's whole text for search engines (the Timer's ran through every picture, kart race and
// marble run, while the video is only the Tidy-Up Song; user feedback, 3 December 2026), then the game's address and
// what the whole site promises, in the video's language.

import { type SeoLanguage, SITE_NAME } from "@/content/seo";
import type { TargetLanguageId } from "@/content/targetLanguages";
import type { EnglishFirst } from "@/lib/language";
import { seoWords } from "@/lib/seoText";
import { addressFor, type VideoPage } from "./outro/content";

/** One kind of video: the game it is made from, whether it is for children, and its title. */
export interface YouTubeVideo {
  /** The game's address, where the description leads. */
  path: VideoPage;
  /**
   * Set as „made for kids“ on YouTube: no comments, no end screens or cards, so the address in the description and
   * in the picture (the outro's QR code) is the only way to the site.
   */
  forKids: boolean;
  /**
   * Its music is a Suno song: YouTube asks AI-made music to be marked as „altered or synthetic content“, while drawn
   * pictures and a voice that is plainly a cartoon's need no mark (research „youtube-rechte“).
   */
  song: boolean;
  /**
   * Titles of at most 60 letters with the words parents type into YouTube, English first; another language uses
   * the English one until it gets its own (German was looked up with it; a video made in a language gets its title
   * there, as the Tidy-Up Song's did in all seven, 3 December 2026).
   */
  title: { en: string } & Partial<Record<TargetLanguageId, string>>;
  /**
   * What this video shows, in a few sentences for parents, in every app language: the description's first words, so
   * the search result tells what plays. A video gets it before its text is handed over (`youtubeTexts.test.ts`); until
   * then its description is the game's short line only, never the game's whole text.
   */
  about?: EnglishFirst;
  /**
   * Tags for YouTube Studio in every app language, the words parents type into YouTube's search, the site's name last
   * (at most `TAGS_LIMIT` letters as YouTube counts them, `tagsLength`). A video gets them with its `about`.
   */
  tags?: { en: readonly string[] } & Partial<Record<TargetLanguageId, readonly string[]>>;
  /**
   * An upright YouTube Short (9 : 16, under three minutes): no chapters and no thumbnail of its own – YouTube Studio
   * takes a frame of it as its cover –, and its sheet says so.
   */
  short?: boolean;
  /**
   * Shorts may borrow its song but no other remix: the potty's songs, since a sound under a parent's Short invites
   * filming a child on the potty, which the channel never shows (Y-29: never a real child on the potty).
   * Without a song nothing may be remixed: Tapsi's voice and pictures stay in our own videos.
   */
  noAudioRemix?: boolean;
}

/**
 * Tags of a Tidy-Up Song video of `minutes`, in every app language: the five and the ten minutes' differ only in their
 * length.
 */
const tidyTags = (minutes: number) => ({
  en: [
    "clean up song",
    "tidy up song",
    "clean up song for kids",
    `${minutes} minute clean up timer`,
    "tidy up timer",
    "cleanup song for toddlers",
    "clean up music",
    "nursery song",
    "preschool song",
    SITE_NAME,
  ],
  de: [
    "Aufräumlied",
    "Aufräumen Lied",
    "Aufräumlied Kinder",
    "Aufräumen mit Musik",
    `${minutes} Minuten Aufräumen`,
    "Aufräum Timer",
    "Kinderlied Aufräumen",
    "Kleinkinder",
    "Kita Lied",
    SITE_NAME,
  ],
  zh: ["收拾玩具歌", "儿童收拾歌", "收拾玩具", `${minutes}分钟计时`, "儿歌", "幼儿歌曲", "整理玩具", "宝宝儿歌", SITE_NAME],
  hi: ["सफ़ाई गीत", "बच्चों के गाने", "खिलौने समेटना", `${minutes} मिनट टाइमर`, "सफ़ाई का गाना", "बच्चों का गीत", "clean up song hindi", SITE_NAME],
  es: [
    "canción para recoger",
    "a recoger canción",
    "canción recoger juguetes",
    "recoger juguetes niños",
    `temporizador ${minutes} minutos`,
    "canciones infantiles",
    "canción de limpieza",
    SITE_NAME,
  ],
  ar: ["أغنية الترتيب", "ترتيب الألعاب", "أغاني أطفال", "أغنية ترتيب الألعاب للأطفال", `مؤقت ${minutes} دقائق`, "أناشيد أطفال", SITE_NAME],
  ru: ["песенка для уборки", "уборка игрушек", "песня уборка", "детские песни", `уборка ${minutes} минут`, "таймер уборки", "песенки для малышей", SITE_NAME],
});

/** Tags of the Mutmach-Lied, its long video and its Short alike. */
const ENCOURAGE_TAGS = {
  en: [
    "encouraging song for kids",
    "i love you song",
    "sing along song for toddlers",
    "feelings song for kids",
    "it's okay to cry song",
    "growth mindset song",
    "kids songs",
    "nursery song",
    SITE_NAME,
  ],
  de: [
    "Mutmach-Lied",
    "Mutmachlied Kinder",
    "Ich hab dich lieb Lied",
    "Kinderlied Gefühle",
    "Kinderlied zum Mitsingen",
    "Lied für Kleinkinder",
    "Selbstwert Kinder",
    "Kita Lied",
    SITE_NAME,
  ],
  zh: ["鼓励歌", "儿童鼓励歌", "我爱你儿歌", "情绪儿歌", "儿歌", "幼儿歌曲", "宝宝儿歌", "亲子歌曲", SITE_NAME],
  hi: ["बच्चों के गाने", "हिम्मत का गीत", "बच्चों का गीत", "भावनाओं का गीत", "प्यार का गीत", "नर्सरी गीत", "हिंदी बालगीत", SITE_NAME],
  es: [
    "canción de ánimo",
    "canciones infantiles",
    "canción te quiero",
    "canción de emociones para niños",
    "canciones para bebés",
    "está bien llorar",
    "canciones para cantar",
    SITE_NAME,
  ],
  ar: ["أغاني أطفال", "أغنية تشجيع", "أناشيد أطفال", "أغنية أحبك", "أغنية المشاعر للأطفال", "أغاني للصغار", "أغنية حضن", SITE_NAME],
  ru: ["песенка поддержки", "детские песни", "песенка для малышей", "песня я люблю тебя", "песенка про чувства", "песенки для детей", "колыбельная", SITE_NAME],
};

/** The videos there are or will be (ideas Y-06 to Y-11, the potty's sitting-only song Y-23 and its story when nothing came Y-24), by name. */
export const YOUTUBE_VIDEOS = {
  zaehne: {
    path: "/zaehne/",
    forKids: true,
    song: true,
    title: {
      en: "Brush Your Teeth Song for Kids – Brush Along with Tapsi",
      de: "Zähne putzen Lied für Kinder – Mitputzen mit Tapsi",
      zh: "儿童刷牙歌 – 跟着塔普西一起刷牙",
      hi: "बच्चों का दाँत साफ़ करने का गीत – टैप्सी के साथ ब्रश करें",
      es: "Canción para lavarse los dientes – Cepíllate con Tapsi",
      ar: "أغنية تنظيف الأسنان للأطفال – نفرّش أسناننا مع تابسي",
      ru: "Песенка про чистку зубов для детей – чистим с Тапси",
    },
    about: {
      en: "A brushing song for toddlers, as long as a good brushing. First a short story: an apple and a lollipop leave sugar on the teeth, and little sugar monsters grow out of it. Then the toothbrush comes out of its cup with a pea-sized dab of toothpaste, and the child roars like a lion three times with its mouth wide open. The song sings seven steps – the chewing surfaces, the outsides, the insides – and in each one the brush sweeps the monsters away, tooth by tooth. At the end: spit out, rinse the brush and put it back in its cup. Play it and brush along together. The song is also in the toothbrushing game on our website.",
      de: "Ein Zahnputzlied für Kleinkinder, so lang wie gutes Zähneputzen. Zuerst eine kurze Geschichte: Ein Apfel und ein Lolli lassen Zucker auf den Zähnen, und daraus wachsen kleine Zuckermonster. Dann kommt die Zahnbürste aus dem Becher, mit einem erbsengroßen Klecks Zahnpasta, und das Kind brüllt dreimal mit weit offenem Mund wie ein Löwe. Das Lied singt sieben Schritte – die Kauflächen, außen, innen –, und in jedem putzt die Bürste die Monster weg, Zahn für Zahn. Zum Schluss: ausspucken, die Bürste ausspülen und zurück in den Becher. Einfach abspielen und zusammen mitputzen. Das Lied gibt es auch im Zähneputzen-Spiel auf unserer Webseite.",
      zh: "一首给幼儿的刷牙歌，和认真刷一次牙一样长。先是一个小故事：苹果和棒棒糖在牙齿上留下糖，糖里长出了小小的糖怪兽。然后牙刷从杯子里拿出来，挤上豌豆大小的一点牙膏，孩子张大嘴巴，像狮子一样吼三声。歌里唱七个步骤——咬合面、外侧、内侧——每一步牙刷都把怪兽一颗牙一颗牙地刷走。最后：吐掉泡沫，冲洗牙刷，放回杯子里。播放它，和孩子一起跟着刷吧。这首歌也在我们网站的刷牙游戏里。",
      hi: "छोटे बच्चों के लिए दाँत साफ़ करने का गीत, उतना ही लंबा जितना अच्छी तरह ब्रश करना। पहले एक छोटी कहानी: एक सेब और एक लॉलीपॉप दाँतों पर चीनी छोड़ जाते हैं, और उससे छोटे-छोटे चीनी-मॉन्स्टर निकल आते हैं। फिर टूथब्रश अपने कप से निकलता है, उस पर मटर के दाने जितना टूथपेस्ट, और बच्चा मुँह पूरा खोलकर तीन बार शेर की तरह दहाड़ता है। गीत सात कदम गाता है – चबाने वाली सतहें, बाहर की ओर, अंदर की ओर – और हर कदम पर ब्रश एक-एक दाँत से मॉन्स्टरों को हटा देता है। आख़िर में: थूकना, ब्रश धोना और उसे वापस कप में रखना। इसे चलाइए और साथ मिलकर ब्रश कीजिए। यह गीत हमारी वेबसाइट के दाँत साफ़ करने वाले खेल में भी है।",
      es: "Una canción para lavarse los dientes para niños pequeños, tan larga como un buen cepillado. Primero, una historia corta: una manzana y una piruleta dejan azúcar en los dientes, y de él crecen pequeños monstruos del azúcar. Luego el cepillo sale de su vaso con un poquito de pasta del tamaño de un guisante, y se ruge tres veces como un león con la boca bien abierta. La canción canta siete pasos – las muelas por encima, por fuera, por dentro – y en cada uno el cepillo barre los monstruos, diente a diente. Al final: escupir, enjuagar el cepillo y dejarlo en su vaso. Póngala y cepíllense juntos. La canción también está en el juego de lavarse los dientes de nuestra web.",
      ar: "أغنية لتنظيف الأسنان للأطفال الصغار، بطول تنظيف جيد للأسنان. في البداية قصة قصيرة: تفاحة ومصاصة تتركان السكر على الأسنان، ومنه تنمو وحوش سكر صغيرة. ثم تخرج فرشاة الأسنان من كوبها وعليها قليل من المعجون بحجم حبة البازلاء، ونزأر ثلاث مرات مثل الأسد والفم مفتوح جيدًا. تغني الأغنية سبع خطوات – أسطح المضغ، ومن الخارج، ومن الداخل – وفي كل خطوة تزيل الفرشاة الوحوش سنًّا بعد سن. وفي النهاية: نبصق، ونشطف الفرشاة، ونعيدها إلى كوبها. شغّلوها ونظّفوا أسنانكم معًا. الأغنية موجودة أيضًا في لعبة تنظيف الأسنان على موقعنا.",
      ru: "Песенка для чистки зубов для малышей – ровно на одну хорошую чистку. Сначала короткая история: яблоко и леденец оставляют на зубах сахар, и из него вырастают маленькие сахарные монстрики. Потом щётка выходит из стаканчика с капелькой пасты размером с горошину, и мы три раза рычим как лев, широко открыв рот. Песня поёт семь шагов – жевательные поверхности, снаружи, внутри, – и в каждом щётка сметает монстриков, зубик за зубиком. В конце: сплюнуть, сполоснуть щётку и поставить её обратно в стаканчик. Включите её и чистите зубы вместе. Эта песня есть и в игре про чистку зубов на нашем сайте.",
    },
    tags: {
      en: [
        "brush your teeth song",
        "tooth brushing song for kids",
        "brushing teeth song",
        "toothbrush song",
        "brush teeth for toddlers",
        "kids songs",
        "nursery song",
        "Tapsi",
        SITE_NAME,
      ],
      de: [
        "Zähne putzen Lied",
        "Zahnputzlied",
        "Zähneputzlied für Kinder",
        "Zähneputzen Kinder",
        "Zähne putzen Kleinkind",
        "Kinderlied Zähne putzen",
        "Mitputzen",
        "Tapsi",
        SITE_NAME,
      ],
      zh: ["刷牙歌", "儿童刷牙歌", "刷牙儿歌", "宝宝刷牙", "幼儿刷牙", "儿歌", "塔普西", SITE_NAME],
      hi: ["दाँत साफ़ करने का गीत", "ब्रश करने का गाना", "बच्चों का ब्रश गीत", "दाँत साफ़ करना", "बच्चों के गाने", "टैप्सी", "brush teeth song hindi", SITE_NAME],
      es: [
        "canción para lavarse los dientes",
        "cepillarse los dientes",
        "canción cepillo de dientes",
        "lavarse los dientes niños",
        "canciones infantiles",
        "Tapsi",
        SITE_NAME,
      ],
      ar: ["أغنية تنظيف الأسنان", "تنظيف الأسنان للأطفال", "فرشاة الأسنان", "أغاني أطفال", "أناشيد أطفال", "تابسي", SITE_NAME],
      ru: ["песенка про чистку зубов", "чистим зубы", "чистка зубов для детей", "детские песни", "песенки для малышей", "Тапси", SITE_NAME],
    },
  },
  toepfchen: {
    path: "/toepfchen/",
    forKids: true,
    song: true,
    noAudioRemix: true,
    title: {
      en: "Potty Training Song for Toddlers – Potty Time with Tapsi",
      de: "Töpfchen Lied für Kinder – Töpfchentraining mit Tapsi",
      zh: "幼儿如厕训练儿歌 – 和塔普西一起坐小马桶",
      hi: "बच्चों के लिए पॉटी गीत – टैप्सी के साथ पॉटी ट्रेनिंग",
      es: "Canción del orinal para niños – Al orinal con Tapsi",
      ar: "أغنية النونية للأطفال – نتعلّم النونية مع تابسي",
      ru: "Песенка про горшок для малышей – на горшок с Тапси",
    },
    about: {
      en: "A potty story with a song for toddlers. Tapsi the fox eats noodles and drinks water – and then has to go: pee and poop. Tapsi calls Mama and Papa, and the three go to the bathroom together. Trousers down, onto the potty, and then everyone waits: a clock ticks on the wall, a little mouse runs past, and Tapsi thinks of things that help – a hen laying an egg, a whale's fountain – while the waiting song plays. Then pee and poop are in the potty, and Mama and Papa cheer. Wipe, trousers up, flush, wash hands – and a little party. Play it before going to the potty, or while your child sits on it. The story is also a game on our website, tapped along step by step.",
      de: "Eine Töpfchen-Geschichte mit Lied für Kleinkinder. Tapsi, der kleine Fuchs, isst Nudeln und trinkt Wasser – und dann muss Tapsi mal: Pipi und Kaka. Tapsi ruft Mama und Papa, und zu dritt geht es ins Bad. Hose runter, aufs Töpfchen, und dann warten alle: An der Wand tickt eine Uhr, ein Mäuschen huscht vorbei, und Tapsi denkt an Dinge, die helfen – ein Huhn, das ein Ei legt, die Fontäne eines Wals –, während das Warte-Lied läuft. Dann sind Pipi und Kaka im Töpfchen, und Mama und Papa jubeln. Abwischen, Hose hoch, spülen, Hände waschen – und eine kleine Party. Einfach vor dem Töpfchengehen abspielen oder während das Kind darauf sitzt. Die Geschichte gibt es auch als Spiel auf unserer Webseite, Schritt für Schritt zum Mittippen.",
      zh: "一个给幼儿的小马桶故事，配一首歌。小狐狸塔普西吃面条、喝水——然后要上厕所了：尿尿和便便。塔普西叫来妈妈和爸爸，三个一起去卫生间。脱下裤子，坐上小马桶，然后大家一起等：墙上的钟滴答滴答，一只小老鼠跑过去，塔普西想着能帮忙的东西——下蛋的母鸡、鲸鱼喷水——等待的歌一直在唱。然后尿尿和便便都在小马桶里了，妈妈和爸爸欢呼。擦干净、穿上裤子、冲水、洗手——再开一个小派对。可以在孩子去坐小马桶之前播放，也可以在孩子坐着的时候播放。这个故事也是我们网站上的一个游戏，可以一步一步跟着点。",
      hi: "छोटे बच्चों के लिए गीत के साथ पॉटी की एक कहानी। छोटी लोमड़ी टैप्सी के खाने में नूडल्स हैं और पीने को पानी – और फिर टैप्सी को सू-सू और पॉटी जाना है। मम्मी और पापा आते हैं, और तीनों साथ में बाथरूम जाते हैं। पैंट नीचे, पॉटी-सीट पर, और फिर सब इंतज़ार करते हैं: दीवार पर घड़ी टिक-टिक करती है, एक छोटा चूहा पास से दौड़ जाता है, और टैप्सी के मन में ऐसी चीज़ें आती हैं जो मदद करें – अंडा देती मुर्गी, व्हेल का फव्वारा – और साथ में इंतज़ार का गीत चलता रहता है। फिर पॉटी-सीट में सू-सू और पॉटी दोनों हैं, और मम्मी-पापा ख़ुशी से तालियाँ बजाते हैं। पोंछना, पैंट ऊपर, फ़्लश, हाथ धोना – और एक छोटी-सी पार्टी। इसे पॉटी जाने से पहले चलाइए, या जब बच्चा पॉटी-सीट पर हो। यह कहानी हमारी वेबसाइट पर एक खेल के रूप में भी है, जिसमें आप हर कदम पर साथ-साथ टैप कर सकते हैं।",
      es: "Una historia del orinal con canción para niños pequeños. Tapsi, el zorrito, come fideos y bebe agua – y entonces tiene ganas: pipí y popó. Tapsi llama a mamá y a papá, y los tres van juntos al baño. Pantalón abajo, al orinal, y luego todos esperan: en la pared hace tic tac un reloj, pasa corriendo un ratoncito, y Tapsi piensa en cosas que ayudan – una gallina que pone un huevo, el chorro de una ballena – mientras suena la canción de la espera. Luego el pipí y el popó están en el orinal, y mamá y papá lo celebran. Limpiarse, pantalón arriba, tirar de la cadena, lavarse las manos – y una pequeña fiesta. Póngala antes de ir al orinal o mientras su peque lo usa. La historia también es un juego en nuestra web, para seguirla paso a paso.",
      ar: "قصة النونية مع أغنية للأطفال الصغار. الثعلب الصغير تابسي يأكل المعكرونة ويشرب الماء – ثم يحتاج إلى الحمّام: بيبي وكاكا. ينادي تابسي ماما وبابا، ويذهب الثلاثة معًا إلى الحمّام. ننزل البنطال، ونجلس على النونية، ثم ينتظر الجميع: ساعة تدق على الحائط، وفأر صغير يركض، وتابسي يفكر في أشياء تساعد – دجاجة تبيض، ونافورة حوت – بينما تُعزف أغنية الانتظار. ثم يكون البيبي والكاكا في النونية، ويهتف ماما وبابا. نمسح، ونرفع البنطال، ونشطف، ونغسل اليدين – ثم حفلة صغيرة. شغّلوها قبل الذهاب إلى النونية أو أثناء جلوس طفلكم عليها. القصة موجودة أيضًا كلعبة على موقعنا، خطوة بخطوة.",
      ru: "История про горшок с песенкой для малышей. Лисёнок Тапси ест макароны и пьёт воду – и вот пора в туалет: пи-пи и ка-ка. Тапси зовёт маму и папу, и втроём они идут в ванную. Штанишки вниз, на горшок – и все ждут: на стене тикают часы, мимо пробегает мышка, а Тапси думает о том, что помогает, – о курочке, которая несёт яичко, о фонтанчике кита, – пока звучит песенка ожидания. И вот пи-пи и ка-ка в горшке, а мама и папа радуются. Вытереться, штанишки вверх, смыть, помыть руки – и маленький праздник. Включите её перед горшком или пока ребёнок на нём сидит. Эта история есть и в виде игры на нашем сайте – шаг за шагом.",
    },
    tags: {
      en: [
        "potty training song",
        "potty song for toddlers",
        "potty training for toddlers",
        "potty time",
        "toilet training",
        "kids songs",
        "nursery song",
        "Tapsi",
        SITE_NAME,
      ],
      de: ["Töpfchen Lied", "Töpfchentraining", "Töpfchen Kinder", "trocken werden", "Kinderlied Töpfchen", "Aufs Töpfchen", "Tapsi", SITE_NAME],
      zh: ["如厕训练", "小马桶儿歌", "宝宝如厕", "幼儿如厕训练", "儿歌", "幼儿歌曲", "塔普西", SITE_NAME],
      hi: ["पॉटी गीत", "पॉटी ट्रेनिंग", "बच्चों के गाने", "पॉटी जाना", "टैप्सी", "potty training hindi", SITE_NAME],
      es: ["canción del orinal", "dejar el pañal", "aprender a ir al baño", "orinal niños", "canciones infantiles", "Tapsi", SITE_NAME],
      ar: ["أغنية النونية", "تدريب الطفل على النونية", "أغاني أطفال", "أناشيد أطفال", "تابسي", SITE_NAME],
      ru: ["песенка про горшок", "приучение к горшку", "на горшок", "детские песни", "песенки для малышей", "Тапси", SITE_NAME],
    },
  },
  "toepfchen-warten": {
    path: "/toepfchen/",
    forKids: true,
    song: true,
    noAudioRemix: true,
    title: { en: "Potty Song for Toddlers – Sit and Wait with Tapsi", de: "Töpfchen Lied für Kinder – Sitzen und Warten mit Tapsi" },
  },
  "toepfchen-nichts": {
    path: "/toepfchen/",
    forKids: true,
    song: true,
    noAudioRemix: true,
    title: { en: "Potty Training Story – Nothing Today? That's Okay!", de: "Töpfchen Geschichte – Heute kommt nichts? Macht nichts!" },
  },
  "toepfchen-eltern": {
    path: "/toepfchen/",
    forKids: false,
    song: false,
    title: { en: "Potty Training Game for Toddlers – How It Works", de: "Töpfchentraining-Spiel für Kleinkinder – so geht's" },
  },
  timer: {
    path: "/timer/",
    forKids: true,
    song: false,
    title: { en: "5 Minute Visual Timer for Kids – Calm Clean Up Countdown", de: "Timer für Kinder 5 Minuten – ruhiger Aufräum-Countdown" },
  },
  aufraeumlied: {
    path: "/timer/",
    forKids: true,
    song: true,
    title: {
      en: "Clean Up Song for Kids – 5 Minute Tidy Up Timer",
      de: "Aufräumlied für Kinder – 5 Minuten Aufräumen mit Musik",
      zh: "儿童收拾玩具歌 – 5分钟收拾计时",
      hi: "बच्चों के लिए सफ़ाई गीत – 5 मिनट में खिलौने समेटें",
      es: "Canción para recoger juguetes – 5 minutos para niños",
      ar: "أغنية ترتيب الألعاب للأطفال – 5 دقائق",
      ru: "Песенка для уборки игрушек – 5 минут для детей",
    },
    about: {
      en: "A five-minute tidy-up song for toddlers. While the song counts down the minutes, the toys in a painted children's room hop into their places one after another: into the toy box, the ball basket, the doll's bed, the garage and the bookshelf. Play it and tidy up together – when the song sings „done!“, your room is tidy too, with no clock to read and nothing to hurry. The song is also in the Timer on our website.",
      de: "Ein Aufräumlied für Kleinkinder, fünf Minuten lang. Während das Lied die Minuten herunterzählt, hüpfen die Spielsachen in einem gemalten Kinderzimmer eins nach dem anderen an ihren Platz: in die Spielzeugkiste, den Ballkorb, das Puppenbett, die Garage und ins Bücherregal. Einfach abspielen und zusammen aufräumen – wenn das Lied „geschafft!“ singt, ist auch Ihr Zimmer ordentlich, ohne Uhr und ohne Hetze. Das Lied gibt es auch im Timer auf unserer Webseite.",
      zh: "一首五分钟的幼儿收拾歌。歌曲一分钟一分钟地倒数，画出来的儿童房里的玩具一个接一个跳回自己的位置：玩具箱、球筐、娃娃床、车库和书架。播放它，和孩子一起收拾——当歌里唱到“完成啦！”，您家的房间也收拾好了，不用看钟，也不用催。这首歌也在我们网站的计时器里。",
      hi: "छोटे बच्चों के लिए पाँच मिनट का सफ़ाई गीत। जब गीत मिनट-मिनट गिनता है, तो एक बने हुए बच्चों के कमरे के खिलौने एक-एक करके अपनी जगह पर कूद जाते हैं: खिलौनों के डिब्बे में, गेंद की टोकरी में, गुड़िया के पलंग पर, गैराज में और किताबों की अलमारी में। इसे चलाइए और साथ मिलकर सफ़ाई कीजिए – जब गीत „हो गया!“ गाता है, तो आपका कमरा भी साफ़ हो जाता है, बिना घड़ी देखे और बिना जल्दबाज़ी के। यह गीत हमारी वेबसाइट के टाइमर में भी है।",
      es: "Una canción para recoger de cinco minutos para niños pequeños. Mientras la canción cuenta los minutos hacia atrás, los juguetes de un cuarto infantil dibujado saltan uno tras otro a su sitio: al baúl de juguetes, a la cesta de pelotas, a la cama de la muñeca, al garaje y a la estantería. Póngala y recojan juntos: cuando la canción canta «¡listo!», su cuarto también está ordenado, sin reloj que leer y sin prisas. La canción también está en el temporizador de nuestra web.",
      ar: "أغنية ترتيب مدتها خمس دقائق للأطفال الصغار. بينما تعدّ الأغنية الدقائق تنازليًا، تقفز الألعاب في غرفة أطفال مرسومة واحدةً تلو الأخرى إلى أماكنها: إلى صندوق الألعاب وسلة الكرات وسرير الدمية والمرآب ورف الكتب. شغّلوها ورتّبوا معًا – وعندما تغني الأغنية «انتهينا!» تكون غرفتكم مرتبة أيضًا، بلا ساعة تُقرأ وبلا عجلة. الأغنية موجودة أيضًا في المؤقت على موقعنا.",
      ru: "Песенка для уборки на пять минут для малышей. Пока песня отсчитывает минуты, игрушки в нарисованной детской одна за другой прыгают на свои места: в ящик для игрушек, в корзину для мячей, в кукольную кроватку, в гараж и на книжную полку. Включите её и убирайте вместе: когда песня поёт «готово!», ваша комната тоже убрана – без часов и без спешки. Эта песня есть и в таймере на нашем сайте.",
    },
    tags: tidyTags(5),
  },
  "aufraeumlied-10": {
    path: "/timer/",
    forKids: true,
    song: true,
    title: {
      en: "Clean Up Song for Kids – 10 Minute Tidy Up Timer",
      de: "Aufräumlied für Kinder – 10 Minuten Aufräumen mit Musik",
      zh: "儿童收拾玩具歌 – 10分钟收拾计时",
      hi: "बच्चों के लिए सफ़ाई गीत – 10 मिनट में खिलौने समेटें",
      es: "Canción para recoger juguetes – 10 minutos para niños",
      ar: "أغنية ترتيب الألعاب للأطفال – 10 دقائق",
      ru: "Песенка для уборки игрушек – 10 минут для детей",
    },
    about: {
      en: "A calm ten-minute tidy-up song for toddlers. In a painted children's room a red and yellow toy crane lifts the toys off the rug one after another – a ball, a teddy, a little car, a book – carries each over to the toy box and lets it drop in. While the song counts down the minutes, the rug empties and the box fills, and halfway through it takes a breath. Play it and tidy up together – when the song sings „we did it!“, the last toy lands in the box and your room is tidy too, with no clock to read and nothing to hurry. The song is also in the Timer on our website.",
      de: "Ein ruhiges Aufräumlied für Kleinkinder, zehn Minuten lang. In einem gemalten Kinderzimmer hebt ein rot-gelber Spielzeugkran die Spielsachen eine nach der anderen vom Teppich – einen Ball, einen Teddy, ein kleines Auto, ein Buch –, trägt jede zur Spielzeugkiste und lässt sie hineinfallen. Während das Lied die Minuten herunterzählt, wird der Teppich leer und die Kiste voll, und in der Mitte holt es einmal tief Luft. Einfach abspielen und zusammen aufräumen – wenn das Lied „geschafft!“ singt, landet das letzte Spielzeug in der Kiste, und auch Ihr Zimmer ist ordentlich, ohne Uhr und ohne Hetze. Das Lied gibt es auch im Timer auf unserer Webseite.",
      zh: "一首十分钟的安静幼儿收拾歌。在画出来的儿童房里，一台红黄相间的玩具起重机把地毯上的玩具一个接一个吊起来——一个球、一只泰迪熊、一辆小汽车、一本书——运到玩具箱上方，轻轻放进去。歌曲一分钟一分钟地倒数，地毯慢慢空了，箱子慢慢满了，唱到一半还会深深吸一口气。播放它，和孩子一起收拾——当歌里唱到“完成啦！”，最后一个玩具落进箱子，您家的房间也收拾好了，不用看钟，也不用催。这首歌也在我们网站的计时器里。",
      hi: "छोटे बच्चों के लिए दस मिनट का एक शांत सफ़ाई गीत। एक बने हुए बच्चों के कमरे में लाल-पीली खिलौना क्रेन कालीन से खिलौनों को एक-एक करके उठाती है – एक गेंद, एक टेडी, एक छोटी गाड़ी, एक किताब – हर एक को खिलौनों के डिब्बे तक ले जाती है और उसमें गिरा देती है। जब गीत मिनट-मिनट गिनता है, कालीन ख़ाली होता जाता है और डिब्बा भरता जाता है, और बीच में गीत एक गहरी साँस लेता है। इसे चलाइए और साथ मिलकर सफ़ाई कीजिए – जब गीत „हो गया!“ गाता है, आख़िरी खिलौना डिब्बे में गिरता है और आपका कमरा भी साफ़ हो जाता है, बिना घड़ी देखे और बिना जल्दबाज़ी के। यह गीत हमारी वेबसाइट के टाइमर में भी है।",
      es: "Una canción tranquila para recoger de diez minutos para niños pequeños. En un cuarto infantil dibujado, una grúa de juguete roja y amarilla levanta los juguetes de la alfombra uno tras otro – una pelota, un osito, un cochecito, un libro –, lleva cada uno hasta el baúl y lo deja caer dentro. Mientras la canción cuenta los minutos hacia atrás, la alfombra se vacía y el baúl se llena, y a mitad de camino respira hondo. Póngala y recojan juntos: cuando la canción canta «¡lo logramos!», el último juguete cae en el baúl y su cuarto también está ordenado, sin reloj que leer y sin prisas. La canción también está en el temporizador de nuestra web.",
      ar: "أغنية ترتيب هادئة مدتها عشر دقائق للأطفال الصغار. في غرفة أطفال مرسومة، ترفع رافعة ألعاب حمراء وصفراء الألعابَ عن السجادة واحدةً تلو الأخرى – كرة ودبًّا صغيرًا وسيارة صغيرة وكتابًا – وتحمل كل واحدة إلى صندوق الألعاب وتُسقطها فيه. بينما تعدّ الأغنية الدقائق تنازليًا، تفرغ السجادة ويمتلئ الصندوق، وفي منتصفها نأخذ نفسًا عميقًا. شغّلوها ورتّبوا معًا – وعندما تغني الأغنية «نجحنا!» تسقط آخر لعبة في الصندوق وتكون غرفتكم مرتبة أيضًا، بلا ساعة تُقرأ وبلا عجلة. الأغنية موجودة أيضًا في المؤقت على موقعنا.",
      ru: "Спокойная песенка для уборки на десять минут для малышей. В нарисованной детской красно-жёлтый игрушечный кран поднимает с ковра игрушки одну за другой – мячик, мишку, машинку, книжку, – несёт каждую к ящику для игрушек и опускает её туда. Пока песня отсчитывает минуты, ковёр пустеет, а ящик наполняется, а на середине песня делает глубокий вдох. Включите её и убирайте вместе: когда песня поёт «получилось!», последняя игрушка падает в ящик, и ваша комната тоже убрана – без часов и без спешки. Эта песня есть и в таймере на нашем сайте.",
    },
    tags: tidyTags(10),
  },
  mutmachlied: {
    path: "/mutmach-saetze/",
    forKids: true,
    song: true,
    title: {
      en: "I Love You As You Are – Encouraging Song for Kids",
      de: "Ich hab dich lieb – Mutmach-Lied für Kinder zum Mitsingen",
      zh: "我爱你，就是你 – 儿童鼓励歌",
      hi: "मुझे प्यार है तुमसे – बच्चों के लिए हिम्मत का गीत",
      es: "Te quiero tal como eres – Canción de ánimo para niños",
      ar: "أحبّك كما أنت – أغنية تشجيع للأطفال",
      ru: "Я люблю тебя всегда – песенка поддержки для детей",
    },
    about: {
      en: "A calm sing-along song for toddlers and the grown-ups who love them. “I love you as you are” – the chorus says it again and again, slow and simple enough for little ones to sing along: a hug at “hug, hug” and hands on the heart at “so glad that you are here”. Three short verses tell of everyday moments: a tower falls and is built again (mistakes are okay, we learn), a toe dips into cold water (courage can be small), and tears come (it's okay to cry, I am here with you). Painted pictures of the fox and bear families show each moment and change slowly with the song. The song and its pictures are also on our website, as a poster of encouraging words to print.",
      de: "Ein ruhiges Lied zum Mitsingen für Kleinkinder und die Großen, die sie lieb haben. „Ich hab dich lieb, so wie du bist“ – der Refrain sagt es wieder und wieder, so langsam und einfach, dass schon die Kleinsten mitsingen: bei „Drück, drück“ eine Umarmung, bei „schön, dass du da bist“ die Hände aufs Herz. Drei kurze Strophen erzählen von Momenten aus dem Alltag: Ein Turm fällt um und wird neu gebaut (Fehler sind okay, wir lernen), ein Zeh im kalten Wasser (Mut darf klein sein) und Tränen (Weinen ist okay, ich bin bei dir). Gemalte Bilder der Fuchs- und der Bärenfamilie zeigen jeden Moment und wechseln langsam mit dem Lied. Lied und Bilder gibt es auch auf unserer Webseite, als Poster mit Mutmach-Sätzen zum Ausdrucken.",
      zh: "一首安静的跟唱歌，送给幼儿和爱他们的大人。“我爱你，就是你”——副歌一遍又一遍地唱，又慢又简单，小小孩也能跟着唱：唱到“抱一抱”就抱一抱，唱到“有你在，真开心”就把手放在心口。三段短短的歌词讲日常的小时刻：小塔倒了，再搭起来（犯错没关系，我们一起学）；脚趾伸进冷冷的水里（勇气小小也可以）；眼泪掉下来（想哭就哭没关系，我陪着你）。狐狸一家和小熊一家的手绘图画画出每个时刻，随着歌声慢慢变换。这首歌和这些图画也在我们的网站上，是一张可以打印的鼓励海报。",
      hi: "छोटे बच्चों और उन्हें प्यार करने वाले बड़ों के लिए साथ गाने का एक शांत गीत। „मुझे प्यार है तुमसे, जैसे भी हो“ – कोरस इसे बार-बार कहता है, इतना धीरे और सरल कि नन्हे बच्चे भी साथ गा सकें: „आओ, गले लगा लूँ“ पर एक झप्पी, „तुम हो यहाँ – ख़ुशी है मुझको“ पर हाथ दिल पर। तीन छोटे अंतरे रोज़ के पलों की बात करते हैं: मीनार गिरती है और फिर से बनती है (ग़लती ठीक है, हम सीखते हैं), ठंडे पानी में एक छोटा-सा पाँव (हिम्मत छोटी भी हो सकती है), और आँसू (रोना ठीक है, मैं यहाँ हूँ)। लोमड़ी और भालू परिवारों की बनी हुई तस्वीरें हर पल दिखाती हैं और गीत के साथ धीरे-धीरे बदलती हैं। यह गीत और ये तस्वीरें हमारी वेबसाइट पर भी हैं, छापने के लिए हिम्मत भरी बातों के पोस्टर के रूप में।",
      es: "Una canción tranquila para cantar juntos, para niños pequeños y los mayores que los quieren. «Te quiero tal como eres»: el estribillo lo dice una y otra vez, tan lento y sencillo que hasta los más pequeños pueden cantarlo: un abrazo en «abrazo, abrazo» y las manos en el corazón en «qué bien que estés junto a mí». Tres estrofas cortas cuentan momentos del día a día: una torre se cae y se vuelve a construir (equivocarse está bien, aprendemos), un dedito en el agua fría (el valor puede ser pequeño) y unas lágrimas (está bien llorar, aquí estoy contigo). Dibujos pintados de las familias de zorros y de osos muestran cada momento y cambian despacio con la canción. La canción y sus dibujos también están en nuestra web, como un póster de palabras de ánimo para imprimir.",
      ar: "أغنية هادئة للغناء معًا، للأطفال الصغار وللكبار الذين يحبّونهم. «أحبّك كما أنت» – تقولها اللازمة مرة بعد مرة، ببطء وببساطة حتى يغنّيها الصغار معنا: عند «ضمّة، ضمّة» حضن، وعند «وجودك فرحة تملأ قلبي» اليدان على القلب. ثلاثة مقاطع قصيرة تحكي لحظات من الحياة اليومية: برج يسقط ونبنيه من جديد (الأخطاء لا بأس بها، نتعلّم منها)، وإصبع صغير في الماء البارد (الشجاعة تبدأ صغيرة)، ودموع تنزل (البكاء لا بأس به، أنا معك). رسومات ملوّنة لعائلتي الثعالب والدببة تُظهر كل لحظة وتتبدّل ببطء مع الأغنية. الأغنية ورسوماتها موجودة أيضًا على موقعنا، كملصق بكلمات تشجيع للطباعة.",
      ru: "Спокойная песенка, чтобы петь вместе, – для малышей и взрослых, которые их любят. «Я люблю тебя всегда» – припев повторяет это снова и снова, так медленно и просто, что подпевают даже самые маленькие: на «обниму тебя» – объятие, на «хорошо, что ты есть» – ладошки на сердце. Три коротких куплета рассказывают о моментах из жизни: башенка падает, и её строят снова (ошибаться можно, мы учимся), пальчик в холодной воде (смелость может быть малой) и слёзы (плакать можно, я рядом). Нарисованные картинки с семьями лисят и медвежат показывают каждый момент и медленно сменяются вместе с песней. Песенка и картинки есть и на нашем сайте – как плакат со словами поддержки для печати.",
    },
    tags: ENCOURAGE_TAGS,
  },
  "mutmachlied-short": {
    path: "/mutmach-saetze/",
    forKids: true,
    song: true,
    short: true,
    title: {
      en: "I Love You As You Are – Hug Song for Toddlers",
      de: "Ich hab dich lieb, so wie du bist – Mutmach-Lied",
      zh: "我爱你，就是你 – 抱一抱儿歌",
      hi: "मुझे प्यार है तुमसे – गले लगाने का गीत",
      es: "Te quiero tal como eres – Canción del abrazo",
      ar: "أحبّك كما أنت – أغنية الحضن للصغار",
      ru: "Я люблю тебя всегда – песенка-обнимашка",
    },
    about: {
      en: "The chorus of our encouraging song to sing along: “I love you as you are” – with a hug at “hug, hug” and hands on the heart at “I'm so glad that you are here”. Slow and simple enough for little ones to sing it with you, with painted pictures of the fox and bear families. The whole song, with its three little verses about a falling tower, cold water and tears, is on our channel and on our website.",
      de: "Der Refrain unseres Mutmach-Lieds zum Mitsingen: „Ich hab dich lieb, so wie du bist“ – bei „Drück, drück“ eine Umarmung, bei „schön, dass du da bist“ die Hände aufs Herz. So langsam und einfach, dass schon die Kleinsten mitsingen, mit gemalten Bildern der Fuchs- und der Bärenfamilie. Das ganze Lied mit seinen drei kleinen Strophen vom umgefallenen Turm, vom kalten Wasser und von den Tränen gibt es auf unserem Kanal und auf unserer Webseite.",
      zh: "我们的鼓励歌副歌，一起唱：“我爱你，就是你”——唱到“抱一抱”就抱一抱，唱到“有你在，真开心”就把手放在心口。又慢又简单，小小孩也能跟着唱，配上狐狸一家和小熊一家的手绘图画。整首歌还有三段短短的歌词，讲小塔倒了、冷冷的水和眼泪，在我们的频道和网站上都能找到。",
      hi: "हमारे हिम्मत वाले गीत का कोरस, साथ में गाने के लिए: „मुझे प्यार है तुमसे, जैसे भी हो“ – „आओ, गले लगा लूँ“ पर एक झप्पी, „तुम हो यहाँ – ख़ुशी है मुझको“ पर हाथ दिल पर। इतना धीरे और सरल कि नन्हे बच्चे भी साथ गा सकें, लोमड़ी और भालू परिवारों की बनी हुई तस्वीरों के साथ। पूरा गीत, गिरती मीनार, ठंडे पानी और आँसुओं के तीन छोटे अंतरों के साथ, हमारे चैनल और हमारी वेबसाइट पर है।",
      es: "El estribillo de nuestra canción de ánimo para cantar juntos: «Te quiero tal como eres», con un abrazo en «abrazo, abrazo» y las manos en el corazón en «qué bien que estés junto a mí». Tan lento y sencillo que hasta los más pequeños pueden cantarlo, con dibujos pintados de las familias de zorros y de osos. La canción entera, con sus tres estrofas cortas sobre una torre que se cae, el agua fría y unas lágrimas, está en nuestro canal y en nuestra web.",
      ar: "لازمة أغنيتنا للتشجيع، لنغنّيها معًا: «أحبّك كما أنت» – عند «ضمّة، ضمّة» حضن، وعند «وجودك فرحة تملأ قلبي» اليدان على القلب. ببطء وببساطة حتى يغنّيها الصغار معكم، مع رسومات ملوّنة لعائلتي الثعالب والدببة. الأغنية كاملة، بمقاطعها الثلاثة القصيرة عن برج يسقط وماء بارد ودموع، موجودة على قناتنا وعلى موقعنا.",
      ru: "Припев нашей песенки поддержки, чтобы петь вместе: «Я люблю тебя всегда» – на «обниму тебя» объятие, на «хорошо, что ты есть» ладошки на сердце. Так медленно и просто, что подпевают даже самые маленькие, с нарисованными картинками семей лисят и медвежат. Вся песенка с тремя короткими куплетами – про упавшую башенку, холодную воду и слёзы – есть на нашем канале и на нашем сайте.",
    },
    tags: ENCOURAGE_TAGS,
  },
  schnullerfee: {
    path: "/schnullerfee/",
    forKids: true,
    song: false,
    title: {
      en: "Pacifier Fairy Story for Toddlers – Bye Bye Pacifier",
      de: "Schnullerfee Geschichte – Schnuller abgewöhnen für Kinder",
      zh: "奶嘴仙子的故事 – 和塔普西一起戒奶嘴",
      hi: "चुसनी परी की कहानी – बच्चों की चुसनी छुड़ाना",
      es: "El hada del chupete – Cuento para dejar el chupete",
      ar: "قصة جنية اللهاية – وداعًا للهاية للأطفال",
      ru: "Фея пустышек – сказка, как попрощаться с пустышкой",
    },
    about: {
      en: "A gentle read-aloud story about saying goodbye to the pacifier. Tapsi the little fox has three pacifiers – a red, a blue and a yellow one. Mommy and Daddy tell of the pacifier fairy, who takes pacifiers to the little babies. First the pacifier stays in bed in the daytime, then Tapsi says the fairy may come, and three stars on the window count the mornings. On the day Tapsi finds all three pacifiers, puts them in a box, gives each a kiss and sets the box on the windowsill with a picture for the fairy. Falling asleep is hard that night, and Mommy and Daddy stay close. Quietly the fairy flies in, takes the box and leaves a present: a cuddly bunny that helps with falling asleep. Tapsi still misses the pacifier sometimes – and is loved, with a pacifier and without. Watch it together in the days before, or at bedtime. The story is also a picture book on our website, read aloud page by page.",
      de: "Eine sanfte Vorlesegeschichte vom Abschied vom Schnuller. Tapsi, der kleine Fuchs, hat drei Schnuller – einen roten, einen blauen und einen gelben. Mama und Papa erzählen von der Schnullerfee, die die Schnuller zu den kleinen Babys bringt. Erst bleibt der Schnuller am Tag im Bett, dann sagt Tapsi, dass die Fee kommen darf, und drei Sterne am Fenster zählen die Morgen. Am Tag sucht Tapsi alle drei Schnuller zusammen, legt sie in eine Schachtel, gibt jedem einen Kuss und stellt die Schachtel mit einem Bild für die Fee aufs Fensterbrett. Das Einschlafen ist in dieser Nacht schwer, und Mama und Papa bleiben da. Ganz leise fliegt die Fee herein, nimmt die Schachtel und lässt ein Geschenk da: einen Kuschelhasen, der beim Einschlafen hilft. Manchmal vermisst Tapsi den Schnuller noch – und ist lieb gehabt, mit Schnuller und ohne. Schaut sie gemeinsam in den Tagen davor an oder vor dem Schlafengehen. Die Geschichte gibt es auch als Bilderbuch auf unserer Seite, Seite für Seite vorgelesen.",
      zh: "一个温柔的讲读故事，讲怎样和奶嘴说再见。小狐狸塔普西有三个奶嘴——一个红的、一个蓝的、一个黄的。妈妈和爸爸讲起奶嘴仙子：她会把奶嘴带给小宝宝们。先是白天奶嘴留在床上，然后塔普西说仙子可以来了，窗户上的三颗星星数着一个个早晨。到了那一天，塔普西找齐三个奶嘴，放进一个盒子，给每个奶嘴一个吻，再把盒子和一幅给仙子的画放到窗台上。那天晚上很难入睡，妈妈和爸爸一直陪着。仙子轻轻地飞进来，拿走盒子，留下一份礼物：一只帮塔普西入睡的抱抱兔。塔普西有时还会想念奶嘴——不管有没有奶嘴，塔普西都被深深地爱着。可以在告别前的几天一起看，也可以在睡前看。这个故事在我们的网站上也是一本图画书，一页一页读给孩子听。",
      hi: "चुसनी को अलविदा कहने की एक प्यारी-सी सुनाई जाने वाली कहानी। छोटी लोमड़ी टैप्सी के पास तीन चुसनियाँ हैं – एक लाल, एक नीली और एक पीली। मम्मी और पापा चुसनी परी के बारे में बताते हैं, जो चुसनियाँ छोटे बच्चों के पास ले जाती है। पहले दिन में चुसनी बिस्तर पर रहती है, फिर टैप्सी कहता है कि परी आ सकती है, और खिड़की पर तीन तारे सुबहें गिनते हैं। उस दिन टैप्सी तीनों चुसनियाँ ढूँढता है, उन्हें एक डिब्बे में रखता है, हर एक को चूमता है और डिब्बे को परी के लिए बनाई तस्वीर के साथ खिड़की पर रख देता है। उस रात नींद आना मुश्किल है, और मम्मी-पापा पास रहते हैं। चुपके से परी अंदर आती है, डिब्बा ले जाती है और एक तोहफ़ा छोड़ जाती है: एक प्यारा खरगोश, जो सोने में मदद करता है। कभी-कभी टैप्सी को चुसनी की याद आती है – और टैप्सी से प्यार है, चुसनी के साथ भी और बिना भी। इसे पहले के दिनों में या सोने से पहले साथ में देखिए। यह कहानी हमारी वेबसाइट पर एक चित्र-पुस्तक भी है, पन्ना-दर-पन्ना पढ़कर सुनाई गई।",
      es: "Un cuento tierno, leído en voz alta, para despedirse del chupete. Tapsi, el zorrito, tiene tres chupetes: uno rojo, uno azul y uno amarillo. Mamá y papá le cuentan del hada del chupete, que lleva los chupetes a los bebés pequeños. Primero, de día el chupete se queda en la cama; luego Tapsi dice que el hada puede venir, y tres estrellas en la ventana cuentan las mañanas. Ese día Tapsi busca los tres chupetes, los mete en una caja, le da un beso a cada uno y pone la caja en el alféizar con un dibujo para el hada. Esa noche cuesta dormirse, y mamá y papá se quedan cerca. Muy despacito entra el hada, se lleva la caja y deja un regalo: un conejito de peluche que ayuda a dormirse. A veces Tapsi aún echa de menos el chupete, y le quieren con chupete y sin él. Mírenlo juntos en los días de antes o a la hora de dormir. El cuento también es un libro ilustrado en nuestra web, leído página a página.",
      ar: "قصة لطيفة تُقرأ بصوت عالٍ عن وداع اللهاية. لدى الثعلب الصغير تابسي ثلاث لهايات – حمراء وزرقاء وصفراء. تحكي ماما وبابا عن جنية اللهاية التي تأخذ اللهايات إلى الأطفال الصغار. في البداية تبقى اللهاية في السرير أثناء النهار، ثم يقول تابسي إن الجنية تستطيع أن تأتي، وتعدّ ثلاث نجوم على النافذة الصباحات. وفي اليوم الموعود يجمع تابسي اللهايات الثلاث، ويضعها في علبة، ويقبّل كل واحدة، ويضع العلبة على حافة النافذة مع رسمة للجنية. النوم صعب في تلك الليلة، وتبقى ماما وبابا قريبين. وبهدوء تطير الجنية إلى الداخل، تأخذ العلبة وتترك هدية: أرنبًا محشوًّا يساعد على النوم. أحيانًا يشتاق تابسي إلى اللهاية – ونحن نحبّه مع اللهاية وبدونها. شاهدوها معًا في الأيام التي تسبق الوداع أو قبل النوم. القصة أيضًا كتاب مصوّر على موقعنا، يُقرأ صفحة بعد صفحة.",
      ru: "Нежная сказка вслух о том, как попрощаться с пустышкой. У лисёнка Тапси три пустышки – красная, синяя и жёлтая. Мама и папа рассказывают о фее пустышек, которая относит пустышки маленьким малышам. Сначала днём пустышка остаётся в кровати, потом Тапси говорит, что фея может прийти, а три звезды на окне считают утра. В тот день Тапси находит все три пустышки, кладёт их в коробку, целует каждую и ставит коробку на подоконник вместе с рисунком для феи. Заснуть в ту ночь трудно, и мама с папой рядом. Тихо-тихо фея влетает в окно, забирает коробку и оставляет подарок: плюшевого зайку, который помогает засыпать. Иногда Тапси ещё скучает по пустышке – и Тапси любят, с пустышкой и без. Смотрите вместе в дни перед прощанием или перед сном. На нашем сайте эта сказка – ещё и книжка с картинками, которую читают вслух страница за страницей.",
    },
    tags: {
      en: [
        "pacifier fairy",
        "goodbye pacifier",
        "bye bye pacifier",
        "pacifier weaning",
        "stop pacifier",
        "story for toddlers",
        "read aloud story",
        "bedtime story for toddlers",
        "Tapsi",
        SITE_NAME,
      ],
      de: [
        "Schnullerfee",
        "Schnullerfee Geschichte",
        "Schnuller abgewöhnen",
        "Schnuller abgeben",
        "Tschüss Schnuller",
        "Vorlesegeschichte",
        "Geschichte für Kleinkinder",
        "Gute Nacht Geschichte",
        "Tapsi",
        SITE_NAME,
      ],
      zh: ["奶嘴仙子", "戒奶嘴", "和奶嘴说再见", "宝宝戒奶嘴", "儿童故事", "睡前故事", "幼儿故事", "塔普西", SITE_NAME],
      hi: ["चुसनी परी", "चुसनी छुड़ाना", "बच्चों की कहानी", "सोने की कहानी", "बच्चों के लिए कहानी", "टैप्सी", "pacifier weaning hindi", SITE_NAME],
      es: [
        "hada del chupete",
        "dejar el chupete",
        "adiós chupete",
        "cuento para dejar el chupete",
        "cuentos infantiles",
        "cuento para dormir",
        "Tapsi",
        SITE_NAME,
      ],
      ar: ["جنية اللهاية", "فطام اللهاية", "وداعًا للهاية", "قصص أطفال", "قصة قبل النوم", "حكايات للأطفال", "تابسي", SITE_NAME],
      ru: ["фея пустышек", "как отучить от пустышки", "прощай пустышка", "сказка для малышей", "сказка на ночь", "детские сказки", "Тапси", SITE_NAME],
    },
  },
  kita: {
    path: "/kita/",
    forKids: true,
    song: false,
    title: {
      en: "First Day of Daycare Story for Toddlers – See You Later!",
      de: "Kita Eingewöhnung Geschichte für Kinder – Tschüss, Mama!",
      zh: "宝宝入园故事 – 塔普西上托儿所，妈妈再见！",
      hi: "डेकेयर के पहले दिन की कहानी – टाटा, मम्मी!",
      es: "Cuento del primer día de guardería – ¡Adiós, mamá!",
      ar: "قصة أول يوم في الحضانة – مع السلامة يا ماما!",
      ru: "Сказка про первый день в садике – пока, мама!",
    },
    about: {
      en: "A gentle read-aloud story about starting daycare. Mommy and Daddy tell Tapsi the little fox: soon you’ll go to daycare. Daddy and Tapsi look at the daycare from outside, and together they pack the backpack – slippers, spare clothes and the cuddly bunny. On the first day Mommy comes along and stays: Mia the teacher says hello, Tapsi’s very own hook has a yellow star above it, and from Mommy’s lap Tapsi slowly climbs down to play. A few days later Mommy steps out for a moment and comes back, just like she said. Tapsi cries, and that’s okay – Mia gives comfort. Day by day Mia is the one who helps and comforts, and Tapsi plays with Bruno. Every morning goes the same way: jacket on the star hook, one big squeeze, a kiss on the nose, “I’ll pick you up after nap time” and a wave at the waving window. Then comes Tapsi’s day – morning circle, a tall tower, digging in the sand, noodles for lunch, nap time with the bunny – and right after nap time Mommy is there, just as she promised. Mommy and Daddy always come back. Watch it together in the days before daycare starts, and again in the first weeks. The story is also a picture book on our website, read aloud page by page.",
      de: "Eine sanfte Vorlesegeschichte vom Start in die Kita. Mama und Papa erzählen Tapsi, dem kleinen Fuchs: Bald gehst du in die Kita. Papa und Tapsi schauen sich die Kita von außen an, und zusammen packen sie den Rucksack – Hausschuhe, Wechselsachen und den Kuschelhasen. Am ersten Tag kommt Mama mit und bleibt da: Die Erzieherin Mia sagt Hallo, über Tapsis eigenem Haken klebt ein gelber Stern, und von Mamas Schoß klettert Tapsi langsam zum Spielen herunter. Ein paar Tage später geht Mama kurz raus und kommt wieder, genau wie sie gesagt hat. Tapsi weint, und das darf Tapsi – Mia tröstet. Tag für Tag hilft und tröstet nun Mia, und Tapsi spielt mit Bruno. Jeden Morgen geht es gleich: Jacke an den Sternhaken, einmal ganz fest drücken, ein Kuss auf die Nase, „Ich hole dich nach dem Mittagsschlaf ab“ und Winken am Winkefenster. Dann kommt Tapsis Tag – Morgenkreis, ein hoher Turm, Buddeln im Sand, Nudeln zum Mittagessen, Mittagsschlaf mit dem Hasen –, und genau nach dem Mittagsschlaf ist Mama da, wie versprochen. Mama und Papa kommen immer wieder. Schaut sie gemeinsam in den Tagen vor dem Kita-Start an und gern auch in den ersten Wochen der Eingewöhnung. Die Geschichte gibt es auch als Bilderbuch auf unserer Seite, Seite für Seite vorgelesen.",
      zh: "一个温柔的讲读故事，讲怎样开始上托儿所。爸爸妈妈告诉小狐狸塔普西：你很快就要上托儿所了。爸爸和塔普西从外面看看托儿所，然后一起收拾小书包——室内鞋、换洗衣服，还有抱抱兔。第一天，妈妈陪着一起去，也一直留在那里：米娅老师来打招呼，塔普西有一个自己的挂钩，上面贴着一颗黄星星；塔普西先坐在妈妈腿上看，再慢慢爬下来去玩。过了几天，妈妈出去一小会儿，然后就回来了，就像她说的那样。塔普西哭了，哭是可以的——米娅抱着塔普西，安慰塔普西。一天一天，米娅成了帮忙和安慰塔普西的人，塔普西也和布鲁诺一起玩。每天早上都一样：外套挂到星星挂钩上，紧紧抱一下，亲一下鼻子，妈妈说“午睡以后我来接你”，再在挥手窗前挥挥手。接着是塔普西在托儿所的一天——晨圈、高高的塔、挖沙子、午饭吃面条、抱着小兔子午睡——午睡一结束，妈妈就来了，就像她答应的那样。爸爸妈妈总会回来。可以在上托儿所前的几天一起看，开始的几个星期里也可以再看。这个故事在我们的网站上也是一本图画书，一页一页读给孩子听。",
      hi: "डेकेयर की शुरुआत की एक प्यारी-सी सुनाई जाने वाली कहानी। मम्मी और पापा नन्हे लोमड़ टैप्सी को बताते हैं: जल्दी ही तुम्हारा डेकेयर शुरू होगा। पापा और टैप्सी डेकेयर को बाहर से देखते हैं, और फिर मिलकर बस्ता भरते हैं – घर की चप्पलें, बदलने के कपड़े और प्यारा खरगोश। पहले दिन मम्मी साथ आती हैं और वहीं रहती हैं: टीचर मिया नमस्ते कहती हैं, टैप्सी के अपने खूँटे के ऊपर एक पीला तारा चिपका है, और मम्मी की गोद से टैप्सी धीरे-धीरे उतरकर खेलने लगता है। कुछ दिन बाद मम्मी थोड़ी देर बाहर जाती हैं और लौट आती हैं, ठीक वैसे ही जैसे उन्होंने कहा था। टैप्सी रोता है, और रोना ठीक है – मिया गले लगाकर चुप कराती हैं। दिन-ब-दिन मिया ही मदद करती हैं और दिलासा देती हैं, और टैप्सी ब्रूनो के साथ खेलता है। हर सुबह एक जैसी होती है: जैकेट तारे वाले खूँटे पर, एक बार कसकर गले लगना, नाक पर एक चुम्मी, “मैं तुम्हें दोपहर की नींद के बाद लेने आऊँगी” और हाथ हिलाने वाली खिड़की से टाटा। फिर डेकेयर में टैप्सी का दिन आता है – सुबह का घेरा, ऊँची मीनार, रेत में खुदाई, दोपहर के खाने में नूडल्स, खरगोश के साथ दोपहर की नींद – और ठीक दोपहर की नींद के बाद मम्मी आ जाती हैं, जैसा उन्होंने वादा किया था। मम्मी और पापा हमेशा लौट आते हैं। इसे डेकेयर शुरू होने से पहले के दिनों में साथ में देखिए, और पहले हफ़्तों में भी। यह कहानी हमारी वेबसाइट पर एक चित्र-पुस्तक भी है, पन्ना-दर-पन्ना पढ़कर सुनाई गई।",
      es: "Un cuento tierno, leído en voz alta, para empezar la guardería. Mamá y papá le cuentan a Tapsi: pronto vas a ir a la guardería. Papá y Tapsi miran la guardería desde fuera, y juntos preparan la mochila: zapatillas, ropa de cambio y el conejito de peluche. El primer día, mamá va también y se queda: Mia, la educadora, saluda, Tapsi tiene su propio gancho con una estrella amarilla encima y, desde las rodillas de mamá, poco a poco se baja a jugar. Unos días después, mamá sale un ratito y vuelve, tal como dijo. Tapsi llora, y se puede llorar: Mia le da consuelo. Día a día, Mia es quien ayuda y consuela, y Tapsi juega con Bruno. Cada mañana es igual: la chaqueta en el gancho de la estrella, un abrazo bien fuerte, un beso en la nariz, «Te recojo después de la siesta» y adiós con la mano en la ventana de decir adiós. Luego llega el día de Tapsi: la asamblea, una torre muy alta, escarbar en la arena, fideos para comer y la siesta con el conejito. Justo después de la siesta, ahí está mamá, tal como prometió. Mamá y papá siempre vuelven. Mírenlo juntos en los días antes de empezar la guardería y también en las primeras semanas. El cuento también es un libro ilustrado en nuestra web, leído página a página.",
      ar: "قصة لطيفة تُقرأ بصوت عالٍ عن بداية الحضانة. ماما وبابا يحكيان للثعلب الصغير تابسي: قريبًا تذهب إلى الحضانة. بابا وتابسي ينظران إلى الحضانة من الخارج، ومعًا يجهّزان الحقيبة – خفّ البيت، وملابس للتبديل، والأرنب المحشو. في اليوم الأول تأتي ماما معه وتبقى هناك: المعلّمة ميا ترحّب به، ولتابسي مشجب خاص به فوقه نجمة صفراء، ومن حضن ماما ينزل تابسي شيئًا فشيئًا ليلعب. بعد بضعة أيام تخرج ماما قليلًا ثم تعود، تمامًا كما قالت. تابسي يبكي، والبكاء مسموح – ميا تحضنه وتواسيه. ويومًا بعد يوم تصبح ميا هي التي تساعده وتواسيه، وتابسي يلعب مع برونو. كل صباح بالترتيب نفسه: المعطف على مشجب النجمة، عناق قوي، قبلة على الأنف، «سآتي لآخذك بعد القيلولة»، ثم تلويح عند نافذة التلويح. ثم يأتي يوم تابسي في الحضانة – حلقة الصباح، وبرج عالٍ، والحفر في الرمل، ومعكرونة على الغداء، والقيلولة مع الأرنب – وبعد القيلولة مباشرة تأتي ماما، كما وعدت. ماما وبابا يعودان دائمًا. شاهدوها معًا في الأيام التي تسبق بداية الحضانة، وأيضًا في الأسابيع الأولى. القصة أيضًا كتاب مصوّر على موقعنا، يُقرأ صفحة بعد صفحة.",
      ru: "Нежная сказка вслух о том, как начинается садик. Мама и папа рассказывают лисёнку Тапси: скоро ты пойдёшь в садик. Папа и Тапси смотрят на садик снаружи, а потом вместе собирают рюкзак – тапочки, запасную одежду и плюшевого зайчика. В первый день мама идёт с Тапси и остаётся рядом: воспитательница Мия здоровается, над крючком Тапси наклеена жёлтая звёздочка, и Тапси потихоньку слезает с маминых коленей, чтобы поиграть. Через несколько дней мама ненадолго выходит и возвращается, как она и говорила. Тапси плачет, и плакать можно – Мия обнимает и утешает. День за днём помогает и утешает уже Мия, а Тапси играет с Бруно. Каждое утро одинаково: куртку на крючок со звёздочкой, крепко-крепко обняться, поцелуй в нос, «Я заберу тебя после тихого часа» и помахать у окошка для прощания. Потом начинается день Тапси в садике – утренний круг, высокая башня, песочница, лапша на обед, тихий час с зайчиком, – а сразу после тихого часа приходит мама, как она и обещала. Мама и папа всегда возвращаются. Смотрите вместе в дни перед садиком и в первые недели адаптации. На нашем сайте эта сказка – ещё и книжка с картинками, которую читают вслух страница за страницей.",
    },
    tags: {
      en: [
        "first day of daycare",
        "first day of daycare story",
        "starting daycare",
        "first day of preschool story",
        "separation anxiety toddler",
        "story for toddlers",
        "read aloud story",
        "Tapsi",
        SITE_NAME,
      ],
      de: [
        "Kita Eingewöhnung",
        "Kita Eingewöhnung Geschichte",
        "erster Tag Kita",
        "Kita-Start",
        "erster Tag Kindergarten",
        "Kita Geschichten",
        "Vorlesegeschichte",
        "Geschichte für Kleinkinder",
        "Tapsi",
        SITE_NAME,
      ],
      zh: ["入园", "宝宝入园", "上托儿所", "入园焦虑", "分离焦虑", "儿童故事", "幼儿故事", "绘本故事", "塔普西", SITE_NAME],
      hi: ["डेकेयर", "डेकेयर का पहला दिन", "प्ले स्कूल", "प्ले स्कूल का पहला दिन", "बच्चों की कहानी", "बच्चों के लिए कहानी", "टैप्सी", SITE_NAME],
      es: [
        "primer día de guardería",
        "adaptación a la guardería",
        "empezar la guardería",
        "cuento guardería",
        "ansiedad por separación",
        "cuentos infantiles",
        "cuento leído",
        "Tapsi",
        SITE_NAME,
      ],
      ar: ["أول يوم في الحضانة", "الذهاب إلى الحضانة", "قلق الانفصال", "قصص أطفال", "حكايات للأطفال", "قصة مسموعة", "تابسي", SITE_NAME],
      ru: [
        "адаптация к детскому саду",
        "первый раз в садик",
        "первый день в детском саду",
        "сказка про детский сад",
        "сказка для малышей",
        "детские сказки",
        "Тапси",
        SITE_NAME,
      ],
    },
  },
  schatzinsel: {
    path: "/abenteuer/",
    forKids: true,
    song: false,
    title: {
      en: "Treasure Island – Movement Game & Brain Break for Toddlers",
      de: "Die Schatzinsel – Bewegungsspiel für Kleinkinder drinnen",
      zh: "金银岛 – 幼儿室内运动游戏，跟着一起动起来",
      hi: "ख़ज़ाने का द्वीप – बच्चों के लिए हिलने-डुलने का खेल",
      es: "La isla del tesoro – Juego de movimiento para niños",
      ar: "جزيرة الكنز – لعبة حركة داخل البيت للأطفال الصغار",
      ru: "Остров сокровищ – подвижная игра-зарядка для малышей",
    },
    about: {
      en: "A movement story to join in with, about seven and a half minutes long. Tapsi the little fox rides the turtle Ole to Treasure Island, shows each movement first, and then everybody joins in: casting a fishing rod, paddling, stomping, hopping over the bridge, ducking under a log, drumming, dodging coconuts, picking apples, copying the pictures of a riddle and pulling in the treasure chest. At the end there is a shower of gold, a big hooray and a wave goodbye at sunset. A child figure in the corner does every movement along, so it is easy to follow. Nobody has to be fast and nothing can go wrong – all it needs is a little room in front of the screen, on a rainy day or whenever little legs want to move. It is the most fun when a grown-up jumps along. On our website Treasure Island is a game in three lengths, next to more movement adventures.",
      de: "Eine Bewegungsgeschichte zum Mitmachen, etwa siebeneinhalb Minuten lang. Tapsi, der kleine Fuchs, reitet auf der Schildkröte Ole zur Schatzinsel, zeigt jede Bewegung erst vor, und dann machen alle mit: die Angel auswerfen, paddeln, stampfen, über die Brücke hüpfen, sich unter einem Baumstamm ducken, trommeln, Kokosnüssen ausweichen, Äpfel pflücken, die Bilder eines Rätsels nachmachen und die Schatztruhe heranziehen. Am Ende gibt es einen Goldregen, ein großes Hurra und ein Winken zum Abschied bei Sonnenuntergang. Eine Kinderfigur in der Ecke macht jede Bewegung mit, so fällt das Nachmachen leicht. Niemand muss schnell sein, und nichts kann schiefgehen – es braucht nur ein wenig Platz vor dem Bildschirm, an einem Regentag oder wann immer kleine Beine sich bewegen wollen. Am schönsten ist es, wenn ein Großer mithüpft. Auf unserer Website ist die Schatzinsel ein Spiel in drei Längen, neben weiteren Bewegungsabenteuern.",
      zh: "一个可以跟着动起来的运动故事，大约七分半钟。小狐狸塔普西骑着海龟奥乐去金银岛，每个动作都先示范一遍，然后大家一起做：甩钓竿、划水、跺脚、跳过小桥、在树干下弯腰、打鼓、躲椰子、摘苹果、模仿谜题里的图画，再把宝箱拉过来。最后有一场金币雨、一声大大的“好耶”，还有夕阳下的挥手再见。角落里的小朋友剪影会跟着做每个动作，很容易学。不用比快慢，也没有做错这回事——只要屏幕前有一点空地，下雨天或者小腿想动一动的时候都合适。大人一起跳，最好玩。在我们的网站上，金银岛是一个有三种长度的游戏，旁边还有更多运动冒险。",
      hi: "साथ में हिलने-डुलने वाली एक कहानी, लगभग साढ़े सात मिनट की। छोटी लोमड़ी टैप्सी कछुए ओले पर सवार होकर ख़ज़ाने के द्वीप जाता है, हर हरकत पहले ख़ुद दिखाता है, और फिर सब साथ में करते हैं: मछली का काँटा फेंकना, हाथों से पानी चलाना, पैर पटकना, पुल पर कूदना, लट्ठे के नीचे झुकना, ढोल बजाना, नारियलों से बचना, सेब तोड़ना, पहेली की तस्वीरों की नक़ल करना और ख़ज़ाने का संदूक खींचना। आख़िर में सोने की बारिश, एक बड़ा-सा हुर्रे और डूबते सूरज के साथ अलविदा। कोने में एक बच्चे की आकृति हर हरकत साथ में करती है, इसलिए देखकर करना आसान है। न तेज़ होने की ज़रूरत है, न कुछ ग़लत हो सकता है – बस स्क्रीन के सामने थोड़ी जगह चाहिए, बारिश के दिन या जब भी छोटे पैर चलना चाहें। सबसे ज़्यादा मज़ा तब आता है जब बड़े भी साथ कूदें। हमारी वेबसाइट पर ख़ज़ाने का द्वीप तीन लंबाइयों वाला खेल है, और वहाँ ऐसे और भी रोमांच हैं।",
      es: "Un cuento para moverse, de unos siete minutos y medio. Tapsi, el zorrito, viaja sobre la tortuga Ole a la isla del tesoro, enseña primero cada movimiento y luego todos lo hacen juntos: lanzar la caña de pescar, remar con las manos, pisar fuerte, saltar por el puente, agacharse bajo un tronco, tocar el tambor, esquivar cocos, recoger manzanas, imitar los dibujos de una adivinanza y traer el cofre del tesoro. Al final hay una lluvia de oro, un gran hurra y un adiós con la mano al ponerse el sol. Una figura infantil en la esquina hace cada movimiento, así es fácil seguirlo. No hay que ir rápido y nada puede salir mal: solo hace falta un poco de sitio delante de la pantalla, un día de lluvia o cuando las piernas pequeñas quieran moverse. Lo más divertido es que un adulto salte también. En nuestra web, La isla del tesoro es un juego en tres duraciones, junto a más aventuras en movimiento.",
      ar: "قصة حركية للمشاركة، مدتها نحو سبع دقائق ونصف. يركب الثعلب الصغير تابسي على ظهر السلحفاة أولي إلى جزيرة الكنز، ويُري كل حركة أولًا، ثم يشارك الجميع: رمي صنارة الصيد، والتجديف باليدين، والدبدبة بالقدمين، والقفز فوق الجسر، والانحناء تحت الجذع، وقرع الطبل، وتفادي جوز الهند، وقطف التفاح، وتقليد صور اللغز، وسحب صندوق الكنز. وفي النهاية مطر من الذهب، وصيحة فرح كبيرة، وتلويح بالوداع عند الغروب. في الزاوية هيئة طفل تؤدي كل حركة، فيسهل التقليد. لا حاجة إلى السرعة ولا يوجد خطأ – يكفي مكان صغير أمام الشاشة، في يوم ماطر أو كلما أرادت الأرجل الصغيرة أن تتحرّك. والأجمل أن يقفز أحد الكبار أيضًا. على موقعنا جزيرة الكنز لعبة بثلاث مدد، وإلى جانبها مغامرات حركية أخرى.",
      ru: "История-зарядка, в которой двигаются вместе, примерно на семь с половиной минут. Лисёнок Тапси плывёт на черепахе Оле к Острову сокровищ, сначала показывает каждое движение, а потом его делают все: забросить удочку, грести руками, топать, прыгать по мостику, пригибаться под бревном, барабанить, уклоняться от кокосов, собирать яблоки, повторять картинки из загадки и тянуть сундук с сокровищами. В конце – золотой дождь, большое ура и прощание на закате. Фигурка ребёнка в углу делает каждое движение, поэтому повторять легко. Спешить не нужно, и ошибиться нельзя – нужно только немного места перед экраном, в дождливый день или когда ножкам хочется двигаться. Веселее всего, когда взрослый прыгает рядом. На нашем сайте «Остров сокровищ» – игра в трёх вариантах длины, а рядом есть и другие приключения в движении.",
    },
    tags: {
      en: [
        "movement game for toddlers",
        "brain break for kids",
        "indoor movement games",
        "exercise for toddlers",
        "action story",
        "move along",
        "preschool workout",
        "treasure island for kids",
        "Tapsi",
        SITE_NAME,
      ],
      de: [
        "Bewegungsspiel",
        "Bewegungsspiele für Kleinkinder",
        "Bewegungsgeschichte",
        "Kinderturnen zu Hause",
        "Bewegungspause",
        "Mitmachgeschichte",
        "Sport für Kinder",
        "Schatzinsel",
        "Tapsi",
        SITE_NAME,
      ],
      zh: ["幼儿运动游戏", "室内运动", "儿童健身操", "跟着动起来", "运动故事", "幼儿园律动", "金银岛", "塔普西", SITE_NAME],
      hi: ["बच्चों की कसरत", "हिलने-डुलने वाले खेल", "घर के अंदर के खेल", "बच्चों के लिए व्यायाम", "बच्चों की कहानी", "ख़ज़ाने का द्वीप", "टैप्सी", SITE_NAME],
      es: [
        "juego de movimiento",
        "pausa activa para niños",
        "ejercicio para niños",
        "cuento motor",
        "juegos en casa para niños",
        "psicomotricidad infantil",
        "isla del tesoro",
        "Tapsi",
        SITE_NAME,
      ],
      ar: ["ألعاب حركة للأطفال", "رياضة للأطفال في البيت", "تمارين للأطفال", "قصة حركية", "ألعاب داخل البيت", "جزيرة الكنز", "تابسي", SITE_NAME],
      ru: [
        "подвижные игры",
        "зарядка для малышей",
        "зарядка для детей",
        "физкультминутка",
        "игры дома",
        "сказка-зарядка",
        "остров сокровищ",
        "Тапси",
        SITE_NAME,
      ],
    },
  },
  abstillen: {
    path: "/abstillen/",
    forKids: true,
    song: false,
    title: { en: "Weaning Story for Toddlers – Goodbye Milk, Hello Cuddles", de: "Abstillen Geschichte für Kleinkinder – Tschüss Milch" },
  },
} satisfies Record<string, YouTubeVideo>;

/**
 * The channel's one playlist per language, which every video in that language goes into – the Tidy-Up Song, the
 * Brush Your Teeth Song, the potty, the stories, the Short –, never a playlist of one song or game (user decision,
 * 14 December 2026: the German one, „Alltagshelfer - Geschichten und Lieder für Kleinkinder“, was there first, and every
 * later German video joins it). Named by the shelf's „Alltagshelfer“ in each language (`games.ts`), with the plain
 * hyphen of the German one; a language's playlist is created on the channel with its first video.
 */
export const CHANNEL_PLAYLIST: Record<TargetLanguageId, string> = {
  en: "Everyday Helpers - Stories and Songs for Toddlers",
  de: "Alltagshelfer - Geschichten und Lieder für Kleinkinder",
  zh: "日常小帮手 - 幼儿故事和儿歌",
  hi: "रोज़ के मददगार - छोटे बच्चों के लिए कहानियाँ और गीत",
  es: "Ayudantes del día a día - Cuentos y canciones para niños pequeños",
  ar: "مساعدون لكل يوم - قصص وأغانٍ للأطفال الصغار",
  ru: "Помощники на каждый день - сказки и песенки для малышей",
  it: "Aiutanti di ogni giorno - Storie e canzoni per bambini piccoli",
};

/** YouTube takes a playlist's title of at most 150 letters. */
export const PLAYLIST_LIMIT = 150;

/** Name of a video in `YOUTUBE_VIDEOS`. */
export type YouTubeVideoId = keyof typeof YOUTUBE_VIDEOS;

/** YouTube cuts a title after 100 letters, search results after about 60: ours stay within that. */
export const TITLE_LIMIT = 60;

/** What goes into YouTube Studio for a video in one language. */
export interface YouTubeText {
  title: string;
  description: string;
  /** The language the description is in: the video's, or English where the game's texts lack it. */
  language: TargetLanguageId;
}

/**
 * Title and description of a video in `language`: the description's first lines are what the search result shows, so
 * what the video shows comes first (its `about`, else the game's short line), then the game's address and what the
 * whole site promises – never the game's long text for search engines, which tells about everything else in the game.
 */
export function youtubeText(id: YouTubeVideoId, language: TargetLanguageId): YouTubeText {
  const video: YouTubeVideo = YOUTUBE_VIDEOS[id];
  // A video may be made before its game is published (the Mutmach-Lied's poster), so its page's waiting texts count.
  const unpublished = { unpublished: true };
  const words = seoWords(video.path, language, unpublished) ?? seoWords(video.path, "en", unpublished) ?? seoWords(video.path, "de", unpublished);
  const spoken = (words?.language ?? "de") as SeoLanguage;
  const title = video.title[language] ?? video.title.en;
  const about = video.about?.[spoken] ?? words?.description;
  const description = [about, `▶ ${addressFor(video.path, spoken)}`, words?.promise].filter(Boolean).join("\n\n");
  return { title, description, language: spoken };
}

/** YouTube takes at most 500 letters of tags, counting the commas between them and quotes round a tag of several words. */
export const TAGS_LIMIT = 500;

/** The tags as they are pasted into YouTube Studio's field, which splits them at the commas. */
export const tagLine = (tags: readonly string[]) => tags.join(", ");

/** The tags' length as YouTube counts it against `TAGS_LIMIT`: with a comma between them and quotes round a tag of several words. */
export const tagsLength = (tags: readonly string[]) => tags.map((tag) => (tag.includes(" ") ? `"${tag}"` : tag)).join(",").length;

/** Tags of a video in `language`, else the English ones; none where the video has none yet. */
export function youtubeTags(id: YouTubeVideoId, language: TargetLanguageId): readonly string[] {
  const video: YouTubeVideo = YOUTUBE_VIDEOS[id];
  return video.tags?.[language] ?? video.tags?.en ?? [];
}

/** The languages as YouTube Studio names them in its German menus (video language, subtitles). */
export const STUDIO_LANGUAGE: Record<TargetLanguageId, string> = {
  de: "Deutsch",
  en: "Englisch",
  zh: "Chinesisch (vereinfacht)",
  hi: "Hindi",
  es: "Spanisch",
  ar: "Arabisch",
  ru: "Russisch",
  it: "Italienisch",
};

/** Stands in the sheet for the files' common name, which only `tools/video.ts` knows (with its variants); it puts it in. */
export const FILE_NAME = "{datei}";

/**
 * The whole sheet for YouTube Studio of a video in `language`, the `.youtube.txt` beside its MP4 (user request,
 * 7 December 2026: everything needed for the upload in the language's one file, to copy from): the title, the
 * description with its chapters, the tags, then every other field of Studio with what to choose there – the files by
 * their name, audience, altered content, subtitles, category, video language, licence, comments, visibility.
 */
export function youtubeSheet(id: YouTubeVideoId, language: TargetLanguageId, chapters?: { heading: string; marks: string }): string {
  const video: YouTubeVideo = YOUTUBE_VIDEOS[id];
  const { title, description } = youtubeText(id, language);
  const tags = youtubeTags(id, language);
  const named = STUDIO_LANGUAGE[language];
  const field = (name: string, value: string) => `${name}: ${value}`;
  return [
    `=== TITEL (${title.length} von höchstens ${TITLE_LIMIT} Zeichen) ===`,
    title,
    "",
    chapters ? "=== BESCHREIBUNG (mit Kapiteln) ===" : "=== BESCHREIBUNG ===",
    chapters ? `${description}\n\n${chapters.heading}:\n${chapters.marks}` : description,
    "",
    `=== TAGS (${tagsLength(tags)} von höchstens ${TAGS_LIMIT} Zeichen, wie YouTube sie zählt) ===`,
    tagLine(tags) || "–",
    "",
    "=== IN YOUTUBE STUDIO ===",
    field("Video", video.short ? `${FILE_NAME}.mp4 (hochkant, unter drei Minuten: YouTube macht es von selbst zum Short)` : `${FILE_NAME}.mp4`),
    field(
      "Vorschaubild",
      video.short
        ? "ein Bild aus dem Short wählen (in der YouTube-App beim Hochladen), am besten die Umarmung"
        : `${FILE_NAME}-vorschaubild.jpg (mit --vorschaubild gemacht)`,
    ),
    field("Playlist", `${CHANNEL_PLAYLIST[language]} (die eine Playlist aller Videos in dieser Sprache)`),
    field("Zielgruppe", video.forKids ? "Ja, es ist speziell für Kinder" : "Nein, es ist nicht speziell für Kinder"),
    field("Altersbeschränkung", "Nein"),
    field("Bezahlte Werbung", "Nein"),
    field("Veränderte oder synthetische Inhalte", video.song ? "Ja – das Lied ist mit Suno (KI) gemacht" : "Nein"),
    field("Automatische Kapitel", video.short ? "– (ein Short hat keine Kapitel)" : "Aus (die Kapitel stehen in der Beschreibung)"),
    field("Videosprache", named),
    field("Untertitel", `${FILE_NAME}.srt hochladen – Sprache ${named}, „Mit Zeitangaben“`),
    field("Abspannbildschirm und Infokarten", video.forKids ? "Keine (bei Videos für Kinder nicht möglich)" : "Abspann-Link und Infokarte auf die Seite"),
    field("Kategorie", "Bildung"),
    field("Lizenz", "Standard-YouTube-Lizenz (nicht Creative Commons: sonst darf jeder das ganze Video samt Lied und Stimme neu hochladen)"),
    field(
      "Shorts-Remixe",
      video.song && !video.noAudioRemix
        ? "Nur Audio-Remixe zulassen (Eltern dürfen das Lied unter eigene Shorts legen, die auf dieses Video verweisen)"
        : "Keine Remixe zulassen",
    ),
    field("Einbetten zulassen", "Ja"),
    field("Kommentare", video.forKids ? "Bei „speziell für Kinder“ automatisch aus" : "An"),
    field("Sichtbarkeit", "Öffentlich (oder geplant)"),
    "",
  ].join("\n");
}
