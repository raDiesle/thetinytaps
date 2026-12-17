import { dayKey, weekOf } from "@/lib/days";
import type { PhotoStyle } from "./photoEdit";
import type { TargetLanguageId } from "@/content/targetLanguages";
import { pick } from "@/lib/language";
import { type BoardReward, cellKey, type LinkedDays, newId, type StarLog, weekday } from "./board";
import {
  DEFAULT_SHEET_FRAME,
  DEFAULT_SHEET_GROUND,
  DEFAULT_THEME,
  type LinkedGame,
  type PlanTemplate,
  type PlanView,
  type DayNames,
  type RewardFrame,
  type SheetFrame,
  type SheetGround,
  type Slot,
  STEP_BY_ID,
} from "./catalog";
import {
  ALL_PARTS,
  type ChartSigns,
  type ClockRange,
  type DayParts,
  inPartOrder,
  NEW_SIGN_SET,
  nearestPart,
  type PartSign,
  partsFromCount,
  withPart,
} from "./daySigns";
import { ritualOf } from "./rituals";
import type { ChartPhoto } from "./chartPhoto";

// A Tagesplan (a picture schedule, „Strukturtafel“): the steps of each day in their order, and which of today's
// are done. Plain data and pure functions like board.ts; the ticks share its star log, keyed by plan id.

/** One card of a plan: a meal, Kita, brushing teeth … */
export interface PlanStep {
  /** Unique within its day. */
  id: string;
  emoji: string;
  /** The grown-up's own words; without them the catalogue's label. */
  label?: string;
  /** The catalogue task or activity it came from. */
  catalog?: string;
  /** Key of the grown-up's own photo of it in `photoStore` (T-13), shown in place of its picture or emoji. */
  photo?: string;
  /** Its game ticks it by itself (Zähne putzen, Aufs Töpfchen). */
  linked?: LinkedGame;
  /** The time of day of a linked step: only a brushing in the morning ticks a morning routine's teeth. */
  slot?: Slot;
  /** The part of the day it belongs to, on a plan of parts (Mein Tag: Morgen and Abend on one page). */
  part?: Slot;
  /** A tap ticks it like any card instead of opening its game: for a family that brushes without the app. */
  noGame?: boolean;
  /**
   * Its Zähler: how many stars the card gets on its day (Zähneputzen twice on a Monday), one per tap; none or 0 is a
   * card of a plain plan, done with one tap and shown by the paper arrow.
   */
  stars?: number;
}

/** A plan as it is shown and printed. */
export interface Plan {
  id: string;
  view: PlanView;
  /** The child's first name, for the heading; may be empty. */
  childName: string;
  /** The heading; empty means one made from the name. */
  title: string;
  /** The sign before the heading: a mark's id; missing or `NO_TITLE_MARK`: none. */
  titleMark?: string;
  /** The photo of the child on the sheet and where it sits (`chartPhoto.ts`); missing: none. The picture itself stays in `photoStore`. */
  photo?: ChartPhoto;
  /** Seven lists of steps, Monday first; with `same` only the first one, for every day. */
  days: PlanStep[][];
  /** Every day the same steps (a morning routine), or each weekday its own (a week with Kita). */
  same: boolean;
  /** Catalogue theme id. */
  theme: string;
  /** The line round the sheet („Stil“, `SHEET_FRAMES`); missing: the plain line. */
  frame?: SheetFrame;
  /** How the reward's field is set apart from the cards („Stil“, `REWARD_FRAMES`); missing: the gift. */
  rewardFrame?: RewardFrame;
  /** How a week names its days, chosen under the week (`DayNames`); missing: their first letters. */
  dayNames?: DayNames;
  /** The painted ground round the sheet's edges („Stil“, `SHEET_GROUNDS`); missing: none. */
  ground?: SheetGround;
  /** The ready-made plan it came from. */
  template?: string;
  /**
   * Jetzt – Dann only: the card to do moves into a „Jetzt“ field and done cards into the Fertig-Kiste, so on paper the
   * cards are cut out and moved. Without it every card stays in its place on one sheet and a marker shows the one to do.
   */
  nowField?: boolean;
  /**
   * What the stars lead to, on a plan whose cards count stars (`counting`): its picture at the sheet's end with how
   * many are there. Null or missing: stars without a reward – „Belohnung“ off, or the reward taken off the sheet.
   */
  reward?: BoardReward | null;
  /** Stars until the reward; missing: all the stars of the day (a week's plan: of the week). */
  goal?: number;
  /**
   * Each card of a day shows its number in the day's order. Off by default (user feedback, November 2026: the pictures
   * say the order), switched on in the editor's „Stil“ box.
   */
  numbers?: boolean;
  /**
   * Countdown only (H-41): the big day the moons count down to, YYYY-MM-DD; its picture is the plan's one card. Never
   * shown on the sheet as a date – the child sees a moon for every night until then.
   */
  bigDay?: string;
  /**
   * Countdown only (H-05): the day the waiting began, YYYY-MM-DD – a bed for every night from then until the big day,
   * which the child turns from moon to sun each morning. Missing (made before H-05): yesterday, so each morning has one
   * bed to tap.
   */
  since?: string;
  /** Countdown only: how a night looks (`NIGHT_LOOKS`); where missing the child in bed follows „Junge / Mädchen“. */
  night?: string;
  /**
   * Countdown only: its „Zeitraum“ (user request, 4 December 2026) – hours on one day („in three hours Grandma comes“),
   * the nights of a week („in six days we go to the zoo“) or a month's calendar („Christmas is on the 24th“). Missing
   * (made before): the week, or the month where its nights don't fit one (`waitOf`).
   */
  wait?: WaitSpan;
  /**
   * A Countdown on a week only: its nights carry no weekday's name (user request, 6 December 2026: the names are shown
   * by default, „Ohne“ under the sheet hides them; `dayNames` says short or whole).
   */
  noDayNames?: boolean;
  /** A Countdown in hours only: the hour its waiting began on `since` (0–23); a clock for every hour after it. */
  fromHour?: number;
  /** A Countdown in hours only: the hour of the big moment on `since` (up to 24, midnight). */
  toHour?: number;
  /**
   * A counting week's look (user feedback, November 2026): one card at the start of each row (`"compact"`, the
   * default) or the card's picture over the circles of every day (`"pictures"`). Chosen in the band, never changed by
   * what the cards are.
   */
  weekLook?: WeekLook;
  /**
   * A counting day's cards (user request, 7 December 2026): their circles in a column right of the picture (`"right"`,
   * the default and recommended – the card's height goes to the picture, which comes out bigger) or in a strip under it
   * (`"below"`). Chosen in „Stil“'s „Darstellung“ (`viewLooks`); missing: right.
   */
  fieldsAt?: FieldSide;
  /**
   * The times of day the day is parted into (user feedback, November 2026), a line (a day) or rows (a week) each: any of
   * morning, midday and evening, taken away and given back right on the sheet (user request, 6 December 2026); missing,
   * the whole day in one line. Plans from before December 2026 keep a number here (2: morning and evening, 3: all), and
   * older ones none, told by their cards' parts (`dayPartsOf`).
   */
  dayParts?: DayParts | number;
  /**
   * The signs of the parts (`DAY_SIGN_SETS`), or `"none"` where 🗑️ hid them, the parts then told apart by their tints;
   * a new chart's windows (`NEW_SIGN_SET`); missing: the sun and moon of older charts (`DEFAULT_SIGN_SET`).
   */
  signs?: ChartSigns;
  /** A part's own sign (a picture or an own photo), swapped on the sheet in place of the set's. */
  partSigns?: Partial<Record<Slot, PartSign>>;
  /** Each part's hours on the clock set's face, where changed (`DEFAULT_CLOCK` else). */
  clock?: Partial<Record<Slot, ClockRange>>;
  /** The frame of every own photo on its cards (`photoEdit.ts`), chosen once for the chart; missing: a photo print's white one. */
  photoStyle?: PhotoStyle;
}

/** How a counting week is drawn: a card per row, or a picture over every day's circles. */
export type WeekLook = "compact" | "pictures";

/** Where a counting card's circles stand: in a column right of its picture, or in a strip under it. */
export type FieldSide = "right" | "below";

/** Where a plan's cards put their circles (`Plan.fieldsAt`), right of the picture where none was chosen. */
export const fieldSideOf = (plan: Plan): FieldSide => plan.fieldsAt ?? "right";

/** A plan as an older version saved it: its two-card „Jetzt – Dann“ view is now a Jetzt – Dann plan with the „Jetzt“ field. */
export function fromOlder(plan: Plan): Plan {
  return (plan.view as string) === "now-next" ? { ...plan, view: "day", nowField: true } : plan;
}

/** At most this many steps a day: more would not fit as pictures a child can follow. */
export const MAX_STEPS = 8;

/** At most this many steps in each part of a day in parts (Morgen, Mittag, Abend): each is a routine of its own, in a row of its own – „Mein Tag“'s morning has seven. */
export const MAX_PART_STEPS = 7;

/** The most steps a day may have: `MAX_STEPS`, or `MAX_PART_STEPS` for each of the three parts of a day in parts. */
export const stepLimit = (steps: PlanStep[]): number => (steps.some((step) => step.part) ? ALL_PARTS.length * MAX_PART_STEPS : MAX_STEPS);

/** The game a linked card opens when the child taps it under „Jetzt“; it comes back to the plan afterwards. */
const GAME_ROUTES: Partial<Record<LinkedGame, string>> = { teeth: "/zaehne/" };

/** The page a step's tap opens (Zähne putzen for the teeth card, „Wie geht's dir?“ for its ritual), or none when a tap ticks it. */
export const gameOf = (step: PlanStep): string | undefined => (step.noGame ? undefined : step.linked ? GAME_ROUTES[step.linked] : ritualOf(step)?.game);

/** A card as the routine hands it to the game it opens (`waitForStep`): plan id and field key in one string. */
export const routineStep = (planId: string, key: string) => `${planId}\n${key}`;

/** The plan id and field key of a card a game finished (`takeFinishedStep`). */
export function parseRoutineStep(step: string): { planId: string; key: string } {
  const at = step.indexOf("\n");
  return { planId: step.slice(0, at), key: step.slice(at + 1) };
}

/** A step from the catalogue, linked to its game where it has one. */
export function stepFromCatalog(id: string, slot?: Slot): PlanStep {
  const found = STEP_BY_ID.get(id);
  if (!found) throw new Error(`No step ${id}`);
  const step: PlanStep = { id: newId(), emoji: found.emoji, catalog: id };
  if (found.linked) step.linked = found.linked;
  if (found.linked && slot) step.slot = slot;
  return step;
}

/**
 * A card added at the end of a day: in a plan of parts (morning and evening) it joins the last part, and a card a game
 * ticks counts for that part's time of day.
 */
export function joinLastPart(steps: PlanStep[], step: PlanStep): PlanStep {
  const part = steps.at(-1)?.part;
  if (!part) return step;
  return step.linked ? { ...step, part, slot: part } : { ...step, part };
}

/** A template's lists of catalogue ids: one for every day, seven (Monday first), or the parts of the day in one. */
export function templateLists(template: PlanTemplate): string[][] {
  if (template.parts) return [template.parts.flatMap((part) => part.steps)];
  const days = template.days ?? [];
  return typeof days[0] === "string" ? [days as string[]] : (days as string[][]);
}

/**
 * A plan made from a ready-made one. Its steps keep their catalogue ids (unique within a day; in a plan of parts with
 * the part's time of day, as Zähne putzen comes in the morning and the evening), so the plan, made anew on every
 * load until something is saved, finds its ticks again.
 */
export function planFromTemplate(template: PlanTemplate, language: TargetLanguageId = "de", today = new Date()): Plan {
  const days = template.parts
    ? [
        template.parts.flatMap(({ slot, steps }) =>
          // A card a second time in its part (hands before and after lunch) is another card, with a tick of its own.
          steps.map((id, i) => ({ ...stepFromCatalog(id, slot), id: steps.indexOf(id) === i ? `${id}@${slot}` : `${id}@${slot}@${i + 1}`, part: slot })),
        ),
      ]
    : templateLists(template).map((ids) => ids.map((id) => ({ ...stepFromCatalog(id, template.slots?.[id]), id })));
  return {
    id: newId(),
    template: template.id,
    view: template.view,
    childName: "",
    title: template.title ? pick(template.title, language) : "",
    days,
    same: days.length === 1,
    // Every new chart starts in the one default „Stil“, whatever its kind (user request, 6 December 2026).
    theme: DEFAULT_THEME,
    frame: DEFAULT_SHEET_FRAME,
    ground: DEFAULT_SHEET_GROUND,
    signs: NEW_SIGN_SET,
    // No example ticks (user feedback, 5 December 2026): the plan in use shows what is really done, and the first tap
    // is the child's tick; how a plan looks in use is the print view's to show.
    ...(template.view === "countdown" ? { bigDay: dayKey(daysLater(today, COUNTDOWN_NIGHTS)), since: dayKey(today) } : {}),
  };
}

/** The nights a new Countdown starts with: a big day within the week, which a toddler can still wait for. */
export const COUNTDOWN_NIGHTS = 5;

/**
 * The most nights a Countdown on a week counts (user request, 6 December 2026: „beliebig viele … z.b. 2 wochen lang von
 * mittwoch aus“): a month of beds, a week to a row, still fits a sheet; longer waits are the month's calendar.
 */
export const MAX_NIGHTS = 31;

/** A week's nights: one bed for each night of a week. A Countdown made before its Zeitraum was chosen and longer than this is a month. */
export const WEEK_NIGHTS = 7;

/**
 * The most nights a Countdown on a month's calendar counts (user request, 6 December 2026: „für mehrere Monate
 * ausgelegt“): half a year, a calendar per month side by side.
 */
export const MAX_MONTH_NIGHTS = 186;

/** A day one calendar month after `day` (the 31st becomes the month's last day), at noon. */
export function monthLater(day: Date): Date {
  const last = new Date(day.getFullYear(), day.getMonth() + 2, 0).getDate();
  return new Date(day.getFullYear(), day.getMonth() + 1, Math.min(day.getDate(), last), 12);
}

/** The hours a Countdown in hours starts with. */
export const COUNTDOWN_HOURS = 3;

/** The most hours a Countdown in hours counts: half a day of clocks still fits a sheet. */
export const MAX_HOURS = 12;

/** How a Countdown counts its waiting, its „Zeitraum“: clocks for the hours today, beds for a week's nights, a month's calendar. */
export type WaitSpan = "hours" | "week" | "month";

/** The Zeitraum of a Countdown: the one chosen, or for one made before the week – the month where its nights don't fit one. */
export function waitOf(plan: Plan): WaitSpan {
  if (plan.wait) return plan.wait;
  if (!plan.since || !plan.bigDay) return "week";
  return nightsUntil(new Date(`${plan.since}T12:00`), new Date(`${plan.bigDay}T12:00`)) > WEEK_NIGHTS ? "month" : "week";
}

/** The most a Countdown of a Zeitraum counts: hours on one day, the nights of weeks or of months. */
export const waitMost = (span: WaitSpan): number => (span === "hours" ? MAX_HOURS : span === "week" ? MAX_NIGHTS : MAX_MONTH_NIGHTS);

/** A day `n` days after `day`, at noon (no trouble with the clock change). */
export const daysLater = (day: Date, n: number): Date => new Date(day.getFullYear(), day.getMonth(), day.getDate() + n, 12);

/** A Countdown's big day as a date (noon); without one, `COUNTDOWN_NIGHTS` after `today`. */
export const bigDayOf = (plan: Plan, today: Date): Date => (plan.bigDay ? new Date(`${plan.bigDay}T12:00`) : daysLater(today, COUNTDOWN_NIGHTS));

/** The card of a Countdown: the picture of its big day (Geburtstag, Urlaub, Oma kommt). */
export const bigDayStep = (plan: Plan): PlanStep | undefined => plan.days[0]?.[0];

/**
 * What is left to wait at a moment: one for every night until the big day (none on the day itself and after, at most
 * what its Zeitraum counts, `waitMost`), or on a Countdown in hours one for every hour still to come.
 */
export const moonsLeft = (plan: Plan, day: Date): number => {
  const span = waitOf(plan);
  return span === "hours"
    ? hoursOf(plan, day, undefined).filter((hour) => hour.state === "later").length
    : Math.min(waitMost(span), Math.max(0, nightsUntil(day, bigDayOf(plan, day))));
};

/**
 * One night of a Countdown's waiting (H-05, „Wie oft noch schlafen?“), drawn as a card of the child asleep in bed with
 * one star field under it: `later` a night still to sleep; `now` slept, its morning come, its field waiting for the
 * child's tap; `done` tapped, the star in its field.
 * `key` is its tick in the log: the morning after the night, with the big day's card.
 */
export interface Night {
  key: string;
  state: "done" | "now" | "later";
  /** Its morning: the day whose tap fills it (a calendar's day); on a Countdown in hours the day of the waiting. */
  morning: Date;
  /** On a Countdown in hours: the hour on the clock from which it may be tapped (1–24). */
  hour?: number;
}

/** The task id of a night's tick, whatever the big day's picture: choosing another one keeps the suns. */
const NIGHT = "nacht";

/**
 * A Countdown given a new big day: the beds of a waiting already over (its big day today or gone) go, and the new
 * waiting begins today (so does one whose new big day comes before its start); a day only moved (the trip a day later) keeps the suns tapped so far.
 */
export function withBigDay(plan: Plan, key: string, today: Date): Plan {
  const over = !plan.since || nightsUntil(today, bigDayOf(plan, today)) <= 0;
  // A big day before a start still to come begins the waiting today.
  // Its Zeitraum is kept as it was: one made before it was chosen would otherwise turn into a month past a week's nights.
  return { ...plan, wait: waitOf(plan), bigDay: key, since: over || !plan.since || key <= plan.since ? dayKey(today) : plan.since };
}

/** The moment an hour of a waiting in hours ends: `hour` o'clock on its day (24 is the midnight after it). */
const hourAt = (day: string, hour: number): Date => {
  const at = new Date(`${day}T00:00`);
  at.setHours(hour);
  return at;
};

/**
 * A Countdown in hours given a new big moment, `hour` o'clock today: a waiting already over (another day, or its
 * moment come) begins anew at this hour; one only moved keeps the clocks tapped so far. It never counts more than
 * `MAX_HOURS` clocks.
 */
export function withBigHour(plan: Plan, hour: number, now: Date): Plan {
  const today = dayKey(now);
  const over = plan.since !== today || plan.fromHour === undefined || plan.toHour === undefined || now >= hourAt(today, plan.toHour);
  const to = Math.max(now.getHours(), Math.min(24, hour));
  const from = over ? now.getHours() : Math.min(plan.fromHour ?? now.getHours(), to);
  return { ...plan, since: today, bigDay: today, fromHour: Math.max(from, to - MAX_HOURS), toHour: to };
}

/**
 * A Countdown with a night (or an hour) more or fewer to wait (＋ and 🗑️ on the sheet while it is made): the big day
 * moves, the nights from where the waiting starts (today, or a start still to come, `Plan.since`) stay between none and
 * the most its Zeitraum counts (`waitMost`), and the suns tapped so far stay (`withBigDay`, `withBigHour`).
 */
export function withNightsLeft(plan: Plan, by: number, today: Date): Plan {
  const span = waitOf(plan);
  if (span === "hours") {
    const left = Math.max(0, Math.min(MAX_HOURS, moonsLeft(plan, today) + by));
    return withBigHour(plan, today.getHours() + left, today);
  }
  const from = startOf(plan, today);
  const left = Math.max(0, Math.min(waitMost(span), nightsUntil(from, bigDayOf(plan, today)) + by));
  return withBigDay(plan, dayKey(daysLater(from, left)), today);
}

/** Where a Countdown's nights are counted from: a start still to come (`Plan.since`), else today. */
const startOf = (plan: Plan, today: Date): Date => (plan.since && plan.since > dayKey(today) ? new Date(`${plan.since}T12:00`) : daysLater(today, 0));

/** A Countdown's start as the editor shows it: the day its waiting begins, today where it began before. */
export const startKey = (plan: Plan, today: Date): string => dayKey(startOf(plan, today));

/**
 * A Countdown on a week or a month that begins on another day (user request, 6 December 2026: „ab welchem Wochentag es
 * anfängt“, „ab wann es losgeht. default ist auch ab heute“): its first night is that day's, never one gone by, and it
 * keeps as many nights as it had, so the big day moves with it; a waiting already over gets a new one's nights.
 */
export function withWaitStart(plan: Plan, key: string, today: Date): Plan {
  const start = key < dayKey(today) ? daysLater(today, 0) : new Date(`${key}T12:00`);
  const span = waitOf(plan);
  const had = nightsUntil(startOf(plan, today), bigDayOf(plan, today));
  // A waiting already over starts again with a new one's nights (a month: a month).
  const nights = Math.min(waitMost(span), had > 0 ? had : span === "month" ? nightsUntil(start, monthLater(start)) : COUNTDOWN_NIGHTS);
  return { ...plan, wait: span, since: dayKey(start), bigDay: dayKey(daysLater(start, nights)) };
}

/**
 * A Countdown in another Zeitraum (the editor's choice; user request, 4 December 2026): in hours it waits from this
 * hour for `COUNTDOWN_HOURS` today; on a week it keeps its big day where that fits, else it comes `COUNTDOWN_NIGHTS`
 * from its start; on a month it keeps a big day further than a week, else it waits one month (user request, 6 December
 * 2026: „zeigt per default 1 Monat“), from today or a start still to come. It stays a Countdown.
 */
export function withWait(plan: Plan, span: WaitSpan, now: Date): Plan {
  if (span === "hours") {
    const hour = now.getHours();
    return { ...plan, wait: span, since: dayKey(now), bigDay: dayKey(now), fromHour: hour, toHour: Math.min(24, hour + COUNTDOWN_HOURS) };
  }
  const { fromHour: _from, toHour: _to, ...rest } = plan;
  const days: Plan = plan.wait === "hours" ? { ...rest, wait: span, since: dayKey(now), bigDay: undefined } : { ...rest, wait: span };
  const from = startOf(days, now);
  const left = days.bigDay ? nightsUntil(from, bigDayOf(days, now)) : 0;
  const most = waitMost(span);
  if (span === "week" ? left >= 1 && left <= most : left > WEEK_NIGHTS && left <= most) return days;
  const big = span === "week" ? daysLater(from, Math.min(Math.max(left, 0) > most ? most : COUNTDOWN_NIGHTS, most)) : monthLater(from);
  return withBigDay(days, dayKey(big), now);
}

/** When a Countdown's waiting began (`Plan.since`), or yesterday for one made before. */
const sinceOf = (plan: Plan, today: Date): Date => (plan.since ? new Date(`${plan.since}T12:00`) : daysLater(today, -1));

/**
 * A Countdown's nights on `today`: one bed for every night from `since` to the big day, at most what its Zeitraum counts
 * (`waitMost`, the last ones). Mornings come and the child taps them, so a night slept is `now` until ticked, then `done`; nights to come are
 * `later` (as many as `moonsLeft`).
 */
export function nightsOf(plan: Plan, today: Date, ticks: Record<string, number> | undefined): Night[] {
  if (!bigDayStep(plan)) return [];
  if (waitOf(plan) === "hours") return hoursOf(plan, today, ticks);
  const big = bigDayOf(plan, today);
  const count = Math.min(waitMost(waitOf(plan)), Math.max(0, nightsUntil(sinceOf(plan, today), big)));
  return Array.from({ length: count }, (_, i) => {
    const morning = daysLater(big, i - count + 1);
    const key = cellKey(morning, NIGHT);
    return { key, morning, state: nightsUntil(today, morning) > 0 ? "later" : ticks?.[key] ? "done" : "now" };
  });
}

/**
 * The moment a Countdown in hours is seen at, for a day shown (the page keeps its day at noon): today the real time, so
 * the hours light up as the clock reaches them; another day as it is.
 */
export function momentOn(day: Date, now = new Date()): Date {
  return dayKey(day) === dayKey(now) ? now : day;
}

/** The task id of an hour's tick on a Countdown in hours, followed by its hour. */
const HOUR = "stunde";

/**
 * A Countdown's hours at a moment (`now`, the real time): a clock for every hour from `fromHour` to the big moment,
 * at most `MAX_HOURS`. Once the clock has reached an hour its field glows (`now`) until the child taps it (`done`);
 * hours still to come are `later`.
 */
function hoursOf(plan: Plan, now: Date, ticks: Record<string, number> | undefined): Night[] {
  const day = plan.since ?? dayKey(now);
  const to = Math.min(24, plan.toHour ?? now.getHours());
  const from = Math.max(0, to - MAX_HOURS, Math.min(plan.fromHour ?? to, to));
  const morning = new Date(`${day}T12:00`);
  return Array.from({ length: to - from }, (_, i) => {
    const hour = from + i + 1;
    const key = cellKey(morning, `${HOUR}${hour}`);
    return { key, morning, hour, state: now < hourAt(day, hour) ? "later" : ticks?.[key] ? "done" : "now" };
  });
}

/** Whether the big day has come for the child: it is here and the last morning tapped, or it is over. In hours: its moment. */
export function bigDayCome(plan: Plan, today: Date, ticks: Record<string, number> | undefined): boolean {
  if (waitOf(plan) === "hours") {
    const day = plan.since ?? dayKey(today);
    if (dayKey(today) !== day) return dayKey(today) > day;
    return today >= hourAt(day, plan.toHour ?? 0) && hoursOf(plan, today, ticks).every((hour) => hour.state === "done");
  }
  const nights = nightsUntil(today, bigDayOf(plan, today));
  return nights < 0 || (nights === 0 && nightsOf(plan, today, ticks).every((night) => night.state === "done"));
}

/** The times of day a plan's day has: its choice, or for an older plan what its cards say (a midday card makes three). */
export function dayPartsOf(plan: Plan): DayParts {
  if (Array.isArray(plan.dayParts)) return inPartOrder(plan.dayParts);
  if (typeof plan.dayParts === "number") return partsFromCount(plan.dayParts);
  const parts = new Set(plan.days.flat().map((step) => step.part));
  return partsFromCount(parts.has("noon") ? 3 : parts.has("morning") || parts.has("evening") ? 2 : 1);
}

/** The part a card stands in on a day of `parts`: its own where the day has it, else the nearest; none on a whole day. */
export const partIn = (step: PlanStep, parts: DayParts): Slot | undefined => nearestPart(parts, step.part);

/** A card put into a part of the day: a card its game ticks counts for that part's time (brushing in the evening). */
export function inPart(step: PlanStep, part: Slot | undefined): PlanStep {
  const { part: _, ...rest } = step;
  if (!part) return rest;
  return step.linked && part !== "noon" ? { ...rest, part, slot: part } : { ...rest, part };
}

/**
 * The plan with its day in `parts`: none takes every card's part away; from a whole day the cards are shared out in
 * their order (the first third the morning …); otherwise a card stays in its part, and
 * the cards of a part taken away join the nearest part left (midday's the morning), while a part given back starts
 * empty. The same card is in the same part on every day.
 */
export function withDayParts(plan: Plan, parts: DayParts): Plan {
  const from = dayPartsOf(plan);
  const rows = weekRows(plan);
  const partOf = new Map<string, Slot | undefined>(
    rows.map((row, i) => [
      row.id,
      parts.length === 0
        ? undefined
        : from.length === 0
          ? parts[Math.min(parts.length - 1, Math.floor((i * parts.length) / Math.max(1, rows.length)))]
          : partIn({ ...row, part: partIn(row, from) }, parts),
    ]),
  );
  const next = withEveryDay(plan, (steps) =>
    inDayOrder(steps.map((step) => inPart(step, partOf.has(step.id) ? partOf.get(step.id) : partIn({ ...step, part: partIn(step, from) }, parts)))),
  );
  const { dayParts: _, ...rest } = next;
  return parts.length === 0 ? rest : { ...rest, dayParts: [...parts] };
}

/**
 * The plan with one time of day taken off (its 🗑️ on the sheet, its sign's window): its cards go with it, on every
 * day (user decision, 6 December 2026: what is removed is gone – moving them to the next part left
 * cards where nobody put them). The last part taken leaves the whole day.
 */
export function withoutDayPart(plan: Plan, part: Slot): Plan {
  const from = dayPartsOf(plan);
  const kept = withEveryDay(plan, (steps) => steps.filter((step) => partIn(step, from) !== part));
  return withDayParts(
    kept,
    from.filter((own) => own !== part),
  );
}

/**
 * A card put into a day's list: beside the card `at` (before or after it, in its part) – the grown-up's ＋ at a card's
 * edge (user feedback, November 2026: a new card anywhere, WYSIWYG) –, or without `at` at the end of its part, where
 * the part's cards come in the day's order.
 */
export function withInserted(steps: PlanStep[], card: PlanStep, at?: { id: string; side: "before" | "after" }): PlanStep[] {
  const anchor = at ? steps.findIndex((step) => step.id === at.id) : -1;
  if (at && anchor >= 0) {
    const placed = inPart(card, steps[anchor].part);
    const i = at.side === "before" ? anchor : anchor + 1;
    return [...steps.slice(0, i), placed, ...steps.slice(i)];
  }
  const rank = partRank(card.part);
  const last = steps.findLastIndex((step) => partRank(step.part) <= rank);
  return [...steps.slice(0, last + 1), card, ...steps.slice(last + 1)];
}

/** Where a dragged card goes: a weekday's list, beside a card there – or at the end of the part `part` (an empty place). */
export interface CardSpot {
  /** Monday 0 … Sunday 6. */
  day: number;
  at?: { id: string; side: "before" | "after" };
  part?: Slot;
}

/**
 * A card dragged to another place (user request, 17 December 2026): within its day, into another part of the day (it
 * counts for that part from then on) or, in a week, onto another day. In a week whose days are alike the days are
 * parted first, so only the days touched change. The same plan where nothing would change.
 */
export function withCardMoved(plan: Plan, from: { day: number; id: string }, to: CardSpot): Plan {
  const parted = plan.same && plan.view === "week" ? withSame(plan, false, from.day) : plan;
  // Let go on a part of the day that was taken away („＋ Mittag“): the day has it again, with this card in it.
  const parts = dayPartsOf(parted);
  const own = to.part && !to.at && parts.length > 0 && !parts.includes(to.part) ? withDayParts(parted, withPart(parts, to.part)) : parted;
  const list = (day: number) => own.days[own.same ? 0 : day] ?? [];
  const card = list(from.day).find((step) => step.id === from.id);
  if (!card || to.at?.id === from.id) return plan;
  const rest = list(from.day).filter((step) => step.id !== from.id);
  if (own.same || to.day === from.day) {
    const next = withInserted(rest, to.at ? card : inPart(card, to.part), to.at);
    const places = (steps: PlanStep[]) => steps.map((step) => `${step.id}|${step.part ?? ""}`).join();
    return places(next) === places(list(from.day)) ? plan : withSteps(own, from.day, next);
  }
  // The days of a week share their cards' ids: a day that has this card already gets it as a card of its own.
  const there = list(to.day);
  const moved = there.some((step) => step.id === card.id) ? { ...card, id: newId() } : card;
  return withSteps(withSteps(own, from.day, rest), to.day, withInserted(there, to.at ? moved : inPart(moved, to.part), to.at));
}

/** A card with its Zähler; 0 leaves it a plain card. */
const withStars = (step: PlanStep, stars: number): PlanStep => {
  const { stars: _, ...plain } = step;
  return stars > 0 ? { ...plain, stars } : plain;
};

/** The stars a card gets on its day: its Zähler, 0 on a plain plan's card. */
export const starsOf = (step: PlanStep): number => Math.max(0, step.stars ?? 0);

/** Whether a plan's cards count stars (a Zähler above 0 on any card): then it has star fields, and maybe a reward, and no arrow. */
export const counting = (plan: Plan): boolean => plan.days.some((day) => day.some((step) => starsOf(step) > 0));

/** The Zähler shown for the whole plan: the most stars any card has, 0 on a plain plan. */
export const counterOf = (plan: Plan): number => Math.max(0, ...plan.days.flat().map(starsOf));

/** The most a card's Zähler can be: more stars than this for one thing say nothing more to a child. */
export const MAX_STARS = 5;

/** The plan with every card's Zähler set to `stars` (0: a plain plan with the arrow). */
export const withCounter = (plan: Plan, stars: number): Plan => ({ ...plan, days: plan.days.map((day) => day.map((step) => withStars(step, stars))) });

/** Taps that make a card done: one per star, one for a card without. */
const tapsFor = (step: PlanStep): number => Math.max(1, starsOf(step));

/** The stars a card has on a day: its taps, or all of them where its game did it. */
export function starsGot(ticks: Record<string, number> | undefined, linked: LinkedDays, day: Date, step: PlanStep): number {
  if (stepDone(ticks, linked, day, step)) return starsOf(step);
  return Math.min(starsOf(step), ticks?.[cellKey(day, step.id)] ?? 0);
}

/** The days whose stars lead to the reward: the week of a week's plan, else the day shown. */
const goalDays = (plan: Plan, day: Date): Date[] => (plan.view === "week" ? weekOf(day) : [day]);

/** All the stars a plan's cards can get in the days that lead to the reward. */
export const allStars = (plan: Plan, day: Date): number =>
  goalDays(plan, day).reduce((sum, d) => sum + stepsOn(plan, d).reduce((n, step) => n + starsOf(step), 0), 0);

/** Stars until the reward: the grown-up's goal (never more than there are), or all of them. */
export const planGoal = (plan: Plan, day: Date): number => Math.max(1, Math.min(plan.goal ?? Number.POSITIVE_INFINITY, allStars(plan, day)));

/** The stars a plan has in the days that lead to the reward, and how many lead there. */
export function planProgress(plan: Plan, ticks: Record<string, number> | undefined, linked: LinkedDays, day: Date): { count: number; goal: number } {
  const count = goalDays(plan, day).reduce((sum, d) => sum + stepsOn(plan, d).reduce((n, step) => n + starsGot(ticks, linked, d, step), 0), 0);
  return { count, goal: planGoal(plan, day) };
}

/**
 * A card's Zähler on one weekday (Zähneputzen twice on a Monday), or on every day with `null`. In a plan the same every
 * day, one weekday's change parts the days first, so only that day's card changes (the cards keep their ids).
 */
export function withStepStars(plan: Plan, weekdayIndex: number | null, stepId: string, stars: number): Plan {
  const own = plan.same && weekdayIndex !== null ? withSame(plan, false, weekdayIndex) : plan;
  const index = own.same ? 0 : weekdayIndex;
  return {
    ...own,
    days: own.days.map((day, i) => (index === null || i === index ? day.map((step) => (step.id === stepId ? withStars(step, stars) : step)) : day)),
  };
}

/** A day's steps in its parts (Morgen, Abend), each with its time of day; a plan without parts is one part without one. */
export function partsOf(steps: PlanStep[]): { part?: Slot; steps: PlanStep[] }[] {
  const parts: { part?: Slot; steps: PlanStep[] }[] = [];
  for (const step of steps) {
    const last = parts.at(-1);
    if (last && last.part === step.part) last.steps.push(step);
    else parts.push({ part: step.part, steps: [step] });
  }
  return parts;
}

/** An Erst–Dann plan's pairs: the steps two by two, in their order (a last one alone stays a pair of one). */
export const pairsOf = <T>(steps: T[]): T[][] => Array.from({ length: Math.ceil(steps.length / 2) }, (_, i) => steps.slice(i * 2, i * 2 + 2));

/** The steps of a day, in their order. */
export const stepsOn = (plan: Plan, day: Date): PlanStep[] => (plan.same ? plan.days[0] : plan.days[weekday(day)]) ?? [];

/**
 * Whether a step is done on a day: ticked by the child, or by its game that day – at its time of day where it has one
 * (a morning routine's brushing only by a brushing in the morning).
 */
export function stepDone(ticks: Record<string, number> | undefined, linked: LinkedDays, day: Date, step: PlanStep): boolean {
  if ((ticks?.[cellKey(day, step.id)] ?? 0) >= tapsFor(step)) return true;
  const done = step.linked ? linked[step.linked][dayKey(day)] : undefined;
  if (!done || done.count === 0) return false;
  return !step.slot || done.slots.length === 0 || done.slots.includes(step.slot);
}

/** The step to do now: the first of the day not done yet; -1 when all are. */
export function currentStep(steps: PlanStep[], ticks: Record<string, number> | undefined, linked: LinkedDays, day: Date): number {
  return steps.findIndex((step) => !stepDone(ticks, linked, day, step));
}

/**
 * The steps to do now, by their place in the day: the first not done – or on an Erst–Dann, where each pair stands on
 * its own and is used when it fits, the first not done of every pair.
 */
export function nowSteps(view: PlanView, steps: PlanStep[], ticks: Record<string, number> | undefined, linked: LinkedDays, day: Date): number[] {
  if (view !== "first-then") {
    const now = currentStep(steps, ticks, linked, day);
    return now < 0 ? [] : [now];
  }
  return pairsOf(steps.map((step, i) => ({ step, i })))
    .map((pair) => pair.find(({ step }) => !stepDone(ticks, linked, day, step))?.i ?? -1)
    .filter((i) => i >= 0);
}

/**
 * A day's steps parted for the day view: those still to do stay in the row, the done ones lie in the Fertig-Kiste –
 * both in the day's order, so the row gets shorter from the front until only the last card (the bed) is left.
 */
export function splitDone(steps: PlanStep[], ticks: Record<string, number> | undefined, linked: LinkedDays, day: Date): { open: PlanStep[]; done: PlanStep[] } {
  const open: PlanStep[] = [];
  const done: PlanStep[] = [];
  for (const step of steps) (stepDone(ticks, linked, day, step) ? done : open).push(step);
  return { open, done };
}

/** The log without a day's ticks – or only those of some steps: the routine starts over (a tick by mistake, an Erst–Dann done). */
export function restartDay(log: StarLog, planId: string, day: Date, stepIds?: string[]): StarLog {
  const key = dayKey(day);
  const gone = (k: string) => k.slice(0, 10) === key && (!stepIds || stepIds.some((id) => k === cellKey(day, id)));
  return { ...log, [planId]: Object.fromEntries(Object.entries(log[planId] ?? {}).filter(([k]) => !gone(k))) };
}

/** Nights from today until a day: 0 today, 1 tomorrow; negative for a day gone by. */
export function nightsUntil(today: Date, day: Date): number {
  const start = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  return Math.round((start(day) - start(today)) / 86_400_000);
}

/** The plan with a day's steps changed; with `same` that is every day's. */
export function withSteps(plan: Plan, weekdayIndex: number, steps: PlanStep[]): Plan {
  const index = plan.same ? 0 : weekdayIndex;
  return { ...plan, days: plan.days.map((list, i) => (i === index ? steps : list)) };
}

/** The plan with every day's cards changed alike (`change` gets each day's list): the one list of a plan the same every day, or all seven. */
export function withEveryDay(plan: Plan, change: (steps: PlanStep[]) => PlanStep[]): Plan {
  return { ...plan, days: plan.days.map(change) };
}

/** Where a part of the day stands in the day: the morning first, then the day (midday or none), then the evening. */
export const partRank = (part: Slot | undefined): number => (part === "morning" ? 0 : part === "evening" ? 2 : 1);

/** A day's cards in the day's order (the morning's first, the evening's last), each part keeping its own order. */
export const inDayOrder = (steps: PlanStep[]): PlanStep[] => [...steps].sort((a, b) => partRank(a.part) - partRank(b.part));

/**
 * The rows of a week's grid: every card of the week once, in the day's order (the morning's first, then the day's, then
 * the evening's), each part in the order its cards first come. A day without a row's card leaves its place empty, so
 * the grid keeps its shape whatever single days have (user feedback, November 2026: the layout never changes by
 * itself when one day differs).
 */
export function weekRows(plan: Plan): PlanStep[] {
  const rows: PlanStep[] = [];
  for (const day of plan.same ? plan.days.slice(0, 1) : plan.days) {
    for (const [i, step] of day.entries()) {
      if (rows.some((row) => row.id === step.id)) continue;
      // After the card it follows on its day, so a card only one day has stands where that day has it.
      const before = day.slice(0, i).findLast((s) => rows.some((row) => row.id === s.id));
      const at = before ? rows.findIndex((row) => row.id === before.id) + 1 : 0;
      rows.splice(at, 0, step);
    }
  }
  return inDayOrder(rows);
}

/** Each day's cards sorted as the rows `ids` stand (cards not in it keep their place at the end). */
const inRowOrder = (plan: Plan, ids: string[]): Plan => {
  const rank = (step: PlanStep) => {
    const at = ids.indexOf(step.id);
    return at < 0 ? ids.length : at;
  };
  return withEveryDay(plan, (steps) => [...steps].sort((a, b) => rank(a) - rank(b)));
};

/** A week's row one place up (`by` -1) or down within its part of the day; unchanged at the part's edge. */
export function withRowMoved(plan: Plan, stepId: string, by: -1 | 1): Plan {
  const rows = weekRows(plan);
  const at = rows.findIndex((row) => row.id === stepId);
  const to = at + by;
  if (at < 0 || to < 0 || to >= rows.length || rows[to].part !== rows[at].part) return plan;
  const ids = rows.map((row) => row.id);
  [ids[at], ids[to]] = [ids[to], ids[at]];
  return inRowOrder(plan, ids);
}

/** A week's row dragged before or after another row, on every day, taking that row's time of day; the same plan where nothing would change. */
export function withRowPlaced(plan: Plan, stepId: string, at: { id: string; side: "before" | "after" }): Plan {
  const rows = weekRows(plan);
  const row = rows.find((own) => own.id === stepId);
  const target = rows.find((own) => own.id === at.id);
  if (!row || !target || row === target) return plan;
  const ids = withInserted(
    rows.filter((own) => own !== row),
    row,
    at,
  ).map((own) => own.id);
  if (row.part === target.part && ids.every((id, i) => id === rows[i].id)) return plan;
  const placed = row.part === target.part ? plan : withEveryDay(plan, (steps) => steps.map((step) => (step.id === stepId ? inPart(step, target.part) : step)));
  return inRowOrder(placed, ids);
}

/** Whether a week's row can move up (`by` -1) or down within its part of the day. */
export function canMoveRow(plan: Plan, stepId: string, by: -1 | 1): boolean {
  return withRowMoved(plan, stepId, by) !== plan;
}

/** A week's row at another time of day (☀️ morning, 🌤️ the day, 🌙 evening), on every day, its rows in the day's order again. */
export function withRowPart(plan: Plan, stepId: string, part: Slot): Plan {
  const set = (step: PlanStep): PlanStep => {
    if (step.id !== stepId) return step;
    const { part: _, ...rest } = step;
    return part === "noon" ? rest : { ...rest, part };
  };
  const moved = withEveryDay(plan, (steps) => steps.map(set));
  return inRowOrder(
    moved,
    weekRows(moved).map((row) => row.id),
  );
}

/** A week's row with one star more or less on every day it is on (at least 1: 🗑️ takes the row, never −). */
export function withRowStars(plan: Plan, stepId: string, by: number): Plan {
  return withEveryDay(plan, (steps) =>
    steps.map((step) => (step.id === stepId ? withStars(step, Math.max(1, Math.min(MAX_STARS, starsOf(step) + by))) : step)),
  );
}

/**
 * One day's circles of a week's row, one more or less (user feedback, November 2026: a single day's count changed right
 * on its circles): a day without the card gets it with one star, in its row's place; a day's last star taken leaves
 * that day without the card (its place empty), the other days keep theirs.
 */
export function withCellStars(plan: Plan, weekdayIndex: number, stepId: string, by: number): Plan {
  const parted = plan.same ? withSame(plan, false, weekdayIndex) : plan;
  const rows = weekRows(plan);
  const row = rows.find((r) => r.id === stepId);
  if (!row) return plan;
  const steps = parted.days[weekdayIndex] ?? [];
  const own = steps.find((step) => step.id === stepId);
  const n = Math.min(MAX_STARS, (own ? starsOf(own) : 0) + by);
  if (own && n === starsOf(own)) return plan;
  const next =
    n <= 0
      ? steps.filter((step) => step.id !== stepId)
      : own
        ? steps.map((step) => (step.id === stepId ? withStars(step, n) : step))
        : [...steps, withStars({ ...row }, n)];
  const ids = rows.map((r) => r.id);
  const rank = (step: PlanStep) => ids.indexOf(step.id);
  return { ...parted, days: parted.days.map((day, i) => (i === weekdayIndex ? [...next].sort((a, b) => rank(a) - rank(b)) : day)) };
}

/**
 * Whether every day has the same cards in the same order (their stars may differ by day): such a week with a Zähler is
 * drawn as the grid of a reward chart, a row per card and a column per day, as a Belohnungstafel always looked.
 */
export function sameCards(plan: Plan): boolean {
  if (plan.same) return true;
  const ids = (steps: PlanStep[]) => steps.map((step) => step.id).join("|");
  return plan.days.every((day) => ids(day) === ids(plan.days[0]));
}

/**
 * The plan with each day its own steps, or every day the same. Splitting copies the one list to all seven days;
 * joining keeps the list of `weekdayIndex` (the day the grown-up was looking at).
 */
export function withSame(plan: Plan, same: boolean, weekdayIndex: number): Plan {
  if (same === plan.same) return plan;
  if (!same) return { ...plan, same, days: Array.from({ length: 7 }, () => plan.days[0].map((step) => ({ ...step }))) };
  return { ...plan, same, days: [plan.days[weekdayIndex] ?? plan.days[0]] };
}

/**
 * Every different card of a plan, for the page of cards to cut out: once each – or as often as one day has it, as
 * „Mein Tag“ has the teeth card in the morning and the evening, both on the board at once. A card with an own photo
 * (T-13) is another card than the same one without.
 */
export function distinctSteps(plan: Plan): PlanStep[] {
  const kept = new Map<string, number>();
  return plan.days.flatMap((day) => {
    const inDay = new Map<string, number>();
    return day.filter((step) => {
      const key = `${step.emoji}|${step.photo ?? ""}|${step.label ?? step.catalog ?? ""}`;
      const n = (inDay.get(key) ?? 0) + 1;
      inDay.set(key, n);
      if (n <= (kept.get(key) ?? 0)) return false;
      kept.set(key, n);
      return true;
    });
  });
}
