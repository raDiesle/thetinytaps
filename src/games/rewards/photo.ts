// Cards as photo prints („Fotoabzug“): the pictures of a plan or the board's stars, laid out on a photo format that
// every drugstore, photo kiosk and online shop prints (in other countries the same sizes in inches), saved as JPG.
// Photo paper is firm and wipeable, so the cards need no laminating before they get their Velcro dots.
// Pure layout here; drawing on a canvas is in PhotoPrint.tsx.

/** A photo format to order, in millimetres, portrait. */
export interface PhotoFormat {
  id: "9x13" | "10x15" | "13x18" | "15x20" | "20x30";
  /** How shops name it („10 × 15“). */
  label: string;
  /** The same size in inches, as shops abroad name it. */
  inches: string;
  /** The exact inch size: 10 × 15 cm is printed as 4 × 6″ almost everywhere, so the picture has that shape. */
  width: number;
  height: number;
}

/**
 * The formats offered, smallest first (user request, 7 December 2026: „biete mehr Größen an“ – 9 × 13 and 15 × 20
 * joined the three every shop has); 10 × 15, the cheapest and most common, is the default (`DEFAULT_PHOTO`).
 */
export const PHOTO_FORMATS: PhotoFormat[] = [
  { id: "9x13", label: "9 × 13 cm", inches: "3.5 × 5″", width: 88.9, height: 127 },
  { id: "10x15", label: "10 × 15 cm", inches: "4 × 6″", width: 101.6, height: 152.4 },
  { id: "13x18", label: "13 × 18 cm", inches: "5 × 7″", width: 127, height: 177.8 },
  { id: "15x20", label: "15 × 20 cm", inches: "6 × 8″", width: 152.4, height: 203.2 },
  { id: "20x30", label: "20 × 30 cm", inches: "8 × 12″", width: 203.2, height: 304.8 },
];

/** The photo size a chart starts with: the cheapest every shop prints. */
export const DEFAULT_PHOTO: PhotoFormat["id"] = "10x15";

/** A format by id; an unknown or missing one (saved before photo prints existed) is the default, 10 × 15. */
export const photoFormat = (id: string | undefined): PhotoFormat =>
  PHOTO_FORMATS.find((f) => f.id === id) ?? PHOTO_FORMATS.find((f) => f.id === DEFAULT_PHOTO) ?? PHOTO_FORMATS[0];

/** Dots per inch of the saved picture: what photo printers print. */
export const PHOTO_DPI = 300;

/**
 * How far inside each card's edge everything that matters stays: the cards reach the photo's edges (nothing to cut
 * there) and touch each other (one cut parts two cards), so a photo printer trimming a millimetre at the edge or a cut
 * a millimetre off takes only the card's own coloured rim, never its frame or picture.
 */
export const PHOTO_SAFE_MM = 3;

/** The preferred least card for a plan's pictures: big enough to grab and for a 20 mm Velcro dot on its back. */
export const MIN_CARD_MM = 45;
/**
 * How small a plan's card may get when that saves a whole photo (user decision, 7 December 2026: seven cards on two
 * photos left one card alone on the second): a 20 mm Velcro dot still fits with room round it.
 */
export const LEAST_CARD_MM = 38;
/** The smallest star to stick on a board: a 20 mm Velcro dot still fits. */
export const MIN_STAR_MM = 30;
/** A card is never more than this much longer than wide, or it reads as a strip. */
export const MAX_CARD_STRETCH = 1.5;

/** Where the cards lie on one photo: a grid of cells filling the whole photo, edge to edge, cut apart along the cells' edges. */
export interface PhotoLayout {
  cols: number;
  rows: number;
  /** A cell's width and height, in millimetres. */
  w: number;
  h: number;
  /**
   * The cards lie turned by a quarter on the photo, as more of them fit that way (`placeLayout`): each is drawn upright
   * in a cell `h` wide and `w` high, turned.
   */
  turned?: boolean;
}

/** A card's width and height in millimetres, as it stands on the sheet. */
export interface CardMm {
  w: number;
  h: number;
}

/** Whether a card fits on the photo at all, upright or turned. */
export const fitsOn = (format: PhotoFormat, card: CardMm) =>
  (card.w <= format.width && card.h <= format.height) || (card.h <= format.width && card.w <= format.height);

/** The photo size asked for where the cards fit on it, else the first that holds them (the biggest where none does). */
export function photoFormatFor(id: string | undefined, card?: CardMm): PhotoFormat {
  const asked = photoFormat(id);
  if (!card || fitsOn(asked, card)) return asked;
  return PHOTO_FORMATS.find((f) => fitsOn(f, card)) ?? PHOTO_FORMATS[PHOTO_FORMATS.length - 1];
}

/**
 * The grid of cards of exactly the size of their places on the sheet (user request, 7 December 2026: „die Größe der
 * Bildkarten muss genau auf die Größe der Platzhalter passen“): from the photo's top left corner, upright or turned,
 * whichever puts more on one photo (upright where both put as many). Where not even one fits, one card as big as the
 * photo allows, in its shape.
 */
export function placeLayout(format: PhotoFormat, card: CardMm): PhotoLayout {
  // A hair of slack: a card measured to the tenth of a millimetre as long as the photo still fits on it.
  const grid = (w: number, h: number, turned: boolean): PhotoLayout => ({
    cols: Math.floor((format.width + 0.05) / w),
    rows: Math.floor((format.height + 0.05) / h),
    w,
    h,
    ...(turned ? { turned } : {}),
  });
  const upright = grid(card.w, card.h, false);
  const turned = grid(card.h, card.w, true);
  const best = turned.cols * turned.rows > upright.cols * upright.rows ? turned : upright;
  if (best.cols * best.rows > 0) return best;
  const scale = Math.min(format.width / card.w, format.height / card.h);
  return { cols: 1, rows: 1, w: card.w * scale, h: card.h * scale };
}

/** Every grid on the photo whose cells are at least `least` mm on their shorter side and not too stretched. */
function gridsOn(format: PhotoFormat, least: number): PhotoLayout[] {
  const grids: PhotoLayout[] = [];
  for (let cols = 1; format.width / cols >= least; cols++) {
    for (let rows = 1; format.height / rows >= least; rows++) {
      const w = format.width / cols;
      const h = format.height / rows;
      if (Math.max(w, h) / Math.min(w, h) <= MAX_CARD_STRETCH) grids.push({ cols, rows, w, h });
    }
  }
  return grids;
}

/** The shorter side of a cell. */
const short = (l: PhotoLayout) => Math.min(l.w, l.h);

/**
 * The cards' grid on one photo. As many cards of at least `min` mm as fit; and where `count` cards would then need a
 * photo more than smaller cards of at least `least` mm would, those smaller cards – on as few photos as can be, as big
 * as they can be there. Never a second photo for a lone card that fits on the first.
 */
export function photoLayout(format: PhotoFormat, min: number, count?: number, least = min): PhotoLayout {
  const whole: PhotoLayout = { cols: 1, rows: 1, w: format.width, h: format.height };
  const most = (grids: PhotoLayout[]) =>
    grids.reduce((best, g) => (g.cols * g.rows > best.cols * best.rows || (g.cols * g.rows === best.cols * best.rows && short(g) > short(best)) ? g : best));
  // A card too big for any grid on this photo is the whole photo, one card on it.
  const all = gridsOn(format, min);
  const standard = all.length > 0 ? most(all) : whole;
  if (count === undefined) return standard;
  const photos = (g: PhotoLayout) => Math.ceil(Math.max(1, count) / (g.cols * g.rows));
  const fewer = gridsOn(format, least).filter((g) => photos(g) < photos(standard));
  if (fewer.length === 0) return standard;
  return fewer.reduce((best, g) => (photos(g) < photos(best) || (photos(g) === photos(best) && short(g) > short(best)) ? g : best));
}

/** A card's size for grown-ups, in centimetres, as it stands on the sheet: one number for a square card, „5.1 × 3.8“ otherwise. */
export function cardCm(layout: PhotoLayout, locale: string): string {
  const cm = (mm: number) => (mm / 10).toLocaleString(locale, { maximumFractionDigits: 1 });
  const [w, h] = layout.turned ? [layout.h, layout.w] : [layout.w, layout.h];
  return Math.abs(w - h) < 1 ? cm(short(layout)) : `${cm(w)} × ${cm(h)}`;
}

/** The cards split into photos of `perPhoto` each; at least one photo, even an empty one. */
export function photoSheets<T>(cards: T[], perPhoto: number): T[][] {
  if (cards.length === 0) return [[]];
  return Array.from({ length: Math.ceil(cards.length / perPhoto) }, (_, i) => cards.slice(i * perPhoto, (i + 1) * perPhoto));
}

/** Pixels of a length in millimetres at `PHOTO_DPI`. */
export const photoPx = (mm: number) => Math.round((mm / 25.4) * PHOTO_DPI);
