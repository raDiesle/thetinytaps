/** A video's canvas in pixels: the file is made at exactly this size, and the page scales it to its screen. */
export interface Canvas {
  width: number;
  height: number;
}

/** Every video drawn frame by frame is drawn on a canvas of this size and scaled to the screen; the file is made at exactly this size. */
export const CANVAS: Canvas = { width: 1920, height: 1080 };

/** A YouTube Short's canvas, upright 9 : 16 (P-10, the first Short, 8 December 2026). */
export const SHORT_CANVAS: Canvas = { width: 1080, height: 1920 };
