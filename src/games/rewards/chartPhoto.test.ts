import { describe, expect, test } from "bun:test";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { defaultDraft, draftInSpan, SPANS } from "./ChartEditor";
import { FRAME_RATIOS, frameRatio, newPhotoKey, PHOTO_KEY, PHOTO_MAX_SIDE, photoKeysOf, scaledSize } from "./chartPhoto";
import { FRAME_SHARE } from "./photoEdit";
import { distinctSteps } from "./plan";
import { SheetTitle } from "./SheetTitle";

// User feedback, 17 December 2026: „man muss auch Leerzeichen im Text des Plans oben machen können“.
test("a space typed in a chart's heading stays in the field", () => {
  const field = (typed: string, title: string) =>
    renderToStaticMarkup(createElement(SheetTitle, { title, typed, auto: "Tag", editing: true, onTitle: () => {} }));
  expect(field("Mein ", "Mein")).toContain('value="Mein "');
  expect(field("", "Tag")).toContain('value=""');
});

describe("the photo of the child on a chart", () => {
  // User request, 17 December 2026: „entferne die Möglichkeit, die Position des Bildes auf dem Plan zu positionieren“.
  test("the photo has one place, and a tap on it opens the photo window at once", () => {
    const editor = readFileSync(join(import.meta.dir, "ChartEditor.tsx"), "utf8");
    expect(editor).toContain('edit === "photo") pickPhoto({ child: true');
    expect(editor).not.toContain("PhotoPlace");
  });

  // Same request: „ohne Rahmen sollte wirklich keinen Rahmen haben, auch keinen kleinen weißen“ – the sheet's own rim
  // lay round every photo, so „Ohne“ looked like a white frame and the white frame was twice as wide.
  test("the sheet draws no rim round the photo: its frame is in the picture", () => {
    const css = readFileSync(join(import.meta.dir, "rewards.css"), "utf8");
    const rule = css.match(/\n\.rw-portrait \{[^}]*\}/)?.[0] ?? "";
    expect(rule).toContain("--rw-portrait-h");
    expect(rule).not.toMatch(/padding|border:|background/);
    expect(FRAME_SHARE.none).toBe(0);
    expect(FRAME_SHARE.print).toBeLessThanOrEqual(0.05);
  });

  // Same request: no words and no sticker on the child's photo, and lying is the first shape offered and the one picked.
  test("the child's photo starts lying and offers no words or sticker", () => {
    const window = readFileSync(join(import.meta.dir, "PhotoEditor.tsx"), "utf8");
    expect(window).toContain('target.child ? "landscape" : "square"');
    expect(window).toContain('["landscape", "square", "portrait"] as const');
    expect(window).toContain("{!target.onCard && !target.child && (");
  });

  test("the frame keeps the photo's shape within its limits, a portrait's where it is unknown", () => {
    expect(frameRatio(undefined)).toBe(4 / 5);
    expect(frameRatio({ key: "foto-a-b", ratio: 0 })).toBe(4 / 5);
    expect(frameRatio({ key: "foto-a-b", ratio: Number.NaN })).toBe(4 / 5);
    expect(frameRatio({ key: "foto-a-b", ratio: 1 })).toBe(1);
    expect(frameRatio({ key: "foto-a-b", ratio: 0.2 })).toBe(FRAME_RATIOS.min);
    expect(frameRatio({ key: "foto-a-b", ratio: 5 })).toBe(FRAME_RATIOS.max);
  });

  test("a photo is stored at most PHOTO_MAX_SIDE on its longest side, keeping its shape, never made bigger", () => {
    expect(scaledSize(4000, 3000)).toEqual({ width: PHOTO_MAX_SIDE, height: 900 });
    expect(scaledSize(1600, 2000)).toEqual({ width: 960, height: PHOTO_MAX_SIDE });
    expect(scaledSize(640, 480)).toEqual({ width: 640, height: 480 });
    expect(scaledSize(0, 0).width).toBeGreaterThan(0);
  });

  test("a photo's key is random and tells nothing about the picture or the child", () => {
    const keys = new Set(Array.from({ length: 50 }, newPhotoKey));
    expect(keys.size).toBe(50);
    for (const key of keys) expect(key).toMatch(PHOTO_KEY);
  });

  test("the photos kept are exactly those a chart names", () => {
    const keys = photoKeysOf([{ photo: { key: "foto-a-1" } }, {}, { photo: { key: "foto-b-2" } }, { photo: { key: "foto-a-1" } }]);
    expect([...keys].sort()).toEqual(["foto-a-1", "foto-b-2"]);
  });

  test("a task's or card's own photo (T-13) is kept too, and a board's weekday numbers are no cards", () => {
    const keys = photoKeysOf([
      { tasks: [{ photo: "foto-t-1" }, {}], days: [1, 2, 3] },
      { photo: { key: "foto-c-1" }, days: [[{ photo: "foto-s-1" }, {}], [], [{ photo: "foto-s-2" }]] },
    ]);
    expect([...keys].sort()).toEqual(["foto-c-1", "foto-s-1", "foto-s-2", "foto-t-1"]);
  });

  test("a part's own sign (an own photo for the morning) is kept too", () => {
    const keys = photoKeysOf([{ partSigns: { morning: { photo: "foto-m-1" }, evening: {} } }]);
    expect([...keys]).toEqual(["foto-m-1"]);
  });

  test("a reward's own photo is kept too: a chart's, and each collecting way's (user request, 4 December 2026)", () => {
    const keys = photoKeysOf([{ reward: { photo: "foto-r-1" } }, { reward: null, tasks: [{ reward: { photo: "foto-r-2" } }, { reward: null }] }]);
    expect([...keys].sort()).toEqual(["foto-r-1", "foto-r-2"]);
  });

  test("a card with its own photo is printed as a card of its own, beside the same card without", () => {
    const start = defaultDraft("de");
    if (start.type !== "plan") throw new Error("the wizard starts on a plan");
    const [first] = start.plan.days[0];
    const plan = { ...start.plan, same: false, days: [[first], [{ ...first, photo: "foto-s-1" }], [first]] };
    expect(distinctSteps(plan).map((step) => step.photo)).toEqual([undefined, "foto-s-1"]);
  });

  test("another Zeitraum in the wizard keeps the photo", () => {
    const photo = { key: "foto-a-1", ratio: 0.75 };
    const start = defaultDraft("de");
    if (start.type !== "plan") throw new Error("the wizard starts on a plan");
    const draft = { ...start, plan: { ...start.plan, photo } };
    for (const span of SPANS) {
      const moved = draftInSpan(span, draft, "de");
      expect(moved.type === "board" ? moved.board.photo : moved.plan.photo, span.id).toEqual(photo);
    }
  });
});

/** The files of the rewards' folder that are code, not tests. */
const FOLDER = import.meta.dir;
const ROOT = join(FOLDER, "../../..");
const codeIn = (dir: string): string[] =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return name === "stimme" || name === "bilder" || name === "node_modules" ? [] : codeIn(path);
    return /\.(ts|tsx)$/.test(name) && !/\.test\.tsx?$/.test(name) ? [path] : [];
  });

describe("the photo never leaves the device", () => {
  const photoFiles = [
    "chartPhoto.ts",
    "photoStore.ts",
    "ChildPhoto.tsx",
    "PhotoEditor.tsx",
    "photoEdit.ts",
    "photoHints.ts",
    "photoDraw.ts",
    "PhotoOnCard.tsx",
    "photoSwatches.tsx",
    "ownPhotos.ts",
  ].map((name) => join(FOLDER, name));

  test("only photoStore.ts touches IndexedDB, and only the photo window, its drawing, the page and the photo itself use the store", () => {
    for (const file of codeIn(join(ROOT, "src"))) {
      const code = readFileSync(file, "utf8");
      const name = relative(FOLDER, file);
      if (/\bindexedDB\b/.test(code)) expect(name, "IndexedDB is used only by the photo store").toBe("photoStore.ts");
      if (/from "\.\/photoStore"|photoStore"/.test(code))
        expect(["PhotoEditor.tsx", "photoDraw.ts", "RewardsGame.tsx", "ChildPhoto.tsx"], name).toContain(name);
    }
  });

  test("the photo's files send, log and store nothing elsewhere", () => {
    for (const file of photoFiles) {
      const code = readFileSync(file, "utf8");
      for (const banned of [
        /\btrack\(/,
        /@\/lib\/analytics/,
        /localStorage/,
        /sessionStorage/,
        /\bfetch\(/,
        /sendBeacon/,
        /console\./,
        /\blocation\b/,
        /navigate\(/,
        /searchParams/,
        /pictureQueue|bilder\/prompts/,
      ]) {
        expect(banned.test(code), `${relative(ROOT, file)} uses ${banned}`).toBe(false);
      }
    }
  });

  test("a photo is shrunk and re-encoded as JPEG in a canvas, upright by its own orientation", () => {
    const store = readFileSync(join(FOLDER, "photoStore.ts"), "utf8");
    expect(store).toContain('imageOrientation: "from-image"');
    expect(store).toContain("scaledSize(");
    expect(store).toContain('"image/jpeg"');
  });

  test("the file picker takes only pictures", () => {
    expect(readFileSync(join(FOLDER, "PhotoEditor.tsx"), "utf8")).toMatch(/type="file"[^>]*accept="image\/\*"/);
  });
});
