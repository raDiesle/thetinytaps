import { type CSSProperties, Fragment } from "react";
import { dayKey, weekOf } from "@/lib/days";
import { type EnglishFirst, type Localized, useAppLanguage, useT } from "@/lib/language";
import { useFigure } from "@/lib/common";
import { tapState } from "@/lib/tapTargets";
import { ControlIcon } from "@/components/ControlIcon";
import { AUTO_TITLES, cellKey, isTemplateTitle, type LinkedDays, weekday } from "./board";
import {
  dayNamesIn,
  isWeekend,
  frameClass,
  prizeClass,
  MARK_BY_ID,
  MARKS,
  type NightLook,
  nightLookOf,
  PLAN_TEMPLATES,
  SLOT_BY_ID,
  type Slot,
  STEP_BY_ID,
  THEME_BY_ID,
  THEMES,
  motifClass,
  themeVars,
} from "./catalog";
import { ALL_PARTS, PartSignPic, SLOT_EMOJI, signSetOf } from "./daySigns";
import { DAY_HEAD, type DayLayout, dayLayout } from "./dayLayout";
import { HourPic, ItemPic, MarkPic, NightPic, PartyPic } from "./pictures";
import { frameRatio } from "./chartPhoto";
import { ChildPhoto, photoHead } from "./ChildPhoto";
import { PhotoOnCard } from "./PhotoOnCard";
import { SheetTitle, titleMarkOf } from "./SheetTitle";
import { PrizeBack, PrizeDeco, RewardWords } from "./RewardField";
import { CHANGE_REWARD, NO_REWARD, PlusSign, RewardActions, SheetAction } from "./SheetAction";
import {
  bigDayCome,
  bigDayStep,
  counting,
  dayPartsOf,
  type FieldSide,
  fieldSideOf,
  daysLater,
  gameOf,
  MAX_STARS,
  MAX_STEPS,
  momentOn,
  type Night,
  nightsOf,
  nightsUntil,
  nowSteps,
  pairsOf,
  partIn,
  type Plan,
  type PlanStep,
  planProgress,
  canMoveRow,
  weekRows,
  splitDone,
  starsGot,
  starsOf,
  stepDone,
  stepLimit,
  stepsOn,
  waitMost,
  WEEK_NIGHTS,
  waitOf,
} from "./plan";
import { groundClass, SheetGround } from "./SheetGround";

/** Over the first of an Erst–Dann pair. */
const FIRST: Localized = { de: "Erst", en: "First", zh: "先", hi: "पहले", es: "Primero", ar: "أولًا", ru: "Сначала" };
/** Over the card to do now. */
const NOW: Localized = { de: "Jetzt", en: "Now", zh: "现在", hi: "अभी", es: "Ahora", ar: "الآن", ru: "Сейчас" };
/** Over the cards after „Jetzt“, and the second of an Erst–Dann pair. */
const THEN: Localized = { de: "Dann", en: "Then", zh: "然后", hi: "फिर", es: "Después", ar: "ثم", ru: "Потом" };
/** Over today's column of a week. */
export const TODAY: Localized = { de: "Heute", en: "Today", zh: "今天", hi: "आज", es: "Hoy", ar: "اليوم", ru: "Сегодня" };

/** „Noch 3-mal schlafen“: the nights until a day of the week, said to the child (each language with its own plural). */
export const SLEEPS_LEFT: Localized<(nights: number) => string> = {
  de: (n) => (n === 1 ? "Noch einmal schlafen" : `Noch ${n}-mal schlafen`),
  en: (n) => (n === 1 ? "One more sleep" : `${n} more sleeps`),
  zh: (n) => (n === 1 ? "再睡一觉" : `再睡${n}觉`),
  hi: (n) => (n === 1 ? "बस एक बार और सोना है" : `बस ${n} बार और सोना है`),
  es: (n) => (n === 1 ? "Falta una noche" : `Faltan ${n} noches`),
  ar: (n) => (n === 1 ? "بقيت ليلة واحدة" : n === 2 ? "بقيت ليلتان" : n <= 10 ? `بقيت ${n} ليالٍ` : `بقيت ${n} ليلة`),
  ru: (n) => (n === 1 ? "Ещё разок поспать" : `Ещё ${n} ${new Intl.PluralRules("ru").select(n) === "few" ? "раза" : "раз"} поспать`),
};

/** At most this many moons count the nights until a day of the week; further days are next week's anyway. */
const MAX_MOONS = 6;

/** What a card is now: done, the one to do now, or one still to come. */
export type StepState = "done" | "now" | "later";

/** How a plan is drawn: on screen with today's ticks, or on paper (no ticks, no today), in colour or grey. */
export interface PlanLook {
  print: boolean;
  color: boolean;
  /**
   * On paper, and on the sheet being made since it looks as it prints: empty rings under every card of a Jetzt – Dann, so many each, for a sticker or a pen stroke when the
   * step is done – chosen in the print wizard (`planFields`), never on the card itself (user request, 4
   * December 2026), and never on the chart in use. The arrow is then left out: the rings show what is done.
   */
  fields?: number;
}

/** The rings to stick or tick per card in one row; more go into a second row, so each stays big enough for a sticker. */
const TICK_ROW = 4;

/** The rows of a card's rings to stick or tick: one up to `TICK_ROW`, else two. */
export const tickRows = (count: number): number => (count > TICK_ROW ? 2 : 1);

/**
 * A printed card's rings for stickers or a pen (`PlanLook.fields`): the Belohnungstafel's big empty rings, in one row or
 * two – no star or number in them, the child fills one each day the step is done.
 */
function TickFields({ count }: { count: number }) {
  const rows = tickRows(count);
  return (
    <span
      className={`pl-stars pl-ticks${rows > 1 ? " two" : ""}`}
      style={{ gridTemplateColumns: `repeat(${Math.ceil(count / rows)}, minmax(0, 1fr))` }}
      aria-hidden
    >
      {Array.from({ length: count }, (_, i) => (
        <span key={i} className="pl-star rw-field">
          <span className="rw-ring" />
        </span>
      ))}
    </span>
  );
}

export const PLAN_SCREEN: PlanLook = { print: false, color: true };

/** A step's words: the grown-up's own or the catalogue's. */
export function useStepLabel() {
  const t = useT();
  return (step: { label?: string; catalog?: string }) => {
    const known = step.catalog ? STEP_BY_ID.get(step.catalog)?.label : undefined;
    return step.label ?? (known ? t(known) : "");
  };
}

/** The heading of a Countdown in hours where none was typed: it counts hours, not sleeps. */
const HOURS_TITLE: EnglishFirst<(name: string) => string> = {
  en: (n) => (n ? `How many more hours for ${n}?` : "How many more hours?"),
  de: (n) => (n ? `Wie viele Stunden wartet ${n} noch?` : "Wie viele Stunden noch?"),
  zh: (n) => `${n}还要等几个小时？`,
  hi: (n) => (n ? `${n} के लिए और कितने घंटे?` : "और कितने घंटे?"),
  es: (n) => (n ? `¿Cuántas horas le faltan a ${n}?` : "¿Cuántas horas faltan?"),
  ar: (n) => (n ? `كم ساعة باقية لـ ${n}؟` : "كم ساعة باقية؟"),
  ru: (n) => (n ? `${n}: сколько ещё часов?` : "Сколько ещё часов?"),
};

/** The heading: the grown-up's own, or one made from the child's name. */
export function usePlanTitle() {
  const t = useT();
  return (plan: Plan) => {
    const own = plan.title.trim();
    const template = PLAN_TEMPLATES.find((tpl) => tpl.id === plan.template)?.title;
    if (plan.view === "countdown" && waitOf(plan) === "hours" && (!own || isTemplateTitle(own, template))) return t(HOURS_TITLE)(plan.childName.trim());
    if (own) return isTemplateTitle(own, template) ? t(template) : own;
    return t(AUTO_TITLES[plan.view === "week" ? "planWeek" : plan.view === "countdown" ? "planCountdown" : "day"])(plan.childName.trim());
  };
}

/**
 * Rows and columns for `count` cards in a box of width / height `aspect`, so each card is as big as it can be (a card is
 * square: a picture without words, as the child doesn't read). As many as fit stay in one row: another row only where
 * it makes the cards clearly bigger (`ROW_GAIN`, user feedback, November 2026). Reading order: left to right, then the
 * next row.
 *
 * The cards always take the best layout for how many there are (user feedback, November 2026: no empty place kept for a
 * ＋ card): a new card is put in with the ＋ at a card's edge, and only then the cards are laid out anew, as big as they
 * can be again.
 */
export function planLayout(count: number, aspect: number, gain = ROW_GAIN): { cols: number; rows: number } {
  let best = { cols: Math.max(1, count), rows: 1, size: 0 };
  for (let rows = 1; rows <= Math.max(1, count); rows++) {
    const cols = Math.ceil(count / rows);
    const size = cardSize({ cols, rows }, aspect);
    if (size > best.size * gain + 1e-9) best = { cols, rows, size };
  }
  return { cols: best.cols, rows: best.rows };
}

/** Width of a card in a grid of `cols` × `rows` when the box is 1 high. */
function cardSize({ cols, rows }: { cols: number; rows: number }, aspect: number): number {
  return Math.min(aspect / cols, 1 / rows);
}

/** How much bigger the cards must get for another row: a day read in one line beats cards a little bigger. */
const ROW_GAIN = 1.15;

/** The same for a whole day without times of day: nearly any gain counts, its pictures fill the sheet. */
const DAY_ROW_GAIN = 1.05;

/** Width / height of a card with star fields: taller than wide, the picture on top and the big fields below it. */
const STAR_CARD = 0.8;

/**
 * Width / height of a card with its circles right of the picture (`Plan.fieldsAt`): wider than tall, the picture a
 * square of the card's whole height and the circles' column beside it (`.pl-counts-right` in `planner.css`).
 */
const RIGHT_CARD = 1.36;

/** Width / height of a printed card with two rows of rings to stick or tick (`TickFields`). */
const TICK_CARD_TWO = 0.68;

/**
 * A plan as one picture, the same on screen, on paper and while it is made or changed: the heading (no date – the
 * switch above says the day), and the cards in the plan's view: Jetzt – Dann (every step in its order, the day's parts
 * in rows of their own, a marker on the one to do – or that one apart and big in a „Jetzt“ field), Erst – Dann (pairs,
 * up to four on a page) or the week in seven columns with moons for the nights until each day. Where the cards count
 * stars (a Zähler above 0, `counting`), each card has its row of star fields and the arrow is left out – the stars show
 * what is done –, and the reward stands at the sheet's end with how many stars are there. With `edit` (the wizard and
 * „Bearbeiten“) the same sheet shows where to add a card (＋), ⚙️ and 🗑️ on each card, the reward and a part's sign, − ＋
 * at a card's stars, or where to set a reward, and its cards and reward are taps of `ChartEditor`. Pure markup – PlanScreen and ChartEditor add the taps through
 * `data-step` and `data-edit` – sized in container units like BoardSheet.
 */
export function PlanSheet({
  plan,
  ticks,
  linked,
  today,
  day = today,
  look,
  aspect,
  ratio,
  fresh,
  edit = false,
  onTitle,
  onRewardWords,
}: {
  plan: Plan;
  /** Ticks shown. */
  ticks: Record<string, number> | undefined;
  linked: LinkedDays;
  /** The real today: its column is marked, and only its cards can be ticked. */
  today: Date;
  /** The day shown in the day views (or the week it is in). */
  day?: Date;
  look: PlanLook;
  /** Width / height of the sheet's room for its cards, less the heading, to lay them out. */
  aspect: number;
  /** Width / height of the whole sheet: a day's times of day are set out on all of it, heading and photo included. */
  ratio: number;
  /** The card just ticked, to pop its tick in. */
  fresh?: string | null;
  /** Being made or changed: the places to add, take away and choose are drawn (`data-edit`), never on paper. */
  edit?: boolean;
  /** While it is made: the heading is typed right where it stands (the child's name makes it where it is empty). */
  onTitle?: (title: string) => void;
  /** While it is made: the reward's own words typed right on the sheet (`RewardWords`). */
  onRewardWords?: (label: string | undefined) => void;
}) {
  const { speechLang } = useAppLanguage();
  const planTitle = usePlanTitle();
  const title = planTitle(plan);
  const theme = THEME_BY_ID.get(plan.theme) ?? THEMES[0];
  const grey = look.print && !look.color;
  const style = grey ? undefined : (themeVars(theme) as CSSProperties);
  const shown = look.print ? undefined : ticks;
  // Only a printed day of a plan whose weekdays differ says which day it is; the screen has the switch above.
  const sub =
    look.print && plan.view !== "week" && plan.view !== "countdown" && !plan.same ? new Intl.DateTimeFormat(speechLang, { weekday: "long" }).format(day) : "";
  const editing = edit && !look.print;
  const props: StepsProps = { plan, ticks: shown, linked, today, day, look, fresh, counts: counting(plan), edit: editing };

  // The child's photo (user request, November 2026): in the head's top left corner; the head grows to hold it.
  // While it is made without a photo, a small example stands beside the heading, so the head is as tall as on paper.
  // A day with times of day has it in the column of their signs instead, above the morning's (`dayBandsOf`).
  const bands = dayBandsOf(props, ratio);
  const head = bands
    ? { className: "rw-head pl-day-head", style: dayHeadStyle(bands.layout, title, sub, !!titleMarkOf(plan.titleMark, undefined)) }
    : photoHead(plan.photo);
  const photo = <ChildPhoto photo={plan.photo} editing={editing} />;

  return (
    <div
      className={`rw-sheet pl-sheet pl-view-${plan.view}${frameClass(plan.frame)}${groundClass(plan.ground)}${motifClass(theme, grey)}${look.print ? " rw-on-paper" : ""}${grey ? " rw-grey" : ""}${editing ? " pl-editing" : ""}${bands ? " pl-banded" : ""}`}
      style={bands ? { ...style, ...bandSizes(bands.layout) } : style}
    >
      <SheetGround ground={plan.ground} theme={theme} />
      <header className={head.className} style={head.style}>
        {plan.photo && photo}
        <SheetTitle
          title={title}
          typed={plan.title}
          auto={planTitle({ ...plan, title: "" })}
          mark={titleMarkOf(plan.titleMark, undefined)}
          editing={editing}
          onTitle={onTitle}
          photo={plan.photo ? undefined : photo}
        />
        {sub && <span className="rw-blank">{sub}</span>}
      </header>
      <div className="rw-body">
        {bands ? (
          <DayBands {...props} bands={bands} onWords={onRewardWords} />
        ) : plan.view === "countdown" ? (
          <Countdown {...props} aspect={aspect} />
        ) : plan.view === "week" ? (
          <WeekColumns {...props} />
        ) : plan.view === "first-then" ? (
          <FirstThen {...props} aspect={aspect} />
        ) : (
          <DaySteps {...props} aspect={aspect} />
        )}
        {/* The reward is always there where the cards count stars, on paper too: „Ohne Belohnung“ shows Tapsi jumping in
            confetti (user request, 4 December 2026, replacing „none on paper“). */}
        {props.counts && plan.view !== "countdown" && !bands && <PlanGoal {...props} onWords={onRewardWords} />}
      </div>
    </div>
  );
}

interface StepsProps {
  plan: Plan;
  ticks: Record<string, number> | undefined;
  linked: LinkedDays;
  today: Date;
  day: Date;
  look: PlanLook;
  fresh?: string | null;
  /** The cards count stars: star fields on them, no arrow, every open card of today tapped for its star. */
  counts: boolean;
  /** Being made or changed (`PlanSheet`'s `edit`). */
  edit: boolean;
}

/**
 * The state of each step of a day: today done, now or later; another day's are done where ticked, else later. Where
 * the cards count stars every open card of today is „now“ – the stars, not an order, show what is done.
 */
function statesOf({ plan, ticks, linked, today, look, counts, edit }: StepsProps, day: Date, steps: PlanStep[]): StepState[] {
  // On paper, and while it is made (which is what will be printed), no day is today (user request, 2 December 2026).
  if (look.print || edit) return steps.map(() => "later");
  const isToday = dayKey(day) === dayKey(today);
  const now = !isToday ? [] : counts ? steps.map((_, i) => i) : nowSteps(plan.view, steps, ticks, linked, day);
  return steps.map((step, i) => (stepDone(ticks, linked, day, step) ? "done" : now.includes(i) ? "now" : "later"));
}

/**
 * One step as a card: its picture, and a tick once done – its number in the day only where grown-ups chose it
 * (`Plan.numbers`, user feedback, November 2026). No word on it – the child doesn't read (user feedback, November
 * 2026); the word is only its name for a mouse's tooltip and read out. While it is made it has ⚙️ and 🗑️ in its top
 * corners and − ＋ beside its stars.
 */
function StepCard({
  day,
  step,
  state,
  number,
  look,
  fresh,
  got = 0,
  small = false,
  counts = false,
  edit = false,
  insert,
  every = false,
  side = "below",
}: {
  day: Date;
  step: PlanStep;
  state: StepState;
  number?: number;
  look: PlanLook;
  fresh?: string | null;
  /** Its stars there today, where it counts stars (`PlanStep.stars`). */
  got?: number;
  small?: boolean;
  /** The plan counts stars: the card keeps the room for them, also with none of its own. */
  counts?: boolean;
  /** Being made or changed: ⚙️ and 🗑️ on it, and its own number of stars set right at them (`StarStep`). */
  edit?: boolean;
  /** While it is made: the ＋ at its edges that put a new card after it (and, `first`, before it too), across a line or down a column. */
  insert?: { axis: "row" | "column"; first: boolean };
  /** The ＋ at its edges put the new card into every day (a week alike every day). */
  every?: boolean;
  /** Where its circles stand, a counting day's choice (`Plan.fieldsAt`): right of the picture or under it. */
  side?: FieldSide;
}) {
  const label = useStepLabel()(step);
  const key = cellKey(day, step.id);
  const stars = starsOf(step);
  // Rings on paper for stickers or a pen (`PlanLook.fields`): the card is laid out like one that counts stars.
  const fields = look.fields ?? 0;
  // A card that counts stars lays out its circles by the plan's choice; the printed rings of a Zeitplan stay under it.
  const rings = !fields && (stars > 0 || counts);
  const opens = !look.print && !edit && state === "now" && !!gameOf(step);
  return (
    <div
      className={`pl-card ${state}${small ? " small" : ""}${stars || counts || fields ? " has-stars" : ""}${rings ? ` pl-fields-${side}` : ""}${fresh === key ? " fresh" : ""}`}
      data-step={look.print ? undefined : key}
      data-state={look.print ? undefined : state}
      data-tap={look.print ? undefined : tapState({ goal: state === "now", done: state === "done" })}
      role={opens ? "group" : "img"}
      aria-label={label}
      title={look.print ? undefined : label}
    >
      {opens && <OpenGame cell={key} label={label} />}
      {number !== undefined && <span className="pl-number">{number}</span>}
      {edit && <CardActions cell={key} label={label} />}
      {edit && <CardSwap cell={key} label={label} />}
      {edit && insert && <InsertCard cell={key} axis={insert.axis} first={insert.first} every={every} />}
      <span className="pl-emoji pl-card-pic">
        <CardPicture item={step} lines={look.print && !look.color} edit={edit} />
      </span>
      {fields > 0 ? <TickFields count={fields} /> : rings && <CardRings stars={stars} got={look.print ? 0 : got} side={side} edit={edit ? key : undefined} />}
      {state === "done" && !stars && (
        <span className="pl-tick" aria-hidden>
          ✓
        </span>
      )}
    </div>
  );
}

/** „Open the game“ on a card that has a game of the site (Zähne putzen, „Wie geht's dir?“), before its name. */
const OPEN_GAME: EnglishFirst = {
  en: "Open the game",
  de: "Spiel öffnen",
  zh: "打开游戏",
  hi: "खेल खोलें",
  es: "Abrir el juego",
  ar: "افتحوا اللعبة",
  ru: "Открыть игру",
};

/**
 * The small round in the top right corner of a card whose step is a game of this site, on the chart in use (user
 * request, 8 December 2026): its tap opens that game (`data-open-game`, `PlanScreen`), while a tap on the card itself
 * ticks it at once like any other card. Only on the card to do now, never while the chart is made or on paper. Still –
 * a drawn ▶ like the games' own play sign, no glow or motion.
 */
function OpenGame({ cell, label }: { cell: string; label: string }) {
  const t = useT();
  const name = `${t(OPEN_GAME)}: ${label}`;
  return (
    <button type="button" className="pl-open-game" data-open-game={cell} aria-label={name} title={name}>
      <ControlIcon kind="play" />
    </button>
  );
}

/** The star a plan's fields get: the Belohnungstafel's own sticker, so both kinds of chart fill alike. */
const STAR = MARK_BY_ID.get("stern") ?? MARKS[0];

/** − and ＋ at a card's stars. */
const FEWER_STARS: Localized = {
  de: "Ein Stern weniger",
  en: "One star fewer",
  zh: "少一颗星",
  hi: "एक सितारा कम",
  es: "Una estrella menos",
  ar: "نجمة أقل",
  ru: "На звезду меньше",
};
const MORE_STARS: Localized = {
  de: "Ein Stern mehr",
  en: "One star more",
  zh: "多一颗星",
  hi: "एक सितारा ज़्यादा",
  es: "Una estrella más",
  ar: "نجمة أكثر",
  ru: "На звезду больше",
};

/**
 * A row of star fields, big dashed rings like the Belohnungstafel's fields (user feedback, November 2026: the small
 * dots of the generalised plan looked poorer than the board of before), filled with its star sticker as the child taps,
 * the newest popping in: a Countdown's night under its picture. A counting card's circles are `CardRings`.
 */
function StarFields({ stars, got }: { stars: number; got: number }) {
  return (
    <span className="pl-stars" aria-hidden>
      {Array.from({ length: stars }, (_, i) => (
        <span key={i} className={`pl-star rw-field${i < got ? " filled" : ""}${i === got - 1 ? " last" : ""}${i === stars - 1 ? " pl-star-end" : ""}`}>
          <span className="rw-ring">
            {i < got && (
              <span className="rw-mark">
                <MarkPic mark={STAR} />
              </span>
            )}
          </span>
        </span>
      ))}
    </span>
  );
}

/** The room a card gives its circles, width / height: a column right of the picture, or a strip under it (`planner.css`). */
const RING_ROOM: Record<FieldSide, number> = { right: 0.36, below: 2.3 };

/**
 * Rows and columns for a card's `count` circles in its room of width / height `aspect`, so each is as big as the room
 * allows (user request, 7 December 2026: a few circles use the room well) – the same search as the cards' own layout,
 * fewer rows where the size is the same.
 */
export function ringLayout(count: number, aspect: number): { cols: number; rows: number } {
  return planLayout(Math.max(1, count), aspect, 1);
}

/**
 * A counting card's circles, in a column right of its picture or a strip under it (`Plan.fieldsAt`), each as big as
 * that room allows for how many there are (`ringLayout`): one or two circles stand as big as the room's narrow side,
 * more get smaller, in a second row or column where that keeps them bigger. Filled with the star sticker as the child
 * taps, the newest popping in; on paper empty rings. While it is made − and ＋ lie on the card's bottom frame at the
 * ends of the circles' room, taking none of it (user request, 7 December 2026: a single circle stands as big as the
 * pale one of a card without any) – no number, the circles show how many –, − pales the circle it would take. A card
 * with none shows its first circle pale and dashed, with the drawn ＋ in it and „Belohnungsfeld hinzufügen“ beside it
 * where there is room (user feedback, 1 December 2026: a lone ＋ said nothing), exactly as big as that circle will be.
 */
function CardRings({ stars, got, side, edit }: { stars: number; got: number; side: FieldSide; edit?: string }) {
  const t = useT();
  const add = !!edit && stars === 0;
  const count = Math.max(1, stars);
  const { cols, rows } = ringLayout(count, RING_ROOM[side]);
  const words = t(ADD_STAR_FIELD);
  return (
    <>
      <span className={`pl-rings${edit ? " pl-rings-edit" : ""}`} aria-hidden={!edit}>
        <span className="pl-rings-grid" style={{ "--pl-cols": cols, "--pl-rows": rows } as CSSProperties}>
          {add ? (
            <span className="pl-star pl-star-add" data-edit="stars" data-cell={edit} data-by={1} role="button" tabIndex={0} title={words} aria-label={words}>
              <span className="pl-star-add-ring">
                <PlusSign />
              </span>
            </span>
          ) : (
            Array.from({ length: stars }, (_, i) => (
              <span key={i} className={`pl-star rw-field${i < got ? " filled" : ""}${i === got - 1 ? " last" : ""}${i === stars - 1 ? " pl-star-end" : ""}`}>
                <span className="rw-ring">
                  {i < got && (
                    <span className="rw-mark">
                      <MarkPic mark={STAR} />
                    </span>
                  )}
                </span>
              </span>
            ))
          )}
        </span>
        {add && (
          <span className="pl-star-add-text" aria-hidden>
            {words}
          </span>
        )}
      </span>
      {/* On the card itself, so they lie on its frame (`planner.css`). */}
      {edit && !add && <StarStep cell={edit} by={-1} off={false} />}
      {edit && !add && <StarStep cell={edit} by={1} off={stars >= MAX_STARS} />}
    </>
  );
}

/**
 * While a chart is made: − or ＋ at a card's stars, its own number of them (user feedback, November 2026: every single
 * task its own count, right where its stars are). `ChartEditor` does the change by `data-edit="stars"`; one that can do
 * nothing keeps its place unseen, so the other doesn't jump.
 */
function StarStep({ cell, by, off, every = false }: { cell: string; by: 1 | -1; off: boolean; every?: boolean }) {
  const t = useT();
  const label = t(by > 0 ? MORE_STARS : FEWER_STARS);
  return (
    <span
      className={`pl-star-step ${by > 0 ? "more" : "less"}${off ? " off" : ""}`}
      data-edit={off ? undefined : "stars"}
      data-cell={cell}
      data-by={by}
      data-every={every ? "" : undefined}
      role="button"
      tabIndex={off ? -1 : 0}
      aria-label={label}
      aria-hidden={off}
      title={label}
    >
      <PlusSign minus={by < 0} />
    </span>
  );
}

/** The words beside a card's first, pale circle. */
const ADD_STAR_FIELD: EnglishFirst = {
  en: "Add a reward field",
  de: "Belohnungsfeld hinzufügen",
  zh: "添加奖励格",
  hi: "इनाम का खाना जोड़ें",
  es: "Añadir casilla de premio",
  ar: "إضافة خانة مكافأة",
  ru: "Добавить поле для награды",
};

/**
 * 🗑️ of a card while it is made, a small round on its top left corner (user feedback, 6 December 2026) – with `every`
 * the week grid's row, every day's card alike. Its ⇄ sits on the top right corner (`CardSwap`).
 */
function CardActions({ cell, label, every = false }: { cell: string; label: string; every?: boolean }) {
  const t = useT();
  return (
    <SheetAction
      act="delete"
      bare
      ask={t(DELETE_ASK).replace("{name}", label)}
      data={{ "data-edit": "delete-card", "data-cell": cell, "data-every": every ? "" : undefined }}
    />
  );
}

/**
 * A card's picture, as big as its card allows and in its middle (user feedback, 1 December 2026). While it is made an
 * own photo carries its words and sticker to change right there (`PhotoOnCard`).
 */
function CardPicture({ item, lines, edit = false }: { item: PlanStep; lines: boolean; edit?: boolean }) {
  return (
    <span className="pl-pic">
      <span className="pl-pic-art" aria-hidden>
        <ItemPic item={item} lines={lines} />
      </span>
      {edit && item.photo && <PhotoOnCard photo={item.photo} card={item.catalog} />}
    </span>
  );
}

/**
 * ⇄ of a card while it is made: a small round on the card's top right corner, across from the 🗑️, lying on the frame's
 * corner rather than over the picture's middle (user feedback, 1 and 6 December 2026). With `every` the week grid's row,
 * every day's card alike.
 */
function CardSwap({ cell, label, every = false }: { cell: string; label: string; every?: boolean }) {
  const t = useT();
  return (
    <SheetAction
      act="swap"
      bare
      ask={t({
        de: "„{name}“ austauschen",
        en: "Swap “{name}”",
        zh: "更换“{name}”",
        hi: "“{name}” बदलें",
        es: "Cambiar «{name}»",
        ar: "تبديل «{name}»",
        ru: "Заменить «{name}»",
      }).replace("{name}", label)}
      data={{ "data-edit": "card", "data-cell": cell, "data-every": every ? "" : undefined }}
    />
  );
}

/** The question beside a 🗑️ under the mouse, with the name of what it takes. */
const DELETE_ASK: Localized = {
  de: "„{name}“ löschen?",
  en: "Delete “{name}”?",
  zh: "删除“{name}”？",
  hi: "“{name}” मिटाएँ?",
  es: "¿Borrar «{name}»?",
  ar: "حذف «{name}»؟",
  ru: "Удалить «{name}»?",
};

/**
 * The reward at the end of a plan that counts stars: its picture and its name – no count of stars under it (user
 * feedback, November 2026: on paper it is in the way, and the fields show the stars anyway) – in its look of „Stil“
 * (`REWARD_FRAMES`), so it is plainly not one of the cards. „Ohne Belohnung“ is Tapsi jumping in confetti, printed like
 * any reward (user request, 4 December 2026). While the plan is made it is a tap to change it, its words typed on it.
 */
function PlanGoal({ plan, ticks, linked, day, look, edit: making, onWords }: StepsProps & { onWords?: (label: string | undefined) => void }) {
  const t = useT();
  // Never a tap or a box for words on paper.
  const edit = making && !look.print;
  const { count, goal } = planProgress(plan, ticks, linked, day);
  const reward = plan.reward ?? null;
  const lines = look.print && !look.color;
  return (
    <div
      className={`pl-goal${prizeClass(plan.rewardFrame)}${!look.print && count >= goal ? " reached" : ""}`}
      data-edit={edit ? "reward" : undefined}
      title={edit ? t(CHANGE_REWARD) : reward ? undefined : t(NO_REWARD)}
    >
      {edit && <RewardActions />}
      <PrizeDeco frame={plan.rewardFrame} />
      <span className="pl-goal-pic" aria-hidden>
        <PrizeBack frame={plan.rewardFrame} />
        {reward ? <ItemPic item={reward} kind="reward" lines={lines} /> : <PartyPic lines={lines} />}
      </span>
      {reward && <RewardWords reward={reward} className="pl-goal-label" editing={edit} onWords={onWords} />}
    </div>
  );
}

/** The Fertig-Kiste of a day on screen, or nothing on paper and on a day without steps. */
function dayBox({ look, day, fresh }: StepsProps, steps: PlanStep[], done: PlanStep[], open: PlanStep[]) {
  if (look.print || steps.length === 0) return null;
  return <DoneBox day={day} done={done} fresh={fresh} full={open.length === 0} />;
}

/** „Noch keine Schritte“: a plan with nothing on this day yet. */
function NoSteps() {
  const t = useT();
  return (
    <p className="pl-empty">
      {t({
        de: "Noch keine Schritte – unter „Bearbeiten“ hinzufügen.",
        en: "No steps yet – add some under “Edit”.",
        zh: "还没有步骤——请在“编辑”里添加。",
        hi: "अभी कोई क़दम नहीं – “बदलें” में जोड़ें।",
        es: "Aún no hay pasos: añádalos en «Editar».",
        ar: "لا توجد خطوات بعد – أضيفوها في «تعديل».",
        ru: "Пока нет шагов – добавьте их в разделе «Редактировать».",
      })}
    </p>
  );
}

/**
 * A part's sign before its line: the painted sun and moon by default, another set or a picture or photo of its own
 * where one was swapped (`PartSignPic`), big, as it stands for the whole line; its name only read out. While the plan
 * is made it carries ⇄ on its top right, which opens the part's signs – a tap on the sign does too, where „Ohne
 * Zeichen“ hides the signs of every part (user request, 27 November 2026: never a „Zeichen“ choice in the band) –, and
 * 🗑️ on its top left, which takes this time of day off the chart, its cards joining the nearest part left (user request,
 * 6 December 2026: the times of day are changed right on the sheet, never chosen in the band; `PartAdd` gives one
 * back). Both are small rounds without words on the sign's corners, so the sign is as big as on paper (user feedback,
 * 6 December 2026: „Tauschen“ and „Löschen“ under it took its room). Hidden signs leave a pale „＋ Zeichen“ in their
 * place while the plan is made, which brings them back.
 */
function PartName({ plan, part, lines, edit }: { plan: Plan; part: Slot; lines: boolean; edit: boolean }) {
  const t = useT();
  const slot = SLOT_BY_ID.get(part);
  if (!slot) return null;
  const name = t(slot.label);
  const remove = edit && (
    <SheetAction act="delete" bare ask={t(REMOVE_PART).replace("{name}", name)} data={{ "data-edit": "remove-part", "data-part": part }} />
  );
  if (!signSetOf(plan.signs))
    return edit ? (
      <span className="pl-part">
        <span className="pl-part-none" data-edit="show-signs" role="button" tabIndex={0} title={t(SHOW_SIGNS)} aria-label={t(SHOW_SIGNS)}>
          <PlusSign />
          <span className="pl-add-text">{t(SIGN_WORD)}</span>
        </span>
        {remove}
      </span>
    ) : null;
  return (
    <span className="pl-part">
      <span
        className="pl-part-sign"
        role={edit ? "button" : "img"}
        tabIndex={edit ? 0 : undefined}
        aria-label={name}
        title={name}
        data-edit={edit ? "part-sign" : undefined}
        data-part={edit ? part : undefined}
      >
        <span className="pl-part-sign-in">
          <PartSignPic chart={plan} part={part} lines={lines} />
        </span>
        {edit && (
          <>
            {remove}
            <SheetAction act="swap" bare ask={t(SWAP_SIGN).replace("{name}", name)} data={{ "data-edit": "part-sign", "data-part": part }} />
          </>
        )}
      </span>
    </span>
  );
}

/**
 * Where a time of day was taken away, while the plan is made: a thin line in its place, „＋ Mittag“, which gives it
 * back, empty; on a whole day one „＋ Tageszeiten“ under its line, which parts it into morning, midday and evening again,
 * its cards shared out in their order (user request, 6 December 2026).
 */
function PartAdd({ part }: { part?: Slot }) {
  const t = useT();
  const slot = part && SLOT_BY_ID.get(part);
  const text = slot ? t(slot.label) : t(TIMES_OF_DAY);
  const ask = slot ? t(ADD_PART).replace("{name}", text) : t(ADD_PARTS);
  return (
    <span className="pl-part-add" data-edit="add-part" data-part={part} role="button" tabIndex={0} title={ask} aria-label={ask}>
      <PlusSign />
      <span className="pl-add-text">{text}</span>
    </span>
  );
}

/** The times of day of a chart, as a whole. */
export const TIMES_OF_DAY: EnglishFirst = {
  en: "Times of day",
  de: "Tageszeiten",
  zh: "时段",
  hi: "दिन के समय",
  es: "Momentos del día",
  ar: "أوقات اليوم",
  ru: "Время суток",
};

/**
 * 🗑️ on a part: its name under the mouse, read out; `{name}` is the part („Mittags“). A plain name, never a question: a
 * tap removes at once (user feedback, 6 December 2026: no confirmation).
 */
export const REMOVE_PART: EnglishFirst = {
  en: "Remove “{name}” with its cards",
  de: "„{name}“ mit den Karten entfernen",
  zh: "去掉“{name}”和它的卡片",
  hi: "“{name}” को कार्डों के साथ हटाएँ",
  es: "Quitar «{name}» con sus tarjetas",
  ar: "إزالة «{name}» مع بطاقاتها",
  ru: "Убрать «{name}» вместе с карточками",
};

/** A time of day taken away, given back: `{name}` is the part. */
const ADD_PART: EnglishFirst = {
  en: "Add “{name}” again",
  de: "„{name}“ wieder hinzufügen",
  zh: "重新加上“{name}”",
  hi: "“{name}” फिर से जोड़ें",
  es: "Volver a añadir «{name}»",
  ar: "إضافة «{name}» من جديد",
  ru: "Снова добавить «{name}»",
};

/** A whole day parted again into morning, midday and evening. */
const ADD_PARTS: EnglishFirst = {
  en: "Split the day into morning, midday and evening",
  de: "Den Tag in Früh, Mittag und Abend teilen",
  zh: "把一天分成早上、中午和晚上",
  hi: "दिन को सुबह, दोपहर और शाम में बाँटें",
  es: "Dividir el día en mañana, mediodía y noche",
  ar: "تقسيم اليوم إلى صباح وظهر ومساء",
  ru: "Разделить день на утро, день и вечер",
};

/** The word of a part's sign while the plan is made. */
export const SIGN_WORD: EnglishFirst = { en: "Symbol", de: "Zeichen", zh: "标志", hi: "चिह्न", es: "Símbolo", ar: "علامة", ru: "Знак" };

/** The pale place of hidden signs: what a tap does. */
const SHOW_SIGNS: EnglishFirst = {
  en: "Show the symbols for the times of day",
  de: "Zeichen der Tageszeiten zeigen",
  zh: "显示时段的标志",
  hi: "दिन के समय के चिह्न दिखाएँ",
  es: "Mostrar los símbolos de los momentos del día",
  ar: "إظهار علامات أوقات اليوم",
  ru: "Показать знаки времени суток",
};

/** ⇄ on a part's sign; `{name}` is the part („Morgens“). */
const SWAP_SIGN: EnglishFirst = {
  en: "Swap the symbol for “{name}”",
  de: "Zeichen für „{name}“ austauschen",
  zh: "更换“{name}”的标志",
  hi: "“{name}” का चिह्न बदलें",
  es: "Cambiar el símbolo de «{name}»",
  ar: "تبديل علامة «{name}»",
  ru: "Сменить знак «{name}»",
};

/** „Karte dazu“: the ＋ of a place to add a card, also what it reads out. */
const ADD_CARD: Localized = {
  de: "Karte dazu",
  en: "Add a card",
  zh: "添加卡片",
  hi: "कार्ड जोड़ें",
  es: "Añadir tarjeta",
  ar: "إضافة بطاقة",
  ru: "Добавить карточку",
};

/** The few words at every place that adds a card: „Schritt hinzufügen“ (user request, 27 November 2026). */
const ADD_STEP: EnglishFirst = {
  en: "Add a step",
  de: "Schritt hinzufügen",
  zh: "添加步骤",
  hi: "क़दम जोड़ें",
  es: "Añadir paso",
  ar: "إضافة خطوة",
  ru: "Добавить шаг",
};

/**
 * What an insert on a card's edge shows: a drawn ＋ and its few words, on a tab in the frame's colour that grows out of
 * the card's edge, as if part of its frame (user request, 27 November 2026: the round ＋ floating over the edge looked
 * loose). Across a line the tab stands upright and its words run up it; down a column it hangs below the card.
 */
function InsertTab({ label }: { label: string }) {
  return (
    <>
      <span className="pl-insert-sign">
        <PlusSign />
      </span>
      <span className="pl-insert-text">{label}</span>
    </>
  );
}

/**
 * While a plan is made, where nothing stands yet: the one place to add a card to an empty day, an empty part of the
 * day or an empty column of the week. Beside cards a new one comes with the ＋ at their edges (`InsertCard`), so no
 * empty place is kept for it (user feedback, November 2026).
 */
function AddCard({ part, day, small = false, every = false }: { part?: Slot; day?: string; small?: boolean; every?: boolean }) {
  const t = useT();
  return (
    <span
      className={`pl-add${small ? " small" : ""}`}
      data-edit="add"
      data-part={part}
      data-day={day}
      data-every={every ? "" : undefined}
      role="button"
      tabIndex={0}
      aria-label={t(ADD_CARD)}
      title={t(ADD_CARD)}
    >
      <PlusSign />
      <span className="pl-add-text">{t(ADD_STEP)}</span>
    </span>
  );
}

/** What each insert says under the mouse and reads out: where the new card goes. */
const INSERT_NAMES: Record<"row" | "column", Record<"before" | "after", Localized>> = {
  row: {
    before: {
      de: "Karte links davor einfügen",
      en: "Insert a card on the left",
      zh: "在左边插入卡片",
      hi: "बाईं ओर कार्ड जोड़ें",
      es: "Insertar una tarjeta a la izquierda",
      ar: "إدراج بطاقة على اليسار",
      ru: "Вставить карточку слева",
    },
    after: {
      de: "Karte rechts dahinter einfügen",
      en: "Insert a card on the right",
      zh: "在右边插入卡片",
      hi: "दाईं ओर कार्ड जोड़ें",
      es: "Insertar una tarjeta a la derecha",
      ar: "إدراج بطاقة على اليمين",
      ru: "Вставить карточку справа",
    },
  },
  column: {
    before: {
      de: "Karte darüber einfügen",
      en: "Insert a card above",
      zh: "在上面插入卡片",
      hi: "ऊपर कार्ड जोड़ें",
      es: "Insertar una tarjeta arriba",
      ar: "إدراج بطاقة في الأعلى",
      ru: "Вставить карточку выше",
    },
    after: {
      de: "Karte darunter einfügen",
      en: "Insert a card below",
      zh: "在下面插入卡片",
      hi: "नीचे कार्ड जोड़ें",
      es: "Insertar una tarjeta abajo",
      ar: "إدراج بطاقة في الأسفل",
      ru: "Вставить карточку ниже",
    },
  },
};

/**
 * One insert while a plan is made: a ＋ that puts a new card right before or after `cell` (user feedback, November
 * 2026: WYSIWYG, left or right of any card). `gap` makes it the round ＋ standing in the room between two cards of a
 * line, its words under it where that room is wide enough (user feedback, 5 December 2026: the tabs on the cards' edges
 * were cut off at the sheet's edges and looked stuck on); otherwise it is a round ＋ on the card's edge, centred in the
 * room beside it (`InsertCard`).
 */
function InsertButton({
  cell,
  axis,
  side,
  every,
  gap = false,
}: {
  cell: string;
  axis: "row" | "column";
  side: "before" | "after";
  every: boolean;
  gap?: boolean;
}) {
  const t = useT();
  return (
    <span
      className={gap ? "pl-gap-add" : `pl-insert pl-insert-${axis} ${side}`}
      data-edit="insert"
      data-cell={cell}
      data-side={side}
      data-every={every ? "" : undefined}
      role="button"
      tabIndex={0}
      aria-label={t(INSERT_NAMES[axis][side])}
      title={t(INSERT_NAMES[axis][side])}
    >
      <InsertTab label={t(ADD_STEP)} />
    </span>
  );
}

/**
 * While a plan is made, where its cards don't stand in one line: the ＋ on a card's edge – after it, and on the first
 * card before it too, so the first card carries two (user request, 27 November 2026: the two ＋ on the first card, not
 * on the last). Under the mouse a bar shows where the card goes. `axis` says whether the cards run across (a grid of
 * rows) or down (a week's column). A line of cards puts its ＋ between the cards instead (`InsertGap`).
 */
function InsertCard({ cell, axis, first, every }: { cell: string; axis: "row" | "column"; first: boolean; every: boolean }) {
  const sides: ("before" | "after")[] = first ? ["before", "after"] : ["after"];
  return (
    <>
      {sides.map((side) => (
        <InsertButton key={side} cell={cell} axis={axis} side={side} every={every} />
      ))}
    </>
  );
}

/** The room between two cards of a line while it is made, holding the ＋ that puts a new card there (`InsertButton gap`). */
function InsertGap({ cell, side }: { cell: string; side: "before" | "after" }) {
  return (
    <li className="pl-gap">
      <InsertButton cell={cell} axis="row" side={side} every={false} gap />
    </li>
  );
}

/**
 * The marker of a Jetzt – Dann on screen: an arrow cut out of red card, a strip of tape on its tail, as a grown-up would
 * cut one at home (user feedback, November 2026) – it points up at the card to do from below it. Its edges are a little
 * uneven on purpose, cut by hand. Also the picture of „Pfeil wandert“ in the wizard.
 */
export function PaperArrow({ className = "" }: { className?: string }) {
  return (
    <svg className={`pl-paper-arrow ${className}`} viewBox="0 0 100 120" aria-hidden>
      <path d="M51 3 L95 49 L69 47.5 L67.5 115 L34 117.5 L32.5 49.5 L6 52 Z" fill="#e8590c" stroke="#a83a06" strokeWidth="3" strokeLinejoin="round" />
      {/* The card's lighter grain along one side, and a pencil line left from drawing it before cutting. */}
      <path d="M51 9 L86 47" stroke="#ff8a4c" strokeWidth="4" strokeLinecap="round" opacity="0.7" />
      <path d="M40 55 L41 108" stroke="#8a3005" strokeWidth="1.2" strokeDasharray="4 5" opacity="0.5" />
      <rect x="22" y="86" width="58" height="17" rx="1.5" fill="#fffbe6" opacity="0.78" transform="rotate(-8 51 94)" />
    </svg>
  );
}

/**
 * Jetzt – Dann: one day's steps as cards in their order, a row per part of the day (Morgen, Abend) with its sun or moon
 * before it. As it is printed every card stays in its place, read from the top left to the bottom right, and a marker –
 * a paper arrow the child moves on (`PaperArrow`) – points up at the card to do; a done card keeps its place with a
 * tick. With the „Jetzt“ field (`nowField`) the card to do stands apart under a pointing hand, big and in front, the
 * rest follows smaller beyond a line, and a done card leaves for the Fertig-Kiste below, as on a Velcro board
 * at home – so on paper that board is empty frames, and the cards come on a page of their own to cut out.
 */
function DaySteps(props: StepsProps & { aspect: number }) {
  const { plan, ticks, linked, day, look, aspect, counts, edit } = props;
  const steps = stepsOn(plan, day);
  const field = hasField(props);
  if (field && look.print) return <FieldFrames count={steps.length} aspect={aspect} />;
  const states = statesOf(props, day, steps);
  const { open, done } = field ? splitDone(steps, ticks, linked, day) : { open: steps, done: [] };
  const lead = field ? open.find((step) => states[steps.indexOf(step)] === "now") : undefined;
  const rest = open.filter((step) => step !== lead);
  // Only beside the „Jetzt“ field the times of day are lines here (`DayBands` draws them everywhere else): a part whose
  // cards are all done is left out.
  const parts = steps.length > 0 ? dayPartsOf(plan) : [];
  const lines = (parts.length > 0 ? parts : [undefined])
    .map((part) => ({ part, steps: rest.filter((step) => partIn(step, parts) === part) }))
    .filter((line) => line.steps.length > 0);
  const named = parts.length > 0;
  const signs = named && !!signSetOf(plan.signs);
  const box = field ? dayBox(props, steps, done, open) : null;
  // The room for the rows: the sheet less its heading and the box, less the „Jetzt“ column and the reward (always
  // there with stars: „Ohne Belohnung“ is printed too).
  // Nothing here may depend on `edit`: the sheet being made has the rows it is printed with (user request, 17 December 2026).
  const width = (lead ? 0.62 : 1) * (counts ? 0.82 : 1);
  const insertable = edit && steps.length < stepLimit(steps);
  const ratio = cardRatio(props);
  const room = aspect * (box ? 1.5 : 1.12) * width;
  const layout = named ? dayLayout({ counts: lines.map((line) => line.steps.length), sheet: room, ratio, signs, head: 0 }) : null;
  const rowsOf = (count: number) => planLayout(Math.max(1, count), room / ratio, DAY_ROW_GAIN);
  const most = layout ? Math.max(...layout.bands.map(({ cols }) => cols)) : 0;
  return (
    <div className={dayClass(props)}>
      {steps.length === 0 &&
        (edit ? (
          <ol className="pl-steps pl-line">
            <li className="pl-slot">
              <AddCard />
            </li>
          </ol>
        ) : (
          <NoSteps />
        ))}
      {open.length > 0 ? (
        <div className={`pl-flow${lead ? " has-now" : ""}`}>
          {lead && (
            <div className="pl-now">
              <NowSign />
              <div className="pl-slot">
                <DayCard {...props} steps={steps} states={states} step={lead} />
              </div>
            </div>
          )}
          {lines.length > 0 && (
            <div className="pl-then">
              {lines.map(({ part, steps: row }, at) => {
                const { cols, rows } = layout ? layout.bands[at] : rowsOf(row.length);
                // A day being made with room for more cards puts its ＋ between them (`InsertGap`), in items that take no
                // room, so every card keeps the size and place it has on paper (user request, 6 December 2026).
                const gaps = insertable;
                // How many cards share a row and their shape: they keep it however tall the row is (`.pl-line`, `.pl-fit`).
                // Beside the „Jetzt“ field every line counts as many as the fullest, so all pictures are one size.
                const lineShape = (n: number) => ({ "--n": Math.max(1, n, most), "--ratio": ratio }) as CSSProperties;
                const rowShape = {
                  flexGrow: layout ? layout.bands[at].height : 1,
                  "--rows": rows,
                  "--pl-sign": layout ? `${((layout.sign / layout.width) * width * 100).toFixed(1)}cqw` : undefined,
                } as CSSProperties;
                const inLine = rows === 1;
                return (
                  <div
                    key={part ?? "day"}
                    className={`pl-row${signs ? " pl-row-named" : ""}${part ? ` pl-row-part rw-tint-${partClass(part)}` : ""}`}
                    style={rowShape}
                  >
                    {part && signs && <PartName plan={plan} part={part} lines={look.print && !look.color} edit={edit} />}
                    <ol
                      className={`pl-steps${inLine ? " pl-line" : " pl-fit"}${gaps ? " pl-gapped" : ""}${gaps && !inLine ? " pl-gap-grid" : ""}`}
                      style={
                        inLine
                          ? lineShape(row.length)
                          : {
                              ...lineShape(cols),
                              gridTemplateColumns: gaps ? `repeat(${cols}, 0px minmax(0, 1fr)) 0px` : `repeat(${cols}, minmax(0, 1fr))`,
                              gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`,
                            }
                      }
                    >
                      <RowCards {...props} steps={steps} states={states} row={row} cols={cols} gaps={gaps} insertable={insertable} />
                    </ol>
                  </div>
                );
              })}
              {edit && parts.length === 0 && <PartAdd />}
            </div>
          )}
        </div>
      ) : null}
      {box}
    </div>
  );
}

/** Whether the card to do stands apart in the „Jetzt“ field: never where the stars show what is done, nor while the plan is made. */
const hasField = ({ plan, counts, edit }: StepsProps) => !!plan.nowField && !counts && !edit;

/**
 * Width / height of a day's cards: square, or taller with star fields or printed rings under the picture (`STAR_CARD`),
 * taller still with two rows of them, or wider with the circles right of it.
 */
function cardRatio({ plan, look, counts }: StepsProps): number {
  const fields = look.fields ?? 0;
  if (fields) return tickRows(fields) > 1 ? TICK_CARD_TWO : STAR_CARD;
  return counts ? (fieldSideOf(plan) === "right" ? RIGHT_CARD : STAR_CARD) : 1;
}

/** A day view's classes: what its cards carry, and whether the paper arrow marks the one to do. */
function dayClass(props: StepsProps): string {
  const { plan, look, counts } = props;
  const fields = look.fields ?? 0;
  return `pl-dayview${hasField(props) ? "" : " pl-marked"}${counts || fields ? " pl-counts" : ""}${counts && !fields && fieldSideOf(plan) === "right" ? " pl-counts-right" : ""}${fields && tickRows(fields) > 1 ? " pl-ticks-two" : ""}`;
}

/** A day's step as its card: its state, number and stars among the day's `steps`. */
function DayCard({
  plan,
  ticks,
  linked,
  day,
  look,
  fresh,
  counts,
  edit,
  steps,
  states,
  step,
  insert,
}: StepsProps & { steps: PlanStep[]; states: StepState[]; step: PlanStep; insert?: { axis: "row"; first: boolean } }) {
  const at = steps.indexOf(step);
  return (
    <StepCard
      day={day}
      step={step}
      state={states[at]}
      number={plan.numbers ? at + 1 : undefined}
      look={look}
      fresh={fresh}
      got={starsGot(ticks, linked, day, step)}
      counts={counts}
      edit={edit}
      insert={insert}
      side={fieldSideOf(plan)}
    />
  );
}

/**
 * One line's or band's cards, `cols` in a row: with `gaps` (the plan being made) the ＋ stands between them in items of
 * no width (`InsertGap`), one before the first card and one after each – so it lies in the middle between two cards,
 * never glued to one card's edge (user feedback, 5 December 2026).
 */
function RowCards(props: StepsProps & { steps: PlanStep[]; states: StepState[]; row: PlanStep[]; cols: number; gaps: boolean; insertable: boolean }) {
  const { steps, states, row, cols, gaps, insertable, day, counts, edit, look } = props;
  return row.map((step, i) => (
    <Fragment key={step.id}>
      {/* A further row's first column: an empty one, the ＋ between the rows is the row above's last. */}
      {gaps && i % cols === 0 && (i === 0 ? <InsertGap cell={cellKey(day, step.id)} side="before" /> : <li className="pl-gap" aria-hidden />)}
      <li className="pl-slot">
        {/* The marker the child moves on, under the card to do (never printed: on paper it is a real one) – only where
            the cards count no stars, which show what is done by themselves. */}
        {!hasField(props) && !counts && !edit && !look.print && states[steps.indexOf(step)] === "now" && <PaperArrow className="pl-marker" />}
        <DayCard {...props} step={step} insert={insertable && !gaps ? { axis: "row", first: i === 0 } : undefined} />
      </li>
      {gaps && <InsertGap cell={cellKey(day, step.id)} side="after" />}
    </Fragment>
  ));
}

/** A day's times of day with their cards, and where everything on the sheet stands. */
interface Bands {
  lines: { part: Slot; steps: PlanStep[] }[];
  layout: DayLayout;
}

/**
 * A day with times of day is set out on the whole sheet (user decision, 17 December 2026): their bands joined, the photo
 * above the morning's sign, the reward in a row of cards. None for every other view, a day without times of day, an
 * empty one, or one with its „Jetzt“ field (`DaySteps`).
 */
function dayBandsOf(props: StepsProps, ratio: number): Bands | null {
  const { plan, day, counts, edit } = props;
  const steps = stepsOn(plan, day);
  if (plan.view !== "day" || steps.length === 0 || hasField(props)) return null;
  const parts = dayPartsOf(plan);
  // A time of day still empty keeps its band only while the plan is made, for its first card.
  const lines = ALL_PARTS.filter((part) => parts.includes(part))
    .map((part) => ({ part, steps: steps.filter((step) => partIn(step, parts) === part) }))
    .filter((line) => line.steps.length > 0 || edit);
  if (lines.length === 0) return null;
  // Nothing else here may depend on `edit`: the sheet being made has the rows it is printed with (user request, 17 December 2026).
  const layout = dayLayout({
    counts: lines.map((line) => line.steps.length),
    sheet: ratio,
    ratio: cardRatio(props),
    signs: !!signSetOf(plan.signs),
    photo: plan.photo && frameRatio(plan.photo),
    reward: counts,
  });
  return { lines, layout };
}

/** A length of `dayLayout` in CSS: `--pl-u` is a hundredth of the sheet's shorter side (`.pl-banded` in `planner.css`). */
const inSheet = (length: number) => `calc(var(--pl-u) * ${length.toFixed(2)})`;

/** The sheet's sizes for `--pl-u`, and the photo's. */
const bandSizes = ({ width, height, photo }: DayLayout) =>
  ({ "--pl-sheet-w": width.toFixed(2), "--pl-sheet-h": height.toFixed(2), ...(photo && { "--pl-photo-h": inSheet(photo.height) }) }) as CSSProperties;

/** The heading's letters at most, in hundredths of the sheet's shorter side (`.rw-title`), and at least. */
const TITLE_SIZE = { most: 6.4, least: 2.8 };

/** A word's width in its own font size, roughly: Chinese letters are square, the others about 0.6 wide. */
const wordWidth = (word: string) => [...word].reduce((sum, letter) => sum + (letter > "\u2e80" ? 1 : 0.6), 0);

/** The heading's strip beside the photo: one line, its letters smaller where it is long, so it never takes a picture's room. */
function dayHeadStyle({ width, head, photo }: DayLayout, title: string, sub: string, mark: boolean): CSSProperties {
  const left = photo ? photo.width + 3 : 2.4;
  const room = width - left - 2 - (sub ? wordWidth(sub) * 3.2 + 4 : 0);
  const size = Math.min(TITLE_SIZE.most, Math.max(TITLE_SIZE.least, room / (wordWidth(title) + (mark ? 1.4 : 0))));
  return { height: inSheet(head), paddingLeft: inSheet(left), "--pl-title": inSheet(size) } as CSSProperties;
}

/**
 * A day's times of day as bands joined edge to edge, each with its sign before its cards (user decision, 17 December
 * 2026, variant F of seven: the gaps, the photo's own row and the reward's own column took the pictures' room). Every
 * picture has the same size, and the cards stand in columns shared by all bands (`dayLayout`). Not one size here
 * comes from what is on screen, so screen, editor and print are the same picture.
 */
function DayBands(props: StepsProps & { bands: Bands; onWords?: (label: string | undefined) => void }) {
  const { plan, day, look, counts, edit, bands, onWords } = props;
  const { lines, layout } = bands;
  const { card, pitch, column, sign, photo, reward } = layout;
  const steps = stepsOn(plan, day);
  const states = statesOf(props, day, steps);
  const insertable = edit && steps.length < stepLimit(steps);
  const place = inSheet(card * cardRatio(props));
  return (
    <div className={`${dayClass(props)} pl-bands`} style={{ "--pl-place": inSheet(card), "--pl-sign": inSheet(sign) } as CSSProperties}>
      {ALL_PARTS.map((part) => {
        const at = lines.findIndex((line) => line.part === part);
        if (at < 0) return edit ? <PartAdd key={part} part={part} /> : null;
        const { steps: row } = lines[at];
        const { cols, rows, height } = layout.bands[at];
        // A band being made with room for more cards puts its ＋ between them, in columns of no width (`RowCards`).
        const gaps = insertable && row.length > 0;
        const room = inSheet(gaps ? pitch / 2 : pitch);
        return (
          <div key={part} className={`pl-row pl-row-named pl-row-part pl-band rw-tint-${partClass(part)}`} style={{ flexGrow: height }}>
            {/* The photo lies over the morning's column: its sign stands in what is left below. */}
            <span
              className={`pl-band-sign${photo || signSetOf(plan.signs) ? "" : " pl-band-bare"}`}
              style={{ width: inSheet(column), paddingTop: at === 0 && photo ? inSheet(photo.height + 2.6 - DAY_HEAD) : undefined }}
            >
              <PartName plan={plan} part={part} lines={look.print && !look.color} edit={edit} />
            </span>
            <ol
              className={`pl-steps pl-band-cards${gaps ? " pl-gapped pl-gap-grid" : ""}`}
              style={{
                gridTemplateColumns: gaps ? `repeat(${cols}, 0px ${place}) 0px` : `repeat(${cols}, ${place})`,
                gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`,
                columnGap: room,
                paddingInlineStart: room,
              }}
            >
              <RowCards {...props} steps={steps} states={states} row={row} cols={cols} gaps={gaps} insertable={insertable} />
              {/* An empty part of the day: the one place to put its first card. */}
              {row.length === 0 && (
                <li className="pl-slot">
                  <AddCard part={part} />
                </li>
              )}
            </ol>
            {/* The reward is always there where the cards count stars, on paper too („Ohne Belohnung“ shows Tapsi). */}
            {counts && reward?.band === at && (
              <div className="pl-goal-spot" style={{ width: inSheet(reward.width), top: `${((reward.row + 0.5) / rows) * 100}%` }}>
                <PlanGoal {...props} onWords={onWords} />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

/** Over the „Jetzt“ field: a hand pointing down at its card, no word („Jetzt“ only read out). */
function NowSign() {
  const t = useT();
  return (
    <span className="pl-tag pl-tag-now" role="img" aria-label={t(NOW)}>
      👇
    </span>
  );
}

/**
 * A Jetzt – Dann board with the „Jetzt“ field on paper: an empty frame under „Jetzt“ and one under „Dann“ for every
 * other card, to stick the cut-out cards on with Velcro.
 */
function FieldFrames({ count, aspect }: { count: number; aspect: number }) {
  if (count === 0) return <NoSteps />;
  const { cols, rows } = planLayout(Math.max(1, count - 1), aspect * 1.12 * 0.62);
  return (
    <div className="pl-dayview">
      <div className="pl-flow has-now">
        <div className="pl-now">
          <NowSign />
          <div className="pl-slot">
            <span className="pl-frame" />
          </div>
        </div>
        {count > 1 && (
          <div className="pl-then">
            <ol className="pl-steps" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))` }}>
              {Array.from({ length: count - 1 }, (_, i) => (
                <li key={i} className="pl-slot">
                  <span className="pl-frame" />
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </div>
  );
}

/** Rows and columns for `count` Erst–Dann pairs in a box of width / height `aspect`: each pair about 2.3 times as wide as tall. */
function pairLayout(count: number, aspect: number): { cols: number; rows: number } {
  let best = { cols: 1, rows: Math.max(1, count), size: 0 };
  for (let cols = 1; cols <= Math.max(1, count); cols++) {
    const rows = Math.ceil(count / cols);
    const size = Math.min(aspect / cols / 2.3, 1 / rows);
    if (size > best.size + 1e-9) best = { cols, rows, size };
  }
  return best;
}

/**
 * Erst – Dann: the plan's cards two by two, each pair a small board of its own – a card, an arrow, a card – used when
 * it fits, so each pair's first open card is the one to do. Up to four pairs fill a page, to cut apart. Done cards keep
 * their place with a tick.
 */
function FirstThen(props: StepsProps & { aspect: number }) {
  const { plan, day, look, aspect, fresh } = props;
  const t = useT();
  const steps = stepsOn(plan, day);
  const states = statesOf(props, day, steps);
  // No empty pair kept for the next card (user feedback, November 2026): the ＋ at a card's edge puts one anywhere, and
  // only a pair still waiting for its „Dann“ shows the place for it; an empty plan has one to start with.
  const pairs = props.edit && steps.length === 0 ? [[]] : pairsOf(steps);
  const { cols, rows } = pairLayout(pairs.length, aspect * 1.12);
  if (steps.length === 0 && !props.edit) return <NoSteps />;
  return (
    <div className="pl-pairs" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))` }}>
      {pairs.map((pair) => (
        <div key={pair[0]?.id ?? "more"} className={`pl-pair${pair.length > 0 && pair.every((step) => states[steps.indexOf(step)] === "done") ? " done" : ""}`}>
          {[0, 1].map((i) => (
            <div key={i} className="pl-pair-slot" role="group" aria-label={t(i === 0 ? FIRST : THEN)}>
              <div className="pl-slot">
                {pair[i] ? (
                  <StepCard
                    day={day}
                    step={pair[i]}
                    state={states[steps.indexOf(pair[i])]}
                    look={look}
                    fresh={fresh}
                    got={starsGot(props.ticks, props.linked, day, pair[i])}
                    counts={props.counts}
                    edit={props.edit}
                    insert={props.edit && steps.length < MAX_STEPS ? { axis: "row", first: pair[i] === steps[0] } : undefined}
                    side={fieldSideOf(plan)}
                  />
                ) : props.edit && (i === 0 || pair.length === 1) ? (
                  <AddCard />
                ) : (
                  <span className="pl-frame" />
                )}
              </div>
            </div>
          ))}
          <span className="pl-arrow" aria-hidden>
            ➜
          </span>
        </div>
      ))}
    </div>
  );
}

/**
 * The Fertig-Kiste at the bottom edge: the day's done cards stand in it, peeking over its rim, in the order they were
 * done. When every card is in it, it fills the sheet. A card in it can be tapped (it twinkles and says itself), the box
 * too (it names what is done).
 */
function DoneBox({ day, done, fresh, full }: { day: Date; done: PlanStep[]; fresh?: string | null; full: boolean }) {
  const stepLabel = useStepLabel();
  return (
    <div className={`pl-box${full ? " full" : ""}`} data-box="" data-tap="done">
      <div className="pl-box-cards" style={{ "--pl-in-box": Math.max(1, done.length) } as CSSProperties}>
        {done.map((step, i) => {
          const key = cellKey(day, step.id);
          return (
            <span
              key={step.id}
              className={`pl-box-card${fresh === key ? " fresh" : ""}`}
              data-step={key}
              data-state="done"
              data-tap="done"
              title={stepLabel(step)}
              style={{ "--pl-tilt": `${(i % 2 ? 1 : -1) * (4 + ((i * 3) % 5))}deg` } as CSSProperties}
            >
              <ItemPic item={step} />
            </span>
          );
        })}
      </div>
      <span className="pl-box-front" aria-hidden />
    </div>
  );
}

/**
 * A day's head in the week: its name (or „Heute“), and on screen moons for the nights until it. A tap says them
 * (`data-day`, PlanScreen).
 */
function DayHead({ d, today, look, edit, plan }: { d: Date; today: Date; look: PlanLook; edit: boolean; plan: Plan }) {
  const t = useT();
  // „Heute“ and the moons belong to the screen in use: on paper and while it is made (what will be printed) none.
  const live = !look.print && !edit;
  const nights = live ? nightsUntil(today, d) : 0;
  const isToday = live && nights === 0;
  return (
    <span className={`pl-day${isToday ? " today" : ""}`} data-day={live ? dayKey(d) : undefined} data-tap={live ? "" : undefined}>
      <span className={`pl-day-name${plan.dayNames === "long" && !isToday ? " long" : ""}`}>
        {isToday ? t(TODAY) : t(dayNamesIn(plan.dayNames))[weekday(d)]}
      </span>
      {nights > 0 && nights <= MAX_MOONS && (
        <span className="pl-moons" role="img" aria-label={t(SLEEPS_LEFT)(nights)}>
          {"🌙".repeat(nights)}
        </span>
      )}
    </span>
  );
}

/** The part of the day a card stands in, as a row's tint: morning, the day (midday or none), evening. */
const partClass = (part: Slot | undefined) => (part === "morning" ? "morning" : part === "evening" ? "evening" : "day");

/**
 * − or ＋ drawn as a ring with its sign in it, so it plainly adds or takes a circle (user feedback, November 2026). `row`
 * marks the steps that change a week's whole row, which planner.css finds by that class (never by `data-edit` inside
 * `:has()`, which makes Chrome restyle the whole page on every change of the DOM).
 */
function RingStep({
  by,
  data,
  off = false,
  row = false,
  label,
}: {
  by: 1 | -1;
  data: Record<`data-${string}`, string | undefined>;
  off?: boolean;
  row?: boolean;
  label: string;
}) {
  return (
    <span
      className={`pl-ring-step ${by > 0 ? "more" : "less"}${row ? " pl-ring-row" : ""}${off ? " off" : ""}`}
      {...(off ? {} : data)}
      data-by={by}
      role="button"
      tabIndex={off ? -1 : 0}
      aria-label={label}
      aria-hidden={off}
      title={label}
    >
      <PlusSign minus={by < 0} />
    </span>
  );
}

/**
 * One day's cell of a week's row: its circles, as many as that day's card has, laid out to be as big as the cell allows
 * (two rows where that makes them bigger). While it is made a pale ring with ＋ adds one for this day only and − takes
 * one (user feedback, November 2026: a single day's count changed right there); a day without the card shows only that
 * ＋. With `picture` the card's picture stands over the circles (`Plan.weekLook`).
 */
function WeekCell({ plan, d, row, props, picture }: { plan: Plan; d: Date; row: PlanStep; props: StepsProps; picture: boolean }) {
  const { today, look, fresh, edit, ticks, linked } = props;
  const t = useT();
  const label = useStepLabel()(row);
  const own = stepsOn(plan, d).find((s) => s.id === row.id);
  const key = cellKey(d, row.id);
  const [state] = own ? statesOf(props, d, [own]) : ["later" as StepState];
  const stars = own ? starsOf(own) : 0;
  const isToday = !look.print && !edit && dayKey(d) === dayKey(today);
  // As big as the cell allows: a cell about as tall as wide stacks two in a column, under a picture (wider) up to three in a row.
  const rings = Math.max(1, stars);
  const cols = picture && rings <= 3 ? rings : Math.ceil(rings / 2);
  const dayName = t(dayNamesIn(plan.dayNames))[weekday(d)];
  const tappable = !look.print && !edit && !!own;
  return (
    <div
      className={`pl-wcell ${own ? state : "none"}${isToday ? " today" : ""}${isWeekend(weekday(d)) ? " rw-weekend" : ""}${fresh === key ? " fresh" : ""}${picture ? " with-pic" : ""}`}
      data-step={tappable ? key : undefined}
      data-state={tappable ? state : undefined}
      data-row={row.id}
      data-tap={tappable ? tapState({ goal: state === "now", done: state === "done" }) : undefined}
    >
      {tappable && own && state === "now" && gameOf(own) && <OpenGame cell={key} label={label} />}
      {picture && own && (
        <span
          className="pl-wpic"
          data-edit={edit ? "swap" : undefined}
          data-cell={edit ? key : undefined}
          title={look.print ? undefined : label}
          aria-hidden={!edit}
        >
          <ItemPic item={own} lines={look.print && !look.color} />
        </span>
      )}
      <span className="pl-stars pl-wstars" style={{ "--pl-cols": cols, "--pl-rows": Math.ceil(rings / cols) } as CSSProperties} aria-hidden>
        {Array.from({ length: stars }, (_, i) => {
          const got = look.print || !own ? 0 : starsGot(ticks, linked, d, own);
          return (
            <span key={i} className={`pl-star rw-field${i < got ? " filled" : ""}${i === got - 1 ? " last" : ""}${i === stars - 1 ? " pl-star-end" : ""}`}>
              <span className="rw-ring">
                {i < got && (
                  <span className="rw-mark">
                    <MarkPic mark={STAR} />
                  </span>
                )}
              </span>
            </span>
          );
        })}
        {edit && stars === 0 && (
          <span
            className="pl-star rw-field pl-cell-add"
            data-edit="cell-stars"
            data-cell={key}
            data-by={1}
            role="button"
            tabIndex={0}
            aria-label={`${dayName}: ${t(MORE_STARS)}`}
            title={`${dayName}: ${t(MORE_STARS)}`}
          >
            <span className="rw-ring">
              <PlusSign />
            </span>
          </span>
        )}
      </span>
      {edit && stars > 0 && (
        <span className="pl-cell-steps">
          <RingStep by={1} off={stars >= MAX_STARS} data={{ "data-edit": "cell-stars", "data-cell": key }} label={`${dayName}: ${t(MORE_STARS)}`} />
          <RingStep by={-1} data={{ "data-edit": "cell-stars", "data-cell": key }} label={`${dayName}: ${t(FEWER_STARS)}`} />
        </span>
      )}
    </div>
  );
}

/**
 * While a week is made, the tools at a row's end (user feedback, November 2026: the circles' − ＋ never inside the
 * card, but beside it and plainly about circles): − ◯ ＋ for one circle less or more on every day, ▲ ▼ to move the row
 * within its part of the day, and its time of day, by the chosen signs or sun and moon: morning, midday and evening
 * always, the ones the chart has not (taken away in their sign's window) pale – picking one gives it back to the chart
 * with this row in it (user request, 6 December 2026: the times of day are changed on the sheet, never in the band). In
 * the look with pictures its 🗑️ and the ＋ to put a row before or after it are here too.
 */
function RowTools({ plan, row, key0, withDelete, first }: { plan: Plan; row: PlanStep; key0: string; withDelete: boolean; first: boolean }) {
  const t = useT();
  const label = useStepLabel()(row);
  const most = Math.max(0, ...plan.days.map((day) => day.find((s) => s.id === row.id)).map((s) => (s ? starsOf(s) : 0)));
  const least = Math.min(...plan.days.map((day) => day.find((s) => s.id === row.id)).flatMap((s) => (s ? [starsOf(s)] : [])));
  const parts = dayPartsOf(plan);
  const part = partIn(row, parts);
  return (
    <div className="pl-wtools" data-row={row.id}>
      {withDelete && (
        <>
          <SheetAction
            act="delete"
            side="right"
            bare
            ask={t(DELETE_ASK).replace("{name}", label)}
            data={{ "data-edit": "delete-card", "data-cell": key0, "data-every": "" }}
          />
          {weekRows(plan).length < MAX_STEPS && <InsertCard cell={key0} axis="column" first={first} every />}
        </>
      )}
      <span className="pl-wtools-line">
        <RingStep
          by={-1}
          off={least <= 1}
          row
          data={{ "data-edit": "row-stars", "data-row": row.id }}
          label={`${label}: ${t(FEWER_STARS)} (${t({ de: "jeden Tag" })})`}
        />
        <RingStep
          by={1}
          off={most >= MAX_STARS}
          row
          data={{ "data-edit": "row-stars", "data-row": row.id }}
          label={`${label}: ${t(MORE_STARS)} (${t({ de: "jeden Tag" })})`}
        />
        <span className="pl-wtools-move">
          {([-1, 1] as const).map((by) => {
            const able = canMoveRow(plan, row.id, by);
            const name = t(
              by < 0
                ? { de: "Nach oben", en: "Move up", zh: "上移", hi: "ऊपर ले जाएँ", es: "Subir", ar: "نقل إلى الأعلى", ru: "Выше" }
                : { de: "Nach unten", en: "Move down", zh: "下移", hi: "नीचे ले जाएँ", es: "Bajar", ar: "نقل إلى الأسفل", ru: "Ниже" },
            );
            return (
              <span
                key={by}
                className={`pl-wmove${able ? "" : " off"}`}
                data-edit={able ? "row-move" : undefined}
                data-row={row.id}
                data-by={by}
                role="button"
                tabIndex={able ? 0 : -1}
                aria-hidden={!able}
                aria-label={name}
                title={name}
              >
                {by < 0 ? "▲" : "▼"}
              </span>
            );
          })}
        </span>
      </span>
      <span
        className="pl-wtools-line pl-wparts"
        role="radiogroup"
        aria-label={t({ de: "Tageszeit", en: "Time of day", zh: "时段", hi: "दिन का समय", es: "Momento del día", ar: "وقت اليوم", ru: "Время суток" })}
      >
        {ALL_PARTS.map((id) => {
          const slot = SLOT_BY_ID.get(id);
          if (!slot) return null;
          return (
            <span
              key={slot.id}
              className={`pl-wpart pl-wpart-${slot.id}${slot.id === part ? " on" : ""}${parts.includes(slot.id) ? "" : " absent"}`}
              data-edit={slot.id === part ? undefined : "row-part"}
              data-row={row.id}
              data-part={slot.id}
              role="radio"
              aria-checked={slot.id === part}
              tabIndex={0}
              aria-label={t(slot.label)}
              title={t(slot.label)}
            >
              {signSetOf(plan.signs) ? <PartSignPic chart={plan} part={slot.id} /> : SLOT_EMOJI[slot.id]}
            </span>
          );
        })}
      </span>
    </div>
  );
}

/**
 * How wide the row tools' column is while a week is made, in day columns: narrow, its tools one above the other, so the
 * days keep nearly the width they have on paper (user request, 6 December 2026: „Bearbeiten“ as close to the print view
 * as it can be).
 */
const TOOLS_COLUMN = 0.7;

/** The least the row tools' column takes, so − ＋ and ▲ ▼ still stand side by side in a low row on a phone held upright. */
const TOOLS_MIN = "60px";

/**
 * A week of stars: a plan with a Zähler drawn as a reward chart always was – a row per card (every card of the week once,
 * `weekRows`, in the day's order: the morning's first, then the day's, then the evening's, each part on its own tint),
 * a column per day, big star fields in each cell, today's column marked. Whether one card stands at each row's start or
 * its picture over every day's circles is the grown-up's choice (`Plan.weekLook`), never changed by what the cards are
 * (user feedback, November 2026). A day without a row's card leaves its cell empty. A cell is tapped like a card
 * (`data-step`), only off the editor: there a tap on the circles changes them and opens no window. While it is made a
 * row's picture swaps its card, 🗑️ takes the row out of the whole week, the tools at the row's end (`RowTools`) set its
 * circles, place and time of day, each day's cell its own circles, and the ＋ on a row's top or bottom edge puts a new
 * card into every day right there – no empty row kept for it (user feedback, November 2026).
 */
function WeekStars(props: StepsProps) {
  const { plan, today, day, look, edit } = props;
  const t = useT();
  const label = useStepLabel();
  const week = weekOf(day);
  const rows = weekRows(plan);
  const pictures = plan.weekLook === "pictures";
  const isToday = (d: Date) => !look.print && !edit && dayKey(d) === dayKey(today);
  const parts = dayPartsOf(plan);
  const tinted = parts.length > 0;
  // The first day that has a row's card names it in the keys of the row's own actions.
  const keyOf = (row: PlanStep) => cellKey(week.find((d) => stepsOn(plan, d).some((s) => s.id === row.id)) ?? day, row.id);
  const head = pictures ? 0 : 1.5;
  const tools = edit ? TOOLS_COLUMN : 0;
  // A row is never much taller than a day's column is wide, so a week of one card keeps round fields in the middle.
  const colWidth = 100 / (head + week.length + tools);
  const rowMax = colWidth * (pictures ? 2.2 : 1.4);
  const columns = `${pictures ? "" : "minmax(0, 1.5fr) "}repeat(7, minmax(0, 1fr))${edit ? ` minmax(${TOOLS_MIN}, ${TOOLS_COLUMN}fr)` : ""}`;
  const template = `auto repeat(${rows.length}, minmax(0, ${rowMax.toFixed(1)}cqw))`;
  return (
    <div className={`pl-wgrid${pictures ? " pl-wgrid-pics" : ""}`} style={{ gridTemplateColumns: columns, gridTemplateRows: template }}>
      {!pictures && <span />}
      {week.map((d) => (
        <span key={dayKey(d)} className={`pl-wday${isToday(d) ? " today" : ""}${isWeekend(weekday(d)) ? " rw-weekend" : ""}`}>
          <DayHead d={d} today={today} look={look} edit={edit} plan={plan} />
        </span>
      ))}
      {edit && <span className="pl-wtools-head">{t({ de: "Kreise", en: "Circles", zh: "圆圈", hi: "गोले", es: "Círculos", ar: "الدوائر", ru: "Кружки" })}</span>}
      {rows.map((row, i) => (
        // A row as one element for its 🗑️ to mark it whole, its cells still the grid's (display: contents).
        <div key={row.id} className={`pl-wrow${tinted ? ` pl-tint-${partClass(partIn(row, parts))}` : ""}`}>
          {!pictures && (
            <div className="pl-whead" data-row={row.id} role="img" aria-label={label(row)} title={look.print ? undefined : label(row)}>
              {edit && (
                <SheetAction
                  act="delete"
                  bare
                  ask={t(DELETE_ASK).replace("{name}", label(row))}
                  data={{ "data-edit": "delete-card", "data-cell": keyOf(row), "data-every": "" }}
                />
              )}
              {edit && <CardSwap cell={keyOf(row)} label={label(row)} every />}
              {edit && rows.length < MAX_STEPS && <InsertCard cell={keyOf(row)} axis="column" first={i === 0} every />}
              {tinted && signSetOf(plan.signs) && (
                <span
                  className="pl-whead-part"
                  aria-hidden
                  data-edit={edit ? "part-sign" : undefined}
                  data-part={edit ? (partIn(row, parts) ?? "noon") : undefined}
                >
                  <PartSignPic chart={plan} part={partIn(row, parts) ?? "noon"} lines={look.print && !look.color} />
                </span>
              )}
              <span className="pl-emoji" data-edit={edit ? "swap" : undefined} data-cell={edit ? keyOf(row) : undefined}>
                <CardPicture item={row} lines={look.print && !look.color} edit={edit} />
              </span>
            </div>
          )}
          {week.map((d) => (
            <WeekCell key={dayKey(d)} plan={plan} d={d} row={row} props={props} picture={pictures} />
          ))}
          {edit && <RowTools plan={plan} row={row} key0={keyOf(row)} withDelete={pictures} first={i === 0} />}
        </div>
      ))}
    </div>
  );
}

/**
 * The week: with a Zähler a reward chart's grid, a row per card, whatever single days have – the layout never changes
 * by itself (user feedback, November 2026) –, else a column per day.
 */
function WeekColumns(props: StepsProps) {
  return props.counts && weekRows(props.plan).length > 0 ? <WeekStars {...props} /> : <DayColumns {...props} />;
}

/**
 * A column per day with its steps; on the screen in use today's marked and moons over the days to come – one per night
 * until then (a „banana“ to a grown-up who didn't know: never while it is made); Saturday and Sunday on a tint of their own.
 */
function DayColumns(props: StepsProps) {
  const { today, day, look, fresh, edit, plan } = props;
  const t = useT();
  const names = t(dayNamesIn(plan.dayNames));
  const week = weekOf(day);
  const most = Math.max(1, ...week.map((d) => stepsOn(plan, d).length));
  return (
    <div className="pl-week" style={{ "--pl-rows": most } as CSSProperties}>
      {week.map((d) => {
        const steps = stepsOn(plan, d);
        const states = statesOf(props, d, steps);
        // „Heute“, the past and the moons belong to the screen in use: not on paper, and not while it is made (user
        // request, 2 December 2026: what is made is printed, and „Heute“ there was wrong on paper).
        const live = !look.print && !edit;
        const nights = live ? nightsUntil(today, d) : 0;
        const isToday = live && nights === 0;
        return (
          <div key={dayKey(d)} className={`pl-col${isToday ? " today" : ""}${nights < 0 ? " past" : ""}${isWeekend(weekday(d)) ? " rw-weekend" : ""}`}>
            <span className="pl-day" data-day={live ? dayKey(d) : undefined} data-tap={live ? "" : undefined}>
              <span className={`pl-day-name${plan.dayNames === "long" && !isToday ? " long" : ""}`}>{isToday ? t(TODAY) : names[weekday(d)]}</span>
              {nights > 0 && nights <= MAX_MOONS && (
                <span className="pl-moons" role="img" aria-label={t(SLEEPS_LEFT)(nights)}>
                  {"🌙".repeat(nights)}
                </span>
              )}
            </span>
            {steps.map((step, i) => (
              <StepCard
                key={step.id}
                day={d}
                step={step}
                state={states[i]}
                look={look}
                fresh={fresh}
                got={starsGot(props.ticks, props.linked, d, step)}
                counts={props.counts}
                edit={edit}
                insert={edit && steps.length < MAX_STEPS ? { axis: "column", first: i === 0 } : undefined}
                small
              />
            ))}
            {edit && steps.length === 0 && <AddCard day={dayKey(d)} small />}
          </div>
        );
      })}
    </div>
  );
}

/** Where a tap opens the big day's window while the plan is made: its picture and its date (`data-edit="big-day"`). */
const BIG_DAY_EDIT = { "data-edit": "big-day", role: "button", tabIndex: 0 } as const;

/** What the window of the big day is called, also the tooltip of the places that open it. */
export const BIG_DAY: Localized = {
  de: "Der große Tag",
  en: "The big day",
  zh: "大日子",
  hi: "बड़ा दिन",
  es: "El gran día",
  ar: "اليوم الكبير",
  ru: "Большой день",
};

/** A night's name: its tooltip and what is read out. */
const NIGHT_NAME: Localized = { de: "Einmal schlafen", en: "One sleep", zh: "睡一觉", hi: "एक बार सोना", es: "Una noche", ar: "نومة واحدة", ru: "Одна ночь" };
/** An hour's name on a Countdown in hours. */
const HOUR_NAME: EnglishFirst = { en: "One hour", de: "Eine Stunde", zh: "一小时", hi: "एक घंटा", es: "Una hora", ar: "ساعة واحدة", ru: "Один час" };
/** The ＋ after the hours while a Countdown in hours is made. */
const ONE_MORE_HOUR: EnglishFirst = {
  en: "One more hour",
  de: "Eine Stunde mehr",
  zh: "多一个小时",
  hi: "एक घंटा और",
  es: "Una hora más",
  ar: "ساعة أخرى",
  ru: "Ещё один час",
};

/**
 * One night of the Countdown as a card of its own (user feedback, November 2026: each night plainly a field): the child
 * asleep in its bed (`NightPic`, the look chosen) and under it one star field like the Belohnungstafel's, filled with
 * its star sticker when the child taps the morning after – on paper an empty ring for a sticker or a crayon. While the
 * Countdown is made ⚙️ chooses the picture of every night, and 🗑️ on a night still to come takes one night away.
 */
function NightCard({
  night,
  look,
  print,
  grey,
  hand,
  edit,
  fresh,
  tappable,
  addAfter = false,
  dayName,
}: {
  night: Night;
  look: NightLook;
  print: boolean;
  grey: boolean;
  /** The 👇 over the first morning waiting for its tap. */
  hand: boolean;
  edit: boolean;
  fresh: boolean;
  tappable: boolean;
  /** While it is made, on the last night: the ＋ on its right edge that adds a night after it. */
  addAfter?: boolean;
  /** On a week: the name of the night's weekday for the grown-up („Mi“ for Wednesday's night), and whether it is a weekend's. */
  dayName?: { name: string; weekend: boolean };
}) {
  const t = useT();
  // A Countdown in hours shows a clock per hour, one look for all: no picture of the nights to choose.
  const hour = night.hour;
  const name = hour === undefined ? t(NIGHT_NAME) : t(HOUR_NAME);
  const more = hour === undefined ? t(ONE_MORE_NIGHT) : t(ONE_MORE_HOUR);
  return (
    <span className="pl-night-cell">
      <span
        className={`pl-card small has-stars pl-night ${night.state}${fresh ? " fresh" : ""}`}
        data-night={tappable ? night.state : undefined}
        data-key={tappable ? night.key : undefined}
        data-tap={tappable ? tapState({ goal: night.state === "now", done: night.state === "done" }) : undefined}
        role="img"
        aria-label={name}
        title={print ? undefined : name}
      >
        {hand && (
          <span className="pl-night-hand" aria-hidden>
            👇
          </span>
        )}
        {edit && (
          <>
            {hour === undefined && (
              <SheetAction
                act="swap"
                bare
                ask={t({
                  de: "Bild der Nächte ändern",
                  en: "Change the picture of the nights",
                  zh: "更换夜晚的图片",
                  hi: "रातों की तस्वीर बदलें",
                  es: "Cambiar la imagen de las noches",
                  ar: "تغيير صورة الليالي",
                  ru: "Сменить картинку ночей",
                })}
                data={{ "data-edit": "night" }}
              />
            )}
            {night.state === "later" && (
              <SheetAction
                act="delete"
                bare
                ask={
                  hour === undefined
                    ? t({
                        de: "Eine Nacht weniger?",
                        en: "One night fewer?",
                        zh: "少一个晚上？",
                        hi: "एक रात कम?",
                        es: "¿Una noche menos?",
                        ar: "ليلة أقل؟",
                        ru: "На одну ночь меньше?",
                      })
                    : t({
                        en: "One hour fewer?",
                        de: "Eine Stunde weniger?",
                        zh: "少一个小时？",
                        hi: "एक घंटा कम?",
                        es: "¿Una hora menos?",
                        ar: "ساعة أقل؟",
                        ru: "На один час меньше?",
                      })
                }
                data={{ "data-edit": "delete-night" }}
              />
            )}
            {addAfter && (
              <span className="pl-insert pl-insert-row after" data-edit="add-night" role="button" tabIndex={0} aria-label={more} title={more}>
                <InsertTab label={more} />
              </span>
            )}
          </>
        )}
        {dayName && <span className={`pl-night-day${dayName.weekend ? " rw-weekend" : ""}`}>{dayName.name}</span>}
        <span className="pl-emoji" aria-hidden>
          {hour === undefined ? <NightPic look={look} lines={grey} /> : <HourPic hour={hour} lines={grey} />}
        </span>
        <StarFields stars={1} got={night.state === "done" ? 1 : 0} />
      </span>
    </span>
  );
}

/** A night's weekday: the day whose evening it begins, the one before its morning. */
const nightDay = (names: string[], night: Night): { name: string; weekend: boolean } => {
  const evening = weekday(daysLater(night.morning, -1));
  return { name: names[evening], weekend: isWeekend(evening) };
};

/** The ＋ after the nights while a Countdown is made. */
const ONE_MORE_NIGHT: Localized = {
  de: "Eine Nacht mehr",
  en: "One more night",
  zh: "多一个晚上",
  hi: "एक रात और",
  es: "Una noche más",
  ar: "ليلة أخرى",
  ru: "Ещё одна ночь",
};

/**
 * The Countdown (H-41, H-05): „Wie oft noch schlafen?“ – a card for every night until the big day, the child asleep in
 * its bed with a star field under it like the Belohnungstafel's, in rows read from the top left, then an arrow to the
 * day's picture (Geburtstag, Urlaub, Oma kommt). Each morning the night slept glows, and the child's tap puts the star
 * into its field – so the stars grow as the nights to come get fewer. When the big day has come (its morning tapped),
 * the picture alone stands big in the middle. No date and no number: the child counts the nights. On paper only the
 * nights from the day it is printed, with empty rings for a sticker or a crayon. While it is made everything is changed
 * right here (user feedback, November 2026): ＋ on the last night's edge adds one, 🗑️ on a night to come takes one, ⚙️ on a
 * night chooses how the nights look, and the big day's picture opens its window (its date and its picture).
 */
function Countdown({ plan, day, ticks, look, edit, fresh, aspect }: StepsProps & { aspect: number }) {
  const t = useT();
  const dayNames = t(dayNamesIn(plan.dayNames));
  const label = useStepLabel();
  const figure = useFigure();
  const step = bigDayStep(plan);
  const nightLook = nightLookOf(plan.night, figure);
  const span = waitOf(plan);
  // In hours the clock decides which hour may be tapped: today the real time, not the page's noon.
  const at = span === "hours" ? momentOn(day) : day;
  const nights = look.print ? nightsOf(plan, at, undefined).filter((night) => night.state === "later") : nightsOf(plan, at, ticks);
  // The last morning just tapped: its star lands first, then the picture comes big (PlanScreen's party). While it is
  // made the nights stay, so a night can be added after the big day.
  const come = !edit && (look.print ? nights.length === 0 : bigDayCome(plan, at, ticks) && !nights.some((night) => night.key === fresh));
  const shown = come ? [] : nights;
  const moons = nights.filter((night) => night.state === "later").length;
  const first = shown.findIndex((night) => night.state === "now");
  const tappable = !look.print && !edit;
  const adds = edit && moons < waitMost(span);
  if (span === "month" && step && !come)
    return (
      <MonthNights
        plan={plan}
        nights={shown}
        day={day}
        step={step}
        look={look}
        edit={edit}
        fresh={fresh}
        tappable={tappable}
        first={first}
        adds={adds}
        aspect={aspect}
      />
    );
  // A week names each night's weekday for the grown-up (user request, 6 December 2026), unless „Ohne“ was chosen.
  const names = span === "week" && !plan.noDayNames ? dayNames : undefined;
  // No empty place kept for the ＋ (user feedback, November 2026): it sits on the last night's edge, alone only with no night.
  const cells = Math.max(shown.length, adds ? 1 : 0);
  // Upright, the picture goes under the nights; wide, beside them – the nights get the room the picture leaves (the
  // sheet's body is wider than the sheet with its heading, and the picture and the arrow take about its height). A
  // night is a card taller than wide (`STAR_CARD`), so the rows are planned in its widths.
  const tall = aspect < 1.25;
  const fit = planLayout(cells, (tall ? aspect / 0.55 : Math.max(0.4, aspect * 1.2 - 0.85)) / STAR_CARD);
  // More than a week: a row is a week, so „two weeks from Wednesday“ reads as two rows from Wednesday to Tuesday.
  const { cols, rows } = span === "week" && !tall && cells > WEEK_NIGHTS ? { cols: WEEK_NIGHTS, rows: Math.ceil(cells / WEEK_NIGHTS) } : fit;
  const sleeps = t(span === "hours" ? HOURS_LEFT : SLEEPS_LEFT)(moons);
  const more = span === "hours" ? t(ONE_MORE_HOUR) : t(ONE_MORE_NIGHT);
  return (
    <div className={`pl-countdown${tall ? " tall" : ""}${come ? " arrived" : ""}`}>
      {cells > 0 && (
        <>
          <div
            className="pl-nights-field"
            style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))` }}
            role="group"
            aria-label={sleeps}
            title={look.print || edit ? undefined : sleeps}
          >
            {shown.map((night, i) => (
              <NightCard
                key={night.key}
                night={night}
                look={nightLook}
                print={look.print}
                grey={look.print && !look.color}
                hand={i === first}
                edit={edit}
                fresh={night.key === fresh}
                tappable={tappable}
                addAfter={adds && i === shown.length - 1}
                dayName={names && nightDay(names, night)}
              />
            ))}
            {adds && shown.length === 0 && (
              <span className="pl-night-cell">
                <span className="pl-add pl-night-add" data-edit="add-night" role="button" tabIndex={0} aria-label={more} title={more}>
                  <PlusSign />
                  <span className="pl-add-text">{more}</span>
                </span>
              </span>
            )}
          </div>
          <span className="pl-cd-arrow" aria-hidden>
            ➜
          </span>
        </>
      )}
      {step ? (
        <div
          className="pl-card pl-big-day"
          data-big-day={tappable ? "" : undefined}
          data-tap={tappable ? (first === -1 ? "goal" : "") : undefined}
          role="img"
          aria-label={label(step)}
          title={look.print ? undefined : edit ? t(BIG_DAY) : label(step)}
          {...(edit ? BIG_DAY_EDIT : {})}
        >
          {edit && <SheetAction act="configure" ask={t(BIG_DAY)} data={{ "data-edit": "big-day" }} />}
          <span className="pl-emoji" aria-hidden>
            <ItemPic item={step} lines={look.print && !look.color} />
          </span>
        </div>
      ) : edit ? (
        <span className="pl-big-day pl-add" {...BIG_DAY_EDIT} aria-label={t(BIG_DAY)} title={t(BIG_DAY)}>
          <PlusSign />
          <span className="pl-add-text">{t(BIG_DAY)}</span>
        </span>
      ) : (
        <NoSteps />
      )}
    </div>
  );
}

/** „Noch 3 Stunden“: what the hours of a Countdown in hours say for grown-ups (the tooltip, read out). */
const HOURS_LEFT: Localized<(hours: number) => string> = {
  de: (n) => (n === 1 ? "Noch 1 Stunde" : `Noch ${n} Stunden`),
  en: (n) => (n === 1 ? "1 more hour" : `${n} more hours`),
  zh: (n) => `还有${n}个小时`,
  hi: (n) => (n === 1 ? "1 घंटा और" : `${n} घंटे और`),
  es: (n) => (n === 1 ? "Falta 1 hora" : `Faltan ${n} horas`),
  ar: (n) => (n === 1 ? "بقيت ساعة واحدة" : n === 2 ? "بقيت ساعتان" : n <= 10 ? `بقيت ${n} ساعات` : `بقيت ${n} ساعة`),
  ru: (n) => {
    const form = new Intl.PluralRules("ru").select(n);
    return `Ещё ${n} ${form === "one" ? "час" : form === "few" ? "часа" : "часов"}`;
  },
};

/** The ＋ after the big day in a month's calendar while it is made. */
const ONE_MORE_DAY: EnglishFirst = {
  en: "One more day",
  de: "Ein Tag mehr",
  zh: "多一天",
  hi: "एक दिन और",
  es: "Un día más",
  ar: "يوم آخر",
  ru: "Ещё один день",
};

/** The most weeks one calendar holds before a waiting over months is set out as a calendar per month. */
const ONE_CALENDAR_WEEKS = 6;

/**
 * A Countdown in a month (user request, 4 December 2026: „ist Weihnachten am 24.“): a calendar of the weeks from its
 * start to the big day, Monday first, every day with its number for the grown-up and – from the first morning of the
 * waiting – a star field the child fills that morning, as the nights' cards do; the big day's own field is golden and
 * holds its picture. The days round the waiting stay plain. Up to `ONE_CALENDAR_WEEKS` weeks it is one calendar, the
 * 1st of a new month naming it; a longer waiting (user request, 6 December 2026: „für mehrere Monate ausgelegt“) is a
 * calendar per month side by side, each week in the month that holds its Thursday, all of them with cells of one size.
 * While it is made a ＋ follows the big day, or lies on its corner where the big day ends its week.
 */
function MonthNights({
  plan,
  nights,
  day,
  step,
  look,
  edit,
  fresh,
  tappable,
  first,
  adds,
  aspect,
}: {
  plan: Plan;
  nights: Night[];
  day: Date;
  step: PlanStep;
  look: StepsProps["look"];
  edit: boolean;
  fresh: string | null | undefined;
  tappable: boolean;
  first: number;
  adds: boolean;
  aspect: number;
}) {
  const t = useT();
  const label = useStepLabel();
  const { speechLang } = useAppLanguage();
  const names = t(dayNamesIn(plan.dayNames));
  const big = nights.at(-1)?.morning ?? daysLater(day, 0);
  // From the evening of the first night: the calendar starts with the day the waiting begins (by default today).
  const start = nights[0] ? daysLater(nights[0].morning, -1) : big;
  const monday = daysLater(start, -weekday(start));
  // A waiting ending on a Sunday has no day left in its last week: a week more for the ＋ alone would make every day lower
  // than on paper, so it lies on the big day's corner there.
  const addsOnBig = adds && weekday(big) === 6;
  const last = adds && !addsOnBig ? daysLater(big, 1) : big;
  const weeks = Math.floor(nightsUntil(monday, last) / 7) + 1;
  const mondays = Array.from({ length: weeks }, (_, i) => daysLater(monday, i * 7));
  const byDay = new Map(nights.map((night, i) => [dayKey(night.morning), { night, i }]));
  const month = new Intl.DateTimeFormat(speechLang, { month: "long" });
  const short = new Intl.DateTimeFormat(speechLang, { month: "short" });
  const sleeps = t(SLEEPS_LEFT)(nights.filter((night) => night.state === "later").length);
  const grey = look.print && !look.color;
  const today = dayKey(new Date());
  // One calendar, or one per month: a week belongs to the month of its Thursday.
  const groups: Date[][] = [];
  for (const mon of mondays) {
    const thursday = daysLater(mon, 3).getMonth();
    const group = groups.at(-1);
    if (weeks > ONE_CALENDAR_WEEKS && group && daysLater(group[0], 3).getMonth() === thursday) group.push(mon);
    else if (weeks > ONE_CALENDAR_WEEKS || !group) groups.push([mon]);
    else group.push(mon);
  }
  const rows = Math.max(...groups.map((group) => group.length));
  // A calendar is about as wide as tall where its weeks are few, flatter with more.
  const { cols } = planLayout(groups.length, aspect / (7 / (rows + 0.6)));
  const span = [...new Set([start, big].map((d) => month.format(d)))].join(" – ");
  const cell = (d: Date, inMonth: boolean) => {
    const key = dayKey(d);
    const isBig = key === dayKey(big);
    if (adds && key === dayKey(daysLater(big, 1)))
      return (
        <span key={key} className="pl-cd-day pl-add" data-edit="add-night" role="button" tabIndex={0} aria-label={t(ONE_MORE_DAY)} title={t(ONE_MORE_DAY)}>
          <PlusSign />
        </span>
      );
    // Another month's day in a calendar of its own month stays empty: it is in that month's calendar.
    if (!inMonth) return <span key={key} className="pl-cd-day pl-cd-other" aria-hidden />;
    const found = byDay.get(key);
    const night = found?.night;
    const inside = night || isBig;
    // In one calendar spanning months, a month's 1st names its month for the grown-up.
    const newMonth = groups.length === 1 && d.getDate() === 1 && d > monday;
    return (
      <span
        key={key}
        className={`pl-cd-day${inside ? " in" : ""}${isBig ? " pl-cd-big" : ""}${weekday(d) > 4 ? " rw-weekend" : ""}${!look.print && key === today ? " today" : ""}${night ? ` pl-night ${night.state}` : ""}${night && night.key === fresh ? " fresh" : ""}`}
        data-night={tappable && night ? night.state : undefined}
        data-key={tappable && night ? night.key : undefined}
        data-tap={tappable && night ? tapState({ goal: night.state === "now", done: night.state === "done" }) : undefined}
        {...(isBig && tappable && !night ? { "data-big-day": "" } : {})}
        {...(isBig && edit ? BIG_DAY_EDIT : {})}
        title={look.print ? undefined : isBig ? (edit ? t(BIG_DAY) : label(step)) : undefined}
      >
        <span className="pl-cd-num">
          {d.getDate()}
          {newMonth && <span className="pl-cd-month-start">{short.format(d)}</span>}
        </span>
        {found && found.i === first && (
          <span className="pl-night-hand" aria-hidden>
            👇
          </span>
        )}
        {isBig && (
          <span className="pl-cd-big-pic" aria-hidden>
            <ItemPic item={step} lines={grey} />
          </span>
        )}
        {isBig && edit && <SheetAction act="configure" ask={t(BIG_DAY)} data={{ "data-edit": "big-day" }} />}
        {isBig && addsOnBig && (
          <span
            className="pl-insert pl-insert-row pl-cd-more"
            data-edit="add-night"
            role="button"
            tabIndex={0}
            aria-label={t(ONE_MORE_DAY)}
            title={t(ONE_MORE_DAY)}
          >
            <InsertTab label={t(ONE_MORE_DAY)} />
          </span>
        )}
        {night && <StarFields stars={1} got={night.state === "done" ? 1 : 0} />}
      </span>
    );
  };
  return (
    <div
      className={`pl-cd-month${groups.length > 1 ? " many" : ""}`}
      style={groups.length > 1 ? { gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` } : undefined}
      role="group"
      aria-label={sleeps}
      title={look.print || edit ? undefined : sleeps}
    >
      {groups.map((group) => {
        const own = daysLater(group[0], 3).getMonth();
        return (
          <div key={dayKey(group[0])} className="pl-cd-block">
            <div className="pl-cd-month-name">{groups.length === 1 ? span : month.format(daysLater(group[0], 3))}</div>
            <div className="pl-cd-cal" style={{ gridTemplateRows: `auto repeat(${rows}, minmax(0, 1fr))` }}>
              {names.map((name) => (
                <span key={name} className="pl-cd-cal-head">
                  {name}
                </span>
              ))}
              {group.flatMap((mon) =>
                Array.from({ length: 7 }, (_, i) => {
                  const d = daysLater(mon, i);
                  return cell(d, groups.length === 1 || d.getMonth() === own || (adds && dayKey(d) === dayKey(daysLater(big, 1))));
                }),
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
