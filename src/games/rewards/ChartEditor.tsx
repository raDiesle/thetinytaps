import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from "react";
import type { TargetLanguageId } from "@/content/targetLanguages";
import { dayKey } from "@/lib/days";
import { useFigure } from "@/lib/common";
import { type EnglishFirst, type Localized, useAppLanguage, useT } from "@/lib/language";
import {
  type Board,
  type BoardReward,
  boardDayParts,
  boardFromTemplate,
  collectWays,
  fieldCount,
  MAX_TASKS,
  MAX_WAYS,
  MONTH_LOOKS,
  type MonthLook,
  type MonthSpan,
  exampleStars,
  NO_LINKED,
  newId,
  parseCellKey,
  rewardFromCatalog,
  taskFromCatalog,
  taskInParts,
  weekday,
  withBoardDayParts,
  withoutBoardPart,
  withKind,
  withStart,
  withWayGoal,
  withWayReward,
  NO_TITLE_MARK,
} from "./board";
import { BoardSheet, SCREEN_LOOK, type SheetLook, useRewardLabel, useTaskLabel } from "./BoardSheet";
import { type ChartPhoto, DEFAULT_PHOTO_PLACE, PHOTO_PLACES, photoPlaceOf } from "./chartPhoto";
import { PHOTO_NAME, PHOTO_PLACE_NAMES, PHOTO_STAYS, PhotoPlacePic } from "./ChildPhoto";
import { boardPhotos, boardWithPhotos, type OwnPhoto, planPhotos, planWithPhotos } from "./ownPhotos";
import { bakePhoto, inStyle, recipeFor } from "./photoDraw";
import {
  EDITED_PREFIX,
  FRAME_COLORS,
  type FrameColor,
  freshRecipe,
  PHOTO_FRAMES,
  type PhotoFrame,
  type PhotoRecipe,
  type PhotoStyle,
  photoStyleOf,
  readLibrary,
} from "./photoEdit";
import { type PhotoTarget, PhotoEditor } from "./PhotoEditor";
import { type PhotoCardTools, PhotoTools } from "./PhotoOnCard";
import { FRAME_COLOR_NAMES, FRAME_NAMES, FrameSwatch } from "./photoSwatches";
import {
  ACTIVITIES,
  type BoardKind,
  type CatalogTask,
  type DayNames,
  dayNamesIn,
  type ChartType,
  DEFAULT_REWARD,
  KINDS,
  MARKS,
  NIGHT_LOOKS,
  nightLookOf,
  PLAN_TEMPLATES,
  PLAN_VIEWS,
  type PlanView,
  REWARDS,
  type SheetFrame,
  type SheetGround,
  motifClass,
  prizeClass,
  REWARD_FRAMES,
  SHEET_FRAMES,
  type Slot,
  SLOT_BY_ID,
  TASKS,
  TEMPLATES,
  type Theme,
  THEMES,
  themeVars,
} from "./catalog";
import {
  ALL_PARTS,
  DAY_SIGN_SETS,
  DaySign,
  DEFAULT_SIGN_SET,
  PartSignPic,
  SLOT_EMOJI,
  signSetOf,
  type WithSigns,
  withPartSign,
  withSignSet,
  withPart,
  withSignsShown,
} from "./daySigns";
import { RITUALS } from "./rituals";
import { emptyHistory, type History, record, redo, undo } from "./history";
import { REWARD_BOOK, SCHEDULE_BOOK, WAIT_BOOK } from "./names";
import { NEXT } from "./PrintSteps";
import { EditDialog, Pick } from "./pageParts";
import { ItemPic, LazyPictures, MarkPic, NightPic, PartyPic } from "./pictures";
import { PrizeBack, PrizeDeco } from "./RewardField";
import { NO_REWARD } from "./SheetAction";
import {
  allStars,
  bigDayOf,
  bigDayStep,
  counterOf,
  counting,
  dayPartsOf,
  daysLater,
  withBigDay,
  withBigHour,
  withNightsLeft,
  withWait,
  withWaitStart,
  startKey,
  waitMost,
  waitOf,
  type WaitSpan,
  MAX_STARS,
  type Plan,
  type PlanStep,
  planFromTemplate,
  type WeekLook,
  planGoal,
  starsOf,
  stepFromCatalog,
  stepLimit,
  stepsOn,
  withCounter,
  withSame,
  withCellStars,
  withDayParts,
  withoutDayPart,
  withEveryDay,
  withInserted,
  withRowMoved,
  withRowPart,
  withRowStars,
  withStepStars,
  withSteps,
} from "./plan";
import { BIG_DAY, PLAN_SCREEN, type PlanLook, PlanSheet, TODAY, useStepLabel } from "./PlanSheet";
import { groundsOffered, groundThumb, isDrawn } from "./SheetGround";
import { DrawnGroundPic } from "./drawnGround";

/** A chart while it is made or changed: a board or a plan. */
export type Draft = { type: "board"; board: Board } | { type: "plan"; plan: Plan };

/** A view a chart can be made in, of either kind; and the three Zeiträume of a Countdown (`WAIT_SPANS`). */
export type SpanId = "day" | "week" | "month" | "countdown" | "first-then" | "collect" | `wait-${WaitSpan}`;

/** A time span of the „Zeitraum“ switch, and the kind of chart and view it makes in the wizard. */
export interface Span {
  id: SpanId;
  label: Localized;
  type: ChartType;
  /** What it shows, in a line for grown-ups (its tooltip). */
  hint?: Localized;
}

const kindLabel = (id: BoardKind) => KINDS.find((kind) => kind.id === id)?.label ?? { de: id };
const kindHint = (id: BoardKind) => KINDS.find((kind) => kind.id === id)?.hint;
const planLabel = (id: PlanView) => PLAN_VIEWS.find((view) => view.id === id)?.label ?? { de: id };
const planHint = (id: PlanView) => PLAN_VIEWS.find((view) => view.id === id)?.hint;

/**
 * Every view a new chart can be made in (`draftInSpan`): a day, a week, a month, the Countdown to a big day (H-41),
 * Erst – Dann and Sammeln. Tag, Woche, Countdown and Erst – Dann are plans (Tag, Woche and Erst – Dann with a Zähler
 * count stars), Monat and Sammeln boards. Only some of them are a „Zeitraum“ to choose: those of the chart's kind
 * (`spansOf`) – Countdown, Erst – Dann and Sammeln are kinds of their own (user request, 4 December 2026).
 */
export const SPANS: Span[] = [
  { id: "day", label: kindLabel("day"), type: "plan", hint: kindHint("day") },
  { id: "week", label: kindLabel("week"), type: "plan", hint: kindHint("week") },
  { id: "month", label: kindLabel("month"), type: "board", hint: kindHint("month") },
  { id: "countdown", label: planLabel("countdown"), type: "plan", hint: planHint("countdown") },
  { id: "first-then", label: planLabel("first-then"), type: "plan", hint: planHint("first-then") },
  { id: "collect", label: kindLabel("collect"), type: "board", hint: kindHint("collect") },
];

/**
 * The Zeitraum of „Wie lange warten?“ (user request, 4 December 2026: waiting happens within a day, a week and a month
 * too): clocks for the hours today, beds for the nights of a week, a month's calendar – each still a Countdown.
 */
export const WAIT_SPANS: Span[] = [
  {
    id: "wait-hours",
    label: kindLabel("day"),
    type: "plan",
    hint: {
      en: "Today: a clock for every hour until the big moment",
      de: "Heute: eine Uhr für jede Stunde bis zum großen Moment",
      zh: "今天：离重要时刻的每个小时一个钟",
      hi: "आज: बड़े पल तक हर घंटे के लिए एक घड़ी",
      es: "Hoy: un reloj por cada hora hasta el gran momento",
      ar: "اليوم: ساعة لكل ساعة حتى اللحظة الكبيرة",
      ru: "Сегодня: часы на каждый час до важного момента",
    },
  },
  {
    id: "wait-week",
    label: kindLabel("week"),
    type: "plan",
    hint: {
      en: "A bed with its weekday for every night, from the day you choose – a week or two",
      de: "Ein Bett mit Wochentag für jede Nacht, ab dem Tag Ihrer Wahl – eine Woche oder zwei",
      zh: "从您选的那天起，每个晚上一张标着星期几的床——一周或两周",
      hi: "आपके चुने दिन से हर रात के लिए वार के साथ एक बिस्तर – एक या दो हफ़्ते",
      es: "Una cama con su día de la semana por cada noche, desde el día que elija: una semana o dos",
      ar: "سرير مع يوم الأسبوع لكل ليلة، من اليوم الذي تختارونه – أسبوع أو أسبوعان",
      ru: "Кроватка с днём недели на каждую ночь, с выбранного вами дня – неделя или две",
    },
  },
  {
    id: "wait-month",
    label: kindLabel("month"),
    type: "plan",
    hint: {
      en: "A calendar of every day, from today or a day you choose – over one month or several",
      de: "Ein Kalender mit jedem Tag, ab heute oder einem Tag Ihrer Wahl – über einen Monat oder mehrere",
      zh: "从今天或您选的那天起，每一天都在的日历——一个月或几个月",
      hi: "आज से या आपके चुने दिन से हर दिन वाला कैलेंडर – एक महीना या कई",
      es: "Un calendario con cada día, desde hoy o el día que elija: un mes o varios",
      ar: "تقويم بكل يوم، من اليوم أو من يوم تختارونه – شهر أو عدة أشهر",
      ru: "Календарь со всеми днями, с сегодняшнего или выбранного вами дня – на месяц или несколько",
    },
  },
];

/** The span a draft is in: its view, of either kind, or a Countdown's Zeitraum. */
export const spanOf = (draft: Draft): SpanId =>
  draft.type === "board" ? draft.board.kind : draft.plan.view === "countdown" ? `wait-${waitOf(draft.plan)}` : draft.plan.view;

/**
 * The first chart of the wizard (user decision, November 2026): „Mein Tag“, a star a card, in three lines, morning,
 * midday and evening (user request, 6 December 2026: three times of day by default, each taken away on the sheet), with
 * the ice cream as its reward (user request, 2 December 2026: a Belohnungstafel is „ein Eis“, chosen and printed, never
 * the pale example).
 */
export function defaultDraft(language: TargetLanguageId): Draft {
  const template = PLAN_TEMPLATES.find((tpl) => tpl.view === "day") ?? PLAN_TEMPLATES[0];
  return {
    type: "plan",
    plan: { ...withDayParts(withCounter(planFromTemplate(template, language), 1), ALL_PARTS), reward: rewardFromCatalog(DEFAULT_REWARD) },
  };
}

/** The reward of a draft, null where there is none. */
const rewardOf = (draft: Draft): BoardReward | null => (draft.type === "board" ? draft.board.reward : (draft.plan.reward ?? null));

/**
 * A draft in another span, in the wizard: the span's first Vorlage, keeping the child's name and photo, the colours,
 * the sheet's frame and ground, the photos' frame, the reward and the Zähler – a board counts a star a field, so a plan made from
 * one counts one a card.
 */
export function draftInSpan(span: Span, from: Draft, language: TargetLanguageId): Draft {
  // The whole „Stil“ goes along, its ground too (a Zeitraum once dropped the ground chosen, December 2026).
  const { childName, theme, frame, ground, photo, photoStyle } = from.type === "board" ? from.board : from.plan;
  // Null is „Ohne Belohnung“ chosen, missing a plan that never had one: kept apart, so that turning the chart into a
  // Belohnungstafel again later knows whether to bring the ice cream (`draftOfKind`).
  const reward = from.type === "board" ? from.board.reward : from.plan.reward;
  // The Tageszeiten and their signs go along: „Ganzer Tag“ stays the whole day in every span (user feedback, November 2026).
  const parts = from.type === "board" ? boardDayParts(from.board) : dayPartsOf(from.plan);
  const signs = from.type === "board" ? from.board.signs : from.plan.signs;
  if (span.type === "plan") {
    const template = PLAN_TEMPLATES.find((tpl) => tpl.view === span.id) ?? PLAN_TEMPLATES[0];
    // A Countdown counts nights, not stars: its card has no Zähler (the reward stays kept for a span that counts).
    const stars = span.id === "countdown" ? 0 : from.type === "plan" ? counterOf(from.plan) : 1;
    const made = { ...planFromTemplate(template, language), childName, theme, frame, ground, photo, photoStyle };
    // A week that counts stars is a reward chart's week: the same tasks every day, a row each (`WeekStars`), not the
    // Kita's Wochenplan, whose days differ.
    const week = span.id === "week" && stars > 0 ? rewardWeek(made) : made;
    const inParts = span.id === "day" || (span.id === "week" && stars > 0) ? { ...withDayParts(week, parts), signs } : week;
    return { type: "plan", plan: { ...withCounter(inParts, stars), reward } };
  }
  const template = TEMPLATES.find((tpl) => tpl.kind === span.id) ?? TEMPLATES[0];
  const board = { ...boardFromTemplate(template, language), id: newId(), childName, theme, frame, ground, reward: reward ?? null, photo, photoStyle };
  return { type: "board", board: span.id === "collect" ? board : { ...withBoardDayParts(board, parts), signs } };
}

/**
 * A new chart in another Zeitraum of its own kind, in the wizard: a Countdown's hours, week or month (`withWait`), any
 * other span by `draftInSpan`. The wizard's question „Welche Ansicht?“ and the editor's Zeitraum both make it so.
 */
export function draftWithSpan(span: Span, from: Draft, language: TargetLanguageId): Draft {
  if (span.id === spanOf(from)) return from;
  if (from.type === "plan" && span.id.startsWith("wait-")) return { type: "plan", plan: withWait(from.plan, span.id.slice(5) as WaitSpan, new Date()) };
  return draftInSpan(span, from, language);
}

/**
 * The kinds of chart the page makes (user request, 4 December 2026, after the shelf's three): a Zeitplan, a
 * Belohnungstafel, Sammeln, Erst – Dann and a Countdown („Wie lange warten?“) – each keeps its kind whatever Zeitraum
 * is chosen.
 */
export type ChartKind = "plan" | "board" | "collect" | "first-then" | "countdown";

/**
 * Which kind a draft is: a collecting board is Sammeln, a plan of pairs Erst – Dann and a Countdown its own, with or
 * without stars; any other board, and a plan whose cards count stars, are a Belohnungstafel.
 */
export const kindOf = (draft: Draft): ChartKind => {
  if (draft.type === "board") return draft.board.kind === "collect" ? "collect" : "board";
  const view = draft.plan.view;
  return view === "countdown" || view === "first-then" ? view : counting(draft.plan) ? "board" : "plan";
};

/**
 * The quick choice on top of the editor (user requests, 26 November and 4 December 2026): the five kinds, the shelf's
 * three by the names of their books, with Sammeln third after the Belohnungstafel and Erst – Dann before the Countdown.
 */
export const CHART_KINDS: { id: ChartKind; label: Localized }[] = [
  { id: "plan", label: SCHEDULE_BOOK },
  { id: "board", label: REWARD_BOOK },
  { id: "collect", label: kindLabel("collect") },
  { id: "first-then", label: planLabel("first-then") },
  { id: "countdown", label: WAIT_BOOK },
];

/** The view a new chart of a kind is made in: a day's, or the kind's own. */
const KIND_VIEW: Record<ChartKind, SpanId> = { plan: "day", board: "day", collect: "collect", "first-then": "first-then", countdown: "countdown" };

/**
 * The Zeitraum a chart offers: only spans that keep its kind (user request, 4 December 2026: choosing another span
 * never turns a Countdown into a Belohnungstafel). A Zeitplan is a day or a week, a Belohnungstafel a day, a week or a
 * month, a Countdown hours, a week or a month; Sammeln and Erst – Dann have none. Under „Bearbeiten“ a plan stays a
 * plan and a board a board, so there a plan has no month and a board its own views.
 */
export function spansOf(draft: Draft, making: boolean): Span[] {
  const kind = kindOf(draft);
  if (kind === "countdown") return WAIT_SPANS;
  if (kind === "collect" || kind === "first-then") return [];
  if (draft.type === "board" && !making)
    return KINDS.filter((view) => view.id !== "collect").map((view): Span => ({ id: view.id, label: view.label, type: "board", hint: view.hint }));
  const ids: SpanId[] = kind === "board" && making ? ["day", "week", "month"] : ["day", "week"];
  return SPANS.filter((span) => ids.includes(span.id));
}

/**
 * A draft turned into another kind, in the wizard: a day's plan without a Zähler, the same with one, a collecting
 * board, an Erst – Dann or a Countdown – keeping name, photo, colours and reward like any other Zeitraum (`draftInSpan`).
 */
export function draftOfKind(kind: ChartKind, from: Draft, language: TargetLanguageId): Draft {
  if (kindOf(from) === kind) return from;
  const span = SPANS.find((s) => s.id === KIND_VIEW[kind]) ?? SPANS[0];
  const made = draftInSpan(span, from, language);
  if (kind !== "plan" && kind !== "board") return made;
  if (made.type !== "plan") return made;
  if (kind === "plan") return { type: "plan", plan: withCounter(made.plan, 0) };
  // A Belohnungstafel made from a plan that never had a reward starts with the ice cream, as a new one does
  // (`defaultDraft`); „Ohne Belohnung“ chosen before (null) stays chosen, through a Zeitplan or a Countdown in between.
  const reward = made.plan.reward === undefined ? rewardFromCatalog(DEFAULT_REWARD) : made.plan.reward;
  return { type: "plan", plan: { ...withCounter(made.plan, Math.max(1, counterOf(made.plan))), reward } };
}

/** The Belohnungstafel's week as a plan: the board Vorlage „woche“'s tasks, the same every day. */
function rewardWeek(plan: Plan): Plan {
  const tasks = TEMPLATES.find((tpl) => tpl.id === "woche")?.tasks ?? [];
  return { ...plan, days: [tasks.map((id) => ({ ...stepFromCatalog(id), id }))], same: true };
}

/** Cards a plan offers: the day's activities first, then the tasks of the Belohnungstafel. */
const OFFERED = [...ACTIVITIES, ...TASKS];

/** What a tap on the sheet opened: a card, a place to add one, the reward, or a board's task. */
type Editing =
  | { what: "card"; key: string; every?: boolean }
  | { what: "add"; part?: Slot; day?: string; every?: boolean; at?: { cell: string; side: "before" | "after" } }
  | { what: "reward"; way?: number }
  | { what: "reward-look" }
  | { what: "title-mark" }
  | { what: "task"; id: string }
  | { what: "add-task" }
  | { what: "big-day" }
  | { what: "night" }
  | { what: "photo" }
  | { what: "part-sign"; part: Slot };

/** The names of a month board's looks. */
const MONTH_LOOK_NAMES: Record<MonthLook, Localized> = {
  calendar: { de: "Kalender", en: "Calendar", zh: "日历", hi: "कैलेंडर", es: "Calendario", ar: "تقويم", ru: "Календарь" },
  table: { de: "Tabelle", en: "Table", zh: "表格", hi: "तालिका", es: "Tabla", ar: "جدول", ru: "Таблица" },
  blocks: { de: "Wochen", en: "Weeks", zh: "按周", hi: "हफ़्ते", es: "Semanas", ar: "أسابيع", ru: "Недели" },
};

/** „Zeitraum“: what time the chart covers. */
const SPAN: Localized = { de: "Zeitraum", en: "Time span", zh: "时间范围", hi: "समय-अवधि", es: "Periodo", ar: "المدة", ru: "Период" };
const KIND_OF_CHART: Localized = {
  de: "Art der Tafel",
  en: "Kind of chart",
  zh: "表的类型",
  hi: "चार्ट का प्रकार",
  es: "Tipo de tabla",
  ar: "نوع اللوحة",
  ru: "Вид таблицы",
};
/** The print view of the editor's sheet: the A4 print in colour, empty fields and no examples, as the print wizard shows it. */
export const PLAN_PROOF: PlanLook = { print: true, color: true };
export const BOARD_PROOF: SheetLook = { print: true, color: true, colorIn: false };

/** The box of the chart's looks: colours and frame now, more later (ideas in area T). */
const STYLE: Localized = { de: "Stil", en: "Style", zh: "样式", hi: "शैली", es: "Estilo", ar: "النمط", ru: "Стиль" };
const COLOURS: Localized = {
  de: "Farbschema",
  en: "Colour scheme",
  zh: "配色",
  hi: "रंग योजना",
  es: "Combinación de colores",
  ar: "نظام الألوان",
  ru: "Цветовая схема",
};
const NUMBERS: EnglishFirst = { en: "Numbers", de: "Nummern", zh: "编号", hi: "नंबर", es: "Números", ar: "الأرقام", ru: "Номера" };
const NUMBERED: EnglishFirst = {
  en: "Number the cards",
  de: "Karten nummerieren",
  zh: "给卡片编号",
  hi: "कार्ड पर नंबर लगाएँ",
  es: "Numerar las tarjetas",
  ar: "ترقيم البطاقات",
  ru: "Пронумеровать карточки",
};
const UNNUMBERED: EnglishFirst = {
  en: "Without numbers",
  de: "Ohne Nummern",
  zh: "不编号",
  hi: "बिना नंबर",
  es: "Sin números",
  ar: "بدون أرقام",
  ru: "Без номеров",
};
const FRAME: Localized = { de: "Rahmen", en: "Frame", zh: "边框", hi: "फ़्रेम", es: "Marco", ar: "الإطار", ru: "Рамка" };
const GROUND: EnglishFirst = { en: "Background", de: "Hintergrund", zh: "背景", hi: "पृष्ठभूमि", es: "Fondo", ar: "الخلفية", ru: "Фон" };
const PRIZE: EnglishFirst = {
  en: "Reward field",
  de: "Belohnungsfeld",
  zh: "奖励格",
  hi: "इनाम का खाना",
  es: "Casilla del premio",
  ar: "خانة المكافأة",
  ru: "Поле награды",
};

/** A draft with an own photo on its reward – a collecting way's (`way`) or the chart's – keeping its words, or making one. */
const withRewardPhoto = (draft: Draft, way: number | undefined, photo: string | undefined): Draft => {
  const own = (reward: BoardReward | null | undefined): BoardReward | null =>
    photo ? { ...(reward ?? { emoji: "🎁" }), photo } : reward ? { ...reward, photo: undefined } : null;
  if (draft.type === "plan") return { type: "plan", plan: { ...draft.plan, reward: own(draft.plan.reward) } };
  const board = draft.board;
  const collect = board.kind === "collect" ? collectWays(board)[way ?? 0] : undefined;
  return { type: "board", board: collect ? withWayReward(board, collect.index, own(collect.reward)) : { ...board, reward: own(board.reward) } };
};

/** A draft with another photo of the child, or none. */
const withChartPhoto = (draft: Draft, photo: ChartPhoto | undefined): Draft =>
  draft.type === "board" ? { type: "board", board: { ...draft.board, photo } } : { type: "plan", plan: { ...draft.plan, photo } };

/** The own photos of a draft's cards, tasks and signs: what the chart's frame applies to. */
const ownPhotosOf = (draft: Draft): OwnPhoto[] => (draft.type === "board" ? boardPhotos(draft.board) : planPhotos(draft.plan));

/** A draft with some own photos swapped for the ones drawn anew from them, and its frame for them where given. */
const withPhotosRedrawn = (draft: Draft, rename: ReadonlyMap<string, string>, photoStyle?: PhotoStyle): Draft =>
  draft.type === "board"
    ? { type: "board", board: { ...boardWithPhotos(draft.board, rename), ...(photoStyle ? { photoStyle } : {}) } }
    : { type: "plan", plan: { ...planWithPhotos(draft.plan, rename), ...(photoStyle ? { photoStyle } : {}) } };

/** The chart itself of a draft: what changes when anything on it changes (the draft around it is made anew on every render). */
const chartOf = (draft: Draft): Board | Plan => (draft.type === "board" ? draft.board : draft.plan);

/** The draft with some of the fields a board and a plan share changed (its colours, its frame, its ground). */
const withChart = (draft: Draft, change: Partial<Pick<Board & Plan, "theme" | "frame" | "ground" | "rewardFrame">>): Draft =>
  draft.type === "board" ? { type: "board", board: { ...draft.board, ...change } } : { type: "plan", plan: { ...draft.plan, ...change } };

/**
 * A draft with one time of day taken off (its 🗑️ on a day's line, or its sign's window; user request, 6 December 2026):
 * its cards go with it – a plan's cards of that part, a board's tasks only at that time (user decision, 6 December 2026).
 */
const withoutTimeOfDay = (draft: Draft, part: Slot): Draft =>
  draft.type === "board" ? { type: "board", board: withoutBoardPart(draft.board, part) } : { type: "plan", plan: withoutDayPart(draft.plan, part) };

/** The draft with its chart's signs changed alike, a plan's or a board's. */
const withSigned = (draft: Draft, change: <T extends WithSigns>(chart: T) => T): Draft =>
  draft.type === "board" ? { type: "board", board: change(draft.board) } : { type: "plan", plan: change(draft.plan) };

/** Letters typed within this time join one change, so ↶ takes back a word, not a letter. */
const TYPING_MS = 1500;

/** Whether the focus is in a box for words, where Ctrl+Z belongs to the browser's own undo of the letters. */
const inTextBox = (el: Element | null) => el instanceof HTMLTextAreaElement || (el instanceof HTMLInputElement && el.type === "text");

/**
 * ↶ and ↷ for a chart being made or changed (user feedback, November 2026): every change of the draft – on the sheet,
 * in the options or under „Weitere Einstellungen“ – is noted, and Ctrl+Z / Ctrl+Shift+Z (⌘ on a Mac) and Ctrl+Y work
 * too, outside a box for words.
 */
function useDraftHistory(draft: Draft, onChange: (draft: Draft) => void) {
  const [history, setHistory] = useState<History<Draft>>(emptyHistory);
  const seen = useRef(draft);
  const jumped = useRef<Board | Plan | null>(null);
  const typed = useRef(0);

  useEffect(() => {
    const before = seen.current;
    seen.current = draft;
    if (chartOf(before) === chartOf(draft)) return;
    if (jumped.current === chartOf(draft)) {
      jumped.current = null;
      return;
    }
    const typing = inTextBox(document.activeElement);
    const merge = typing && Date.now() - typed.current < TYPING_MS;
    typed.current = typing ? Date.now() : 0;
    setHistory((h) => record(h, before, merge));
  }, [draft]);

  const jump = (step: { history: History<Draft>; value: Draft } | null) => {
    if (!step) return;
    jumped.current = chartOf(step.value);
    typed.current = 0;
    setHistory(step.history);
    onChange(step.value);
  };
  const back = () => jump(undo(history, draft));
  const forward = () => jump(redo(history, draft));

  const keys = useRef({ back, forward });
  keys.current = { back, forward };
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (!(event.ctrlKey || event.metaKey) || event.altKey || inTextBox(document.activeElement)) return;
      const key = event.key.toLowerCase();
      if (key === "z" && !event.shiftKey) keys.current.back();
      else if ((key === "z" && event.shiftKey) || key === "y") keys.current.forward();
      else return;
      event.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return { canUndo: history.past.length > 0, canRedo: history.future.length > 0, back, forward };
}

/**
 * A chart as it will look, changed right on it – the same in the wizard and under „Bearbeiten“ (user decision,
 * November 2026: „exakt gleiche Seite für Assistent und Seite“). On top two boxes (user request, 1 December 2026): the
 * chart's – the five kinds the page makes as its tabs (`CHART_KINDS`: in the wizard a tab turns the draft into that
 * one, under „Bearbeiten“ `onKind` shows that kind's chart), and under them only what the sheet has no place to tap
 * for: first the Zeitraum (only the spans of the chart's own kind, `spansOf`, so a span never changes the kind), then the Tageszeiten and what moves where nothing counts – and
 * „Stil“, the colours and the frame – what a tap on the sheet changes
 * (stars, reward, cards, the day's parts) is never there twice (user feedback, November 2026). Below, the sheet itself
 * in edit mode: each card and the reward have ⚙️ and 🗑️ in their corners (`SheetAction`), a card − ＋ at its stars; a
 * tap on a card swaps it, sets its stars for a day, moves or removes it; ＋ adds one; a part's sign takes its line
 * away (the last one only its sign, which ☀️ / 🌙 bring back); the reward is swapped, removed (the stars stay) or its
 * goal set; a plan's heading is typed where it stands. `more` holds only what needs typing and has no place on the sheet
 * („Weitere Einstellungen“) – only a board has it: a plan and a Countdown have none (user feedback, November 2026: what
 * the sheet changes is never asked a second time below it; a plan's numbers went to „Stil“, 5 December 2026). Deleting a chart is its tab's 🗑️ on the page, never here.
 */
export function ChartEditor({
  draft,
  onChange,
  making,
  day = new Date(),
  more,
  onKind,
  stage = "edit",
  onNext,
  nextHint,
  nextDisabled,
}: {
  draft: Draft;
  onChange: (draft: Draft) => void;
  /** In the wizard: the chart is new, so the Zeitraum may change its kind. */
  making: boolean;
  /** The day the sheet shows. */
  day?: Date;
  /** „Weitere Einstellungen“, under the sheet: a board's only. */
  more?: ReactNode;
  /** Under „Bearbeiten“: show the chart of another kind (the wizard turns the draft itself). */
  onKind?: (kind: ChartKind) => void;
  /** The step: the chart's content (its box and the sheet in the edit view), or its style (the sheet as it prints). */
  stage?: "edit" | "style";
  /** On to the next step: „Fertig“ after the content, „Weiter“ after the style, beside the sheet's tabs. */
  onNext?: () => void;
  /** What going on does besides (the wizard saves the chart), in its tooltip and read out. */
  nextHint?: string;
  /** Holds it while the chart can't be made yet (no task, no card). */
  nextDisabled?: boolean;
}) {
  const t = useT();
  const { id: language } = useAppLanguage();
  const box = useRef<HTMLDivElement>(null);
  const [aspect, setAspect] = useState(1.6);
  const [editing, setEditing] = useState<Editing | null>(null);
  // The print view („Druckansicht“): the sheet as it will be printed, without the editor's tabs, examples and dashed edge.
  // The step „Stil“ starts in it (user request, 4 December 2026: while trying looks one wants to judge the paper, not
  // the editor round it), the content in the edit view; the tab on the sheet switches to the other at any time (user
  // request, 5 and 6 December 2026), and a tap on the sheet or a choice in the chart's box brings the editor back.
  const [proof, setProof] = useState(stage === "style");
  useEffect(() => setProof(stage === "style"), [stage]);
  const bar = useRef<HTMLDivElement>(null);
  const showProof = () => {
    setProof(true);
    // Where the sheet lies below the screen (a phone on its side, the Stil rows filling it), the page goes down to it:
    // the print view is what the tap was for. Where its top is already well in sight nothing moves. The folder's tab
    // stands at its top left, so it stops below the page's ✕ corner, never under it.
    const top = bar.current?.getBoundingClientRect().top;
    if (top === undefined || top < window.innerHeight * 0.6) return;
    const corner = document.querySelector(".page-corner")?.getBoundingClientRect().bottom ?? 0;
    window.scrollBy({ top: top - Math.max(0, corner) - 8, behavior: "smooth" });
  };
  const styled = (next: Draft) => {
    onChange(next);
    showProof();
  };
  const today = new Date();
  const { canUndo, canRedo, back, forward } = useDraftHistory(draft, onChange);
  const setPlan = (next: Plan) => onChange({ type: "plan", plan: next });
  const setBoard = (next: Board) => onChange({ type: "board", board: next });
  // The child's photo: chosen on this device, cut and framed in the photo window (`PhotoEditor`), kept only here
  // (`photoStore`), the chart holding its key.
  const latest = useRef(draft);
  latest.current = draft;
  // The photo window open, and where its photo goes: the child's (no `apply`), or a card's, task's or sign's own (T-13).
  const [photoEdit, setPhotoEdit] = useState<{ target: PhotoTarget; apply?: (draft: Draft, key: string) => Draft } | null>(null);
  // `from`: a photo of „Meine Fotos“ tapped in a window of pictures, put on at once – its middle cut square in the
  // chart's frame – without opening the photo window.
  const pickPhoto = (target: PhotoTarget, apply?: (draft: Draft, key: string) => Draft, from?: string) => {
    if (!from || !apply) return setPhotoEdit({ target, apply });
    bakePhoto(inStyle(freshRecipe(from, "square"), photoStyleOf(chartOf(latest.current).photoStyle)), target.card).then((made) => {
      if (made) onChange(apply(latest.current, made.key));
    });
  };
  // The chart's frame for every own photo of its cards, tasks and signs (user request, 1 December 2026), and the photos
  // being drawn anew – with other words or another sticker on a card (`PhotoOnCard`), or all of them in a new frame.
  const photoStyle = photoStyleOf(chartOf(draft).photoStyle);
  const [redrawing, setRedrawing] = useState<{ keys: ReadonlySet<string>; style?: PhotoStyle }>({ keys: new Set() });
  const redrawingNow = useRef(false);
  const redraw = async (photos: OwnPhoto[], recipe: (photo: OwnPhoto) => PhotoRecipe | undefined, style?: PhotoStyle) => {
    // One at a time: a second change while the photos are drawn would start from the keys about to be replaced.
    if (redrawingNow.current) return;
    redrawingNow.current = true;
    setRedrawing({ keys: new Set(photos.map((p) => p.key)), style });
    const rename = new Map<string, string>();
    for (const photo of photos) {
      const next = recipe(photo);
      const made = next ? await bakePhoto(next, photo.card) : undefined;
      if (made) rename.set(photo.key, made.key);
    }
    setRedrawing({ keys: new Set() });
    redrawingNow.current = false;
    // One change of the draft for all of them, so ↶ takes it back at once.
    if (rename.size > 0 || style) onChange(withPhotosRedrawn(latest.current, rename, style));
  };
  const photoTools: PhotoCardTools = {
    busy: redrawing.keys,
    restyle: (key, card, patch) => {
      const recipe = recipeFor(key);
      if (recipe) redraw([{ key, card }], () => inStyle({ ...recipe, ...patch }, photoStyleOf(chartOf(latest.current).photoStyle)));
    },
  };
  const setPhotoStyle = (style: PhotoStyle) => {
    showProof();
    return redraw(
      ownPhotosOf(latest.current),
      (photo) => {
        const recipe = recipeFor(photo.key);
        return recipe && inStyle(recipe, style);
      },
      style,
    );
  };
  const shownStyle = redrawing.style ?? photoStyle;
  const hasPhotos = ownPhotosOf(draft).length > 0;
  const takePhoto = (key: string, ratio: number) => {
    const apply = photoEdit?.apply;
    setPhotoEdit(null);
    const now = latest.current;
    if (apply) return onChange(apply(now, key));
    onChange(withChartPhoto(now, { key, place: chartOf(now).photo?.place ?? DEFAULT_PHOTO_PLACE, ratio }));
  };

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const observer = new ResizeObserver(() => setAspect(el.clientWidth / Math.max(1, el.clientHeight)));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const onClick = (event: React.MouseEvent) => {
    // In the print view a tap on the sheet only brings the editor back, so it never changes what it lands on unseen.
    if (proof) return setProof(false);
    // Typing on the sheet (the heading, the reward's words) opens nothing.
    if ((event.target as Element).closest("input, textarea")) return;
    const el = (event.target as Element).closest<HTMLElement>("[data-edit], [data-step]");
    if (!el) return;
    const { edit, part, day: dayId, task, step, cell, by, every, row, side, way } = el.dataset;
    // A tap on a card's circles while it is made never opens its window (user feedback, November 2026).
    if (!edit && (event.target as Element).closest(".pl-stars")) return;
    const all = every !== undefined;
    if (draft.type === "plan" && edit === "stars" && cell) {
      // − ＋ at a card's stars: its own, on every day where the days are alike or in a week's grid, else that weekday's.
      const plan = draft.plan;
      const { day: cellDay, taskId } = parseCellKey(cell);
      const own = stepsOn(plan, cellDay).find((s) => s.id === taskId);
      if (!own) return;
      const n = Math.max(0, Math.min(MAX_STARS, starsOf(own) + Number(by)));
      // A plain plan's first star makes it count – without a reward until one is chosen (user feedback, November 2026).
      setPlan(withStepStars(plan, all || (plan.same && plan.view !== "week") ? null : weekday(cellDay), taskId, n));
    } else if (draft.type === "plan" && edit === "cell-stars" && cell) {
      // One day's circles of a week's row; a day without the card gets it.
      const { day: cellDay, taskId } = parseCellKey(cell);
      setPlan(withCellStars(draft.plan, weekday(cellDay), taskId, Number(by)));
    } else if (draft.type === "plan" && edit === "row-stars" && row) setPlan(withRowStars(draft.plan, row, Number(by)));
    else if (draft.type === "plan" && edit === "row-move" && row) setPlan(withRowMoved(draft.plan, row, Number(by) < 0 ? -1 : 1));
    else if (draft.type === "plan" && edit === "row-part" && row && part)
      // A time of day the chart doesn't have comes back with this row in it.
      setPlan(withRowPart(withDayParts(draft.plan, withPart(dayPartsOf(draft.plan), part as Slot)), row, part as Slot));
    else if (draft.type === "plan" && edit === "swap" && cell) setEditing({ what: "card", key: cell, every: true });
    else if (draft.type === "plan" && edit === "insert" && cell && (side === "before" || side === "after"))
      setEditing({ what: "add", day: cell.split("|")[0], every: all, at: { cell, side } });
    else if (draft.type === "plan" && edit === "card" && cell) setEditing({ what: "card", key: cell, every: all });
    else if (draft.type === "plan" && edit === "delete-card" && cell) setPlan(withoutCard(draft.plan, cell, all));
    else if (draft.type === "board" && edit === "way-goal" && way) {
      // ＋ − between a way's last ring and its reward (user feedback, November 2026: never in the reward's window).
      const own = collectWays(draft.board)[Number(way)];
      if (own) setBoard(withWayGoal(draft.board, own.index, own.goal + Number(by)));
    } else if (edit === "title-mark") setEditing({ what: "title-mark" });
    else if (edit === "part-sign" && part) setEditing({ what: "part-sign", part: part as Slot });
    else if (edit === "show-signs") onChange(withSigned(draft, (chart) => withSignsShown(chart, true)));
    else if (edit === "remove-part" && part) onChange(withoutTimeOfDay(draft, part as Slot));
    else if (draft.type === "plan" && edit === "add-part") setPlan(withDayParts(draft.plan, part ? withPart(dayPartsOf(draft.plan), part as Slot) : ALL_PARTS));
    else if (edit === "add-photo") pickPhoto({ child: true });
    else if (edit === "photo") setEditing({ what: "photo" });
    else if (edit === "delete-photo") onChange(withChartPhoto(draft, undefined));
    else if (edit === "add")
      setEditing(draft.type === "board" ? { what: "add-task" } : { what: "add", part: part as Slot | undefined, day: dayId, every: all });
    else if (edit === "reward") setEditing({ what: "reward", way: way === undefined ? undefined : Number(way) });
    else if (edit === "reward-look") setEditing({ what: "reward-look" });
    else if (edit === "big-day") setEditing({ what: "big-day" });
    else if (draft.type === "plan" && (edit === "add-night" || edit === "delete-night"))
      setPlan(withNightsLeft(draft.plan, edit === "add-night" ? 1 : -1, new Date()));
    else if (edit === "night") setEditing({ what: "night" });
    else if (edit === "task" && task) setEditing({ what: "task", id: task });
    else if (draft.type === "board" && edit === "delete-task" && task) setBoard({ ...draft.board, tasks: draft.board.tasks.filter((own) => own.id !== task) });
    else if (step) setEditing({ what: "card", key: step, every: all });
  };

  // Only the spans that keep the chart's kind: a Countdown stays a Countdown, whatever its Zeitraum.
  const spans = spansOf(draft, making);
  const pickSpan = (span: Span) => {
    if (span.id === spanOf(draft)) return;
    if (draft.type === "plan" && span.id.startsWith("wait-")) setPlan(withWait(draft.plan, span.id.slice(5) as WaitSpan, new Date()));
    else if (making) onChange(draftWithSpan(span, draft, language));
    else if (draft.type === "plan") onChange({ type: "plan", plan: { ...draft.plan, view: span.id as PlanView } });
    else onChange({ type: "board", board: withKind(draft.board, span.id as BoardKind) });
  };

  const kind = kindOf(draft);
  const pickKind = (next: ChartKind) => {
    if (next === kind) return;
    if (making) onChange(draftOfKind(next, draft, language));
    else onKind?.(next);
  };

  const plan = draft.type === "plan" ? draft.plan : undefined;
  const counts = plan ? counting(plan) : true;
  const theme = THEMES.find((own) => own.id === chartOf(draft).theme) ?? THEMES[0];
  // A Countdown on a week or a month begins on a day chosen (user request, 6 December 2026), by default today.
  const waits = plan?.view === "countdown" && waitOf(plan) !== "hours" ? plan : undefined;
  // Only what the chart has: without any option the band is left out.
  const hasOptions = (draft.type === "board" && draft.board.kind === "month") || (plan?.view === "week" && counts) || !!waits;
  // In the wizard the kind and the Zeitraum were its own first steps, answered already: the step „Bearbeiten“ no longer offers them
  // (user request, 6 December 2026) – the stepper's „Art“ and „Ansicht“ lead back to them. Under „Bearbeiten“ they stay.
  const showKinds = !making && !!onKind;
  const showSpans = !making && spans.length > 0;
  return (
    <div className="rw-chart-editor">
      {/*
        The step „Bearbeiten“: the five kinds as big tabs on top of one box that holds what belongs to them – the Zeitraum and,
        right under it, the other options of that chart (user request, 1 December 2026; the Tageszeiten are changed on the
        sheet since 6 December 2026, never here). „Stil“ is a
        step of its own (user request, 6 December 2026: beside this box it made the editor tall and looked odd), its
        choices in a few low rows above the sheet shown as it prints.
      */}
      {stage === "edit" ? (
        (showKinds || showSpans || hasOptions) && (
          <section
            className="rw-box rw-box-chart"
            onClickCapture={() => setProof(false)}
            aria-label={t({
              en: "Kind of chart and time span",
              de: "Art der Tafel und Zeitraum",
              zh: "表的类型和时间范围",
              hi: "चार्ट का प्रकार और समय-अवधि",
              es: "Tipo de tabla y periodo",
              ar: "نوع اللوحة والمدة",
              ru: "Вид таблицы и период",
            })}
          >
            {showKinds && (
              <div className="rw-chart-kinds" role="group" aria-label={t(KIND_OF_CHART)}>
                {CHART_KINDS.map((choice) => (
                  <button
                    key={choice.id}
                    type="button"
                    className="rw-chart-kind"
                    aria-pressed={choice.id === kind}
                    title={t(choice.label)}
                    onClick={() => pickKind(choice.id)}
                  >
                    <KindPic id={choice.id} />
                    <span className="rw-chart-kind-name">{t(choice.label)}</span>
                  </button>
                ))}
              </div>
            )}
            {(showSpans || hasOptions) && (
              <div className="rw-box-body">
                {showSpans && (
                  <div className="rw-spans" role="group" aria-label={t(SPAN)}>
                    <span className="rw-band-label">{t(SPAN)}</span>
                    {spans.map((span) => (
                      <button
                        key={span.id}
                        type="button"
                        className="rw-span"
                        aria-pressed={span.id === spanOf(draft)}
                        title={span.hint ? t(span.hint) : undefined}
                        onClick={() => pickSpan(span)}
                      >
                        <SpanPic id={span.id} />
                        <span className="rw-span-name">{t(span.label)}</span>
                      </button>
                    ))}
                  </div>
                )}
                {hasOptions && (
                  <div className="rw-options">
                    {waits && <WaitStart plan={waits} onChange={setPlan} />}
                    {draft.type === "board" && draft.board.kind === "month" && (
                      <>
                        <span className="rw-opt-group">
                          <span className="rw-opt-name">
                            {t({
                              de: "Monat als",
                              en: "Month as",
                              zh: "月份显示为",
                              hi: "महीना इस रूप में",
                              es: "Mes como",
                              ar: "الشهر على شكل",
                              ru: "Месяц как",
                            })}
                          </span>
                          <Segments<MonthSpan>
                            label={t({
                              de: "Zeitraum des Monats",
                              en: "Span of the month",
                              zh: "月份的范围",
                              hi: "महीने की अवधि",
                              es: "Periodo del mes",
                              ar: "مدة الشهر",
                              ru: "Период месяца",
                            })}
                            selected={draft.board.span ?? "weeks"}
                            items={[
                              {
                                id: "weeks",
                                label: t({ de: "4 Wochen", en: "4 weeks", zh: "4周", hi: "4 हफ़्ते", es: "4 semanas", ar: "4 أسابيع", ru: "4 недели" }),
                                pic: <LookPic id="weeks" />,
                              },
                              {
                                id: "month",
                                label: t({
                                  de: "Kalendermonat",
                                  en: "Calendar month",
                                  zh: "日历月",
                                  hi: "कैलेंडर का महीना",
                                  es: "Mes del calendario",
                                  ar: "شهر تقويمي",
                                  ru: "Календарный месяц",
                                }),
                                pic: <LookPic id="month" />,
                              },
                            ]}
                            onPick={(span) => setBoard(withStart({ ...draft.board, span: span === "weeks" ? undefined : span }, new Date()))}
                          />
                        </span>
                        <span className="rw-opt-group">
                          <span className="rw-opt-name">
                            {t({ de: "Darstellung", en: "Display", zh: "显示方式", hi: "दिखावट", es: "Presentación", ar: "العرض", ru: "Вид" })}
                          </span>
                          <Segments<MonthLook>
                            label={t({
                              de: "Darstellung des Monats",
                              en: "Display of the month",
                              zh: "月份的显示方式",
                              hi: "महीने की दिखावट",
                              es: "Presentación del mes",
                              ar: "عرض الشهر",
                              ru: "Вид месяца",
                            })}
                            selected={draft.board.look ?? "calendar"}
                            items={MONTH_LOOKS.map((id) => ({ id, label: t(MONTH_LOOK_NAMES[id]), pic: <LookPic id={id} /> }))}
                            onPick={(look) => setBoard({ ...draft.board, look: look === "calendar" ? undefined : look })}
                          />
                        </span>
                      </>
                    )}
                    {plan?.view === "week" && counts && (
                      <span className="rw-opt-group">
                        <span className="rw-opt-name">
                          {t({ de: "Darstellung", en: "Display", zh: "显示方式", hi: "दिखावट", es: "Presentación", ar: "العرض", ru: "Вид" })}
                        </span>
                        <Segments<WeekLook>
                          label={t({
                            de: "Darstellung der Woche",
                            en: "Display of the week",
                            zh: "周的显示方式",
                            hi: "हफ़्ते की दिखावट",
                            es: "Presentación de la semana",
                            ar: "عرض الأسبوع",
                            ru: "Вид недели",
                          })}
                          selected={plan.weekLook ?? "compact"}
                          items={[
                            {
                              id: "compact",
                              label: t({
                                de: "Eine Karte je Zeile",
                                en: "One card per row",
                                zh: "每行一张卡片",
                                hi: "हर पंक्ति में एक कार्ड",
                                es: "Una tarjeta por fila",
                                ar: "بطاقة واحدة في كل صف",
                                ru: "По одной карточке в строке",
                              }),
                              pic: <LookPic id="compact" />,
                            },
                            {
                              id: "pictures",
                              label: t({
                                de: "Bild über jedem Kreis",
                                en: "Picture above each circle",
                                zh: "每个圆圈上方有图片",
                                hi: "हर गोले के ऊपर तस्वीर",
                                es: "Imagen sobre cada círculo",
                                ar: "صورة فوق كل دائرة",
                                ru: "Картинка над каждым кружком",
                              }),
                              pic: <LookPic id="pictures" />,
                            },
                          ]}
                          onPick={(look) => setPlan({ ...plan, weekLook: look === "compact" ? undefined : look })}
                        />
                      </span>
                    )}
                  </div>
                )}
              </div>
            )}
          </section>
        )
      ) : (
        <section className="rw-box rw-box-style" aria-label={t(STYLE)}>
          <div className="rw-style-row">
            <span className="rw-opt-name">{t(COLOURS)}</span>
            <span className="rw-swatches" role="group" aria-label={t(COLOURS)}>
              {THEMES.map((theme) => {
                const on = chartOf(draft).theme === theme.id;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    className="rw-swatch"
                    aria-pressed={on}
                    aria-label={t(theme.label)}
                    title={t(theme.label)}
                    // Only the scheme's dominant colour, never all its colours side by side (user feedback, 4 December
                    // 2026: one representative colour reads at a glance).
                    style={{ background: theme.main }}
                    onClick={() => styled(withChart(draft, { theme: theme.id }))}
                  />
                );
              })}
            </span>
          </div>
          <div className="rw-style-row">
            <span className="rw-opt-name">{t(FRAME)}</span>
            <span className="rw-frames" role="group" aria-label={t(FRAME)} style={{ "--rw-frame-main": theme.main } as CSSProperties}>
              {SHEET_FRAMES.map((frame) => (
                <button
                  key={frame.id}
                  type="button"
                  className="rw-frame"
                  aria-pressed={(chartOf(draft).frame ?? "line") === frame.id}
                  aria-label={t(frame.label)}
                  title={`${t(FRAME)}: ${t(frame.label)}`}
                  onClick={() => styled(withChart(draft, { frame: frame.id === "line" ? undefined : frame.id }))}
                >
                  <FramePic id={frame.id} />
                </button>
              ))}
            </span>
          </div>
          <div className="rw-style-row">
            <span className="rw-opt-name">{t(GROUND)}</span>
            <span className="rw-frames" role="group" aria-label={t(GROUND)}>
              {groundsOffered().map((ground) => (
                <button
                  key={ground.id}
                  type="button"
                  className="rw-frame"
                  aria-pressed={(chartOf(draft).ground ?? "none") === ground.id}
                  aria-label={t(ground.label)}
                  title={`${t(GROUND)}: ${t(ground.label)}`}
                  onClick={() => styled(withChart(draft, { ground: ground.id === "none" ? undefined : ground.id }))}
                >
                  <GroundPic id={ground.id} emoji={ground.emoji} theme={theme} />
                </button>
              ))}
            </span>
          </div>
          {/* The own photos' frame is a style of the whole chart too (user request, 1 December 2026), only where it has one. */}
          {hasPhotos && <PhotoFrameOption style={shownStyle} busy={redrawing.keys.size > 0} onPick={setPhotoStyle} />}
          {/* Numbers on a plan's cards are a look of the sheet (user request, 5 December 2026: from „Weitere Einstellungen“). */}
          {plan && plan.view !== "countdown" && (
            <div className="rw-style-row">
              <span className="rw-opt-name">{t(NUMBERS)}</span>
              <span className="rw-frames" role="group" aria-label={t(NUMBERS)} style={{ "--rw-frame-main": theme.main } as CSSProperties}>
                {[false, true].map((on) => (
                  <button
                    key={`${on}`}
                    type="button"
                    className="rw-frame"
                    aria-pressed={!!plan.numbers === on}
                    aria-label={t(on ? NUMBERED : UNNUMBERED)}
                    title={`${t(NUMBERS)}: ${t(on ? NUMBERED : UNNUMBERED)}`}
                    onClick={() => styled({ type: "plan", plan: { ...plan, numbers: on || undefined } })}
                  >
                    <NumbersPic on={on} />
                  </button>
                ))}
              </span>
            </div>
          )}
        </section>
      )}
      {/*
        The sheet in its folder (user request, 6 December 2026: „mehr integriert andocken an den Plan darunter“, then
        „Druckansicht soll nach links“): „Modus:“ and its two tabs on the left – „✏️ Bearbeiten“ and „🖨️ Druckansicht“,
        the one on joined to the folder –, ↶ ↷ on the right. Printing is the step
        „Drucken“, deleting a chart its tab's 🗑️.
      */}
      <div className={`rw-sheet-dock${proof ? " rw-proof-dock" : ""}`}>
        <div ref={bar} className="rw-edit-bar">
          <ViewTabs proof={proof} onProof={(on) => (on ? showProof() : setProof(false))} />
          {onNext && <NextButton label={t(stage === "edit" ? DONE : NEXT)} hint={nextHint} disabled={nextDisabled} onClick={onNext} />}
          <span
            className="rw-history"
            role="group"
            aria-label={t({
              de: "Rückgängig und Wiederholen",
              en: "Undo and redo",
              zh: "撤销和重做",
              hi: "पहले जैसा करें और फिर से करें",
              es: "Deshacer y rehacer",
              ar: "تراجع وإعادة",
              ru: "Отменить и повторить",
            })}
          >
            <UndoButton
              sign="↶"
              label={t({ de: "Rückgängig", en: "Undo", zh: "撤销", hi: "पहले जैसा करें", es: "Deshacer", ar: "تراجع", ru: "Отменить" })}
              on={canUndo}
              onClick={back}
            />
            <UndoButton
              sign="↷"
              label={t({ de: "Wiederholen", en: "Redo", zh: "重做", hi: "फिर से करें", es: "Rehacer", ar: "إعادة", ru: "Повторить" })}
              on={canRedo}
              onClick={forward}
            />
          </span>
        </div>
        {/* In a row, like the chart on the page (`rw-main`): only there the sheet gets the box's whole height. */}
        <div className="rw-main">
          <div className="rw-screen">
            {/* The sheet's own places to tap: one listener for all of them. */}
            {/* biome-ignore lint/a11y/noStaticElementInteractions: the places inside are buttons (role, tabIndex), and Enter on one reaches this listener */}
            <div
              ref={box}
              className={`rw-screen-box rw-edit-box${proof ? " rw-proof" : ""}`}
              onClick={onClick}
              onKeyDown={(e) => e.key === "Enter" && onClick(e as unknown as React.MouseEvent)}
            >
              {/*
              No real stars in the circles while the chart is made (user request, 27 November 2026): a star is stuck on
              or coloured in, never part of what is printed. A board's edit view shows pale example stars, so it looks
              as in use; the print view shows none (user request, 5 December 2026).
            */}
              <PhotoTools.Provider value={photoTools}>
                <div className="rw-edit-sheet">
                  {draft.type === "plan" ? (
                    <PlanSheet
                      plan={draft.plan}
                      ticks={undefined}
                      linked={NO_LINKED}
                      today={today}
                      day={day}
                      look={proof ? PLAN_PROOF : PLAN_SCREEN}
                      aspect={aspect}
                      edit
                      onTitle={(title) => setPlan({ ...draft.plan, title })}
                      onRewardWords={(label) => draft.plan.reward && setPlan({ ...draft.plan, reward: { ...draft.plan.reward, label } })}
                    />
                  ) : (
                    <BoardSheet
                      board={draft.board}
                      stars={undefined}
                      examples={proof ? null : exampleStars(draft.board, day)}
                      linked={NO_LINKED}
                      today={today}
                      day={day}
                      look={proof ? BOARD_PROOF : SCREEN_LOOK}
                      aspect={aspect}
                      edit
                      onTitle={(title) => setBoard({ ...draft.board, title })}
                      onRewardWords={(label) => draft.board.reward && setBoard({ ...draft.board, reward: { ...draft.board.reward, label } })}
                    />
                  )}
                </div>
              </PhotoTools.Provider>
            </div>
          </div>
        </div>
      </div>
      {stage === "edit" && spanOf(draft) === "week" && (
        <DayNamesChoice
          way={draft.type === "plan" ? draft.plan.dayNames : draft.board.dayNames}
          onPick={(way) => {
            const dayNames = way === "short" || way === "none" ? undefined : way;
            if (draft.type === "plan") setPlan({ ...draft.plan, dayNames });
            else setBoard({ ...draft.board, dayNames });
          }}
        />
      )}
      {/* A Countdown's week names its nights' weekdays by default, „Ohne“ leaves them out (user request, 6 December 2026). */}
      {draft.type === "plan" && spanOf(draft) === "wait-week" && (
        <DayNamesChoice
          way={draft.plan.noDayNames ? "none" : draft.plan.dayNames}
          none
          onPick={(way) => {
            const { noDayNames: _, ...rest } = draft.plan;
            setPlan(way === "none" ? { ...rest, noDayNames: true } : { ...rest, dayNames: way === "short" ? undefined : way });
          }}
        />
      )}

      {stage === "edit" && more && (
        <details className="rw-more">
          <summary>
            {t({
              de: "Weitere Einstellungen",
              en: "More settings",
              zh: "更多设置",
              hi: "और सेटिंग",
              es: "Más ajustes",
              ar: "إعدادات أخرى",
              ru: "Другие настройки",
            })}
          </summary>
          {/* Folded, its picture chips load nothing until it is opened. */}
          <LazyPictures value={true}>{more}</LazyPictures>
        </details>
      )}

      {editing && plan && editing.what === "card" && (
        <CardDialog
          plan={plan}
          cellKey={editing.key}
          every={editing.every}
          onChange={setPlan}
          onOwnPhoto={(card, current, from) => {
            const { key: cell, every: all = false } = editing;
            setEditing(null);
            pickPhoto(
              { card, current, style: photoStyle, onCard: true },
              (now, key) => (now.type === "plan" ? { type: "plan", plan: withCardPhoto(now.plan, cell, all, key) } : now),
              from,
            );
          }}
          onClose={() => setEditing(null)}
        />
      )}
      {editing && plan && editing.what === "add" && (
        <AddDialog
          plan={plan}
          day={editing.day ? parseCellKey(`${editing.day}|x`).day : day}
          part={editing.part}
          every={editing.every}
          at={editing.at}
          onChange={setPlan}
          onClose={() => setEditing(null)}
        />
      )}
      {editing && editing.what === "reward" && (
        <RewardDialog
          draft={draft}
          way={editing.way}
          day={day}
          onChange={onChange}
          onOwnPhoto={(current, from) => {
            const { way } = editing;
            setEditing(null);
            pickPhoto({ reward: true, current, style: photoStyle }, (now, key) => withRewardPhoto(now, way, key), from);
          }}
          onClose={() => setEditing(null)}
        />
      )}
      {editing && editing.what === "title-mark" && <TitleMarkDialog draft={draft} onChange={onChange} onClose={() => setEditing(null)} />}
      {editing && editing.what === "part-sign" && (
        <SignDialog
          draft={draft}
          part={editing.part}
          onChange={onChange}
          onOwnPhoto={(current, from) => {
            const { part } = editing;
            setEditing(null);
            pickPhoto(
              { part, current, style: photoStyle },
              (now, key) => withSigned(now, (chart) => withPartSign(chart, part, { emoji: SLOT_EMOJI[part], photo: key })),
              from,
            );
          }}
          onClose={() => setEditing(null)}
        />
      )}
      {editing && editing.what === "photo" && (
        <PhotoDialog
          draft={draft}
          onChange={onChange}
          onReplace={() => {
            setEditing(null);
            pickPhoto({ child: true, current: chartOf(draft).photo?.key });
          }}
          onClose={() => setEditing(null)}
        />
      )}
      {/* A photo is chosen on this device (a phone offers its camera or gallery), cut and framed there, and never leaves it. */}
      {photoEdit && <PhotoEditor target={photoEdit.target} onDone={takePhoto} onClose={() => setPhotoEdit(null)} />}
      {editing && plan && editing.what === "big-day" && <BigDayDialog plan={plan} onChange={setPlan} onClose={() => setEditing(null)} />}
      {editing && plan && editing.what === "night" && <NightDialog plan={plan} onChange={setPlan} onClose={() => setEditing(null)} />}
      {editing && editing.what === "reward-look" && <RewardLookDialog draft={draft} onChange={onChange} onClose={() => setEditing(null)} />}
      {editing && draft.type === "board" && (editing.what === "task" || editing.what === "add-task") && (
        <TaskDialog
          board={draft.board}
          taskId={editing.what === "task" ? editing.id : undefined}
          onChange={(board) => onChange({ type: "board", board })}
          onOwnPhoto={(id, card, current, from) => {
            setEditing(null);
            pickPhoto(
              { card, current, style: photoStyle },
              (now, key) => (now.type === "board" ? { type: "board", board: withTaskPhoto(now.board, id, key) } : now),
              from,
            );
          }}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}

/**
 * ↶ or ↷ with its word. With nothing to undo it is hidden but keeps its place, so the other doesn't jump (a button that
 * can do nothing is never shown greyed).
 */
function UndoButton({ sign, label, on, onClick }: { sign: string; label: string; on: boolean; onClick: () => void }) {
  return (
    <button type="button" className={`rw-history-button${on ? "" : " off"}`} tabIndex={on ? 0 : -1} aria-hidden={!on} title={label} onClick={onClick}>
      <span className="rw-history-sign" aria-hidden>
        {sign}
      </span>
      <span className="rw-history-name">{label}</span>
    </button>
  );
}

/**
 * A Zeitraum's small picture: the shape its chart has – a day's cards in a row, a week's seven columns, a month's
 * calendar, two cards with an arrow, a path of dots to the reward – so the choice reads at a glance as another chart.
 */
export function SpanPic({ id }: { id: SpanId }) {
  const box = (x: number, y: number, w: number, h: number, key?: string | number) => <rect key={key} x={x} y={y} width={w} height={h} rx={1.5} />;
  return (
    <svg className="rw-span-pic" viewBox="0 0 48 32" aria-hidden>
      {id === "day" && [4, 18, 32].map((x) => box(x, 9, 12, 14, x))}
      {id === "week" && Array.from({ length: 7 }, (_, i) => box(3 + i * 6.2, 5, 4.6, 22, i))}
      {id === "month" && Array.from({ length: 20 }, (_, i) => box(4 + (i % 5) * 8.2, 4 + Math.floor(i / 5) * 6.2, 6.4, 4.8, i))}
      {id === "first-then" && (
        <>
          {box(4, 8, 15, 16)}
          <path d="M22 16h6m-3-3 3 3-3 3" fill="none" />
          {box(30, 8, 15, 16)}
        </>
      )}
      {(id === "countdown" || id === "wait-week") && (
        <>
          {[5, 14, 23].map((x) => (
            <path key={x} d={`M${x + 4} 10.5a5 5 0 1 0 0 9 5.5 5.5 0 0 1 0-9z`} />
          ))}
          <path d="M30 15h3m-1.5-1.5 1.5 1.5-1.5 1.5" fill="none" />
          {box(36, 8, 9, 14)}
        </>
      )}
      {/* Two clocks up to the big moment. */}
      {id === "wait-hours" && (
        <>
          {[9, 23].map((x, i) => (
            <g key={x}>
              <circle cx={x} cy={16} r={5.6} fill="none" />
              <path d={`M${x} 16v-3.6 M${x} 16${i ? "l-2.6 1.6" : "l3 1"}`} fill="none" />
            </g>
          ))}
          <path d="M31 16h3m-1.5-1.5 1.5 1.5-1.5 1.5" fill="none" />
          {box(37, 9, 8, 14)}
        </>
      )}
      {/* A month's calendar with the big day's star in it. */}
      {id === "wait-month" && (
        <>
          {Array.from({ length: 19 }, (_, i) => box(4 + (i % 5) * 8.2, 4 + Math.floor(i / 5) * 6.2, 6.4, 4.8, i))}
          <path d={starPath(40.8, 25, 3.6)} />
        </>
      )}
      {/* Two rings joined by the way, and a cup at its end (user feedback, November 2026). */}
      {id === "collect" && (
        <>
          <path d="M11 16h21" fill="none" strokeDasharray="2 2.2" />
          <circle cx={7} cy={16} r={4.6} />
          <circle cx={20} cy={16} r={4.6} />
          <path d="M33.5 8h11v4.5a5.5 5.5 0 0 1-11 0z M33.5 10h-2.2a2.4 2.4 0 0 0 2.6 4 M44.5 10h2.2a2.4 2.4 0 0 1-2.6 4 M39 18v4 M35.5 24.5h7v-2.5h-7z" />
        </>
      )}
    </svg>
  );
}

/** A five-pointed star's outline around (cx, cy), for the small drawings. */
function starPath(cx: number, cy: number, r: number) {
  const points = Array.from({ length: 10 }, (_, i) => {
    const angle = (Math.PI / 5) * i - Math.PI / 2;
    const d = i % 2 ? r * 0.45 : r;
    return `${(cx + d * Math.cos(angle)).toFixed(2)} ${(cy + d * Math.sin(angle)).toFixed(2)}`;
  });
  return `M${points.join("L")}z`;
}

/**
 * The small drawing of each kind, in the Zeitraum's ink: cards in a row with the paper arrow under the one to do
 * (Zeitplan), cards with a star under each (Belohnungstafel), rings along a way to a cup (Sammeln), two cards with an
 * arrow (Erst – Dann), nights as moons up to a present (Wie lange warten?).
 */
export function KindPic({ id }: { id: ChartKind }) {
  const box = (x: number, y: number, w: number, h: number, key?: string | number) => <rect key={key} x={x} y={y} width={w} height={h} rx={1.5} />;
  return (
    <svg className="rw-chart-kind-pic" viewBox="0 0 48 32" aria-hidden>
      {id === "plan" && (
        <>
          {[4, 18, 32].map((x) => box(x, 4, 12, 14, x))}
          <path d="M24 30v-8m-3.2 3.2 3.2-3.2 3.2 3.2" fill="none" />
        </>
      )}
      {id === "board" && (
        <>
          {[4, 18, 32].map((x) => box(x, 3, 12, 13, x))}
          {[10, 24, 38].map((x) => (
            <path key={x} d={starPath(x, 24.5, 5)} />
          ))}
        </>
      )}
      {id === "collect" && (
        <>
          <path d="M11 16h21" fill="none" strokeDasharray="2 2.2" />
          <circle cx={7} cy={16} r={4.6} />
          <circle cx={20} cy={16} r={4.6} />
          <path d="M33.5 8h11v4.5a5.5 5.5 0 0 1-11 0z M33.5 10h-2.2a2.4 2.4 0 0 0 2.6 4 M44.5 10h2.2a2.4 2.4 0 0 1-2.6 4 M39 18v4 M35.5 24.5h7v-2.5h-7z" />
        </>
      )}
      {id === "first-then" && (
        <>
          {box(4, 8, 15, 16)}
          <path d="M22 16h6m-3-3 3 3-3 3" fill="none" />
          {box(30, 8, 15, 16)}
        </>
      )}
      {id === "countdown" && (
        <>
          {/* The moons' arcs reach 6 units left of where they start: the first starts at 9, so it stays whole (user
              feedback, 5 December 2026: started at 7 it was cut at the picture's left edge). */}
          {[5, 14.5].map((x) => (
            <path key={x} d={`M${x + 4} 11a5.5 5.5 0 1 0 0 10 6 6 0 0 1 0-10z`} />
          ))}
          <path d="M23 16h4m-2-2 2 2-2 2" fill="none" />
          {box(31, 14, 14, 11)}
          {box(30, 10.5, 16, 4)}
          <path d="M38 10.5V25 M38 10.5c-1.5-4-6-4-4.5-1 M38 10.5c1.5-4 6-4 4.5-1" fill="none" />
        </>
      )}
    </svg>
  );
}

/** The edit view's and the print view's names, on the tabs over the sheet. */
const EDIT_VIEW: EnglishFirst = { en: "Edit", de: "Bearbeiten", zh: "编辑", hi: "बदलें", es: "Editar", ar: "تعديل", ru: "Редактировать" };
const PRINT_VIEW: EnglishFirst = {
  en: "Print view",
  de: "Druckansicht",
  zh: "打印预览",
  hi: "प्रिंट में कैसा दिखेगा",
  es: "Vista de impresión",
  ar: "معاينة الطباعة",
  ru: "Как при печати",
};

/** „Fertig“: the chart's content is done, on to its style. */
const DONE: EnglishFirst = { en: "Done", de: "Fertig", zh: "完成", hi: "हो गया", es: "Listo", ar: "تمّ", ru: "Готово" };

/**
 * The way on from the editor's two steps, right beside „Modus“ and its tabs (user request, 6 December 2026: „‚Bearbeiten‘
 * braucht einen Fertig-Button neben ‚Druckansicht‘ bzw. ‚Weiter‘“, when the arrows beside the stepper went): „Fertig“
 * after the content, „Weiter“ after the style – yellow with its arrow, so the way on is never missed, and on the
 * sheet's own row, so it takes no room of its own.
 */
function NextButton({ label, hint, disabled, onClick }: { label: string; hint?: string; disabled?: boolean; onClick: () => void }) {
  const said = hint ? `${label} – ${hint}` : label;
  return (
    <button type="button" className="rw-edit-next" title={said} aria-label={said} disabled={disabled} onClick={onClick}>
      {label}{" "}
      <span className="rw-edit-next-arrow" aria-hidden>
        →
      </span>
    </button>
  );
}

/** „Modus“: the word before the two tabs, so it is plain which view is on (user request, 6 December 2026). */
const MODE: EnglishFirst = { en: "Mode", de: "Modus", zh: "模式", hi: "मोड", es: "Modo", ar: "الوضع", ru: "Режим" };

/**
 * The sheet's two tabs, „✏️ Bearbeiten“ and „🖨️ Druckansicht“, after the word „Modus“ (user request, 6 December 2026:
 * „zeige doch wieder Druckansicht und auch die aktuelle Ansicht Bearbeiten mit Text als Zusatz wie Modus“ – one tab to
 * the other view alone did not say which view was on). The view on is the folder's open tab, joined to the sheet below
 * it; the other is a paler tab behind it, a tap away.
 */
function ViewTabs({ proof, onProof }: { proof: boolean; onProof: (proof: boolean) => void }) {
  const t = useT();
  return (
    <span className="rw-view-tabs" role="group" aria-label={t(MODE)}>
      <span className="rw-view-mode" aria-hidden>
        {t(MODE)}:
      </span>
      {[false, true].map((print) => (
        <button
          key={String(print)}
          type="button"
          className={`rw-view-tab${print === proof ? " on" : ""}`}
          aria-pressed={print === proof}
          onClick={() => print !== proof && onProof(print)}
        >
          <span aria-hidden>{print ? "🖨️" : "✏️"}</span> {t(print ? PRINT_VIEW : EDIT_VIEW)}
        </button>
      ))}
    </span>
  );
}

/**
 * A frame's small picture: only its line, drawn big as a cross through the button (user feedback, 5 December 2026: the
 * little sheets with cards could not be told apart) – solid, double, dashed, dotted, a wide band in the chart's colour
 * with dark edges, two strips of tape, and for no frame four cards lying loose without a line.
 */
function FramePic({ id }: { id: SheetFrame }) {
  const cross = "M32 3V45 M3 24H61";
  const ink = { fill: "none", stroke: "currentColor" } as const;
  return (
    <svg className="rw-frame-pic rw-style-pic" viewBox="0 0 64 48" aria-hidden>
      <rect width={64} height={48} rx={5} fill="#fff" />
      {id === "line" && <path d={cross} {...ink} strokeWidth={2.6} />}
      {id === "double" && <path d="M29 3V45 M35 3V45 M3 21H61 M3 27H61" {...ink} strokeWidth={1.8} />}
      {id === "dashed" && <path d={cross} {...ink} strokeWidth={2.6} strokeDasharray="6 4" />}
      {id === "dots" && <path d={cross} {...ink} strokeWidth={3.6} strokeDasharray="0 6" strokeLinecap="round" />}
      {id === "wide" && (
        <>
          <path d={cross} {...ink} strokeWidth={10} />
          <path d={cross} fill="none" stroke="var(--rw-frame-main, #f6c453)" strokeWidth={7.6} />
        </>
      )}
      {id === "taped" && (
        <>
          <rect x={28} y={3} width={8} height={42} fill="#f0d98a" opacity={0.85} transform="rotate(4 32 24)" />
          <rect x={3} y={20} width={58} height={8} fill="#f0d98a" opacity={0.85} transform="rotate(-3 32 24)" />
        </>
      )}
      {id === "none" &&
        [
          [6, 5, -4],
          [35, 6, 3],
          [7, 27, 3],
          [36, 27, -3],
        ].map(([x, y, turn]) => (
          <rect
            key={x * 100 + y}
            x={x}
            y={y}
            width={22}
            height={16}
            rx={2}
            fill="currentColor"
            opacity={0.13}
            transform={`rotate(${turn} ${x + 11} ${y + 8})`}
          />
        ))}
    </svg>
  );
}

/** Numbered cards or not: a sheet with three cards, a small number on each where they are numbered. */
function NumbersPic({ on }: { on: boolean }) {
  return (
    <svg className="rw-frame-pic" viewBox="0 0 40 30" aria-hidden>
      <rect x={4} y={3} width={32} height={24} rx={4} fill="#fff" stroke="currentColor" strokeWidth={1.2} />
      {[8, 17, 26].map((x, i) => (
        <g key={x}>
          <rect x={x} y={10} width={7} height={9} rx={1.4} fill="#fff" stroke="currentColor" strokeWidth={0.8} />
          {on && (
            <>
              <circle cx={x + 1.2} cy={10.4} r={2.6} fill="var(--rw-frame-main, #f6c453)" stroke="currentColor" strokeWidth={0.5} />
              <text x={x + 1.2} y={11.8} fontSize={3.8} fontWeight={800} textAnchor="middle" fill="currentColor">
                {i + 1}
              </text>
            </>
          )}
        </g>
      ))}
    </svg>
  );
}

/** A ground's small picture: a close cut of a drawn one, a painted one's cut once made, else its emoji on white (plain white for none). */
function GroundPic({ id, emoji, theme }: { id: SheetGround; emoji: string; theme: Theme }) {
  if (isDrawn(id)) return <DrawnGroundPic ground={id} theme={theme} />;
  const thumb = groundThumb(id);
  if (thumb) return <img className="rw-frame-pic rw-style-pic rw-ground-pic" src={thumb} alt="" loading="lazy" decoding="async" />;
  return (
    <svg className="rw-frame-pic rw-style-pic" viewBox="0 0 40 30" aria-hidden>
      <rect width={40} height={30} rx={3} fill="#fff" />
      {id !== "none" && (
        <text x={20} y={21} fontSize={15} textAnchor="middle">
          {emoji}
        </text>
      )}
    </svg>
  );
}

/** A small switch of a few choices side by side, as wide as its words: the chosen one plainly marked. */
function Segments<I extends string>({
  label,
  items,
  selected,
  onPick,
}: {
  label: string;
  items: { id: I; label: string; pic?: ReactNode }[];
  selected: I;
  onPick: (id: I) => void;
}) {
  return (
    <span className="rw-opt-segments" role="group" aria-label={label}>
      {items.map((item) => (
        <button key={item.id} type="button" aria-pressed={item.id === selected} title={`${label}: ${item.label}`} onClick={() => onPick(item.id)}>
          {item.pic}
          {item.label}
        </button>
      ))}
    </span>
  );
}

/** What a look option shows, as a small picture in its button. */
type LookPicId = MonthSpan | MonthLook | WeekLook;

/**
 * A small picture of a look in its button (user feedback, November 2026: other ways to show the month to choose from):
 * four rows of weeks without numbers, a month's calendar with its 1, a calendar of rings, a table, four week blocks,
 * a week of cards with rings beside them, or a picture over every ring.
 */
function LookPic({ id }: { id: LookPicId }) {
  const ring = (x: number, y: number, r: number, key?: string | number) => <circle key={key} cx={x} cy={y} r={r} />;
  const box = (x: number, y: number, w: number, h: number, key?: string | number) => <rect key={key} x={x} y={y} width={w} height={h} rx={1} />;
  return (
    <svg className="rw-look-pic" viewBox="0 0 32 22" aria-hidden>
      {id === "weeks" && Array.from({ length: 28 }, (_, i) => ring(3.5 + (i % 7) * 4.2, 3.5 + Math.floor(i / 7) * 5, 1.5, i))}
      {id === "month" && (
        <>
          {Array.from({ length: 28 }, (_, i) => (i < 3 ? null : box(1.5 + (i % 7) * 4.2, 1.5 + Math.floor(i / 7) * 5, 3.4, 4, i)))}
          <text x={13.8} y={5} className="rw-look-num">
            1
          </text>
        </>
      )}
      {id === "calendar" && Array.from({ length: 12 }, (_, i) => box(1.5 + (i % 4) * 7.5, 1.5 + Math.floor(i / 4) * 6.8, 6.5, 6, i))}
      {id === "calendar" && Array.from({ length: 12 }, (_, i) => ring(4.75 + (i % 4) * 7.5, 4.5 + Math.floor(i / 4) * 6.8, 1.6, `r${i}`))}
      {id === "table" && (
        <>
          {[4, 11, 18].map((y) => box(1, y - 2.5, 5, 5, y))}
          {[4, 11, 18].flatMap((y) => Array.from({ length: 7 }, (_, i) => ring(9.5 + i * 3.4, y, 1.3, `${y}-${i}`)))}
        </>
      )}
      {id === "blocks" && [0, 1, 2, 3].map((b) => box(1.5 + (b % 2) * 15, 1.5 + Math.floor(b / 2) * 10, 13.5, 8.5, b))}
      {id === "compact" && (
        <>
          {[5, 15].map((y) => box(1, y - 3.5, 7, 7, y))}
          {[5, 15].flatMap((y) => Array.from({ length: 5 }, (_, i) => ring(12 + i * 4.5, y, 1.7, `${y}-${i}`)))}
        </>
      )}
      {id === "pictures" && (
        <>
          {Array.from({ length: 5 }, (_, i) => box(2 + i * 6, 2, 4.5, 4.5, i))}
          {Array.from({ length: 5 }, (_, i) => ring(4.25 + i * 6, 10, 1.8, `a${i}`))}
          {Array.from({ length: 5 }, (_, i) => box(2 + i * 6, 13, 4.5, 4.5, `b${i}`))}
          {Array.from({ length: 5 }, (_, i) => ring(4.25 + i * 6, 20, 1.6, `c${i}`))}
        </>
      )}
    </svg>
  );
}

/** − n + with its sign (⭐, ☀️, 🌙): the Zähler, the cards of a part, the stars of a card or until the reward. */
function Counter({
  emoji,
  label,
  value,
  min,
  max,
  onChange,
  wide = false,
}: {
  emoji?: string;
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
  /** With its name written beside it, not only read out. */
  wide?: boolean;
}) {
  const t = useT();
  return (
    <span className="rw-opt-counter" role="group" aria-label={label} title={label}>
      {emoji && <span aria-hidden>{emoji}</span>}
      {(wide || !emoji) && <span className="rw-opt-name">{label}</span>}
      <button
        type="button"
        disabled={value <= min}
        aria-label={t({ de: "Weniger", en: "Fewer", zh: "减少", hi: "कम", es: "Menos", ar: "أقل", ru: "Меньше" })}
        title={t({ de: "Weniger", en: "Fewer", zh: "减少", hi: "कम", es: "Menos", ar: "أقل", ru: "Меньше" })}
        onClick={() => onChange(value - 1)}
      >
        −
      </button>
      <span className="rw-opt-number">{value}</span>
      <button
        type="button"
        disabled={value >= max}
        aria-label={t({ de: "Mehr", en: "More", zh: "增加", hi: "ज़्यादा", es: "Más", ar: "أكثر", ru: "Больше" })}
        title={t({ de: "Mehr", en: "More", zh: "增加", hi: "ज़्यादा", es: "Más", ar: "أكثر", ru: "Больше" })}
        onClick={() => onChange(value + 1)}
      >
        +
      </button>
    </span>
  );
}

/** A card taken off by its 🗑️: from the day it is on, or with `every` (a week's grid) from every day. */
function withoutCard(plan: Plan, cell: string, every: boolean): Plan {
  const { day, taskId } = parseCellKey(cell);
  const drop = (list: PlanStep[]) => list.filter((s) => s.id !== taskId);
  return every ? withEveryDay(plan, drop) : withDay(plan, day, drop(stepsOn(plan, day)));
}

/** A day's cards changed: in a week whose days are alike, only the day tapped (its column) changes. */
function withDay(plan: Plan, day: Date, steps: PlanStep[]): Plan {
  const own = plan.same && plan.view === "week" ? withSame(plan, false, weekday(day)) : plan;
  return withSteps(own, weekday(day), steps);
}

/** A plan's card with the grown-up's own photo (T-13), or without it again: on the day tapped, or with `every` on every day. */
function withCardPhoto(plan: Plan, cell: string, every: boolean, photo: string | undefined): Plan {
  const { day, taskId } = parseCellKey(cell);
  const set = (list: PlanStep[]) => list.map((s) => (s.id === taskId ? { ...s, photo } : s));
  return every ? withEveryDay(plan, set) : withDay(plan, day, set(stepsOn(plan, day)));
}

/** A board's task with the grown-up's own photo (T-13), or without it again. */
const withTaskPhoto = (board: Board, id: string, photo: string | undefined): Board => ({
  ...board,
  tasks: board.tasks.map((task) => (task.id === id ? { ...task, photo } : task)),
});

/**
 * A card's or task's own photo (T-13), as the first tiles of its window's one list of pictures: „Foto wählen“, then
 * every photo of „Meine Fotos“ (user request, 1 December 2026: an uploaded photo is offered right there, before the
 * pictures we make), the one on it marked, and „Ohne Foto“ once there is one – no heading and no note round them (user
 * request, 27 November 2026). A tap on another photo puts it on at once, its middle cut square in the chart's frame
 * (`onChoose(key)`); a tap on the marked one or on „Foto wählen“ opens the photo window (`onChoose()`).
 */
function OwnPhotoPicks({
  item,
  onChoose,
  onRemove,
}: {
  item: { emoji: string; catalog?: string; photo?: string };
  onChoose: (from?: string) => void;
  onRemove: () => void;
}) {
  const t = useT();
  const [library] = useState(() => (readLibrary() ?? []).filter((p) => !p.key.startsWith(EDITED_PREFIX)));
  const current = item.photo ? (recipeFor(item.photo)?.source ?? item.photo) : undefined;
  const own = t({ en: "My photo", de: "Mein Foto", zh: "我的照片", hi: "मेरी फ़ोटो", es: "Mi foto", ar: "صورتي", ru: "Моё фото" });
  const crop = t({
    en: "Crop the photo",
    de: "Foto zuschneiden",
    zh: "裁剪照片",
    hi: "फ़ोटो काटें",
    es: "Recortar la foto",
    ar: "قصّ الصورة",
    ru: "Обрезать фото",
  });
  return (
    <>
      <Pick
        selected={false}
        onClick={() => onChoose()}
        emoji={<CameraSign />}
        label={t({ de: "Foto wählen", en: "Choose a photo", zh: "选择照片", hi: "फ़ोटो चुनें", es: "Elegir una foto", ar: "اختاروا صورة", ru: "Выбрать фото" })}
      />
      {/* The photo on it, where it is no longer among „Meine Fotos“. */}
      {item.photo && !library.some((p) => p.key === current) && <Pick selected onClick={() => onChoose()} emoji={<ItemPic item={item} />} label={crop} />}
      {library.map((p) => (
        <Pick
          key={p.key}
          selected={p.key === current}
          onClick={() => (p.key === current ? onChoose() : onChoose(p.key))}
          emoji={<ItemPic item={{ emoji: item.emoji, photo: p.key }} />}
          label={p.key === current ? crop : own}
        />
      ))}
      {item.photo && (
        <Pick
          selected={false}
          onClick={onRemove}
          emoji={<ItemPic item={{ ...item, photo: undefined }} />}
          label={t({ de: "Ohne Foto", en: "Without photo", zh: "不用照片", hi: "बिना फ़ोटो", es: "Sin foto", ar: "بدون صورة", ru: "Без фото" })}
        />
      )}
    </>
  );
}

/** One picture to pick in a window, named in the app language, which is what the search looks in. */
interface PickItem {
  id: string;
  label: string;
  picture: ReactNode;
  selected: boolean;
  disabled?: boolean;
  onPick: () => void;
}

/** A name as the search compares it: lower case and without accents, so „zahn“ finds „Zähne putzen“, „nino“ „niño“. */
const searchable = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase();

/**
 * Every picture of a window in one list, in its order, with a search over their names on top (user request, 27 November
 * 2026: no headings splitting it, the own photo's tiles first and part of the list). `lead` – the own photo, „Ohne
 * Belohnung“ – stands first and only while nothing is searched.
 */
function PickGrid({ lead, items }: { lead?: ReactNode; items: PickItem[] }) {
  const t = useT();
  const [query, setQuery] = useState("");
  const words = searchable(query.trim());
  const shown = words ? items.filter((item) => searchable(item.label).includes(words)) : items;
  const search = t({ en: "Search", de: "Suchen", zh: "搜索", hi: "खोजें", es: "Buscar", ar: "بحث", ru: "Поиск" });
  return (
    <>
      <input
        type="search"
        className="rw-pick-search"
        placeholder={`🔍 ${search}`}
        aria-label={search}
        title={search}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      <div className="rw-picks rw-picks-tiles">
        {!words && lead}
        {shown.map((item) => (
          <Pick key={item.id} selected={item.selected} disabled={item.disabled} onClick={item.onPick} emoji={item.picture} label={item.label} />
        ))}
      </div>
      {shown.length === 0 && (
        <p className="setting-note">
          {t({
            en: "No picture with that name.",
            de: "Kein Bild mit diesem Namen.",
            zh: "没有这个名字的图片。",
            hi: "इस नाम का कोई चित्र नहीं है।",
            es: "No hay ninguna imagen con ese nombre.",
            ar: "لا توجد صورة بهذا الاسم.",
            ru: "Картинки с таким названием нет.",
          })}
        </p>
      )}
    </>
  );
}

/**
 * „Fotorahmen“ in „Stil“ (user request, 1 December 2026: the frame is a style of the whole chart): one
 * frame, and its colour where it has one, for every own photo of the chart's cards, tasks and signs, drawn into each of
 * them anew. Only on a chart with such a photo; the child's photo keeps the frame chosen in its own window.
 */
function PhotoFrameOption({ style, busy, onPick }: { style: PhotoStyle; busy: boolean; onPick: (style: PhotoStyle) => void }) {
  const t = useT();
  const name = t({ en: "Photo frame", de: "Fotorahmen", zh: "照片相框", hi: "फ़ोटो फ़्रेम", es: "Marco de las fotos", ar: "إطار الصور", ru: "Рамка фото" });
  const colour = t({ en: "Frame colour", de: "Farbe des Rahmens", zh: "相框颜色", hi: "फ़्रेम का रंग", es: "Color del marco", ar: "لون الإطار", ru: "Цвет рамки" });
  return (
    <span className="rw-opt-group rw-opt-photo-frame" aria-busy={busy}>
      <span className="rw-opt-name">{name}</span>
      <Segments<PhotoFrame>
        label={name}
        selected={style.frame}
        items={PHOTO_FRAMES.map((id) => ({ id, label: t(FRAME_NAMES[id]), pic: <FrameSwatch frame={id} color={style.color} /> }))}
        onPick={(frame) => onPick({ ...style, frame })}
      />
      {(style.frame === "color" || style.frame === "dots") && (
        <span className="rw-pe-colors rw-opt-colors" role="group" aria-label={colour}>
          {FRAME_COLORS.map((c) => (
            <button
              key={c.id}
              type="button"
              className={`rw-pe-color${c.id === style.color ? " selected" : ""}`}
              aria-pressed={c.id === style.color}
              aria-label={t(FRAME_COLOR_NAMES[c.id])}
              title={`${colour}: ${t(FRAME_COLOR_NAMES[c.id])}`}
              style={{ background: c.fill }}
              onClick={() => onPick({ ...style, color: c.id as FrameColor })}
            />
          ))}
        </span>
      )}
    </span>
  );
}

/** A small drawn camera for „Foto wählen“, in the line of the child's photo's pale place. */
function CameraSign() {
  return (
    <svg className="rw-camera-sign" viewBox="0 0 24 24" aria-hidden>
      <path d="M3 8.5a2 2 0 0 1 2-2h2.4l1.5-2.2h6.2l1.5 2.2H19a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <circle cx="12" cy="13" r="3.8" />
    </svg>
  );
}

/** A card from the catalogue in a part of the day: a card a game ticks counts for that part's time. */
const cardIn = (id: string, part: Slot | undefined, stars: number): PlanStep => {
  const step = stepFromCatalog(id, part);
  return { ...step, ...(part ? { part } : {}), ...(stars > 0 ? { stars } : {}) };
};

/**
 * A card's ⚙️ or picture tapped: only another card to swap it for (user feedback, November 2026). Everything else is
 * done where it is seen – its stars with the − ＋ at its circles, its place with the ＋ at the cards' edges, removing
 * with its 🗑️ – so the window never offers any of it a second time.
 */
function CardDialog({
  plan,
  cellKey,
  every = false,
  onChange,
  onOwnPhoto,
  onClose,
}: {
  plan: Plan;
  cellKey: string;
  /** Tapped at the head of a week's grid: the card of every day changes alike. */
  every?: boolean;
  onChange: (plan: Plan) => void;
  /** Opens the photo window for the card's own photo (T-13), with its catalogue card and the photo on it now. */
  onOwnPhoto: (card: string | undefined, current: string | undefined, from?: string) => void;
  onClose: () => void;
}) {
  const t = useT();
  const stepLabel = useStepLabel();
  const { day, taskId } = parseCellKey(cellKey);
  const steps = stepsOn(plan, day);
  const step = steps.find((s) => s.id === taskId);
  if (!step) return null;
  /** The tapped day's cards changed, or with `every` each day's alike. */
  const change = (edit: (list: PlanStep[]) => PlanStep[]) => onChange(every ? withEveryDay(plan, edit) : withDay(plan, day, edit(steps)));
  return (
    <EditDialog
      title={
        <>
          <span className="rw-edit-dialog-pic" aria-hidden>
            <ItemPic item={step} />
          </span>{" "}
          {stepLabel(step)}
        </>
      }
      wide
      onClose={onClose}
    >
      {/*
        What a tap on the teeth card does on the screen, for every teeth card of the plan alike: the only thing of a card
        the sheet doesn't show (it stood under „Weitere Einstellungen“ until 5 December 2026).
      */}
      {step.linked === "teeth" && (
        <Segments<"game" | "tick">
          label={t({
            de: "Was macht ein Tippen auf die Karte?",
            en: "What does tapping the card do?",
            zh: "点卡片会怎样？",
            hi: "कार्ड पर टैप करने से क्या होता है?",
            es: "¿Qué hace un toque en la tarjeta?",
            ar: "ماذا يفعل النقر على البطاقة؟",
            ru: "Что делает касание карточки?",
          })}
          selected={step.noGame ? "tick" : "game"}
          items={[
            {
              id: "game",
              label: `🦷 ${t({
                de: "Öffnet „Zähne putzen“",
                en: "Opens “Brushing Teeth”",
                zh: "打开“刷牙”",
                hi: "“दाँत साफ़ करना” खोलता है",
                es: "Abre «Lavarse los dientes»",
                ar: "يفتح «تنظيف الأسنان»",
                ru: "Открывает «Чистим зубы»",
              })}`,
            },
            {
              id: "tick",
              label: `✓ ${t({ de: "Nur abhaken", en: "Just tick off", zh: "只打勾", hi: "सिर्फ़ निशान लगाएँ", es: "Solo marcar", ar: "وضع علامة فقط", ru: "Только отметить" })}`,
            },
          ]}
          onPick={(way) => onChange(withEveryDay(plan, (list) => list.map((s) => (s.linked === "teeth" ? { ...s, noGame: way === "tick" || undefined } : s))))}
        />
      )}
      <CardPicks
        lead={
          <OwnPhotoPicks
            item={step}
            onChoose={(from) => onOwnPhoto(step.catalog, step.photo, from)}
            onRemove={() => {
              onChange(withCardPhoto(plan, cellKey, every, undefined));
              onClose();
            }}
          />
        }
        selected={step.catalog}
        onPick={(id) => {
          // One new id for every day's card, so a week's row stays one row.
          const fresh = newId();
          change((list) => list.map((s) => (s.id === step.id ? { ...cardIn(id, s.part, starsOf(s)), id: fresh } : s)));
          onClose();
        }}
      />
    </EditDialog>
  );
}

/**
 * ＋ tapped: a card right beside the card whose edge it was on (`at`, before or after it, in its part – user feedback,
 * November 2026), or in an empty place for that part of the day, that day of the week, or with `every` every day of a
 * week's grid.
 */
function AddDialog({
  plan,
  day,
  part,
  every = false,
  at,
  onChange,
  onClose,
}: {
  plan: Plan;
  day: Date;
  part?: Slot;
  every?: boolean;
  at?: { cell: string; side: "before" | "after" };
  onChange: (plan: Plan) => void;
  onClose: () => void;
}) {
  const t = useT();
  const steps = stepsOn(plan, day);
  const add = (id: string) => {
    const card = cardIn(id, part, counterOf(plan));
    const anchor = at && { id: parseCellKey(at.cell).taskId, side: at.side };
    const placed = (list: PlanStep[]) => withInserted(list, card, anchor);
    onChange(every ? withEveryDay(plan, placed) : withDay(plan, day, placed(steps)));
    onClose();
  };
  return (
    <EditDialog
      title={t({ de: "Karte dazu", en: "Add a card", zh: "添加卡片", hi: "कार्ड जोड़ें", es: "Añadir tarjeta", ar: "إضافة بطاقة", ru: "Добавить карточку" })}
      wide
      onClose={onClose}
    >
      {steps.length >= stepLimit(steps) ? (
        <p className="setting-note">
          {t({
            de: "Mehr Karten passen nicht auf den Plan.",
            en: "No more cards fit on the plan.",
            zh: "日程表上放不下更多卡片了。",
            hi: "योजना में और कार्ड नहीं आ सकते।",
            es: "No caben más tarjetas en el plan.",
            ar: "لا تتسع الخطة لبطاقات أخرى.",
            ru: "Больше карточек в план не поместится.",
          })}
        </p>
      ) : (
        <CardPicks onPick={add} />
      )}
    </EditDialog>
  );
}

/** Every card to pick, as big pictures in one list: first the rituals (H-58), whose cards bring their words for the grown-up. */
function CardPicks({ lead, selected, onPick }: { lead?: ReactNode; selected?: string; onPick: (id: string) => void }) {
  const t = useT();
  const items = [...RITUALS, ...OFFERED].map(
    (item: CatalogTask): PickItem => ({
      id: item.id,
      label: t(item.label),
      picture: <ItemPic item={{ emoji: item.emoji, catalog: item.id }} />,
      selected: item.id === selected,
      onPick: () => onPick(item.id),
    }),
  );
  return <PickGrid lead={lead} items={items} />;
}

/**
 * A Countdown's big day tapped: its date and which picture stands for it. The sheet never shows the date, only the
 * nights – which are added and taken right on the sheet (＋, 🗑️), never here as well (one place for each change).
 */
function BigDayDialog({ plan, onChange, onClose }: { plan: Plan; onChange: (plan: Plan) => void; onClose: () => void }) {
  const t = useT();
  const today = new Date();
  const step = bigDayStep(plan);
  const span = waitOf(plan);
  const on = (key: string) => onChange(withBigDay(plan, key, today));
  // In hours the big moment is an hour today, from the next one on, as far as `MAX_HOURS` reach (24 is midnight).
  const hours = Array.from({ length: Math.min(24, today.getHours() + waitMost("hours")) - today.getHours() }, (_, i) => today.getHours() + i + 1);
  const { id: language } = useAppLanguage();
  const at = (hour: number) => new Intl.DateTimeFormat(language, { hour: "numeric", minute: "2-digit" }).format(new Date(2026, 0, 1, hour % 24));
  return (
    <EditDialog title={t(BIG_DAY)} wide onClose={onClose}>
      <div className="rw-edit-row">
        {span === "hours" ? (
          <label className="rw-opt-counter">
            <span aria-hidden>🕒</span>
            <span className="rw-opt-name">{t({ en: "Time", de: "Uhrzeit", zh: "时间", hi: "समय", es: "Hora", ar: "الوقت", ru: "Время" })}</span>
            <select className="rw-big-day-date" value={plan.toHour ?? ""} onChange={(e) => onChange(withBigHour(plan, Number(e.target.value), new Date()))}>
              {plan.toHour !== undefined && !hours.includes(plan.toHour) && <option value={plan.toHour}>{at(plan.toHour)}</option>}
              {hours.map((hour) => (
                <option key={hour} value={hour}>
                  {at(hour)}
                </option>
              ))}
            </select>
          </label>
        ) : (
          <label className="rw-opt-counter">
            <span aria-hidden>📅</span>
            <span className="rw-opt-name">{t({ de: "Datum", en: "Date", zh: "日期", hi: "तारीख़", es: "Fecha", ar: "التاريخ", ru: "Дата" })}</span>
            <input
              className="rw-big-day-date"
              type="date"
              value={dayKey(bigDayOf(plan, today))}
              min={dayKey(today)}
              max={dayKey(daysLater(new Date(`${startKey(plan, today)}T12:00`), waitMost(span)))}
              onChange={(e) => e.target.value && on(e.target.value)}
            />
          </label>
        )}
      </div>
      <h4 className="rw-edit-sub">
        {t({
          de: "Bild für den Tag",
          en: "Picture for the day",
          zh: "这一天的图片",
          hi: "दिन के लिए तस्वीर",
          es: "Imagen para el día",
          ar: "صورة لهذا اليوم",
          ru: "Картинка для этого дня",
        })}
      </h4>
      <CardPicks
        selected={step?.catalog}
        onPick={(id) => {
          onChange({ ...plan, days: [[{ ...stepFromCatalog(id), id }]], same: true });
          onClose();
        }}
      />
    </EditDialog>
  );
}

/**
 * The brush on the reward tapped: the reward field's looks (`REWARD_FRAMES`), each drawn as it will stand on this very
 * sheet – the chart's colours and wrapping paper, its reward and words – so a grown-up sees what they get before
 * picking it (user request, 5 December 2026: chosen on the field itself, no longer in „Stil“). A plan's field is tall
 * beside its cards, a board's a low strip at the sheet's foot, so each is drawn in its own shape.
 */
function RewardLookDialog({ draft, onChange, onClose }: { draft: Draft; onChange: (draft: Draft) => void; onClose: () => void }) {
  const t = useT();
  const rewardLabel = useRewardLabel();
  const chart = chartOf(draft);
  const theme = THEMES.find((own) => own.id === chart.theme) ?? THEMES[0];
  const chosen = chart.rewardFrame ?? REWARD_FRAMES[0].id;
  const reward = rewardOf(draft);
  const words = reward ? rewardLabel(reward) : "";
  const pic = reward ? <ItemPic item={reward} kind="reward" /> : <PartyPic />;
  const board = draft.type === "board";
  return (
    <EditDialog title={t(PRIZE)} onClose={onClose}>
      <div className={`rw-picks rw-picks-tiles rw-look-picks${board ? " rw-look-picks-board" : ""}`}>
        {REWARD_FRAMES.map((frame) => (
          <Pick
            key={frame.id}
            selected={frame.id === chosen}
            onClick={() => {
              onChange(withChart(draft, { rewardFrame: frame.id === REWARD_FRAMES[0].id ? undefined : frame.id }));
              onClose();
            }}
            emoji={
              <span className={`rw-sheet rw-look-sheet${motifClass(theme, false)}`} style={themeVars(theme) as CSSProperties}>
                {board ? (
                  <span className={`rw-reward${prizeClass(frame.id)}`}>
                    <PrizeDeco frame={frame.id} />
                    <span className="rw-reward-emoji">
                      <PrizeBack frame={frame.id} />
                      {pic}
                    </span>
                    {words && <span className="rw-reward-label">{words}</span>}
                  </span>
                ) : (
                  <span className={`pl-goal${prizeClass(frame.id)}`}>
                    <PrizeDeco frame={frame.id} />
                    <span className="pl-goal-pic">
                      <PrizeBack frame={frame.id} />
                      {pic}
                    </span>
                    {words && <span className="pl-goal-label">{words}</span>}
                  </span>
                )}
              </span>
            }
            label={t(frame.label)}
          />
        ))}
      </div>
    </EditDialog>
  );
}

/**
 * A night's ⚙️ on a Countdown: how every night looks – the fox girl or the bear boy in bed (the one „Junge / Mädchen“
 * chose is marked where none is chosen), the fox boy, both together, or the sleepy moon.
 */
function NightDialog({ plan, onChange, onClose }: { plan: Plan; onChange: (plan: Plan) => void; onClose: () => void }) {
  const t = useT();
  const chosen = nightLookOf(plan.night, useFigure());
  return (
    <EditDialog
      title={t({
        de: "Bild der Nächte",
        en: "Picture of the nights",
        zh: "夜晚的图片",
        hi: "रातों की तस्वीर",
        es: "Imagen de las noches",
        ar: "صورة الليالي",
        ru: "Картинка ночей",
      })}
      onClose={onClose}
    >
      <div className="rw-picks rw-picks-tiles">
        {NIGHT_LOOKS.map((look) => (
          <Pick
            key={look.id}
            selected={look.id === chosen.id}
            onClick={() => {
              onChange({ ...plan, night: look.id });
              onClose();
            }}
            emoji={<NightPic look={look} />}
            label={t(look.label)}
          />
        ))}
      </div>
    </EditDialog>
  );
}

/**
 * The reward tapped: another one, or none – „Ohne Belohnung“, a party together, is the first of the rewards (user
 * feedback, November 2026: a chart always has one chosen, never a 🗑️). On a collecting board `way` is the way whose end
 * was tapped, whose rings are set with the ＋ − on the sheet; other charts set here how many stars lead to the reward.
 */
function RewardDialog({
  draft,
  way,
  day,
  onChange,
  onOwnPhoto,
  onClose,
}: {
  draft: Draft;
  way?: number;
  day: Date;
  onChange: (draft: Draft) => void;
  /** An own photo for the reward (user request, 4 December 2026): the photo window, or one of „Meine Fotos“ put on at once (`from`). */
  onOwnPhoto: (current: string | undefined, from?: string) => void;
  onClose: () => void;
}) {
  const t = useT();
  const rewardLabel = useRewardLabel();
  const collect = draft.type === "board" && draft.board.kind === "collect" ? collectWays(draft.board)[way ?? 0] : undefined;
  const reward = collect ? collect.reward : rewardOf(draft);
  const set = (next: BoardReward | null) => {
    if (draft.type === "board")
      onChange({ type: "board", board: collect ? withWayReward(draft.board, collect.index, next) : { ...draft.board, reward: next } });
    else onChange({ type: "plan", plan: { ...draft.plan, reward: next } });
    onClose();
  };
  const none = t(NO_REWARD);
  const goal =
    draft.type === "plan"
      ? { value: planGoal(draft.plan, day), max: allStars(draft.plan, day), set: (n: number) => onChange({ type: "plan", plan: { ...draft.plan, goal: n } }) }
      : { value: draft.board.goal, max: fieldCount(draft.board, day), set: (n: number) => onChange({ type: "board", board: { ...draft.board, goal: n } }) };
  return (
    <EditDialog title={reward ? rewardLabel(reward) : none} wide onClose={onClose}>
      {/* A reward is reached after so many stars: set here only where the sheet has no ＋ − for it (a collecting way has). */}
      {!collect && (draft.type !== "board" || draft.board.kind !== "day") && (
        <div className="rw-edit-row">
          <Counter
            emoji="⭐"
            wide
            label={t({
              de: "Sterne bis zur Belohnung",
              en: "Stars to the reward",
              zh: "得到奖励需要的星星",
              hi: "इनाम तक सितारे",
              es: "Estrellas hasta el premio",
              ar: "النجوم حتى المكافأة",
              ru: "Звёзд до награды",
            })}
            value={goal.value}
            min={1}
            max={Math.max(1, goal.max)}
            onChange={goal.set}
          />
        </div>
      )}
      <PickGrid
        lead={
          <>
            {/* An own photo first, like a card's (user request, 4 December 2026), then „Ohne Belohnung“, Tapsi in confetti. */}
            <OwnPhotoPicks
              item={reward ?? { emoji: "🎁" }}
              onChoose={(from) => onOwnPhoto(reward?.photo, from)}
              onRemove={() => set(reward ? { ...reward, photo: undefined } : null)}
            />
            <Pick selected={!reward} onClick={() => set(null)} emoji={<PartyPic />} label={none} />
          </>
        }
        items={REWARDS.map((item) => ({
          id: item.id,
          label: t(item.label),
          picture: <ItemPic item={{ emoji: item.emoji, catalog: item.id }} kind="reward" />,
          selected: item.id === reward?.catalog && !reward?.photo,
          onPick: () => set(rewardFromCatalog(item.id)),
        }))}
      />
    </EditDialog>
  );
}

/**
 * A part's sign tapped (or its ⇄): one list of pictures (`PickGrid`) – an own photo first, then „Ohne Zeichen“, which
 * hides the signs of every part, on a week or a board „„Mittags“ entfernen“, which takes the time of day off the chart
 * (user request, 6 December 2026; a day's line has its 🗑️ on the sheet instead), then the sets (a set's sign picked: every part follows that set, as a set's signs belong
 * together), then the day's pictures for this part alone (user request, 27 November 2026).
 */
function SignDialog({
  draft,
  part,
  onChange,
  onOwnPhoto,
  onClose,
}: {
  draft: Draft;
  part: Slot;
  onChange: (draft: Draft) => void;
  onOwnPhoto: (current: string | undefined, from?: string) => void;
  onClose: () => void;
}) {
  const t = useT();
  const chart = chartOf(draft);
  const own = chart.partSigns?.[part];
  const set = signSetOf(chart.signs);
  const done = (change: <T extends WithSigns>(chart: T) => T) => {
    onChange(withSigned(draft, change));
    onClose();
  };
  const name = SLOT_BY_ID.get(part);
  const items: PickItem[] = [
    ...DAY_SIGN_SETS.map(
      (sets): PickItem => ({
        id: `set-${sets.id}`,
        label: t(sets.label),
        picture: <DaySign set={sets.id} part={part} />,
        selected: !own && sets.id === set,
        onPick: () => done((c) => withSignSet(c, sets.id)),
      }),
    ),
    ...OFFERED.map(
      (item): PickItem => ({
        id: item.id,
        label: t(item.label),
        picture: <ItemPic item={{ emoji: item.emoji, catalog: item.id }} />,
        selected: !own?.photo && own?.catalog === item.id,
        onPick: () => done((c) => withPartSign(c, part, { emoji: item.emoji, catalog: item.id })),
      }),
    ),
  ];
  return (
    <EditDialog
      title={
        <>
          <span className="rw-edit-dialog-pic" aria-hidden>
            <PartSignPic chart={{ ...chart, signs: set ?? DEFAULT_SIGN_SET }} part={part} />
          </span>{" "}
          {name ? t(name.label) : ""}
        </>
      }
      wide
      onClose={onClose}
    >
      <PickGrid
        lead={
          <>
            <OwnPhotoPicks
              item={own ?? { emoji: SLOT_EMOJI[part] }}
              onChoose={(from) => onOwnPhoto(own?.photo, from)}
              onRemove={() => done((c) => withPartSign(c, part, undefined))}
            />
            <Pick
              selected={!set}
              onClick={() => done((c) => withSignsShown(c, false))}
              emoji="∅"
              label={t({ en: "No signs", de: "Ohne Zeichen", zh: "不要标志", hi: "बिना चिह्न", es: "Sin símbolos", ar: "بدون علامات", ru: "Без знаков" })}
            />
            {/* A day's line has its own 🗑️ on the sheet; a week's rows and a board's fields have no place for one. */}
            {!(draft.type === "plan" && draft.plan.view === "day") && (
              <Pick
                selected={false}
                onClick={() => {
                  onChange(withoutTimeOfDay(draft, part));
                  onClose();
                }}
                emoji="🗑️"
                label={t(REMOVE_PART_SHORT).replace("{name}", name ? t(name.label) : "")}
              />
            )}
          </>
        }
        items={items}
      />
    </EditDialog>
  );
}

/** The time of day's own 🗑️ in its sign's window; `{name}` is the part („Mittags“). */
const REMOVE_PART_SHORT: EnglishFirst = {
  en: "Remove “{name}”",
  de: "„{name}“ entfernen",
  zh: "去掉“{name}”",
  hi: "“{name}” हटाएँ",
  es: "Quitar «{name}»",
  ar: "إزالة «{name}»",
  ru: "Убрать «{name}»",
};

/** The sign before the heading tapped: one of the marks, or none (user feedback, November 2026). */
function TitleMarkDialog({ draft, onChange, onClose }: { draft: Draft; onChange: (draft: Draft) => void; onClose: () => void }) {
  const t = useT();
  const chart = chartOf(draft);
  const current = chart.titleMark ?? (draft.type === "board" ? draft.board.mark : NO_TITLE_MARK);
  const set = (titleMark: string) => {
    onChange(draft.type === "board" ? { type: "board", board: { ...draft.board, titleMark } } : { type: "plan", plan: { ...draft.plan, titleMark } });
    onClose();
  };
  return (
    <EditDialog
      title={t({
        de: "Zeichen vor der Überschrift",
        en: "Sign before the heading",
        zh: "标题前的标志",
        hi: "शीर्षक से पहले का चिह्न",
        es: "Símbolo antes del título",
        ar: "علامة قبل العنوان",
        ru: "Знак перед заголовком",
      })}
      onClose={onClose}
    >
      <div className="rw-picks rw-picks-tiles">
        <Pick
          selected={current === NO_TITLE_MARK}
          onClick={() => set(NO_TITLE_MARK)}
          emoji="∅"
          label={t({ de: "Ohne Zeichen", en: "No sign", zh: "没有标志", hi: "बिना चिह्न", es: "Sin símbolo", ar: "بدون علامة", ru: "Без знака" })}
        />
        {MARKS.map((mark) => (
          <Pick key={mark.id} selected={current === mark.id} onClick={() => set(mark.id)} emoji={<MarkPic mark={mark} />} label={t(mark.label)} />
        ))}
      </div>
    </EditDialog>
  );
}

/**
 * The photo of the child tapped (or its ⚙️): where it sits on the sheet, or another photo in its place – its 🗑️ is on
 * the sheet, never here as well.
 */
function PhotoDialog({ draft, onChange, onReplace, onClose }: { draft: Draft; onChange: (draft: Draft) => void; onReplace: () => void; onClose: () => void }) {
  const t = useT();
  const photo = chartOf(draft).photo;
  if (!photo) return null;
  const place = photoPlaceOf(photo);
  return (
    <EditDialog title={t(PHOTO_NAME)} onClose={onClose}>
      <div
        className="rw-picks rw-picks-tiles rw-portrait-places"
        role="group"
        aria-label={t({ en: "Where it sits", de: "Wo es sitzt", zh: "位置", hi: "कहाँ रहे", es: "Dónde va", ar: "مكانها", ru: "Где расположить" })}
      >
        {PHOTO_PLACES.map((id) => (
          <Pick
            key={id}
            selected={id === place}
            onClick={() => {
              onChange(withChartPhoto(draft, { ...photo, place: id }));
              onClose();
            }}
            emoji={<PhotoPlacePic place={id} />}
            label={t(PHOTO_PLACE_NAMES[id])}
          />
        ))}
      </div>
      <div className="rw-edit-row rw-portrait-row">
        <button type="button" className="rw-portrait-replace" onClick={onReplace}>
          <span aria-hidden>✂️</span>{" "}
          {t({
            en: "Cut, frame or change the photo",
            de: "Foto zuschneiden, rahmen oder wechseln",
            zh: "裁剪、加框或更换照片",
            hi: "फ़ोटो काटें, फ़्रेम लगाएँ या बदलें",
            es: "Recortar, enmarcar o cambiar la foto",
            ar: "قصّ الصورة أو تأطيرها أو تغييرها",
            ru: "Обрезать, оформить или заменить фото",
          })}
        </button>
        <span className="rw-portrait-note">{t(PHOTO_STAYS)}</span>
      </div>
    </EditDialog>
  );
}

/** A board's task tapped (or ＋): swapped for another, or a new one – its times of day and 🗑️ are on the sheet (`EditTasks`). */
function TaskDialog({
  board,
  taskId,
  onChange,
  onOwnPhoto,
  onClose,
}: {
  board: Board;
  taskId?: string;
  onChange: (board: Board) => void;
  /** Opens the photo window for the task's own photo (T-13), with its catalogue card and the photo on it now. */
  onOwnPhoto: (id: string, card: string | undefined, current: string | undefined, from?: string) => void;
  onClose: () => void;
}) {
  const t = useT();
  const taskLabel = useTaskLabel();
  const task = board.tasks.find((own) => own.id === taskId);
  const setTasks = (tasks: Board["tasks"]) => onChange({ ...board, tasks });
  return (
    <EditDialog
      title={
        task ? (
          <>
            <span className="rw-edit-dialog-pic" aria-hidden>
              <ItemPic item={task} />
            </span>{" "}
            {taskLabel(task)}
          </>
        ) : board.kind === "collect" ? (
          t({
            de: "Noch ein Weg – für welche Aufgabe?",
            en: "One more path – for which task?",
            zh: "再加一条路——给哪个任务？",
            hi: "एक और रास्ता – किस काम के लिए?",
            es: "Otro camino: ¿para qué tarea?",
            ar: "طريق آخر – لأي مهمة؟",
            ru: "Ещё одна дорожка – для какого задания?",
          })
        ) : (
          t({ de: "Aufgabe dazu", en: "Add a task", zh: "添加任务", hi: "काम जोड़ें", es: "Añadir tarea", ar: "إضافة مهمة", ru: "Добавить задание" })
        )
      }
      wide
      onClose={onClose}
    >
      <PickGrid
        lead={
          task && (
            <OwnPhotoPicks
              item={task}
              onChoose={(from) => onOwnPhoto(task.id, task.catalog, task.photo, from)}
              onRemove={() => {
                onChange(withTaskPhoto(board, task.id, undefined));
                onClose();
              }}
            />
          )
        }
        items={TASKS.map((item) => ({
          id: item.id,
          label: t(item.label),
          picture: <ItemPic item={{ emoji: item.emoji, catalog: item.id }} />,
          selected: item.id === task?.catalog,
          disabled: !task && board.tasks.length >= (board.kind === "collect" ? MAX_WAYS : MAX_TASKS),
          onPick: () => {
            const made = taskInParts(taskFromCatalog(item.id), boardDayParts(board));
            // A collecting way keeps its rings and reward when its task is swapped; a new way starts without a reward.
            const kept = task && board.kind === "collect" ? { ...made, goal: task.goal, reward: task.reward } : made;
            const added = board.kind === "collect" ? { ...made, reward: null } : made;
            setTasks(task ? board.tasks.map((own) => (own.id === task.id ? kept : own)) : [...board.tasks, added]);
            onClose();
          },
        }))}
      />
    </EditDialog>
  );
}

/** The two ways to write the week's days, each shown as it will stand on the sheet. */
const DAY_NAME_WAYS: { id: DayNames; tip: Localized<string> }[] = [
  {
    id: "short",
    tip: {
      de: "Wochentage kurz: Mo, Di, Mi …",
      en: "Weekdays short: Mon, Tue, Wed …",
      zh: "星期简写：一、二、三……",
      hi: "दिन छोटे में: सोम, मंगल, बुध …",
      es: "Días abreviados: lun, mar, mié…",
      ar: "أيام الأسبوع مختصرة",
      ru: "Дни кратко: пн, вт, ср …",
    },
  },
  {
    id: "long",
    tip: {
      de: "Wochentage ganz: Montag, Dienstag …",
      en: "Weekdays in full: Monday, Tuesday …",
      zh: "星期全称：星期一、星期二……",
      hi: "दिन पूरे नाम से: सोमवार, मंगलवार …",
      es: "Días completos: lunes, martes…",
      ar: "أيام الأسبوع كاملة: الاثنين، الثلاثاء …",
      ru: "Дни полностью: понедельник, вторник …",
    },
  },
];

/** „Ohne“: a Countdown's nights without their weekdays' names. */
const NO_DAY_NAMES: EnglishFirst = { en: "None", de: "Ohne", zh: "不显示", hi: "बिना नाम", es: "Sin nombres", ar: "بدون أسماء", ru: "Без названий" };

/** What „Ohne“ does, its tooltip. */
const NO_DAY_NAMES_TIP: EnglishFirst = {
  en: "No weekday names on the nights",
  de: "Keine Wochentage an den Nächten",
  zh: "夜晚上不显示星期",
  hi: "रातों पर दिनों के नाम नहीं",
  es: "Sin días de la semana en las noches",
  ar: "بدون أسماء أيام الأسبوع على الليالي",
  ru: "Без дней недели у ночей",
};

/** „Beginnt“: the day a Countdown's waiting begins. */
const STARTS: EnglishFirst = { en: "Starts", de: "Beginnt", zh: "开始", hi: "शुरुआत", es: "Empieza", ar: "يبدأ", ru: "Начало" };

/**
 * When a Countdown on a week or a month begins (user request, 6 December 2026: „ab welchen wochentag es anfängt“, „ab
 * wann es losgeht. default ist auch ab heute“): a week picks today or one of the six weekdays after it, a month any
 * date from today on. It keeps its nights, so the big day moves along (`withWaitStart`).
 */
function WaitStart({ plan, onChange }: { plan: Plan; onChange: (plan: Plan) => void }) {
  const t = useT();
  const today = new Date();
  const chosen = startKey(plan, today);
  const names = t(dayNamesIn(undefined));
  const pick = (key: string) => onChange(withWaitStart(plan, key, new Date()));
  return (
    <span className="rw-opt-group">
      <span className="rw-opt-name">{t(STARTS)}</span>
      {waitOf(plan) === "week" ? (
        <Segments<string>
          label={t(STARTS)}
          selected={chosen}
          items={Array.from({ length: 7 }, (_, i) => {
            const d = daysLater(today, i);
            return { id: dayKey(d), label: i === 0 ? t(TODAY) : names[weekday(d)] };
          })}
          onPick={pick}
        />
      ) : (
        <input
          className="rw-big-day-date"
          type="date"
          aria-label={t(STARTS)}
          value={chosen}
          min={dayKey(today)}
          onChange={(e) => e.target.value && pick(e.target.value)}
        />
      )}
    </span>
  );
}

/**
 * Right under a week's sheet, where its day names stand: short („Mo“) or whole („Montag“), each button written the way
 * it will look (user request, 2 December 2026: chosen WYSIWYG below the week).
 */
function DayNamesChoice({
  way,
  onPick,
  none = false,
}: {
  way: DayNames | "none" | undefined;
  onPick: (way: DayNames | "none") => void;
  /** A Countdown's week may show no day names at all: „Ohne“ first. */
  none?: boolean;
}) {
  const t = useT();
  const chosen = way ?? "short";
  return (
    <div
      className="rw-daynames"
      role="group"
      aria-label={t({
        de: "Wochentage",
        en: "Weekdays",
        zh: "星期名称",
        hi: "दिनों के नाम",
        es: "Días de la semana",
        ar: "أيام الأسبوع",
        ru: "Дни недели",
      })}
    >
      {none && (
        <button type="button" className="rw-daynames-way" aria-pressed={chosen === "none"} title={t(NO_DAY_NAMES_TIP)} onClick={() => onPick("none")}>
          <span className="choice-label">{t(NO_DAY_NAMES)}</span>
        </button>
      )}
      {DAY_NAME_WAYS.map(({ id, tip }) => {
        const names = t(dayNamesIn(id));
        return (
          <button key={id} type="button" className="rw-daynames-way" aria-pressed={chosen === id} title={t(tip)} onClick={() => onPick(id)}>
            <span className="choice-label">{`${names[0]} · ${names[1]} · ${names[2]} …`}</span>
          </button>
        );
      })}
    </div>
  );
}
