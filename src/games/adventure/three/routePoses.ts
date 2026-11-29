import { movement } from "../library/movements";
import type { Story } from "../stories/story";
import { clipPose } from "./clips";
import { type ArmPose, type LegPose, type Pose, restPose } from "./guide";
import { sitDown } from "./player";

// The pictures on the route: one still pose of the dark child figure per step, the moment its movement is plainest to
// see, so a grown-up finds a step by what the body does there (user request, November 2026: the figure's body instead
// of the steps' emojis).

/** How far into a clip its pose is looked for (s): long enough for a whole go of every clip. */
const SEARCH = 12;
const SAMPLE = 0.04;
/** How far a picture's figure stands off the middle (m). */
const MAX_SHIFT = 0.1;

/** How far an arm is from hanging at rest. */
const armAway = (a: ArmPose, rest: ArmPose) => Math.abs(a.raise - rest.raise) + Math.abs(a.spread - rest.spread) + 0.5 * Math.abs(a.elbow - rest.elbow);
/** How far a leg is from standing. */
const legAway = (l: LegPose, rest: LegPose) => Math.abs(l.lift - rest.lift) + Math.abs(l.spread - rest.spread) + 0.6 * Math.abs(l.knee - rest.knee);

/** How far a pose is from standing still: the pose a step is drawn with is the one furthest from it. */
export function awayFromRest(p: Pose) {
  const rest = restPose();
  return (
    armAway(p.armL, rest.armL) +
    armAway(p.armR, rest.armR) +
    legAway(p.legL, rest.legL) +
    legAway(p.legR, rest.legR) +
    4 * p.lift +
    3 * Math.abs(p.shift) +
    1.5 * (Math.abs(p.lean) + Math.abs(p.bend) + Math.abs(p.twist)) +
    0.5 * Math.abs(p.turn)
  );
}

/** How far the figure sits in a step's picture: halfway down sitting down, up from a squat getting up, seated between. */
const SITTING = { down: 0.75, up: 0.35, seated: 1 };

/**
 * One pose per step of `story`, the clip's moment furthest from standing still. Sitting comes from the sequence itself –
 * the steps between `sit_down` and `stand_up` are done sitting, as the worlds play them (`FrameResult.sitting`).
 */
export function routePoses(story: Story): Pose[] {
  let seated = false;
  return story.sequence.steps.map((step, i) => {
    if (step.movement === "sit_down") {
      seated = true;
      return sitDown(restPose(), SITTING.down);
    }
    if (step.movement === "stand_up") {
      seated = false;
      return sitDown(restPose(), SITTING.up);
    }
    const motion = movement(step.movement).motion;
    const length = Math.min(SEARCH, story.demo[i] + step.seconds);
    let best = clipPose(motion, 0);
    let bestAway = -1;
    for (let t = 0; t <= length; t += SAMPLE) {
      const pose = clipPose(motion, t);
      const away = awayFromRest(pose);
      if (away > bestAway) {
        best = pose;
        bestAway = away;
      }
    }
    // A big step aside keeps its spread legs but stays in its picture: shifted all the way, the body left the tile.
    best.shift = Math.max(-MAX_SHIFT, Math.min(MAX_SHIFT, best.shift));
    return seated ? sitDown(best, SITTING.seated) : best;
  });
}
