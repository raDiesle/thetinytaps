import { useLayoutEffect, useRef } from "react";
import { PART_PICTURE, TeethPlay, VIDEO_SETTINGS } from "@/games/teeth/TeethPlay";
import { CANVAS } from "../canvas";
import type { TeethVideo } from "./timeline";
import "@/games/teeth/teeth.css";

/**
 * Holds every CSS animation under `root` at `ms` of the routine: paused, at the time it has run since it began. A part's
 * picture (the story, the sink, the lion, spitting) begins its animations with the part (`data-part-start` on the
 * stage), every other animation when a frame first shows it – so the video, made frame by frame, shows what the game
 * shows at that moment. A jump (`--shots`) starts the second kind there.
 */
export function holdAnimations(root: Element, ms: number, starts: WeakMap<Animation, number>) {
  const stage = root.querySelector<HTMLElement>(".teeth-stage");
  const partStart = stage?.dataset.partStart;
  if (stage && partStart !== undefined)
    for (const animation of stage.querySelector(PART_PICTURE)?.getAnimations({ subtree: true }) ?? []) starts.set(animation, Number(partStart));
  for (const animation of root.getAnimations({ subtree: true })) {
    let from = starts.get(animation);
    if (from === undefined) {
      from = ms;
      starts.set(animation, from);
    }
    animation.pause();
    animation.currentTime = Math.max(0, ms - from);
  }
}

/** The routine at `ms` from its first frame, filling the canvas: the game itself, its clock standing at that moment, nothing to tap. */
export function RoutinePart({ ms, video }: { ms: number; video: TeethVideo }) {
  const root = useRef<HTMLDivElement>(null);
  const starts = useRef(new WeakMap<Animation, number>());
  useLayoutEffect(() => {
    if (root.current) holdAnimations(root.current, ms, starts.current);
  });
  return (
    <div ref={root} className="vz-routine" style={{ width: CANVAS.width, height: CANVAS.height }}>
      <TeethPlay settings={VIDEO_SETTINGS} video={{ daytime: video.daytime, at: ms }} />
    </div>
  );
}
