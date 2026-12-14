import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { buildKitchen } from "./kitchen";
import { eventsBy } from "./MachineStage";

// R-01: held ⏪ runs a machine's clock back, and every event it passes must play again on the way forwards.
test("rewinding to a moment leaves exactly the events after it to play again", () => {
  const { events, duration } = buildKitchen();
  expect(eventsBy(events, -1)).toBe(0);
  expect(eventsBy(events, duration + 1)).toBe(events.length);
  for (let t = 0; t <= duration; t += 0.37) {
    const n = eventsBy(events, t);
    expect(events.slice(0, n).every((e) => e.at <= t)).toBe(true);
    expect(events.slice(n).every((e) => e.at > t)).toBe(true);
  }
});

test("the rewind runs only while held: the button lets go on every way a press can end", () => {
  const source = readFileSync(new URL("./RewindButton.tsx", import.meta.url), "utf8");
  for (const end of ['"pointerup"', '"pointercancel"', '"blur"', '"keyup"', "onKeyUp="]) expect(source).toContain(end);
  // A machine shown again never starts out rewinding.
  expect(source).toContain("useEffect(() => () => rewinding.set(false), [])");
});
