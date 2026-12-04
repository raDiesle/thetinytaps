import { type CSSProperties, useLayoutEffect, useMemo, useRef } from "react";
import { FinalLight, finalMs, TimeUp } from "@/games/timer/bar";
import { RunClockProvider } from "@/games/timer/pause";
import { soonMs } from "@/games/timer/pieces";
import { MAX_TOYS, TidyScene } from "@/games/timer/tidy";
import { TidyRoomScene } from "@/games/timer/tidyRoom";
import type { SongTimeline, SongVersion } from "@/games/timer/tidySong";
import "@/games/timer/timer.css";
import { CANVAS } from "../canvas";

// The Timer's Tidy-Up Song as the video shows it: the very picture of a run (`TidyRoomScene` for the five minutes, Tidy
// Up's toy crane `TidyScene` for the ten – all twenty toys, the last landing as the song sings „Geschafft!“ –, the last
// moments' light and the golden end), as the Timer draws it – only held at the video's second instead of running on the clock, and
// without the Timer's bar along the bottom and its digits in the corner: YouTube's player shows the time already (user
// request, 2 December 2026), so the room fills the whole picture. Its motion is CSS keyframes written for
// the run; here every animation in it is paused and set to the moment it would stand at (`useLayoutEffect` below), so
// each frame is a function of its second like every other video's.

/**
 * When the run warms („gleich ist es so weit“), when the last moments begin and when it ends, in ms of the run: it
 * lasts until the song sings „Geschafft!“, as in the Timer.
 */
function runMoments(timeline: SongTimeline) {
  const total = timeline.done;
  return { soon: total - soonMs(total), final: total - finalMs(total), total };
}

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
function startOf(animation: Animation, ms: number, run: ReturnType<typeof runMoments>) {
  const name = animation instanceof CSSAnimation ? animation.animationName : undefined;
  if (name === undefined) return Math.max(...[0, run.soon, run.final, run.total].filter((c) => c <= ms));
  return FROM_FINAL.has(name) ? run.final : FROM_END.has(name) ? run.total : 0;
}

/**
 * The room at `ms` of the song whose parts lie at `timeline`, filling the picture: no bar, no digits. `minutes` picks
 * the picture: the five minutes' room tidied place by place, or the ten minutes' crane.
 */
export function RoomPart({ ms, timeline, minutes = 5 }: { ms: number; timeline: SongTimeline; minutes?: SongVersion }) {
  const run = useMemo(() => runMoments(timeline), [timeline]);
  const total = run.total;
  const elapsed = useRef(ms);
  elapsed.current = ms;
  // The run's clock stands at the video's moment; `paused`, so nothing in it ticks on by itself.
  const clock = useMemo(() => ({ now: () => START + elapsed.current, paused: true }), []);
  // The last moments' light reads the clock once as it comes, for where its animations start: it is given the moment
  // it comes in a run, so a jump (`--shots`) draws it as a run frame by frame does.
  const finalClock = useMemo(() => ({ now: () => START + run.final, paused: true }), [run]);
  const starts = useRef(new WeakMap<Animation, number>());
  const root = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    for (const animation of root.current?.getAnimations({ subtree: true }) ?? []) {
      let from = starts.current.get(animation);
      if (from === undefined) {
        from = startOf(animation, ms, run);
        starts.current.set(animation, from);
      }
      animation.pause();
      animation.currentTime = Math.max(0, ms - from);
    }
  });
  const done = ms >= total;
  return (
    <RunClockProvider value={clock}>
      <div className="vt-room" style={{ width: CANVAS.width, height: CANVAS.height }}>
        <div ref={root} className="tm-play" data-picture={minutes === 10 ? "tidy" : "tidysong5"}>
          <div className={`tm-stage tm-${done ? "done" : "running"}`} style={{ "--tm-ms": `${total}ms` } as CSSProperties}>
            {minutes === 10 ? <TidyScene count={MAX_TOYS} total={total} glow={0} /> : <TidyRoomScene version={5} total={total} timeline={timeline} glow={0} />}
            {done && <div className="tm-done-light" />}
          </div>
          <RunClockProvider value={finalClock}>{ms >= run.final && <FinalLight endsAt={START + total} />}</RunClockProvider>
          {done && <TimeUp />}
        </div>
      </div>
    </RunClockProvider>
  );
}
