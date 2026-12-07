// The whole chart as one photo poster („Fotoposter“, T-32): a JPG in the exact shape of a poster size every drugstore
// and photo service prints on photo paper, so the chart hangs firm and wipeable like a bought one. The formats offered
// depend on the chart (T-35: a panorama for a day in one row, T-36: a square for a Countdown and a collecting way) and
// on the country (centimetres or inches), and the grown-up may type an own size. The sheet fills the poster to its
// edges: no margin, no trim line (user request, 7 December 2026: „kein klassisches Druckprojekt“).
// Pure layout and arithmetic here; the drawing is in PosterPrint.tsx.

/** The shape a poster has: the usual 2 : 3 and 3 : 4, a long panorama, or a square. */
export type PosterShape = "standard" | "panorama" | "square";

/** How a country's photo services measure posters: centimetres, or inches in the United States and Canada. */
export type PosterUnit = "cm" | "in";

/** What a size is good for, said under the size choice (`FORMAT_USE` in PosterPrint.tsx). */
export type PosterUse = "small" | "standard" | "medium" | "large" | "wall" | "row" | "rows" | "square" | "custom";

/** A poster size to order, its short and long side in millimetres. */
export interface PosterFormat {
  /** „30x40“, „11x14in“, or „custom“ for the grown-up's own size. */
  id: string;
  /** How shops write it, without the unit („30 × 40“, „11 × 14“). */
  name: string;
  unit: PosterUnit;
  short: number;
  long: number;
  /** Dots per inch of the saved JPG: above what photo services ask for, below what old phones' canvases can hold. */
  dpi: number;
  shape: PosterShape;
  use: PosterUse;
  /** The size a new chart starts with in its country's set. */
  first?: true;
  /** The big size with room for a second chart (T-39). */
  companion?: true;
}

const IN = 25.4;

/**
 * Every poster size offered in centimetres, smallest first in each shape (user request, 7 December 2026: „biete mehr
 * Größen an“ – 30 × 45 and 50 × 70 joined). 50 × 70 is drawn at 110 dpi, so an old phone's canvas still holds it; the
 * pixels stay above what photo services recommend at least (2, 3 and 4 MP).
 */
export const POSTER_FORMATS: PosterFormat[] = [
  { id: "20x30", name: "20 × 30", unit: "cm", short: 200, long: 300, dpi: 200, shape: "standard", use: "small" },
  { id: "30x40", name: "30 × 40", unit: "cm", short: 300, long: 400, dpi: 180, shape: "standard", use: "standard", first: true },
  { id: "30x45", name: "30 × 45", unit: "cm", short: 300, long: 450, dpi: 160, shape: "standard", use: "medium" },
  { id: "40x60", name: "40 × 60", unit: "cm", short: 400, long: 600, dpi: 150, shape: "standard", use: "large", companion: true },
  { id: "50x70", name: "50 × 70", unit: "cm", short: 500, long: 700, dpi: 110, shape: "standard", use: "wall" },
  { id: "30x90", name: "30 × 90", unit: "cm", short: 300, long: 900, dpi: 150, shape: "panorama", use: "row" },
  { id: "40x120", name: "40 × 120", unit: "cm", short: 400, long: 1200, dpi: 120, shape: "panorama", use: "rows" },
  { id: "30x30", name: "30 × 30", unit: "cm", short: 300, long: 300, dpi: 180, shape: "square", use: "square" },
];

/**
 * The same choice where photo services sell posters in inches (user request, 7 December 2026: „ggf. weichen die
 * formate bzw größenangaben je land ab“): the sizes they actually list, which keep their own shapes (8 × 10 is 4 : 5).
 */
export const INCH_FORMATS: PosterFormat[] = [
  { id: "8x10in", name: "8 × 10", unit: "in", short: 8 * IN, long: 10 * IN, dpi: 200, shape: "standard", use: "small" },
  { id: "11x14in", name: "11 × 14", unit: "in", short: 11 * IN, long: 14 * IN, dpi: 180, shape: "standard", use: "standard", first: true },
  { id: "12x18in", name: "12 × 18", unit: "in", short: 12 * IN, long: 18 * IN, dpi: 160, shape: "standard", use: "medium" },
  { id: "18x24in", name: "18 × 24", unit: "in", short: 18 * IN, long: 24 * IN, dpi: 150, shape: "standard", use: "large", companion: true },
  { id: "24x36in", name: "24 × 36", unit: "in", short: 24 * IN, long: 36 * IN, dpi: 110, shape: "standard", use: "wall" },
  { id: "12x36in", name: "12 × 36", unit: "in", short: 12 * IN, long: 36 * IN, dpi: 150, shape: "panorama", use: "row" },
  { id: "20x60in", name: "20 × 60", unit: "in", short: 20 * IN, long: 60 * IN, dpi: 110, shape: "panorama", use: "rows" },
  { id: "12x12in", name: "12 × 12", unit: "in", short: 12 * IN, long: 12 * IN, dpi: 180, shape: "square", use: "square" },
];

/** Countries whose photo services sell posters in inches. */
const INCH_REGIONS = new Set(["US", "CA"]);

/**
 * How the visitor's photo services measure: the first browser language naming a country decides („en-US“ inches,
 * „en-GB“ or „de-DE“ centimetres); with none, English is read as American, every other language in centimetres.
 */
export function posterUnit(browserLanguages: readonly string[], appLanguage: string): PosterUnit {
  for (const tag of browserLanguages) {
    const region = tag.split(/[-_]/)[1]?.toUpperCase();
    if (region) return INCH_REGIONS.has(region) ? "in" : "cm";
  }
  return appLanguage === "en" ? "in" : "cm";
}

/** The id of the grown-up's own size. */
export const CUSTOM_POSTER = "custom";

/** An own size stays between a postcard and a big wall poster (in millimetres, either side). */
export const CUSTOM_MM = { min: 100, max: 1500 };

/** The most pixels a canvas may hold on an old phone (iOS Safari's limit is 16.7 MP); every format stays under it. */
export const MAX_CANVAS_PIXELS = 16_000_000;

/** The grown-up's own poster size: a standard poster that can be turned, a square where both sides are equal. */
export function customFormat(sides: { short: number; long: number }, unit: PosterUnit): PosterFormat {
  const clamp = (mm: number) => Math.min(CUSTOM_MM.max, Math.max(CUSTOM_MM.min, Number.isFinite(mm) ? mm : 300));
  const [short, long] = [clamp(sides.short), clamp(sides.long)].sort((a, b) => a - b);
  // As sharp as the canvas allows, never more than a small poster gets.
  const dpi = Math.min(200, Math.floor(Math.sqrt((MAX_CANVAS_PIXELS * 0.95) / ((short / IN) * (long / IN)))));
  const shown = (mm: number) => String(Math.round((mm / (unit === "in" ? IN : 10)) * 10) / 10);
  return {
    id: CUSTOM_POSTER,
    name: `${shown(short)} × ${shown(long)}`,
    unit,
    short,
    long,
    dpi,
    shape: short === long ? "square" : "standard",
    use: "custom",
  };
}

/** What a chart is, as far as the poster sizes are concerned. */
export interface PosterChart {
  /** A board of stars or a plan of picture cards. */
  kind: "board" | "plan";
  /** The board's kind („collect“) or the plan's view („day“, „countdown“). */
  view: string;
  /** How many lines of times of day the day has (1 a whole day or one time of day, up to 3); boards have 1. */
  parts: number;
  /** The most cards in one part of the day (a plan's day), 0 where it doesn't apply. */
  cards: number;
}

/** A plan of the day reads from left to right like a way: from five to ten cards in a row a panorama fits it (T-35). */
export const PANORAMA_CARDS = { min: 5, max: 10 };

/**
 * The sizes offered for a chart in the country's unit: the usual three always; a panorama for a day plan in one row of
 * five to ten cards, or morning and evening as two rows; a square for a Countdown and a collecting board, whose way has
 * no rows and columns (T-36).
 */
export function posterFormatsFor(chart: PosterChart, unit: PosterUnit = "cm"): PosterFormat[] {
  const day = chart.kind === "plan" && chart.view === "day" && chart.cards >= (chart.parts === 1 ? PANORAMA_CARDS.min : 3) && chart.cards <= PANORAMA_CARDS.max;
  const square = (chart.kind === "plan" && chart.view === "countdown") || (chart.kind === "board" && chart.view === "collect");
  return (unit === "in" ? INCH_FORMATS : POSTER_FORMATS).filter(
    (f) =>
      f.shape === "standard" ||
      (f.shape === "panorama" && day && (f.use === "row" ? chart.parts === 1 : chart.parts === 2)) ||
      (f.shape === "square" && square),
  );
}

/** A format by id among those offered, or the own size; an unknown or missing one is the set's first (30 × 40, 11 × 14). */
export function posterFormat(formats: PosterFormat[], options: PosterOptions): PosterFormat {
  const unit = formats[0]?.unit ?? "cm";
  if (options.poster === CUSTOM_POSTER) return customFormat(options.custom ?? { short: 300, long: 400 }, unit);
  return formats.find((f) => f.id === options.poster) ?? formats.find((f) => f.first) ?? formats[0];
}

/** Width and height of a poster in millimetres: a panorama always lies, a square has no side, the others follow the chart. */
export function posterSize(format: PosterFormat, orientation: "landscape" | "portrait"): { width: number; height: number } {
  const landscape = format.shape === "panorama" || (format.shape === "standard" && orientation === "landscape");
  return landscape ? { width: format.long, height: format.short } : { width: format.short, height: format.long };
}

/** Pixels of a length in millimetres at a format's dots per inch. */
export const posterPx = (mm: number, dpi: number) => Math.round((mm / 25.4) * dpi);

/**
 * The sheet is laid out at the size of an A4 page's short side (210 mm) and drawn bigger onto the canvas: its words,
 * rings and pictures keep the proportions they have on A4, which were chosen to read well from a child's height.
 */
export const LAYOUT_SHORT_MM = 210;

/** The poster's box in layout millimetres: its short side 210, its long side in the poster's own proportion. */
export function layoutSize(format: PosterFormat, orientation: "landscape" | "portrait"): { width: number; height: number } {
  const real = posterSize(format, orientation);
  const scale = LAYOUT_SHORT_MM / Math.min(real.width, real.height);
  return { width: real.width * scale, height: real.height * scale };
}

/**
 * Dots per inch a picture of `px` pixels across has where it is printed `mm` millimetres wide. Below `SHARP_DPI` a
 * photo printed at arm's length looks soft (photo services warn at about 100).
 */
export const effectiveDpi = (px: number, mm: number) => (mm <= 0 ? Number.POSITIVE_INFINITY : px / (mm / 25.4));

/** A picture on a poster is sharp enough from here on: posters are seen from a step away, not held like a photo. */
export const SHARP_DPI = 100;

/** A picture on the poster as measured: its pixels and the share of the poster's width it takes. */
export interface PosterPicture {
  px: number;
  /** Its printed width over the poster's width, 0 to 1. */
  share: number;
  /** The child's own photo (T-30), named in the warning; else a picture of the chart. */
  photo: boolean;
}

/** The picture printed least sharp on a format (lowest dpi), or none where every one is sharp enough. */
export function blurriest(pictures: PosterPicture[], format: PosterFormat, orientation: "landscape" | "portrait"): PosterPicture | undefined {
  const { width } = posterSize(format, orientation);
  const dpi = (p: PosterPicture) => effectiveDpi(p.px, p.share * width);
  const worst = [...pictures].sort((a, b) => dpi(a) - dpi(b))[0];
  return worst && dpi(worst) < SHARP_DPI ? worst : undefined;
}

/**
 * The largest of the offered formats of the same shape in which every picture stays sharp (T-37), measured by the share
 * of the width each takes on the format shown (the same shape keeps the shares); none where even the smallest is soft.
 */
export function largestSharp(
  pictures: PosterPicture[],
  formats: PosterFormat[],
  shown: PosterFormat,
  orientation: "landscape" | "portrait",
): PosterFormat | undefined {
  return formats
    .filter((f) => f.shape === shown.shape)
    .sort((a, b) => b.long * b.short - a.long * a.short)
    .find((f) => !blurriest(pictures, f, orientation));
}

/** What the grown-up chose for the poster, saved with the print options. */
export interface PosterOptions {
  /** The poster size by id, or `CUSTOM_POSTER`; missing: the set's first. */
  poster?: string;
  /** The own size's sides in millimetres (`CUSTOM_POSTER`). */
  custom?: { short: number; long: number };
  /** Another chart printed under or over this one on the big size (T-39), by its id; missing: this chart alone. */
  companion?: string;
  /**
   * Whether a standard poster stands or lies (user request, 1 December 2026: „Hoch“ or „Quer“ chosen on the poster
   * itself); missing: lying (user request, 7 December 2026: „Quer“ first and the default). Two charts on one poster
   * always stand, a panorama always lies, a square is both.
   */
  turn?: "landscape" | "portrait";
}
