import { playPageTurn, soundsAt } from "@/lib/sfx";
import { seeded } from "@/lib/random";
import { recordingUrl } from "@/lib/voice";
import { scheduleIntroSound } from "../intro/introSound";
import { schedulePinboardSound } from "../outro/outroSound";
import type { ReadAloudBook } from "./books";
import { type StoryVideo, type ReadPage, STORY_START, TURN, type VideoLanguage } from "./timeline";

// The read-aloud video's sound on one time line: the intro's own sound; Tapsi's voice reading each page from its
// recording, as the app's book reads it (`ChapterBook`'s `voice`); the book's own page-turn under every turn, as long as
// the turn on screen takes (`playPageTurn`, laid down by `soundsAt`); and the pin board's sound. No background song: the
// book reads without one, and the story is told by the voice alone.

/** Whether page `text` of `book` in `language` has its recording: a page without one is read by nobody, and the video says so. */
export const hasRecording = (book: ReadAloudBook, text: string, language: VideoLanguage) => recordingUrl(book.voice, text, language) !== undefined;

/** Fetches and decodes a file, at the rate the video is rendered at. */
async function decode(url: string): Promise<AudioBuffer> {
  const bytes = await (await fetch(url)).arrayBuffer();
  return new OfflineAudioContext(2, 1, 48000).decodeAudioData(bytes);
}

/** Each page's recording decoded, by its sentence; a page without one is missing here. */
export type StoryVoice = Map<string, AudioBuffer>;

/** Loads the recordings of `book`'s `pages` in `language`. The books are German first: a page has its own language's take or none. */
export async function loadStoryVoice(book: ReadAloudBook, language: VideoLanguage, pages: readonly ReadPage[]): Promise<StoryVoice> {
  const buffers = await Promise.all(
    pages.map((page) => {
      const url = recordingUrl(book.voice, page.text, language);
      return url ? decode(url) : null;
    }),
  );
  const voice: StoryVoice = new Map();
  pages.forEach((page, i) => {
    const buffer = buffers[i];
    if (buffer) voice.set(page.text, buffer);
  });
  return voice;
}

/** How long a page's recording lasts in seconds, 0 where there is none: what its page waits for. */
export const lineSeconds = (voice: StoryVoice) => (text: string) => voice.get(text)?.duration ?? 0;

/** Lays the whole of `video`'s sound onto `ac` from `at` seconds of its clock (`at` is the video's first frame). */
export function scheduleStorySound(video: StoryVideo, voice: StoryVoice) {
  return (ac: BaseAudioContext, out: AudioNode, at: number) => {
    const story = at + STORY_START;
    scheduleIntroSound(ac, out, at);
    video.pages.forEach((page, i) => {
      const buffer = voice.get(page.text);
      if (buffer) {
        const source = ac.createBufferSource();
        source.buffer = buffer;
        source.connect(out);
        source.start(story + page.said);
      }
      // The turn to the next page, its paper landing as the page lies down; seeded, so every render sounds the same.
      if (i + 1 < video.pages.length) soundsAt(ac, out, story + page.until, () => playPageTurn(TURN), seeded(i + 1));
    });
    schedulePinboardSound(ac, out, at + video.outroStart);
  };
}
