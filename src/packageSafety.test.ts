import { expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

// Installing packages is where a supply-chain attack gets in, so bunfig.toml keeps Bun careful
// (see the comments there). These checks fail when a setting is loosened or another package
// manager's files come back.

const ROOT = join(import.meta.dir, "..");
const bunfig = Bun.TOML.parse(readFileSync(join(ROOT, "bunfig.toml"), "utf8")) as { telemetry?: boolean; install?: Record<string, unknown> };
const install = bunfig.install ?? {};
const pkg = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8")) as {
  packageManager?: string;
  trustedDependencies?: string[];
  scripts?: Record<string, string>;
};

test("installs come only from the public npm registry and only versions at least 3 days old", () => {
  expect(install.registry).toBe("https://registry.npmjs.org/");
  expect(install.minimumReleaseAge).toBeGreaterThanOrEqual(3 * 24 * 60 * 60);
});

test("packages run no install scripts and nothing is installed on the fly", () => {
  expect(install.ignoreScripts).toBe(true);
  expect(install.auto).toBe("disable");
  // Present and empty: an empty list switches off Bun's built-in list of popular packages allowed to run their
  // install scripts, while leaving it out would keep that list.
  expect(pkg.trustedDependencies).toEqual([]);
  expect(bunfig.telemetry).toBe(false);
});

test("package.json has no lifecycle scripts, and no pre… or post… script runs unseen around another", () => {
  // `bun run build` also runs `prebuild` and `postbuild` when they exist, and installing runs `preinstall`, `install`,
  // `postinstall` and `prepare`: code nobody asked for when typing the command. Put such a step into the script itself.
  const names = Object.keys(pkg.scripts ?? {});
  const lifecycle = ["preinstall", "install", "postinstall", "prepare", "prepublish", "prepublishOnly", "prepack", "postpack", "preuninstall", "postuninstall"];
  expect(names.filter((name) => lifecycle.includes(name))).toEqual([]);
  expect(names.filter((name) => names.includes(`pre${name}`) || names.includes(`post${name}`))).toEqual([]);
});

test("the lockfile is text, and the deploy installs exactly what it says", () => {
  expect(install.saveTextLockfile).toBe(true);
  expect(existsSync(join(ROOT, "bun.lockb"))).toBe(false);
  const deploy = readFileSync(join(ROOT, ".github/workflows/deploy.yml"), "utf8");
  expect(deploy).toContain("bun install --frozen-lockfile");
  // Never skip the integrity check of what is downloaded, nor trust a package to run its scripts.
  for (const flag of ["--no-verify", "--trust", "pm trust"]) expect(deploy).not.toContain(flag);
});

test("the lockfile records the empty trustedDependencies of package.json", () => {
  // Without it every `bun install` in a fresh worktree wrote the line into bun.lock and left it uncommitted there
  // (December 2026), and a frozen install would refuse a lockfile out of step with package.json.
  expect(readFileSync(join(ROOT, "bun.lock"), "utf8")).toContain('"trustedDependencies": [],');
});

test("Bun is the only package manager", () => {
  expect(pkg.packageManager).toStartWith("bun@");
  expect(existsSync(join(ROOT, "bun.lock"))).toBe(true);
  for (const other of ["yarn.lock", "package-lock.json", "pnpm-lock.yaml", ".yarnrc.yml", ".npmrc"]) expect(existsSync(join(ROOT, other)), other).toBe(false);
});

test("docs, skills, scripts and tests say bun, not yarn, npx or Rstest (branches started before the move still might)", () => {
  // git grep finds the few files that might hold such a word in one quick pass, and only those are read: walking src/
  // (about 25,000 recordings) and then reading its 3,000 sources one by one made this test pass its 5 s under the load
  // of a parallel verify in low power mode (December 2026). --untracked also searches new files not yet added.
  const candidates = Bun.spawnSync(
    [
      "git",
      "grep",
      "-l",
      "--untracked",
      "-E",
      "(yarn|npx) [a-z]|@rstest/core",
      "--",
      "CLAUDE.md",
      "README.md",
      "scripts",
      "src/*.md",
      "src/*.ts",
      "src/*.tsx",
      "src/*.mjs",
      ".claude/skills",
    ],
    { cwd: ROOT },
  );
  const files = candidates.stdout
    .toString()
    .split("\n")
    .filter((f) => /^(CLAUDE|README)\.md$|^scripts\/|\.(md|ts|tsx|mjs)$/.test(f));
  const old = /\b(?:yarn|npx) (?!or |and )[a-z]|@rstest\/core/;
  const found = files.filter((f) => f !== "src/packageSafety.test.ts" && old.test(readFileSync(join(ROOT, f), "utf8")));
  expect(found).toEqual([]);
});

test("every dependency is pinned to one exact version", () => {
  const all = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8")) as {
    dependencies?: Record<string, string>;
    devDependencies?: Record<string, string>;
  };
  const loose = Object.entries({ ...all.dependencies, ...all.devDependencies }).filter(([, version]) => !/^\d+\.\d+\.\d+$/.test(version));
  expect(loose).toEqual([]);
});
