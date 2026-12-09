import { POTTY_RECORDINGS, stepSounds } from "@/games/potty/PottyPlay";
import { WAIT_SONG_VOLUME, waitSongUrl } from "@/games/potty/waitMusic";
import { seeded } from "@/lib/random";
import { recordingReady, soundsAt } from "@/lib/sfx";
import { recordingUrl } from "@/lib/voice";
import voiceFiles from "../../games/potty/stimme/**/*.mp3?glob";
import { scheduleIntroSound } from "../intro/introSound";
import { schedulePinboardSound } from "../outro/outroSound";
import { BOTH, type PottyVideo, STORY_START, videoLines, type VideoLanguage } from "./timeline";

// The potty video's sound on one time line, as the game plays it: the intro's own sound; Tapsi's line as each step
// begins, from its recording; the step's own sounds (munching, the rumble, the knocks, the trickle and the plop, the
// flush …) made by the very functions the game calls (`stepSounds`, laid down by `soundsAt`); while Tapsi sits the
// waiting song alone, from its loop's start through its passes at the game's loudness; and the pin board's sound. No
// background song: the game's video has none either.

/** The voice's recordings by file name (without .mp3), as `recordedVoice` keys them. */
const VOICE_URLS = new Map(Object.entries(voiceFiles).map(([file, url]) => [file.slice(file.lastIndexOf("/") + 1, -4), url]));

/** A line laid onto the time line: its recording from `from` to `to`, in ms of the story. */
export interface PlacedLine {
  from: number;
  to: number;
  buffer: AudioBuffer;
  text: string;
}

/** Everything the sound needs fetched and decoded first. */
export interface PottyVideoSound {
  /** Each line the video says, decoded, by its text; missing where there is no recording. */
  voice: Map<string, AudioBuffer>;
  song: AudioBuffer;
}

/** Fetches and decodes a file, at the rate the video is rendered at. */
async function decode(url: string): Promise<AudioBuffer> {
  const bytes = await (await fetch(url)).arrayBuffer();
  return new OfflineAudioContext(2, 1, 48000).decodeAudioData(bytes);
}

/** Loads what the sound of a video in `language` plays: its lines, the waiting song and the game's recordings. */
export async function loadPottyVideoSound(language: VideoLanguage): Promise<PottyVideoSound> {
  const songUrl = waitSongUrl(language);
  if (!songUrl) throw new Error(`No waiting song in „${language}“.`);
  const lines = videoLines(language);
  const [song, buffers] = await Promise.all([
    decode(songUrl),
    Promise.all(
      lines.map((text) => {
        const url = recordingUrl(VOICE_URLS, text, language);
        return url ? decode(url) : null;
      }),
    ),
    Promise.all(POTTY_RECORDINGS.map(recordingReady)),
  ]);
  const voice = new Map<string, AudioBuffer>();
  lines.forEach((text, i) => {
    const buffer = buffers[i];
    if (buffer) voice.set(text, buffer);
  });
  return { voice, song };
}

/** How long a line's recording lasts in ms, 0 where there is none: what the story's steps wait for. */
export const lineMs = (sound: PottyVideoSound) => (text: string) => (sound.voice.get(text)?.duration ?? 0) * 1000;

/** Tapsi's lines on the story's time line: each as its step begins (a step never ends before its line). */
export function placedLines(video: PottyVideo, sound: PottyVideoSound): PlacedLine[] {
  return video.steps.flatMap((s) => {
    const buffer = s.line ? sound.voice.get(s.line) : undefined;
    return s.line && buffer ? [{ from: s.at, to: s.at + buffer.duration * 1000, buffer, text: s.line }] : [];
  });
}

/** The waiting song fades out this quickly where the waiting ends, at the end of a pass (where it would start again). */
const SONG_FADE = 0.12;

/** Lays the whole of `video`'s sound onto `ac` from `at` seconds of its clock (`at` is the video's first frame). */
export function schedulePottyVideoSound(video: PottyVideo, sound: PottyVideoSound) {
  return (ac: BaseAudioContext, out: AudioNode, at: number) => {
    const story = at + STORY_START;
    const sec = (ms: number) => story + ms / 1000;
    scheduleIntroSound(ac, out, at);

    for (const line of placedLines(video, sound)) {
      const source = ac.createBufferSource();
      source.buffer = line.buffer;
      source.connect(out);
      source.start(sec(line.from));
    }

    // The step's own sounds, as `begin` plays them (the same cues): seeded, so every render sounds the same.
    let seed = 1;
    for (const step of video.steps)
      for (const cue of stepSounds(step.id, { said: BOTH, came: BOTH, moves: step.moves.length > 0, star: false }))
        soundsAt(ac, out, sec(step.at + cue.at), cue.play, seeded(seed++));

    // The waiting song: from its loop's start as Tapsi sits down, round its repeating part, ending with the last pass.
    const song = ac.createBufferSource();
    song.buffer = sound.song;
    song.loop = true;
    song.loopStart = video.loop.loopStart;
    song.loopEnd = video.loop.loopEnd;
    const gain = ac.createGain();
    const end = sec(video.sit.end);
    gain.gain.setValueAtTime(WAIT_SONG_VOLUME, sec(video.sit.at));
    gain.gain.setValueAtTime(WAIT_SONG_VOLUME, end - SONG_FADE);
    gain.gain.linearRampToValueAtTime(0, end);
    song.connect(gain).connect(out);
    song.start(sec(video.sit.at), video.loop.loopStart);
    song.stop(end + 0.05);

    schedulePinboardSound(ac, out, at + video.outroStart);
  };
}
