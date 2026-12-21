import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { MENU_RELOAD_GUARD_MS, MENU_STUCK_MS, mayReloadForMenu } from "./SiteSearch";

// A click on the shelf's „Menu“ or „More Stories“ never ends in nothing (user request, 21 December 2026: on a PC both did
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

  test("the menu's sign and the stack's tag start the watch as they are let go and clicked", () => {
    const search = source("SiteSearch.tsx");
    expect(search).toContain("onPointerUp={() => armMenu()}");
    expect(search).toMatch(/export const openMenuAt = \(path: string\) => \{\s*armMenu\(path\);/);
    expect(source("Bookshelf.tsx")).toContain("onPointerUp={() => armMenu(book.href)}");
  });

  test("the sheet ends the watch as it shows, its loading paper shows at once, and a failure reloads", () => {
    const search = source("SiteSearch.tsx");
    expect(search).toContain("useEffect(menuShown, [])");
    expect(search).toContain("<Suspense fallback={<MenuLoading />}>");
    expect(search).not.toContain("fallback={null}");
    expect(search).toMatch(/<MenuFailed at=\{at \?\? undefined\}>\s*<Suspense/);
  });
});
