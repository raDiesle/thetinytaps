import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";

// The pictures before and after the brushing follow each other like one camera looking round the bathroom: from the
// child's face down to the sink, from the sink up into the mirror, down to the basin the child spits into, and down to
// the sink again to put the brush away.
// The old picture stays (still playing) while it slides out and the new one slides in, so there is never a cut.

/**
 * Which picture is on: the story's face, the sink, the mirror, the child roaring like a lion beside a lion, or the
 * mirror's view of the child spitting over the basin.
 */
export type SceneKind = "story" | "sink" | "mirror" | "lion" | "spit";

/** How long the camera takes from one picture to the next: two beats of the song (112 BPM). */
export const SCENE_MS = 1072;

/** Where the camera goes: down to the sink or to the basin the child spits into, up from the sink, or (story to mirror, into the lion's step and back, a new round) a soft fade. */
const wayTo = (from: SceneKind, to: SceneKind) => (to === "sink" || to === "spit" ? "down" : from === "sink" ? "up" : "fade");

/** A picture still sliding out. */
export interface Leaving {
  key: string;
  /** Which picture it is, so its pause can be told (`held`). */
  kind: SceneKind;
  node: ReactNode;
  move: string;
}

/** Which picture is shown, how it comes in, and the pictures still sliding out. */
export interface SceneState {
  key: string;
  move: string;
  leaving: Leaving[];
  /** In a video, when the picture was asked for (`now`), so the ones sliding out go after `SCENE_MS` of its clock. */
  since?: number;
}

/**
 * The scenes after the picture `id` was asked for, coming the way `way` from the one shown (`last`). While the game is
 * paused it comes at once, with nothing sliding: a paused slide stands still on its first frame, so a phase tapped on
 * the bar while paused showed the picture before it until the game went on (user feedback, November 2026).
 */
export function sceneAfter(scene: SceneState, id: string, way: string, last: { kind: SceneKind; node: ReactNode }, paused: boolean): SceneState {
  if (paused) return { key: id, move: "", leaving: [] };
  // Kept in front of the new one in the list, so React never moves its element (that would restart its animations).
  return {
    key: id,
    move: `enter-${way}`,
    leaving: [...scene.leaving.filter((s) => s.key !== id), { key: scene.key, kind: last.kind, node: last.node, move: `leave-${way}` }],
  };
}

/**
 * Whether a picture's wrapper carries the pause of its own (`teeth-scene-held`): the story, the sink, the lion and the
 * spitting pause every animation inside them with a rule ending in `*`, and a class toggled before such a rule has the
 * browser restyle everything below the element it changes on. On the game's root that was the whole mirror, about 1300
 * elements, 30 ms on an old phone at each tap that paused or went on (`bun run perf zaehne`, December 2026). So that
 * class sits only on the wrappers of the small pictures that need it, never on the mirror's.
 */
export const held = (kind: SceneKind, paused: boolean) => paused && kind !== "mirror";

/**
 * Shows `children` as the picture `kind`, and when `id` changes slides the old picture out and the new one in.
 * Each picture is a layer of its own that only moves (transform), so the slide costs the phone no painting.
 * In a video `now` is its clock in ms: its animations are held at their frame and end no slide, so the pictures sliding
 * out go when that clock has passed `SCENE_MS` since the change.
 */
export function Scenes({ id, kind, paused, now, children }: { id: string; kind: SceneKind; paused: boolean; now?: number; children: ReactNode }) {
  // The picture as it was last shown, to keep showing while it slides out.
  const last = useRef({ kind, node: children });
  const [scene, setScene] = useState<SceneState>({ key: id, move: "", leaving: [] });
  if (scene.key !== id) setScene({ ...sceneAfter(scene, id, wayTo(last.current.kind, kind), last.current, paused), since: now });
  const leaving = now !== undefined && scene.since !== undefined && now - scene.since >= SCENE_MS ? [] : scene.leaving;
  useLayoutEffect(() => {
    last.current = { kind, node: children };
  });

  const gone = (key: string) => setScene((s) => ({ ...s, leaving: s.leaving.filter((l) => l.key !== key) }));
  // A picture goes when its slide ends (which waits while the game is paused); in case no animation runs at all
  // (reduced motion), a little later anyway.
  useEffect(() => {
    if (!scene.leaving.length || paused || now !== undefined) return;
    const timer = setTimeout(() => setScene((s) => ({ ...s, leaving: [] })), SCENE_MS + 400);
    return () => clearTimeout(timer);
  }, [scene.leaving, paused, now === undefined]);

  return [...leaving, { key: id, kind, node: children, move: scene.key === id ? scene.move : "" }].map((s) => (
    <div
      key={s.key}
      className={`teeth-scene ${s.move}${held(s.kind, paused) ? " teeth-scene-held" : ""}`}
      onAnimationEnd={(e) => {
        if (e.target === e.currentTarget && s.key !== id) gone(s.key);
      }}
    >
      {s.node}
    </div>
  ));
}
