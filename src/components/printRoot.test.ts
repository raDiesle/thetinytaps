import { expect, test } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

// While printing, everything but the sheets is hidden by one rule, in `printRoot.css`. The Belohnungstafel once hid
// `body > :not(.rw-print-root)` in its own CSS, which the shelf preloads with every game's: any other game's print
// came out blank. A game prints through `PrintRoot` and never hides the page itself.

const cssFiles = readdirSync("src", { recursive: true, encoding: "utf8" })
  .filter((file) => file.endsWith(".css") && !file.includes("stimme"))
  .map((file) => join("src", file));

test("only printRoot.css hides the page while printing", () => {
  const hiding = cssFiles.filter((file) => /body\s*>\s*:not\(/.test(readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\//g, "")));
  expect(hiding).toEqual([join("src", "components", "printRoot.css")]);
});
