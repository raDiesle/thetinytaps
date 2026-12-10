import songFiles from "./musik/*.mp3?glob";
import { useEffect, useRef, useState } from "react";
import { useNoBackgroundMusic } from "@/lib/backgroundMusic";
import { songGain } from "@/lib/loudness";
import { afterPageMotion } from "@/lib/pageMotion";
import { audioContext, type Loop, loadSound, playLoop } from "@/lib/sfx";
import { atMost, waitingFor } from "@/lib/soundWait";
import { useTimers } from "@/lib/timers";

// The Mutmach-Lied „Komm in den Arm“ (P-07): musik/musik-mutmach-<lang>.mp3, sung from start to end once a grown-up
// taps ♪ on the page, while the poster's pictures follow its parts – the chorus the hug („I love you as you are“), the
// verses the tower falling, the toe in cold water and the tears, the outro the two of us as a team. Its words and the
// takes chosen on Suno stand in src/content/feelingSongDrafts.ts.

/** The language code in a song's file name, or null for any other file. */
export const songLanguageOf = (file: string) => /musik-mutmach-([a-z]{2})\.mp3$/.exec(file)?.[1] ?? null;

/** The bundled songs by language. */
const SONGS: Record<string, string> = Object.fromEntries(
  Object.entries(songFiles).flatMap(([file, url]) => {
    const language = songLanguageOf(file);
    return language ? [[language, url]] : [];
  }),
);

/** The languages the song is there in. */
export const SONG_LANGUAGES = Object.keys(SONGS);

/**
 * The language the song is sung in: the app language, else English – never German, which a child hearing another
 * language can't follow (the rule for every recording) –, null where neither is there.
 */
export const songLanguageFor = (appLanguage: string, available: readonly string[] = SONG_LANGUAGES) =>
  available.includes(appLanguage) ? appLanguage : available.includes("en") ? "en" : null;

/** Each file's volume, from its loudness in LUFS measured when it was converted (musik/README.md): as loud as the voice. */
export const SONG_VOLUME: Record<string, number> = { de: songGain(-16.2), en: songGain(-16.5), es: songGain(-16.7), ru: songGain(-16.0) };

/** What each part of the song is about, as the poster's sentence whose picture shows while it is sung. */
export const PART_SENTENCES = ["love", "mistakes", "love", "courage", "love", "cry", "love", "team"] as const;

/**
 * Where each part's first word is sung, in seconds into its language's file (chorus, verse 1, chorus, verse 2, chorus,
 * verse 3, chorus, outro), from Suno's word alignment of the take (`audio-lyrics-alignment`, 7 December 2026). Chinese,
 * Hindi and Arabic are measured on their takes already, so their files only need converting once they are downloaded.
 */
export const SONG_PARTS: Record<string, readonly number[]> = {
  de: [9.73, 28.49, 47.34, 66.0, 84.8, 103.45, 122.07, 140.74],
  en: [2.53, 21.49, 40.49, 59.26, 78.33, 97.22, 116.23, 133.5],
  es: [12.65, 33.88, 54.49, 76.18, 96.17, 117.29, 137.67, 158.16],
  ru: [10.9, 22.9, 42.5, 54.5, 74.1, 84.8, 96.9, 107.6],
  zh: [9.8, 28.7, 47.6, 66.5, 85.3, 104.1, 122.9, 141.7],
  hi: [9.9, 32.1, 51.7, 83.6, 103.9, 125.4, 145.6, 167.2],
  ar: [2.5, 23.6, 44.1, 65.4, 85.9, 107.1, 127.6, 148.6],
};

/**
 * How long before a part's first word its picture turns in: a page takes about 1.5 s to turn, so the new picture lies
 * there as the words about it begin.
 */
export const TURN_LEAD_S = 1;

/** The part sung at `seconds` into the song (the picture turning in TURN_LEAD_S early), or -1 before the first. */
export function partAt(parts: readonly number[], seconds: number) {
  let part = -1;
  parts.forEach((start, index) => {
    if (seconds >= start - TURN_LEAD_S) part = index;
  });
  return part;
}

/**
 * Where a tap on part `index` of the bar starts the song: the first from the very beginning, every other just as its
 * picture turns in (`TURN_LEAD_S` before its first word), so the page turns at once and the words follow.
 */
export const partOffset = (parts: readonly number[], index: number) => (index <= 0 ? 0 : Math.max(0, (parts[index] ?? 0) - TURN_LEAD_S));

/** How far into part `index` the song is at `seconds` (0 before it, 1 once it is over), for the bar's grooves. */
export function partDone(parts: readonly number[], length: number, index: number, seconds: number) {
  const from = index === 0 ? 0 : parts[index] - TURN_LEAD_S;
  const to = index + 1 < parts.length ? parts[index + 1] - TURN_LEAD_S : length;
  if (to <= from) return seconds >= to ? 1 : 0;
  return Math.max(0, Math.min(1, (seconds - from) / (to - from)));
}

/** Each language's decoded song, fetched once it is first asked for (a failed fetch is tried again next time). */
const buffers = new Map<string, Promise<AudioBuffer | null>>();
function bufferFor(language: string) {
  let buffer = buffers.get(language);
  if (!buffer) {
    buffer = loadSound(SONGS[language]);
    buffers.set(language, buffer);
    buffer.then((done) => {
      if (!done) buffers.delete(language);
    });
  }
  return buffer;
}

/** Whether the song is off, still loading after the tap, or playing. */
export type SongState = "off" | "loading" | "on";

/**
 * The song for the page: `start()` loads it (the paw track shows while it comes, `waitingFor`) and plays it once the
 * page lies still (from `offset` seconds on, where the bar was tapped), calling `onPart` with each part's sentence as it
 * comes; `stop()` ends it, as does leaving the page.
 * `active()` tells at once, before React draws again, whether the song is wanted – the voice keeps quiet then. While it
 * loads or plays the background song is off.
 */
export function useEncourageSong(appLanguage: string, onPart: (sentenceId: string) => void) {
  const [state, setState] = useState<SongState>("off");
  const stateRef = useRef<SongState>("off");
  const { later, clearAll } = useTimers();
  // Each start gets its number; a load or timer from an earlier one sees it is stale and does nothing.
  const run = useRef(0);
  const loop = useRef<Loop | null>(null);
  // Where the song is while it sings (seconds into it), and its length once it was loaded – read by the bar.
  const clock = useRef<(() => number) | null>(null);
  const length = useRef<number | null>(null);
  const onPartRef = useRef(onPart);
  onPartRef.current = onPart;
  const language = songLanguageFor(appLanguage);

  const set = (next: SongState) => {
    stateRef.current = next;
    setState(next);
  };

  const stop = () => {
    run.current++;
    clearAll();
    loop.current?.stop();
    loop.current = null;
    clock.current = null;
    if (stateRef.current !== "off") set("off");
  };

  // Leaving the page ends the song.
  useEffect(
    () => () => {
      run.current++;
      loop.current?.stop();
    },
    [],
  );

  useNoBackgroundMusic(state !== "off");

  /**
   * Sings the song from `offset` seconds on (its start by default; the bar's tap on a part starts there): a song
   * already singing stops first, so a jump never sings twice.
   */
  const start = (offset = 0) => {
    if (!language) return;
    const token = ++run.current;
    clearAll();
    loop.current?.stop();
    loop.current = null;
    clock.current = null;
    set("loading");
    waitingFor(atMost(bufferFor(language))).then((buffer) => {
      if (token !== run.current) return;
      if (!buffer) return set("off");
      length.current = buffer.duration;
      afterPageMotion(() => {
        if (token !== run.current) return;
        const ac = audioContext();
        const from = Math.max(0, Math.min(offset, buffer.duration - 1));
        const played = playLoop(buffer, { offset: from, volume: SONG_VOLUME[language] ?? songGain(-16), once: true, fadeIn: 0.05 });
        if (!ac || !played) return set("off");
        loop.current = played;
        const startedAt = ac.currentTime - from;
        clock.current = () => ac.currentTime - startedAt;
        const parts = SONG_PARTS[language] ?? [];
        set("on");
        let shown = -1;
        const follow = () => {
          if (token !== run.current) return;
          const at = ac.currentTime - startedAt;
          if (at >= buffer.duration - 0.05) {
            loop.current = null;
            clock.current = null;
            return set("off");
          }
          const part = partAt(parts, at);
          if (part >= 0 && part !== shown) {
            shown = part;
            onPartRef.current(PART_SENTENCES[part]);
          }
          const next = parts.find((s) => s - TURN_LEAD_S > at);
          const until = next === undefined ? buffer.duration : next - TURN_LEAD_S;
          later(follow, Math.max(50, (until - at) * 1000 + 20));
        };
        follow();
      });
    });
  };

  return {
    state,
    available: language !== null,
    start,
    stop,
    active: () => stateRef.current !== "off",
    /** Seconds into the song while it sings, else null. */
    position: () => clock.current?.(),
    /** The song's length in seconds once it was loaded, else null. */
    length: () => length.current,
    /** Where each part's first word is sung in the language it is sung in (`SONG_PARTS`). */
    parts: (language && SONG_PARTS[language]) || [],
  };
}
