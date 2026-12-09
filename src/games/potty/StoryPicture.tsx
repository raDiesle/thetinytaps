import { useEffect, useState } from "react";
import { framesFor } from "./images";

/** How long each frame of a picture stays before the other fades in. */
const FRAME_MS = 900;

/** How long each picture of a step's tiny animation (`moves`) stays before the next. */
export const MOVE_MS = 650;

/**
 * A picture of the story; in „Muss mal!“ it fills the screen. Its two frames fade into each
 * other, like a tiny GIF, once the story has started (`moving`); before the first
 * tap it stands still (and while paused, where it keeps the frame it shows). Several names show one picture's frames after the other's. The pictures of
 * `moves` come once before them (trousers going down), then the picture stays – or, with `again`, they play
 * once more after that pause, over and over. Give it a new `key` for every picture.
 */
export function StoryPicture({
  name,
  moves = [],
  again,
  moving,
  frameMs = FRAME_MS,
  className = "pt-picture",
  elapsed,
}: {
  name: string | string[];
  moves?: string[];
  again?: number;
  moving: boolean;
  /** How long each frame stays: a thought's two frames tell before and after, so they stay longer than a picture's. */
  frameMs?: number;
  className?: string;
  /**
   * For a video drawn frame by frame (`src/video/toepfchen/`): how long the picture has shown, in ms. The frame shown
   * comes from it alone, never from a timer, so every frame of the video shows what the game shows at that moment.
   */
  elapsed?: number;
}) {
  const once = moves.flatMap(framesFor);
  const loop = (typeof name === "string" ? [name] : name).flatMap(framesFor);
  const still = !moving || matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Without movement the animation is skipped: the picture shows as it ends.
  const [frame, setFrame] = useState(still ? once.length : 0);
  const intro = frame < once.length;
  /** The animation is playing again (`again`), not for the first time. */
  const [replaying, setReplaying] = useState(false);

  useEffect(() => {
    if (still || (!intro && loop.length < 2)) return;
    const timer = setTimeout(() => setFrame((f) => f + 1), intro ? MOVE_MS : frameMs);
    return () => clearTimeout(timer);
  }, [still, intro, loop.length, frame, frameMs]);

  // After the pause the animation starts again from its first picture.
  useEffect(() => {
    if (still || intro || again === undefined || once.length === 0) return;
    const timer = setTimeout(() => {
      setReplaying(true);
      setFrame(0);
    }, again);
    return () => clearTimeout(timer);
  }, [still, intro, again, once.length]);

  const clocked = elapsed === undefined ? frame : frameAt(elapsed, once.length, loop.length, frameMs);
  const shown = clocked < once.length ? clocked : once.length + ((clocked - once.length) % Math.max(loop.length, 1));
  const playing = elapsed === undefined ? intro : clocked < once.length;
  // The floor always shows, so the shown frame only fades in over it – never a gap. During the animation it is
  // its first picture, then the picture's first frame, so nothing of the animation shines through the frames.
  const floor = playing ? 0 : once.length;
  // When the animation ends its last picture stays below the picture's first frame while that fades in, so nothing
  // flickers; when it starts again, the picture stays below its first one.
  const restart = elapsed === undefined && replaying && frame === 0;
  const below = playing ? (restart ? once.length : -1) : once.length - 1;

  return (
    <div className={className}>
      {[...once, ...loop].map((src, i) => (
        <img
          key={src}
          className={i === shown ? (restart ? "on top" : "on") : i === floor || i === below ? "base" : undefined}
          src={src}
          alt=""
          decoding="async"
          draggable={false}
        />
      ))}
    </div>
  );
}

/**
 * The frame a picture shows `elapsed` ms after it began, counted as `StoryPicture` counts: its movement's pictures
 * (`moves`) one `MOVE_MS` each, then its frames by turns, `frameMs` each. A picture of one frame stays on it.
 */
export function frameAt(elapsed: number, moves: number, frames: number, frameMs: number) {
  if (elapsed < moves * MOVE_MS) return Math.floor(elapsed / MOVE_MS);
  return moves + (frames < 2 ? 0 : Math.floor((elapsed - moves * MOVE_MS) / frameMs));
}
