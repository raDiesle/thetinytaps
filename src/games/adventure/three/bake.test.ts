import { expect } from "bun:test";
import * as THREE from "three";
import { heavyTest } from "@/heavyTest";
import { CLOUD_TRIP } from "../stories/cloudTrip";
import { FIRE_RESCUE } from "../stories/fireRescue";
import type { Story } from "../stories/story";
import { TREASURE_ISLAND } from "../stories/treasureIsland";
import { WINTER_FOREST } from "../stories/winterForest";
import { Guide } from "./guide";
import { quietStage, withoutScreen } from "./headless";
import { storyFrame, storyPose, storyTimes, worldPose } from "./player";
import { bakedFrom } from "./props";

/** How often the story is looked at, in seconds. */
const EVERY = 0.25;

/** What a story could change of a material and a baked part would no longer show. */
function lookOf(m: THREE.Material) {
  const s = m as THREE.MeshStandardMaterial;
  return [s.color?.getHexString(), s.emissive?.getHexString(), s.emissiveIntensity, s.opacity, s.visible, s.roughness, s.metalness].join(" ");
}

/**
 * The materials whose colours went into baked vertices (`bakeColours` in props.ts) and which the story still changes
 * while it plays, with the step and the time: such a change no longer shows on the baked part, so the material must be
 * marked `live`.
 */
function changedBakes(story: Story) {
  const stage = quietStage();
  const guide = new Guide();
  stage.scene.add(guide.root);
  const world = withoutScreen(() => story.build(stage, guide, () => {}));
  const sources = new Map<THREE.Material, string>();
  stage.scene.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    for (const m of [o.material].flat() as THREE.Material[]) for (const from of bakedFrom.get(m) ?? []) sources.set(from, lookOf(from));
  });
  const baked = sources.size;
  const changed: string[] = [];
  const { starts, total } = storyTimes(story);
  let before = -EVERY;
  for (let t = 0; t <= total; t += EVERY) {
    const f = storyFrame(story, starts, t, before, EVERY);
    before = t;
    const result = world.update(f);
    guide.apply(worldPose(storyPose(story, f, result.walking ? 1 : 0), result), t);
    world.afterPose?.(f);
    for (const [m, look] of sources)
      if (lookOf(m) !== look) {
        // Each material once, at its first change.
        changed.push(`a ${m.type} first ${look}, then ${lookOf(m)} in step ${f.opening === null ? f.step : "opening"} at ${t.toFixed(1)} s`);
        sources.delete(m);
      }
  }
  return { baked, changed };
}

for (const [name, story] of [
  ["Die Schatzinsel", TREASURE_ISLAND],
  ["Die Wolkenreise", CLOUD_TRIP],
  ["Fire Rescue", FIRE_RESCUE],
  ["Snowy Forest", WINTER_FOREST],
] as const)
  heavyTest(`${name}: no material baked by its colour changes while the story plays`, () => {
    const { baked, changed } = changedBakes(story);
    expect(baked).toBeGreaterThan(0);
    expect(changed).toEqual([]);
  });
