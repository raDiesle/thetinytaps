// An own photo made ready for a chart (user request, 1 December 2026): cut to the card's shape in the browser, set in a
// frame, with a few words and a small sticker on it if the grown-up likes. The photo poster, the A4 sheet, the cut-out
// cards and the photo prints all draw the finished picture as it is, so the edit is drawn once onto a canvas and kept
// as a picture of its own (`PhotoEditor.tsx`); the recipe that made it is kept beside it, so the edit can be opened
// again from the untouched original. The originals stay in the browser as „Meine Fotos“, ready for the next chart
// without uploading them again. Pure data and arithmetic here, nothing that touches the page.

import { readStored, writeStored } from "@/lib/storage";

/** The shapes a photo can be cut to: a card's and a sign's square, or the child's photo standing or lying. */
export type PhotoShape = "square" | "portrait" | "landscape";

/** Width / height of each shape; the child's photo frame takes 3 : 4 to 4 : 3 (`FRAME_RATIOS`), so these fit it. */
export const SHAPE_RATIO: Record<PhotoShape, number> = { square: 1, portrait: 4 / 5, landscape: 5 / 4 };

/** The longest side of a finished photo: a card about 7 cm wide on a 40 × 60 poster still prints at over 300 dpi. */
export const EDITED_LONG_SIDE = 1200;

/** The longest side an original is kept with in „Meine Fotos“: room to zoom in on a part and still be sharp on the biggest poster. */
export const LIBRARY_MAX_SIDE = 3000;

/** How far the grown-up may zoom into a photo: four times its cover size. */
export const MAX_ZOOM = 4;

/** Where the cut lies in the photo: its middle as a share of the photo's width and height, and how far it is zoomed in. */
export interface PhotoCrop {
  /** The cut's middle across, 0 (left edge) to 1. */
  x: number;
  /** The cut's middle down, 0 (top) to 1. */
  y: number;
  /** 1: the biggest cut of the shape that fits the photo; up to `MAX_ZOOM`. */
  zoom: number;
}

/** A photo's own cut before anything is moved: its middle, as big as it fits. */
export const CENTRED: PhotoCrop = { x: 0.5, y: 0.5, zoom: 1 };

/** A rectangle in the photo's pixels. */
export interface Rect {
  sx: number;
  sy: number;
  sw: number;
  sh: number;
}

/** A zoom kept between 1 and `MAX_ZOOM` (a broken saved value is 1). */
const zoomOf = (zoom: number) => (Number.isFinite(zoom) ? Math.min(MAX_ZOOM, Math.max(1, zoom)) : 1);

/**
 * The part of a `width` × `height` photo a cut of `aspect` (width / height) shows: as big as the shape fits at zoom 1,
 * smaller as it zooms, its middle moved only as far as the cut stays inside the photo.
 */
export function cropRect(width: number, height: number, aspect: number, crop: PhotoCrop): Rect {
  const zoom = zoomOf(crop.zoom);
  const cover = width / height > aspect ? { sw: height * aspect, sh: height } : { sw: width, sh: width / aspect };
  const sw = cover.sw / zoom;
  const sh = cover.sh / zoom;
  const cx = Math.min(width - sw / 2, Math.max(sw / 2, (Number.isFinite(crop.x) ? crop.x : 0.5) * width));
  const cy = Math.min(height - sh / 2, Math.max(sh / 2, (Number.isFinite(crop.y) ? crop.y : 0.5) * height));
  return { sx: cx - sw / 2, sy: cy - sh / 2, sw, sh };
}

/** The cut as it really lies: its middle moved back inside the photo where a zoom or a drag took it past an edge. */
export function clampCrop(width: number, height: number, aspect: number, crop: PhotoCrop): PhotoCrop {
  const r = cropRect(width, height, aspect, crop);
  return { x: (r.sx + r.sw / 2) / width, y: (r.sy + r.sh / 2) / height, zoom: zoomOf(crop.zoom) };
}

/**
 * The cut after a finger or mouse moved the photo by `dx`, `dy` pixels in a window `view` pixels wide: the picture
 * follows the finger, so the cut moves the other way, by as many of the photo's pixels as the window shows per pixel.
 */
export function movedCrop(width: number, height: number, aspect: number, crop: PhotoCrop, dx: number, dy: number, view: number): PhotoCrop {
  const r = cropRect(width, height, aspect, crop);
  const scale = r.sw / Math.max(1, view);
  return clampCrop(width, height, aspect, { ...crop, x: (r.sx + r.sw / 2 - dx * scale) / width, y: (r.sy + r.sh / 2 - dy * scale) / height });
}

/** The cut zoomed to `zoom` around its own middle, kept inside the photo. */
export const zoomedCrop = (width: number, height: number, aspect: number, crop: PhotoCrop, zoom: number): PhotoCrop =>
  clampCrop(width, height, aspect, { ...crop, zoom });

/**
 * The finished photo's size in pixels: the shape at `EDITED_LONG_SIDE`, however small the cut is. A small photo is made
 * bigger here, once and sharpened (`sharpened`), rather than stretched softly by the printer of a big poster.
 */
export function editedSize(shape: PhotoShape): { width: number; height: number } {
  const ratio = SHAPE_RATIO[shape];
  const long = EDITED_LONG_SIDE;
  return ratio >= 1 ? { width: long, height: Math.round(long / ratio) } : { width: Math.round(long * ratio), height: long };
}

/** How much of the edges' contrast `sharpened` gives back: crisp, without bright seams round everything. */
const SHARPEN = 0.7;

/**
 * Sharpens a photo that was made `scale` times bigger, in place (`data` as RGBA, as a canvas gives it): what differs from
 * the pixel's surroundings is made to differ more, the surroundings as wide as the enlargement smeared each pixel. It
 * brings no detail back that the photo never had, but its edges are edges again on a big poster.
 */
export function sharpened(data: Uint8ClampedArray, width: number, height: number, scale: number) {
  const r = Math.min(8, Math.max(1, Math.round(scale / 2)));
  const size = width * height;
  const across = new Float32Array(size);
  const around = new Float32Array(size);
  for (let channel = 0; channel < 3; channel++) {
    // The mean of the pixels within `r`, first along the rows, then down the columns, as a sum that slides along.
    for (let y = 0; y < height; y++) {
      const at = (x: number) => data[(y * width + Math.min(width - 1, Math.max(0, x))) * 4 + channel];
      let sum = 0;
      for (let x = -r; x <= r; x++) sum += at(x);
      for (let x = 0; x < width; x++) {
        across[y * width + x] = sum / (2 * r + 1);
        sum += at(x + r + 1) - at(x - r);
      }
    }
    for (let x = 0; x < width; x++) {
      const at = (y: number) => across[Math.min(height - 1, Math.max(0, y)) * width + x];
      let sum = 0;
      for (let y = -r; y <= r; y++) sum += at(y);
      for (let y = 0; y < height; y++) {
        around[y * width + x] = sum / (2 * r + 1);
        sum += at(y + r + 1) - at(y - r);
      }
    }
    for (let i = 0; i < size; i++) {
      const value = data[i * 4 + channel];
      data[i * 4 + channel] = value + SHARPEN * (value - around[i]);
    }
  }
}

/**
 * The frames a photo can get: white like a photo print (the default, as if pasted on), a band of a soft colour, the
 * same band with white dots, or none.
 */
export type PhotoFrame = "print" | "color" | "dots" | "none";

/** The frames in the order offered; the first is the default. */
export const PHOTO_FRAMES: readonly PhotoFrame[] = ["print", "color", "dots", "none"];

/** The colours a frame (and the band under the words) can have: soft, a child's room's colours. */
export const FRAME_COLORS = [
  { id: "sun", fill: "#f5c542" },
  { id: "sky", fill: "#7cc0e6" },
  { id: "rose", fill: "#f19cb4" },
  { id: "mint", fill: "#86d1ad" },
  { id: "lilac", fill: "#b79de6" },
] as const;

/** One of `FRAME_COLORS`. */
export type FrameColor = (typeof FRAME_COLORS)[number]["id"];

/** A frame colour's fill; an unknown one is the sun's. */
export const frameFill = (color: string | undefined): string => FRAME_COLORS.find((c) => c.id === color)?.fill ?? FRAME_COLORS[0].fill;

/**
 * How wide a frame is, as a share of the photo's shorter side. The rounded corners every sheet gives a photo (14 % of
 * its width) never reach into the picture inside it. The white one is narrow: the sheet once laid a rim of its own round
 * it, and nobody needs so much white (user feedback, 17 December 2026).
 */
export const FRAME_SHARE: Record<PhotoFrame, number> = { print: 0.05, color: 0.08, dots: 0.09, none: 0 };

/**
 * The frame every own photo of a chart's cards and tasks gets, chosen once for the whole chart in the band of options
 * (user feedback, 1 December 2026: the frame is a style of the plan, not of one photo); missing: `DEFAULT_PHOTO_STYLE`.
 */
export interface PhotoStyle {
  frame: PhotoFrame;
  color: FrameColor;
}

/** A photo print's white frame, as photos pasted onto a sheet. */
export const DEFAULT_PHOTO_STYLE: PhotoStyle = { frame: "print", color: "sun" };

/** A chart's frame for its photos, a broken saved value the default. */
export const photoStyleOf = (style: Partial<PhotoStyle> | undefined): PhotoStyle => ({
  frame: style?.frame && PHOTO_FRAMES.includes(style.frame) ? style.frame : DEFAULT_PHOTO_STYLE.frame,
  color: style?.color && FRAME_COLORS.some((c) => c.id === style.color) ? style.color : DEFAULT_PHOTO_STYLE.color,
});

/** The small pictures a photo can carry in its corner (H: „clipart“, kept to a few, user unsure about it). */
export type PhotoSticker = "none" | "card" | "star" | "heart" | "sun" | "moon";

/** The stickers in the order offered; „card“ – the card's own drawn picture – only where the photo stands for a card. */
export const PHOTO_STICKERS: readonly PhotoSticker[] = ["none", "card", "star", "heart", "sun", "moon"];

/** The longest words on a photo: a short name, „Unser Tisch“, never a sentence – it must read from a step away. */
export const TEXT_MAX = 24;

/** How an edited photo was made, so it can be opened again: its original, the cut and what lies round and on it. */
export interface PhotoRecipe {
  /** The original's key in the photo store (in „Meine Fotos“, unless taken out there since). */
  source: string;
  shape: PhotoShape;
  crop: PhotoCrop;
  frame: PhotoFrame;
  color: FrameColor;
  /** The words on the photo's foot; empty: none. */
  text?: string;
  sticker?: PhotoSticker;
}

/** A new recipe for an original, as the editor starts: its middle, a photo print's white frame, no words. */
export const freshRecipe = (source: string, shape: PhotoShape): PhotoRecipe => ({ source, shape, crop: CENTRED, frame: "print", color: "sun" });

/** The words as they go on the photo: one line, trimmed, at most `TEXT_MAX` letters. */
export const photoText = (text: string | undefined): string => [...(text ?? "").replace(/\s+/g, " ").trim()].slice(0, TEXT_MAX).join("");

/** An original kept in „Meine Fotos“: its key in the photo store and when it came. */
export interface LibraryPhoto {
  key: string;
  /** Milliseconds since 1970, newest first in the list. */
  added: number;
}

/** Where the list of „Meine Fotos“ is kept: only keys and dates, never a picture or anything read from it. */
export const LIBRARY_KEY = "tinytaps.rewards.library.v1";

/** Where the recipes of the edited photos are kept, by the edited photo's key. */
export const EDITS_KEY = "tinytaps.rewards.photoEdits.v1";

/** The originals in „Meine Fotos“, newest first; undefined before the first visit with the library (see `seedLibrary`). */
export function readLibrary(): LibraryPhoto[] | undefined {
  const list = readStored<unknown>(LIBRARY_KEY, undefined);
  if (!Array.isArray(list)) return undefined;
  return list.filter((p): p is LibraryPhoto => !!p && typeof p.key === "string" && typeof p.added === "number");
}

/** „Meine Fotos“ with a new original first. */
export const withLibraryPhoto = (list: readonly LibraryPhoto[], key: string, added: number): LibraryPhoto[] => [
  { key, added },
  ...list.filter((p) => p.key !== key),
];

/** „Meine Fotos“ without one original (its 🗑️); the edited photos made from it stay on their charts. */
export const withoutLibraryPhoto = (list: readonly LibraryPhoto[], key: string): LibraryPhoto[] => list.filter((p) => p.key !== key);

/** Saves „Meine Fotos“. */
export const writeLibrary = (list: readonly LibraryPhoto[]) => writeStored(LIBRARY_KEY, list);

/**
 * „Meine Fotos“ as the first visit with it starts: the photos already on the charts (chosen before there was a
 * library) join it, so they can be used again too. Later visits keep the list as the grown-up left it.
 */
export function seedLibrary(onCharts: Iterable<string>, now: number): LibraryPhoto[] {
  const known = readLibrary();
  if (known) return known;
  const list = [...new Set(onCharts)].filter((key) => !key.startsWith(EDITED_PREFIX)).map((key) => ({ key, added: now }));
  writeLibrary(list);
  return list;
}

/** The recipes of the edited photos, by key. */
export function readEdits(): Record<string, PhotoRecipe> {
  const edits = readStored<unknown>(EDITS_KEY, {});
  return edits && typeof edits === "object" && !Array.isArray(edits) ? (edits as Record<string, PhotoRecipe>) : {};
}

/** Keeps the recipe of a photo just made. */
export const writeEdit = (key: string, recipe: PhotoRecipe) => writeStored(EDITS_KEY, { ...readEdits(), [key]: recipe });

/** Drops the recipes of edited photos no chart holds any more (their pictures are deleted with them). */
export function keepOnlyEdits(keep: ReadonlySet<string>) {
  const edits = readEdits();
  const kept = Object.fromEntries(Object.entries(edits).filter(([key]) => keep.has(key)));
  if (Object.keys(kept).length !== Object.keys(edits).length) writeStored(EDITS_KEY, kept);
}

/** The start of an edited photo's key, so it is never offered as an original. */
export const EDITED_PREFIX = "foto-e";

/** A new key for an edited photo: like every photo key (`PHOTO_KEY`), random, nothing taken from the picture. */
export const newEditedKey = (): string => `${EDITED_PREFIX}${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10) || "0"}`;
