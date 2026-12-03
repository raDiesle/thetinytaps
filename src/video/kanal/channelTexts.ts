// What YouTube Studio's „Customisation“ (Kanalanpassung) asks for, ready to paste (user request, 2 December 2026): the
// channel's name, handle, description in every app language (YouTube shows the one in the viewer's language), links,
// keywords and the settings chosen for it. Its pictures lie beside it (README.md). Written as the parents who made
// the site speak in „Ein paar Worte von uns“ (`ParentsNote`): the real world first, a screen best shared.

import { SITE_NAME } from "@/content/seo";
import type { TargetLanguageId } from "@/content/targetLanguages";

/** The site, where every link and the description lead. */
export const CHANNEL_SITE = "https://www.littlestepstogrow.com/";

/** The channel's name: the site's, the same in every language (YouTube allows at most 50 letters). */
export const CHANNEL_NAME = SITE_NAME;

/**
 * The handle to set in YouTube Studio (3–30 letters: a–z, digits, „.“, „_“, „-“). Y-03 planned `@littlestepstogrow`, but
 * that one belongs to another channel („Max Mustermann“, checked 2 December 2026), and YouTube gave the operator's channel
 * the made-up `@LittleStepsToGrow-p9m` (`CHANNEL_CREATED`); `@littlestepstogrowapp` was free that day and keeps the name
 * whole. YouTube Studio shows whether it still is.
 */
export const CHANNEL_HANDLE = "@littlestepstogrowapp";

/** The channel's id, for direct links into YouTube Studio (its profile: `studio.youtube.com/channel/<id>/editing/profile`). */
export const CHANNEL_ID = "UCnOosj8AkzLYZrL-HuFM4Xw";

/** The channel as the operator created it (2 December 2026), under the handle YouTube made up for it. */
export const CHANNEL_CREATED = "https://www.youtube.com/@LittleStepsToGrow-p9m";

/**
 * The language the channel's name and description are first written in (English, as everything new); the others are
 * added as translations under „Sprache hinzufügen“.
 */
export const CHANNEL_LANGUAGE: TargetLanguageId = "en";

/** The description in every app language, at most 1000 letters each (YouTube's limit). */
export const CHANNEL_DESCRIPTION: Record<"de" | "en" | "zh" | "hi" | "es" | "ar" | "ru", string> = {
  en: `We are parents ourselves, and we made Little Steps to Grow for the small moments of a day with a little child – the ones that sometimes need a bit of help. Here you will find songs and calm videos to watch together: tidying up along the Tidy-Up Song, brushing teeth with Tapsi the fox, waiting on the potty, timers that show time in pictures, and stories read aloud for the big steps, like saying goodbye to the pacifier or starting daycare.

Everything comes from our free website LittleStepsToGrow.com: a bookshelf of picture-book games and everyday helpers for toddlers and their grown-ups – no ads, no wrong answers, playable offline and in seven languages.

The real world comes first for us. When a screen joins in, it is best shared: sit beside your child, sing along and talk about what you see.`,
  de: `Wir sind selbst Eltern und haben Little Steps to Grow für die kleinen Momente im Alltag mit einem kleinen Kind gemacht – für die, in denen man manchmal ein bisschen Hilfe braucht. Hier finden Sie Lieder und ruhige Videos zum gemeinsamen Anschauen: Aufräumen mit dem Aufräumlied, Zähneputzen mit dem Fuchs Tapsi, Warten auf dem Töpfchen, Timer, die die Zeit in Bildern zeigen, und Vorlesegeschichten für die großen Schritte, wie den Abschied vom Schnuller oder den Start in der Kita.

Alles stammt von unserer kostenlosen Seite LittleStepsToGrow.com: ein Regal voller Bilderbuch-Spiele und Alltagshelfer für Kleinkinder und ihre Großen – ohne Werbung, ohne Falsch, auch offline und in sieben Sprachen.

Die echte Welt kommt für uns zuerst. Kommt der Bildschirm dazu, dann am liebsten zusammen: Setzen Sie sich dazu, singen Sie mit und erzählen Sie einander, was Sie sehen.`,
  zh: `我们自己也是父母。我们做 Little Steps to Grow，是为了和小小孩一起度过的日常小时刻——那些有时需要一点帮助的时刻。在这里，您会找到适合一起观看的儿歌和安静的视频：跟着收拾歌一起收拾，和小狐狸塔普西一起刷牙，在小马桶上耐心等待，用图画显示时间的计时器，还有为成长中的大步骤准备的朗读故事，比如告别安抚奶嘴或开始上托儿所。

所有内容都来自我们的免费网站 LittleStepsToGrow.com：一个摆满图画书游戏和日常小帮手的书架，给幼儿和陪伴他们的大人——没有广告，没有错误答案，可离线使用，支持七种语言。

对我们来说，真实的世界永远排在第一位。如果要看屏幕，最好一起看：坐在孩子身边，一起唱，一起聊聊看到了什么。`,
  hi: `हम ख़ुद माता-पिता हैं, और हमने Little Steps to Grow छोटे बच्चे के साथ रोज़मर्रा के उन छोटे पलों के लिए बनाया है, जिनमें कभी-कभी थोड़ी मदद चाहिए होती है। यहाँ आपको साथ मिलकर देखने के लिए गीत और शांत वीडियो मिलेंगे: सफ़ाई गीत के साथ सामान समेटना, लोमड़ी टैप्सी के साथ दाँत साफ़ करना, पॉटी पर इंतज़ार करना, चित्रों में समय दिखाने वाले टाइमर, और बड़े क़दमों के लिए पढ़कर सुनाई जाने वाली कहानियाँ, जैसे चुसनी को अलविदा कहना या डेकेयर की शुरुआत।

सब कुछ हमारी मुफ़्त वेबसाइट LittleStepsToGrow.com से आता है: छोटे बच्चों और उनके बड़ों के लिए चित्र-पुस्तक वाले खेलों और रोज़ के मददगारों से भरी एक किताबों की अलमारी – कोई विज्ञापन नहीं, कोई ग़लत जवाब नहीं, ऑफ़लाइन भी और सात भाषाओं में।

हमारे लिए असली दुनिया सबसे पहले आती है। जब स्क्रीन साथ आए, तो सबसे अच्छा है साथ मिलकर देखना: अपने बच्चे के पास बैठिए, साथ गाइए और जो दिखे उसके बारे में बात कीजिए।`,
  es: `Somos madres y padres, y creamos Little Steps to Grow para los pequeños momentos del día con un niño pequeño, esos que a veces necesitan un poco de ayuda. Aquí encontrará canciones y vídeos tranquilos para ver juntos: recoger con la canción de recoger, lavarse los dientes con Tapsi, el zorro, esperar en el orinal, temporizadores que muestran el tiempo con dibujos y cuentos leídos en voz alta para los grandes pasos, como despedirse del chupete o empezar la guardería.

Todo viene de nuestra web gratuita LittleStepsToGrow.com: una estantería llena de juegos de libro ilustrado y ayudantes para el día a día, para los más pequeños y sus mayores; sin anuncios, sin respuestas incorrectas, también sin conexión y en siete idiomas.

Para nosotros, el mundo real va primero. Cuando se suma una pantalla, mejor compartida: siéntese junto a su hijo o hija, canten juntos y comenten lo que ven.`,
  ar: `نحن أنفسنا آباء وأمهات، وصنعنا Little Steps to Grow للّحظات الصغيرة في يومكم مع طفل صغير، تلك التي تحتاج أحيانًا إلى قليل من المساعدة. ستجدون هنا أغاني وفيديوهات هادئة لتشاهدوها معًا: الترتيب مع أغنية الترتيب، وتنظيف الأسنان مع الثعلب تابسي، والانتظار على النونية، ومؤقّتات تُظهر الوقت بالصور، وقصصًا تُقرأ بصوت عالٍ للخطوات الكبيرة، مثل وداع اللهّاية أو بداية الحضانة.

كل ذلك يأتي من موقعنا المجاني LittleStepsToGrow.com: رفّ مليء بألعاب كتب الصور ومساعدات الحياة اليومية للصغار وكبارهم، بلا إعلانات، وبلا إجابات خاطئة، ويعمل دون اتصال وبسبع لغات.

العالم الحقيقي يأتي أولًا عندنا. وإن حضرت الشاشة، فالأجمل أن تكون مشتركة: اجلسوا بجانب طفلكم، وغنّوا معًا، وتحدّثوا عمّا ترونه.`,
  ru: `Мы сами родители и сделали Little Steps to Grow для маленьких моментов дня с малышом — тех, в которых иногда нужна небольшая помощь. Здесь вы найдёте песенки и спокойные видео, чтобы смотреть вместе: уборка под песенку-уборку, чистка зубов с лисёнком Тапси, ожидание на горшке, таймеры, которые показывают время картинками, и истории для чтения вслух о больших шагах — например, как попрощаться с соской или пойти в детский сад.

Всё это — с нашего бесплатного сайта LittleStepsToGrow.com: полка с играми-книжками и помощниками на каждый день для малышей и их взрослых — без рекламы, без неправильных ответов, работает без интернета и на семи языках.

Для нас реальный мир всегда на первом месте. А если появляется экран, то лучше вместе: сядьте рядом с ребёнком, подпевайте и говорите о том, что видите.`,
};

/** One link under the description (YouTube: a title of at most 100 letters and its address). */
export interface ChannelLink {
  /** What the link is called on the channel's page. */
  title: string;
  /** Where it leads. */
  url: string;
}

/** The links on the channel's page: the site, in German and in English (YouTube can't translate a link's title). */
export const CHANNEL_LINKS: ChannelLink[] = [
  { title: "Kostenlose Spiele & Alltagshelfer", url: CHANNEL_SITE },
  { title: "Free games & everyday helpers", url: `${CHANNEL_SITE}en/` },
];

/**
 * Keywords for „Einstellungen → Kanal“: one field for the whole channel, which YouTube can't translate, so
 * it holds the words parents type in every app language (user question, 3 December 2026) – the name and Tapsi first,
 * then the songs and helpers of the first videos, a few per language. At most 500 letters with quotes and commas.
 * YouTube weighs them little (a video is found by its own title and description, Y-18), so they stay few and plain –
 * never another product's name.
 */
export const CHANNEL_KEYWORDS = [
  SITE_NAME,
  "Tapsi",
  // English
  "kids songs",
  "clean up song",
  "brush teeth song",
  "potty training",
  "visual timer for kids",
  // German
  "Kinderlieder",
  "Aufräumlied",
  "Zähneputzlied",
  "Töpfchen",
  "Timer für Kinder",
  // Chinese
  "儿歌",
  "收拾歌",
  "刷牙歌",
  // Hindi
  "बच्चों के गाने",
  "दाँत साफ़ करना",
  // Spanish
  "canciones infantiles",
  "canción para recoger",
  "cepillarse los dientes",
  // Arabic
  "أغاني أطفال",
  "تنظيف الأسنان",
  // Russian
  "детские песни",
  "песенка про уборку",
  "чистим зубы",
];

/** The keywords as YouTube takes them: comma-separated, a keyword of several words in quotes. */
export const keywordLine = (keywords = CHANNEL_KEYWORDS) => keywords.map((k) => (k.includes(" ") ? `"${k}"` : k)).join(", ");

/** The settings chosen for the channel, with why: what YouTube Studio asks besides the texts. */
export const CHANNEL_SETTINGS = [
  {
    setting: "Zielgruppe (Einstellungen → Kanal → Erweiterte Einstellungen)",
    choice: "Für jedes Video einzeln festlegen",
    why: "Die Lieder und Geschichten sind „speziell für Kinder“, die Videos für Eltern (Y-11, `toepfchen-eltern`) nicht – ein ganzer Kinderkanal schlösse sie mit ein.",
  },
  { setting: "Land (Einstellungen → Kanal)", choice: "Deutschland", why: "Dort sitzt, wer die Seite betreibt (Impressum)." },
  {
    setting: "Sprache des Kanalnamens und der Beschreibung (Anpassung → Profil)",
    choice: "Englisch, die anderen sechs unter „Sprache hinzufügen“",
    why: "Englisch zuerst wie alles Neue; jeder Zuschauer sieht die Beschreibung in seiner Sprache.",
  },
  {
    setting: "Standardeinstellungen für Uploads → Kategorie",
    choice: "Bildung",
    why: "Lieder und Geschichten zum Mitmachen für den Alltag; dieselbe Kategorie für jedes Video, ob für Kinder oder Eltern.",
  },
  {
    setting: "Standardeinstellungen für Uploads → Videosprache",
    choice: "Leer lassen, bei jedem Video setzen",
    why: "Jedes Video hat seine Sprache (oder mehrere Tonspuren, Y-17); eine falsche Voreinstellung führte YouTube bei der Empfehlung in die Irre.",
  },
  {
    setting: "Kontakt-E-Mail (Anpassung → Profil)",
    choice: "Die Kontaktadresse aus dem Impressum (`CONTACT_EMAIL` in src/content/legal.ts)",
    why: "Eine Adresse für alles; sie steht für Eltern schon im Impressum.",
  },
] as const;
