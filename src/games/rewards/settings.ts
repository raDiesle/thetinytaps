import { type Board, boardFromTemplate, type StarLog } from "./board";
import { type ChartType, TEMPLATES } from "./catalog";
import type { PhotoFormat } from "./photo";
import type { PosterOptions } from "./poster";

/** How a chart is made at home (T-31): its cards cut out and moved with Velcro, or all fixed on one sheet or poster. */
export type PrintWay = "cards" | "fixed";

/** What the chart itself goes on (user request, 3 December 2026: chosen as a step of its own): A4 at home or a photo poster. */
export type PrintMedium = "a4" | "poster";

/** What a chart's cards to cut out (or a board's stars) go on: plain A4 at home or photo prints from a shop. */
export type CardsMedium = "a4" | "photo";

/** How the child marks a printed step of the day as done: a sticker in its ring, or the ring crossed or coloured with a pen. */
export type TickWay = "sticker" | "pen";

/** What shows on a printed Jetzt – Dann what is up or done: the arrow, the „Jetzt“ field, or rings for stickers or a pen. */
export type NowMark = "arrow" | "field" | TickWay;

/** Rings per card where none were chosen: a week of Kita days. */
export const TICK_FIELDS = 5;

/** The most rings per card: a whole week, in two rows still big enough for a sticker. */
export const MAX_TICK_FIELDS = 7;

/**
 * What the grown-up will use with the printed chart, picked from the print step's tiles (user request, 7 December 2026:
 * „man kann aktiv auswählen … für welche Variante man sich entscheidet“): stickers, crosses with a whiteboard marker,
 * the paper arrow, Velcro dots. The guide step after it (`PrintGuide`) follows what is picked.
 */
export type PrintExtra = "stickers" | "crosses" | "arrow" | "velcro";

/**
 * The size of a picture card on a photo print, picked beside the photo size (same request: „biete mehrere Größen an“;
 * „Sehr groß“ added on asking again, 7 December 2026).
 */
export type CardSize = "small" | "medium" | "large" | "xlarge";

/** The ideas picked where none were picked yet: stickers (or crosses where a pen marks), the arrow and Velcro where they exist. */
export const defaultExtras = ({ cards, arrow, pen }: { cards: boolean; arrow: boolean; pen?: boolean }): PrintExtra[] => [
  pen ? "crosses" : "stickers",
  ...(arrow ? (["arrow"] as const) : []),
  ...(cards ? (["velcro"] as const) : []),
];

/**
 * Stickers and crosses mark the same fields, so exactly one of them is picked (user request, 7 December 2026: „die
 * Optionen unter ‚Fotoservice prüfen‘ sind entweder oder“): ideas saved with both keep the stickers, ideas saved with
 * neither get the one the chart's ticks name; the arrow and Velcro stay as picked.
 */
export const withOneMark = (extras: PrintExtra[], pen?: boolean): PrintExtra[] => {
  const rest = extras.filter((e) => e !== "stickers" && e !== "crosses");
  const mark: PrintExtra = extras.includes("stickers") ? "stickers" : extras.includes("crosses") ? "crosses" : pen ? "crosses" : "stickers";
  return [mark, ...rest];
};

/** How the board is printed. */
export interface PrintOptions {
  /** "auto": landscape for most boards, portrait for a day board with one or two tasks. */
  orientation: "auto" | "landscape" | "portrait";
  /** In colour, or black and white to save ink. */
  color: boolean;
  /** Fields show the mark's outline to colour in, instead of an empty circle for a sticker. */
  colorIn: boolean;
  /** A second page of marks to cut out and stick on. */
  stickers: boolean;
  /** A page of the board's tasks and reward as picture cards to cut out, for a Velcro board (T-20); missing in older options. */
  cards?: boolean;
  /** A month board prints next month's calendar instead of this one's (printed near the month's end). */
  nextMonth: boolean;
  /** The photo size the stars are laid out on; missing in options saved before photo prints. */
  photo?: PhotoFormat["id"];
  /** How the board is made at home (T-31); missing: as `boardWay` tells from the older choices. */
  way?: PrintWay;
  /** What the board goes on; missing: A4. */
  medium?: PrintMedium;
  /** What the stars to stick on go on, on the way with cards; missing: A4. */
  cardsOn?: CardsMedium;
  /** The photo poster's size, margin and companion (T-32). */
  poster?: PosterOptions;
  /** What is used with the chart, picked at the print step; missing: `defaultExtras`. */
  extras?: PrintExtra[];
  /** The task cards' size on a photo print; missing: medium. */
  cardSize?: CardSize;
}

export interface RewardsSettings {
  boards: Board[];
  /** Id of the board shown. */
  current: string;
  print: PrintOptions;
}

/**
 * The board that older versions showed before anything was saved (a week of brushing teeth, fixed id): no longer made,
 * a first visit starts with the wizard, but kept where it already has stars, so they are never lost.
 */
const OLD_FIRST: Board = { ...boardFromTemplate(TEMPLATES[0]), id: "erste", theme: "meer", frame: undefined, ground: undefined };

/** No board yet: the page opens with the wizard until one is made. */
export const DEFAULT_REWARDS_SETTINGS: RewardsSettings = {
  boards: [],
  current: "",
  print: { orientation: "auto", color: true, colorIn: false, stickers: false, cards: false, nextMonth: false },
};

/** The defaults on this device: none, or the old first board while its stars are kept and nothing was saved over it. */
export const rewardsDefaults = (log: StarLog): RewardsSettings =>
  log[OLD_FIRST.id] ? { ...DEFAULT_REWARDS_SETTINGS, boards: [OLD_FIRST], current: OLD_FIRST.id } : DEFAULT_REWARDS_SETTINGS;

export const REWARDS_SETTINGS_KEY = "tinytaps.rewards.v1";

/** The stars, apart from the boards so editing a board never touches them. */
export const REWARDS_STARS_KEY = "tinytaps.rewards.stars.v1";

export const NO_STARS: StarLog = {};

/**
 * What the page opens on for the kind its address asks for (`/belohnungstafel/` a board, `/tagesplan/` a plan): that
 * kind's chart where one is made; else, where only the other kind is, that other chart behind the wizard opened on the
 * asked kind (`wizard`), so the Belohnungstafel's book never just shows a plan (user feedback, November 2026);
 * with nothing made, the wizard alone.
 */
export function pageStart(wanted: ChartType, made: { board: boolean; plan: boolean }): { type: ChartType; wizard: boolean } {
  if (!made.board && !made.plan) return { type: wanted, wizard: true };
  if (made[wanted]) return { type: wanted, wizard: false };
  return { type: wanted === "board" ? "plan" : "board", wizard: true };
}
