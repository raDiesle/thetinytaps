// What the games with ElevenLabs recordings (besides Bewegungsabenteuer, whose stories list their own lines) say, in
// every language they are translated into: the list
// scripts/elevenlabs-voice.mjs records from, one MP3 per line in the game's stimme/ folder (src/lib/voice.ts plays them). German lines come from voiceLines.ts, the list on
// /management/; the other languages from each game's translations. A line a language has no translation of is said
// in German, so only translated lines get a recording in that language.

import { APP_LANGUAGES, type Texts } from "@/lib/language";
import type { TargetLanguageId } from "@/content/targetLanguages";
import { ENGLISH_FILMS, voiceLines } from "@/content/voiceLines";
import { AGAIN_ONLY, AGAIN_OR_NEXT } from "@/components/GameEnd";
import { GOOD_NIGHT } from "@/components/GoodNight";
import { translationOf } from "@/games/elevator/phrases";
import { DAYTIME, DAYTIME_TRANSLATIONS } from "@/games/teeth/daytime";
import { type Step, STEP_TRANSLATIONS, STEPS } from "@/games/teeth/steps";
import { DONE_SAY, LION_CALLS, PRELUDE_TEXTS, TIDY_SAY } from "@/games/teeth/lines";

/** How a line is said: the recording script puts an audio tag for it in front. */
export type RecordedKind = "instruction" | "praise" | "calm";

/** One line to record. */
export interface RecordedLine {
  text: string;
  kind: RecordedKind;
}

/** A game whose lines are recorded, and where its recordings go. */
export interface RecordedGame {
  /** A short name for the script's output. */
  name: string;
  /** The folder of its German recordings, from the repository root; the other languages go in <folder>/<language>/. */
  folder: string;
  /** Everything it says in `language`, each line once. */
  lines: (language: TargetLanguageId) => RecordedLine[];
}

/** Each text once, without empty ones. */
const once = (lines: (RecordedLine | false | "" | undefined)[]) => {
  const seen = new Set<string>();
  return lines.filter((l): l is RecordedLine => !!l && !!l.text.trim() && !seen.has(l.text) && !!seen.add(l.text));
};

function teeth(language: TargetLanguageId): RecordedLine[] {
  const daytimes = (["morning", "evening"] as const).map((d) => (language === "de" ? DAYTIME[d] : DAYTIME_TRANSLATIONS[language]?.[d]));
  const daytime = (key: "hello" | "after", kind: RecordedKind) => daytimes.map((d) => d?.[key] && { text: d[key], kind });
  const said = (texts: Texts | undefined, kind: RecordedKind) => {
    const text = texts?.[language];
    return text !== undefined && { text, kind };
  };
  const cue = (step: Step) => (language === "de" ? step.cue : STEP_TRANSLATIONS[language]?.[step.id]?.cue);
  return once([
    ...daytime("hello", "instruction"),
    ...Object.values(PRELUDE_TEXTS).map((p) => said(p.cue, "instruction")),
    ...LION_CALLS.map((call) => said(call, "instruction")),
    said(DONE_SAY, "praise"),
    said(TIDY_SAY, "instruction"),
    ...daytime("after", "calm"),
    ...STEPS.map((step) => cue(step) && { text: cue(step)!, kind: "instruction" as const }),
  ]);
}

function elevator(language: TargetLanguageId): RecordedLine[] {
  const groups = voiceLines().find((g) => g.href === "/kleine-abenteuer/")?.groups ?? [];
  const german = groups.filter((g) => g.label !== ENGLISH_FILMS).flatMap((g) => g.lines);
  // The films written English first: English as written, another language (German too) where its phrasebook has the line.
  const english = groups.filter((g) => g.label === ENGLISH_FILMS).flatMap((g) => g.lines);
  return once([
    ...german.map((line) => {
      const text = translationOf(line, language);
      return text !== undefined && { text, kind: "instruction" as const };
    }),
    ...english.map((line) => {
      const text = translationOf(line, language, "en");
      return text !== undefined && { text, kind: "instruction" as const };
    }),
  ]);
}

/** The list of `voiceLines.ts` in each language, built once: it reads every game's data. */
const LISTS = new Map<TargetLanguageId, ReturnType<typeof voiceLines>>();
const listIn = (language: TargetLanguageId) => {
  if (!LISTS.has(language)) LISTS.set(language, voiceLines(language));
  return LISTS.get(language)!;
};

/**
 * A game whose lines `voiceLines.ts` lists in every language (November 2026: the user asked for every language).
 * Its praise is said proudly, everything else warmly. A line a language has no translation of yet is said in German
 * there (in English for a game written English first, `first`), which has no recording in that language, so a line of
 * another language that is also one of the first language's lines is left out – unless the game's texts are whole in each language (`whole`, the letters' language packs, where an
 * English „A!“ is English).
 */
const spoken =
  (href: string, { whole = false, first = "de" }: { whole?: boolean; first?: "de" | "en" } = {}) =>
  (language: TargetLanguageId): RecordedLine[] => {
    const groups = (lang: TargetLanguageId) => listIn(lang).find((g) => g.href === href)?.groups ?? [];
    // An English-first game (`first`) says its untranslated lines in English everywhere: only the English voice records them.
    const untranslated = language === first || whole ? new Set<string>() : new Set(groups(first).flatMap((g) => g.lines));
    return once(
      groups(language).flatMap((g) =>
        g.lines.filter((text) => !untranslated.has(text)).map((text) => ({ text, kind: g.label === "Lob" ? ("praise" as const) : ("instruction" as const) })),
      ),
    );
  };

/** What every game says: good night when play time is over, and the question at a level's end (GameEnd). */
function allGames(language: TargetLanguageId): RecordedLine[] {
  return once([
    GOOD_NIGHT[language] !== undefined && { text: GOOD_NIGHT[language]!, kind: "calm" as const },
    ...[AGAIN_OR_NEXT, AGAIN_ONLY].map((line) => line[language] !== undefined && { text: line[language]!, kind: "instruction" as const }),
  ]);
}

/**
 * Every game recorded this way. Lebendige Bilder is not here and must not come without the user ordering it: its lines
 * are parked (`parked` in voiceLines.ts, src/games/scenes/CLAUDE.md).
 */
export const RECORDED_GAMES: RecordedGame[] = [
  { name: "zaehne", folder: "src/games/teeth/stimme", lines: teeth },
  { name: "kleine-abenteuer", folder: "src/games/elevator/stimme", lines: elevator },
  { name: "alle-spiele", folder: "src/components/stimme", lines: allGames },
  { name: "tiere", folder: "src/games/animals/stimme", lines: spoken("/tiere/") },
  { name: "gefuehle", folder: "src/games/feelings/stimme", lines: spoken("/gefuehle/") },
  { name: "schatten", folder: "src/games/shadows/stimme", lines: spoken("/schatten/") },
  { name: "zusammen", folder: "src/games/together/stimme", lines: spoken("/zusammen/") },
  { name: "kettenreaktion", folder: "src/games/marbles/stimme", lines: spoken("/kettenreaktion/") },
  { name: "toepfchen", folder: "src/games/potty/stimme", lines: spoken("/toepfchen/") },
  { name: "socken", folder: "src/games/socks/stimme", lines: spoken("/socken/") },
  { name: "timer", folder: "src/games/timer/stimme", lines: spoken("/timer/") },
  { name: "buchstaben", folder: "src/games/letters/stimme", lines: spoken("/buchstaben/", { whole: true }) },
  { name: "abstillen", folder: "src/games/milkchain/stimme", lines: spoken("/abstillen/") },
  { name: "schnullerfee", folder: "src/games/pacifierstory/stimme", lines: spoken("/schnullerfee/") },
  { name: "kita", folder: "src/games/kitastory/stimme", lines: spoken("/kita/") },
  { name: "haare-waschen", folder: "src/games/hairstory/stimme", lines: spoken("/haare-waschen/", { first: "en" }) },
  { name: "abstillen-nachts", folder: "src/games/nightmilk/stimme", lines: spoken("/abstillen/nachts/", { first: "en" }) },
  { name: "abstillen-abschied", folder: "src/games/milkgoodbye/stimme", lines: spoken("/abstillen/abschied/", { first: "en" }) },
  { name: "haare-dusche", folder: "src/games/hairshower/stimme", lines: spoken("/haare-waschen/dusche/", { first: "en" }) },
  { name: "kita-tagesmutter", folder: "src/games/childminder/stimme", lines: spoken("/kita/tagesmutter/", { first: "en" }) },
  { name: "schnullerbaum", folder: "src/games/pacifiertree/stimme", lines: spoken("/schnullerfee/baum/", { first: "en" }) },
  { name: "flaeschchen", folder: "src/games/bottlestory/stimme", lines: spoken("/flaeschchen/", { first: "en" }) },
  { name: "grosses-bett", folder: "src/games/bedstory/stimme", lines: spoken("/grosses-bett/", { first: "en" }) },
  { name: "mutmach", folder: "src/games/encourage/stimme", lines: spoken("/mutmach-saetze/", { first: "en" }) },
  { name: "grosses-bett-eigenes", folder: "src/games/ownbed/stimme", lines: spoken("/grosses-bett/eigenes-bett/", { first: "en" }) },
  { name: "letztes-licht", folder: "src/games/lastlight/stimme", lines: spoken("/letztes-licht/", { first: "en" }) },
  { name: "das-haus-schlaeft", folder: "src/games/sleepyhouse/stimme", lines: spoken("/das-haus-schlaeft/", { first: "en" }) },
  { name: "wer-ist-wach", folder: "src/games/nightwatch/stimme", lines: spoken("/wer-ist-wach/", { first: "en" }) },
  { name: "schnee-deckt-zu", folder: "src/games/snowblanket/stimme", lines: spoken("/schnee-deckt-zu/", { first: "en" }) },
  { name: "alltagsgeschichten", folder: "src/games/everyday/stimme", lines: spoken("/alltagsgeschichten/", { first: "en" }) },
];

/** The languages these games are recorded in: the app's. */
export const RECORDED_LANGUAGES: TargetLanguageId[] = APP_LANGUAGES;
