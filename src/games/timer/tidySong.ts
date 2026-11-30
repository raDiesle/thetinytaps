import { useEffect, useRef } from "react";
import { useNoBackgroundMusic } from "@/lib/backgroundMusic";
import { songGain } from "@/lib/loudness";
import { audioContext, decodeSound, type Loop, playLoop } from "@/lib/sfx";
import { atMost, waitingFor } from "@/lib/soundWait";
import { type MeasuredSong, tidySong } from "./tidySongFiles";

// The Tidy-Up Song (H-119 with H-135): the song „Aufräumzeit“ from Suno (/musik-erzeugen; its words on
// /management/lieder/, `src/content/songDrafts.ts`) in two versions, five minutes quick and ten minutes calm, sung in
// the app language – in English where it has none, and not at all where neither is there yet. Each version is one block
// about a minute: a chorus singing the minutes left, a verse (the quick version sings its chorus again after it, since
// Suno plays no break long enough to fill the minute, `blockPlan`), an instrumental break; then a count from five to
// one and the end. A song runs about its five or ten minutes, never to the second (user decision, 30 November 2026). The picture follows the song, not the other way round (sung songs keep no bars): its blocks are measured into a
// .json beside the song, `musik/musik-aufraeumzeit-<5|10>-<language>.mp3` with `….json`, and the run lasts until the
// song sings „Geschafft!“. Until a song is there, the picture plans its blocks evenly over five or ten minutes.

/** The two versions of the song: five minutes quick (128 BPM) or ten minutes calm (96 BPM). */
export type SongVersion = 5 | 10;

/** How many blocks of about a minute each version has, one per minute (`songDrafts.ts`). */
export const SONG_BLOCKS: Record<SongVersion, number> = { 5: 5, 10: 10 };

/**
 * The 10 minutes' sixth verse sings „Halfway there, take a breath“ (`songDrafts.ts`): its block is a rest, nothing hops
 * into its place, only the light breathes – its toys come in the block before.
 */
export const REST_BLOCK: Partial<Record<SongVersion, number>> = { 10: 5 };

/** The verse singing of peeking under the bed (5 minutes: the third, 10 minutes: the fifth): a toy comes out from under the doll's bed. */
export const UNDER_BED_BLOCK: Record<SongVersion, number> = { 5: 2, 10: 4 };

/** The verse singing of the floor peeking through (5 minutes: the fourth, 10 minutes: the seventh): light falls on the free rug. */
export const FLOOR_BLOCK: Record<SongVersion, number> = { 5: 3, 10: 6 };

/** One block of the song, in ms after the run's start. */
export interface SongBlock {
  /** Its chorus begins, singing the minutes left. */
  chorus: number;
  /** Its verse begins. */
  verse: number;
  /** Its instrumental break begins. */
  break: number;
  /** It ends: the next block's chorus, or the count. */
  end: number;
}

/** Where the song's parts lie in a run, in ms after its start. */
export interface SongTimeline {
  blocks: SongBlock[];
  /** The count from five to one begins. */
  countdown: number;
  /** „Geschafft!“: the run ends here, while the song rings out. */
  done: number;
}

/** Share of a block its chorus takes, and where its break begins, when the song is not measured: 8 bars, 16, 8 (`songDrafts.ts`). */
const PLANNED = { verse: 0.27, break: 0.73 } as const;
/** Share of the run the song's start takes before the first chorus, and the count before the end, when it is not measured. */
const PLANNED_START = 0.03;
const PLANNED_COUNT = 0.035;

/** The blocks of a song planned evenly over `total` ms, while it is not made yet. */
export function plannedTimeline(version: SongVersion, total: number): SongTimeline {
  const n = SONG_BLOCKS[version];
  const first = total * PLANNED_START;
  const countdown = total * (1 - PLANNED_COUNT);
  const length = (countdown - first) / n;
  const blocks = Array.from({ length: n }, (_, i) => {
    const chorus = first + i * length;
    return { chorus, verse: chorus + PLANNED.verse * length, break: chorus + PLANNED.break * length, end: chorus + length };
  });
  return { blocks, countdown, done: total };
}

/** A measured song's timeline, in ms of its file (the run starts with the file). */
export function measuredTimeline(song: MeasuredSong): SongTimeline {
  const ms = (s: number) => Math.round(s * 1000);
  const blocks = song.blocks.map((b, i) => ({
    chorus: ms(b.chorus),
    verse: ms(b.verse),
    break: ms(b.break),
    end: ms(song.blocks[i + 1]?.chorus ?? song.countdown),
  }));
  return { blocks, countdown: ms(song.countdown), done: ms(song.done) };
}

/** The decoded songs of this visit, by file: loaded once, null when it can't be. */
const decoded = new Map<string, Promise<AudioBuffer | null>>();

/**
 * Loads a version's song, as the finger lands on its card (`GameShell prepare`) and again as the run starts, which
 * waits for it – shown by the paw track, never longer than SOUND_WAIT_MS – so it starts with the picture and is never
 * switched in or decoded while the picture moves.
 */
export function loadTidySong(version: SongVersion, language: string): Promise<AudioBuffer | null> {
  const song = tidySong(version, language);
  if (!song || !audioContext()) return Promise.resolve(null);
  let load = decoded.get(song.file);
  if (!load) {
    load = fetch(song.url)
      .then((r) => r.arrayBuffer())
      .then(decodeSound)
      .catch(() => null);
    decoded.set(song.file, load);
  }
  return load;
}

/** The song as the run waits for it: counted for the paw track, given up after SOUND_WAIT_MS. */
export const waitForTidySong = (version: SongVersion, language: string) => waitingFor(atMost(loadTidySong(version, language))).then((buffer) => buffer ?? null);

/** The volume of a song not measured yet: /musik-erzeugen converts every song to -16 LUFS (`loudnorm=I=-16`). */
const NORMALISED = songGain(-16);

/** Where the run is, for the song: running, paused by a tap or the button, or over. */
export type SongState = "running" | "paused" | "done";

/**
 * Plays the song along the run: from where the run's clock stands (`elapsed`) whenever it runs, stopped while paused
 * and as the picture is left; at the end it rings out. As loud as the voice (`songGain` of its measured loudness) and
 * with Musik off too, since it is the game itself; the background song keeps quiet meanwhile.
 */
export function useTidySong(buffer: AudioBuffer | null, lufs: number | undefined, state: SongState, elapsed: () => number) {
  useNoBackgroundMusic(buffer !== null);
  const loop = useRef<Loop | null>(null);
  const started = useRef(false);
  useEffect(() => {
    if (!buffer || state !== "running") return;
    loop.current = playLoop(buffer, {
      offset: elapsed() / 1000,
      volume: lufs === undefined ? NORMALISED : songGain(lufs),
      once: true,
      fadeIn: started.current ? 0.3 : 0.05,
    });
    started.current = true;
  }, [buffer, state, lufs, elapsed]);
  // A pause stops it; the end lets it ring out.
  useEffect(() => {
    if (state === "paused") loop.current?.stop();
  }, [state]);
  useEffect(() => () => loop.current?.stop(), []);
}
