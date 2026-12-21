import { describe, expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { isRedrawn, redrawn } from "../../tools/pictureMade";
import { PICTURE_QUEUE, type QueuedPicture } from "./pictureQueue";
import { BOOK_STYLE, CUTOUT_STYLE, ENGINES, jobOf, PICTURE_1K, planQueue } from "./pictureQueuePlan";

const picture = (id: string, more: Partial<QueuedPicture> = {}): QueuedPicture => ({
  id,
  file: `src/games/x/bilder/${id}.webp`,
  use: id,
  prompt: `A ${id}`,
  aspect: "1:1",
  size: "512",
  transparent: true,
  date: "2026-11-02",
  ...more,
});

describe("picture queue", () => {
  test("ids and files are unique", () => {
    expect(new Set(PICTURE_QUEUE.map((p) => p.id)).size).toBe(PICTURE_QUEUE.length);
    expect(new Set(PICTURE_QUEUE.map((p) => p.file)).size).toBe(PICTURE_QUEUE.length);
  });

  // The management page shows every queued picture as still to make, so a made one must leave the queue.
  test("a queued picture is not made yet", () => {
    for (const p of PICTURE_QUEUE.filter((p) => !p.redo)) expect(existsSync(p.file), `${p.id}: ${p.file} exists – take it out of the queue`).toBe(false);
  });

  // A redone picture keeps its file name: `bun run image` notes its new content (tools/pictureMade.ts), and once made it
  // leaves `redo` in the same commit – left there, every later cloud session would draw and pay for it again.
  test("a picture drawn again is taken off redo, and only redone pictures waiting are noted", () => {
    for (const p of PICTURE_QUEUE) expect(isRedrawn(p), `${p.id} is drawn again – take it off \`redo\` (or put it on the story's MADE)`).toBe(false);
    const redoing = new Set(PICTURE_QUEUE.filter((p) => p.redo).map((p) => p.id));
    for (const id of Object.keys(redrawn()))
      expect(redoing.has(id), `${id} in src/content/picturesRedrawn.json is no redone picture waiting – take its line out`).toBe(true);
  });

  test("options are ones `bun run image` takes", () => {
    for (const p of PICTURE_QUEUE) {
      expect(p.file, p.id).toMatch(/\.(webp|png|jpe?g)$/);
      expect(p.date, p.id).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      if (p.aspect) expect(Object.keys(PICTURE_1K), p.id).toContain(p.aspect);
      if (p.size) expect(p.size, p.id).toMatch(/^\d+(x\d+)?$/);
      if (p.key) expect(p.key, p.id).toMatch(/^[0-9a-f]{6}$/i);
      for (const ref of p.ref ?? []) expect(existsSync(ref) || PICTURE_QUEUE.some((q) => q.file === ref), `${p.id}: --ref ${ref}`).toBe(true);
    }
  });
});

describe("queue plan", () => {
  test("four small pictures alike share one sheet, made now", () => {
    const plan = planQueue(["a", "b", "c", "d"].map((id) => picture(id)));
    expect(plan.now).toHaveLength(1);
    expect(plan.now[0].grid).toBe("2x2");
    expect(plan.waiting).toHaveLength(0);
  });

  test("what doesn't fill a sheet waits, the full part goes now", () => {
    const plan = planQueue(["a", "b", "c", "d", "e"].map((id) => picture(id)));
    expect(plan.now.map((s) => s.pictures.length)).toEqual([4]);
    expect(plan.waiting).toEqual([expect.objectContaining({ grid: "2x2", missing: 3 })]);
  });

  test("only a picture drawn alone goes now on its own, at 1K", () => {
    const frame = picture("frame", { alone: "second frame" });
    const plan = planQueue([picture("card", { aspect: "4:3", size: "1200x900", transparent: false }), frame]);
    expect(plan.now.map((s) => [s.grid, s.engine, s.pictures[0].id])).toEqual([[undefined, "sheet1k", "frame"]]);
    expect(jobOf(plan.now[0])).toEqual(expect.objectContaining({ model: ENGINES.sheet1k.model }));
    expect(jobOf(plan.now[0]).imageSize).toBeUndefined();
  });

  // A request costs the same with two or four pictures: small ones four to a 1K sheet, big ones four to a 2K sheet
  // (A-33: 0.0073 $ a picture instead of 0.019 $ alone).
  test("big pictures and whole ones share a 2K sheet", () => {
    for (const more of [{ size: "1200x900" }, { size: undefined }]) {
      const plan = planQueue(["a", "b", "c", "d"].map((id) => picture(id, { aspect: "4:3", transparent: false, ...more })));
      expect(plan.now.map((s) => [s.grid, s.engine])).toEqual([["2x2", "sheet2k"]]);
      expect(jobOf(plan.now[0])).toEqual(expect.objectContaining({ model: ENGINES.sheet2k.model, imageSize: "2K", thinking: "minimal" }));
    }
    expect(planQueue(["a", "b", "c", "d"].map((id) => picture(id))).now[0].engine).toBe("sheet1k");
  });

  // User decision, November 2026: never a picture alone where a sheet works, always the cheapest way.
  test("in the real queue only pictures that must be drawn alone take a request of their own", () => {
    for (const sheet of planQueue(PICTURE_QUEUE).now) if (!sheet.grid) expect(sheet.pictures[0].alone, sheet.pictures[0].id).toBeDefined();
  });

  test("pictures that differ in style, size or references never share a sheet", () => {
    const plan = planQueue([picture("a"), picture("b", { size: "400" }), picture("c", { ref: ["r.webp"] }), picture("d", { transparent: false })]);
    expect(plan.waiting).toHaveLength(4);
  });

  test("forced, a short sheet comes now with variants in its spare panels", () => {
    const plan = planQueue([picture("a"), picture("b"), picture("c")], ["b"]);
    expect(plan.waiting).toHaveLength(0);
    const job = jobOf(plan.now[0]);
    expect(job.grid).toBe("2x2");
    expect(job.out).toEqual(["a", "b", "c"].map((id) => `src/games/x/bilder/${id}.webp`).concat(".image-raw/variants/a-2.webp"));
    expect(job.panels).toHaveLength(4);
  });

  test("three panels of one scene fill a 2×2 sheet, the spare cell a variant of the first", () => {
    const panels = ["m", "n", "e"].map((id) => ({ file: `src/games/x/bilder/${id}.webp`, prompt: `A ${id}` }));
    const job = jobOf(planQueue([picture("m", { panels })]).now[0]);
    expect(job.grid).toBe("2x2");
    expect(job.out).toEqual([...panels.map((p) => p.file), ".image-raw/variants/m-2.webp"]);
    expect(job.panels).toEqual(["A m", "A n", "A e", "Another version of this picture: A m"]);
  });

  test("forced alone, a picture gets the whole request", () => {
    const job = jobOf(planQueue([picture("a")], "all").now[0]);
    expect(job.grid).toBeUndefined();
    expect(job.prompt).toEndWith("A a");
  });

  test("a picture waits for its reference still in the queue", () => {
    const first = picture("first", { transparent: false, size: undefined, alone: "story picture" });
    const plan = planQueue([first, picture("second", { ref: [first.file] })]);
    expect(plan.blocked.map((b) => b.picture.id)).toEqual(["second"]);
    expect(jobOf(plan.now[0]).prompt.startsWith(BOOK_STYLE)).toBe(true);
  });
});

// The skill /bild-erzeugen shows the style block to write by hand; the queue adds BOOK_STYLE itself. Both must say the same.
test("the skill's style block is the queue's", () => {
  const skill = readFileSync(".claude/skills/bild-erzeugen/SKILL.md", "utf8");
  const block = /## Style[\s\S]*?```\n([\s\S]*?)```/.exec(skill)?.[1] ?? "";
  expect(block.replace(/\s+/g, " ").trim()).toBe(BOOK_STYLE);
});

// Every fox and bear wears clothes (user feedback, November 2026): both style blocks say so, so no picture forgets it.
test("both style blocks dress the fox and the bear", () => {
  for (const style of [BOOK_STYLE, CUTOUT_STYLE]) expect(style).toContain("Every fox and bear wears clothes.");
});

// Calm pages came back with an angry-looking fox (user feedback, 12 November 2026: „diesen Fehler machst du öfter“).
test("both style blocks ask for friendly faces", () => {
  for (const style of [BOOK_STYLE, CUTOUT_STYLE]) expect(style).toContain("never slanting down towards the nose, also while someone concentrates on a task");
});

// The user only wants to know how many pictures wait, never to read and approve prompts there (November 2026).
test("the management page shows how many pictures wait, and no prompts to review", () => {
  // Folded into the Claude Cloud status at the top since 21 November 2026, its line naming how many are open now.
  const page = readFileSync("src/components/CloudQueueStatus.tsx", "utf8");
  const queue = readFileSync("src/components/PictureQueue.tsx", "utf8");
  expect(page).toContain("<PictureQueue />");
  expect(queue).toMatch(/<h3>[\s\S]*?PICTURE_QUEUE\.length[\s\S]*?<\/h3>/);
  for (const source of [page, queue]) {
    expect(source).not.toMatch(/picturePrompts|PICTURE_PROMPTS|Bildvorschl/);
  }
});

// User decision, 21 December 2026: every picture comes from Nano Banana 3 – it keeps a story's things and a moving
// scene's background the same – thinking as little as it can, since thinking only costs.
test("every engine of the queue is Nano Banana 3 with minimal thinking", () => {
  for (const engine of Object.values(ENGINES)) expect(engine).toEqual(expect.objectContaining({ model: "gemini-nano-banana-3", thinking: "minimal" }));
});
