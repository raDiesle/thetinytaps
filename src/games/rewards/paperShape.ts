import { layoutSize, type PosterFormat, type PosterOptions, posterFormat } from "./poster";

/** A4 in millimetres. */
export const A4 = { long: 297, short: 210 };

/**
 * The paper a chart's sheet is printed on, as one shape for everything that shows it: the editor, „Druckansicht“,
 * „Stil“, the wizard's previews and the print itself set out the cards by the same numbers, so what is made looks as it
 * will be printed (user request, 17 December 2026: „für den Druck das gleiche zu bekommen“ – until then the editor set
 * them out for the screen, and seven cards in one row there came in three rows on an upright poster).
 */
export interface PaperShape {
  /** The sheet's own box in millimetres: an A4 page less its white margins, or its part of a poster. */
  width: number;
  height: number;
  /** Width / height of the room its cards have, less the heading: what the sheets set them out by (`aspect`). */
  aspect: number;
}

/** The paper of a chart being made, and how its cards are printed there. */
export interface ChartPaper extends PaperShape {
  /** A plan's empty rings under each card (`PlanLook.fields`), picked in the print step: they make its cards taller. */
  fields?: number;
  /** Every card is printed in its place, also where the plan kept a „Jetzt“ field from before (`fixedPlan`). */
  fixed?: boolean;
}

/** The white margin round an A4 page's sheet (`.rw-page`'s padding). */
const A4_MARGIN_MM = 10;

/** The strip above a Jetzt – Dann's sheet that holds its arrow to cut out (`.pl-arrow-page` in `planner.css`). */
const ARROW_STRIP_MM = 22;

/** The room between two charts on one poster, in the layout's millimetres (`.rw-poster-sheets`' gap). */
export const COMPANION_GAP = 6;

/** Room for the heading (and a board's goal), in millimetres: a plan on A4 less than a board, a poster alike for both. */
const HEAD_MM = { plan: 20, board: 40, poster: 40 };

const shapeOf = (width: number, height: number, head: number): PaperShape => ({ width, height, aspect: width / Math.max(20, height - head) });

/** An A4 page's width and height. */
export const a4Size = (orientation: "landscape" | "portrait") =>
  orientation === "landscape" ? { width: A4.long, height: A4.short } : { width: A4.short, height: A4.long };

/** A chart's sheet on an A4 page; `arrow`: with the strip for its paper arrow above it. */
export function a4Paper(kind: "plan" | "board", orientation: "landscape" | "portrait", arrow = false): PaperShape {
  const { width, height } = a4Size(orientation);
  return shapeOf(width - 2 * A4_MARGIN_MM, height - 2 * A4_MARGIN_MM - (arrow ? ARROW_STRIP_MM : 0), HEAD_MM[kind]);
}

/** The other chart sharing the poster, among those there are: only a size big enough for two takes one (T-39). */
export const companionOn = <C extends { id: string }>(format: PosterFormat, options: PosterOptions, others: readonly C[]): C | undefined =>
  format.companion ? others.find((c) => c.id === options.companion) : undefined;

/** How the poster is turned: lying unless the grown-up stood it up; two charts stand one over the other, so it stands. */
export const posterTurn = (options: PosterOptions, shared: boolean): "landscape" | "portrait" => (shared ? "portrait" : (options.turn ?? "landscape"));

/** A chart's sheet on the poster of `format`, or its half where another chart shares it. */
export function posterPaper(format: PosterFormat, options: PosterOptions, shared = false): PaperShape {
  const { width, height } = layoutSize(format, posterTurn(options, shared));
  return shapeOf(width, shared ? (height - COMPANION_GAP) / 2 : height, HEAD_MM.poster);
}

/** A chart's sheet on the poster chosen among the sizes it may have. */
export function chosenPosterPaper(formats: PosterFormat[], options: PosterOptions, others: readonly { id: string }[]): PaperShape {
  const format = posterFormat(formats, options);
  return posterPaper(format, options, !!companionOn(format, options, others));
}
