import type { MouseEvent } from "react";
import { flushSync } from "react-dom";
import { useLocation, useNavigate } from "react-router";
import { pagesBetween } from "@/content/games";
import { putBookBack } from "@/lib/bookTravel";
import { goBack } from "@/lib/goBack";
import { pageMoves } from "@/lib/pageMotion";
import { picturesReady } from "@/lib/picturesReady";
import { pageCodeSoon } from "@/lib/preloadPages";
import { playPageTurn } from "@/lib/sfx";

/**
 * The way the app's pages turn. The app looks like a picture book, and only like that (user decision, November 2026: the
 * toy-block look it had before is gone, with the address switch and the stored choice that brought it back): its CSS is in
 * `src/styles/book.css`, the home page's bookshelf in Bookshelf.tsx and the way a book is taken out and put back in
 * bookTravel.ts.
 */

/** Where an old visit kept the look it chose (the toy look, or the book): no longer read, removed. */
const OLD_LOOK_KEY = "tinytaps.look.v1";

/** Forgets the look an old visit chose, so nothing saved is left over from the toy look. */
export function forgetOldLook() {
  try {
    localStorage.removeItem(OLD_LOOK_KEY);
  } catch {}
}

/** How long a page takes to turn: as long as `--turn-time` in `book.css` (`look.test.ts` checks), so its sound lands with it. */
export const TURN_SECONDS = 1.6;

/**
 * Which way a page turns. The page seen is always the book's left page, the spine on its right: `forward` (on into a
 * menu or a game) the next page comes over from the right and lies down on it, `back` it lifts at its left edge and
 * turns over to the right, showing the page before.
 */
export type TurnDirection = "forward" | "back";

/** The most pages drawn turning together: a thicker bundle would tell no more. */
const MOST_PAGES = 6;

/** Whether a tap's forward turn waits for the next page's code (`useTurnPage`). */
let waitingToTurn = false;

/** The turn running now, so that a turn cut short by the next one doesn't clear what the next one set. */
let turning = 0;

/**
 * Does `update` (a navigation, a game starting or ending) as the turn of a page: the sound comes at once, the turn is a
 * view transition round the change (`book.css`). Where a browser can't turn pages, it just does it.
 *
 * `pages` more than one (from a game's page back to its book's table of contents, or on to a later game) turns them in
 * one go, as a grown-up takes a bundle of pages at once: under the page that turns, blank sheets of paper fan out a
 * little behind it. The turning page is the app (`#root`, `view-transition-name: turn-page`) in the state that turns – the
 * old one back, the new one forward – and the sheets (`.turn-sheet`) are there in that state only, so they lie between
 * it and the page beneath, which is the rest of the screen (`root`).
 *
 * `leaving` says the turn leaves the game for a menu (✕, the phone's back button): only then are the game's endless
 * animations ended for the picture the turn takes (`stopLoops`). A CSS animation once cancelled never comes back on its
 * element, so on a turn inside the game – „Nochmal“, „Weiter“, the next page of a story – what stays on screen (the
 * hand of a tap hint, the key a keyboard waits for) would stand still from then on.
 */
export function turnPageWith(direction: TurnDirection, update: () => void, pages = 1, { leaving = false } = {}) {
  if (!document.startViewTransition) {
    update();
    return;
  }
  playPageTurn(TURN_SECONDS);
  // The page it turns to waits with its voice, songs and animations until it lies still (pageMotion.ts).
  const still = pageMoves();
  const html = document.documentElement;
  const turn = ++turning;
  html.dataset.turn = direction;
  // The shadow band on the page beneath (`.turn-shade`) turns with the page and the sheets, in the same state.
  const shade = document.createElement("div");
  shade.className = "turn-shade";
  const sheets = [shade, ...pageBundle(Math.min(pages, MOST_PAGES) - 1)];
  const show = (on: boolean) => {
    if (on) html.dataset.turning = "";
    else delete html.dataset.turning;
    // A page scrolled down keeps its whole height for the turn (book.css cuts it to the screen only at its top).
    html.toggleAttribute("data-scrolled", on && window.scrollY > 0);
    for (const sheet of sheets) on ? document.body.append(sheet) : sheet.remove();
  };
  show(direction === "back");
  // The page left is taken as one flat picture (`data-leaving` in book.css, `stopLoops`): a phone short of graphics
  // memory left parts of a game's picture white on the page turning back to the menu (user feedback, December 2026).
  html.dataset.leaving = "";
  if (leaving) stopLoops();
  const transition = document.startViewTransition(async () => {
    delete html.dataset.leaving;
    flushSync(update);
    show(direction === "forward");
    // The new page is taken for the turn with its pictures decoded, so none comes in while it turns.
    await picturesReady();
  });
  // A skipped turn (a hidden page, a second tap mid-turn) still makes the change; it only needs no error report.
  transition.ready.catch(() => {});
  transition.finished.finally(() => {
    for (const sheet of sheets) sheet.remove();
    if (turn === turning) {
      delete html.dataset.leaving;
      delete html.dataset.turning;
      delete html.dataset.scrolled;
    }
    still();
  });
}

/**
 * Ends the game's endless animations (rain falling, a glow breathing) on the page being left, before the turn takes its
 * picture: running or paused, each keeps a layer of its own, and the things drawn over it get layers too. Only endless
 * ones: they look the same on any frame, while a finished entrance holds its last frame and must stay.
 */
function stopLoops() {
  for (const animation of document.getAnimations()) {
    const target = (animation.effect as KeyframeEffect | null)?.target;
    if (target?.closest(".play-area") && animation.effect?.getComputedTiming().iterations === Number.POSITIVE_INFINITY) animation.cancel();
  }
}

/**
 * The blank sheets turning under the page, `count` of them: the one right under it first, painted last, so it lies on
 * top of the others (each sheet's place in the bundle is its name, `turn-sheet-<n>`, which book.css lags by).
 */
function pageBundle(count: number) {
  return Array.from({ length: count }, (_, i) => {
    const sheet = document.createElement("div");
    sheet.className = "turn-sheet";
    sheet.style.viewTransitionName = `turn-sheet-${count - i}`;
    return sheet;
  });
}

/**
 * The click handler of a link to another menu, which turns the page there (the router's own `viewTransition` works only
 * with a data router): as many pages at once as lie between the two in their book (`pagesBetween`). Back to the home
 * page, the bookshelf, no page turns: the book closes and goes back on the shelf (bookTravel.ts). A way back steps back
 * in the browser's history (`goBack`). A click that opens a new tab is left alone. `state` goes with a page opened
 * forward (a `BackVisit`, so its way back leads here).
 */
export function useTurnPage(to: string, direction: TurnDirection, state?: unknown) {
  const turnTo = useTurnTo();
  return (e: MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    turnTo(to, direction, state);
  };
}

/**
 * `useTurnPage` for an address known only at the tap: turns the page to `to` (a menu's card that opens another game's
 * page, `GameMode.href`).
 */
export function useTurnTo() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  return (to: string, direction: TurnDirection, state?: unknown) => {
    const go = direction === "back" ? () => goBack(navigate, to) : () => navigate(to, { state });
    // The shelf, also with a question (the search's `/?suche=`, which a page opened from it goes back to).
    if (to.replace(/[?#].*$/, "") === "/") putBookBack(pathname, go);
    // Forward the page turns once the next page's code is there (or a moment has passed): menus load it only as the
    // finger lands, so it is drawn before the turn instead of coming in mid-turn (preloadPages.ts).
    // A second tap meanwhile (a child's hand often lands twice) turns nothing more.
    else if (direction === "forward") {
      if (waitingToTurn) return;
      waitingToTurn = true;
      void pageCodeSoon(to).then(() => {
        waitingToTurn = false;
        turnPageWith(direction, go, pagesBetween(pathname, to));
      });
    } else turnPageWith(direction, go, pagesBetween(pathname, to));
  };
}
