import { readFileSync } from "node:fs";
import { describe, expect, test } from "bun:test";
import { RECORDED_GAMES } from "@/content/recordedLines";
import { voiceLines } from "@/content/voiceLines";

// The note that switches a story's voice off stands only where a grown-up may want to tell the story in their
// own words (user decisions, November 2026): Gefühle's „Alltagssituationen“ and the chapter books read aloud by
// Tapsi's voice – Abstillen (with its night story and „Three More Sleeps“), Schnullerfee, Kita-Start, Hair Washing, Bottle to Cup, Bed (both its stories) and the everyday stories (U-01). Never a pattern for other games (root CLAUDE.md).

/** Every .ts and .tsx file under src, tests left out. */
const SOURCES = [...new Bun.Glob("src/**/*.{ts,tsx}").scanSync()].filter((file) => !/\.test\.tsx?$/.test(file));

/** The chapter books read aloud: their game file, route and recording list. */
const BOOKS = [
  { file: "src/games/milkchain/MilkChainGame.tsx", href: "/abstillen/", name: "abstillen", folder: "src/games/milkchain/stimme" },
  { file: "src/games/pacifierstory/PacifierStoryGame.tsx", href: "/schnullerfee/", name: "schnullerfee", folder: "src/games/pacifierstory/stimme" },
  { file: "src/games/kitastory/KitaStoryGame.tsx", href: "/kita/", name: "kita", folder: "src/games/kitastory/stimme" },
  { file: "src/games/kitastory/KitaStoryGame.tsx", href: "/kita/tagesmutter/", name: "kita-tagesmutter", folder: "src/games/childminder/stimme" },
  { file: "src/games/hairstory/HairStoryGame.tsx", href: "/haare-waschen/", name: "haare-waschen", folder: "src/games/hairstory/stimme" },
  // The night story is read in the same book (`WeaningBook`), its voice from its own folder.
  { file: "src/games/milkchain/MilkChainGame.tsx", href: "/abstillen/nachts/", name: "abstillen-nachts", folder: "src/games/nightmilk/stimme" },
  { file: "src/games/milkchain/MilkChainGame.tsx", href: "/abstillen/abschied/", name: "abstillen-abschied", folder: "src/games/milkgoodbye/stimme" },
  // „Tapsi and the Pacifier Tree“ is read in the book Schnullerfee, its voice from its own folder.
  // „Tapsi and the Warm Rain“ is read in the book Haare waschen, its voice from its own folder.
  { file: "src/games/hairstory/HairStoryGame.tsx", href: "/haare-waschen/dusche/", name: "haare-dusche", folder: "src/games/hairshower/stimme" },
  { file: "src/games/pacifierstory/PacifierStoryGame.tsx", href: "/schnullerfee/baum/", name: "schnullerbaum", folder: "src/games/pacifiertree/stimme" },
  { file: "src/games/bottlestory/BottleStoryGame.tsx", href: "/flaeschchen/", name: "flaeschchen", folder: "src/games/bottlestory/stimme" },
  { file: "src/games/bedstory/BedStoryGame.tsx", href: "/grosses-bett/", name: "grosses-bett", folder: "src/games/bedstory/stimme" },
  { file: "src/games/bedstory/BedStoryGame.tsx", href: "/grosses-bett/eigenes-bett/", name: "grosses-bett-eigenes", folder: "src/games/ownbed/stimme" },
  { file: "src/games/bedstory/BedStoryGame.tsx", href: "/letztes-licht/", name: "letztes-licht", folder: "src/games/lastlight/stimme" },
  { file: "src/games/bedstory/BedStoryGame.tsx", href: "/das-haus-schlaeft/", name: "das-haus-schlaeft", folder: "src/games/sleepyhouse/stimme" },
  { file: "src/games/bedstory/BedStoryGame.tsx", href: "/wer-ist-wach/", name: "wer-ist-wach", folder: "src/games/nightwatch/stimme" },
  { file: "src/games/bedstory/BedStoryGame.tsx", href: "/schnee-deckt-zu/", name: "schnee-deckt-zu", folder: "src/games/snowblanket/stimme" },
  // The everyday stories (U-01) are read by the same book, one story at a time from their cards.
  { file: "src/games/everyday/EverydayGame.tsx", href: "/alltagsgeschichten/", name: "alltagsgeschichten", folder: "src/games/everyday/stimme" },
];

describe("the voice switch", () => {
  test("stands only in Alltagssituationen and the chapter books", () => {
    const users = SOURCES.filter((file) => readFileSync(file, "utf8").includes("<VoiceSwitch")).sort();
    expect(users).toEqual(["src/components/ChapterBook.tsx", "src/games/feelings/FeelingsPlay.tsx"]);
  });

  test("the chapter books read aloud, with their lines on the recording list", () => {
    for (const book of BOOKS) {
      // Each story names its voice (`BookStory.voice`), which the shared choice hands to `ChapterBook`.
      expect(readFileSync(book.file, "utf8"), book.file).toMatch(/^ +voice(: |=\{)(recordedVoice\(voiceFiles\)|[A-Z_]+_VOICE)(,|\})$/m);
      expect(RECORDED_GAMES.find((g) => g.name === book.name)?.folder, book.name).toBe(book.folder);
      expect(voiceLines().find((g) => g.href === book.href)?.groups.length ?? 0, book.href).toBeGreaterThan(0);
    }
  });

  test("the shared choice hands each story's voice to the book", () => {
    expect(readFileSync("src/components/StoryChoice.tsx", "utf8")).toContain("voice={story.voice}");
  });

  test("a switched-off book loads and says nothing, and the corner's tap never turns the page", () => {
    const book = readFileSync("src/components/ChapterBook.tsx", "utf8");
    expect(book).toContain("if (!voice || !reading) return;");
    expect(readFileSync("src/components/VoiceSwitch.tsx", "utf8")).toContain('<div className="voice-corner" onPointerDown={(e) => e.stopPropagation()}>');
  });

  // One look and one place wherever a story's voice can be switched off (user request, 10 December 2026): a paper note
  // in the top right corner beside the fullscreen note, with a painted picture of Tapsi – the switch places itself, and
  // no game wraps, moves or restyles it (each had put a drawn loudspeaker at the bottom where it found room).
  test("places itself in the top right corner, the same in every game", () => {
    const css = readFileSync("src/components/voiceSwitch.css", "utf8");
    const corner = css.slice(css.indexOf(".voice-corner {"), css.indexOf("}", css.indexOf(".voice-corner {")));
    expect(corner).toMatch(/top: /);
    expect(corner).toMatch(/right: /);
    expect(corner).not.toMatch(/bottom: |left: /);
    expect(css, "beside the fullscreen note while it shows").toContain(":root .play-area:has(.play-fullscreen) .voice-corner {");
    const styles = [...new Bun.Glob("src/**/*.css").scanSync()].filter((file) => file !== "src/components/voiceSwitch.css");
    for (const file of styles) expect(readFileSync(file, "utf8"), file).not.toMatch(/\.(story-voice|voice-corner)\b|\.cb-voice|\.story-corner/);
    for (const file of ["src/components/ChapterBook.tsx", "src/games/feelings/RoundPlay.tsx"])
      expect(readFileSync(file, "utf8"), file).not.toMatch(/className="[^"]*(cb-voice|story-corner)/);
  });

  // „Mehr verständlich, dass es um Stimme geht, einfach simpel“ and „etwas, das man an- oder ausschaltet“ (user choice
  // of several drafts, 12 December 2026): a mouth from the side as an orange wedge with waves over a slider – never a
  // loudspeaker (read as music), a painted picture (too busy at a fingertip's size), nor a head or lips in profile
  // (they looked unnatural). Flat and in muted colours (user feedback, 14 December 2026: the tall note in bright orange
  // and green caught the eye too much): no taller than its drawing needs, never the bright orange or green again.
  test("shows a quiet orange mouth from the side over a slider", () => {
    const button = readFileSync("src/components/VoiceSwitch.tsx", "utf8");
    expect(button).toContain("<MouthSlider on={on} />");
    expect(button).toContain('className="story-voice-track"');
    expect(button).toContain("cx={on ? 42 : 18}");
    expect(button).not.toMatch(/Loudspeaker|SpeakingHead|\.webp|<img/);
    expect(button).toContain('<svg viewBox="0 0 60 44" aria-hidden>');
    const css = readFileSync("src/components/voiceSwitch.css", "utf8");
    expect(css).toMatch(/\.story-voice-mouth \{\n {2}fill: #e9bf9c;/);
    expect(css).toContain("height: calc((var(--voice-note) - 8px) * 44 / 60 + 12px);");
    expect(css).not.toMatch(/#e8833a|#5fae6b/);
  });

  // Each tap says for a moment what it did (user request, 12 December 2026), in every app language, on a slip that
  // lets taps through and fades within the time its timer keeps it.
  test("tells for a moment what a tap did", () => {
    const button = readFileSync("src/components/VoiceSwitch.tsx", "utf8");
    for (const word of ["Voice on", "Voice off"])
      expect(button).toMatch(new RegExp(`en: "${word}", de: "[^"]+", zh: "[^"]+", hi: "[^"]+", es: "[^"]+", ar: "[^"]+", ru: "[^"]+"`));
    expect(button).toContain("later(() => setTold(null), VOICE_TOLD_MS)");
    const css = readFileSync("src/components/voiceSwitch.css", "utf8");
    const seconds = Number(css.match(/animation: voice-told ([\d.]+)s/)?.[1]);
    expect(seconds * 1000).toBe(Number(button.match(/VOICE_TOLD_MS = (\d+)/)?.[1]));
    expect(css.slice(css.indexOf(".voice-told {"))).toMatch(/^\.voice-told \{[^}]*pointer-events: none/);
  });
});
