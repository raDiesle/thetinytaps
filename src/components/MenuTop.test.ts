import { join } from "node:path";
import { expect, test } from "bun:test";
import { cssRules, read, sourceFiles } from "@/testSources";

// On a computer the back link is fixed in the top left corner, outside the page's layout. A menu title drawn
// on its own (not by MenuHead, which starts the title's column where the corner ends) slid under it at 1024 px.
test("only MenuHead draws a menu's title", () => {
  const drawers = sourceFiles()
    .filter((file) => file.endsWith(".tsx"))
    .filter((file) => read(join("src", file)).includes('className="menu-title"'));
  expect(drawers).toEqual([join("components", "MenuTop.tsx")]);
});

// Every way back looks alike (user request, 29 November 2026): the pages that are no book's pages (Impressum,
// Datenschutz, the management page) go back by the same ✕ corner, never a round arrow of their own.
test("the pages that are no book's pages go back by the same ✕ corner", () => {
  const menuTop = read("src/components/MenuTop.tsx");
  const top = menuTop.slice(menuTop.indexOf("export function MenuTop"), menuTop.indexOf("export function MenuHead"));
  expect(top).toContain("<PageCorner ");
  expect(top).not.toMatch(/<svg|<path/);
  expect(cssRules().filter((r) => /\.(back-link|back-arrow)\b/.test(r.selector))).toEqual([]);
});

// The way back from a menu is the page's corner in the top left, and the page turning back moves from there (user
// feedback, October 2026: a corner in the top right turned the other page, and grown-ups didn't look there). Every menu
// head draws it, it lies fixed at the page's corner, and no round arrow beside the title stands in for it.
test("a menu turns back at the page's corner, top left", () => {
  const menuTop = read("src/components/MenuTop.tsx");
  const head = menuTop.slice(menuTop.indexOf("export function MenuHead"), menuTop.indexOf("function PageCorner"));
  expect(head).toContain("<PageCorner ");
  expect(head).not.toContain("back-link");
  expect(head).not.toContain("<MenuTop");
  const rules = cssRules();
  const corner = rules.filter((r) => r.selector === ":root .page-corner");
  expect(corner.length).toBe(1);
  expect(corner[0]?.body).toMatch(/position:\s*fixed/);
  expect(corner[0]?.body).toMatch(/\bleft:/);
  expect(corner[0]?.body).not.toMatch(/\bright:/);
  expect(corner[0]?.body).toMatch(/\btop:/);
});

// What is touched is what moves: the corner is the left page's outer corner, so the page turning back is this one,
// lifted at its left edge and swung over the spine on its right (the page seen is the book's left page, look.test.ts).
test("the page turning back is the one whose corner is touched, lifted at its left edge", () => {
  const back = cssRules().filter((r) => r.selector === ':root[data-turn="back"]::view-transition-old(turn-page)');
  expect(back.length).toBe(1);
  expect(back[0]?.body).toMatch(/transform-origin:\s*right center/);
  expect(back[0]?.body).toMatch(/book-turn-away/);
  expect(back[0]?.body).not.toMatch(/\breverse\b/);
});

// Leaving a game is the same corner (user feedback, October 2026: every way back turns the page back),
// with a ✕ on it, tapped or held like the ✕ (held where grown-ups chose so, so a child's tap can't end the game), in
// the top left like a menu's, and a game's ⚙️ moves to the top right for it.
test("a game is left by the page's corner, top left", () => {
  // GameShell's corner while playing lives in gameExit.tsx.
  expect(read("src/components/GameShell.tsx")).toContain("<GameExit ");
  const shell = read("src/components/gameExit.tsx");
  const exit = shell.slice(shell.indexOf("function ExitButton"));
  expect(exit).toContain("useHold(");
  expect(exit).toContain("<PageCornerArt />");
  expect(exit.match(/className=\{?[`"]hold-exit page-corner/g)?.length).toBe(2);
  const rules = cssRules();
  expect(exit).not.toContain("hold-exit-sign");
  const placed = (selector: string) => rules.filter((r) => r.selector === selector && /\btop:/.test(r.body));
  const exitCorner = placed(":root .play-area .exit-corner");
  expect(exitCorner.length).toBe(1);
  expect(exitCorner[0]?.body).toMatch(/\bleft:/);
  expect(exitCorner[0]?.body).toMatch(/\bright:\s*auto/);
  // Flush in the screen's very corner, also on a phone with a camera cut-out or rounded corners: moved in by the safe
  // area, it left a strip of picture between it and the edge (user feedback, November 2026). It grows by it instead.
  expect(exitCorner[0]?.body).not.toContain("safe-area");
  expect(
    rules.some((r) => r.selector === ":root" && /--corner:\s*calc\(var\(--corner-base\) \+ max\(var\(--safe-left\), var\(--safe-top\)\)/.test(r.body)),
  ).toBe(true);
  const options = placed(":root .play-area .play-options-corner,\n:root .play-area .play-fullscreen-corner");
  expect(options.length).toBe(1);
  expect(options[0]?.body).toMatch(/\bright:\s*max\(/);
  expect(options[0]?.body).toMatch(/\bleft:\s*auto/);
  // The fullscreen slip is in the far top right, ⚙️ right beside it on its left – beside the ✕ it hung on its own up
  // there (user feedback, November 2026). The ✕'s corner holds nothing else.
  const exitCornerJsx = shell.match(/<div className="exit-corner" data-tap-keep>([\s\S]*?)<\/div>/)?.[1] ?? "";
  expect(exitCornerJsx).toContain("{children}");
  expect(exitCornerJsx).not.toContain("FullscreenButton");
  expect(shell).toMatch(/<div className="play-fullscreen-corner" data-tap-keep>\s*\{[^}]*\}\s*<FullscreenButton/);
  expect(rules.some((r) => r.selector === ":root .play-area:has(.play-fullscreen) .play-options-corner" && /\bright:\s*calc\(/.test(r.body))).toBe(true);
});

// The sun in the sky and a room's window stood in the top left corner beside the way back and only crowded it (user
// request, 29 November 2026): the menus' backdrop has neither.
test("the menus' backdrop has no sun and no window", () => {
  const sky = read("src/components/Sky.tsx");
  expect(sky).not.toMatch(/sky-sun|WorldWindow|spinSunAt/);
  expect(read("src/components/Worlds.tsx")).not.toMatch(/world-window|function Sun/);
  expect(cssRules().filter((r) => /sky-sun|world-window|world-sun/.test(r.selector))).toEqual([]);
});

// Every way back and every way out of a game looks alike (user request, 29 November 2026): the one page's corner with a
// ✕ (`PageCornerArt`, no sign to choose), the same size and in the same place, flush in the screen's top left corner –
// never the book's ribbon with its shelf label, an arrow, or a corner of its own size anywhere (a menu's corner lay at
// the page's margin and was bigger than the game's ✕, the table of contents had a ribbon, the trophy room a label).
test("every way back is the same ✕ corner, same size, same place", () => {
  const art = read("src/components/PageCornerArt.tsx");
  expect(art).toContain("export function PageCornerArt() {");
  expect(art).not.toMatch(/function (RibbonArt|ShelfLabel)|sign[?:=]/);
  const users = sourceFiles()
    .filter((file) => file.endsWith(".tsx") && !file.endsWith("PageCornerArt.tsx"))
    .filter((file) => read(join("src", file)).includes("<PageCornerArt"));
  expect(users.length).toBeGreaterThanOrEqual(4);
  for (const file of users) {
    const code = read(join("src", file));
    expect(code).not.toMatch(/<PageCornerArt [^/]/);
    // Each one stands in the shared corner's box.
    expect(code).toMatch(/className=\{?[`"][^`"]*\bpage-corner\b/);
  }
  expect(
    sourceFiles().filter((file) => /\.(tsx|css)$/.test(file) && /page-ribbon|shelf-ribbon|exit-ribbon|ShelfLabelArt/.test(read(join("src", file)))),
  ).toEqual([]);
  const corner = cssRules().find((r) => r.selector === ":root .page-corner")?.body ?? "";
  expect(corner).toMatch(/top:\s*0;/);
  expect(corner).toMatch(/left:\s*0;/);
  expect(corner).toMatch(/width:\s*var\(--corner\);/);
  expect(corner).toMatch(/height:\s*var\(--corner\);/);
  // Nothing sizes or moves it on its own: the only rules touching its box are the shared one and the game's look.
  const own = cssRules().filter((r) => /page-corner\b|hold-exit/.test(r.selector) && /(^|[;{\s])(width|height|top|left|margin):/.test(r.body));
  expect(
    own
      .map((r) => r.selector)
      .filter((sel) => !/^(\.hold-exit|\.play-options-button\.hold-exit|:root \.page-corner|:root \.page-corner \.page-corner-art)$/.test(sel)),
  ).toEqual([]);
  // One size, set once for the whole app.
  expect(
    cssRules()
      .filter((r) => /--corner:/.test(r.body))
      .map((r) => r.selector),
  ).toEqual([":root"]);
});

// On a phone or tablet a book's table of contents takes the whole page, and the corner and the fullscreen note lie over
// its first row's corners, so the games' pictures come out as big as they can (user request, 26 November 2026).
test("on a phone or tablet the table of contents takes the whole page", async () => {
  const { TABLET_SCREEN } = await import("@/lib/fitGrid");
  const css = read("src/styles/book.css").replace(/\/\*[\s\S]*?\*\//g, "");
  expect(css).toContain(`@media (max-width: ${TABLET_SCREEN - 0.02}px)`);
  expect(css).toMatch(/:root \.home:has\(> \.toc\) > \.menu-head \{\s*min-height: 0;/);
  // The lines reach down to the page's foot (no strip kept for anything below them).
  expect(css).toMatch(/:root \.toc \{[^}]*--toc-bottom: calc\(var\(--page-bottom\) \+ 8px\);[^}]*width: 100%;/);
});

// On a computer's wide screen the table of contents keeps a column of its own, but never 900 px in the middle of a page
// twice as wide (user feedback, 29 November 2026: Gefühle's pictures were a quarter of the screen's height): the lines
// take the page's width but a margin on each side (`--toc-w`), and on every narrower screen they take the whole page.
test("on a wide screen the table of contents takes the page's width, at least 900 px", () => {
  const css = read("src/styles/book.css").replace(/\/\*[\s\S]*?\*\//g, "");
  expect(css).toMatch(/\.toc \{[^}]*width: min\(100%, var\(--toc-w, 900px\)\);/);
  const wide = css.match(/@media \(min-width: (\d+)px\), \(min-width: (\d+)px\) and \(min-height: (\d+)px\) \{\s*:root \.home:has\(> \.toc\) \{([^}]*)\}/);
  const narrow = css.match(
    /@media \(max-width: ([\d.]+)px\), \(max-width: ([\d.]+)px\) and \(max-height: ([\d.]+)px\) \{\s*:root \.home:has\(> \.toc\) > \.menu-head/,
  );
  // The wide rule begins exactly where the phone's and tablet's whole page ends.
  const [, w1, w2, h2] = (wide ?? []).map(Number);
  const [, n1, n2, nh] = (narrow ?? []).map(Number);
  expect([w2, w1, h2]).toEqual([(n1 ?? 0) + 0.02, (n2 ?? 0) + 0.02, (nh ?? 0) + 0.02]);
  expect(wide?.[4]).toMatch(/--toc-w: max\(900px, 100vw - 2 \* \(var\(--page-left\) \+ \d+px\)\);/);
  expect(wide?.[4]).toContain("max-width: none;");
});
// User decision, October 2026: menus need no „Über das Spiel“. GameShell has no `info`, no game passes one, and no
// game's own menu has an ℹ️ panel either (the Belohnungstafel's „Über die Tafel“ went too).
test("no start screen has an „Über das Spiel“", () => {
  const panels = sourceFiles("src/games")
    .filter((file) => file.endsWith(".tsx"))
    .filter((file) => read(join("src/games", file)).includes('emoji="ℹ️"'));
  expect(panels).toEqual([]);
  expect(read("src/components/GameShell.tsx")).not.toMatch(/\binfo\?:/);
  const games = sourceFiles("src/games")
    .filter((file) => file.endsWith(".tsx"))
    .filter((file) => /<GameShell[\s\S]*?\binfo=\{/.test(read(join("src/games", file))));
  expect(games).toEqual([]);
});

// User feedback, October 2026: the animal families stand at the bottom of a menu's page, never in its top row beside
// the title, where they were too small and in the way. On a phone or tablet the page keeps no room for them: the cards
// take all the room and may lie over them (user decision, 25 November 2026).
test("the families stand at the bottom of a menu's page, not in its head", () => {
  expect(read("src/components/MenuTop.tsx")).not.toContain("BookFamil");
  expect(read("src/components/Sky.tsx")).toContain("<BookFamilies />");
  const family = cssRules().filter((r) => r.selector === ":root .book-family");
  expect(family.length).toBeGreaterThan(0);
  for (const rule of family) expect(rule.body).toMatch(/bottom:/);
  expect(read("src/lib/fitGrid.ts")).not.toContain("--menu-floor");
  expect(read("src/styles/book.css")).not.toContain("--menu-floor");
});

// User feedback, October 2026: headings carry no emoji („Lebendige Welten“, never „🌳 Lebendige Welten“). MenuHead takes
// its title as plain text, and no heading the app shows starts with an emoji or an emoji's span (only the management
// pages, which only the makers see, keep their signs).
test("headings carry no emoji", () => {
  const leading = /<h[1-6][^>]*>\s*(<span aria-hidden>|\{?[^\s<{}]*\p{Extended_Pictographic})/u;
  const offenders = sourceFiles()
    .filter((file) => file.endsWith(".tsx") && !/ManagementPage|ResearchPage|SongsPage|pages\/management\/|PictureQueue|VoiceList/.test(file))
    .filter((file) => leading.test(read(join("src", file))));
  expect(offenders).toEqual([]);
  expect(read("src/components/MenuTop.tsx")).toMatch(/title: string; tools/);
});

// Two ways back side by side (the corner one page back, a ribbon straight onto the shelf) confused (user request, 29
// November 2026, after the ribbon came on 28 November): a menu has its one corner, one page back.
test("a menu has one way back, one page back", () => {
  const menuTop = read("src/components/MenuTop.tsx");
  const head = menuTop.slice(menuTop.indexOf("export function MenuHead"), menuTop.indexOf("function PageCorner"));
  expect(head.match(/<PageCorner /g)?.length).toBe(1);
  expect(menuTop).not.toMatch(/ShelfRibbon|useTurnPage\("\/"/);
});
