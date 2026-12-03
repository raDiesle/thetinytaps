import { roomPlan } from "@/games/timer/tidyRoom";
import { EFFECTS_GAIN, songGain } from "@/lib/loudness";
import { scheduleIntroSound } from "../intro/introSound";
import { schedulePinboardSound } from "../outro/outroSound";
import { knock } from "../sound";
import { ROOM_START, type TidyVideo } from "./timeline";

// The video's sound on one time line: the intro's own, the song from the room's first frame – as loud as in the Timer
// (`songGain` of its measured loudness) –, a soft plop as a toy lands in its place, spaced as the Timer spaces them, and
// the pin board's. Nothing else plays over the song, as in the Timer: it sings the minutes, the count and „Geschafft!“.

/** The Timer's spacing of the pieces' sounds (`PIECE_SOUND_GAP_MS` in `TimerPlay.tsx`), in seconds. */
const PLOP_GAP = 2.5;

/** When a toy's plop sounds in `video`, in seconds of the song: each landing, at most one every `PLOP_GAP`. */
export function plops(video: TidyVideo): number[] {
  const lands = roomPlan(5, video.timeline)
    .toys.map((toy) => toy.land / 1000)
    .sort((a, b) => a - b);
  const kept: number[] = [];
  for (const at of lands) if (kept.length === 0 || at - kept.at(-1)! >= PLOP_GAP) kept.push(at);
  return kept;
}

/** Fetches and decodes the video's song for its sound, at the rate the file is rendered at. */
export async function loadSong(video: TidyVideo): Promise<AudioBuffer> {
  const bytes = await (await fetch(video.song.url)).arrayBuffer();
  return new OfflineAudioContext(2, 1, 48000).decodeAudioData(bytes);
}

/** Lays the whole of `video`'s sound onto `ac` from `at` seconds of its clock, with its decoded `song`. */
export function scheduleTidySongSound(video: TidyVideo, song: AudioBuffer) {
  const toys = plops(video);
  return (ac: BaseAudioContext, out: AudioNode, at: number) => {
    scheduleIntroSound(ac, out, at);
    const source = ac.createBufferSource();
    source.buffer = song;
    const gain = ac.createGain();
    gain.gain.value = songGain(video.song.measured.lufs ?? -16);
    source.connect(gain).connect(out);
    source.start(at + ROOM_START);
    // The Timer's `playPlop`: a soft sine falling from 260 to 90 Hz.
    for (const plop of toys) knock(ac, out, at + ROOM_START + plop, 260, 90, 0.3 * EFFECTS_GAIN, 0.2);
    schedulePinboardSound(ac, out, at + video.outroStart);
  };
}
