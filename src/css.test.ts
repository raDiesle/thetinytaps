import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "bun:test";
import { PHONE_SCREEN } from "@/lib/fitGrid";
import { isTest, read, sourceFiles } from "@/testSources";

// All CSS is global, and games are loaded one by one: a name used twice means the
// look depends on which game was opened first. Prefix names by game or scene.

const cssFiles = readdirSync("src", { recursive: true, encoding: "utf8" })
  .filter((file) => file.endsWith(".css"))
  .map((file) => join("src", file));

test("keyframe names are unique across all CSS files", () => {
  const files = new Map<string, string[]>();
  for (const file of cssFiles) {
    for (const [, name] of readFileSync(file, "utf8").matchAll(/@keyframes\s+([\w-]+)/g)) {
      files.set(name, [...(files.get(name) ?? []), file]);
    }
  }
  const twice = [...files].filter(([, where]) => where.length > 1).map(([name, where]) => `${name}: ${where.join(", ")}`);
  expect(twice).toEqual([]);
});

// A game's prefixed class (`zt-play`, `tw-play`) is styled by that game alone: the Counting Tower and Tippzauber both
// had `.tw-play`, and since the shelf preloads every game's CSS, each laid its rules over the other's (November 2026).
// Plain state words (`.on`, `.done`) only ever go with a prefixed class and may repeat; so may the shared components'
// own classes a game restyles inside its own root.
const SHARED_CLASSES = new Set(["game-end", "game-end-button", "nudge-0", "nudge-1"]);

test("no two games style the same prefixed class", () => {
  const games = new Map<string, Set<string>>();
  for (const file of cssFiles.filter((f) => f.startsWith(join("src", "games")))) {
    const game = file.split(/[\\/]/)[2];
    const css = readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    for (const [, name] of css.matchAll(/\.([a-zA-Z][\w-]*-[\w-]+)/g)) {
      if (SHARED_CLASSES.has(name)) continue;
      games.set(name, new Set([...(games.get(name) ?? []), game]));
    }
  }
  const twice = [...games].filter(([, where]) => where.size > 1).map(([name, where]) => `${name}: ${[...where].join(", ")}`);
  expect(twice).toEqual([]);
});

// Words in an `animation` shorthand that are not keyframe names.
const animationKeywords = new Set(
  "none infinite linear ease ease-in ease-out ease-in-out step-start step-end forwards backwards both normal reverse alternate alternate-reverse running paused inherit initial unset".split(
    " ",
  ),
);

/** The keyframe names an `animation` or `animation-name` in this CSS uses. */
function usedKeyframes(css: string): string[] {
  const names: string[] = [];
  for (const [, value] of css.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/animation(?:-name)?\s*:\s*([^;}]+)/g)) {
    let words = value;
    // Drop cubic-bezier(…), var(…), calc(var(…) * …): inner calls first.
    while (/[\w-]+\([^()]*\)/.test(words)) words = words.replace(/[\w-]+\([^()]*\)/g, " ");
    for (const word of words.split(/[\s,]+/)) {
      if (/^[a-z][\w-]*$/i.test(word) && !animationKeywords.has(word)) names.push(word);
    }
  }
  return names;
}

// A game's CSS arrives only when the game is opened, so keyframes from another game's
// CSS may be missing. Keyframes a game borrows live in a stylesheet every page loads
// (src/styles/animations.css); a game may use its own and those.
test("keyframes come from the same game or from a stylesheet every page loads", () => {
  const everyPage = [...readFileSync("src/globals.css", "utf8").matchAll(/@import\s+"\.\/(styles\/[\w-]+\.css)"/g)].map(([, file]) => join("src", file));
  /** The folder whose CSS loads together: a game's folder, or the file itself outside games. */
  const owner = (file: string) => file.match(/^src\/games\/[^/]+\//)?.[0] ?? file;
  const definedIn = new Map<string, string>();
  for (const file of cssFiles) {
    for (const [, name] of readFileSync(file, "utf8").matchAll(/@keyframes\s+([\w-]+)/g)) definedIn.set(name, file);
  }
  const wrong: string[] = [];
  for (const file of cssFiles) {
    for (const name of new Set(usedKeyframes(readFileSync(file, "utf8")))) {
      const where = definedIn.get(name);
      if (!where) wrong.push(`${file}: ${name} is not defined anywhere`);
      else if (!everyPage.includes(where) && owner(file) !== owner(where)) wrong.push(`${file}: ${name} comes from ${where}`);
    }
  }
  expect(wrong).toEqual([]);
});

// Menus switch to their phone layout in the styles and in useFitGrid at the same size,
// or the cards are sized for one layout and drawn in the other.
test("phone media queries use useFitGrid's phone size for width and height", () => {
  const phone = `(max-width: ${PHONE_SCREEN - 0.02}px), (max-height: ${PHONE_SCREEN - 0.02}px)`;
  const wrong: string[] = [];
  for (const file of cssFiles) {
    for (const [query] of readFileSync(file, "utf8").matchAll(/@media[^{]*\b(?:max-width|max-height): 599\.98px[^{]*/g)) {
      if (query.trim() !== `@media ${phone}`) wrong.push(`${file}: ${query.trim()}`);
    }
  }
  expect(wrong).toEqual([]);
});

// The way out of a game is the page's corner in the top left (book.css): a game's own buttons and signs
// put in the top left corner of the screen lay under it (Schatten finden's picture choice, user feedback, October 2026).
// They keep below it with `--corner-clear`. Aufs Töpfchen's thought bubble is round and has
// nothing to tap, so its empty corner may lie under it.
const UNDER_THE_CORNER = new Set([".pt-think"]);

test("a game's controls in the top left corner keep clear of the way out", () => {
  const under: string[] = [];
  for (const file of cssFiles.filter((f) => f.startsWith(join("src", "games")))) {
    const css = readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    for (const [rule, selector] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g).map((m) => [m[2], m[1].trim()])) {
      if (
        /(^|;)\s*top:[^;]*safe-area-inset-top/.test(rule) &&
        /(^|;)\s*left:[^;]*safe-area-inset-left/.test(rule) &&
        !rule.includes("--corner-clear") &&
        !UNDER_THE_CORNER.has(selector)
      )
        under.push(`${file}: ${selector}`);
    }
  }
  expect(under).toEqual([]);
});

// ✕ says nothing beside it, not even while pressed: „Zurück zum Menü“ there was more than grown-ups needed (user feedback,
// November 2026). Its name is only read out.
test("no note shows beside ✕", () => {
  const files = ["src/components/GameShell.tsx", "src/components/gameExit.tsx", "src/styles/playing.css", "src/styles/book.css"];
  expect(files.filter((file) => readFileSync(file, "utf8").includes("exit-hint"))).toEqual([]);
});

// Chrome restyles the whole document on every change of the DOM while a rule has an attribute selector inside `:has()`
// (`:has([aria-label="…"])`, `:has(.a[data-edit="…"]:hover)`) or picks every element after it (`.row:has(…) > *`):
// it can't tell which elements such a rule touches, so any element added anywhere invalidates them all. Measured in
// November 2026 in a test page: each insertion cost 56–73 ms instead of under 1 ms, and since the shelf preloads every
// game's code, every game's CSS is active there – the book's take-out stuttered from Kettenreaktion's and the
// Tagesplan's rules. Mark the element with a class, put the attribute on the element that carries `:has()`, and name
// what the rule styles (`> :is(.a, .b)`).
test("no attribute selector inside :has() and no * after it", () => {
  const wrong: string[] = [];
  for (const file of cssFiles) {
    const css = readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    for (const match of css.matchAll(/:has\(/g)) {
      let depth = 1;
      let end = (match.index ?? 0) + match[0].length;
      while (depth > 0 && end < css.length) {
        if (css[end] === "(") depth++;
        else if (css[end] === ")") depth--;
        end++;
      }
      const inside = css.slice((match.index ?? 0) + match[0].length, end - 1);
      if (inside.includes("[")) wrong.push(`${file}: :has(${inside})`);
      // The rest of this selector, up to the next one in its list or its block.
      const after = css.slice(end).match(/^[^,{]*/)?.[0] ?? "";
      if (/(^|[\s>+~(])\*/.test(after)) wrong.push(`${file}: :has(${inside})${after.trim()}`);
    }
  }
  expect(wrong).toEqual([]);
});

// A class toggled on a game's root while playing (a pause, a state) has Chrome restyle every element the rule after it
// can reach, at each toggle – and Chrome keys such rules by the class's name across all loaded CSS, which the shelf
// preloads for every game. `.hw-play.paused .hw-stage *`, `.marble-play.paused … *` and `.potty-play.paused .pt-clock
// line` did so (code review, December 2026; the Timer's `.tm-paused .tm-stage *` cost 117–200 ms a tap, A-63): a pause
// holds animations by `useFrozenWhilePaused` (`src/lib/frozenWhilePaused.ts`) or names the classes it stops, and a state
// class is the game's own (`pt-on-hold`, `teeth-on-hold`), never a bare `.paused`.
/** Root states followed by a bare tag that are checked to be fine: a setting changed behind ⚙️, not toggled while playing, reaching a few elements. */
const ROOT_STATE_TAGS = new Set(["src/games/letters/letters.css .letters-play.ft-dark .eyes span"]);

test("no state class on a game's root followed by * or a bare tag, and no bare .paused", () => {
  const wrong: string[] = [];
  for (const file of cssFiles) {
    const css = readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    for (const block of css.matchAll(/([^{}]+)\{/g)) {
      if (block[1].trim().startsWith("@")) continue;
      for (const selector of block[1].split(",").map((s) => s.trim().replace(/\s+/g, " "))) {
        if (/\.paused\b/.test(selector)) wrong.push(`${file} ${selector}`);
        const parts = selector.split(/\s*[\s>+~]\s*/).filter(Boolean);
        if (parts.length < 2) continue;
        const last = parts[parts.length - 1].replace(/::?[\w-]+(\([^)]*\))?$/, "");
        const bare = last === "*" || /^[a-z][\w-]*$/.test(last);
        const rootState = parts.slice(0, -1).some((part) => /\.[\w-]+-play\.[\w-]+/.test(part));
        if (bare && rootState && !ROOT_STATE_TAGS.has(`${file} ${selector}`)) wrong.push(`${file} ${selector}`);
      }
    }
  }
  expect(wrong).toEqual([]);
});

// Chrome composites a `transform` keyframe on an element inside an svg, but never one of the separate `translate`,
// `rotate` or `scale` properties there (Blink's `kSVGTargetHasIndependentTransformProperty`): those repaint and raster
// the svg in every frame, and Safari repaints it either way (study `svg-animation-leistung`, A-54, November 2026). On an
// HTML element or an outer `<svg>` they are fine, so a keyframe may use them only once it is checked to run on such an
// element and named here; one moving a group or shape inside an svg uses `transform` instead.
const KEYFRAMES_ON_HTML = new Set([
  "as-sway-a",
  "as-sway-b",
  "book-corner-lift",
  "breathe",
  "letter-hop",
  "moon-rise",
  "pl-night-count",
  "pl-tick-in",
  "pl-twinkle",
  "play-options-glow",
  "play-options-grow",
  "rw-land",
  "rw-twinkle",
  "sleep-breathe",
  "sock-basket-drop",
  "sock-cheer",
  "sock-line-pull",
  "sock-peg-in",
  "sock-shake",
  "sock-swing",
  "sock-trail",
  "sock-wiggle-a",
  "sock-wiggle-b",
  "spin",
  "tg-carry",
  "tg-pop-arrive",
  "twinkle",
  "zzz-float",
]);

test("keyframes inside an svg move by transform, never by the separate translate, rotate or scale", () => {
  const wrong: string[] = [];
  for (const file of cssFiles) {
    const css = readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    for (const match of css.matchAll(/@keyframes\s+([\w-]+)\s*\{/g)) {
      let depth = 1;
      let end = (match.index ?? 0) + match[0].length;
      while (depth > 0 && end < css.length) {
        if (css[end] === "{") depth++;
        else if (css[end] === "}") depth--;
        end++;
      }
      const body = css.slice((match.index ?? 0) + match[0].length, end);
      if (/(^|[\s;{])(translate|rotate|scale)\s*:/.test(body) && !KEYFRAMES_ON_HTML.has(match[1])) wrong.push(`${file}: @keyframes ${match[1]}`);
    }
  }
  expect(wrong).toEqual([]);
});

// A `background` transition repaints and rasters its whole box in every frame of the fade: on Frei tippen's
// screen-sized page, changing colour with each letter, it rastered 54 screens a second on an old phone (November
// 2026). A changing page colour fades in as a layer of its own by opacity (`PageColor`); only these small things,
// changed by a hover or a press, keep one. A new entry here must be small (a switch, one line of a menu), never a page
// or a big picture.
const SMALL_BACKGROUND_TRANSITIONS = ["src/styles/start-screen.css .toggle-track", "src/styles/book.css .toc-line"];

test("background transitions only on small controls", () => {
  const found: string[] = [];
  for (const file of cssFiles) {
    const css = readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    for (const rule of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      const transitions = [...rule[2].matchAll(/transition(?:-property)?\s*:([^;]*)/g)].map((m) => m[1]);
      if (transitions.some((value) => /(^|[\s,])background(-color)?(\s|,|$)|(^|[\s,])all(\s|,|$)/.test(value)))
        found.push(`${file.split("\\").join("/")} ${rule[1].trim()}`);
    }
  }
  expect(found.filter((rule) => !SMALL_BACKGROUND_TRANSITIONS.includes(rule))).toEqual([]);
});

// Over the 3D canvas of Bewegungsabenteuer a backdrop blur is drawn again in every frame on a phone.
test("no stylesheet of Bewegungsabenteuer uses backdrop-filter", () => {
  const found = cssFiles.filter((file) => file.startsWith(join("src", "games", "adventure")) && /backdrop-filter/.test(readFileSync(file, "utf8")));
  expect(found).toEqual([]);
});

// One scale for the layers that order the whole page: named in base.css, never a bare number above 10 (a renaming of 800/900/1000 once left two tied).
test("app-wide z-index layers take a --z-… name defined in base.css", () => {
  const base = readFileSync(join("src", "styles", "base.css"), "utf8");
  const wrong: string[] = [];
  for (const file of cssFiles.filter((f) => f.startsWith(join("src", "styles")))) {
    for (const m of readFileSync(file, "utf8").matchAll(/z-index:\s*([^;}]+)/g)) {
      const value = m[1].trim();
      const name = value.match(/^var\((--z-[\w-]+)\)$/)?.[1];
      if (name ? !new RegExp(`${name}:\\s*\\d+;`).test(base) : Number(value) > 10) wrong.push(`${file}: z-index: ${value}`);
    }
  }
  expect(wrong).toEqual([]);
});

// The poster of „Tap Magic“ on the shelf stood taped onto the back panel above a toy keyboard, laid out in its place:
// the shelf's perspective drew it towards the middle, behind the book beside it, and the keyboard looked like a till.
// Then it leant on the panel from the board, which looked wrong too (user feedback, 24 November 2026). It is stuck flat
// on the panel, nothing in front of it, and moved back over its place by what `usePosterPlace` measures. With its foot
// on the board, the board's front hid its lower tape and it looked cut off (user feedback, 25 November 2026): it hangs in
// the middle between the boards (`--poster-y`), and against the wall the wall hid its left tape: `POSTER_MARGIN` keeps
// room for the tape (about 0.15 of its width past each corner) and a little more on every side.
test("the shelf's poster is stuck flat on the back panel over its own place, clear of the boards, the wall and its neighbour", () => {
  const css = readFileSync("src/styles/bookshelf-books.css", "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  const rules = [...css.matchAll(/([^{}]*\.shelf-poster(?![\w-])[^{}]*)\{([^}]*)\}/g)].map(([, , body]) => body);
  expect(rules.length).toBeGreaterThan(0);
  for (const body of rules) expect(body).not.toMatch(/rotate/);
  const placed = rules.filter((body) => /transform:/.test(body));
  expect(placed.length).toBeGreaterThan(0);
  for (const body of placed)
    expect(body).toMatch(/translateZ\(calc\(var\(--d\) \* -0\.8[^)]*\)\) translateX\(var\(--poster-x[^)]*\)\) translateY\(var\(--poster-y[^)]*\)\) scale\(/);
  const shelf = readFileSync("src/components/Bookshelf.tsx", "utf8");
  expect(shelf).toMatch(/usePosterPlace\(link\)/);
  expect(Number(shelf.match(/const POSTER_MARGIN = ([\d.]+);/)?.[1])).toBeGreaterThanOrEqual(0.2);
  expect(shelf).not.toMatch(/ToyKeyboard|shelf-toy-body/);
});

// The poster's name is a few px tall on a phone: a dark outline and a coloured shadow round red letters smeared it into
// a blur nobody could read (user feedback, 26 November 2026). It is plain ink on the paper, and the picture takes only
// the room the name leaves, so a name on two lines never pushes it past the paper's foot.
test("the shelf's poster names its game in plain ink, its picture in the room left", () => {
  const css = readFileSync("src/styles/bookshelf-books.css", "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  const title = [...css.matchAll(/([^{}]*\.shelf-poster-title[^{}]*)\{([^}]*)\}/g)].map(([, , body]) => body).join("\n");
  expect(title).toMatch(/color:/);
  expect(title).not.toMatch(/text-stroke|text-shadow/);
  const picture = css.match(/\.shelf-poster-picture\s*\{([^}]*)\}/)?.[1] ?? "";
  expect(picture).toMatch(/flex: 1 1 0/);
  expect(picture).toMatch(/min-height: 0/);
});

// A size container's own container units measure the next container up, never itself: the Tagesplan's part sign set
// `container-type: size` and `font-size: 80cqh` in one rule, so a sign's emoji was sized by the whole sheet and blew up
// past it (user feedback, 7 December 2026). The sign's picture now sits in a box of its own inside it. Listed here only
// a rule that sizes itself from the container above on purpose, with why.
const SIZED_FROM_ABOVE = new Set([
  // The Fertig-Kiste's cards take width, height and font all from the box they lie in (`.pl-box`).
  ".pl-box-card",
]);

test("a size container never sets its own font size in container units", () => {
  const wrong: string[] = [];
  for (const file of cssFiles) {
    const css = readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    for (const [, selector, body] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      if (!/container-type:\s*(size|inline-size)/.test(body) || !/font-size:[^;]*\d(cqh|cqw|cqmin|cqmax|cqi|cqb)\b/.test(body)) continue;
      if (!SIZED_FROM_ABOVE.has(selector.trim())) wrong.push(`${file}: ${selector.trim()}`);
    }
  }
  expect(wrong).toEqual([]);
});

// The sorts' areas of a start screen (`.mode-group`, GameMode.kind) come in colours in turn: each is edged in its darker
// shade, and two sorts next to each other differ clearly in hue – Kleine Abenteuer's sky blue and sea green looked alike
// (user feedback, 10 December 2026). The last and the first meet too, when a menu has more sorts than colours.
test("the sorts' area colours are edged and lie far apart in hue", () => {
  const css = readFileSync(join("src", "styles", "start-screen.css"), "utf8");
  const hue = (hex: string) => {
    const [r, g, b] = [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16) / 255);
    const max = Math.max(r, g, b);
    const d = max - Math.min(r, g, b);
    const h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return (h * 60 + 360) % 360;
  };
  const tints = [...css.matchAll(/\.mode-group:nth-child\(\d+n \+ \d+\) \{\s*--group-bg: (#[0-9a-f]{6});/g)].map(([, hex]) => hue(hex));
  expect(tints.length).toBeGreaterThanOrEqual(3);
  const apart = tints.map((h, i) => {
    const d = Math.abs(h - tints[(i + 1) % tints.length]);
    return Math.min(d, 360 - d);
  });
  expect(Math.min(...apart)).toBeGreaterThanOrEqual(60);
  expect(css).toMatch(/\.mode-group-frame \{[^}]*border: var\(--group-line\) solid var\(--group-ink\)/);
});

// The stylesheets of src/styles/ arrive with the first page or a grown-ups' page, so a rule for a class no code sets any
// more is downloaded by every visitor for nothing: `.voice-setting` outlived the voice setting it styled by weeks, kept
// alive in three shared button rules (code review, December 2026). A class built from a string (`effort-${e}`) counts by
// its prefix; comments in the code don't count.
test("every class src/styles/ styles is set by some code", () => {
  const code = ["src", "tools"]
    .flatMap((folder) => sourceFiles(folder).map((file) => join(folder, file)))
    .filter((file) => /\.(tsx?|html)$/.test(file) && !isTest(file))
    .map((file) =>
      read(file)
        .replace(/\/\*[\s\S]*?\*\//g, "")
        .replace(/(^|\s)\/\/.*$/gm, ""),
    )
    .join("\n");
  const words = new Set(code.match(/[\w-]+/g));
  const prefixes = new Set([...code.matchAll(/([\w-]+-)\$\{/g)].map(([, prefix]) => prefix.match(/[a-zA-Z][\w-]*$/)?.[0] ?? prefix));
  const unused: string[] = [];
  for (const file of cssFiles.filter((f) => f.startsWith(join("src", "styles")))) {
    const css = readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    for (const name of new Set([...css.matchAll(/\.([a-zA-Z_][\w-]*)/g)].map(([, name]) => name))) {
      const built = [...prefixes].some((prefix) => name.startsWith(prefix));
      if (!words.has(name) && !built) unused.push(`${file}: .${name}`);
    }
  }
  expect(unused).toEqual([]);
});
