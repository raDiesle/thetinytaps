import type { Energy } from "@/games/adventure/library/types";
import { BEAT, MUSIC_VOLUME, playEighth, START_AFTER } from "@/games/adventure/three/music";

// The music the movement stories make on the fly, for their video's file.

/** How the music ends under a video's last seconds. */
const FADE_OUT = 2;
/** A video's music is rendered in pieces of this many eighths (about half a minute) … */
const PIECE = 96;
/** … each ringing on this long over the next one: longer than any note. */
const RING = 1.5;

/** A video's music, rendered: its pieces, each from its second of the story on. */
export interface RenderedMusic {
  seconds: number;
  pieces: { at: number; buffer: AudioBuffer }[];
}

/**
 * A whole story's music for its video: the same tune as `Music` plays live, `seconds` long, each eighth as lively as
 * the step it falls in (`energyAt`, story seconds), its shaker's hiss from `random` so every render sounds alike.
 * Rendered piece by piece ahead: laid onto one long clock at once, its ten thousand notes were all asked for sound at
 * every moment, and the video's sound was not done after two minutes.
 */
export async function renderMusic(seconds: number, energyAt: (second: number) => Energy, random: () => number, sampleRate = 48000): Promise<RenderedMusic> {
  const eighths = Math.ceil((seconds - START_AFTER) / (BEAT / 2));
  const pieces: RenderedMusic["pieces"] = [];
  for (let first = 0; first < eighths; first += PIECE) {
    const count = Math.min(PIECE, eighths - first);
    const ac = new OfflineAudioContext(1, Math.ceil((count * (BEAT / 2) + RING) * sampleRate), sampleRate);
    const at = START_AFTER + first * (BEAT / 2);
    for (let i = 0; i < count; i++) playEighth(ac, ac.destination, i * (BEAT / 2), first + i, energyAt(at + i * (BEAT / 2)), random);
    pieces.push({ at, buffer: await ac.startRendering() });
  }
  return { seconds, pieces };
}

/** Lays a video's rendered music onto `ac` from `at` seconds of its clock, as loud as in the game, its end fading. */
export function scheduleMusic(ac: BaseAudioContext, out: AudioNode, at: number, { seconds, pieces }: RenderedMusic) {
  const gain = ac.createGain();
  gain.gain.setValueAtTime(MUSIC_VOLUME, at);
  gain.gain.setValueAtTime(MUSIC_VOLUME, at + seconds - FADE_OUT);
  gain.gain.linearRampToValueAtTime(0, at + seconds);
  gain.connect(out);
  for (const piece of pieces) {
    const source = ac.createBufferSource();
    source.buffer = piece.buffer;
    source.connect(gain);
    source.start(at + piece.at);
  }
}
