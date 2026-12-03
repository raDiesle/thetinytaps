import { createContext, type PointerEvent, type RefObject, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ControlIcon } from "@/components/ControlIcon";
import { type EnglishFirst, useT } from "@/lib/language";
import { noPointerClick } from "@/lib/press";
import { PAUSE } from "@/lib/sharedTexts";

// Pause and start over (user request, 23 November 2026: „jeder Timer sollte pausiert und wiederholt werden können,
// verbunden mit der Fortschrittsleiste“): a round paper button at the bar's start stops the whole timer – the picture,
// the bar, the note in the corner, the pieces' sounds – and a veil over it then offers the big ▶ to go on and the round
// arrow to start the same timer over. The run keeps its own clock (`RunClock`): the real clock minus the time spent
// paused, so everything worked out from the clock (the end, the caterpillar's bites, the alarm clock's digits, whose
// turn it is) stands still while paused and goes on from there, while the CSS animations are held still too
// (`useFrozenWhilePaused`).

/** „Go on“: read out on the big ▶ in the pause. */
export const RESUME: EnglishFirst = {
  en: "Go on",
  de: "Weiter",
  zh: "继续",
  hi: "जारी रखें",
  es: "Seguir",
  ar: "متابعة",
  ru: "Продолжить",
};

/** „Start over“: read out on the round arrow in the pause. */
export const START_OVER: EnglishFirst = {
  en: "Start over",
  de: "Von vorn",
  zh: "重新开始",
  hi: "फिर से शुरू करें",
  es: "Empezar de nuevo",
  ar: "البدء من جديد",
  ru: "Сначала",
};

/** A run's clock: the time it has run, as a moment like `Date.now()`, standing still while paused. */
export interface RunClock {
  /** Now, on the run's clock: `Date.now()` less every pause so far, held where a pause began. */
  now: () => number;
  /** Paused right now. */
  paused: boolean;
}

/** Outside a run (a menu's card), the run's clock is the real one. */
const RunClockContext = createContext<RunClock>({ now: Date.now, paused: false });

/** Hands a run's clock to the pictures drawn in it. */
export const RunClockProvider = RunClockContext.Provider;

/** The run's clock the pictures count by (the real clock on a menu's card). */
export function useRunClock() {
  return useContext(RunClockContext);
}

/**
 * A run's clock that can be paused: `clock` for the run and its pictures, `pause` and `resume` for the controls,
 * `pausedOnce` telling whether it ever stopped (a clock time set, „bis 17:30“, is then no longer where it ends), and
 * `root` for the run's `.tm-play`, whose picture's animations are held still while paused (`useFrozenWhilePaused`).
 */
export function usePausableClock() {
  const state = useRef<{ off: number; at: number | null }>({ off: 0, at: null });
  const [paused, setPaused] = useState(false);
  const now = useCallback(() => (state.current.at ?? Date.now()) - state.current.off, []);
  const pause = useCallback(() => {
    if (state.current.at !== null) return;
    state.current.at = Date.now();
    setPaused(true);
  }, []);
  const resume = useCallback(() => {
    const s = state.current;
    if (s.at === null) return;
    s.off += Date.now() - s.at;
    s.at = null;
    setPaused(false);
  }, []);
  const clock = useMemo<RunClock>(() => ({ now, paused }), [now, paused]);
  const root = useRef<HTMLDivElement>(null);
  useFrozenWhilePaused(root, paused);
  return { clock, pause, resume, pausedOnce: paused || state.current.off > 0, root };
}

/** What stands still while a run is paused: the picture, the bar and the last moments' light – never the veil's own taps. */
const FROZEN_PARTS = ".tm-stage, .tm-bar, .tm-final-light";

/**
 * Holds every animation of the run's picture still while `paused`, and lets each go on from where it stood afterwards.
 * Through the Web Animations API, never a CSS rule over the whole picture: `.tm-paused .tm-stage *` set
 * `animation-play-state` on every element of the picture at once, and each pause or resume cost the old phone a
 * 117–200 ms frame (A-63, `bun run perf timer-schatztunnel`, November 2026). An animation is held by a playback rate of
 * 0, not `pause()`: once `pause()`/`play()` is called, the CSS `animation-play-state` no longer reaches that animation
 * (the waiting hourglass's `.tm-wait` sand, the book's `data-page-moving`), while the rate is one CSS never sets.
 * What starts while paused (a grown-up switching the bar on behind ⚙️) is held too, by watching the run for changes.
 */
export function useFrozenWhilePaused(root: RefObject<HTMLElement | null>, paused: boolean) {
  useLayoutEffect(() => {
    const run = root.current;
    if (!paused || !run) return;
    const held = new Set<Animation>();
    const hold = () => {
      for (const part of run.querySelectorAll(FROZEN_PARTS))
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
  }, [root, paused]);
}

/**
 * The pause's controls. Running, the round button with two bars at the bar's start (`.tm-pause-button`, also where the
 * bar is switched off). Paused, a veil over the picture with the big ▶ to go on and the round arrow to start over, side
 * by side and no words – children don't read. A tap anywhere else on the veil, or any key but Esc, goes on too, so a
 * child who paused by chance is never stuck; starting over takes two taps (pause, then the arrow), never one by chance.
 */
export function PauseControls({ paused, onPause, onResume, onRestart }: { paused: boolean; onPause: () => void; onResume: () => void; onRestart: () => void }) {
  const t = useT();

  // Paused, a key only goes on – caught before the timer's own keys, which answer every key while it runs.
  useEffect(() => {
    if (!paused) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.repeat) return;
      e.stopPropagation();
      e.preventDefault();
      onResume();
    };
    window.addEventListener("keydown", onKey, { capture: true });
    return () => window.removeEventListener("keydown", onKey, { capture: true });
  }, [paused, onResume]);

  const stop = (e: PointerEvent) => e.stopPropagation();

  if (!paused)
    return (
      <button
        type="button"
        className="tm-pause-button"
        data-tap=""
        aria-label={t(PAUSE)}
        onPointerDown={(e) => {
          stop(e);
          onPause();
        }}
        onClick={noPointerClick(onPause)}
      >
        <ControlIcon kind="pause" className="tm-pause-icon" />
      </button>
    );

  return (
    <div
      className="tm-pause"
      data-tap-root
      onPointerDown={(e) => {
        stop(e);
        onResume();
      }}
    >
      <button
        type="button"
        className="tm-pause-go-on"
        data-tap="goal"
        aria-label={t(RESUME)}
        onPointerDown={(e) => {
          stop(e);
          onResume();
        }}
        onClick={noPointerClick(onResume)}
      >
        <ControlIcon kind="play" className="tm-pause-play" />
      </button>
      <button
        type="button"
        className="tm-pause-again"
        data-tap=""
        aria-label={t(START_OVER)}
        onPointerDown={(e) => {
          stop(e);
          onRestart();
        }}
        onClick={noPointerClick(onRestart)}
      >
        <ControlIcon kind="again" className="tm-pause-again-arrow" />
      </button>
    </div>
  );
}
