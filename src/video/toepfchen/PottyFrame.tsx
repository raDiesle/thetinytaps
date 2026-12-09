import { type CSSProperties, type ReactNode, useLayoutEffect, useRef } from "react";
import { CallBubble } from "@/games/potty/CallBubble";
import { scenePicture, TAPSI, THOUGHT_FRAME_MS } from "@/games/potty/content";
import { framesFor } from "@/games/potty/images";
import { StoryPicture } from "@/games/potty/StoryPicture";
import { WaitClock } from "@/games/potty/WaitClock";
import { WaitMouse } from "@/games/potty/WaitMouse";
import { CANVAS } from "../canvas";
import { BOTH, type PottyVideo } from "./timeline";
import "@/games/potty/potty.css";

/**
 * Holds every CSS animation and transition under `root` still and sets it to where it stands at `ms` of the story: an
 * animation inside an element marked `data-from` (a step's picture, a thought, a mouse's run) counts from that ms, so
 * a jump with `--shots` shows the very frame a render passing through shows; anything else (a frame's fade) from the
 * frame it was first seen.
 */
function holdAnimations(root: Element, ms: number, starts: WeakMap<Animation, number>) {
  for (const animation of root.getAnimations({ subtree: true })) {
    const target = animation.effect instanceof KeyframeEffect ? animation.effect.target : null;
    const marked = animation instanceof CSSAnimation ? target?.closest<HTMLElement>("[data-from]") : null;
    let from = marked ? Number(marked.dataset.from) : starts.get(animation);
    if (from === undefined) {
      from = ms;
      starts.set(animation, from);
    }
    animation.pause();
    animation.currentTime = Math.max(0, ms - from);
  }
}

/** A box that tells the animations inside it when they began (`holdAnimations`), laid out as if it weren't there. */
const From = ({ at, children }: { at: number; children: ReactNode }) => (
  <div data-from={at} style={{ display: "contents" }}>
    {children}
  </div>
);

/**
 * Aufs Töpfchen's story at `ms` from its first frame, filling the canvas, drawn as `PottyPlay` draws it at that moment
 * with the choices of the video (both needs, both in the potty): the step's picture over the one before, its movement
 * and frames from the time it has shown (`StoryPicture elapsed`), the call bubble, and while sitting the clock, the
 * mouse and the thought bubble – never the row of steps or a button. Nothing in it runs on a timer of its own.
 */
export function PottyFrame({ ms, video }: { ms: number; video: PottyVideo }) {
  const root = useRef<HTMLDivElement>(null);
  const starts = useRef(new WeakMap<Animation, number>());
  useLayoutEffect(() => {
    if (root.current) holdAnimations(root.current, ms, starts.current);
  });

  const { steps, sit } = video;
  let index = steps.findIndex((s) => ms < s.at + s.ms);
  if (index < 0) index = steps.length - 1;
  const step = steps[index];
  const before = index > 0 ? steps[index - 1] : null;
  const elapsed = ms - step.at;
  const sitting = step.id === "sit";
  const busy = elapsed < step.busyMs;
  const thoughtIndex = sitting ? video.thoughts.findLastIndex((t) => t.at <= ms) : -1;
  const thought = thoughtIndex >= 0 ? video.thoughts[thoughtIndex] : null;
  const thoughtPicture = thought ? `${TAPSI.pictures}-${scenePicture(thought.scene)}` : "";
  const mice = sitting ? video.mice.filter((at) => at <= ms) : [];

  return (
    <div ref={root} className="vp-story" style={{ width: CANVAS.width, height: CANVAS.height }}>
      <div className={`potty-play pt-${BOTH} pt-at-${step.id}${busy ? " busy" : ""}`}>
        {before && <StoryPicture key={`before-${before.pictures.join()}`} name={before.pictures} moving={false} />}
        <From at={step.at}>
          <StoryPicture
            key={step.pictures.join()}
            name={step.pictures}
            moves={step.moves}
            moving={false}
            elapsed={elapsed}
            className={index > 0 ? "pt-picture pt-picture-new" : "pt-picture"}
          />
        </From>

        {sitting && (
          <From at={sit.at}>
            <WaitClock />
          </From>
        )}
        {sitting && (
          <From at={mice.at(-1) ?? sit.at}>
            <WaitMouse paused run={mice.length} />
          </From>
        )}
        {thought && (
          <From at={video.thoughts[0].at}>
            <div className="pt-think" aria-hidden>
              <From at={thought.at}>
                <div
                  key={thoughtIndex}
                  className={`pt-think-scene${thought.scene.focus ? " focused" : ""}`}
                  style={
                    thought.scene.focus &&
                    ({ "--fx": thought.scene.focus.x, "--fy": thought.scene.focus.y, "--zoom": thought.scene.focus.zoom } as CSSProperties)
                  }
                >
                  {framesFor(thoughtPicture).length > 0 ? (
                    <StoryPicture name={thoughtPicture} moving={false} elapsed={ms - thought.at} frameMs={THOUGHT_FRAME_MS} className="pt-think-picture" />
                  ) : (
                    <span className="pt-think-emoji">{thought.scene.emoji}</span>
                  )}
                </div>
              </From>
            </div>
          </From>
        )}
        {step.id === "call" && (
          <From at={step.at}>
            <CallBubble />
          </From>
        )}
      </div>
    </div>
  );
}
