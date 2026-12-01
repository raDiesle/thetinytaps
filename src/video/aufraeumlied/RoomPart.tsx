import { type CSSProperties, useLayoutEffect, useMemo, useRef } from "react";
import { FinalLight, finalMs, TimeBar, TimeUp } from "@/games/timer/bar";
import { RunClockProvider } from "@/games/timer/pause";
import { soonMs } from "@/games/timer/pieces";
import { noteRoom, TimeShownNote } from "@/games/timer/shown";
import { TidyRoomScene } from "@/games/timer/tidyRoom";
import "@/games/timer/timer.css";
import { CANVAS } from "../canvas";
import { ROOM_TIMELINE } from "./timeline";

// The Timer's Tidy-Up Song as the video shows it: the very picture of a run (`TidyRoomScene`, the bar along the bottom,
// the digits in the corner, the last moments' light and the golden end), as the Timer draws it with its settings left as
// they are – only held at the video's second instead of running on the clock. Its motion is CSS keyframes written for
// the run; here every animation in it is paused and set to the moment it would stand at (`useLayoutEffect` below), so
// each frame is a function of its second like every other video's.

/** The run lasts until the song sings „Geschafft!“, as in the Timer. */
const TOTAL = ROOM_TIMELINE.done;
/** When the bar warms („gleich ist es so weit“) and when the last moments begin, in ms of the run. */
const SOON = TOTAL - soonMs(TOTAL);
const FINAL = TOTAL - finalMs(TOTAL);

/** A fixed moment the run's clock counts from, so its numbers are the same in every rendering. */
const START = 1_700_000_000_000;

/**
 * Where an animation of the picture starts, in ms of the run: most run from the run's start (the room's keyframes, the
 * bar's), these come with the last moments or the end, and a transition (a class changing at the bar's warming, the
 * last moments, the end) with the latest of those changes. So a frame shows what a run shows at that moment, whether
 * the video is made frame by frame or jumps (`--shots`).
 */
const FROM_FINAL = new Set(["tm-final-light", "tm-bar-beat", "tm-bar-goal-beat"]);
const FROM_END = new Set(["tm-done-light", "tm-up-in", "tm-up-breathe"]);
function startOf(animation: Animation, ms: number) {
  const name = animation instanceof CSSAnimation ? animation.animationName : undefined;
  if (name === undefined) return Math.max(...[0, SOON, FINAL, TOTAL].filter((c) => c <= ms));
  return FROM_FINAL.has(name) ? FINAL : FROM_END.has(name) ? TOTAL : 0;
}

/** The room at `ms` of the song; `bare` leaves out the bar and the digits (the thumbnail). */
export function RoomPart({ ms, bare = false }: { ms: number; bare?: boolean }) {
  const elapsed = useRef(ms);
  elapsed.current = ms;
  // The run's clock stands at the video's moment; `paused`, so nothing in it ticks on by itself.
  const clock = useMemo(() => ({ now: () => START + elapsed.current, paused: true }), []);
  // The bar and the last moments' light read the clock once as they come, for where their animations start: they are
  // given the moment they come in a run, so a jump (`--shots`) draws them as a run frame by frame does.
  const barClock = useMemo(() => ({ now: () => START, paused: true }), []);
  const finalClock = useMemo(() => ({ now: () => START + FINAL, paused: true }), []);
  const starts = useRef(new WeakMap<Animation, number>());
  const root = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    for (const animation of root.current?.getAnimations({ subtree: true }) ?? []) {
      let from = starts.current.get(animation);
      if (from === undefined) {
        from = startOf(animation, ms);
        starts.current.set(animation, from);
      }
      animation.pause();
      animation.currentTime = Math.max(0, ms - from);
    }
  });
  const done = ms >= TOTAL;
  const room = noteRoom("digits", TOTAL);
  return (
    <RunClockProvider value={clock}>
      <div className="vt-room" style={{ width: CANVAS.width, height: CANVAS.height }}>
        <div
          ref={root}
          className={`tm-play${bare ? "" : ` tm-with-bar${room.className}`}`}
          style={bare ? undefined : (room.style as CSSProperties)}
          data-picture="tidysong5"
        >
          <div className={`tm-stage tm-${done ? "done" : "running"}`} style={{ "--tm-ms": `${TOTAL}ms` } as CSSProperties}>
            <TidyRoomScene version={5} total={TOTAL} timeline={ROOM_TIMELINE} glow={0} />
            {done && <div className="tm-done-light" />}
          </div>
          <RunClockProvider value={finalClock}>{ms >= FINAL && <FinalLight endsAt={START + TOTAL} />}</RunClockProvider>
          {done && <TimeUp />}
          {!bare && (
            <>
              <RunClockProvider value={barClock}>
                <TimeBar startedAt={START} total={TOTAL} soon={ms >= SOON} final={ms >= FINAL && !done} done={done} />
              </RunClockProvider>
              {/* Mounted anew each second: the note reads the run's clock once as it comes. */}
              <TimeShownNote key={done ? "up" : Math.floor(ms / 1000)} shown="digits" endsAt={START + TOTAL} total={TOTAL} up={done} />
            </>
          )}
        </div>
      </div>
    </RunClockProvider>
  );
}
