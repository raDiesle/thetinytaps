import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { MENU_RELOAD_GUARD_MS, MENU_STUCK_MS, mayReloadForMenu } from "./SiteSearch";

// A click on the shelf's „Menu“ never ends in nothing (user request, 21 December 2026: on a PC both did
// nothing on the live site): the loading paper shows at once, and a menu that doesn't come reloads the page with it open.

const source = (file: string) => readFileSync(join(import.meta.dir, file), "utf8");

describe("the shelf's menu when a click gets stuck", () => {
  test("a reload comes only once in a while, never in a loop", () => {
    const now = 1_000_000;
    expect(mayReloadForMenu(null, now)).toBe(true);
    expect(mayReloadForMenu(String(now - MENU_RELOAD_GUARD_MS - 1), now)).toBe(true);
    expect(mayReloadForMenu(String(now - 1000), now)).toBe(false);
    expect(mayReloadForMenu("not a time", now)).toBe(true);
    expect(MENU_STUCK_MS).toBeLessThan(MENU_RELOAD_GUARD_MS);
  });

  test("the menu's sign starts the watch as it is let go and clicked", () => {
    const search = source("SiteSearch.tsx");
    expect(search).toContain("onPointerUp={() => armMenu()}");
    expect(search).toMatch(/onClick=\{\(\) => \{\s*armMenu\(\);\s*setOpen\(true\);/);
  });

  test("the sheet ends the watch as it shows, its loading paper shows at once, and a failure reloads", () => {
    const search = source("SiteSearch.tsx");
    expect(search).toContain("useEffect(menuShown, [])");
    expect(search).toContain("<Suspense fallback={<MenuLoading />}>");
    expect(search).not.toContain("fallback={null}");
    expect(search).toMatch(/<MenuFailed>\s*<Suspense/);
  });
});

// The menu's pictures and names are as big as a start screen's cards (user request, 21 December 2026, asked twice: after
// a first enlargement they were still too small): never smaller again.
test("the menu's picture cards and names stay as big as a start screen's", () => {
  const css = source("siteSearch.css");
  const phone = css.slice(css.lastIndexOf("@media (max-width: 599.98px), (max-height: 599.98px)"));
  const big = css.slice(0, css.lastIndexOf("@media (max-width: 599.98px), (max-height: 599.98px)"));
  const px = (text: string, rule: RegExp) => Number(text.match(rule)?.[1]);
  const cards = /\.search-map-parts \{[^}]*minmax\(min\(100%, (\d+)px\)/;
  expect(px(big, cards)).toBeGreaterThanOrEqual(300);
  expect(px(phone, cards)).toBeGreaterThanOrEqual(230);
  const picture = /\.search-map \.search-picture \{\s*width: (\d+)px/;
  expect(px(big, picture)).toBeGreaterThanOrEqual(280);
  expect(px(phone, picture)).toBeGreaterThanOrEqual(190);
  const name = /\.search-part-name \{[^}]*font-size: ([\d.]+)rem/;
  expect(px(big, name)).toBeGreaterThanOrEqual(1.25);
  expect(px(phone, name)).toBeGreaterThanOrEqual(1.05);
  // A long name goes onto more lines rather than being cut off after two.
  expect(big).toMatch(/\.search-part-name \{[^}]*-webkit-line-clamp: 3;/);
});
