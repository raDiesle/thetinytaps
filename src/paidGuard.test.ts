import { describe, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { banner, summary, waitingBatchPictures } from "../tools/paidGuard";

// What a paid run made in a cloud session's container is lost with it unless it is pushed (a picture) or on R2 (a
// recording), and the queues would then make and pay for it again (user request, 21 December 2026). tools/paidGuard.ts
// names such files as a red box at the end of every cloud turn, of `bun run paid` and of `bun run ship`.
describe("paid-file guard", () => {
  const unsaved = [{ what: "pictures not committed", files: Array.from({ length: 10 }, (_, i) => `src/x/bilder/p${i}.webp`), fix: "commit them" }];

  test("the box names what would be lost, a few files and what to do", () => {
    const box = banner(unsaved, false);
    expect(box).toContain("BEZAHLTE DATEIEN SIND NICHT GESICHERT");
    expect(box).toContain("10 × pictures not committed");
    expect(box).toContain("src/x/bilder/p0.webp");
    expect(box).toContain("… and 2 more");
    expect(box).toContain("→ commit them");
    expect(summary(unsaved)).toBe("10 × pictures not committed → commit them");
  });

  test("a Gemini batch still running counts as unsaved until its pictures are saved", () => {
    const dir = mkdtempSync(join(tmpdir(), "batches-"));
    mkdirSync(join(dir, "done"));
    const job = (out: string) => ({ outs: [`/work/repo/${out}`] });
    writeFileSync(join(dir, "batches-a.json"), JSON.stringify({ checkout: "/work/repo", jobs: [job("src/a.webp"), job("src/b.webp")] }));
    writeFileSync(join(dir, "done", "batches-old.json"), JSON.stringify({ checkout: "/work/repo", jobs: [job("src/old.webp")] }));
    expect(waitingBatchPictures(dir)).toEqual(["src/a.webp", "src/b.webp"]);
    expect(waitingBatchPictures(join(dir, "missing"))).toEqual([]);
    expect(readFileSync("scripts/gemini-image.mjs", "utf8")).toContain('join(git("rev-parse", "--path-format=absolute", "--git-common-dir"), "image-batches")');
  });

  test("a cloud session's every turn, the paid run and ship ask the guard", () => {
    const settings = JSON.parse(readFileSync(".claude/settings.json", "utf8"));
    const stop = JSON.stringify(settings.hooks.Stop);
    expect(stop).toContain("tools/paidGuard.ts --hook");
    expect(readFileSync("tools/ship.ts", "utf8")).toContain("reportUnsaved");
    const paid = readFileSync("scripts/paid-queue.mjs", "utf8");
    expect(paid).toContain("reportUnsaved");
    // R2 must take a test file before the first credit is spent, and each job's takes go to R2 at once.
    expect(paid.indexOf("probeBucket(bucket)")).toBeGreaterThan(-1);
    expect(paid.indexOf("probeBucket(bucket)")).toBeLessThan(paid.indexOf("for (const job of jobs)"));
    expect(paid).toContain('run(["tools/pushMedia.ts", "push"])');
  });
});
