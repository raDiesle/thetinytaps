import { createPortal } from "react-dom";
import { Choice, SettingsGroup, Toggle } from "@/components/SettingControls";
import { type Localized, useT } from "@/lib/language";
import { NO_LINKED } from "./board";
import { NOW_WAYS, THEME_BY_ID, THEMES } from "./catalog";
import { usePhotoUrls } from "./ChildPhoto";
import { counting, dayPartsOf, distinctSteps, partIn, type Plan, stepsOn } from "./plan";
import { PaperArrow, PlanSheet, type PlanLook, useStepLabel } from "./PlanSheet";
import { MIN_CARD_MM, type PhotoFormat } from "./photo";
import { PhotoPrint } from "./PhotoPrint";
import { itemPicture, ItemPic } from "./pictures";
import { type PosterOptions, posterFormatsFor } from "./poster";
import { type PosterCompanion, PosterPrint } from "./PosterPrint";
import { A4, CutCardPages, InkChoice, PRINT_WORDS, PrintWayChoice, Preview } from "./PrintPanel";
import { RitualPages } from "./RitualCard";
import { type Ritual, ritualOf } from "./rituals";
import type { PrintWay } from "./settings";
import { VelcroLink } from "./shopLinks";

/** How a plan is printed. */
export interface PlanPrintOptions {
  /** "auto": landscape, but portrait for a Jetzt – Dann of one or two cards. */
  orientation: "auto" | "landscape" | "portrait";
  color: boolean;
  /** A page (or more) of the plan's pictures as cards to cut out, for a Velcro board. */
  cards: boolean;
  /** The photo size the cards are laid out on; missing in options saved before photo prints. */
  photo?: PhotoFormat["id"];
  /** How the plan is made at home (T-31); missing: as `planWay` tells. */
  way?: PrintWay;
  /** The photo poster's size, decoration and companion (T-32). */
  poster?: PosterOptions;
}

/** Over the print options of a plan whose days differ: only the day on screen is printed. */
const SHOWN_DAY: Localized = {
  de: "Gedruckt wird der Tag, der gerade zu sehen ist.",
  en: "The day shown right now is printed.",
  zh: "打印的是当前显示的这一天。",
  hi: "अभी दिख रहा दिन प्रिंट होगा।",
  es: "Se imprime el día que se ve ahora.",
  ar: "يُطبع اليوم المعروض الآن.",
  ru: "Печатается день, который сейчас на экране.",
};

/** How paper cards are made to last, and why Velcro and not magnets. */
const CARDS_NOTE: Localized = {
  de: "Karten aus Normalpapier halten laminiert mit Klettpunkten (keine kleinen Magnete – unter drei Jahren können sie verschluckt werden): so legt Ihr Kind den Tag selbst, und geschaffte Karten wandern in eine „Fertig“-Tasche.",
  en: "Plain paper cards, laminated, hold with Velcro dots (no small magnets – children under three can swallow them): this way your child lays out the day, and finished cards go into a “Done” pocket.",
  zh: "普通纸做的卡片过塑后用魔术贴固定（不要用小磁铁——三岁以下的孩子可能会吞下去）：这样孩子能自己摆出一天的安排，完成的卡片放进“完成”袋里。",
  hi: "सादे कागज़ के कार्ड लैमिनेट करके वेल्क्रो डॉट से टिकते हैं (छोटे चुंबक नहीं – तीन साल से छोटे बच्चे उन्हें निगल सकते हैं): ऐसे बच्चे अपना दिन खुद सजा सकते हैं, और पूरे हुए कार्ड „हो गया“ वाली जेब में जाते हैं।",
  es: "Las tarjetas de papel normal, plastificadas, se sujetan con puntos de velcro (nada de imanes pequeños: los menores de tres años pueden tragárselos): así su peque coloca el día, y las tarjetas hechas pasan a una bolsita de «Hecho».",
  ar: "تثبت البطاقات من الورق العادي بعد تغليفها بنقاط الفيلكرو (لا مغناطيسات صغيرة – قد يبتلعها الأطفال دون الثالثة): هكذا يرتّب الطفل يومه بنفسه، وتنتقل البطاقات المنجزة إلى جيب «انتهى».",
  ru: "Карточки из обычной бумаги после ламинирования держатся на липучках (никаких маленьких магнитов – дети до трёх лет могут их проглотить): так ребёнок сам выкладывает свой день, а выполненные карточки отправляются в кармашек «Готово».",
};

/**
 * What a plan prints besides its sheet: a Jetzt – Dann with a marker none (every card stands on the sheet, the marker
 * is made at home), one with the „Jetzt“ field always its cards (its sheet is empty frames for them), a Countdown none
 * (its moons are coloured in on the sheet), the others as the grown-up chose.
 */
export const printsCards = (plan: Plan): "never" | "always" | "choice" =>
  plan.view === "countdown" ? "never" : plan.view !== "day" ? "choice" : plan.nowField ? "always" : "never";

/**
 * A plan's way (T-31): the one chosen where its view has cards to make, else fixed – a plan with the „Jetzt“ field starts
 * with its cards, every other one fixed on its sheet.
 */
export const planWay = (plan: Plan, options: PlanPrintOptions): PrintWay =>
  plan.view === "day"
    ? plan.nowField
      ? "cards"
      : "fixed"
    : printsCards(plan) === "never"
      ? "fixed"
      : (options.way ?? (printsCards(plan) === "always" ? "cards" : "fixed"));

/**
 * Whether a plan chooses in „Drucken“ what moves along, the arrow or the card (`NowWayChoice`): a Jetzt – Dann
 * without a Zähler, where the stars don't show what is done (user request, 2 December 2026: a choice of how it is made
 * at home, so it stands where it is printed, never in the editor).
 */
export const choosesNowWay = (plan: Plan) => plan.view === "day" && !counting(plan);

/** A Jetzt – Dann whose paper arrow is printed to cut out above its sheet. */
export const printsArrow = (plan: Plan) => choosesNowWay(plan) && !plan.nowField;

/** The plan as made the fixed way: every card on the sheet, the paper arrow showing the one to do, nothing to cut out. */
export const fixedPlan = (plan: Plan): Plan => (plan.nowField ? { ...plan, nowField: false } : plan);

/** The strip above a Jetzt – Dann's sheet that holds its arrow to cut out, in mm (`.pl-arrow-page` in `planner.css`). */
const ARROW_STRIP_MM = 22;

/** A photo service prints in colour. */
const POSTER_LOOK: PlanLook = { print: true, color: true };

/** A plan as it stands on a poster, in colour, laid out for the box it gets. */
export const planPosterSheet = (plan: Plan, day: Date) => (aspect: number) => (
  <PlanSheet plan={fixedPlan(plan)} ticks={undefined} linked={NO_LINKED} today={day} day={day} look={POSTER_LOOK} aspect={aspect} />
);

/** The most cards in one part of the day shown: whether a day fits a panorama (T-35). */
function mostCards(plan: Plan, day: Date): number {
  const parts = dayPartsOf(plan);
  const counts = new Map<string, number>();
  for (const step of stepsOn(plan, day)) {
    const part = partIn(step, parts) ?? "";
    counts.set(part, (counts.get(part) ?? 0) + 1);
  }
  return Math.max(0, ...counts.values());
}

/** Under a Countdown's print: what the nights on paper are for. */
const COUNTDOWN_NOTE: Localized = {
  de: "Gedruckt werden die Nächte ab heute. Jeden Morgen klebt Ihr Kind einen Stern in den Kreis der Nacht oder malt ihn aus – so sieht es, wie der große Tag näher kommt.",
  en: "The nights from today on are printed. Every morning your child sticks a star into the night's circle or colors it in – so they can see the big day coming closer.",
  zh: "打印出来的是从今天起的每个夜晚。每天早上，您的孩子把一颗星星贴进当晚的圆圈里，或者把它涂上颜色——这样孩子就能看到大日子一天天临近。",
  hi: "आज से आगे की रातें छापी जाती हैं। हर सुबह आपका बच्चा उस रात के गोले में एक तारा चिपकाता है या उसमें रंग भरता है – इस तरह उसे दिखता है कि बड़ा दिन पास आ रहा है।",
  es: "Se imprimen las noches a partir de hoy. Cada mañana su peque pega una estrella en el círculo de la noche o lo colorea: así ve cómo se acerca el gran día.",
  ar: "تُطبع الليالي ابتداءً من اليوم. كل صباح يُلصق طفلكم نجمة في دائرة الليلة أو يلوّنها – فيرى كيف يقترب اليوم الكبير.",
  ru: "Печатаются ночи, начиная с сегодняшней. Каждое утро ваш ребёнок наклеивает звёздочку в кружок ночи или раскрашивает его – так он видит, как приближается большой день.",
};

/** The page's orientation: the grown-up's choice, or what suits the plan. */
export const planOrientation = (plan: Plan, options: PlanPrintOptions, day: Date): "landscape" | "portrait" =>
  options.orientation !== "auto"
    ? options.orientation
    : plan.view === "day" && (plan.same ? plan.days[0] : plan.days[(day.getDay() + 6) % 7]).length <= 2
      ? "portrait"
      : "landscape";

/**
 * Printing a plan. First the cards as photo prints (PhotoPrint): firm, wipeable photo paper from any drugstore is
 * what Velcro cards are best made of, so that comes first. Then the same way as a board (PrintPanel): the plan as on
 * screen but without ticks on A4, and if wanted every picture as a card to cut out of plain paper. A Jetzt – Dann with
 * a marker is only its sheet: every card is printed on it, so there are no cards to make (`printsCards`).
 */
export function PlanPrint({
  plan: shown,
  day,
  options,
  companions,
  onChange,
  onPlan,
}: {
  plan: Plan;
  day: Date;
  options: PlanPrintOptions;
  /** The other charts that may share the big poster with it (T-39). */
  companions: PosterCompanion[];
  onChange: (patch: Partial<PlanPrintOptions>) => void;
  /** The plan changed here: what moves along (`nowField`), which the screen follows too. */
  onPlan: (plan: Plan) => void;
}) {
  const t = useT();
  const label = useStepLabel();
  // The cards' own photos (T-13), read from this device for the photo prints' canvas.
  const photos = usePhotoUrls(distinctSteps(shown).flatMap((step) => (step.photo ? [step.photo] : [])));
  // A Jetzt – Dann chooses arrow or card instead (`NowWayChoice`), which is its way.
  const offered = printsCards(shown) !== "never" && !choosesNowWay(shown);
  const way = planWay(shown, options);
  // Fixed: the plan printed with every card on its sheet, whatever it shows on screen.
  const plan = way === "fixed" ? fixedPlan(shown) : shown;
  const orientation = planOrientation(plan, options, day);
  const cards = way === "fixed" ? "never" : printsCards(plan);
  const pages = <PlanPages plan={plan} day={day} options={options} cards={cards} orientation={orientation} />;
  const theme = THEME_BY_ID.get(plan.theme) ?? THEMES[0];
  const poster = (
    <PosterPrint
      formats={posterFormatsFor({ kind: "plan", view: plan.view, parts: dayPartsOf(plan), cards: mostCards(plan, day) })}
      orientation={orientation}
      theme={theme}
      name={t({
        en: "day-plan-poster",
        de: "tagesplan-poster",
        zh: "日程表-海报",
        hi: "दिन-की-योजना-पोस्टर",
        es: "plan-del-dia-poster",
        ar: "خطة-اليوم-ملصق",
        ru: "план-дня-постер",
      })}
      sheet={planPosterSheet(plan, day)}
      companions={companions}
      plan={!counting(plan)}
      options={options.poster ?? {}}
      onChange={(patch) => onChange({ poster: { ...options.poster, ...patch } })}
    />
  );
  return (
    <section className="settings rw-print-panel">
      {choosesNowWay(shown) && (
        <SettingsGroup title={t(YOUR_WAY)}>
          <NowWayChoice field={!!shown.nowField} onChange={(field) => onPlan({ ...shown, nowField: field })} />
        </SettingsGroup>
      )}
      {offered && (
        <SettingsGroup title={t(YOUR_WAY)}>
          <PrintWayChoice way={way} onChange={(next) => onChange({ way: next })} />
        </SettingsGroup>
      )}
      {/* The fixed way's best print first: the photo poster; the cut-out way's: the cards as photo prints. */}
      {way === "fixed" && poster}
      {cards !== "never" && (
        <PhotoPrint
          title={t({
            de: "Bildkarten als Fotoabzug",
            en: "Picture cards as photo prints",
            zh: "图片卡冲印成照片",
            hi: "फ़ोटो प्रिंट के रूप में तस्वीर कार्ड",
            es: "Tarjetas con imágenes como copias fotográficas",
            ar: "بطاقات الصور كصور مطبوعة",
            ru: "Карточки с картинками как фотоотпечатки",
          })}
          note={t({
            de: "Jedes Bild des Plans einmal, von allen Tagen, als Karte für eine Klett-Tafel.",
            en: "Every picture of the plan once, from all days, as a card for a Velcro board.",
            zh: "日程表里的每张图片各一张（包括所有日子），做成魔术贴板用的卡片。",
            hi: "योजना की हर तस्वीर एक बार, सभी दिनों की, वेल्क्रो बोर्ड के कार्ड के रूप में।",
            es: "Cada imagen del plan una vez, de todos los días, como tarjeta para un tablero de velcro.",
            ar: "كل صورة في الخطة مرة واحدة، من كل الأيام، كبطاقة للوحة فيلكرو.",
            ru: "Каждая картинка плана по одному разу, со всех дней, – карточкой для доски на липучках.",
          })}
          cards={distinctSteps(plan).map((step) => {
            const own = step.photo ? photos.get(step.photo) : undefined;
            return { emoji: step.emoji, picture: own ?? itemPicture(step, "task"), ...(own ? { photo: true } : {}), label: label(step) };
          })}
          min={MIN_CARD_MM}
          theme={theme}
          name={t({
            de: "tagesplan-karten",
            en: "day-plan-cards",
            zh: "日程表-卡片",
            hi: "दिन-की-योजना-कार्ड",
            es: "plan-del-dia-tarjetas",
            ar: "خطة-اليوم-بطاقات",
            ru: "план-дня-карточки",
          })}
          format={options.photo}
          onFormat={(photo) => onChange({ photo })}
        />
      )}
      <SettingsGroup
        title={t({
          de: "Auf A4 drucken",
          en: "Print on A4",
          zh: "打印在 A4 纸上",
          hi: "A4 पर प्रिंट करें",
          es: "Imprimir en A4",
          ar: "الطباعة على A4",
          ru: "Печать на A4",
        })}
      >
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
        <InkChoice color={options.color} onChange={(color) => onChange({ color })} />
        {cards === "choice" && (
          <Toggle
            label={t({
              de: "Dazu: alle Bilder als Karten zum Ausschneiden",
              en: "Also: all pictures as cards to cut out",
              zh: "另外：所有图片做成可剪下的卡片",
              hi: "साथ में: सभी तस्वीरें काटने वाले कार्ड के रूप में",
              es: "Además: todas las imágenes como tarjetas para recortar",
              ar: "إضافة: كل الصور كبطاقات للقص",
              ru: "Плюс: все картинки карточками для вырезания",
            })}
            checked={options.cards}
            onChange={(on) => onChange({ cards: on })}
          />
        )}
        <p className="setting-note">
          {plan.view !== "week" && !plan.same && `${t(SHOWN_DAY)} `}
          {/* A marker's plan: nothing to cut out; the „Jetzt“ field's: its cards always come, the note says why. */}
          {plan.view === "countdown"
            ? t(COUNTDOWN_NOTE)
            : plan.view === "day"
              ? t(cards === "never" ? NOW_WAYS[0].note : NOW_WAYS[1].note)
              : cards !== "never" && t(CARDS_NOTE)}
          {cards !== "never" && <VelcroLink />}
        </p>
        <button type="button" className="rw-print-button" onClick={() => window.print()}>
          🖨️ {t(PRINT_WORDS.now)}
        </button>
      </SettingsGroup>
      <Preview orientation={orientation}>{pages}</Preview>
      {way === "cards" && poster}
      {createPortal(<div className="rw-print-root">{pages}</div>, document.body)}
    </section>
  );
}

/** „Ihr Weg“: the heading over how the plan is made at home. */
const YOUR_WAY: Localized = { en: "Your way", de: "Ihr Weg", zh: "您的方式", hi: "आपका तरीका", es: "Su manera", ar: "طريقتكم", ru: "Ваш способ" };

/** „Was wandert?“: the question over the arrow and the card. */
const WHAT_MOVES: Localized = {
  de: "Was wandert?",
  en: "What moves along?",
  zh: "移动的是什么？",
  hi: "क्या आगे बढ़ता है?",
  es: "¿Qué se mueve?",
  ar: "ما الذي يتحرّك؟",
  ru: "Что передвигается?",
};

/**
 * Arrow or card, as big buttons like the print ways: each with its picture, what it prints and what it asks of the
 * grown-up – and the preview under it shows it at once, the arrow to cut out above the sheet or the cards with their
 * scissors (user request, 2 December 2026).
 */
function NowWayChoice({ field, onChange }: { field: boolean; onChange: (field: boolean) => void }) {
  const t = useT();
  const chosen = NOW_WAYS.find((way) => way.field === field) ?? NOW_WAYS[0];
  return (
    <>
      <fieldset className="choice rw-print-ways">
        <legend>{t(WHAT_MOVES)}</legend>
        {NOW_WAYS.map((way) => (
          <button
            key={way.emoji}
            type="button"
            className={way.field === field ? "selected" : undefined}
            aria-pressed={way.field === field}
            onClick={() => onChange(way.field)}
          >
            <span className="rw-print-way-emoji" aria-hidden>
              {way.field ? "✂️" : <PaperArrow />}
            </span>
            <span className="choice-label">{t(way.label)}</span>
            <span className="rw-print-way-line">{t(way.print)}</span>
          </button>
        ))}
      </fieldset>
      <p className="setting-note">{t(chosen.note)}</p>
    </>
  );
}

/**
 * The paper arrow to cut out, printed above a Jetzt – Dann's sheet: its outline dashed with scissors on it, and a line
 * for the grown-up on where it goes.
 */
function CutArrow() {
  const t = useT();
  return (
    <div className="pl-cut-arrow">
      <span className="pl-cut-arrow-shape">
        <span className="pl-cut-arrow-scissors" aria-hidden>
          ✂
        </span>
        <PaperArrow />
      </span>
      <span className="pl-cut-arrow-words">
        {t({
          en: "Cut out the arrow and put it under the card that’s up – your child moves it along.",
          de: "Pfeil ausschneiden und unter die Karte legen, die dran ist – Ihr Kind schiebt ihn weiter.",
          zh: "剪下箭头，放在现在要做的卡片下面——孩子自己把它往前移。",
          hi: "तीर काटें और उस कार्ड के नीचे रखें जिसकी बारी है – बच्चा उसे आगे खिसकाता है।",
          es: "Recorte la flecha y póngala bajo la tarjeta que toca: su peque la va moviendo.",
          ar: "قصّوا السهم وضعوه تحت البطاقة التي حان دورها – ويحرّكه طفلكم إلى الأمام.",
          ru: "Вырежьте стрелку и положите под текущую карточку – ребёнок передвигает её дальше.",
        })}
      </span>
    </div>
  );
}

/** The rituals on a plan's cards, each once, in the order of the day: their words are printed after the plan (H-58). */
export const ritualsOf = (plan: Plan): Ritual[] => [
  ...new Set(
    distinctSteps(plan)
      .map(ritualOf)
      .filter((r): r is Ritual => !!r),
  ),
];

/** The printed pages: the plan, then its pictures as cards to cut out (CutCardPages), then its rituals' words. */
function PlanPages({
  plan,
  day,
  options,
  cards: wanted,
  orientation,
}: {
  plan: Plan;
  day: Date;
  options: PlanPrintOptions;
  /** Whether cards to cut out come with it (`printsCards`, none on the fixed way). */
  cards: "never" | "always" | "choice";
  orientation: "landscape" | "portrait";
}) {
  const label = useStepLabel();
  const landscape = orientation === "landscape";
  const width = landscape ? A4.long : A4.short;
  const height = landscape ? A4.short : A4.long;
  const look: PlanLook = { print: true, color: options.color };
  const theme = THEME_BY_ID.get(plan.theme) ?? THEMES[0];
  const cards =
    wanted === "always" || (wanted === "choice" && options.cards)
      ? distinctSteps(plan).map((step) => ({ key: step.id, picture: <ItemPic item={step} lines={!look.color} />, label: label(step) }))
      : [];
  // A plan whose arrow wanders gets it to cut out in a strip above the sheet, which is that much lower.
  const arrow = printsArrow(plan);
  return (
    <>
      <style>{`@page { size: A4 ${orientation}; margin: 0; }`}</style>
      <div className={`rw-page${arrow ? " pl-arrow-page" : ""}`} style={{ width: `${width}mm`, height: `${height}mm` }}>
        {arrow && <CutArrow />}
        <PlanSheet
          plan={plan}
          ticks={undefined}
          linked={NO_LINKED}
          today={day}
          day={day}
          look={look}
          aspect={(width - 20) / (height - 40 - (arrow ? ARROW_STRIP_MM : 0))}
        />
      </div>
      <CutCardPages cards={cards} orientation={orientation} color={look.color} theme={theme} />
      <RitualPages rituals={ritualsOf(plan)} orientation={orientation} color={look.color} theme={theme} />
    </>
  );
}
