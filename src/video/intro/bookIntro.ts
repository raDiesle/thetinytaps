// The intro's motion as plain numbers of its time (user request, 1 December 2026): one big book alone, its cover with
// the site's words as on the outro's sheet and the video's name under them, shown a good while; then the cover swings
// open and the camera goes into the first page until it is the whole picture – and the video begins there, with no
// screen about the site in between. Every frame is a function of its second, like every video's.

import { CANVAS } from "../canvas";
import { PINBOARD_BEATS } from "../outro/pinboard";
import { easeInOut, easeOut, progress } from "./timeline";

/** The book's pages, closed in the middle of the picture: 16 : 9 like the video, so the first page grows into it whole. */
export const BOOK = { width: 1440, height: 810 };

/** How far the cover reaches past the pages on every side but the spine, in pixels. */
export const COVER_OVER = 14;

/** The scale at which the first page is exactly the picture. */
export const PAGE_FILL = CANVAS.width / BOOK.width;

/**
 * When things happen, in seconds from the start: the tracks and the stamp come as on the outro's sheet
 * (`PINBOARD_BEATS`), so both videos move alike; the cover stands for about four seconds before it opens.
 */
export const BOOK_BEATS = {
  /** The picture fades in from paper. */
  fadeIn: [0, 0.4],
  /** The paw prints walk in under the address's start. */
  paws: PINBOARD_BEATS.paws,
  /** The red „Free“ stamp comes down into the cover's corner. */
  stamp: PINBOARD_BEATS.stamp,
  /** The camera comes slowly a little closer while the cover is read. */
  near: [0, 4.4],
  /** The cover swings open to the left, over the spine. */
  open: [4.4, 5.5],
  /** The camera goes into the first page until it fills the picture. */
  zoom: [4.75, 5.8],
} as const satisfies Record<string, readonly [number, number]>;

/** How long the intro lasts: it ends as the first page fills the picture, and the video starts at once. */
export const BOOK_INTRO_SECONDS = BOOK_BEATS.zoom[1] + 0.1;

/** How much closer the camera comes while the cover stands. */
const NEAR = 0.03;

/** The big book at `t`: how big against its size closed, and how far its cover is open, in degrees (180: lying open). */
export function bookIntroPose(t: number) {
  const near = 1 + NEAR * easeInOut(progress(t, BOOK_BEATS.near));
  const zoom = easeInOut(progress(t, BOOK_BEATS.zoom));
  return { scale: near + (PAGE_FILL - near) * zoom, cover: 180 * easeInOut(progress(t, BOOK_BEATS.open)) };
}

/** How much of the picture shows through the paper it fades in from. */
export const bookFadeIn = (t: number) => easeOut(progress(t, BOOK_BEATS.fadeIn));
