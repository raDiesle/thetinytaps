import { useLayoutEffect, useRef } from "react";

/**
 * The smallest a one-line row's choices are shrunk to (`--row-fit`, about 10 px on a phone). Where its words don't fit
 * even so, only the chosen one keeps them (`data-compact`), the others show their picture alone; and where that is
 * still too wide (a phone held upright) the row scrolls sideways, still in one line.
 */
export const MIN_ROW_FIT = 0.75;

/**
 * The font scale that lets a row `need` px wide at full size stand in `room` px: its gaps and paddings are in `em`, so
 * all of it shrinks with the font. Never above 1, never below `MIN_ROW_FIT`, and a hair smaller than the exact ratio,
 * so rounding never leaves it a pixel too wide.
 */
export function rowFit(need: number, room: number) {
  if (need <= 0 || room <= 0 || need <= room) return 1;
  return Math.max(MIN_ROW_FIT, Math.floor((room / need) * 100) / 100);
}

/**
 * Keeps a row of choices in a menu's head in one line (class `one-line`): its font, gaps and paddings shrink alike until
 * the row fits (`--row-fit`), and past `MIN_ROW_FIT` the choices not chosen drop their words (`.one-line-words`) and
 * keep their picture (`.one-line-icon`). Measured again when its width or its words change (the screen turned, another
 * language, a choice made). Lebendige Bilder's seven ways to play broke into two lines on a phone and pushed the
 * pictures down (user feedback, December 2026).
 */
export function useOneLine<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useLayoutEffect(() => {
    const row = ref.current;
    const choices = row?.firstElementChild;
    if (!row || !(choices instanceof HTMLElement)) return;
    const setFit = (fit: number) => row.style.setProperty("--row-fit", String(fit));
    /** Shrinks the row from full size until it fits or is as small as it gets; whether it fits. */
    const shrink = (room: number) => {
      setFit(1);
      let fit = rowFit(choices.scrollWidth, room);
      setFit(fit);
      // The slips' borders keep their px, so the row doesn't shrink quite in step with its font: measured again, a
      // little smaller each time, as `fitNames` does.
      for (let tries = 0; tries < 8 && choices.scrollWidth > room && fit > MIN_ROW_FIT; tries++) {
        fit = Math.max(MIN_ROW_FIT, Math.floor(((fit * room) / choices.scrollWidth) * 100) / 100 - 0.01);
        setFit(fit);
      }
      return choices.scrollWidth <= room;
    };
    const refit = () => {
      const style = getComputedStyle(row);
      const room = row.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
      // With all words first, then without the words of the ways not chosen where even the smallest size is too wide.
      delete row.dataset.compact;
      if (shrink(room)) return;
      row.dataset.compact = "";
      shrink(room);
    };
    refit();
    let frame = 0;
    const later = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(refit);
    };
    // The row's width (the screen turned) and its choices' (another language, another choice, a font arriving late).
    const resized = new ResizeObserver(later);
    resized.observe(row);
    resized.observe(choices);
    const changed = new MutationObserver(later);
    changed.observe(choices, { subtree: true, characterData: true, childList: true, attributeFilter: ["class"] });
    document.fonts?.ready.then(later);
    return () => {
      cancelAnimationFrame(frame);
      resized.disconnect();
      changed.disconnect();
    };
  }, []);
  return ref;
}
