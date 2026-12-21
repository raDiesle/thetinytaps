import { afterEach, expect, setSystemTime, test } from "bun:test";
import { readFileSync } from "node:fs";
import { preloadPage, registerPage } from "./preloadPages";
import { failureMemory, RETRY_AFTER_MS } from "./retryLater";
import { recordedVoice } from "./voice";

// A missing file never leads to an endless loop of requests (user request, 21 December 2026): what asks for a file by
// itself again and again – a reminder line, a render, a hover – gets the failure it had until RETRY_AFTER_MS passed.

afterEach(() => setSystemTime());
/** Moves the clock on by `ms`. */
const later = (ms: number) => setSystemTime(Date.now() + ms);

test("a failure is remembered for a while, then may be tried again, and forgotten once it came", () => {
  const memory = failureMemory();
  expect(memory.mayTry("a")).toBe(true);
  memory.failed("a");
  expect(memory.mayTry("a")).toBe(false);
  expect(memory.mayTry("b")).toBe(true);
  later(RETRY_AFTER_MS);
  expect(memory.mayTry("a")).toBe(true);
  memory.failed("a");
  memory.loaded("a");
  expect(memory.mayTry("a")).toBe(true);
  expect(RETRY_AFTER_MS).toBeGreaterThanOrEqual(10_000);
});

test("a page whose code failed is not fetched again at every hover", async () => {
  let fetches = 0;
  registerPage(["/nirgends/"], () => {
    fetches++;
    return Promise.reject(new Error("429"));
  });
  await preloadPage("/nirgends/")?.catch(() => undefined);
  for (let hover = 0; hover < 20; hover++) await preloadPage("/nirgends/")?.catch(() => undefined);
  expect(fetches).toBe(1);
  later(RETRY_AFTER_MS);
  await preloadPage("/nirgends/")?.catch(() => undefined);
  expect(fetches).toBe(2);
});

test("a voice's list of files that failed to come is not fetched again at every line", async () => {
  let fetches = 0;
  const voice = recordedVoice({
    xx: () => {
      fetches++;
      return Promise.reject(new Error("429"));
    },
  });
  for (let line = 0; line < 10; line++) await voice.prepare("xx");
  // "xx" also asks for English, which this voice has no part of.
  expect(fetches).toBe(1);
  later(RETRY_AFTER_MS);
  await voice.prepare("xx");
  expect(fetches).toBe(2);
});

test("every loader that forgets a failure to try again later asks the failure memory first", () => {
  for (const file of ["voice.ts", "lazyPart.ts", "preloadPages.ts", "sfx/core.ts", "musicFile.ts", "../games/scenes/catalog.ts"]) {
    expect(readFileSync(new URL(file, import.meta.url), "utf8")).toContain("failureMemory()");
  }
});
