import { expect, test } from "bun:test";
import { afterAwake } from "../tools/chrome";

// A render (`bun run video`) must outlive the Mac's sleep: a closed lid only pauses it. Blocking the event loop is what a
// sleep looks like to a timer – when it runs again, far more time has passed than it was there for.
test("a call's limit counts only the time awake, so a sleeping Mac doesn't end a render", async () => {
  let ended = false;
  afterAwake(300, () => (ended = true), 50);
  Bun.sleepSync(600);
  await Bun.sleep(100);
  expect(ended).toBe(false);
  await Bun.sleep(500);
  expect(ended).toBe(true);
});

test("an answer in time stops the limit", async () => {
  let ended = false;
  afterAwake(60, () => (ended = true), 20)();
  await Bun.sleep(150);
  expect(ended).toBe(false);
});
