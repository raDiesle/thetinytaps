import { useRef } from "react";
import { PrintRoot } from "@/components/PrintRoot";
import { Choice } from "@/components/SettingControls";
import { type EnglishFirst, type Localized, useT } from "@/lib/language";
import { NO_LINKED } from "./board";
import { NOW_WAYS, THEME_BY_ID, THEMES } from "./catalog";
import { usePhotoUrls } from "./ChildPhoto";
import { counting, dayPartsOf, distinctSteps, partIn, type Plan, stepsOn, waitOf } from "./plan";
import { a4Paper, a4Size, chosenPosterPaper, type ChartPaper } from "./paperShape";
import { PaperArrow, PlanSheet, type PlanLook, useStepLabel } from "./PlanSheet";
import { type CardMm, LEAST_CARD_MM, MIN_CARD_MM, type PhotoFormat } from "./photo";
import { PhotoPrint, useCardPlace, usePhotoFacts } from "./PhotoPrint";
import { itemPicture, ItemPic } from "./pictures";
import { type PosterOptions, posterFormatsFor, type PosterUnit } from "./poster";
import { type PosterCompanion, PosterPrint, usePosterUnit } from "./PosterPrint";
import { type FindList, PrintGuide } from "./PrintGuide";
import { CutCardPages, InkChoice, PRINT_WORDS, Preview } from "./PrintPanel";
import { extrasFor, GuideNext, MediumStep, PrintTips, type PrintStep, WayStep, type WherePick, WhereRow } from "./PrintSteps";
import { type PrintTab, PrintTabs } from "./PrintTabs";
import { RitualPages } from "./RitualCard";
import { type Ritual, ritualOf } from "./rituals";
import {
  type CardsMedium,
  defaultExtras,
  withOneMark,
  MAX_TICK_FIELDS,
  type PrintExtra,
  type PrintMedium,
  type PrintWay,
  TICK_FIELDS,
  type TickWay,
} from "./settings";
import { StickerLink, VelcroLink } from "./shopLinks";

/** How a plan is printed. */
export interface PlanPrintOptions {
  /** "auto": landscape, but portrait for a Jetzt – Dann of one or two cards. */
  orientation: "auto" | "landscape" | "portrait";
  color: boolean;
  /** The photo size the cards are laid out on; missing in options saved before photo prints. */
  photo?: PhotoFormat["id"];
  /** How the plan is made at home (T-31): its cards fixed on the sheet or to swap; missing: as `planWay` tells. */
  way?: PrintWay;
  /** What the sheet goes on; missing: A4. */
  medium?: PrintMedium;
  /** What the cards to swap go on; missing: A4. */
  cardsOn?: CardsMedium;
  /** The photo poster's size, decoration and companion (T-32). */
  poster?: PosterOptions;
  /**
   * A Jetzt – Dann marked on paper with stickers or a pen instead of the arrow: rings under every card (user request, 4
   * December 2026); missing: the arrow (or the „Jetzt“ field, `Plan.nowField`).
   */
  tick?: TickWay;
  /** How many rings each card gets, alike for the whole sheet (`TICK_FIELDS` where missing). */
  tickFields?: number;
  /** What is used with the chart, picked at the print step (`planExtras`); missing: `defaultExtras`. */
  extras?: PrintExtra[];
  /**
   * The size of the picture cards' places on the sheet, as last measured where it goes (`on`), in mm: the photo cards
   * take exactly that size (user request, 7 December 2026), and the guide step, which shows no sheet, says it.
   */
  cardPlace?: CardMm & { on: PrintMedium };
}

/**
 * The rings under every printed card, or 0: only a Jetzt – Dann without a Zähler (a Belohnungstafel has its own star
 * fields, set per card) and without the „Jetzt“ field, whose cards leave the sheet.
 */
export const planFields = (plan: Plan, options: PlanPrintOptions): number =>
  options.tick && choosesNowWay(plan) && !plan.nowField ? Math.min(MAX_TICK_FIELDS, Math.max(1, Math.round(options.tickFields ?? TICK_FIELDS))) : 0;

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
  hi: "सादे कागज़ के कार्ड लैमिनेट करके वेल्क्रो डॉट से टिकते हैं (छोटे चुंबक नहीं – तीन साल से छोटे बच्चे उन्हें निगल सकते हैं): ऐसे बच्चे अपना दिन खुद सजा सकते हैं, और पूरे हुए कार्ड “हो गया” वाली जेब में जाते हैं।",
  es: "Las tarjetas de papel normal, plastificadas, se sujetan con puntos de velcro (nada de imanes pequeños: los menores de tres años pueden tragárselos): así su peque coloca el día, y las tarjetas hechas pasan a una bolsita de «Hecho».",
  ar: "تثبت البطاقات من الورق العادي بعد تغليفها بنقاط الفيلكرو (لا مغناطيسات صغيرة – قد يبتلعها الأطفال دون الثالثة): هكذا يرتّب الطفل يومه بنفسه، وتنتقل البطاقات المنجزة إلى جيب «انتهى».",
  ru: "Карточки из обычной бумаги после ламинирования держатся на липучках (никаких маленьких магнитов – дети до трёх лет могут их проглотить): так ребёнок сам выкладывает свой день, а выполненные карточки отправляются в кармашек «Готово».",
};

/**
 * Whether a plan may have cards to swap (user request, 3 December 2026: „man will die Karten flexibel austauschen
 * können“, not only where the card moves into the „Jetzt“ field): a Countdown never (its moons are coloured in on the
 * sheet), one with the „Jetzt“ field always (its sheet is empty frames for them), every other as the grown-up chose.
 */
export const printsCards = (plan: Plan): "never" | "always" | "choice" =>
  plan.view === "countdown" ? "never" : plan.view === "day" && plan.nowField ? "always" : "choice";

/** A plan's way (T-31): the one chosen where it may choose, else what it can only be; fixed by default. */
export const planWay = (plan: Plan, options: PlanPrintOptions): PrintWay => {
  const cards = printsCards(plan);
  return cards === "never" ? "fixed" : cards === "always" ? "cards" : (options.way ?? "fixed");
};

/**
 * Whether a plan with cards to swap also chooses what shows the card that is up, the arrow or the „Jetzt“ field: a
 * Jetzt – Dann without a Zähler, where the stars don't show what is done (a choice of how it is made at home, so it
 * stands in the print wizard, never in the editor).
 */
export const choosesNowWay = (plan: Plan) => plan.view === "day" && !counting(plan);

/** A Jetzt – Dann whose paper arrow is printed to cut out above its sheet. */
export const printsArrow = (plan: Plan) => choosesNowWay(plan) && !plan.nowField;

/** The plan as made the fixed way: every card on the sheet, the paper arrow showing the one to do, nothing to cut out. */
export const fixedPlan = (plan: Plan): Plan => (plan.nowField ? { ...plan, nowField: false } : plan);

/** The ideas a plan can have at the print step: the arrow on a Jetzt – Dann, its „Jetzt“ field only with cards to swap. */
export const planIdeas = (plan: Plan, options: PlanPrintOptions) => {
  const cards = planWay(plan, options) === "cards";
  return { cards, arrow: choosesNowWay(plan), field: choosesNowWay(plan) && cards };
};

/**
 * The ideas picked for a plan: those saved, but on a Jetzt – Dann what is really printed (`Plan.nowField`,
 * `PlanPrintOptions.tick`) says whether the arrow or the „Jetzt“ field is on, and which mark the circles are for.
 */
export const planExtras = (plan: Plan, options: PlanPrintOptions): PrintExtra[] => {
  const can = planIdeas(plan, options);
  const tick = can.arrow && !plan.nowField ? options.tick : undefined;
  const saved = (options.extras ?? defaultExtras({ cards: can.cards, arrow: false })).filter(
    (e) => e !== "arrow" && e !== "field" && extrasFor(can).includes(e),
  );
  const marked = tick ? saved.filter((e) => e !== "stickers" && e !== "crosses") : saved;
  const up: PrintExtra[] = can.field && plan.nowField ? ["field"] : can.arrow && !tick ? ["arrow"] : [];
  return withOneMark([...marked, ...up], tick === "pen");
};

/**
 * What changes when the ideas are picked anew: the „Jetzt“ field moves a Jetzt – Dann's cards off its sheet, the arrow
 * keeps them on it, and with neither they get circles for the stickers or the pen picked.
 */
export const pickPlanExtras = (plan: Plan, extras: PrintExtra[]): { patch: Partial<PlanPrintOptions>; nowField: boolean } => {
  if (!choosesNowWay(plan)) return { patch: { extras }, nowField: !!plan.nowField };
  const nowField = extras.includes("field");
  const tick = nowField || extras.includes("arrow") ? undefined : extras.includes("crosses") ? "pen" : "sticker";
  // A „Jetzt“ field always has its cards to swap: without it they stay so.
  return { patch: { extras, tick, ...(plan.nowField && !nowField ? { way: "cards" as const } : {}) }, nowField };
};

/** A photo service prints in colour. */
const POSTER_LOOK: PlanLook = { print: true, color: true };

/** A plan as it stands on a poster, in colour, laid out for the box it gets – with its rings to stick or tick, if any. */
export const planPosterSheet = (plan: Plan, day: Date, fields = 0) => {
  const look: PlanLook = { ...POSTER_LOOK, fields };
  return (aspect: number, ratio: number) => (
    <PlanSheet plan={plan} ticks={undefined} linked={NO_LINKED} today={day} day={day} look={look} aspect={aspect} ratio={ratio} />
  );
};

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

/** The same for a Countdown in hours: a clock for every hour still to come. */
const HOURS_NOTE: EnglishFirst = {
  en: "A clock is printed for every hour still to come. Each time the clock strikes the hour, your child sticks a star into its circle or colors it in – so the waiting gets shorter, hour by hour.",
  de: "Gedruckt wird eine Uhr für jede Stunde, die noch kommt. Jedes Mal, wenn eine volle Stunde vorbei ist, klebt Ihr Kind einen Stern in ihren Kreis oder malt ihn aus – so wird das Warten Stunde um Stunde kürzer.",
  zh: "每个还没到来的小时都会打印一个钟面。每到整点，您的孩子就在它的圆圈里贴一颗星星或把它涂上颜色——这样等待一小时一小时地变短。",
  hi: "आने वाले हर घंटे के लिए एक घड़ी छापी जाती है। हर बार जब पूरा घंटा होता है, आपका बच्चा उसके गोले में एक तारा चिपकाता है या उसमें रंग भरता है – इस तरह इंतज़ार घंटे-दर-घंटे छोटा होता है।",
  es: "Se imprime un reloj por cada hora que falta. Cada vez que el reloj marca la hora en punto, su peque pega una estrella en su círculo o lo colorea: así la espera se acorta hora a hora.",
  ar: "تُطبع ساعة لكل ساعة باقية. وكلما اكتملت ساعة، يُلصق طفلكم نجمة في دائرتها أو يلوّنها – فيقصر الانتظار ساعة بعد ساعة.",
  ru: "Печатаются часы для каждого оставшегося часа. Каждый раз, когда проходит час, ваш ребёнок наклеивает звёздочку в его кружок или раскрашивает его – так ожидание становится короче час за часом.",
};

/** The page's orientation: the grown-up's choice, or what suits the plan. */
export const planOrientation = (plan: Plan, options: PlanPrintOptions, day: Date): "landscape" | "portrait" =>
  options.orientation !== "auto"
    ? options.orientation
    : plan.view === "day" && (plan.same ? plan.days[0] : plan.days[(day.getDay() + 6) % 7]).length <= 2
      ? "portrait"
      : "landscape";

/** The poster sizes a plan may have. */
const planFormats = (plan: Plan, day: Date, unit: PosterUnit) =>
  posterFormatsFor({ kind: "plan", view: plan.view, parts: Math.max(1, dayPartsOf(plan).length), cards: mostCards(plan, day) }, unit);

/** The paper a plan is printed on with these options: the poster (the default) or A4 – its shape while it is made, too. */
export function planPaper(made: Plan, day: Date, options: PlanPrintOptions, unit: PosterUnit, others: readonly { id: string }[] = []): ChartPaper {
  const fixed = planWay(made, options) === "fixed";
  const plan = fixed ? fixedPlan(made) : made;
  const fields = planFields(plan, options);
  const shape =
    (options.medium ?? "poster") === "a4"
      ? a4Paper("plan", planOrientation(plan, options, day), printsArrow(plan) && !fields)
      : chosenPosterPaper(planFormats(plan, day, unit), options.poster ?? {}, others);
  return { ...shape, fields, fixed };
}

/** The question where a plan's cards to swap are printed, in the step „Wo drucken?“. */
const PLAN_CARDS_ON: EnglishFirst = {
  en: "Where are the cards printed?",
  de: "Wo werden die Karten gedruckt?",
  zh: "卡片在哪里打印？",
  hi: "कार्ड कहाँ प्रिंट हों?",
  es: "¿Dónde se imprimen las tarjetas?",
  ar: "أين تُطبع البطاقات؟",
  ru: "Где печатать карточки?",
};

/**
 * Printing a plan, as the steps after „Drucken oder am Bildschirm?“, the same as a board's (`PrintPanel`): „way“ – every
 * card fixed on the sheet, or cards to swap; „medium“ – where the cards are printed; „print“ – only what was chosen, with
 * the print as it comes: over it the ideas for finishing and using the chart to pick (`PrintTips`), which on a Jetzt –
 * Dann also decide what shows the card that is up or done, then the picture cards as photo prints,
 * then the chart itself (user request, 7 December 2026: „Bildkarten vor dem eigentlichen Planer“); „guide“ – what to do
 * with it all, following those choices (`PrintGuide`). A Countdown has no cards and skips „way“.
 */
export function PlanPrint({
  plan: shown,
  day,
  options,
  companions,
  step,
  where,
  onAnswered,
  onChange,
  onPlan,
  list,
}: {
  plan: Plan;
  day: Date;
  options: PlanPrintOptions;
  /** The other charts that may share the big poster with it (T-39). */
  companions: PosterCompanion[];
  /** The wizard's step shown, or „where“: only the question where the sheet is printed, asked under „Drucken“. */
  step: PrintStep | "where";
  /** Under „Drucken“: whether „Am Bildschirm“ beside it is picked instead, and telling it when one of these is picked. */
  where?: WherePick;
  /** On to the next step: a second tap on the picked card of every question (the stepper's „Weiter“ goes on too). */
  onAnswered?: () => void;
  onChange: (patch: Partial<PlanPrintOptions>) => void;
  /** The plan changed here: what moves along (`nowField`), which the screen follows too. */
  onPlan: (plan: Plan) => void;
  /** The guide's way to show where every chart made is found again. */
  list?: FindList;
}) {
  const t = useT();
  // The cards' own photos (T-13), read from this device for the photo prints' canvas.
  const photos = usePhotoUrls(distinctSteps(shown).flatMap((step) => (step.photo ? [step.photo] : [])));
  const way = planWay(shown, options);
  const medium = options.medium ?? "poster";
  const cardsOn = options.cardsOn ?? "a4";
  // Fixed: the plan printed with every card on its sheet, whatever it shows on screen.
  const plan = way === "fixed" ? fixedPlan(shown) : shown;
  const orientation = planOrientation(plan, options, day);
  const cards = way === "cards";
  const onPaper = cards && cardsOn === "a4";
  const rituals = ritualsOf(plan).length > 0;
  const fields = planFields(plan, options);
  // A poster whose arrow wanders gets its arrows on an A4 page to print at home (user request, 7 December 2026).
  const posterArrow = medium === "poster" && printsArrow(plan) && !fields;
  const pages = (
    <PlanPages plan={plan} day={day} options={options} cards={onPaper} orientation={orientation} sheet={medium === "a4"} posterArrow={posterArrow} />
  );
  const theme = THEME_BY_ID.get(plan.theme) ?? THEMES[0];
  const unit = usePosterUnit();
  const formats = planFormats(plan, day, unit);
  // The ideas this chart can have, and those picked: stickers or a pen, the arrow, the „Jetzt“ field and Velcro where they exist.
  const extras = planExtras(shown, options);
  const onExtras = (next: PrintExtra[]) => {
    const { patch, nowField } = pickPlanExtras(shown, next);
    if (nowField !== !!shown.nowField) onPlan({ ...shown, nowField });
    onChange(patch);
  };
  // The picture cards' places on the sheet, measured on the poster or the A4 preview: the photo cards take their size.
  const placed = options.cardPlace?.on === medium ? options.cardPlace : undefined;
  const cardPlace = placed && { w: placed.w, h: placed.h };
  const photoCards = cards && cardsOn === "photo";
  const onCardPlace = photoCards
    ? (card?: CardMm) => {
        if (card && (card.w !== placed?.w || card.h !== placed?.h)) onChange({ cardPlace: { ...card, on: medium } });
      }
    : undefined;
  const a4Sheet = useRef<HTMLDivElement>(null);
  useCardPlace(a4Sheet, 1, medium === "a4" ? onCardPlace : undefined, `${step}`);
  const photoFacts = usePhotoFacts(options.photo, photoCards ? cardPlace : undefined);

  // The questions come one by one, the print as it comes out only at their end (user request, 5 December 2026).
  if (step === "way")
    return (
      <WayStep
        way={way}
        onWay={(next) => {
          // Fixed: every card on the sheet, so the „Jetzt“ field, which needs cards, goes.
          if (next === "fixed" && shown.nowField) onPlan({ ...shown, nowField: false });
          onChange({ way: next });
        }}
        onNext={onAnswered}
      />
    );
  if (step === "where")
    return (
      <WhereRow
        medium={where?.off ? undefined : options.medium}
        onMedium={(next) => {
          where?.onPick();
          onChange({ medium: next });
        }}
        onNext={onAnswered}
      />
    );
  if (step === "medium")
    return <MediumStep cardsTitle={t(PLAN_CARDS_ON)} cardsOn={cardsOn} onCardsOn={(next) => onChange({ cardsOn: next })} onNext={onAnswered} />;

  // On A4 come the sheet where it goes there, the cards where they go on paper, and the rituals' words in any case.
  const a4 = medium === "a4" || onPaper || rituals || posterArrow;
  if (step === "guide") return <PrintGuide medium={medium} cards={cards ? cardsOn : undefined} a4={a4} extras={extras} photo={photoFacts} list={list} />;

  const poster = (
    <PosterPrint
      formats={formats}
      theme={theme}
      name={t({
        en: "day-plan-poster",
        de: "tagesplan-poster",
        zh: "时间表-海报",
        hi: "दिन-की-योजना-पोस्टर",
        es: "plan-del-dia-poster",
        ar: "خطة-اليوم-ملصق",
        ru: "план-дня-постер",
      })}
      sheet={planPosterSheet(plan, day, fields)}
      companions={companions}
      plan={!counting(plan)}
      options={options.poster ?? {}}
      onChange={(patch) => onChange({ poster: { ...options.poster, ...patch } })}
      onCardPlace={onCardPlace}
    />
  );
  // The cards, the poster and the A4 pages as tabs side by side (user request, 7 December 2026), the cards first.
  const tabs: PrintTab[] = [
    ...(photoCards
      ? [
          {
            id: "cards" as const,
            content: (
              <PhotoPrint
                note={t({
                  de: "Jedes Bild des Plans einmal, von allen Tagen, als Karte zum Tauschen mit Klett.",
                  en: "Every picture of the plan once, from all days, as a card to swap with Velcro.",
                  zh: "日程表里的每张图片各一张（包括所有日子），做成用魔术贴更换的卡片。",
                  hi: "योजना की हर तस्वीर एक बार, सभी दिनों की, वेल्क्रो से बदलने वाले कार्ड के रूप में।",
                  es: "Cada imagen del plan una vez, de todos los días, como tarjeta para cambiar con velcro.",
                  ar: "كل صورة في الخطة مرة واحدة، من كل الأيام، كبطاقة تُبدّل بالفيلكرو.",
                  ru: "Каждая картинка плана по одному разу, со всех дней, – карточкой, которую меняют на липучке.",
                })}
                // Pictures without words, as on the sheet: the child doesn't read, and the picture gets the whole card.
                cards={distinctSteps(plan).map((step) => {
                  const own = step.photo ? photos.get(step.photo) : undefined;
                  return { emoji: step.emoji, picture: own ?? itemPicture(step, "task"), ...(own ? { photo: true } : {}) };
                })}
                min={MIN_CARD_MM}
                least={LEAST_CARD_MM}
                place={{ card: cardPlace, on: medium === "poster" ? "poster" : "sheet" }}
                theme={theme}
                name={t({
                  de: "tagesplan-karten",
                  en: "day-plan-cards",
                  zh: "时间表-卡片",
                  hi: "दिन-की-योजना-कार्ड",
                  es: "plan-del-dia-tarjetas",
                  ar: "خطة-اليوم-بطاقات",
                  ru: "план-дня-карточки",
                })}
                format={options.photo}
                onFormat={(photo) => onChange({ photo })}
              />
            ),
          },
        ]
      : []),
    ...(medium === "poster" ? [{ id: "poster" as const, content: poster }] : []),
    ...(a4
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
                  <InkChoice color={options.color} onChange={(color) => onChange({ color })} />
                  <p className="setting-note">
                    {medium === "a4" && plan.view !== "week" && !plan.same && `${t(SHOWN_DAY)} `}
                    {/* The Countdown's nights, the rings, arrow or field of a Jetzt – Dann, else the cards to swap. */}
                    {plan.view === "countdown"
                      ? waitOf(plan) === "hours"
                        ? t(HOURS_NOTE)
                        : t(COUNTDOWN_NOTE)
                      : fields > 0 && medium === "a4"
                        ? t(TICK_NOTES[options.tick ?? "sticker"]).replace("{n}", String(fields))
                        : choosesNowWay(plan) && medium === "a4"
                          ? t(NOW_WAYS.find((w) => w.field === !!plan.nowField)?.note ?? NOW_WAYS[0].note)
                          : onPaper && t(CARDS_NOTE)}
                    {posterArrow && ` ${t(POSTER_ARROW_NOTE)}`}
                    {fields > 0 && medium === "a4" && options.tick === "sticker" && <StickerLink />}
                    {onPaper && <VelcroLink />}
                  </p>
                  <button type="button" className="rw-print-button" onClick={() => window.print()}>
                    🖨️ {t(PRINT_WORDS.now)}
                  </button>
                </div>
                {/* Its cards measured here where the sheet goes on A4 (`useCardPlace`); the wrapper adds no box of its own. */}
                <div ref={a4Sheet} style={{ display: "contents" }}>
                  <Preview orientation={orientation}>{pages}</Preview>
                </div>
              </>
            ),
          },
        ]
      : []),
  ];
  return (
    <section className="settings rw-print-panel">
      {/* What the photo service offers and how the chart is used decide the choices below: first (user request, 7 December 2026). */}
      <PrintTips
        poster={medium === "poster"}
        {...planIdeas(shown, options)}
        rings={choosesNowWay(shown) ? { fields: options.tickFields ?? TICK_FIELDS, onFields: (tickFields) => onChange({ tickFields }) } : undefined}
        picked={extras}
        onPick={onExtras}
      />
      <PrintTabs tabs={tabs} />
      {onAnswered && <GuideNext onClick={onAnswered} />}
      <PrintRoot className="rw-print-root">{pages}</PrintRoot>
    </section>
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
          en: "Cut out the arrow and put it under the current card – your child moves it along.",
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

/** The arrows' heights on the poster's page, in mm: a poster's cards differ in size by format, so one of them fits. */
export const POSTER_ARROW_MM = [40, 60, 90] as const;

/** Over the poster's arrows to cut out, and under the A4 group where they come: which one and how. */
const POSTER_ARROW_NOTE: EnglishFirst = {
  en: "The arrows for the poster come on an A4 page: cut out the one about as wide as a card, put it under the current card and move it on with a strip of tape.",
  de: "Die Pfeile fürs Poster kommen auf ein A4-Blatt: den ausschneiden, der etwa so breit ist wie eine Karte, unter die Karte legen, die dran ist, und mit einem Streifen Klebeband weiterschieben.",
  zh: "海报用的箭头印在一张 A4 纸上：剪下和卡片差不多宽的那个，放在现在要做的卡片下面，用一小条胶带往前移。",
  hi: "पोस्टर के तीर एक A4 पन्ने पर छपते हैं: जो तीर लगभग एक कार्ड जितना चौड़ा हो उसे काटें, जिस कार्ड की बारी है उसके नीचे रखें और टेप की पट्टी से आगे खिसकाएँ।",
  es: "Las flechas para el póster vienen en una hoja A4: recorte la que tenga más o menos el ancho de una tarjeta, póngala bajo la tarjeta que toca y muévala con una tira de cinta adhesiva.",
  ar: "تأتي أسهم الملصق على ورقة A4: قصّوا السهم الذي يقارب عرض البطاقة، وضعوه تحت البطاقة التي حان دورها، وحرّكوه بشريط لاصق صغير.",
  ru: "Стрелки для постера печатаются на листе А4: вырежьте ту, что примерно с карточку шириной, положите под текущую карточку и передвигайте полоской скотча.",
};

/**
 * The poster's arrows to cut out, printed at home (user request, 7 December 2026: „optional einen Pfeil ausdrucken,
 * dass man sieht, was gerade bzw. als Nächstes dran ist“): the same paper arrow as on an A4 sheet, in three sizes, since
 * a poster's cards are as big as its format makes them – each with its dashed outline and scissors, and the line on
 * which one and how over them.
 */
function PosterArrowPage({ width, height }: { width: number; height: number }) {
  const t = useT();
  return (
    <div className="rw-page pl-poster-arrows" style={{ width: `${width}mm`, height: `${height}mm` }}>
      <p className="pl-poster-arrows-words">{t(POSTER_ARROW_NOTE)}</p>
      <div className="pl-poster-arrows-row">
        {POSTER_ARROW_MM.map((mm) => (
          <span key={mm} className="pl-cut-arrow-shape" style={{ width: `${mm * 0.85}mm`, height: `${mm}mm` }}>
            <span className="pl-cut-arrow-scissors" aria-hidden>
              ✂
            </span>
            <PaperArrow />
          </span>
        ))}
      </div>
    </div>
  );
}

/** Under the A4 print of a plan with rings: what they are for, with `{n}` for how many each card has. */
const TICK_NOTES: Record<TickWay, EnglishFirst> = {
  sticker: {
    en: "Under every card there are {n} circles, one for each day. When your child has done a step, they put a sticker in its next circle – the stickers show what is done, no arrow needed.",
    de: "Unter jeder Karte stehen {n} Kreise, einer für jeden Tag. Hat Ihr Kind einen Schritt geschafft, klebt es einen Aufkleber in den nächsten Kreis – die Aufkleber zeigen, was erledigt ist, ein Pfeil ist nicht nötig.",
    zh: "每张卡片下面有 {n} 个圆圈，每天一个。孩子做完一步，就在下一个圆圈里贴一张贴纸——贴纸会显示做完了什么，不需要箭头。",
    hi: "हर कार्ड के नीचे {n} गोले हैं, हर दिन के लिए एक। बच्चा जब कोई कदम पूरा कर ले, तो अगले गोले में एक स्टिकर चिपकाए – स्टिकर दिखाते हैं कि क्या हो गया, तीर की ज़रूरत नहीं।",
    es: "Debajo de cada tarjeta hay {n} círculos, uno por día. Cuando su peque termina un paso, pega una pegatina en el siguiente círculo: las pegatinas muestran lo que está hecho, sin necesidad de flecha.",
    ar: "تحت كل بطاقة {n} دوائر، دائرة لكل يوم. عندما يُنهي طفلكم خطوة يُلصق ملصقًا في الدائرة التالية – تُظهر الملصقات ما أُنجز، ولا حاجة إلى سهم.",
    ru: "Кружков под каждой карточкой: {n}, по одному на каждый день. Когда ребёнок выполнил шаг, он наклеивает наклейку в следующий кружок – наклейки показывают, что сделано, стрелка не нужна.",
  },
  pen: {
    en: "Under every card there are {n} circles, one for each day. When your child has done a step, they cross out or color in its next circle with a pen – on a laminated sheet, whiteboard marker wipes off again.",
    de: "Unter jeder Karte stehen {n} Kreise, einer für jeden Tag. Hat Ihr Kind einen Schritt geschafft, kreuzt es den nächsten Kreis mit einem Stift an oder malt ihn aus – laminiert lässt sich ein Whiteboard-Stift wieder abwischen.",
    zh: "每张卡片下面有 {n} 个圆圈，每天一个。孩子做完一步，就用笔在下一个圆圈里打个叉或涂满颜色——过塑后用白板笔写的还能擦掉。",
    hi: "हर कार्ड के नीचे {n} गोले हैं, हर दिन के लिए एक। बच्चा जब कोई कदम पूरा कर ले, तो अगले गोले पर पेन से क्रॉस लगाए या उसमें रंग भरे – लैमिनेट करने पर व्हाइटबोर्ड मार्कर फिर से मिट जाता है।",
    es: "Debajo de cada tarjeta hay {n} círculos, uno por día. Cuando su peque termina un paso, tacha o colorea el siguiente círculo con un rotulador; si está plastificado, el rotulador de pizarra se borra.",
    ar: "تحت كل بطاقة {n} دوائر، دائرة لكل يوم. عندما يُنهي طفلكم خطوة يشطب الدائرة التالية أو يلوّنها بقلم – وإذا كانت مغلّفة يُمسح قلم السبورة من جديد.",
    ru: "Кружков под каждой карточкой: {n}, по одному на каждый день. Когда ребёнок выполнил шаг, он зачёркивает или закрашивает ручкой следующий кружок – на заламинированном листе маркер для доски снова стирается.",
  },
};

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
  sheet,
  posterArrow,
}: {
  plan: Plan;
  day: Date;
  options: PlanPrintOptions;
  /** Whether its cards to cut out come with it (the way with cards, on paper). */
  cards: boolean;
  orientation: "landscape" | "portrait";
  /** Whether the sheet itself is printed: not where it goes on a poster. */
  sheet: boolean;
  /** Whether the poster's arrows to cut out come on a page of their own. */
  posterArrow: boolean;
}) {
  const label = useStepLabel();
  const { width, height } = a4Size(orientation);
  const fields = planFields(plan, options);
  const look: PlanLook = { print: true, color: options.color, fields };
  const theme = THEME_BY_ID.get(plan.theme) ?? THEMES[0];
  const cards = wanted ? distinctSteps(plan).map((step) => ({ key: step.id, picture: <ItemPic item={step} lines={!look.color} />, label: label(step) })) : [];
  // A plan whose arrow wanders gets it to cut out in a strip above the sheet, which is that much lower; one with rings to
  // stick or tick needs none.
  const arrow = printsArrow(plan) && !fields;
  const paper = a4Paper("plan", orientation, arrow);
  return (
    <>
      <style>{`@page { size: A4 ${orientation}; margin: 0; }`}</style>
      {sheet && (
        <div className={`rw-page${arrow ? " pl-arrow-page" : ""}`} style={{ width: `${width}mm`, height: `${height}mm` }}>
          {arrow && <CutArrow />}
          <PlanSheet
            plan={plan}
            ticks={undefined}
            linked={NO_LINKED}
            today={day}
            day={day}
            look={look}
            aspect={paper.aspect}
            ratio={paper.width / paper.height}
          />
        </div>
      )}
      {posterArrow && <PosterArrowPage width={width} height={height} />}
      <CutCardPages cards={cards} orientation={orientation} color={look.color} theme={theme} />
      <RitualPages rituals={ritualsOf(plan)} orientation={orientation} color={look.color} theme={theme} />
    </>
  );
}
