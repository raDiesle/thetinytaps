import { expect, test } from "bun:test";
import { menuAfterPlay } from "./GameShell";

// Schatten finden plays at once and has nothing to choose: ✕ once led to a start screen with only „Los geht’s!“
// instead of back to the book's table of contents.
test("a game that plays at once with nothing to pick leaves to the page before it", () => {
  expect(menuAfterPlay({ startMode: "play" }, "/spiele/zuordnen/")).toBe("/spiele/zuordnen/");
  expect(menuAfterPlay({ startMode: "story" }, "/")).toBe("/");
  expect(menuAfterPlay({ startMode: "scene", leaveTo: "/bilder/" }, "/")).toBe("/bilder/");
});

// Zähne putzen had a start screen with only „Los geht’s!“ (and ⚙️): a tap that does nothing for the child. A game
// with nothing to pick plays at once and keeps its options behind ⚙️ while playing (`PlayOptions`).
test("every game without cards or a level row to pick from plays at once", async () => {
  const shells = [...new Bun.Glob("src/games/*/*.tsx").scanSync()].filter((file) => !file.endsWith(".test.tsx"));
  const lonely: string[] = [];
  for (const file of shells) {
    const source = await Bun.file(file).text();
    const shell = source.match(/<GameShell[\s\S]*?\n {4}>/)?.[0];
    if (shell && !/\bmodes=|\blevel=/.test(shell) && !/\bstartMode=/.test(shell)) lonely.push(file);
  }
  expect(shells.length).toBeGreaterThan(5);
  expect(lonely).toEqual([]);
});

// Buchstaben & Zahlen plays at once and showed its start screen with two cards after ✕ – a menu the child had never
// seen, whose choice was already made while playing (user feedback, November 2026): back is the menu before the game.
test("a game that plays at once leaves to the page before it, even with modes it could show", () => {
  expect(menuAfterPlay({ startMode: "free" }, "/")).toBe("/");
});

test("a game started from its own start screen shows it again", () => {
  expect(menuAfterPlay({}, "/")).toBeUndefined();
});

// Gefühle put the group played last in front of the others, so the cards changed places from one visit to the next
// (user feedback, November 2026): a menu's order never changes, „zuletzt“ only marks the card where it stands.
test("no start screen moves the mode played last to the front", async () => {
  const files = [...new Bun.Glob("src/games/**/*.tsx").scanSync()].filter((file) => !file.endsWith(".test.tsx"));
  const moved: string[] = [];
  for (const file of files) {
    const source = await Bun.file(file).text();
    for (const [, last] of source.matchAll(/<GameShell[\s\S]*?\bmode=\{(\w+)/g)) {
      if (new RegExp(`\\[\\s*${last}\\b[^\\]]*,\\s*\\.\\.\\.`).test(source) || new RegExp(`\\bunshift\\(\\s*${last}\\b`).test(source)) moved.push(file);
    }
  }
  expect(moved).toEqual([]);
});

// Google reads a page after the app ran: a game that plays at once had replaced the built page's words with its
// picture, and Google saw a page without text (pages „gecrawlt – zurzeit nicht indexiert“, November 2026). While
// playing the words stay in the page unseen; and the „Bitte quer halten“ note never covers a page for a search engine,
// which reads every page as an upright phone.
test("a playing game keeps its page's words for search engines, and no turn-sideways note hides them", async () => {
  const shell = await Bun.file("src/components/GameShell.tsx").text();
  const playing = shell.slice(shell.indexOf("if (playing) {"), shell.indexOf("if (menu) return null;"));
  // Their title is the page's one <h1> there (`main`): the app replaced the built page's, and while playing no menu's
  // title stands in the page – the start screen has its MenuHead's and shows the words under an <h2>.
  expect(playing).toMatch(/<div hidden>\s*<SeoWords main \/>\s*<\/div>/);
  expect(playing).not.toMatch(/<MenuHead|<h1/);
  const startScreen = shell.slice(shell.indexOf("if (menu) return null;"));
  expect(startScreen).toContain("<MenuHead");
  expect(startScreen).toContain("<SeoText />");
  expect(startScreen).not.toContain("<SeoWords");
  expect(await Bun.file("src/components/ScreenHint.tsx").text()).toContain("isCrawler()");
});

// Gefühle's „Geschichten: 📅 Tage / 😊 Nach Gefühlen“ took a whole row of a phone's and a tablet's screen from the
// cards (user request, 29 November 2026): there it folds into a paper note in the top right that slides a sheet in from
// the right edge (`LevelMenu`), and on a computer it stands in the head beside the title. The fold shows only where the
// row in the head is hidden, so the choice is never there twice nor missing.
test("a folded level row is a note on phones and touch tablets and stands beside the title on a computer", async () => {
  expect(await Bun.file("src/games/feelings/FeelingsGame.tsx").text()).toMatch(/<GameShell\s(?:(?!<\/GameShell|\/>\n)[\s\S])*?\slevelFold=/);
  const css = (await Bun.file("src/components/levelMenu.css").text()).replace(/\/\*[\s\S]*?\*\//g, "");
  expect(css).toMatch(/\.level-menu-button \{\s*display: none;/);
  const fold = css.match(/@media not all and \(min-width: 600px\) and \(min-height: 600px\) and \(hover: hover\) \{([\s\S]*?)\n\}/)?.[1] ?? "";
  expect(fold).toMatch(/\.level-menu-button \{\s*display: flex;/);
  expect(fold).toMatch(/\.menu-head > \.mode-level\.level-beside \{\s*display: none;/);
  // Its layers have names, as every page-wide layer does.
  expect(css).toMatch(/\.level-menu-backdrop \{[^}]*z-index: var\(--z-menu-sheet\);/);
  expect(css).toMatch(/\.level-menu-sheet\.mode-level \{[^}]*z-index: var\(--z-menu-sheet-panel\);/);
});
