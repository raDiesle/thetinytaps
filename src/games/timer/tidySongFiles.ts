import songFiles from "./musik/*.mp3?glob";
import timingFiles from "./musik/*.json?glob";
import type { SongVersion } from "./tidySong";

// Which songs of the Tidy-Up Song are made (H-119): `musik/musik-aufraeumzeit-<5|10>-<language>.mp3`, each with a
// `.json` of the same name measured from it (/musik-erzeugen). Apart from the song's player, so the start screen's list
// of pictures (`content.ts`, which the trophy room's names load too) learns whether they are there without its code.

/**
 * The .json measured beside a song (/musik-erzeugen): where each block's chorus, verse and break begin, the count from
 * five and „Geschafft!“, in seconds of the file; and the song's loudness, which sets its volume.
 */
export interface MeasuredSong {
  blocks: { chorus: number; verse: number; break: number }[];
  countdown: number;
  done: number;
  /** Integrated loudness of the file in LUFS. */
  lufs?: number;
}

/** The file name of a version's song in a language. */
export const songFile = (version: SongVersion, language: string) => `musik-aufraeumzeit-${version}-${language}.mp3`;

/** A version's song: its file, its URL and its measured parts. */
export interface TidySong {
  file: string;
  url: string;
  measured: MeasuredSong;
}

/** The song of `version` in `language`, or in English, or none while neither is made. */
export function tidySong(version: SongVersion, language: string): TidySong | null {
  for (const lang of [language, "en"]) {
    const file = songFile(version, lang);
    const measured = timingFiles[file.replace(/\.mp3$/, ".json")] as unknown as MeasuredSong | undefined;
    const url = songFiles[file];
    if (url && measured) return { file, url, measured };
  }
  return null;
}

/** Whether both versions are sung in English at least: until then, players never see the Tidy-Up Song (`content.ts`). */
export const TIDY_SONG_MADE = ([5, 10] as const).every((v) => tidySong(v, "en") !== null);

/** The measured songs there are, by file name: checked by the tests (`timer.test.ts`). */
export const MEASURED_SONGS = timingFiles as unknown as Record<string, MeasuredSong>;
