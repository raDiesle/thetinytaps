import type { ReactNode } from "react";
import { type EnglishFirst, useT } from "@/lib/language";
import type { CardsMedium, PrintExtra, PrintMedium } from "./settings";
import { ListIcon } from "./pageParts";
import { MarkerLink, StickerLink, VelcroLink } from "./shopLinks";

// The step „Anleitung“, the wizard's last (user request, 7 December 2026: „‚Anleitung: vom Foto zur Klett-Tafel‘ soll im
// Wizard ein separater Schritt sein und sich anpassen je nach Selektion“): what to do with what the step „Drucken“ made,
// from saving the pictures to the chart on the wall – only the steps the choices made need, numbered along a dashed
// line, a title and a short line each, no emoji. The ideas picked at the step „Drucken“ (`PrintTips`) each get their
// step here, under the same title as their tile; what to do stands only here.

/** An idea's title, on its tile and in the guide, and what to do, in the guide alone: on a poster or on paper. */
export interface ExtraWords {
  title: EnglishFirst;
  poster: EnglishFirst;
  paper: EnglishFirst;
}

/** What goes into the „Jetzt“ field, on a poster and on paper alike. */
const NOW_FIELD: EnglishFirst = {
  en: "The current card goes into the big field, finished ones into a pocket.",
  de: "Die Karte, die dran ist, kommt ins große Feld, fertige in eine Tasche.",
  zh: "现在要做的卡片放进大格子，做完的放进袋子。",
  hi: "जिस कार्ड की बारी है वह बड़े खाने में जाता है, पूरे हुए एक जेब में।",
  es: "La tarjeta que toca va al recuadro grande; las hechas, a una bolsita.",
  ar: "توضع البطاقة التي حان دورها في الخانة الكبيرة، والمنجزة في جيب.",
  ru: "Текущая карточка идёт в большое поле, выполненные – в кармашек.",
};

/** The ideas' words: the title for their tiles at the step „Drucken“ too, the rest for their steps in the guide. */
export const EXTRA_WORDS: Record<PrintExtra, ExtraWords> = {
  stickers: {
    title: { en: "Stickers", de: "Aufkleber", zh: "贴纸", hi: "स्टिकर", es: "Pegatinas", ar: "ملصقات", ru: "Наклейки" },
    poster: {
      en: "They peel off photo paper and acrylic again.",
      de: "Gehen von Fotopapier und Acryl wieder ab.",
      zh: "能从相纸和亚克力上揭下来。",
      hi: "फ़ोटो पेपर और ऐक्रिलिक से फिर उतर जाते हैं।",
      es: "Se despegan del papel fotográfico y del metacrilato.",
      ar: "تُنزع عن ورق الصور والأكريليك من جديد.",
      ru: "Снова снимаются с фотобумаги и акрила.",
    },
    paper: {
      en: "Sheet full? Print a new one.",
      de: "Blatt voll? Neues drucken.",
      zh: "贴满了？再打印一张。",
      hi: "शीट भर गई? नई छापें।",
      es: "¿Hoja llena? Imprima otra.",
      ar: "امتلأت الورقة؟ اطبعوا أخرى.",
      ru: "Лист заполнен? Напечатайте новый.",
    },
  },
  crosses: {
    // User request, 7 December 2026: „Stift – Mit abwaschbaren Stift auf Fotopapier oder Acrylrahmen“.
    title: { en: "Pen", de: "Stift", zh: "笔", hi: "पेन", es: "Rotulador", ar: "قلم", ru: "Маркер" },
    poster: {
      en: "With a wipe-off pen on photo paper or an acrylic frame.",
      de: "Mit abwaschbarem Stift auf Fotopapier oder Acrylrahmen.",
      zh: "用可擦笔在相纸或亚克力相框上画。",
      hi: "धुल जाने वाले पेन से फ़ोटो पेपर या ऐक्रिलिक फ़्रेम पर।",
      es: "Con un rotulador borrable sobre papel fotográfico o un marco de metacrilato.",
      ar: "بقلم قابل للمسح على ورق الصور أو إطار أكريليك.",
      ru: "Смываемым маркером на фотобумаге или в акриловой рамке.",
    },
    paper: {
      en: "Laminate the sheet, cross off with a whiteboard marker, wipe clean.",
      de: "Blatt laminieren, mit Whiteboard-Stift ankreuzen, abwischen.",
      zh: "把纸过塑，用白板笔打叉，再擦掉。",
      hi: "शीट लैमिनेट करें, व्हाइटबोर्ड मार्कर से क्रॉस लगाएँ, पोंछ दें।",
      es: "Plastifique la hoja, tache con rotulador de pizarra y borre.",
      ar: "غلّفوا الورقة، ضعوا علامات بقلم سبورة، ثم امسحوها.",
      ru: "Заламинируйте лист, отмечайте маркером для доски, стирайте.",
    },
  },
  arrow: {
    title: {
      en: "An arrow for the current card",
      de: "Ein Pfeil für das, was dran ist",
      zh: "用箭头指出现在做什么",
      hi: "अभी क्या है, उसके लिए एक तीर",
      es: "Una flecha para lo que toca",
      ar: "سهم لما حان دوره",
      ru: "Стрелка для того, что сейчас",
    },
    poster: {
      en: "Cut one from the A4 page of arrows; move it with tape, or use a clothespin.",
      de: "Einen vom A4-Blatt ausschneiden, mit Klebeband weiterschieben – oder eine Wäscheklammer.",
      zh: "从箭头页上剪一个，用胶带往前移——或用晾衣夹。",
      hi: "तीरों वाले पन्ने से एक काटें, टेप से आगे खिसकाएँ – या कपड़े की चिमटी।",
      es: "Recorte una de la hoja de flechas y muévala con cinta, o use una pinza.",
      ar: "قصّوا سهمًا من ورقة الأسهم وحرّكوه بشريط لاصق – أو بملقط غسيل.",
      ru: "Вырежьте стрелку с листа стрелок и передвигайте на скотче – или прищепка.",
    },
    paper: {
      en: "Cut it out and move it on with tape.",
      de: "Ausschneiden und mit Klebeband weiterschieben.",
      zh: "剪下来，用胶带往前移。",
      hi: "काटें और टेप से आगे खिसकाएँ।",
      es: "Recórtela y muévala con cinta.",
      ar: "قصّوه وحرّكوه بشريط لاصق.",
      ru: "Вырежьте и передвигайте на скотче.",
    },
  },
  // User request, 3 December 2026: the card itself moves along instead of an arrow.
  field: {
    title: {
      en: "A “Now” field for the card",
      de: "Ein Jetzt-Feld für die Karte",
      zh: "放卡片的“现在”格",
      hi: "कार्ड के लिए “अभी” वाला खाना",
      es: "Un recuadro «Ahora» para la tarjeta",
      ar: "خانة «الآن» للبطاقة",
      ru: "Поле «Сейчас» для карточки",
    },
    poster: NOW_FIELD,
    paper: NOW_FIELD,
  },
  velcro: {
    title: { en: "Velcro dots", de: "Klettpunkte", zh: "魔术贴圆点", hi: "वेल्क्रो डॉट", es: "Puntos de velcro", ar: "نقاط فيلكرو", ru: "Липучки" },
    poster: {
      en: "One on each card’s back, its partner on the chart.",
      de: "Einer hinten auf jede Karte, das Gegenstück auf die Tafel.",
      zh: "每张卡片背面一个，另一半贴在表上。",
      hi: "हर कार्ड के पीछे एक, उसका जोड़ीदार चार्ट पर।",
      es: "Uno detrás de cada tarjeta y su pareja en la tabla.",
      ar: "واحدة خلف كل بطاقة ونظيرتها على اللوحة.",
      ru: "Одна на обороте карточки, ответная – на таблице.",
    },
    paper: {
      en: "One on each card’s back, its partner on the chart.",
      de: "Einer hinten auf jede Karte, das Gegenstück auf die Tafel.",
      zh: "每张卡片背面一个，另一半贴在表上。",
      hi: "हर कार्ड के पीछे एक, उसका जोड़ीदार चार्ट पर।",
      es: "Uno detrás de cada tarjeta y su pareja en la tabla.",
      ar: "واحدة خلف كل بطاقة ونظيرتها على اللوحة.",
      ru: "Одна на обороте карточки, ответная – на таблице.",
    },
  },
};

/** The guide's heading, and the stepper's word for its step. */
export const GUIDE: EnglishFirst = { en: "Guide", de: "Anleitung", zh: "说明", hi: "गाइड", es: "Guía", ar: "دليل", ru: "Инструкция" };

/** What the guide follows: the choices of the print's steps. */
export interface GuideFor {
  /** What the sheet goes on. */
  medium: PrintMedium;
  /** What the cards to swap go on; missing: no cards to swap. */
  cards?: CardsMedium;
  /** Something is printed on A4 at home: the sheet, paper cards, the poster's arrows or a ritual's words. */
  a4: boolean;
  /** The ideas picked at the step „Drucken“, only those the chart can have. */
  extras: PrintExtra[];
  /** The photo prints' size, as shops write it, and each card's in cm (missing where cards differ, like a board's stars and tasks). */
  photo?: { size: string; inches: string; cm?: string };
}

/** The guide's button that shows where every chart made is found again: the page lights the world „Alle Pläne“ at its top left. */
export interface FindList {
  /** It glows right now. */
  lit: boolean;
  onFind: () => void;
}

/** What each idea needs from a shop, searched for at the store of the visitor's country (`shopLinks`). */
const SHOP: Partial<Record<PrintExtra, ReactNode>> = { velcro: <VelcroLink />, stickers: <StickerLink />, crosses: <MarkerLink /> };

/** „Jede Karte ist 4,5 cm groß.“ */
const CARD_CM: EnglishFirst<(cm: string) => string> = {
  en: (cm) => `Each card is ${cm} cm.`,
  de: (cm) => `Jede Karte ist ${cm} cm groß.`,
  zh: (cm) => `每张卡片 ${cm} 厘米。`,
  hi: (cm) => `हर कार्ड ${cm} सेमी का है।`,
  es: (cm) => `Cada tarjeta mide ${cm} cm.`,
  ar: (cm) => `كل بطاقة ${cm} سم.`,
  ru: (cm) => `Каждая карточка ${cm} см.`,
};

/** „Wie Urlaubsfotos: 10 × 15 cm, matt.“ */
const LIKE_PHOTOS: EnglishFirst<(size: string, inches: string) => string> = {
  en: (size, inches) => `Like vacation photos: ${inches} (${size}), matte.`,
  de: (size) => `Wie Urlaubsfotos: ${size}, matt.`,
  zh: (size, inches) => `像普通照片一样：${size}（${inches}），哑光。`,
  hi: (size, inches) => `छुट्टियों की फ़ोटो की तरह: ${size} (${inches}), मैट।`,
  es: (size, inches) => `Como fotos de vacaciones: ${size} (${inches}), mate.`,
  ar: (size, inches) => `مثل صور العطلة: ${size} (${inches})، مطفأ.`,
  ru: (size, inches) => `Как фото из отпуска: ${size} (${inches}), матовые.`,
};

/**
 * The guide: save or share, order the poster and the photos, print at home, cut out, then each idea picked, and last
 * what keeps little ones safe – each step only where the choices made need it. Under it a button that shows where the
 * chart is found again (`list`; user request, 17 December 2026: „einen Button …, der, wenn man ihn drückt, den Button
 * oben links auf der Seite der ‚Liste‘ von Plänen aufleuchten lässt“).
 */
export function PrintGuide({ medium, cards, a4, extras, photo, list }: GuideFor & { list?: FindList }) {
  const t = useT();
  const poster = medium === "poster";
  const has = (extra: PrintExtra) => extras.includes(extra);
  const steps: { id: string; title: string; text: string; more?: ReactNode }[] = [];
  if (poster || cards === "photo")
    steps.push({
      id: "save",
      title: t({
        en: "Save or share",
        de: "Speichern oder teilen",
        zh: "保存或分享",
        hi: "सेव या शेयर करें",
        es: "Guarde o comparta",
        ar: "احفظوا أو شاركوا",
        ru: "Сохраните или отправьте",
      }),
      text: t({
        en: "In the step “Print”, tap “Save” or “Share” on each picture.",
        de: "Im Schritt „Drucken“ bei jedem Bild auf „Speichern“ oder „Teilen“ tippen.",
        zh: "在“打印”这一步，点每张图片上的“保存”或“分享”。",
        hi: "“प्रिंट” वाले चरण में हर तस्वीर पर “सेव करें” या “शेयर करें” दबाएँ।",
        es: "En el paso «Imprimir», toque «Guardar» o «Compartir» en cada imagen.",
        ar: "في خطوة «الطباعة» اضغطوا «حفظ» أو «مشاركة» على كل صورة.",
        ru: "На шаге «Печать» нажмите «Сохранить» или «Поделиться» у каждой картинки.",
      }),
    });
  if (poster)
    steps.push({
      id: "poster",
      title: t({
        en: "Order the poster",
        de: "Poster bestellen",
        zh: "订购海报",
        hi: "पोस्टर ऑर्डर करें",
        es: "Pida el póster",
        ar: "اطلبوا الملصق",
        ru: "Закажите постер",
      }),
      text: [
        t({
          en: "Matte, “whole picture”, no border.",
          de: "Matt, „ganzes Bild“, ohne Rand.",
          zh: "哑光、“完整图片”、无边框。",
          hi: "मैट, “पूरी तस्वीर”, बिना किनारे।",
          es: "Mate, «imagen completa», sin borde.",
          ar: "مطفأ، «الصورة كاملة»، بلا حافة.",
          ru: "Матовый, «изображение целиком», без полей.",
        }),
        has("crosses") &&
          t({
            en: "For crosses, order it on acrylic.",
            de: "Für Kreuze auf Acryl bestellen.",
            zh: "要打叉的话，请订购亚克力版。",
            hi: "क्रॉस के लिए ऐक्रिलिक पर ऑर्डर करें।",
            es: "Para las cruces, pídalo en metacrilato.",
            ar: "للعلامات اطلبوه على الأكريليك.",
            ru: "Для крестиков закажите на акриле.",
          }),
      ]
        .filter(Boolean)
        .join(" "),
    });
  if (cards === "photo" && photo)
    steps.push({
      id: "photos",
      title: t({
        en: "Order the picture cards",
        de: "Bildkarten bestellen",
        zh: "冲印图片卡",
        hi: "तस्वीर कार्ड प्रिंट कराएँ",
        es: "Pida las tarjetas",
        ar: "اطلبوا بطاقات الصور",
        ru: "Закажите карточки",
      }),
      text: t(LIKE_PHOTOS)(photo.size, photo.inches),
    });
  if (a4)
    steps.push({
      id: "home",
      title: t({
        en: "Print at home",
        de: "Zu Hause drucken",
        zh: "在家打印",
        hi: "घर पर प्रिंट करें",
        es: "Imprima en casa",
        ar: "اطبعوا في البيت",
        ru: "Распечатайте дома",
      }),
      text: t({
        en: "In the step “Print”, tap “Print now”, on A4.",
        de: "Im Schritt „Drucken“ auf „Jetzt drucken“ tippen, A4.",
        zh: "在“打印”这一步点“立即打印”，用 A4 纸。",
        hi: "“प्रिंट” वाले चरण में “अभी प्रिंट करें” दबाएँ, A4 पर।",
        es: "En el paso «Imprimir», toque «Imprimir ahora», en A4.",
        ar: "في خطوة «الطباعة» اضغطوا «الطباعة الآن»، على ورق A4.",
        ru: "На шаге «Печать» нажмите «Печатать», на А4.",
      }),
    });
  if (cards)
    steps.push({
      id: "cut",
      title: t({ en: "Cut them out", de: "Zuschneiden", zh: "裁剪", hi: "काटें", es: "Recortar", ar: "القص", ru: "Разрежьте" }),
      text:
        cards === "photo"
          ? [
              t({
                en: "Only along the dashed lines, then round off the corners.",
                de: "Nur entlang der gestrichelten Linien, dann die Ecken abrunden.",
                zh: "只沿虚线裁开，再把角修圆。",
                hi: "सिर्फ़ टूटी हुई लाइनों पर काटें, फिर कोने गोल करें।",
                es: "Solo por las líneas discontinuas; luego redondee las esquinas.",
                ar: "على الخطوط المتقطعة فقط، ثم دوّروا الزوايا.",
                ru: "Только по пунктиру, затем закруглите уголки.",
              }),
              photo?.cm && t(CARD_CM)(photo.cm),
            ]
              .filter(Boolean)
              .join(" ")
          : t({
              en: "Cut the cards out along their lines.",
              de: "Die Karten an ihren Linien ausschneiden.",
              zh: "沿线剪下卡片。",
              hi: "कार्ड उनकी लाइनों पर काटें।",
              es: "Recorte las tarjetas por sus líneas.",
              ar: "قصّوا البطاقات على خطوطها.",
              ru: "Вырежьте карточки по линиям.",
            }),
    });
  for (const extra of ["velcro", "field", "arrow", "stickers", "crosses"] as const) {
    if (!has(extra)) continue;
    const words = EXTRA_WORDS[extra];
    steps.push({
      id: extra,
      title: t(words.title),
      text: t(poster ? words.poster : words.paper),
      more: SHOP[extra],
    });
  }
  steps.push({
    id: "safe",
    title: t({
      en: "Safe for little ones",
      de: "Sicher für Kleine",
      zh: "对小宝宝安全",
      hi: "छोटों के लिए सुरक्षित",
      es: "Seguro para los pequeños",
      ar: "آمن للصغار",
      ru: "Безопасно для малышей",
    }),
    text: t({
      en: "No small magnets. Check now and then that nothing is loose – small parts don’t belong in the mouth.",
      de: "Keine kleinen Magnete. Ab und zu nachsehen, ob etwas lose ist: Kleine Teile gehören nicht in den Mund.",
      zh: "不要用小磁铁。时不时检查有没有松动：小零件不能放进嘴里。",
      hi: "छोटे चुंबक नहीं। बीच-बीच में देखें कि कुछ ढीला तो नहीं: छोटी चीज़ें मुँह में नहीं जानी चाहिए।",
      es: "Nada de imanes pequeños. Compruebe de vez en cuando que nada se suelte: las piezas pequeñas no van a la boca.",
      ar: "لا مغناطيسات صغيرة. تفقّدوا من حين لآخر أن لا شيء مرتخٍ: القطع الصغيرة لا مكان لها في الفم.",
      ru: "Никаких маленьких магнитов. Время от времени проверяйте, не отклеилось ли что-то: мелким деталям не место во рту.",
    }),
  });
  return (
    <section className="settings rw-print-panel">
      <section className="rw-poster-guide" data-guide>
        <h3>{t(GUIDE)}</h3>
        <ol>
          {steps.map((step, i) => (
            <li key={step.id} data-step={step.id}>
              <span className="rw-poster-guide-number" aria-hidden>
                {i + 1}
              </span>
              <div>
                <strong>{step.title}</strong>
                <span>
                  {step.text}
                  {step.more}
                </span>
              </div>
            </li>
          ))}
        </ol>
      </section>
      {list && (
        <div className="rw-guide-list">
          <button type="button" className="rw-guide-list-button" onClick={list.onFind}>
            <ListIcon />
            {t({
              en: "Where do I find my charts again?",
              de: "Wo finde ich meine Pläne wieder?",
              zh: "以后在哪里找到我做的表？",
              hi: "मेरी योजनाएँ फिर कहाँ मिलेंगी?",
              es: "¿Dónde vuelvo a encontrar mis planes?",
              ar: "أين أجد خططي من جديد؟",
              ru: "Где потом найти мои планы?",
            })}
          </button>
          <span role="status">
            {list.lit &&
              t({
                en: "At the top left, next to the ✕: the glowing list has all your charts.",
                de: "Oben links neben dem ✕: In der leuchtenden Liste stehen alle Ihre Pläne.",
                zh: "左上角 ✕ 旁边：发光的列表里有您做的所有表。",
                hi: "ऊपर बाईं ओर ✕ के पास: चमकती सूची में आपकी सभी योजनाएँ हैं।",
                es: "Arriba a la izquierda, junto a la ✕: en la lista iluminada están todos sus planes.",
                ar: "في أعلى اليسار بجانب ✕: في القائمة المضيئة كل خططكم.",
                ru: "Вверху слева, рядом с ✕: в светящемся списке – все ваши планы.",
              })}
          </span>
        </div>
      )}
    </section>
  );
}
