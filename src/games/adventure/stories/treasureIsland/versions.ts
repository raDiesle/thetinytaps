import type * as THREE from "three";
import type { StoryLength } from "../story";
import { MONKEY_Z, PARTY, v3 } from "./layout";
import { S, TRAVEL } from "./script";

// „Die Schatzinsel“ in three lengths (user request, November 2026): the long one is the whole story; the normal one
// goes up to the coconuts the monkeys throw, and the short one leaves out the coconuts' second and third round and the
// crank as well. Neither of them has the star boxes over the bridge. Both end where the coconuts stopped: the chest
// stands right in the way there, Ole walks up to it, Tapsi throws the gold up out of it, cheers and waves goodbye.
// Only the long one rows away from the island after the cheering (user request, December 2026): rowing with the
// double paddle is harder than paddling with the paws, so it comes only there, late, once the child has warmed up.

/** Which steps a version of the story plays and how Ole gets from one to the next. */
export interface IslandPlan {
  length: StoryLength;
  /** The steps of the whole story (`S`) it plays, in this order. */
  order: number[];
  /** Seconds of travel before each of them: longer where Ole walks past a station left out. */
  travel: number[];
  /** Where Ole stands for the treasure and Tapsi cheers (as `PARTY` in the whole story). */
  party: THREE.Vector3;
  /** False where the chest stands in the way: no raft, no key, no crabs carrying it up, no rowing away. */
  whole: boolean;
}

/** Ole needs this many seconds more where it walks past a station left out, by the step it walks to. */
type Longer = Partial<Record<number, number>>;

function plan(length: StoryLength, leave: number[], longer: Longer, party: THREE.Vector3): IslandPlan {
  const order = Object.values(S).filter((step) => !leave.includes(step));
  return { length, order, travel: order.map((step) => longer[step] ?? TRAVEL[step]), party, whole: leave.length === 0 };
}

/** Where the treasure is in the shorter versions: on the path a little past the monkeys' palms, before the apple tree. */
const IN_THE_WAY = v3(0, 0, MONKEY_Z - 1.4);

/** The steps after the coconuts, up to the treasure, and the rowing away after it: left out in the normal and the short version. */
const AFTER_THE_COCONUTS = [S.apples, S.riddle, S.webs, S.rope, S.key, S.sitBack, S.row];

/** The three versions, by length. */
export const PLANS: Record<StoryLength, IslandPlan> = {
  lang: plan("lang", [], {}, PARTY),
  // Over the bridge in one go (10.5 m) and up to the chest just past the monkeys (1.4 m), where the lid opens as Ole arrives.
  normal: plan("normal", [S.jump, ...AFTER_THE_COCONUTS], { [S.duck]: 5, [S.coins]: 4.2 }, IN_THE_WAY),
  // Also through the open gate straight to the coconuts (8.9 m), and from there up the bank to the chest (5.6 m).
  kurz: plan("kurz", [S.jump, S.gate, S.rollLeft, S.rollMiddle, S.monkeys, ...AFTER_THE_COCONUTS], { [S.duck]: 5, [S.roll]: 4.5, [S.coins]: 5.2 }, IN_THE_WAY),
};
