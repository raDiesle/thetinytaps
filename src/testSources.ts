import { readdirSync, readFileSync } from "node:fs";
import { relative, resolve } from "node:path";

// Many tests look through the app's sources. Walking `src` and reading each file once per process, instead of once per
// test, keeps the serial run (`bun test`, CI) short; `bun test --parallel` runs each file in a process of its own.

const files = new Map<string, string[]>();
const texts = new Map<string, string>();
let rules: { file: string; selector: string; body: string }[] | undefined;

/** Whether a path is a test file (`*.test.ts` or `*.test.tsx`), which is never "source" (a filter on `.test.ts` alone lets `.test.tsx` through). */
export const isTest = (path: string): boolean => /\.test\.tsx?$/.test(path);

/** Lines of a git command's output, or undefined where git can't answer (no repository). */
function gitLines(args: string[]): string[] | undefined {
  const run = Bun.spawnSync(["git", ...args]);
  return run.success ? run.stdout.toString().split("\n").filter(Boolean) : undefined;
}

/**
 * Every file below `dir` (default `src`), as paths relative to `dir`, listed once per process. Do not change the array.
 * Asks git (tracked and untracked files, ignored and deleted ones left out) rather than walking the disk: `src` holds
 * about 25,000 recordings, and walking them took 4.7 s per test process on a busy Mac against git's 0.3 s – enough to
 * time out dozens of tests whenever several sessions ran at once (code review, December 2026). Without git it walks.
 */
export function sourceFiles(dir = "src"): string[] {
  // git answers relative to the working directory, whether `dir` was given relative or absolute (`import.meta.dir`).
  const key = relative(process.cwd(), resolve(dir));
  let list = files.get(key);
  if (!list) {
    const listed = gitLines(["ls-files", "--cached", "--others", "--exclude-standard", "--deduplicate", "--", key]);
    const deleted = new Set(gitLines(["ls-files", "--deleted", "--", key]) ?? []);
    list = listed
      ? listed.filter((path) => !deleted.has(path)).map((path) => path.slice(key.length + 1))
      : readdirSync(dir, { recursive: true, encoding: "utf8" });
    files.set(key, list);
  }
  return list;
}

/** A file's text (UTF-8), read once per process. */
export function read(path: string): string {
  let text = texts.get(path);
  if (text === undefined) {
    text = readFileSync(path, "utf8");
    texts.set(path, text);
  }
  return text;
}

/** Every CSS rule in `src` (file relative to `src`, selector and body), roughly split – enough for flat rules and rules inside one @media. Built once. */
export function cssRules(): { file: string; selector: string; body: string }[] {
  rules ??= sourceFiles()
    .filter((file) => file.endsWith(".css"))
    .flatMap((file) =>
      [
        ...read(`src/${file}`)
          .replace(/\/\*[\s\S]*?\*\//g, "")
          .matchAll(/([^{}]+)\{([^{}]*)\}/g),
      ].map(([, selector, body]) => ({ file, selector: selector.trim(), body })),
    );
  return rules;
}
