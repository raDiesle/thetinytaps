import { describe, expect, test } from "bun:test";
import { APP_LANGUAGES } from "@/lib/language";
import { buildBath } from "./bath";
import { buildBuilding } from "./building";
import { LEVELS } from "./catalog";
import { buildCircus } from "./circus";
import { secondsLabel } from "./content";
import { buildFarm } from "./farm";
import { buildGarden } from "./garden";
import { buildKitchen } from "./kitchen";
import { buildLight } from "./light";
import { buildMachine } from "./machine";
import { buildNight } from "./night";
import type { MarbleLevel } from "./settings";
import { layOutRow, pickAnimals, plannedSeconds } from "./sneeze";
import { buildSpace } from "./space";
import { buildCarWash } from "./carwash";
import { buildTidy } from "./tidy";
import { buildWater } from "./water";

// Every level's card tells how long it runs after its tap (`LevelEntry.seconds`; user request, 16 December 2026: not
// only the marble runs). The number stands in the catalog, since the menu loads no level, so it is checked here against
// the level itself. What must be simulated is checked where it is: the runs in track.test.ts, „Alles fällt um“ in
// topple.test.ts, the Nagelbrett in pegs.test.ts.
const RUNS_FOR: Partial<Record<MarbleLevel, () => number>> = {
  machine: () => buildMachine().duration,
  kitchen: () => buildKitchen().duration,
  garden: () => buildGarden().duration,
  building: () => buildBuilding().duration,
  circus: () => buildCircus().duration,
  space: () => buildSpace().duration,
  light: () => buildLight().duration,
  bath: () => buildBath().duration,
  farm: () => buildFarm().duration,
  night: () => buildNight().duration,
  tidy: () => buildTidy().duration,
  carwash: () => buildCarWash().duration,
  sneeze: () => plannedSeconds(layOutRow(pickAnimals(() => 0.5))),
  water: () => buildWater().stretches.reduce((sum, s) => sum + s.duration, 0),
};
/** Checked in a test of their own, by simulating them. */
const SIMULATED: MarbleLevel[] = ["topple", "pegs"];

describe("the seconds on a level's card", () => {
  test.each(LEVELS.filter((l) => l.kind !== "runs" && !SIMULATED.includes(l.id)))("$id runs as long as its card tells", ({ id, seconds }) => {
    const real = RUNS_FOR[id]?.() ?? Number.NaN;
    expect(Math.abs(seconds - real), `${id}: ${real.toFixed(1)} s`).toBeLessThanOrEqual(2.5);
  });

  test("every level tells its seconds, rounded to five, as a plain number without „≈“ in every language", () => {
    for (const { id, seconds } of LEVELS) {
      expect(seconds, id).toBeGreaterThan(0);
      expect(seconds % 5, id).toBe(0);
      const label = secondsLabel(seconds);
      for (const language of APP_LANGUAGES) expect(label[language], `${id} ${language}`).toMatch(new RegExp(`^${seconds}\\D+$`));
    }
  });
});
