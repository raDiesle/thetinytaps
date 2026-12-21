import { expect, test } from "bun:test";
import { isTest, read, sourceFiles } from "./testSources";

// Code review, December 2026: tests walking `src` themselves went through its 25,000 recordings in each test process
// (4.7 s on a busy Mac) and timed out by the dozen. They list files with `sourceFiles`, which asks git.
test("no test walks a folder on the disk itself", () => {
  const walkers = sourceFiles()
    .filter((file) => isTest(file) && file !== "testSources.test.ts")
    .filter((file) => /readdirSync\([^)]*recursive/.test(read(`src/${file}`)));
  expect(walkers).toEqual([]);
});

test("sourceFiles lists a folder alike, given relative or absolute", () => {
  const relative = sourceFiles("src/lib");
  expect(relative).toContain("voice.ts");
  expect(sourceFiles(`${process.cwd()}/src/lib`)).toEqual(relative);
  expect(relative.some((file) => file.startsWith("src/") || file.startsWith("/"))).toBe(false);
});
