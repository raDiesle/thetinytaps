import type { Quest } from "./quests";
import { type Box, placeBox, type SceneItem } from "./types";

// Where the question's bubble stands over the picture: at the top in the middle, unless what is asked for lies there –
// then it steps aside, so it never covers the very thing the child is looking for (user feedback, December 2026).

/** A width and height in pixels. */
export interface Size {
  width: number;
  height: number;
}

/** The bubble's size, and whether it glows and grows as it comes (a picture or the loudspeaker; a written question doesn't). */
export interface Bubble extends Size {
  glows: boolean;
}

/** Clear room round a glowing bubble in pixels, beside what it grows by (`scene-find-glow`); a still one's shadow needs less. */
const GLOW = 14;
const SHADOW = 6;
/** How much a glowing bubble grows to each side, as a share of its size (`scale(1.12)` in scenes.css). */
const GROWS = 0.06;
/** Room kept free at both sides for the ✕, the stars and ⌨️ on the left and the fullscreen note on the right. */
export const BUBBLE_SIDE = 80;
/** How finely places are tried, in pixels. */
const STEP = 8;

/** Where `item` is seen on a screen that shows a `picture` whole and in its middle (`xMidYMid meet`), in pixels. */
function onScreen(item: SceneItem, picture: Size, screen: Size): Box[] {
  const scale = Math.min(screen.width / picture.width, screen.height / picture.height);
  const left = (screen.width - picture.width * scale) / 2;
  const top = (screen.height - picture.height * scale) / 2;
  // Its whole drawing and what of it is tapped, which may reach further.
  return [item.box, ...(item.hitAreas ?? [])].map((area) => {
    const [x, y, w, h] = placeBox(area, item.place);
    return [left + x * scale, top + y * scale, w * scale, h * scale];
  });
}

/** The pixels of `areas` that a bubble at (x, y) would cover, its glow included. */
function covered(areas: readonly Box[], x: number, y: number, { width, height, glows }: Bubble) {
  const dx = glows ? width * GROWS + GLOW : SHADOW;
  const dy = glows ? height * GROWS + GLOW : SHADOW;
  return areas.reduce((sum, [ax, ay, aw, ah]) => {
    const w = Math.min(x + width + dx, ax + aw) - Math.max(x - dx, ax);
    const h = Math.min(y + height + dy, ay + ah) - Math.max(y - dy, ay);
    return sum + (w > 0 && h > 0 ? w * h : 0);
  }, 0);
}

/** From `from` to `to` in small steps, both ends included. */
function steps(from: number, to: number) {
  const count = Math.max(0, Math.ceil((to - from) / STEP));
  return Array.from({ length: count + 1 }, (_, i) => Math.min(to, from + i * STEP));
}

/**
 * The bubble's top left corner on the screen, and how many pixels of the `answers` it covers there (0 wherever there is
 * a free place). It stays at the top in the middle (`top` from the edge) where it can, else slides along the top edge,
 * then goes to the bottom edge, and only then anywhere else, always as near to the middle as it can.
 */
export function bubblePlace(answers: readonly SceneItem[], picture: Size, screen: Size, bubble: Bubble, top: number) {
  const areas = answers.flatMap((item) => onScreen(item, picture, screen));
  const middle = (screen.width - bubble.width) / 2;
  const bottom = Math.max(top, screen.height - bubble.height - top);
  // The middle first, then ever further out to both sides.
  const columns = steps(0, Math.max(0, middle - BUBBLE_SIDE)).flatMap((d) => (d ? [middle - d, middle + d] : [middle]));
  const rows = [top, bottom, ...steps(top, bottom).slice(1, -1)];
  let best = { left: middle, top, covers: Infinity };
  for (const y of rows) {
    for (const x of columns) {
      const covers = covered(areas, x, y, bubble);
      if (covers < best.covers) best = { left: x, top: y, covers };
      if (covers === 0) return best;
    }
  }
  return best;
}

/**
 * Puts the question's `bubble` (a child of the picture's root) where it covers none of the quest's answers. Measured in
 * layout pixels, so neither a turning page nor its own glow changes the result; its place in scenes.css is the start.
 */
export function placeQuestion(bubble: HTMLElement, { answers, item, sound }: Quest, picture: Size) {
  const root = bubble.parentElement;
  bubble.style.left = bubble.style.top = bubble.style.right = "";
  if (!root?.clientWidth || !root.clientHeight) return;
  const screen = { width: root.clientWidth, height: root.clientHeight };
  const size = { width: bubble.offsetWidth, height: bubble.offsetHeight, glows: !!(item || sound) };
  const { left, top } = bubblePlace(answers, picture, screen, size, bubble.offsetTop);
  bubble.style.left = `${left}px`;
  bubble.style.top = `${top}px`;
  bubble.style.right = "auto";
}
