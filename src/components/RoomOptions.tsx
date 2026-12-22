import { AppLanguageOptions, LeaveOptions, MenuButton, useMusicSwitch } from "@/components/HomeOptions";
import { InstallHint } from "@/components/InstallHint";
import { MascotHead } from "@/components/Mascot";
import { OfflineOptions } from "@/components/OfflineOptions";
import { ParentsNote } from "@/components/ParentsNote";
import { PlaytimeOptions } from "@/components/PlaytimeOptions";
import { SettingsGroup } from "@/components/SettingControls";
import { SeoWords } from "@/components/SeoText";
import { TrophyPlate } from "@/components/TrophyPlate";
import { CONTACT_EMAIL } from "@/content/legal";
import { type Figure, useCommonSettings } from "@/lib/common";
import { type EnglishFirst, OWN_NAMES, useAppLanguage, useT } from "@/lib/language";

/*
 * The grown-ups' options on the home page, as things of the bookshelf (Bookshelf.tsx) instead of buttons, all under it,
 * so the shelf itself is all books (user request, 8 December 2026): a wooden drawer at its right (RoomDrawer) holding
 * play time, how a game is left, who plays (stickers of a fox girl and a bear boy) and the offline copy behind the
 * brass plate „For grown-ups“ on its front, with the language, the music and the trophy room as plates alike beside it; and at its left a little wooden block with an „i“ and a letter
 * leaning against it, with what grown-ups read about the app and how to write to us (RoomNotes). Each opens its menu
 * (HomeOptions.tsx), or switches with one tap where that has none.
 */

/** The drawer's name: on its card and on top of its menu. */
const FOR_GROWN_UPS: EnglishFirst = {
  en: "For grown-ups",
  de: "Für Erwachsene",
  ru: "Для взрослых",
  zh: "家长区",
  hi: "बड़ों के लिए",
  es: "Para adultos",
  ar: "للكبار",
};

/** „Wer spielt?“, over the stickers of the child's figure in the drawer's menu. */
const WHO_PLAYS: EnglishFirst = {
  en: "Who’s playing?",
  de: "Wer spielt?",
  ru: "Кто играет?",
  zh: "谁来玩？",
  hi: "कौन खेल रहा है?",
  es: "¿Quién juega?",
  ar: "من يلعب؟",
};

/**
 * The grown-ups' drawer under the shelf at its right (user request, 8 December 2026: the column of an hourglass,
 * stickers, a globe and a loudspeaker beside the books took their room). Brass plates alike sit on its front: in
 * its middle „For grown-ups“, opening play time, how a game is left, who plays and the offline copy – a plate like the
 * others, never a card holder with a pull bar under it, which looked as if something golden lay hidden beneath (user
 * feedback, 8 December 2026) –; at its sides the language, naming it in its own words (a tap opens the choice), and the
 * music, a note (one tap switches it, struck through while off) – and last, at the far right, the trophy room's cup once a
 * trophy is won (TrophyPlate; user request, 22 December 2026: as a big wooden sign in the shelf it caught the eye too much).
 */
export function RoomDrawer() {
  const t = useT();
  const language = useAppLanguage();
  const name = OWN_NAMES[language.id].split(" ")[1];
  const music = useMusicSwitch();
  const label = t(FOR_GROWN_UPS);
  return (
    <div className="room-drawer">
      <MenuButton
        icon="🌐"
        label={name}
        className="room-plate room-plate-language"
        art={
          <>
            <svg viewBox="0 0 20 20" aria-hidden>
              <circle cx="10" cy="10" r="7.6" />
              <ellipse cx="10" cy="10" rx="3.4" ry="7.6" />
              <path d="M2.4 10 H17.6 M3.8 6 H16.2 M3.8 14 H16.2" />
            </svg>
            <span>{name}</span>
          </>
        }
      >
        <AppLanguageOptions />
      </MenuButton>
      <MenuButton icon="⚙️" label={label} className="room-plate room-plate-grown-ups" art={<span>{label}</span>}>
        <PlaytimeOptions />
        <LeaveOptions />
        <section className="settings">
          <SettingsGroup title={t(WHO_PLAYS)}>
            <RoomStickers />
          </SettingsGroup>
        </section>
        <InstallHint />
        <OfflineOptions />
      </MenuButton>
      <button type="button" className="room-plate room-plate-music" aria-pressed={music.on} aria-label={music.label} title={music.title} onClick={music.toggle}>
        <svg viewBox="0 0 20 20" aria-hidden>
          <path className="room-plate-note" d="M7.5 15 V4.5 L15.5 3 V13.5" />
          <ellipse cx="5.6" cy="15.2" rx="2.4" ry="1.9" />
          <ellipse cx="13.6" cy="13.7" rx="2.4" ry="1.9" />
          {!music.on && <path className="room-plate-off" d="M3 3 L17 17" />}
        </svg>
      </button>
      <TrophyPlate />
    </div>
  );
}

/**
 * The child's figure (`useFigure`): stickers of a fox girl and a bear boy in the grown-ups' drawer, one tap on
 * either chooses it (user decision, October 2026) – the chosen one bright, the other one pale. A little ♀ or ♂ beside
 * each makes plain what is chosen (user feedback, November 2026).
 */
export function RoomStickers() {
  const t = useT();
  const [common, update] = useCommonSettings();
  // The signs in their text form (U+FE0E), never as an emoji.
  const heads: { id: Figure; name: string; sign: string; Head: () => React.JSX.Element }[] = [
    {
      id: "girl",
      name: t({ de: "Mädchen", ru: "Девочка", en: "Girl", zh: "女孩", hi: "लड़की", es: "Niña", ar: "بنت" }),
      sign: "\u2640\uFE0E",
      Head: FoxGirlHead,
    },
    { id: "boy", name: t({ de: "Junge", ru: "Мальчик", en: "Boy", zh: "男孩", hi: "लड़का", es: "Niño", ar: "ولد" }), sign: "\u2642\uFE0E", Head: BearBoyHead },
  ];
  return (
    <div
      className="room-stickers"
      role="group"
      aria-label={t({
        de: "Junge oder Mädchen",
        ru: "Мальчик или девочка",
        en: "Boy or girl",
        zh: "男孩还是女孩",
        hi: "लड़का या लड़की",
        es: "Niño o niña",
        ar: "ولد أم بنت",
      })}
    >
      {heads.map(({ id, name, sign, Head }) => (
        <button
          key={id}
          type="button"
          className="room-thing room-sticker"
          aria-pressed={common.figure === id}
          aria-label={name}
          title={name}
          onClick={(e) => {
            // Not left focused: a child's space bar would choose it again.
            e.currentTarget.blur();
            update({ figure: id });
          }}
        >
          <Head />
          <span className="room-sticker-sign" data-figure={id} aria-hidden>
            {sign}
          </span>
        </button>
      ))}
    </div>
  );
}

/**
 * A small wooden block with an „i“ standing under the shelf at its left (Bookshelf.tsx), a letter leaning against it,
 * for grown-ups: it opens what the app is (the page's words for search engines, SeoWords), a few words from us as parents
 * (ParentsNote) and, last, a few words asking them to write to us with the mail button (FeedbackNote) – the shelf's page
 * has nothing below its first screen; installing and playing offline are in the drawer (RoomDrawer). About us and
 * feedback are one thing, one object (user request, 8 December 2026: a „Feedback“ slip lay beside the block on its own).
 * Under the shelf since 8 December 2026 (user request: alone on the lowest board it looked lost; before, it was a link
 * „mehr …“ under the name's sign, and a little „i“ book among the books). While closed the text stays in the page unseen
 * (`keep`), so search engines still read it.
 */
export function RoomNotes() {
  const t = useT();
  return (
    <MenuButton
      icon="ℹ️"
      label={t({
        de: "Über Little Steps to Grow & Feedback",
        ru: "О Little Steps to Grow и отзывы",
        en: "About Little Steps to Grow & feedback",
        zh: "关于 Little Steps to Grow 与反馈",
        hi: "Little Steps to Grow के बारे में, और आपकी राय",
        es: "Acerca de Little Steps to Grow y opiniones",
        ar: "عن Little Steps to Grow والملاحظات",
      })}
      className="room-thing room-info"
      keep
      art={<InfoBlock />}
    >
      <SeoWords />
      <ParentsNote />
      <FeedbackNote />
    </MenuButton>
  );
}

/**
 * The block's drawing: a cube of light wood seen from the room's middle – its front with a cream disc and a painted
 * „i“, its top and its right side going back –, a sealed letter leaning against its front at the right, clear of the
 * „i“ (feedback, behind the same tap), and their shadow on the floor.
 */
function InfoBlock() {
  return (
    <svg viewBox="0 0 74 58" aria-hidden>
      <ellipse className="room-shade" cx="37" cy="55" rx="35" ry="2.6" />
      <path className="room-info-top" d="M3 15 L15 5 H56 L44 15 Z" />
      <path className="room-info-side" d="M44 15 L56 5 V45 L44 55 Z" />
      <rect className="room-info-front" x="3" y="15" width="41" height="40" rx="1.5" />
      <path className="room-info-grain" d="M6 22 Q20 20 41 23 M6 47 Q22 45 41 48 M47 14 Q49 28 47 44" />
      <circle className="room-info-disc" cx="23.5" cy="35" r="13" />
      <circle className="room-info-letter" cx="23.5" cy="28" r="2.6" />
      <rect className="room-info-letter" x="21.4" y="32" width="4.2" height="11.5" rx="1.6" />
      <g transform="rotate(8 71 55)">
        <rect className="room-info-envelope" x="39" y="35" width="32" height="20" rx="1.5" />
        <path className="room-info-flap" d="M39.6 35.6 L55 46 L70.4 35.6" />
        <circle className="room-info-seal" cx="55" cy="46" r="2.6" />
      </g>
    </svg>
  );
}

/**
 * „Write to us“, the end of what the „i“ block opens (RoomNotes): a few words from us asking for feedback, ideas and
 * wishes, and only there the button that opens the grown-up's mail app (user request, November 2026: not the bare
 * address, whose tap went straight to writing a mail), the address below it to copy. The mail app sends nothing by
 * itself either. Its sign is an envelope, never a speech bubble, which looked like a chat (user feedback, November 2026).
 */
function FeedbackNote() {
  const t = useT();
  return (
    <section className="seo-text feedback-note">
      <h2>
        {t({
          de: "Schreiben Sie uns",
          ru: "Напишите нам",
          en: "Write to us",
          zh: "给我们写信",
          hi: "हमें लिखिए",
          es: "Escríbanos",
          ar: "اكتبوا لنا",
        })}
      </h2>
      <p>
        {t({
          de: "Little Steps to Grow wächst mit jeder Rückmeldung. Was gefällt Ihrem Kind, wo hakt es, und welches Spiel würden Sie sich noch wünschen? Erzählen Sie es uns gern – über ein Lob freuen wir uns, über Kritik und neue Ideen genauso.",
          ru: "Little Steps to Grow растёт с каждым отзывом. Что нравится вашему ребёнку, где что-то не получается и какую игру вам бы ещё хотелось? Расскажите нам – похвале мы рады, а критике и новым идеям ничуть не меньше.",
          en: "Little Steps to Grow grows with every message we get. What does your child love, where do things get stuck, and what game would you like to see next? Tell us – we’re happy about praise, and just as happy about criticism and new ideas.",
          zh: "Little Steps to Grow 因每一条反馈而成长。您的孩子喜欢什么，哪里不太顺，您还希望有什么游戏？欢迎告诉我们——我们喜欢听到夸奖，也同样欢迎批评和新点子。",
          hi: "Little Steps to Grow हर सुझाव के साथ बढ़ता है। आपके बच्चे को क्या अच्छा लगता है, कहाँ अटकता है, और आप कौन-सा खेल और चाहेंगे? हमें ज़रूर बताइए – तारीफ़ से हमें ख़ुशी होती है, और आलोचना व नए विचारों से भी उतनी ही।",
          es: "Little Steps to Grow crece con cada mensaje que recibimos. ¿Qué le gusta a su peque, dónde se atasca algo y qué juego le gustaría ver todavía? Cuéntenoslo: un elogio nos alegra, y las críticas y las ideas nuevas, igual.",
          ar: "ينمو Little Steps to Grow مع كل رسالة تصلنا. ما الذي يحبّه طفلكم، وأين يتعثّر شيء ما، وأيّ لعبة أخرى تتمنّونها؟ أخبرونا – يسعدنا المديح، وتسعدنا الملاحظات والأفكار الجديدة بالقدر نفسه.",
        })}
      </p>
      <p>
        {t({
          de: "Jede Nachricht lesen wir selbst.",
          ru: "Каждое письмо мы читаем сами.",
          en: "We read every message ourselves.",
          zh: "每一条消息我们都会亲自阅读。",
          hi: "हर संदेश हम ख़ुद पढ़ते हैं।",
          es: "Leemos cada mensaje nosotros mismos.",
          ar: "نقرأ كل رسالة بأنفسنا.",
        })}
      </p>
      <p className="feedback-mail">
        <a
          className="install-button"
          href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
            t({
              de: "Feedback zu Little Steps to Grow",
              ru: "Отзыв о Little Steps to Grow",
              en: "Feedback on Little Steps to Grow",
              zh: "关于 Little Steps to Grow 的反馈",
              hi: "Little Steps to Grow के बारे में सुझाव",
              es: "Comentarios sobre Little Steps to Grow",
              ar: "ملاحظات حول Little Steps to Grow",
            }),
          )}`}
        >
          <span aria-hidden>✉️</span>{" "}
          {t({
            de: "E-Mail schreiben",
            ru: "Написать письмо",
            en: "Write an email",
            zh: "写邮件",
            hi: "ईमेल लिखिए",
            es: "Escribir un correo",
            ar: "اكتبوا رسالة",
          })}
        </a>
        {/* The address to copy, for a device without a mail app. */}
        <span className="feedback-address">{CONTACT_EMAIL}</span>
      </p>
    </section>
  );
}

/** A fox girl's head (the app's fox, `MascotHead`): lashes and a pink bow on her ear. */
function FoxGirlHead() {
  return (
    <svg viewBox="0 0 100 100" aria-hidden>
      <MascotHead kind="fox" child lashes>
        <path className="head-bow" d="M66 20 L78 13 L77 28 Z M66 20 L56 10 L54 25 Z" />
        <circle className="head-bow" cx="66" cy="20" r="4" />
      </MascotHead>
    </svg>
  );
}

/** A bear boy's head (the app's bear, `MascotHead`) with a blue cap. */
function BearBoyHead() {
  return (
    <svg viewBox="0 0 100 100" aria-hidden>
      <MascotHead kind="bear" child>
        <path className="head-cap" d="M19 38 C19 10 81 10 81 38 Z" />
        <path className="head-cap-brim" d="M16 39 Q50 30 84 39 Q50 46 16 39 Z" />
        <circle className="head-cap-brim" cx="50" cy="15" r="3.4" />
      </MascotHead>
    </svg>
  );
}
