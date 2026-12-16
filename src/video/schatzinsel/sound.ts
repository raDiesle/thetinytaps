import type { Energy } from "@/games/adventure/library/types";
import { CUE_RECORDINGS, CUE_SOUNDS } from "@/games/adventure/cues";
import type { Story } from "@/games/adventure/stories/story";
import { storyTimes } from "@/games/adventure/three/player";
import { seeded } from "@/lib/random";
import { recordingReady, soundsAt } from "@/lib/sfx";
import { recordingUrl } from "@/lib/voice";
import voiceFiles from "../../games/adventure/stories/treasureIsland/stimme/**/*.mp3?glob";
import { scheduleIntroSound } from "../intro/introSound";
import { schedulePinboardSound } from "../outro/outroSound";
import { type PlacedLine, placeLines } from "../placeLines";
import type { Hearing } from "./hearing";
import { type RenderedMusic, renderMusic, scheduleMusic } from "./music";
import { type IslandVideo, STORY_START, type VideoLanguage } from "./timeline";

// The treasure island video's sound on one time line: the intro's own; Tapsi's lines from their recordings, placed as
// the game says them; the world's sounds from the very functions the game calls; the adventure music the game makes on
// the fly, as lively as each step; and the pin board's.

/** The voice's recordings by file name (without .mp3), as `recordedVoice` keys them. */
const VOICE_URLS = new Map(Object.entries(voiceFiles).map(([file, url]) => [file.slice(file.lastIndexOf("/") + 1, -4), url]));

/** Whether Tapsi's line `text` in `language` has its recording. */
export const hasRecording = (text: string, language: VideoLanguage) => recordingUrl(VOICE_URLS, text, language) !== undefined;

/** Fetches and decodes a file, at the rate the video is rendered at. */
async function decode(url: string): Promise<AudioBuffer> {
  const bytes = await (await fetch(url)).arrayBuffer();
  return new OfflineAudioContext(2, 1, 48000).decodeAudioData(bytes);
}

/** Loads Tapsi's lines in `language` and the world's recordings, and places the lines (ms of the story) as the game says them. */
export async function loadIslandVoice(language: VideoLanguage, hearing: Hearing): Promise<PlacedLine[]> {
  const texts = [...new Set(hearing.lines.map((line) => line.text))];
  const [buffers] = await Promise.all([
    Promise.all(
      texts.map(async (text) => {
        const url = recordingUrl(VOICE_URLS, text, language);
        return [text, url ? await decode(url) : null] as const;
      }),
    ),
    Promise.all(CUE_RECORDINGS.map(recordingReady)),
  ]);
  const takes = new Map(buffers);
  return placeLines(hearing.lines.map((line) => ({ at: line.at * 1000, buffer: takes.get(line.text) ?? null, text: line.text, queue: line.queue })));
}

/** How lively the music is at a second of `story`: as the step playing there. */
function energyAt(story: Story) {
  const { starts } = storyTimes(story);
  return (second: number): Energy => {
    const step = starts.findLastIndex((start) => start <= second);
    return story.sequence.steps[Math.max(0, step)]!.energy;
  };
}

/** The adventure music for the whole of `video`'s story, rendered ahead. */
export const islandMusic = (video: IslandVideo, story: Story) => renderMusic(video.outroStart - STORY_START, energyAt(story), seeded(7));

/** Lays the whole of `video`'s sound onto `ac` from `at` seconds of its clock (`at` is the video's first frame). */
export function scheduleIslandSound(video: IslandVideo, music: RenderedMusic, hearing: Hearing, voice: readonly PlacedLine[]) {
  return (ac: BaseAudioContext, out: AudioNode, at: number) => {
    const start = at + STORY_START;
    scheduleIntroSound(ac, out, at);
    scheduleMusic(ac, out, start, music);
    for (const line of voice) {
      const source = ac.createBufferSource();
      source.buffer = line.buffer;
      source.connect(out);
      source.start(start + line.from / 1000);
      source.stop(start + line.to / 1000);
    }
    // Seeded, so every render sounds the same.
    hearing.cues.forEach(({ at: second, cue }, i) => soundsAt(ac, out, start + second, CUE_SOUNDS[cue], seeded(i + 1)));
    schedulePinboardSound(ac, out, at + video.outroStart);
  };
}
