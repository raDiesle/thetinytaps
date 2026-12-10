/**
 * While playing, `usePlayGuards` keeps every finger's swipe from the browser, so a child's whole hand never scrolls,
 * pulls down or starts a gesture (A-13). But a part of a game that is a long page or a panel taller than the screen
 * (Sprüche & Karten's sheets, the Timer's sheet, the play options) must still scroll under one finger: on a phone
 * „Zum Ausdrucken“ could not be scrolled at all (user feedback, 10 December 2026). This finds such a part.
 */

/** What `scrollsUnder` reads of an element: its box, its parent, and its computed overflow. */
export interface ScrollNode {
  scrollHeight: number;
  clientHeight: number;
  scrollWidth: number;
  clientWidth: number;
  parentElement: ScrollNode | null;
}

/** How an element's overflow is read; `getComputedStyle` in the browser. */
export type OverflowOf = (node: ScrollNode) => { overflowX: string; overflowY: string };

/** Whether an overflow lets the user scroll it. */
const scrolls = (overflow: string) => overflow === "auto" || overflow === "scroll";

/**
 * Whether a touch starting on `target` lies inside an element that can really scroll (its overflow `auto` or `scroll`
 * and more content than room) – then a one-finger swipe there scrolls it. A box that only could scroll but has nothing
 * more to show, and anything outside such a box, keeps the swipe blocked.
 */
export function scrollsUnder(target: ScrollNode | null, overflowOf: OverflowOf): boolean {
  for (let node = target; node; node = node.parentElement) {
    const { overflowX, overflowY } = overflowOf(node);
    if (scrolls(overflowY) && node.scrollHeight > node.clientHeight + 1) return true;
    if (scrolls(overflowX) && node.scrollWidth > node.clientWidth + 1) return true;
  }
  return false;
}
