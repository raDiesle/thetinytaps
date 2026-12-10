// The potty video (Y-39, user request, 9 December 2026): the intro, Aufs Töpfchen's whole story as the game plays it –
// eating, the need, calling Mama and Papa, the bathroom, sitting through a pass of the waiting song with the thoughts,
// pipi and kaka in the potty, wiping, flushing, washing, the party – then the pin board. A grown-up's taps are fixed:
// Tapsi needs both and both come („wir können einfach davon ausgehen, dass pipi und kaka im töpfchen ist“). Every part
// is placed here in ms of the story, from the lengths of its lines, so the frame at any second and the sound under it
// come from the same numbers.

import type { TargetLanguageId } from "@/content/targetLanguages";
import { pick } from "@/lib/language";
import { seeded } from "@/lib/random";
import { picturesFor, POTTY_TEXTS, scenesFor, STEPS, type Step, type StepId, TAPSI, type WaitScene, WAIT_SCENE_MS, type Went } from "@/games/potty/content";
import { framesFor } from "@/games/potty/images";
import { VIDEO_LOOK_MS, VIDEO_TAIL_MS } from "@/games/potty/PottyPlay";
import { MOVE_MS } from "@/games/potty/StoryPicture";
import { STEP_CHAPTERS } from "@/games/potty/videoChapters";
import { mouseRuns } from "@/games/potty/WaitMouse";
import { passesEndMs, waitLoop } from "@/games/potty/waitMusic";
import type { Chapter } from "../captions";
import { BOOK_INTRO_SECONDS } from "../intro/bookIntro";
import { PINBOARD_SECONDS } from "../outro/pinboard";

/** A language a potty video is made in: the story's lines and the waiting song are there in every app language. */
export type VideoLanguage = Extract<TargetLanguageId, "de" | "en" | "zh" | "hi" | "es" | "ar" | "ru">;

/** The languages there is a video for, in the app's order. */
export const VIDEO_LANGUAGES: readonly VideoLanguage[] = ["de", "en", "zh", "hi", "es", "ar", "ru"];

/** What Tapsi needs and what comes: both, so the video fits every child (the user's choice). */
export const BOTH: Went = "both";

/** How many whole passes of the waiting song Tapsi sits: one, about two minutes, the whole story in four or five. */
export const PASSES = 1;

/** The story begins as the intro's book lies open, its first page filling the picture: the story's first frame. */
export const STORY_START = BOOK_INTRO_SECONDS;

/** How long the paper takes to fade into the pin board and out of it. */
export const SEAM_SECONDS = 0.5;

/** The book's paper, which the pin board starts from. */
export const PAPER = "#fffaf0";

/** The story's steps in the video: from eating to the party, never the week's stars (a video keeps nothing). */
export const VIDEO_STEPS: readonly Step[] = STEPS.slice(0, STEPS.findIndex((s) => s.id === "party") + 1);

/** A step of the story in the video: when it begins, how long it stays, its pictures and what Tapsi says. */
export interface PlacedStep {
  id: StepId;
  /** In ms of the story. */
  at: number;
  ms: number;
  /** Its pictures, by turns as frames (`fox-…`). */
  pictures: string[];
  /** The pictures of its movement, played once first (`Step.moves`). */
  moves: string[];
  /** Its line, said as it begins; none while sitting (the waiting song plays alone). */
  line: string | null;
  /** How long `step.ms` it is busy (the tummy rumbling), as `goTo` keeps it. */
  busyMs: number;
}

/** A thought in the bubble while Tapsi sits: from `at` ms of the story. */
export interface PlacedThought {
  at: number;
  scene: WaitScene;
}

/** One video: its language, its steps and where the video's parts begin. */
export interface PottyVideo {
  language: VideoLanguage;
  steps: PlacedStep[];
  /** Sitting: from Tapsi sitting down to the end of the song's last pass, in ms of the story. */
  sit: { at: number; end: number };
  /** Where the waiting song starts in its file and the part that repeats, in seconds. */
  loop: { loopStart: number; loopEnd: number };
  thoughts: PlacedThought[];
  /** When a mouse runs in, in ms of the story. */
  mice: number[];
  /** The whole story, in ms. */
  storyMs: number;
  /** The pin board begins right after the party. */
  outroStart: number;
  /** The whole video, in seconds. */
  videoSeconds: number;
}

/** The line Tapsi says at a step in `language`, with both needs; none while sitting. */
export function stepLine(id: StepId, language: VideoLanguage): string | null {
  if (id === "sit") return null;
  return pick(POTTY_TEXTS, language).steps[id](pick(TAPSI.name, language), BOTH);
}

/** Every line the video says, for the sound to fetch before the story can be placed. */
export const videoLines = (language: VideoLanguage) => VIDEO_STEPS.map((s) => stepLine(s.id, language)).filter((l): l is string => l !== null);

/**
 * The video in `language`, its steps placed as the game's video run goes on (`PottyPlay video`): each step once its
 * movement has played and its picture shown its time (`Step.ms`), its line is said (`lineMs`, the recording's length)
 * and `VIDEO_LOOK_MS` has passed; sitting for `PASSES` of the waiting song, the thoughts coming as in the game; the party
 * `VIDEO_TAIL_MS` more.
 */
export function pottyVideo(language: VideoLanguage, lineMs: (line: string) => number): PottyVideo {
  const loop = waitLoop(language);
  if (!loop) throw new Error(`The waiting song in „${language}“ has no loop.`);
  const steps: PlacedStep[] = [];
  let at = 0;
  let sit = { at: 0, end: 0 };
  for (const [i, step] of VIDEO_STEPS.entries()) {
    const moves = step.moves ?? [];
    const line = stepLine(step.id, language);
    const pictures = picturesFor(step, BOTH).map((p) => `${TAPSI.pictures}-${p}`);
    const placed = { id: step.id, at, ms: 0, pictures, moves: moves.map((p) => `${TAPSI.pictures}-${p}`), line, busyMs: step.ms };
    if (step.id === "sit") {
      // The song starts as Tapsi sits down, from its loop's start, and the waiting ends with its last pass.
      placed.ms = passesEndMs(loop.loopStart, loop, PASSES);
      sit = { at, end: at + placed.ms };
    } else {
      const shown = Math.max(step.ms, placed.moves.flatMap(framesFor).length * MOVE_MS);
      const said = line ? lineMs(line) : 0;
      placed.ms = Math.ceil(Math.max(shown, said)) + (i === VIDEO_STEPS.length - 1 ? VIDEO_TAIL_MS : VIDEO_LOOK_MS);
    }
    steps.push(placed);
    at += placed.ms;
  }
  // The first thought after the step's `auto`, then one every WAIT_SCENE_MS, in the game's order for both (seeded, so
  // every render is the same video).
  const scenes = scenesFor(BOTH, seeded(39));
  const first = sit.at + (STEPS.find((s) => s.id === "sit")?.auto ?? 0);
  const thoughts: PlacedThought[] = [];
  for (let t = first, k = 0; t < sit.end; t += WAIT_SCENE_MS, k++) thoughts.push({ at: t, scene: scenes[k % scenes.length] });
  const mice = mouseRuns(sit.end - sit.at).map((ms) => sit.at + ms);
  const outroStart = STORY_START + at / 1000;
  return { language, steps, sit, loop, thoughts, mice, storyMs: at, outroStart, videoSeconds: outroStart + PINBOARD_SECONDS };
}

/** Where the video is at second `t`: its part and the second within it. */
export type VideoPart = { part: "intro"; t: number } | { part: "story"; t: number } | { part: "outro"; t: number };

/** The part shown at second `t` of `video`. */
export function partAt(video: PottyVideo, t: number): VideoPart {
  if (t < STORY_START) return { part: "intro", t };
  if (t < video.outroStart) return { part: "story", t: t - STORY_START };
  return { part: "outro", t: Math.min(t - video.outroStart, PINBOARD_SECONDS) };
}

/** How much of the paper lies over the picture at second `t` (0–1): rising into the pin board's seam and falling out of it. */
export function paperAt(video: PottyVideo, t: number): number {
  const d = Math.abs(t - video.outroStart);
  return d < SEAM_SECONDS ? 1 - d / SEAM_SECONDS : 0;
}

/** A moment of the story (ms from its first frame) as a second of the video. */
export const storyToVideo = (ms: number) => STORY_START + ms / 1000;

/** The word over the chapter marks in the description, in the video's language. */
const HEADING: Record<VideoLanguage, string> = { de: "Kapitel", en: "Chapters", zh: "章节", hi: "अध्याय", es: "Capítulos", ar: "الفصول", ru: "Главы" };

/** The word over the chapter marks in the description, in the video's language. */
export const chaptersHeading = (language: VideoLanguage) => HEADING[language];

/**
 * The video's chapters (YouTube's description): the steps that begin one (`STEP_CHAPTERS`, the game's live video's
 * too) and the pin board. `chapterList` joins one shorter than ten seconds to the one before.
 */
export function chapters(video: PottyVideo): Chapter[] {
  return [
    ...video.steps.flatMap((s) => {
      const title = STEP_CHAPTERS[s.id];
      return title ? [{ at: s.at === 0 ? 0 : storyToVideo(s.at), title: pick(title, video.language) }] : [];
    }),
    { at: video.outroStart, title: "Little Steps to Grow" },
  ];
}
