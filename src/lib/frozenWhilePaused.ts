import { type RefObject, useLayoutEffect } from "react";

/**
 * Holds every animation inside `parts` (a selector, matched under `root`) still while `paused`, and lets each go on
 * from where it stood afterwards. Through the Web Animations API, never a CSS rule over the whole picture: a toggled
 * class followed by `*` (`.tm-paused .tm-stage *`) set `animation-play-state` on every element of the picture at once,
 * and each pause or resume cost the old phone a 117–200 ms frame (A-63, `bun run perf timer-schatztunnel`, November
 * 2026; Hände waschen and the marble runs had the same rule, A-64). An animation is held by a playback rate of 0, not
 * `pause()`: once `pause()`/`play()` is called, the CSS `animation-play-state` no longer reaches that animation (the
 * waiting hourglass's sand, the book's `data-page-moving`), while the rate is one CSS never sets. What starts while
 * paused (a grown-up switching something on behind ⚙️, the next step's motion) is held too, by watching for changes.
 */
export function useFrozenWhilePaused(root: RefObject<HTMLElement | null>, paused: boolean, parts: string) {
  useLayoutEffect(() => {
    const run = root.current;
    if (!paused || !run) return;
    const held = new Set<Animation>();
    const hold = () => {
      const found = [...(run.matches(parts) ? [run] : []), ...run.querySelectorAll(parts)];
      for (const part of found)
        for (const animation of part.getAnimations({ subtree: true })) {
          if (held.has(animation) || animation.playbackRate !== 1) continue;
          animation.playbackRate = 0;
          held.add(animation);
        }
    };
    hold();
    const watch = new MutationObserver(hold);
    watch.observe(run, { subtree: true, childList: true, attributes: true, attributeFilter: ["class", "style"] });
    return () => {
      watch.disconnect();
      for (const animation of held) animation.playbackRate = 1;
    };
  }, [root, paused, parts]);
}
