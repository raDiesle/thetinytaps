import { expect, test } from "bun:test";
import { QUIRKS, QUIRKS_PER_THING, quirkDealer } from "./trackQuirks";

/** A small seeded random, so a failure can be found again. */
const seeded = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};

test("every thing let out meets surprises the thing before didn't, and every surprise comes up", () => {
  for (let seed = 1; seed <= 40; seed++) {
    const deal = quirkDealer(seeded(seed));
    let before: string[] = [];
    const seen = new Set<string>();
    for (let n = 0; n < 60; n++) {
      const dealt = deal();
      expect(dealt).toHaveLength(QUIRKS_PER_THING);
      expect(new Set(dealt).size).toBe(QUIRKS_PER_THING);
      for (const q of dealt) expect(before).not.toContain(q);
      for (const q of dealt) seen.add(q);
      before = dealt;
      // Within one round (a basket's things) each surprise has come up at least once.
      if (n === Math.ceil(QUIRKS.length / QUIRKS_PER_THING) + 1) expect(seen.size).toBe(QUIRKS.length);
    }
  }
});
