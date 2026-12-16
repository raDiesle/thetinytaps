import { readdirSync } from "node:fs";
import { describe, expect, test } from "bun:test";
import { read, sourceFiles } from "@/testSources";
import { APP_LANGUAGES } from "@/lib/language";
import { LANGUAGE_STATUS, type LanguageStatusRow } from "./ideas";

// The inline texts (`t({ en: "…", de: "…" })`, the older ones German first) against the language status on the
// management page: where a game's row says a language is there, German included, every inline text of the game has
// it. So the table can't claim more than the code has, and a text written English-only (or, before November 2026,
// German-only) into a translated game shows up as a gap to mark there. Recorded parts (sung
// songs, Tapsi's voice) are left out: their state is about recordings, not inline texts.

/** The source folders of each row of the language status; the home page row has the shared screens and menus. */
const FOLDERS: Record<string, string[]> = {
  "/bilder/": ["src/games/scenes"],
  "/abenteuer/": ["src/games/adventure"],
  "/gefuehle/": ["src/games/feelings"],
  // Games of their own in the book „Gefühle“, sharing the folder: their own files only, which the folder's row leaves out.
  "/wie-gehts-dir/": [
    "src/games/feelings/MoodGame.tsx",
    "src/games/feelings/MoodPlay.tsx",
    "src/games/feelings/mood.ts",
    "src/games/feelings/moodArt.tsx",
    "src/games/feelings/moodGroups.tsx",
    "src/games/feelings/NeedsPlay.tsx",
    "src/games/feelings/needs.ts",
  ],
  "/du-waehlst/": ["src/games/choose"],
  "/was-ist-passiert/": ["src/games/cause"],
  "/mutmach-saetze/": ["src/games/encourage"],
  "/zum-ausdrucken/": ["src/games/printables"],
  "/kettenreaktion/": ["src/games/marbles"],
  "/kleine-abenteuer/": ["src/games/elevator"],
  "/tiere/": ["src/games/animals"],
  "/zusammen/": ["src/games/together"],
  "/schatten/": ["src/games/shadows"],
  "/socken/": ["src/games/socks"],
  // The book's three games share one folder: Frei tippen has it, the two others only their own play.
  "/buchstaben/": ["src/games/letters"],
  "/zaehlen/": [],
  "/zaehlturm/": ["src/games/tower"],
  "/mitmachen/": ["src/games/letters/MovePlay.tsx", "src/games/letters/names.ts"],
  "/woerter/": ["src/games/letters/WordsPlay.tsx", "src/games/letters/FindPlay.tsx"],
  "/gross-klein/": ["src/games/letters/CasePlay.tsx"],
  "/zaehne/": ["src/games/teeth"],
  "/toepfchen/": ["src/games/potty"],
  "/timer/": ["src/games/timer"],
  "/belohnungstafel/": ["src/games/rewards"],
  "/drauflos/": ["src/games/tapaway"],
  "/schnullerfee/": ["src/games/pacifierstory", "src/games/pacifiertree"],
  "/kita/": ["src/games/kitastory", "src/games/childminder"],
  "/haare-waschen/": ["src/games/hairstory", "src/games/hairshower"],
  "/grosses-bett/": ["src/games/bedstory", "src/games/ownbed", "src/games/lastlight"],
  "/haende-waschen/": ["src/games/handwash"],
  "/alltagsgeschichten/": ["src/games/everyday"],
  "/flaeschchen/": ["src/games/bottlestory"],
  // The night story is a volume of the book Abstillen, a part of its row with its own files.
  "/abstillen/": ["src/games/milkchain", "src/games/nightmilk", "src/games/milkgoodbye"],
  "/": ["src/components", "src/pages", "src/lib", "src/content/games.ts"],
};

/** Grown-ups' pages that stay German (CLAUDE.md): the management page. */
const GERMAN_ONLY = /management|ManagementPage/;

/** Files a row names one by one: they are that game's, so a row naming their whole folder leaves them out. */
const OWN_FILES = new Set(Object.values(FOLDERS).flatMap((paths) => paths.filter((p) => /\.tsx?$/.test(p))));

/** Every .ts/.tsx file below `path` (or `path` itself), tests and other games' own files left out. */
function sources(path: string): string[] {
  if (/\.tsx?$/.test(path)) return [path];
  return sourceFiles(path)
    .filter((f) => /\.tsx?$/.test(f) && !f.includes(".test."))
    .map((f) => `${path}/${f}`)
    .filter((f) => !GERMAN_ONLY.test(f) && !OWN_FILES.has(f));
}

/** A literal text (or a function building one, `en: (n) => …`) with an `en` or `de` key in a source file: where it starts and the keys next to it. */
interface InlineText {
  line: number;
  /** The start of its first text, to find it by. */
  text: string;
  keys: string[];
}

/**
 * The object literals of `code` whose `en` or `de` is a string, a template literal or an arrow function, with their own keys. A small scanner
 * rather than a parser: it skips strings, templates and comments, and counts `key:` at the top level of each `{}`.
 */
function inlineTexts(code: string): InlineText[] {
  const found: InlineText[] = [];
  const stack: { open: string; start: number; keys: string[]; text?: string }[] = [];
  let word = "";
  let i = 0;
  /** The end of the string or template starting at `from`, nested `${…}` included. */
  const skipQuoted = (from: number) => {
    const quote = code[from];
    let j = from + 1;
    while (j < code.length && code[j] !== quote) {
      if (code[j] === "\\") j += 2;
      else if (quote === "`" && code.startsWith("${", j)) {
        let depth = 1;
        j += 2;
        while (depth && j < code.length) {
          if (code[j] === "{") depth++;
          else if (code[j] === "}") depth--;
          j++;
        }
      } else j++;
    }
    return j + 1;
  };
  while (i < code.length) {
    const c = code[i];
    if (code.startsWith("//", i)) i = code.indexOf("\n", i) === -1 ? code.length : code.indexOf("\n", i);
    else if (code.startsWith("/*", i)) i = code.indexOf("*/", i) + 2;
    else if (c === '"' || c === "'" || c === "`") {
      const end = skipQuoted(i);
      word = code.slice(i + 1, end - 1);
      i = end;
    } else if ("{[(".includes(c)) {
      stack.push({ open: c, start: i, keys: [] });
      word = "";
      i++;
    } else if ("}])".includes(c)) {
      const frame = stack.pop();
      if (c === "}" && frame?.text !== undefined) found.push({ line: code.slice(0, frame.start).split("\n").length, text: frame.text, keys: frame.keys });
      word = "";
      i++;
    } else if (/[\w$]/.test(c)) {
      const end = code.slice(i).search(/[^\w$]/);
      word = code.slice(i, end === -1 ? code.length : i + end);
      i += word.length;
    } else if (c === ":" && stack.at(-1)?.open === "{" && word) {
      const frame = stack[stack.length - 1];
      frame.keys.push(word);
      const value = code.slice(i + 1).trimStart();
      if ((word === "de" || word === "en") && /^(["'`]|\([^()]*\)\s*=>|[\w$]+\s*=>)/.test(value)) frame.text ??= value.slice(0, 60);
      word = "";
      i++;
    } else {
      if (!/\s/.test(c)) word = "";
      i++;
    }
  }
  return found;
}

/** Whether `row` says the texts of `language` are there: every part at least translated, recorded parts too (a German-only spoken line must show as missing, not hide behind its recording). */
function textsDone(row: LanguageStatusRow, language: string) {
  const parts = row.parts ?? [row];
  return parts.every((p) => {
    const state = p.languages?.[language as keyof typeof p.languages];
    return state === "done" || state === "text";
  });
}

describe("inline texts against the language status", () => {
  test("every game of the language status has its folders, and every game folder is one's", () => {
    expect(Object.keys(FOLDERS).sort()).toEqual(LANGUAGE_STATUS.map((r) => r.href).sort());
    const listed = new Set(Object.values(FOLDERS).flat());
    expect(readdirSync("src/games").filter((f) => !listed.has(`src/games/${f}`))).toEqual([]);
  });

  test("the scanner finds texts and their languages", () => {
    const found = inlineTexts(
      // biome-ignore lint/suspicious/noTemplateCurlyInString: the sample is source code with a template literal in it
      't({ de: `A ${b.c}`, en: "B" }); x = { de: "Hallo", ru: \'Привет\' }; y = { de: (n) => `${n}-mal`, en: (n) => n }; z = { de: n => n }; e = { en: "Hi", ru: "Привет" }; type L = { de: T };',
    );
    expect(found.map((f) => [f.text.slice(0, 3), f.keys])).toEqual([
      ["`A ", ["de", "en"]],
      ['"Ha', ["de", "ru"]],
      ["(n)", ["de", "en"]],
      ["n =", ["de"]],
      ['"Hi', ["en", "ru"]],
    ]);
  });

  for (const row of LANGUAGE_STATUS)
    test(`${row.href}: a language marked as there is in every inline text`, () => {
      // A part naming its own files is checked on them alone, the row's other files against its other parts.
      const own = (row.parts ?? []).filter((part) => part.files?.length);
      const ownFiles = new Set(own.flatMap((part) => part.files ?? []));
      const rest = { ...row, parts: row.parts?.filter((part) => !part.files?.length) };
      const checks: [LanguageStatusRow, string[]][] = [
        [rest, FOLDERS[row.href].flatMap(sources).filter((file) => !ownFiles.has(file))],
        ...own.map((part): [LanguageStatusRow, string[]] => [{ href: row.href, languages: part.languages }, part.files ?? []]),
      ];
      const missing = checks.flatMap(([checked, files]) => {
        const languages = APP_LANGUAGES.filter((language) => textsDone(checked, language));
        return files.flatMap((file) =>
          inlineTexts(read(file)).flatMap(({ line, text, keys }) => {
            const lacking = languages.filter((language) => !keys.includes(language));
            return lacking.length ? [`${file}:${line} ${text} – ${lacking.join(", ")}`] : [];
          }),
        );
      });
      expect(missing).toEqual([]);
    });
});
