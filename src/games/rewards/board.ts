import { type ChartSigns, type ClockRange, type DayParts, inPartOrder, NEW_SIGN_SET, type PartSign } from "./daySigns";
import type { PhotoStyle } from "./photoEdit";
import { dayKey, weekOf } from "@/lib/days";
import {
  type BoardKind,
  DEFAULT_SHEET_FRAME,
  DEFAULT_SHEET_GROUND,
  DEFAULT_THEME,
  type LinkedGame,
  REWARD_BY_ID,
  type DayNames,
  type RewardFrame,
  type SheetFrame,
  type SheetGround,
  type Slot,
  SLOTS,
  TASK_BY_ID,
  type Template,
} from "./catalog";
import type { TargetLanguageId } from "@/content/targetLanguages";
import { type Localized, pick } from "@/lib/language";
import type { ChartPhoto } from "./chartPhoto";

// A board as the grown-up made it, and the stars on it. Everything here is plain
// data and pure functions, so the screen, the print and the tests share them.

/** One row (week), card (day) or reason (collect) of a board. */
export interface BoardTask {
  /** Unique on its board. */
  id: string;
  emoji: string;
  /** The grown-up's own words; without them the catalogue's label in the app language. */
  label?: string;
  /** The catalogue task it came from, for its label and picture. */
  catalog?: string;
  /**
   * Key of the grown-up's own photo of it in `photoStore` (T-13: their own potty, toothbrush, Kita door), shown in place
   * of its picture or emoji – on screen and on paper. Never the picture itself: that stays in IndexedDB on this device.
   */
  photo?: string;
  /** Its game puts the star on the board by itself (week and day boards only). */
  linked?: LinkedGame;
  /** A field for each of these times of day (brushing in the morning and the evening); none: one field a day. */
  slots?: Slot[];
  /** Collecting board: the fields of this task's own way (missing: the board's `goal`). */
  goal?: number;
  /** Collecting board: the reward at the end of this task's way (missing: the board's; null: none, a party together). */
  reward?: BoardReward | null;
}

/** What the stars lead to. */
export interface BoardReward {
  emoji: string;
  label?: string;
  catalog?: string;
  /** The grown-up's own photo of it, a key of the photo store (user request, 4 December 2026), drawn before its picture. */
  photo?: string;
}

/** A board as it is shown and printed. */
export interface Board {
  id: string;
  kind: BoardKind;
  /** The child's first name, for the heading; may be empty. */
  childName: string;
  /** The heading; empty means one made from the kind and the name. */
  title: string;
  /** The sign before the heading: a mark's id, `NO_TITLE_MARK` for none; missing: the board's own mark. */
  titleMark?: string;
  /** The photo of the child on the sheet and where it sits (`chartPhoto.ts`); missing: none. The picture itself stays in `photoStore`. */
  photo?: ChartPhoto;
  tasks: BoardTask[];
  /** Weekdays of a week or month board, 0 = Monday. */
  days: number[];
  /** Stars until the reward (week, month), or fields to fill (collect); a day board's goal is all its tasks. */
  goal: number;
  /** Null: no reward, only a party together. */
  reward: BoardReward | null;
  /** Catalogue mark id. */
  mark: string;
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
  /** The ready-made board it was made from (its tab's name and emoji until it has a heading). */
  template?: string;
  /**
   * A month board's time (user feedback, November 2026): four weeks with no date on them (`"weeks"`, the default – a
   * chart is rarely begun on the 1st), or a calendar month with its name and day numbers (`"month"`).
   */
  span?: MonthSpan;
  /** Four weeks only: the Monday they begin on, YYYY-MM-DD; then the next four, and so on. Missing: `FOUR_WEEKS_EPOCH`. */
  start?: string;
  /** How a month board is drawn (`MONTH_LOOKS`); missing: the calendar. */
  look?: MonthLook;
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

/** A month board's time: four weeks without dates, or a calendar month. */
export type MonthSpan = "weeks" | "month";

/**
 * How a month board is drawn: a calendar (a box per day, its fields in it with their tasks' pictures), a table (a row
 * per task and time of day, a column per day) or four week blocks (each a small week chart).
 */
export type MonthLook = "calendar" | "table" | "blocks";

/** The looks of a month board, in the order of their switch. */
export const MONTH_LOOKS: MonthLook[] = ["calendar", "table", "blocks"];

/** Where four weeks begin when a board has no `start` of its own (made before it had one): a Monday. */
export const FOUR_WEEKS_EPOCH = "2026-01-05";

/** Days a month board of four weeks has. */
export const FOUR_WEEKS = 28;

/** Whether a board is a month board of four weeks without dates (the default), not a calendar month. */
export const fourWeeks = (board: Pick<Board, "kind" | "span">): boolean => board.kind === "month" && board.span !== "month";

/** The Monday of the week `day` is in, at noon (as `weekOf`). */
const mondayOf = (day: Date): Date => new Date(day.getFullYear(), day.getMonth(), day.getDate() - weekday(day), 12);

/** Whole days from `a` to `b`. */
const daysBetween = (a: Date, b: Date): number =>
  Math.round((new Date(b.getFullYear(), b.getMonth(), b.getDate()).getTime() - new Date(a.getFullYear(), a.getMonth(), a.getDate()).getTime()) / 86_400_000);

/** The four weeks `day` lies in: from the board's start, four weeks after four weeks (before it, four weeks back alike). */
export function fourWeeksOf(board: Pick<Board, "start">, day: Date): Date[] {
  const anchor = new Date(`${board.start ?? FOUR_WEEKS_EPOCH}T12:00`);
  const block = Math.floor(daysBetween(anchor, day) / FOUR_WEEKS);
  const first = new Date(anchor.getFullYear(), anchor.getMonth(), anchor.getDate() + block * FOUR_WEEKS, 12);
  return Array.from({ length: FOUR_WEEKS }, (_, i) => new Date(first.getFullYear(), first.getMonth(), first.getDate() + i, 12));
}

/** Every day of a month board's time around `day`: its four weeks, or its calendar month. */
export const periodDays = (board: Pick<Board, "kind" | "span" | "start">, day: Date): Date[] => (fourWeeks(board) ? fourWeeksOf(board, day) : monthOf(day));

/** The board as a month of four weeks that begin this week, where it has no start yet. */
export const withStart = (board: Board, today: Date): Board => (board.kind === "month" && !board.start ? { ...board, start: dayKey(mondayOf(today)) } : board);

/** The time of day a field belongs to on the sheet, in the day's order: morning, the day (midday or once a day), evening. */
export type DayPart = "morning" | "day" | "evening";

/** The parts of a day in their order (user feedback, November 2026: first the morning's tasks, then the day's, then the evening's). */
export const DAY_ORDER: DayPart[] = ["morning", "day", "evening"];

/** Where a field stands in the day: a morning or evening field there, a midday field or a once-a-day task in the day. */
export const dayPartOf = (slot: Slot | undefined): DayPart => (slot === "morning" ? "morning" : slot === "evening" ? "evening" : "day");

/** One field of a day: a task at a time of day. */
export interface DayField {
  task: BoardTask;
  slot?: Slot;
  part: DayPart;
}

/** Every field of a day, the morning's first, then the day's, then the evening's – the tasks in their order within each. */
export function dayFields(board: Board): DayField[] {
  const all = board.tasks.flatMap((task) => taskSlots(task).map((slot) => ({ task, slot, part: dayPartOf(slot) })));
  return DAY_ORDER.flatMap((part) => all.filter((field) => field.part === part));
}

/** The times of day a board's day has, by its tasks' times of day, in the day's order: none on a whole day. */
export const boardDayParts = (board: Board): DayParts => inPartOrder(board.tasks.flatMap((task) => task.slots ?? []));

/** The times of day a new task gets on a board of `parts`: every part a field (none on a whole day). */
export const slotsFor = (parts: DayParts): Slot[] | undefined => (parts.length === 0 ? undefined : [...parts]);

/** A task with the times of day of a board of `parts`. */
export function taskInParts(task: BoardTask, parts: DayParts): BoardTask {
  const { slots: _, ...rest } = task;
  const slots = slotsFor(parts);
  return slots ? { ...rest, slots } : rest;
}

/** The board with every task in `parts` (a new chart's times of day, carried from another Zeitraum): the same for every task. */
export const withBoardDayParts = (board: Board, parts: DayParts): Board => ({ ...board, tasks: board.tasks.map((task) => taskInParts(task, parts)) });

/**
 * The board with one time of day taken away (its sign's window, user request, 6 December 2026): every task loses its
 * field at that time, and a task that was only at that time goes with it (user decision, 6 December 2026: what is
 * removed is gone).
 */
export const withoutBoardPart = (board: Board, part: Slot): Board => ({
  ...board,
  tasks: board.tasks.flatMap((task) => {
    if (!task.slots?.includes(part)) return [task];
    const left = task.slots.filter((own) => own !== part);
    return left.length ? [{ ...task, slots: left }] : [];
  }),
});

/** Stars per board: "YYYY-MM-DD|taskId" → 1 on week, month and day boards, "count" → n on a collecting board. */
export type StarLog = Record<string, Record<string, number>>;

/** What a linked game did on one day: how often, and at which times of day where the game knows them (Zähne putzen). */
export interface LinkedDay {
  count: number;
  slots: Slot[];
}

/** Per linked game, what it did on each day, by day key. */
export type LinkedDays = Record<LinkedGame, Record<string, LinkedDay>>;

export const NO_LINKED: LinkedDays = { teeth: {}, potty: {} };

/** At most this many tasks; parents' guides advise one to three for toddlers. */
export const MAX_TASKS = 8;
/** Sizes a collecting way grows through when it is wound down (`longerGoal`). */
export const COLLECT_GOALS = [3, 5, 7, 10, 15, 20, 30];
/** At most this many fields on one way of a collecting board, set with its ＋ − on the sheet. */
export const MAX_COLLECT = 30;
/**
 * At most this many ways on one collecting board: a way per task, each to its own reward (user feedback, November 2026:
 * one path with several tasks grew too big), printed together on one page.
 */
export const MAX_WAYS = 4;
/** `titleMark` of a heading without a sign before it. */
export const NO_TITLE_MARK = "none";
/** Stars of a week board's day keys are kept this long, so a log never grows without end. */
const KEEP_DAYS = 62;

export const newId = () => Math.random().toString(36).slice(2, 9);

/**
 * Whether `title` is a template's own heading in any language, never changed by a grown-up: such a heading is shown
 * in the app language (`useBoardTitle`, `usePlanTitle`), whichever language the board or plan was made in.
 */
export function isTemplateTitle(title: string, templateTitle: Localized | undefined): templateTitle is Localized {
  return !!templateTitle && Object.values(templateTitle).includes(title.trim());
}

/**
 * A board made from a ready-made one, its heading in `language` (the default boards are
 * made before a language is known; their German heading shows in the app language anyway, see `isTemplateTitle`). Its tasks keep their catalogue ids (unique within a template), so
 * the default board, made anew on every load until something is saved, finds its stars again.
 */
export function boardFromTemplate(template: Template, language: TargetLanguageId = "de", today = new Date()): Board {
  return withStart(madeFromTemplate(template, language), today);
}

/** `boardFromTemplate` before a month gets its start. */
function madeFromTemplate(template: Template, language: TargetLanguageId): Board {
  return {
    id: newId(),
    template: template.id,
    kind: template.kind,
    childName: "",
    title: template.title ? pick(template.title, language) : "",
    tasks: template.tasks.map((id) => {
      const task = { ...taskFromCatalog(id), id };
      const slots = template.slots?.[id];
      return slots ? { ...task, slots } : task;
    }),
    days: [0, 1, 2, 3, 4, 5, 6],
    goal: template.goal,
    reward: template.reward ? rewardFromCatalog(template.reward) : null,
    mark: template.mark,
    // Every new chart starts in the one default „Stil“, whatever its kind (user request, 6 December 2026).
    theme: DEFAULT_THEME,
    frame: DEFAULT_SHEET_FRAME,
    ground: DEFAULT_SHEET_GROUND,
    signs: NEW_SIGN_SET,
  };
}

/** About this many stars of a month for one of a week, when a board changes between the two. */
const WEEKS_PER_MONTH = 4;

/**
 * The same board in another view. Day, week and month share their stars (they are kept per day), so only the
 * goal changes to fit: a week's stars times four for a month, a collecting board's fields from COLLECT_GOALS.
 * A heading that came with the ready-made board („Mein Morgen“) goes, the one for the new view comes instead.
 */
export function withKind(board: Board, kind: BoardKind, templateTitle = "", today = new Date()): Board {
  if (kind === board.kind) return board;
  if (kind === "month") return withStart(withKindGoal(board, kind, templateTitle), today);
  return withKindGoal(board, kind, templateTitle);
}

/** `withKind` without a month's start. */
function withKindGoal(board: Board, kind: BoardKind, templateTitle: string): Board {
  const goal =
    kind === "collect"
      ? COLLECT_GOALS.includes(board.goal)
        ? board.goal
        : 5
      : board.kind === "collect"
        ? kind === "month"
          ? 20
          : 5
        : kind === "month" && board.kind === "week"
          ? board.goal * WEEKS_PER_MONTH
          : kind === "week" && board.kind === "month"
            ? Math.max(1, Math.round(board.goal / WEEKS_PER_MONTH))
            : board.goal;
  return { ...board, kind, goal, title: templateTitle && board.title === templateTitle ? "" : board.title };
}

/** A board task for a catalogue task; linked to its game where it has one. */
export function taskFromCatalog(id: string): BoardTask {
  const task = TASK_BY_ID.get(id);
  if (!task) throw new Error(`No task ${id}`);
  // Its times of day are the board's, chosen once for all tasks (`withBoardDayParts`), never the task's own.
  return { id: newId(), emoji: task.emoji, catalog: id, linked: task.linked };
}

export function rewardFromCatalog(id: string): BoardReward {
  const reward = REWARD_BY_ID.get(id);
  if (!reward) throw new Error(`No reward ${id}`);
  return { emoji: reward.emoji, catalog: id };
}

/** "Lenas", "Max’" – the German possessive of a first name. */
export function possessive(name: string): string {
  return /(s|ß|x|z|ce)$/i.test(name) ? `${name}’` : `${name}s`;
}

/** Which heading a chart gets when the grown-up wrote none: a board's view, a plan's week or Countdown (a plan's day is `day`). */
export type TitleKind = BoardKind | "planWeek" | "planCountdown";

/**
 * The heading made from the child's name ("" for none), per language: each builds its own possessive („Lenas Tag“,
 * „Lena’s day“, „El día de Lena“, „يوم Lena“), and Russian puts the name in front, since a name can't be declined here.
 */
export const AUTO_TITLES: Record<TitleKind, Localized<(name: string) => string>> = {
  week: {
    de: (n) => (n ? `${possessive(n)} Sterne-Woche` : "Meine Sterne-Woche"),
    en: (n) => (n ? `${n}’s star week` : "My star week"),
    zh: (n) => `${n || "我"}的星星周`,
    hi: (n) => (n ? `${n} का सितारों वाला हफ़्ता` : "मेरा सितारों वाला हफ़्ता"),
    es: (n) => (n ? `La semana de estrellas de ${n}` : "Mi semana de estrellas"),
    ar: (n) => (n ? `أسبوع نجوم ${n}` : "أسبوع نجومي"),
    ru: (n) => (n ? `${n}: моя звёздная неделя` : "Моя звёздная неделя"),
  },
  month: {
    de: (n) => (n ? `${possessive(n)} Sterne-Monat` : "Mein Sterne-Monat"),
    en: (n) => (n ? `${n}’s star month` : "My star month"),
    zh: (n) => `${n || "我"}的星星月`,
    hi: (n) => (n ? `${n} का सितारों वाला महीना` : "मेरा सितारों वाला महीना"),
    es: (n) => (n ? `El mes de estrellas de ${n}` : "Mi mes de estrellas"),
    ar: (n) => (n ? `شهر نجوم ${n}` : "شهر نجومي"),
    ru: (n) => (n ? `${n}: мой звёздный месяц` : "Мой звёздный месяц"),
  },
  day: {
    de: (n) => (n ? `${possessive(n)} Tag` : "Mein Tag"),
    en: (n) => (n ? `${n}’s day` : "My day"),
    zh: (n) => `${n || "我"}的一天`,
    hi: (n) => (n ? `${n} का दिन` : "मेरा दिन"),
    es: (n) => (n ? `El día de ${n}` : "Mi día"),
    ar: (n) => (n ? `يوم ${n}` : "يومي"),
    ru: (n) => (n ? `${n}: мой день` : "Мой день"),
  },
  collect: {
    de: (n) => (n ? `${possessive(n)} Sterne` : "Meine Sterne"),
    en: (n) => (n ? `${n}’s stars` : "My stars"),
    zh: (n) => `${n || "我"}的星星`,
    hi: (n) => (n ? `${n} के सितारे` : "मेरे सितारे"),
    es: (n) => (n ? `Las estrellas de ${n}` : "Mis estrellas"),
    ar: (n) => (n ? `نجوم ${n}` : "نجومي"),
    ru: (n) => (n ? `${n}: мои звёзды` : "Мои звёзды"),
  },
  planWeek: {
    de: (n) => (n ? `${possessive(n)} Woche` : "Meine Woche"),
    en: (n) => (n ? `${n}’s week` : "My week"),
    zh: (n) => `${n || "我"}的一周`,
    hi: (n) => (n ? `${n} का हफ़्ता` : "मेरा हफ़्ता"),
    es: (n) => (n ? `La semana de ${n}` : "Mi semana"),
    ar: (n) => (n ? `أسبوع ${n}` : "أسبوعي"),
    ru: (n) => (n ? `${n}: моя неделя` : "Моя неделя"),
  },
  planCountdown: {
    de: (n) => (n ? `Wie oft schläft ${n} noch?` : "Wie oft noch schlafen?"),
    en: (n) => (n ? `How many more sleeps for ${n}?` : "How many more sleeps?"),
    zh: (n) => `${n}还要睡几觉？`,
    hi: (n) => (n ? `${n} को और कितनी बार सोना है?` : "और कितनी बार सोना है?"),
    es: (n) => (n ? `¿Cuántas noches le faltan a ${n}?` : "¿Cuántas noches faltan?"),
    ar: (n) => (n ? `كم نومة باقية لـ ${n}؟` : "كم نومة باقية؟"),
    ru: (n) => (n ? `${n}: сколько ещё спать?` : "Сколько ещё спать?"),
  },
};

/** Every day of the month `day` is in. */
export function monthOf(day: Date): Date[] {
  const length = new Date(day.getFullYear(), day.getMonth() + 1, 0).getDate();
  return Array.from({ length }, (_, i) => new Date(day.getFullYear(), day.getMonth(), i + 1));
}

/** Monday = 0 … Sunday = 6. */
export const weekday = (day: Date) => (day.getDay() + 6) % 7;

/**
 * The days a board has fields on: this week's or this month's chosen weekdays, only today, or none (collecting).
 * `today` is the day the board is for – a printed month board may be next month's.
 */
export function boardDays(board: Board, today: Date): Date[] {
  if (board.kind === "day") return [today];
  if (board.kind === "collect") return [];
  return (board.kind === "month" ? periodDays(board, today) : weekOf(today)).filter((day) => board.days.includes(weekday(day)));
}

/** The fields a task has on a day: one per time of day, or a single one (`undefined`). */
export const taskSlots = (task: BoardTask): (Slot | undefined)[] =>
  task.slots?.length ? SLOTS.map((s) => s.id).filter((s) => task.slots?.includes(s)) : [undefined];

/** A field's key in the log and on screen: "2026-10-28|zaehne", with its time of day "2026-10-28|zaehne|evening". */
export const cellKey = (day: Date, taskId: string, slot?: Slot) => `${dayKey(day)}|${taskId}${slot ? `|${slot}` : ""}`;

/** The parts of a `cellKey`. */
export function parseCellKey(key: string): { day: Date; taskId: string; slot?: Slot } {
  const [day, taskId, slot] = key.split("|");
  return { day: new Date(`${day}T12:00`), taskId, slot: slot as Slot | undefined };
}

/**
 * Whether a field has its star: put there by hand, or by the task's game on that day. A game that knows the time of
 * day (Zähne putzen) fills that time's field; one that only counts (Aufs Töpfchen) fills the fields in the order of the day.
 */
export function isFilled(stars: Record<string, number> | undefined, linked: LinkedDays, day: Date, task: BoardTask, slot?: Slot): boolean {
  if (stars?.[cellKey(day, task.id, slot)]) return true;
  const done = task.linked ? linked[task.linked][dayKey(day)] : undefined;
  if (!done || done.count === 0) return false;
  if (!slot) return true;
  return done.slots.length > 0 ? done.slots.includes(slot) : taskSlots(task).indexOf(slot) < done.count;
}

/** Every field of a task on a day, filled or not. */
const taskFilled = (stars: Record<string, number> | undefined, linked: LinkedDays, day: Date, task: BoardTask) =>
  taskSlots(task).map((slot) => isFilled(stars, linked, day, task, slot));

/** Whether every task of a day has all its stars. */
export function dayFull(board: Board, stars: Record<string, number> | undefined, linked: LinkedDays, day: Date): boolean {
  return board.tasks.length > 0 && board.tasks.every((task) => taskFilled(stars, linked, day, task).every(Boolean));
}

/** Fields of all tasks on one day. */
export const fieldsPerDay = (board: Board) => board.tasks.reduce((sum, task) => sum + taskSlots(task).length, 0);

/** All fields a board shows now. */
export function fieldCount(board: Board, today: Date): number {
  return board.kind === "collect" ? board.goal : fieldsPerDay(board) * boardDays(board, today).length;
}

/** Stars the board has now, and how many lead to the reward (never more than there are fields). */
export function progress(board: Board, stars: Record<string, number> | undefined, linked: LinkedDays, today: Date): { count: number; goal: number } {
  const fields = fieldCount(board, today);
  if (board.kind === "collect") {
    const ways = collectWays(board);
    return { count: ways.reduce((n, way) => n + wayCount(stars, way), 0), goal: ways.reduce((n, way) => n + way.goal, 0) };
  }
  const count = boardDays(board, today).reduce(
    (sum, day) => sum + board.tasks.reduce((n, task) => n + taskFilled(stars, linked, day, task).filter(Boolean).length, 0),
    0,
  );
  return { count, goal: board.kind === "day" ? fields : Math.max(1, Math.min(board.goal, fields)) };
}

/**
 * Example stars, so a board being made looks like one in use: on a week the first two days of the board (Monday and
 * Tuesday), the second one short of its last field; on a month its first four days alike; on a day all but the last
 * field; two on a collecting board. Shown pale only in the editor's edit view (`ChartEditor`), never on the screen in
 * use, in the print view or on paper, and never saved (user request, 5 December 2026).
 */
export function exampleStars(board: Board, today: Date): Record<string, number> {
  if (board.kind === "collect") return Object.fromEntries(collectWays(board).map((way) => [way.key, Math.min(2, way.goal - 1)]));
  const keys = (day: Date) => board.tasks.flatMap((task) => taskSlots(task).map((slot) => cellKey(day, task.id, slot)));
  const days = board.kind === "day" ? [today] : boardDays(board, today).slice(0, board.kind === "month" ? 4 : 2);
  const fields = days.flatMap((day, i) => {
    const all = keys(day);
    // Not every day is full, as on a real board: the day board, the second day and the third day of a month lack one.
    return (board.kind === "day" || i === 1 || i === 2) && all.length > 1 ? all.slice(0, -1) : all;
  });
  return Object.fromEntries(fields.map((key) => [key, 1]));
}

/** The first day of the week, month or day `day` is in, `by` periods later (earlier when negative). */
export function shiftPeriod(kind: BoardKind, day: Date, by: number): Date {
  if (kind === "month") return new Date(day.getFullYear(), day.getMonth() + by, 1);
  if (kind === "week") return new Date(day.getFullYear(), day.getMonth(), day.getDate() - weekday(day) + 7 * by);
  return new Date(day.getFullYear(), day.getMonth(), day.getDate() + by);
}

/** The first day of a board's period (day, week, its four weeks or month) `day` is in, `by` periods later. */
export function boardShift(board: Pick<Board, "kind" | "span" | "start">, day: Date, by: number): Date {
  if (!fourWeeks(board)) return shiftPeriod(board.kind, day, by);
  const first = fourWeeksOf(board, day)[0];
  return new Date(first.getFullYear(), first.getMonth(), first.getDate() + FOUR_WEEKS * by, 12);
}

/** Whether two days lie in the same period of a board. */
export const boardSame = (board: Pick<Board, "kind" | "span" | "start">, a: Date, b: Date): boolean =>
  dayKey(boardShift(board, a, 0)) === dayKey(boardShift(board, b, 0));

/** Whether two days lie in the same day, week or month of a board. */
export function samePeriod(kind: BoardKind, a: Date, b: Date): boolean {
  return dayKey(shiftPeriod(kind, a, 0)) === dayKey(shiftPeriod(kind, b, 0));
}

/** How many days, weeks or months a grown-up can go back: about as long as stars are kept (`KEEP_DAYS`). */
export const OLDEST_BACK: Record<BoardKind, number> = { day: 60, week: 8, month: 2, collect: 0 };

/** The view a Rückblick shows a board in: months for a month board, weeks for the others (a day is too little to look back on). */
export const reviewKind = (kind: BoardKind): "week" | "month" => (kind === "month" ? "month" : "week");

/** One week (or month) of a Rückblick. */
export interface ReviewPeriod {
  /** Weeks (months) back from the current one; 0 is now. */
  back: number;
  /** Its first day. */
  day: Date;
  /** Stars it got, by hand or from a linked game. */
  count: number;
}

/**
 * The weeks (months on a month board) to look back on together, newest first: the current one and the earlier ones
 * whose stars are still kept, each only with at least one star – an empty week is left out, never shown as a failure.
 */
export function reviewPeriods(board: Board, stars: Record<string, number> | undefined, linked: LinkedDays, today: Date): ReviewPeriod[] {
  if (board.kind === "collect") return [];
  const kind = reviewKind(board.kind);
  const shown = withKind(board, kind);
  return Array.from({ length: OLDEST_BACK[kind] + 1 }, (_, back) => {
    const day = boardShift(shown, today, -back);
    return { back, day, count: progress(shown, stars, linked, day).count };
  }).filter((period) => period.count > 0);
}

/** Days in a row a day board must be full before it suggests a certificate: a day alone says little. */
const SETTLED_DAYS = 7;

/**
 * Whether the board asks if something works by itself now, and offers its certificate (T-15): its goal reached
 * (this week's, this month's, the path's end), or on a day board every one of the last `SETTLED_DAYS` days full.
 */
export function suggestsCertificate(board: Board, stars: Record<string, number> | undefined, linked: LinkedDays, today: Date): boolean {
  if (board.tasks.length === 0) return false;
  if (board.kind === "day") {
    return Array.from({ length: SETTLED_DAYS }, (_, i) => new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1 - i)).every((day) =>
      dayFull(board, stars, linked, day),
    );
  }
  const { count, goal } = progress(board, stars, linked, today);
  return count >= goal;
}

/**
 * Winding down (T-15): the board's next, longer goal – more stars until the same reward – or null where there is none:
 * a day board's goal is its day, a collecting board stops at its last size, and a week or month at all its fields.
 */
export function longerGoal(board: Board, today: Date): number | null {
  if (board.kind === "day") return null;
  if (board.kind === "collect") return COLLECT_GOALS.find((goal) => goal > board.goal) ?? null;
  const next = Math.min(fieldCount(board, today), Math.ceil(board.goal * 1.5));
  return next > board.goal ? next : null;
}

/** Winding down (T-15): a task with a field per time of day keeps only its last one (brushing: the evening). */
export function oncePerDay(task: BoardTask): BoardTask {
  const slots = taskSlots(task);
  const last = slots[slots.length - 1];
  return last ? { ...task, slots: [last] } : task;
}

/**
 * The log with a star on a field (a key of `cellKey`), or one more collected; old days dropped. A plan's card with a
 * Zähler of more than one takes a star per tap, up to `most` (`PlanStep.stars`); a board's field takes one.
 */
export function addStar(log: StarLog, boardId: string, key: string | null, today: Date, most = 1): StarLog {
  const oldest = dayKey(new Date(today.getFullYear(), today.getMonth(), today.getDate() - KEEP_DAYS));
  const kept = Object.fromEntries(Object.entries(log[boardId] ?? {}).filter(([k]) => k.startsWith("count") || k.slice(0, 10) > oldest));
  const next = key === null ? { ...kept, count: (kept.count ?? 0) + 1 } : { ...kept, [key]: Math.min(Math.max(1, most), (kept[key] ?? 0) + 1) };
  return { ...log, [boardId]: next };
}

/** The log without a star put there by mistake (only right after it was put, never as a punishment): one star less. */
export function takeBackStar(log: StarLog, boardId: string, key: string | null): StarLog {
  const stars = { ...(log[boardId] ?? {}) };
  if (key === null) stars.count = Math.max(0, (stars.count ?? 0) - 1);
  else if ((stars[key] ?? 0) > 1) stars[key] -= 1;
  else delete stars[key];
  return { ...log, [boardId]: stars };
}

/** The log with a board starting over: a collecting board empty, the others without this week's (or month's) stars. */
export function startOver(log: StarLog, board: Board, today: Date): StarLog {
  if (board.kind === "collect") return { ...log, [board.id]: {} };
  const week = new Set((board.kind === "month" ? periodDays(board, today) : weekOf(today)).map(dayKey));
  const kept = Object.fromEntries(Object.entries(log[board.id] ?? {}).filter(([k]) => !week.has(k.slice(0, 10))));
  return { ...log, [board.id]: kept };
}

/**
 * One way of a collecting board (user feedback, November 2026): one task at its start, as big as a field, its own
 * number of fields and its own reward at its end – „Ohne Belohnung“, a party together, is a reward like the others.
 * Several ways stand one under the other on the sheet, so one page holds a way per task.
 */
export interface CollectWay {
  /** Its place on the board, from the top. */
  index: number;
  /** The task it is for; missing on a board made without one. */
  task?: BoardTask;
  /** Fields until its reward. */
  goal: number;
  /** Its reward; null: none, a party together. */
  reward: BoardReward | null;
  /** Its count's key in the log. The first way also reads the board's old `count`, from before there were ways. */
  key: string;
}

/** The ways of a collecting board: one per task, or a single one without a task. */
export function collectWays(board: Board): CollectWay[] {
  if (board.tasks.length === 0) return [{ index: 0, goal: board.goal, reward: board.reward, key: "count" }];
  return board.tasks.map((task, index) => ({
    index,
    task,
    goal: task.goal ?? board.goal,
    reward: task.reward !== undefined ? task.reward : board.reward,
    key: `count|${task.id}`,
  }));
}

/** Stars on a way, never more than its fields. */
export function wayCount(stars: Record<string, number> | undefined, way: CollectWay): number {
  const legacy = way.index === 0 ? stars?.count : undefined;
  return Math.min(way.goal, stars?.[way.key] ?? legacy ?? 0);
}

/** The log with one more star on a way (the first way's old `count` moves to its own key). */
export function addWayStar(log: StarLog, board: Board, way: CollectWay): StarLog {
  const own = log[board.id] ?? {};
  const { count: _, ...rest } = own;
  const kept = way.index === 0 && way.key !== "count" ? rest : own;
  return { ...log, [board.id]: { ...kept, [way.key]: Math.min(way.goal, wayCount(own, way) + 1) } };
}

/** The log without the star just put on a way by mistake. */
export function takeBackWayStar(log: StarLog, board: Board, way: CollectWay): StarLog {
  const n = wayCount(log[board.id], way);
  return { ...log, [board.id]: { ...(log[board.id] ?? {}), [way.key]: Math.max(0, n - 1) } };
}

/** The board with a way's number of fields (the first way's is the board's own goal as well). */
export function withWayGoal(board: Board, index: number, goal: number): Board {
  const n = Math.max(1, Math.min(MAX_COLLECT, goal));
  if (board.tasks.length === 0) return { ...board, goal: n };
  return { ...board, goal: index === 0 ? n : board.goal, tasks: board.tasks.map((task, i) => (i === index ? { ...task, goal: n } : task)) };
}

/** The board with a way's reward (the first way's is the board's own reward as well); null: none, a party together. */
export function withWayReward(board: Board, index: number, reward: BoardReward | null): Board {
  if (board.tasks.length === 0) return { ...board, reward };
  return { ...board, reward: index === 0 ? reward : board.reward, tasks: board.tasks.map((task, i) => (i === index ? { ...task, reward } : task)) };
}
