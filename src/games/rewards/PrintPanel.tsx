import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from "react";
import { PrintRoot } from "@/components/PrintRoot";
import { Choice, Toggle } from "@/components/SettingControls";
import { type EnglishFirst, type Localized, useT } from "@/lib/language";
import { type Board, fourWeeks, NO_LINKED } from "./board";
import { BoardSheet, type SheetLook, useRewardLabel, useTaskLabel } from "./BoardSheet";
import { MARK_BY_ID, MARKS, THEME_BY_ID, type Theme, THEMES } from "./catalog";
import { usePhotoUrls } from "./ChildPhoto";
import { A4, a4Paper, a4Size, chosenPosterPaper, type ChartPaper } from "./paperShape";
import { LEAST_CARD_MM, MIN_CARD_MM, MIN_STAR_MM, photoFormat, photoLayout } from "./photo";
import { itemPicture, ItemPic, MarkPic, markPicture } from "./pictures";
import { PhotoPrint, usePhotoFacts } from "./PhotoPrint";
import { posterFormatsFor, type PosterUnit } from "./poster";
import { type PosterCompanion, PosterPrint, usePosterUnit } from "./PosterPrint";
import { type FindList, PrintGuide } from "./PrintGuide";
import { extrasFor, GuideNext, MediumStep, PreviewMark, PrintTips, type PrintStep, WayStep, type WherePick, WhereRow } from "./PrintSteps";
import { type PrintTab, PrintTabs } from "./PrintTabs";
import { defaultExtras, type PrintOptions, type PrintWay, withOneMark } from "./settings";
import { StickerLink, VelcroLink } from "./shopLinks";

/** Print options both panels share. */
export const PRINT_WORDS = {
  page: { de: "Seite (A4)", en: "Page (A4)", zh: "页面（A4）", hi: "पेज (A4)", es: "Página (A4)", ar: "الصفحة (A4)", ru: "Страница (A4)" },
  auto: { de: "Passend", en: "Automatic", zh: "自动", hi: "अपने-आप", es: "Automática", ar: "تلقائي", ru: "Автоматически" },
  landscape: { de: "Quer", en: "Landscape", zh: "横向", hi: "आड़ा", es: "Horizontal", ar: "أفقي", ru: "Альбомная" },
  portrait: { de: "Hochkant", en: "Portrait", zh: "纵向", hi: "खड़ा", es: "Vertical", ar: "عمودي", ru: "Книжная" },
  ink: { de: "Druck", en: "Print", zh: "打印", hi: "प्रिंट", es: "Impresión", ar: "الطباعة", ru: "Печать" },
  color: { de: "🎨 In Farbe", en: "🎨 In color", zh: "🎨 彩色", hi: "🎨 रंगीन", es: "🎨 En color", ar: "🎨 بالألوان", ru: "🎨 В цвете" },
  colorIn: {
    de: "🖍️ Schwarz-weiß zum Ausmalen – spart Tinte",
    en: "🖍️ Black and white to color in – saves ink",
    zh: "🖍️ 黑白涂色版——省墨",
    hi: "🖍️ रंग भरने के लिए काला-सफ़ेद – स्याही बचती है",
    es: "🖍️ En blanco y negro para colorear: ahorra tinta",
    ar: "🖍️ بالأبيض والأسود للتلوين – يوفّر الحبر",
    ru: "🖍️ Чёрно-белая раскраска – экономит краску",
  },
  now: { de: "Jetzt drucken", en: "Print now", zh: "立即打印", hi: "अभी प्रिंट करें", es: "Imprimir ahora", ar: "الطباعة الآن", ru: "Печатать" },
} satisfies Record<string, Localized>;

/**
 * Colour or black and white, as two choices side by side rather than a switch: the black-and-white print is no grey copy
 * but every picture's twin drawn to colour in, so it is named for what it gives (user feedback, November 2026).
 */
export function InkChoice({ color, onChange }: { color: boolean; onChange: (color: boolean) => void }) {
  const t = useT();
  return (
    <Choice
      label={t(PRINT_WORDS.ink)}
      value={color ? "color" : "lines"}
      onChange={(value) => onChange(value === "color")}
      options={[
        { value: "color", label: t(PRINT_WORDS.color) },
        { value: "lines", label: t(PRINT_WORDS.colorIn) },
      ]}
    />
  );
}

/** A board's way: the one chosen, else cut-outs where an older choice asked for stickers or cards, else fixed. */
export const boardWay = (options: PrintOptions): PrintWay => options.way ?? (options.stickers || options.cards ? "cards" : "fixed");

/** The look of a board on a poster: always in colour (a photo service prints colour), fields to colour in as chosen. */
const posterLook = (options: PrintOptions): SheetLook => ({ print: true, color: true, colorIn: options.colorIn });

/** A board as it stands on a poster, laid out for the box it gets. */
export const boardPosterSheet = (board: Board, day: Date, options: PrintOptions) => (aspect: number) => (
  <BoardSheet board={board} stars={undefined} linked={NO_LINKED} today={day} look={posterLook(options)} aspect={aspect} />
);

/** CSS pixels per millimetre, to scale the preview. */
const PX_PER_MM = 96 / 25.4;
/** Marks on the cut-out page: a full page (7 × 5 of 34 mm either way round), enough for a few weeks. */
const STICKERS_PER_PAGE = 35;

/** The page's orientation: the grown-up's choice, or what suits the kind of board. */
export const orientationOf = (board: Board, options: PrintOptions): "landscape" | "portrait" =>
  options.orientation !== "auto" ? options.orientation : board.kind === "day" && board.tasks.length <= 2 ? "portrait" : "landscape";

/** The poster sizes a board may have. */
const boardFormats = (board: Board, unit: PosterUnit) => posterFormatsFor({ kind: "board", view: board.kind, parts: 1, cards: 0 }, unit);

/** The paper a board is printed on with these options: the poster (the default) or A4 – its shape while it is made, too. */
export const boardPaper = (board: Board, options: PrintOptions, unit: PosterUnit, others: readonly { id: string }[] = []): ChartPaper =>
  (options.medium ?? "poster") === "a4"
    ? a4Paper("board", orientationOf(board, options))
    : chosenPosterPaper(boardFormats(board, unit), options.poster ?? {}, others);

/** The question where a board's stars and cards to cut out are printed, in the step „Wo drucken?“. */
const BOARD_CARDS_ON: EnglishFirst = {
  en: "Where are the stars and cards printed?",
  de: "Wo werden Sterne und Karten gedruckt?",
  zh: "星星和卡片在哪里打印？",
  hi: "सितारे और कार्ड कहाँ प्रिंट हों?",
  es: "¿Dónde se imprimen las estrellas y las tarjetas?",
  ar: "أين تُطبع النجوم والبطاقات؟",
  ru: "Где печатать звёзды и карточки?",
};

/**
 * Printing a board, as the steps after „Drucken oder am Bildschirm?“ (user requests, 3 and 5 December 2026): „way“ –
 * the stars and cards fixed on the sheet or to cut out and swap; „medium“ – where it is printed: at home on A4 or as a
 * photo poster at a service of one's choice, the cut-outs alike; „print“ – only what was chosen, with the print as it
 * comes, each with its button: over it the ideas to pick (`PrintTips`, Velcro only for cards to swap), then the photo
 * prints, then the chart; „guide“ – what to do with it, following those choices (`PrintGuide`). The A4 pages go into a layer at the
 * end of <body> that only shows when printing (`PrintRoot`), so the browser prints exactly them and
 * nothing of the app – straight from the browser, offline too, no PDF.
 */
export function PrintPanel({
  board,
  options: chosen,
  companions,
  step,
  where,
  onAnswered,
  onChange,
  list,
}: {
  board: Board;
  options: PrintOptions;
  /** The other charts that may share the big poster with it (T-39). */
  companions: PosterCompanion[];
  /** The wizard's step shown, or „where“: only the question where the sheet is printed, asked under „Drucken“. */
  step: PrintStep | "where";
  /** Under „Drucken“: whether „Am Bildschirm“ beside it is picked instead, and telling it when one of these is picked. */
  where?: WherePick;
  /** On to the next step: a second tap on the picked card of every question (the stepper's „Weiter“ goes on too). */
  onAnswered?: () => void;
  onChange: (patch: Partial<PrintOptions>) => void;
  /** The guide's way to show where every chart made is found again. */
  list?: FindList;
}) {
  const t = useT();
  const taskLabel = useTaskLabel();
  const rewardLabel = useRewardLabel();
  const way = boardWay(chosen);
  const medium = chosen.medium ?? "poster";
  const cardsOn = chosen.cardsOn ?? "a4";
  // Fixed: nothing to cut out, whatever was ticked on the other way.
  const options = way === "fixed" ? { ...chosen, stickers: false, cards: false } : chosen;
  // The A4 pages print the sheet only where it goes on A4, the cut-outs only where they go on paper.
  const onPaper = way === "cards" && cardsOn === "a4";
  const paperOptions = onPaper ? options : { ...options, stickers: false, cards: false };
  const orientation = orientationOf(board, options);
  const look: SheetLook = { print: true, color: options.color, colorIn: options.colorIn };
  const pages = <PrintPages board={board} options={paperOptions} look={look} orientation={orientation} sheet={medium === "a4"} />;
  const theme = THEME_BY_ID.get(board.theme) ?? THEMES[0];
  const mark = MARK_BY_ID.get(board.mark) ?? MARKS[0];
  const stars = photoLayout(photoFormat(options.photo), MIN_STAR_MM);
  const unit = usePosterUnit();
  const formats = boardFormats(board, unit);
  const photos = usePhotoUrls(board.tasks.flatMap((task) => (task.photo ? [task.photo] : [])));
  // The ideas a board can have (no arrow), and those picked.
  const can = { cards: way === "cards", arrow: false };
  const extras = withOneMark((chosen.extras ?? defaultExtras(can)).filter((e) => extrasFor(can).includes(e)));
  // Stars and task cards differ in size on their photos: the guide names only the photo size.
  const { size, inches } = usePhotoFacts(options.photo);

  // The questions come one by one, the print as it comes out only at their end (user request, 5 December 2026).
  if (step === "way")
    return (
      <WayStep
        way={way}
        // Swappable with nothing to cut out ticked yet: the stars and the cards both come.
        onWay={(next) => onChange(next === "cards" && !chosen.stickers && !chosen.cards ? { way: next, stickers: true, cards: true } : { way: next })}
        onNext={onAnswered}
      />
    );
  if (step === "where")
    return (
      <WhereRow
        medium={where?.off ? undefined : chosen.medium}
        onMedium={(next) => {
          where?.onPick();
          onChange({ medium: next });
        }}
        onNext={onAnswered}
      />
    );
  if (step === "medium")
    return <MediumStep cardsTitle={t(BOARD_CARDS_ON)} cardsOn={cardsOn} onCardsOn={(next) => onChange({ cardsOn: next })} onNext={onAnswered} />;

  if (step === "guide")
    return (
      <PrintGuide
        medium={medium}
        cards={way === "cards" ? cardsOn : undefined}
        a4={medium === "a4" || onPaper}
        extras={extras}
        photo={{ size, inches }}
        list={list}
      />
    );

  const poster = (
    <PosterPrint
      formats={formats}
      theme={theme}
      name={t({
        en: "reward-chart-poster",
        de: "belohnungstafel-poster",
        zh: "奖励表-海报",
        hi: "इनाम-चार्ट-पोस्टर",
        es: "tabla-de-premios-poster",
        ar: "لوحة-المكافآت-ملصق",
        ru: "таблица-наград-постер",
      })}
      sheet={boardPosterSheet(board, new Date(), options)}
      companions={companions}
      options={options.poster ?? {}}
      onChange={(patch) => onChange({ poster: { ...options.poster, ...patch } })}
    />
  );
  // The cards, the stars, the poster and the A4 pages as tabs side by side (user request, 7 December 2026); the cards
  // before the chart itself („Bildkarten vor dem eigentlichen Planer“).
  const tabs: PrintTab[] = [
    ...(way === "cards" && cardsOn === "photo"
      ? [
          {
            id: "cards" as const,
            content: (
              <PhotoPrint
                note={t({
                  en: "Every task and the reward as a card: with Velcro they hang beside the chart and are swapped whenever something else counts.",
                  de: "Jede Aufgabe und die Belohnung als Karte: mit Klett hängen sie neben der Tafel und werden getauscht, wann immer etwas anderes zählt.",
                  zh: "每个任务和奖励各一张卡片：用魔术贴挂在奖励表旁边，想换的时候随时换。",
                  hi: "हर काम और इनाम एक कार्ड के रूप में: वेल्क्रो से वे चार्ट के पास टँगते हैं और जब भी कुछ और गिनना हो, बदल दिए जाते हैं।",
                  es: "Cada tarea y el premio como tarjeta: con velcro cuelgan junto a la tabla y se cambian cuando cuenta otra cosa.",
                  ar: "كل مهمة والمكافأة كبطاقة: تُعلّق بالفيلكرو بجانب اللوحة وتُبدّل كلما صار شيء آخر هو المهم.",
                  ru: "Каждое задание и награда – карточкой: на липучках они висят рядом с таблицей и меняются, когда важно другое.",
                })}
                cards={[
                  ...board.tasks.map((task) => {
                    const own = task.photo ? photos.get(task.photo) : undefined;
                    return { emoji: task.emoji, picture: own ?? itemPicture(task, "task"), ...(own ? { photo: true } : {}), label: taskLabel(task) };
                  }),
                  ...(board.reward ? [{ emoji: board.reward.emoji, picture: itemPicture(board.reward, "reward"), label: rewardLabel(board.reward) }] : []),
                ]}
                min={MIN_CARD_MM}
                least={LEAST_CARD_MM}
                theme={theme}
                name={t({
                  en: "reward-chart-cards",
                  de: "belohnungstafel-karten",
                  zh: "奖励表-卡片",
                  hi: "इनाम-चार्ट-कार्ड",
                  es: "tabla-de-premios-tarjetas",
                  ar: "لوحة-المكافآت-بطاقات",
                  ru: "таблица-наград-карточки",
                })}
                format={options.photo}
                onFormat={(photo) => onChange({ photo })}
              />
            ),
          },
          {
            id: "stars" as const,
            content: (
              <PhotoPrint
                note={t({
                  de: "Ein Foto voller Zeichen der Tafel: ausgeschnitten und mit Klettpunkten bekommt Ihr Kind jeden Stern zum Selbst-Ankletten, und die Tafel hält viele Wochen.",
                  en: "A photo full of the chart’s marks: cut out and with Velcro dots, every star is one your child can stick on, and the chart lasts many weeks.",
                  zh: "一张印满奖励表标记的照片：剪开并贴上魔术贴后，孩子可以自己贴上每一颗星星，奖励表能用好几周。",
                  hi: "चार्ट के निशानों से भरी एक फ़ोटो: काटकर वेल्क्रो डॉट लगाने पर हर सितारा बच्चा खुद चिपका सकता है, और चार्ट कई हफ़्ते चलता है।",
                  es: "Una foto llena de las marcas de la tabla: recortadas y con puntos de velcro, su peque puede pegar cada estrella, y la tabla dura muchas semanas.",
                  ar: "صورة مليئة بعلامات اللوحة: بعد قصّها وإضافة نقاط الفيلكرو يستطيع طفلكم تثبيت كل نجمة بنفسه، وتدوم اللوحة أسابيع كثيرة.",
                  ru: "Фото, полное значков таблицы: вырезанные и с липучками, каждую звезду ребёнок сможет прикрепить сам, а таблица прослужит много недель.",
                })}
                cards={Array.from({ length: stars.cols * stars.rows }, () => ({ emoji: mark.emoji, picture: markPicture(mark) }))}
                min={MIN_STAR_MM}
                theme={theme}
                name={t({
                  de: "belohnungstafel-sterne",
                  en: "reward-chart-stars",
                  zh: "奖励表-星星",
                  hi: "इनाम-चार्ट-सितारे",
                  es: "tabla-de-premios-estrellas",
                  ar: "لوحة-المكافآت-نجوم",
                  ru: "таблица-наград-звёзды",
                })}
                format={options.photo}
                onFormat={(photo) => onChange({ photo })}
              />
            ),
          },
        ]
      : []),
    ...(medium === "poster" ? [{ id: "poster" as const, content: poster }] : []),
    ...(medium === "a4" || onPaper
      ? [
          {
            id: "a4" as const,
            content: (
              <>
                <div className="settings-group rw-untitled">
                  <Choice
                    label={t(PRINT_WORDS.page)}
                    value={options.orientation}
                    onChange={(value) => onChange({ orientation: value })}
                    options={[
                      { value: "auto", label: t(PRINT_WORDS.auto) },
                      { value: "landscape", label: t(PRINT_WORDS.landscape) },
                      { value: "portrait", label: t(PRINT_WORDS.portrait) },
                    ]}
                  />
                  {medium === "a4" && board.kind === "month" && !fourWeeks(board) && (
                    <Choice
                      label={t({ de: "Monat", en: "Month", zh: "月份", hi: "महीना", es: "Mes", ar: "الشهر", ru: "Месяц" })}
                      value={options.nextMonth ? "next" : "this"}
                      onChange={(value) => onChange({ nextMonth: value === "next" })}
                      options={[
                        { value: "this", label: t({ de: "Dieser", en: "This one", zh: "本月", hi: "यही", es: "Este", ar: "هذا الشهر", ru: "Этот" }) },
                        {
                          value: "next",
                          label: t({ de: "Nächster", en: "Next", zh: "下个月", hi: "अगला", es: "El próximo", ar: "الشهر القادم", ru: "Следующий" }),
                        },
                      ]}
                    />
                  )}
                  <InkChoice color={options.color} onChange={(color) => onChange({ color })} />
                  {medium === "a4" && (
                    <Toggle
                      label={t({
                        de: "Felder zum Ausmalen (statt leerer Kreise zum Bekleben)",
                        en: "Fields to color in (instead of empty circles for stickers)",
                        zh: "可涂色的格子（代替贴贴纸的空圆圈）",
                        hi: "रंग भरने वाले खाने (स्टिकर के लिए खाली गोलों की जगह)",
                        es: "Casillas para colorear (en vez de círculos vacíos para pegatinas)",
                        ar: "خانات للتلوين (بدل دوائر فارغة للملصقات)",
                        ru: "Клеточки для раскрашивания (вместо пустых кружков для наклеек)",
                      })}
                      checked={options.colorIn}
                      onChange={(colorIn) => onChange({ colorIn })}
                    />
                  )}
                  {onPaper && (
                    <Toggle
                      label={t({
                        de: "Sterne zum Ausschneiden und Aufkleben",
                        en: "Stars to cut out and stick on",
                        zh: "可剪下粘贴的星星",
                        hi: "काटकर चिपकाने के लिए सितारे",
                        es: "Estrellas para recortar y pegar",
                        ar: "نجوم للقص واللصق",
                        ru: "Звёзды, чтобы вырезать и наклеить",
                      })}
                      checked={options.stickers}
                      onChange={(stickers) => onChange({ stickers })}
                    />
                  )}
                  {onPaper && (
                    <Toggle
                      label={t({
                        de: "Aufgaben und Belohnung als Bildkarten zum Ausschneiden",
                        en: "Tasks and reward as picture cards to cut out",
                        zh: "任务和奖励的图片卡，可剪下",
                        hi: "काम और इनाम काटने वाले तस्वीर कार्ड के रूप में",
                        es: "Tareas y premio como tarjetas con imágenes para recortar",
                        ar: "المهام والمكافأة كبطاقات صور للقص",
                        ru: "Задания и награда карточками с картинками для вырезания",
                      })}
                      checked={!!options.cards}
                      onChange={(cards) => onChange({ cards })}
                    />
                  )}
                  <p className="setting-note">
                    {medium === "a4" &&
                      t({
                        de: "Gedruckt wird die Tafel leer – die Sterne kommen mit Aufklebern, Stempeln oder Buntstiften darauf. Laminiert (oder in einer Klarsichthülle) hält sie mit abwischbarem Stift viele Wochen.",
                        en: "The chart prints empty – the stars go on with stickers, stamps or crayons. Laminated (or in a clear sleeve) and used with a wipe-off marker, it lasts many weeks.",
                        zh: "奖励表打印出来是空的——星星用贴纸、印章或彩色笔加上去。过塑（或放进透明文件套）后用可擦笔，能用好几周。",
                        hi: "चार्ट खाली छपता है – सितारे स्टिकर, ठप्पे या रंगीन पेंसिल से लगते हैं। लैमिनेट करके (या प्लास्टिक कवर में रखकर) मिटने वाले पेन के साथ यह कई हफ़्ते चलता है।",
                        es: "La tabla se imprime vacía: las estrellas se ponen con pegatinas, sellos o lápices de colores. Plastificada (o en una funda transparente) y con un rotulador borrable, dura muchas semanas.",
                        ar: "تُطبع اللوحة فارغة – وتُضاف النجوم بالملصقات أو الأختام أو الأقلام الملونة. إذا غُلّفت (أو وُضعت في غلاف شفاف) واستُخدم قلم قابل للمسح، تدوم أسابيع كثيرة.",
                        ru: "Таблица печатается пустой – звёзды появляются с наклейками, штампами или карандашами. В ламинате (или в прозрачном файле) и со стираемым маркером она прослужит много недель.",
                      })}
                    {medium === "a4" && <StickerLink />}
                    {onPaper && options.cards && (
                      <>
                        {` ${t(BOARD_CARDS_NOTE)}`}
                        <VelcroLink />
                      </>
                    )}
                  </p>
                  <button type="button" className="rw-print-button" onClick={() => window.print()}>
                    🖨️ {t(PRINT_WORDS.now)}
                  </button>
                </div>
                <Preview orientation={orientation}>{pages}</Preview>
              </>
            ),
          },
        ]
      : []),
  ];
  return (
    <section className="settings rw-print-panel">
      {/* What the photo service offers and how the chart is used decide the choices below: first (user request, 7 December 2026). */}
      <PrintTips poster={medium === "poster"} {...can} picked={extras} onPick={(next) => onChange({ extras: next })} />
      <PrintTabs tabs={tabs} />
      {onAnswered && <GuideNext onClick={onAnswered} />}
      <PrintRoot className="rw-print-root">{pages}</PrintRoot>
    </section>
  );
}

/** What a board's picture cards are for and how they last. */
const BOARD_CARDS_NOTE: Localized = {
  de: "Die Bildkarten zeigen, wofür es Sterne gibt: laminiert und mit Klettpunkten (keine kleinen Magnete – unter drei Jahren können sie verschluckt werden) hängen sie neben der Tafel und lassen sich tauschen, wann immer etwas anderes zählt.",
  en: "The picture cards show what the stars are for: laminated and with Velcro dots (no small magnets – children under three can swallow them), they hang beside the chart and are swapped whenever something else counts.",
  zh: "图片卡显示做什么能得到星星：过塑后用魔术贴（不要用小磁铁——三岁以下的孩子可能会吞下去）挂在奖励表旁边，想换的时候随时换。",
  hi: "तस्वीर कार्ड दिखाते हैं कि सितारे किस बात के लिए मिलते हैं: लैमिनेट करके वेल्क्रो डॉट से (छोटे चुंबक नहीं – तीन साल से छोटे बच्चे उन्हें निगल सकते हैं) वे चार्ट के पास टँगते हैं और जब भी कुछ और गिनना हो, बदले जा सकते हैं।",
  es: "Las tarjetas con imágenes muestran por qué hay estrellas: plastificadas y con puntos de velcro (nada de imanes pequeños: los menores de tres años pueden tragárselos), cuelgan junto a la tabla y se cambian cuando cuenta otra cosa.",
  ar: "تُظهر بطاقات الصور على ماذا تُمنح النجوم: بعد تغليفها وتثبيتها بنقاط الفيلكرو (لا مغناطيسات صغيرة – قد يبتلعها الأطفال دون الثالثة) تُعلَّق بجانب اللوحة وتُبدّل كلما صار شيء آخر هو المهم.",
  ru: "Карточки с картинками показывают, за что даются звёзды: в ламинате и на липучках (никаких маленьких магнитов – дети до трёх лет могут их проглотить) они висят рядом с таблицей и меняются, когда важно другое.",
};

/** The printed pages: the board, and if wanted the marks and the cards of tasks and reward to cut out. */
function PrintPages({
  board,
  options,
  look,
  orientation,
  sheet,
}: {
  board: Board;
  options: PrintOptions;
  look: SheetLook;
  orientation: "landscape" | "portrait";
  /** Whether the sheet itself is printed: not where it goes on a poster and only the cut-outs come on A4. */
  sheet: boolean;
}) {
  const { width, height } = a4Size(orientation);
  const mark = MARK_BY_ID.get(board.mark) ?? MARKS[0];
  const theme = THEME_BY_ID.get(board.theme) ?? THEMES[0];
  const taskLabel = useTaskLabel();
  const rewardLabel = useRewardLabel();
  const lines = !look.color;
  const cards: CutCard[] = options.cards
    ? [
        ...board.tasks.map((task) => ({ key: task.id, picture: <ItemPic item={task} lines={lines} />, label: taskLabel(task) })),
        ...(board.reward ? [{ key: "reward", picture: <ItemPic item={board.reward} kind="reward" lines={lines} />, label: rewardLabel(board.reward) }] : []),
      ]
    : [];
  // The body of the sheet is roughly the page without heading and goal: what the path of a collecting board fits into.
  const { aspect } = a4Paper("board", orientation);
  const now = new Date();
  // Only a calendar month prints a date of its own: this month's or the next one's (four weeks have none).
  const day = board.kind === "month" && !fourWeeks(board) && options.nextMonth ? new Date(now.getFullYear(), now.getMonth() + 1, 1) : now;
  return (
    <>
      {/* @page can only be set by a stylesheet; this one comes and goes with the panel. */}
      <style>{`@page { size: A4 ${orientation}; margin: 0; }`}</style>
      {sheet && (
        <div className="rw-page" style={{ width: `${width}mm`, height: `${height}mm` }}>
          <BoardSheet board={board} stars={undefined} linked={NO_LINKED} today={day} look={look} aspect={aspect} />
        </div>
      )}
      {options.stickers && (
        <div
          className={`rw-page rw-sticker-page${look.color ? "" : " rw-grey"}`}
          style={{ width: `${width}mm`, height: `${height}mm`, ...(look.color ? { "--rw-main": theme.main } : {}) } as CSSProperties}
        >
          {Array.from({ length: STICKERS_PER_PAGE }, (_, i) => (
            <span key={i} className="rw-sticker">
              <MarkPic mark={mark} />
            </span>
          ))}
        </div>
      )}
      <CutCardPages cards={cards} orientation={orientation} color={look.color} theme={theme} />
    </>
  );
}

/** A picture card on a page to cut out: what it shows and its words below. */
export interface CutCard {
  key: string;
  picture: ReactNode;
  label: string;
}

/** Cards on a page of cards to cut out: 3 × 4 or 4 × 3, each about 6 cm. */
const CARDS_PER_PAGE = 12;

/**
 * Pages of picture cards to cut out for a Velcro board at home (four across on a landscape page, three on a portrait
 * one): a plan's steps, or a board's tasks and reward. The cards touch each other (user request, 7 December 2026: as
 * few cuts as can be), so one cut parts two cards and leaves no white edge on either.
 */
export function CutCardPages({ cards, orientation, color, theme }: { cards: CutCard[]; orientation: "landscape" | "portrait"; color: boolean; theme: Theme }) {
  const landscape = orientation === "landscape";
  const width = landscape ? A4.long : A4.short;
  const height = landscape ? A4.short : A4.long;
  const pages = Array.from({ length: Math.ceil(cards.length / CARDS_PER_PAGE) }, (_, i) => cards.slice(i * CARDS_PER_PAGE, (i + 1) * CARDS_PER_PAGE));
  return pages.map((page, i) => (
    <div
      key={i}
      className={`rw-page rw-card-page${landscape ? " wide" : ""}${color ? "" : " rw-grey"}`}
      style={{ width: `${width}mm`, height: `${height}mm`, ...(color ? { "--rw-main": theme.main, "--rw-paper": theme.paper } : {}) } as CSSProperties}
    >
      {page.map((card, n) => (
        <span key={card.key} className="rw-cut-card">
          {/* Scissors once on the dashed line round the cards: it is plain at once that these are cut out. */}
          {n === 0 && (
            <span className="rw-cut-scissors" aria-hidden>
              ✂
            </span>
          )}
          <span className="rw-cut-pic" aria-hidden>
            {card.picture}
          </span>
          <span className="rw-cut-label">{card.label}</span>
        </span>
      ))}
    </div>
  ));
}

/** The pages made small enough for the panel, exactly as they will print. */
export function Preview({ orientation, children }: { orientation: "landscape" | "portrait"; children: ReactNode }) {
  const t = useT();
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(600);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    // Hidden in a closed tab it measures 0: keep the last width until it shows again.
    const observer = new ResizeObserver(() => el.clientWidth > 0 && setWidth(el.clientWidth));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const pageWidth = (orientation === "landscape" ? A4.long : A4.short) * PX_PER_MM;
  const scale = Math.min(1, width / pageWidth);
  return (
    <div className="rw-preview-held">
      <PreviewMark />
      <div
        ref={box}
        className="rw-preview"
        aria-label={t({
          de: "So sieht der Ausdruck aus",
          en: "This is how the printout looks",
          zh: "打印效果预览",
          hi: "प्रिंट ऐसा दिखेगा",
          es: "Así se verá la impresión",
          ar: "هكذا ستبدو الطباعة",
          ru: "Так будет выглядеть распечатка",
        })}
      >
        {/* zoom, not transform: the panel gets only as tall as the small pages. */}
        <div className="rw-preview-pages" style={{ zoom: scale, width: `${pageWidth}px` }}>
          {children}
        </div>
      </div>
    </div>
  );
}
