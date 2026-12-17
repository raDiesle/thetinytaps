import { expect, test } from "bun:test";
import { basename, join } from "node:path";
import { recordingName } from "@/lib/voiceName";
import { isTest, read, sourceFiles } from "@/testSources";
import { listedBelow } from "../../../tools/mediaList";

// The slips the proofreading of all texts found more than once and a machine can see (study „textpruefung“); what only
// a reader sees is in TRANSLATION-RULES.md beside this file. A line already recorded keeps its words until it is
// recorded anew (idea A-74), so it is left out here.

const SRC = join(import.meta.dir, "../..");

/** The names of all recordings, to leave out the lines that have one. */
const recordings = new Set([...sourceFiles().filter((file) => file.endsWith(".mp3")), ...listedBelow("src", "**/*.mp3")].map((file) => basename(file, ".mp3")));

/** Texts with gaps (`${…}`) or pieces of a sentence, whose recordings can't be found by their words. */
const RECORDED_IN_PIECES = [/شكرا!$/, /^Buenas noches …$/];

const sources = sourceFiles().filter(
  (file) => /\.tsx?$/.test(file) && !isTest(file) && !file.startsWith("content/research/") && !file.startsWith("content/ideas/") && !file.startsWith("video/"),
);

/** The text of a literal as it is written in the code, its escapes undone. */
const unescaped = (text: string) => text.replace(/\\(["'`\\])/g, "$1");

/** What `textsIn` found, kept, since several slips look through the same language. */
const known = new Map<string, { file: string; text: string }[]>();

/** Every text in `language` that has no recording: the literals of its own files, and those written `xx: "…"` elsewhere. */
function textsIn(language: string): { file: string; text: string }[] {
  const before = known.get(language);
  if (before) return before;
  const own = new RegExp(`(^|[/.])${language}\\.ts$`);
  const inline = new RegExp(`\\b${language}: (?:\\([^)]*\\) => )?("(?:[^"\\\\\\n]|\\\\.)*"|\`(?:[^\`\\\\]|\\\\.)*\`)`, "g");
  const texts = sources
    .flatMap((file) => {
      const code = read(join(SRC, file)).replace(/^\s*(\/\/|\/?\*).*$/gm, "");
      const found = own.test(file) ? code.matchAll(/("(?:[^"\\\n]|\\.)*"|`(?:[^`\\]|\\.)*`)/g) : code.matchAll(inline);
      return [...found].map(([, text]) => ({ file, text: unescaped(text.slice(1, -1)) }));
    })
    .filter(({ text }) => !recordings.has(recordingName(text, language)) && !RECORDED_IN_PIECES.some((piece) => piece.test(text)));
  known.set(language, texts);
  return texts;
}

/** The texts of `language` matching `slip`, each with its file. */
const found = (language: string, slip: RegExp) =>
  textsIn(language)
    .filter(({ text }) => slip.test(text))
    .map(({ file, text }) => `${file}: …${text.slice(Math.max(0, text.search(slip) - 30), text.search(slip) + 40)}…`);

/** Arabic words that always end in a written tanwin (ً), as they look without it. */
const WITHOUT_TANWIN =
  "أيضا جدا شكرا مرحبا أهلا سهلا معا فورا حالا دائما أحيانا أبدا غالبا تقريبا تماما أولا أخيرا غدا مبكرا باكرا صباحا قليلا كثيرا جيدا سريعا بعيدا قريبا عاليا جانبيا جميعا واحدا نوما هنيئا طويلا قصيرا صغيرا كبيرا واسعا مفتوحا دافئا ساخنا مستويا واقفا رقيقا بيتا رقما كتابا شريطا خبزا طعاما أنفاقا وشاحا غصنا سدا أوراقا جبلا شايا";

/** What each language gets wrong again and again: what it is, and how it looks. */
const SLIPS: [language: string, what: string, slip: RegExp][] = [
  ["de", "„tippen“ for a finger is „antippen“ („abgetippt“ is copied on a keyboard)", /\babgetippt\b|\btippt [^.!?]{0,40}\bab\b/],
  ["de", "a tap is „Tippen“, „Tipp“ is advice", /\b(ein|jeder|einem|jedem|einen|jeden) Tipp\b(?! für)/],
  [
    "en",
    "British spelling or words; the app speaks American",
    /\b(colour(?!ed lights)|grey|favourite|nappy|nappies|rubbish|pyjamas|jumper|sun cream|cosy|practise[sd]?|neighbour)/i,
  ],
  ["zh", "a space after Chinese punctuation", /[。，！？；：] (?=[^ ])/],
  ["hi", "German quotes; Hindi has “ ”", /„/],
  ["hi", "ये or वो for one thing is यह or वह", /(^|[\s“])वो(?=[\s,।?])/],
  ["es", "a space before …", /[a-záéíóúñ] …/],
  ["ar", "a missing tanwin", new RegExp(`(?<![ء-ْٰ])[وف]?(?:${WITHOUT_TANWIN.split(" ").join("|")})(?![ء-ْٰ])`)],
  ["ar", "„ما يتم“ is an office, not a parent: ask with the verb of the picture", /يتم ذلك/],
  ["ar", "a sung la la la is لالالا, with commas it says no, no, no", /لا، لا، لا/],
  ["ru", "one breathes in deeply and blows: «вдохни поглубже и подуй»", /(глубоко подуй|подуй глубоко)/i],
  ["ru", "«фу» is „yuck“; blowing is «ф-ф-ф»", /фу-фу/i],
];

test("finds the texts of each language", () => {
  for (const language of ["de", "en", "zh", "hi", "es", "ar", "ru"]) expect(textsIn(language).length, language).toBeGreaterThan(1000);
});

test.each(SLIPS)("%s: %s", (language, _what, slip) => expect(found(language, slip)).toEqual([]));
