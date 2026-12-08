import type { DraftLanguage } from "../songDrafts";

// The shape of a song about feelings (area P), one file per song in this folder, joined in `../feelingSongDrafts.ts`.

/** One section of a song as Suno's „Lyrics“ field takes it: its tag (sung as a direction, not a word) and its lines. */
export interface SongSection {
  /** „Chorus“, „Verse 1“, „Outro“. */
  tag: string;
  lines: string[];
}

/** One take made on Suno and chosen for a language: which clip, how it was made, and whether it is downloaded. */
export interface SongTake {
  /** Suno's clip id; the song is at https://suno.com/song/<id>. */
  id: string;
  /** How it was made, where not with the draft's own style (shown on the German management page). */
  how?: string;
  /** Downloaded as WAV on the paid plan (only such a song may be used) and in the game as `musik-<file>-<lang>.mp3` (`FeelingSongDraft.file`). */
  downloaded: boolean;
}

/** A song about feelings, sung from start to end. */
export interface FeelingSongDraft {
  id: string;
  emoji: string;
  /** Its name on the page. */
  title: string;
  /** The ideas it belongs to, e.g. "P-07". */
  ideas: string[];
  /** What it is, how it moves and where it goes, for the user reading it. */
  about: string;
  /** Suno's Vocal Gender, the same voice as the other songs. */
  voice: "female" | "male";
  bpm: number;
  /** „Style of Music“ without its language; the page adds „sung in …“. */
  style: string;
  exclude: string;
  /** Suno's „Title“ field per language. */
  names: Record<DraftLanguage, string>;
  /** Its words in every app language, in the order they are made (German first, user request, 7 December 2026). */
  words: Record<DraftLanguage, SongSection[]>;
  /** Its files in the game, `src/games/encourage/musik/musik-<file>-<lang>.mp3`. */
  file: string;
  /** The tag Suno's lyrics open with; the default is two bars of soft guitar (`feelingLyricsOf`). */
  intro?: string;
  /** The tag Suno's lyrics end with before „[End]“; the default is a soft final chord. */
  ending?: string;
  /** The take chosen per language, once made (Claude picks it, `/musik-erzeugen`). */
  takes?: Partial<Record<DraftLanguage, SongTake>>;
}

/** The order the songs are made in: German, then English, then the others (user request, 7 December 2026). */
export const FEELING_SONG_ORDER: DraftLanguage[] = ["de", "en", "es", "ru", "zh", "hi", "ar"];

/** The sections of a song with one chorus sung between three verses and once more at the start: chorus, verse, … , outro. */
export function song(chorus: string[], verses: [string[], string[], string[]], outro: string[]): SongSection[] {
  const c = { tag: "Chorus", lines: chorus };
  return [
    c,
    { tag: "Verse 1", lines: verses[0] },
    c,
    { tag: "Verse 2", lines: verses[1] },
    c,
    { tag: "Verse 3", lines: verses[2] },
    c,
    { tag: "Outro", lines: outro },
  ];
}

/**
 * A tiny song of one verse sung twice (P-18): four lines a grown-up can sing in the hard moment itself, heard twice so
 * they stick, about 15 to 30 seconds in all.
 */
export function twice(lines: string[]): SongSection[] {
  return [
    { tag: "Verse", lines },
    { tag: "Verse", lines },
  ];
}

/** A short song (P-08, P-19): chorus, two verses, the chorus between and after them – about a minute. */
export function short(chorus: string[], verses: [string[], string[]]): SongSection[] {
  const c = { tag: "Chorus", lines: chorus };
  return [c, { tag: "Verse 1", lines: verses[0] }, c, { tag: "Verse 2", lines: verses[1] }, c];
}
