import { recordingUrl } from "@/lib/voice";
import { BACKGROUND_SONG, BACKGROUND_VOLUME } from "@/lib/backgroundMusic";
import { DUCK } from "@/lib/loudness";
import { seeded } from "@/lib/random";
import { recordingReady, soundsAt } from "@/lib/sfx";
import { targetLanguageFor } from "@/content/targetLanguages";
import { SONG_VOLUME, sungSongFile } from "@/games/teeth/music";
import { type VideoHearing, videoHearing } from "@/games/teeth/TeethPlay";
import voiceFiles from "../../games/teeth/stimme/**/*.mp3?glob";
import songFiles from "../../lib/musik/*.mp3?glob";
import { scheduleIntroSound } from "../intro/introSound";
import { schedulePinboardSound } from "../outro/outroSound";
import { ROUTINE_START, type TeethVideo } from "./timeline";

// The video's sound on one time line, as the game plays it while its clock runs: the intro's own sound; on the way to the
// sink the shared background song, lower under the voice and the lion's roars; the voice's lines from their recordings,
// each after the one before or cutting it off as `say` does; the game's own sounds (the story's crunches, the sink's
// clinks, the lion's knocks and roars, the drum roll, the chimes, the fanfare, spitting and rinsing), made by the very
// functions the game calls (`soundsAt`); the brushing song from the first step to its last chord, as loud as in the
// game; and the pin board's sound.

/** The voice's recordings by file name (without .mp3), as `recordedVoice` keys them. */
const VOICE_URLS = new Map(Object.entries(voiceFiles).map(([file, url]) => [file.slice(file.lastIndexOf("/") + 1, -4), url]));

/** The shared background song's file (`musicFile.ts` downloads the same one for the menus and games). */
const BACKGROUND_URL = songFiles["musik-hintergrund.mp3"] ?? null;

/** A line laid onto the time line: its recording from `from` to `to`, in ms of the routine. */
export interface PlacedLine {
  from: number;
  to: number;
  buffer: AudioBuffer;
  text: string;
}

/** Everything the sound needs fetched and decoded first. */
export interface TeethVideoSound {
  hearing: VideoHearing;
  lines: PlacedLine[];
  song: AudioBuffer;
  background: AudioBuffer | null;
}

/** Fetches and decodes a file, at the rate the video is rendered at. */
async function decode(url: string): Promise<AudioBuffer> {
  const bytes = await (await fetch(url)).arrayBuffer();
  return new OfflineAudioContext(2, 1, 48000).decodeAudioData(bytes);
}

/**
 * The voice's lines as the game says them: a line `queue`d starts once the line before has ended, any other cuts off
 * what is said and drops what waits (`hush`). A line without a recording (none in the language nor in English) stays
 * silent, as in the game.
 */
export function placeLines(said: { at: number; buffer: AudioBuffer | null; text: string; queue: boolean }[]): PlacedLine[] {
  const placed: PlacedLine[] = [];
  for (const line of said) {
    if (!line.queue) {
      while (placed.length && placed[placed.length - 1].from >= line.at) placed.pop();
      const last = placed.at(-1);
      if (last && last.to > line.at) last.to = line.at;
    }
    if (!line.buffer) continue;
    const from = line.queue ? Math.max(line.at, placed.at(-1)?.to ?? 0) : line.at;
    placed.push({ from, to: from + line.buffer.duration * 1000, buffer: line.buffer, text: line.text });
  }
  return placed;
}

/** Loads everything `video`'s sound plays: the song, the background song, the voice's lines and the game's recordings. */
export async function loadTeethVideoSound(video: TeethVideo): Promise<TeethVideoSound> {
  const language = targetLanguageFor(video.language);
  const hearing = videoHearing(video.routine, video.daytime, language);
  const file = sungSongFile(video.language);
  if (!file) throw new Error(`No sung song in „${video.language}“.`);
  const [song, background, buffers] = await Promise.all([
    decode(file.url),
    // Fetched afresh, never `downloadMusic()`: that is one buffer for the whole visit, and the first decode takes it
    // away (detaches it), so a second load of the sound failed and the video never came.
    BACKGROUND_URL ? decode(BACKGROUND_URL) : null,
    Promise.all(
      hearing.lines.map((l) => {
        const url = recordingUrl(VOICE_URLS, l.line.text, video.language, l.line.english);
        return url ? decode(url) : null;
      }),
    ),
    Promise.all(hearing.recordings.map(recordingReady)),
  ]);
  const lines = placeLines(hearing.lines.map((l, i) => ({ at: l.at, buffer: buffers[i], text: l.line.text, queue: l.queue })));
  return { hearing, lines, song, background };
}

/** The background song's gain falls this quickly under the voice … */
const DUCK_DOWN = 0.25;
/** … and rises again this slowly after it, as in the game (`useBackgroundMusic`). */
const DUCK_UP = 0.8;

/**
 * When the background song is low, in ms of the routine: while the voice speaks and while the lion roars
 * (`useQuietBackgroundMusic`), joined where they touch.
 */
export function lowSpans(video: TeethVideo, lines: readonly PlacedLine[]): [number, number][] {
  const lion = video.routine.prelude.find((p) => p.part === "lion");
  const spans = [...lines.map((l): [number, number] => [l.from, l.to]), ...(lion ? [[lion.at, lion.at + lion.ms] as [number, number]] : [])];
  spans.sort((a, b) => a[0] - b[0]);
  const joined: [number, number][] = [];
  for (const [from, to] of spans) {
    const last = joined.at(-1);
    if (last && from <= last[1]) last[1] = Math.max(last[1], to);
    else joined.push([from, to]);
  }
  return joined;
}

/** Lays the whole of `video`'s sound onto `ac` from `at` seconds of its clock (`at` is the video's first frame). */
export function scheduleTeethVideoSound(video: TeethVideo, sound: TeethVideoSound) {
  return (ac: BaseAudioContext, out: AudioNode, at: number) => {
    const routine = at + ROUTINE_START;
    const sec = (ms: number) => routine + ms / 1000;
    scheduleIntroSound(ac, out, at);

    // The background song on the way to the sink: it fades in, ducks under the voice and the lion, and fades as the brushing song begins.
    if (sound.background) {
      const source = ac.createBufferSource();
      source.buffer = sound.background;
      const gain = ac.createGain();
      const low = BACKGROUND_VOLUME * DUCK;
      gain.gain.setValueAtTime(0, routine);
      gain.gain.linearRampToValueAtTime(BACKGROUND_VOLUME, routine + 1.5);
      const end = sec(video.routine.introMs);
      const spans = lowSpans(video, sound.lines).filter(([from]) => from < video.routine.introMs);
      for (const [from, to] of spans) {
        gain.gain.setValueAtTime(BACKGROUND_VOLUME, Math.max(sec(from), routine + 1.5));
        gain.gain.linearRampToValueAtTime(low, Math.max(sec(from), routine + 1.5) + DUCK_DOWN);
        gain.gain.setValueAtTime(low, sec(to));
        gain.gain.linearRampToValueAtTime(BACKGROUND_VOLUME, sec(to) + DUCK_UP);
      }
      // Where the brushing song comes in, from the loudness it has there.
      const lowAtEnd = spans.some(([from, to]) => from <= video.routine.introMs && video.routine.introMs < to + DUCK_UP * 1000);
      gain.gain.cancelScheduledValues(end);
      gain.gain.setValueAtTime(lowAtEnd ? low : BACKGROUND_VOLUME, end);
      gain.gain.linearRampToValueAtTime(0, end + 0.15);
      source.connect(gain).connect(out);
      source.start(routine, BACKGROUND_SONG.start);
      source.stop(end + 0.2);
    }

    for (const line of sound.lines) {
      const source = ac.createBufferSource();
      source.buffer = line.buffer;
      source.connect(out);
      source.start(sec(line.from));
      source.stop(sec(line.to));
    }

    sound.hearing.sounds.forEach((s, i) => soundsAt(ac, out, sec(s.at), s.play, seeded(i + 1)));

    // The brushing song from the first verse on, through its finale to the last chord.
    const song = ac.createBufferSource();
    song.buffer = sound.song;
    const gain = ac.createGain();
    gain.gain.value = SONG_VOLUME;
    song.connect(gain).connect(out);
    song.start(sec(video.routine.introMs), video.songStart);

    schedulePinboardSound(ac, out, at + video.outroStart);
  };
}
