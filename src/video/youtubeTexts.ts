// Title and description of a YouTube video made from a game (Y-18): the title from the YouTube searches looked up for
// it (research „youtube-suchen“ on /management/recherchen/), the description the video's own words (`about`): what this
// one video shows, never the game's whole text for search engines (the Timer's ran through every picture, kart race and
// marble run, while the video is only the Tidy-Up Song; user feedback, 3 December 2026), then the game's address and
// what the whole site promises, in the video's language.

import type { SeoLanguage } from "@/content/seo";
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
}

/** The videos there are or will be (ideas Y-06 to Y-11, the potty's sitting-only song Y-23 and its story when nothing came Y-24), by name. */
export const YOUTUBE_VIDEOS = {
  zaehne: {
    path: "/zaehne/",
    forKids: true,
    song: true,
    title: { en: "Brush Your Teeth Song for Kids – Brush Along with Tapsi", de: "Zähne putzen Lied für Kinder – Mitputzen mit Tapsi" },
  },
  toepfchen: {
    path: "/toepfchen/",
    forKids: true,
    song: true,
    title: { en: "Potty Training Song for Toddlers – Potty Time with Tapsi", de: "Töpfchen Lied für Kinder – Töpfchentraining mit Tapsi" },
  },
  "toepfchen-warten": {
    path: "/toepfchen/",
    forKids: true,
    song: true,
    title: { en: "Potty Song for Toddlers – Sit and Wait with Tapsi", de: "Töpfchen Lied für Kinder – Sitzen und Warten mit Tapsi" },
  },
  "toepfchen-nichts": {
    path: "/toepfchen/",
    forKids: true,
    song: true,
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
  },
  schnullerfee: {
    path: "/schnullerfee/",
    forKids: true,
    song: false,
    title: { en: "Pacifier Fairy Story for Toddlers – Bye Bye Pacifier", de: "Schnullerfee Geschichte – Schnuller abgewöhnen für Kinder" },
  },
  abstillen: {
    path: "/abstillen/",
    forKids: true,
    song: false,
    title: { en: "Weaning Story for Toddlers – Goodbye Milk, Hello Cuddles", de: "Abstillen Geschichte für Kleinkinder – Tschüss Milch" },
  },
  kita: {
    path: "/kita/",
    forKids: true,
    song: false,
    title: { en: "First Day of Daycare Story for Toddlers – See You Later!", de: "Kita Eingewöhnung Geschichte – Mein erster Tag in der Kita" },
  },
} satisfies Record<string, YouTubeVideo>;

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
  const words = seoWords(video.path, language) ?? seoWords(video.path, "en") ?? seoWords(video.path, "de");
  const spoken = (words?.language ?? "de") as SeoLanguage;
  const title = video.title[language] ?? video.title.en;
  const about = video.about?.[spoken] ?? words?.description;
  const description = [about, `▶ ${addressFor(video.path, spoken)}`, words?.promise].filter(Boolean).join("\n\n");
  return { title, description, language: spoken };
}
