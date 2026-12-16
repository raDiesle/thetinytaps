import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";

// Zähne putzen shows no words on its picture and draws its controls (user feedback, November 2026, see CLAUDE.md):
// no headings or hints came back, and the pause button has no emoji.

const play = await Bun.file("src/games/teeth/TeethPlay.tsx").text();
const css = await Bun.file("src/games/teeth/teeth.css").text();

test("no heading or hint for grown-ups on the picture", () => {
  for (const words of ["Erbsengroß", "Ausspucken", "teeth-cue", "teeth-mouth", "teeth-clock"]) expect(play.includes(words) ? words : "").toBe("");
});

test("the controls are drawn, with no emoji", () => {
  for (const emoji of ["⏸️", "▶️", "🔁", "⏯️"]) expect(play.includes(emoji) ? emoji : "").toBe("");
});

// The button to start the brushing again was taken out (user request, 29 November 2026), and pause went from the top to
// the bottom beside the time it runs, so the bar takes the strip's whole height (user request, 1 December 2026): the
// bar, then ⚙️, pause and the time side by side in the last row.
test("the strip holds the bar, ⚙️, pause and the time, in that order, with no button to start again", () => {
  const strip = play.slice(play.indexOf('<div className="teeth-controls">'), play.indexOf("{/* Only when the song is still not there"));
  expect(strip).not.toContain('kind="again"');
  expect(strip.match(/<button\b/g)?.length).toBe(1);
  const order = ["teeth-progress", "<PlayOptions", "teeth-pause", 'className="teeth-time'].map((part) => strip.indexOf(part));
  expect(order.every((at) => at >= 0)).toBe(true);
  expect([...order].sort((a, b) => a - b)).toEqual(order);
  const wide = css.slice(css.indexOf("@media (orientation: landscape) {\n  .teeth-play {"));
  expect(wide).toMatch(/grid-template-rows: minmax\(0, 1fr\) auto;/);
  expect(wide).toMatch(/\.teeth-options \{\s*grid-column: 1;/);
  expect(wide).toMatch(/\.teeth-pause \{\s*grid-column: 2;/);
  expect(wide).toMatch(/\.teeth-time \{\s*grid-column: 3;/);
});

test("the progress bar shows the time before the brushing as its first part", () => {
  expect(play).toContain("teeth-time intro");
});

// A sweet at the start and a tooth at the end said nothing of what each part of the bar is (user feedback, November
// 2026): the bar shows the routine's phases apart – eating sweets, getting the brush, roaring with the lion (one phase,
// user request, November 2026), the brushing's steps in a frame of their own, spitting and putting the brush away, which
// keep the bar until the brush is back in its cup – each of the last two only where it is switched on.
test("the progress bar marks eating, getting the brush, roaring, brushing, spitting and putting the brush away apart", () => {
  expect(play).toContain(
    'const PHASE_SYMBOL: Record<BarPhase, TeethSymbol> = { eat: "bonbon", fetch: "zahnpasta", lion: "bruellen", spit: "spucken", tidy: "becher" };',
  );
  expect(play).toMatch(/<div className="teeth-frame teeth-brushing" data-first=\{tiles\.length\}>\s*<div className="teeth-lane teeth-track">\s*\{STEPS\.map/);
  expect(play).toContain('{tidy && <PhaseTile phase="tidy"');
  expect(play).toContain('ending === "rest" ? (');
  // Spitting and putting away are sections of the bar too: a tap on one starts it.
  expect(play).toContain('{spit && <PhaseTile phase="spit"');
  expect(play).toMatch(/const segments: \[number, number\]\[\] = \[[^\n]*\.\.\.\(spit \? \[spitPart\] : \[\]\)[^\n]*\.\.\.\(tidy \? \[tidyPart\] : \[\]\)\];/);
  expect(css).toMatch(/\.teeth-brushing \{[^}]*background: #dff3e7;/);
});

// A jump on the progress bar into the story or the sink once played that part's pictures from its start, while the
// clock and the song were further on, and pausing there left the sky and the brows running (user feedback, November 2026).

test("a jump moves the story's and the sink's animations to where the clock is", () => {
  expect(play).toMatch(/getAnimations\(\{ subtree: true \}\)[^\n]*animation\.currentTime = elapsed - partStart/);
  expect(play).toContain("setJumps((n) => n + 1)");
});

test("pausing stops every animation of the story and the sink, also those a part's more specific rule sets", () => {
  for (const scene of ["origin", "prep"]) {
    expect(css).toMatch(new RegExp(`\\.teeth-scene-held \\.${scene} \\*[^{]*\\{\\s*animation-play-state: paused !important;`));
  }
});

// The teeth as big as the screen allows (user request, November 2026): on a screen held sideways the controls stand as a
// slim strip at the left and the end's week, trophy and „Menü“ on a sheet at the right, never in a row under the mouth.
test("on a wide screen the controls stand at the side, with the bar running from top to bottom", () => {
  const wide = css.slice(css.indexOf("@media (orientation: landscape) {\n  .teeth-play {"));
  expect(wide).toMatch(/^@media \(orientation: landscape\) \{\s*\.teeth-play \{\s*flex-direction: row;/);
  expect(wide).toMatch(/\.teeth-controls \{\s*order: -1;\s*flex-direction: column;/);
  expect(wide).toMatch(/\.teeth-progress \{\s*flex-direction: column;/);
  // A press is found by its point among the grooves and frames as they lie, whichever way the bar runs.
  expect(play).toContain("pressedSection(e.clientX, e.clientY, grooves, frames)");
});

// On tablets and phones the strip stood off the edge, its left side under the book's paper margin and short of the
// bottom (user feedback, November 2026): it runs the screen's whole height, from the top (the ✕'s corner lying on it,
// user request, 28 November 2026) to the bottom, the same gap from the top, the left and the bottom edge.
test("on a wide screen the strip runs the screen's whole height, the same gap from its top, left and bottom", () => {
  const wide = css.slice(css.indexOf("@media (orientation: landscape) {\n  .teeth-play {"));
  const rule = wide.slice(wide.indexOf(".teeth-controls {"), wide.indexOf("}", wide.indexOf(".teeth-controls {")));
  expect(rule).not.toContain("max-height");
  expect(rule).not.toMatch(/\bheight:/);
  expect(rule).toContain("align-self: stretch;");
  expect(rule).toContain("--teeth-edge: calc(var(--frame, 0px) + var(--teeth-gap));");
  expect(rule).toMatch(/margin: calc\(var\(--teeth-edge\) - max\(10px, env\(safe-area-inset-top\)\)\)/);
  // The bar starts at its very top (user request, 1 December 2026), the ✕'s fold lying over its first frame's corner.
  expect(rule).toMatch(/padding: 6px /);
  expect(rule.match(/max\(var\(--teeth-edge\)/g)?.length).toBe(1);
  // On the left it lies at the paper margin even beside a camera's cut-out (user feedback, November 2026).
  expect(rule).toContain("calc(var(--teeth-edge) - max(6px, env(safe-area-inset-left)))");
});

// The brushing's steps were 8 px on a phone, hard to tap (user feedback, November 2026), and the phases should use the
// strip's height too, close together (user request, 28 November 2026): beside the picture a phase is at least its
// symbol's height and grows with one share, the brushing's frame keeps its steps' room first and grows with ten.
test("on a wide screen the phases and the brushing's steps share the strip's free height", () => {
  const wide = css.slice(css.indexOf("@media (orientation: landscape) {\n  .teeth-play {"));
  expect(wide).toMatch(/\.teeth-tile \{\s*flex: 1 1 calc\(var\(--symbol\) \+ 4px\);\s*min-height: calc\(var\(--symbol\) \+ 4px\);/);
  expect(wide).toMatch(/\.teeth-brushing \{[^}]*flex: 10 1 calc\(7 \* var\(--step\)\);/);
  expect(wide).toMatch(/\.teeth-progress \{[^}]*gap: 3px;/);
  expect(css).toMatch(/\.teeth-brushing \{\s*flex: 12 1 /);
});

test("the end's week, trophy and „Menü“ lie on a sheet sized by its own width, beside the head on a wide screen", () => {
  expect(css).toMatch(/\.teeth-end \{\s*container-type: inline-size;/);
  expect(css).toMatch(/@media \(orientation: landscape\) \{\s*\.teeth-end \{\s*width: min\(50%/);
});

// A thin band of days over an empty grey sheet (user feedback, 28 November 2026): beside the head the week fills the
// sheet's height, as columns or – on a sheet taller than wide – as a row per day, on bright paper in warm tones.
test("at the end the week fills its sheet, never a band over empty grey paper", () => {
  const wide = css.slice(css.indexOf("/* On a wide screen the sheet is the right half's height and the week fills it"));
  expect(wide).toMatch(/\.teeth-end \{\s*container-type: size;/);
  expect(wide).toMatch(/\.teeth-end \.teeth-week \{\s*container-type: size;\s*flex: 1 1 0;/);
  expect(wide).toMatch(/\.teeth-end \.teeth-slot \{\s*width: var\(--slot\);\s*height: var\(--slot\);/);
  expect(wide).toMatch(/@container teeth-end \(aspect-ratio < 0\.9\) \{\s*\.teeth-end \.teeth-week \{\s*flex-direction: column;/);
  expect(wide).toMatch(/\.teeth-end \.game-end\.inline \{\s*flex: none;/);
  // Bright paper and warm places, no plain grey disc.
  expect(css).toMatch(/color-mix\(in srgb, var\(--paper, #fbf4e3\) 40%, #fff\)/);
  for (const grey of ["#dedede", "#8f8f8f", "#b5b5b5"]) expect(css).not.toContain(grey);
});

// Beside the sink the week took the picture's room, and beside the first look in the mirror it pushed the face aside,
// which then jumped to the middle as the brushing began (user feedback, November 2026): the week waits for the end.
test("the week chart shows only at the end, never before the brushing", () => {
  expect(play.match(/<Week\b/g)?.length).toBe(1);
  expect(play).toMatch(/<div className="teeth-end">\s*\{settings\.week && <Week/);
});

// Which phases are shown is chosen behind ⚙️ on the strip itself, beside the progress bar (user request, November 2026),
// kept for every brushing: the story, getting the brush and putting it away can each be left out, the brushing to the
// song never – its row is locked on, and nothing in TeethPlay reads a setting to skip a step.
test("the phases are chosen behind ⚙️ on the strip, the brushing always stays", () => {
  const game = readFileSync("src/games/teeth/TeethGame.tsx", "utf8");
  expect(play).toMatch(/<PlayOptions inline=\{\{ button: "teeth-button teeth-options"/);
  expect(game).not.toContain("PlayOptions");
  for (const key of ["origin", "prep", "tidy"]) expect(game).toContain(`checked={settings.${key}}`);
  expect(game).toMatch(/<Toggle\s+icon=\{<PhaseIcon name="zahn" \/>\}[\s\S]*?checked\s+locked/);
  expect(play).not.toMatch(/settings\.\w+[^;]*STEPS|STEPS[^;]*settings\./);
  // Held, so a child's tap on the strip opens nothing.
  expect(readFileSync("src/components/PlayOptions.tsx", "utf8")).toMatch(/if \(inline\)[\s\S]*className=\{`hold-exit /);
});

// The phases before and after the song got a frame like the song's, a tap on its surface playing its first part (user
// request, 1 December 2026): three frames, each saying which groove it starts with.
test("the bar's phases lie in three frames – before the song, the song, after it – each starting at its first groove", () => {
  expect(play).toContain('<div className="teeth-frame teeth-before" data-first={0}');
  expect(play).toMatch(/<div\s+className="teeth-frame teeth-after"\s+data-first=\{tiles\.length \+ STEPS\.length\}/);
  expect(play).toMatch(/\{\(spit \|\| tidy\) && \(\s*<div\s+className="teeth-frame teeth-after"/);
  expect(css).toMatch(/\.teeth-before \{\s*background: #ece5ff;/);
  expect(css).toMatch(/\.teeth-after \{\s*background: #dcedfa;/);
});

// The game's font has no digits of one width, so a time sized by its text made the strip – as wide as its last row –
// and the bar's phases grow and shrink as the time ran (user feedback, 2 December 2026).
test("the time keeps one width whatever its digits, so the strip and the bar never change width while playing", () => {
  const rule = css.slice(css.indexOf("\n.teeth-time {"), css.indexOf("}", css.indexOf("\n.teeth-time {")));
  expect(rule).toMatch(/box-sizing: content-box;/);
  expect(rule).toMatch(/width: calc\(3ch \+ 0\.25em\);/);
  // No later rule lets the text set the width again.
  expect(css).not.toMatch(/\.teeth-time[^{]*\{[^}]*\bwidth: (auto|fit-content|max-content)/);
});
