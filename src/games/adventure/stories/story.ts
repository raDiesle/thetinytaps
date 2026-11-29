import type * as THREE from "three";
import type { TargetLanguageId } from "@/content/targetLanguages";
import type { Sequence } from "../library/types";
import type { Guide } from "../three/guide";
import type { Stage } from "../three/stage";

// What a 3D story adds on top of a sequence of the library: what the guide
// says, how long it travels before each movement, and the world that reacts.

/** What the guide says in one step; spoken in this order. */
export interface StepLines {
  /** The step at a glance in the code and in the tests' messages; the route shows the figure's pose instead (`routePoses`). */
  icon: string;
  /** At the start of the step, while walking there. */
  situation?: string;
  /** When the guide starts to show the movement. */
  instruction: string;
  /** When the child joins in, after the guide showed it once; DEFAULT_TURN if left out. */
  turn?: string;
  /** Halfway through, to keep going; left out where `more` says it all. */
  again?: string;
  /** More lines during the movement, `at` seconds after the child joined in. */
  more?: { at: number; text: string }[];
  /** At the end. */
  praise: string;
}

/** One step's lines in another language: the same lines as its first language's StepLines, `more` without the times. */
export interface StepTranslation {
  /** What the step is called on the route (shown to grown-ups); the German name where left out. */
  name?: string;
  situation?: string;
  instruction: string;
  turn?: string;
  again?: string;
  more?: string[];
  praise: string;
}

/** What the guide says in a story in another language (stories/<story>/lines.<language>.ts), in the order of the German lines. */
export interface StoryTranslation {
  /** The story's title (start screen, route); the German one where left out. */
  title?: string;
  /** Like DEFAULT_TURN, where a step has no `turn`. */
  defaultTurn: string;
  /** The opening lines, said at the times of the German ones. */
  opening: string[];
  /** One entry per step, with the same lines as the German step. */
  steps: StepTranslation[];
}

/** Story time within one step, in seconds. */
export interface StoryFrame {
  step: number;
  /** Since the step began. */
  local: number;
  /** `local` one frame ago, to find events in between. */
  prevLocal: number;
  /** Seconds before the movement: travelling there, then showing it once. */
  lead: number;
  /** The last part of `lead`, in which the guide shows the movement alone. */
  demo: number;
  /** Since the movement began (negative while still travelling). */
  act: number;
  /** How long the movement lasts. */
  actLength: number;
  /** Since the praise began (negative before). */
  praise: number;
  /** Seconds into the opening while it runs (the step is then 0 at its start), else null. */
  opening: number | null;
  /** Seconds since the story began, for idle motion like waves. */
  time: number;
  dt: number;
}

export interface FrameResult {
  /** The guide is walking (the march clip plays instead of standing still). */
  walking: boolean;
  /** White flash over the picture, 0..1, to jump to another place. */
  flash: number;
  /** During the opening: the step whose place the map is showing. */
  pointing?: number;
  /** How much the guide sits (0 stands, 1 sits, e.g. in the canoe); arms and body keep moving. */
  sitting?: number;
  /** Bending forwards on top of the movement (rad), e.g. to put something down. */
  bend?: number;
  /** The music stops for a moment, e.g. for everyone to freeze in the stop dance. */
  quiet?: boolean;
}

export interface StoryWorld {
  /** Places the guide and the camera and moves the world for this frame. */
  update(frame: StoryFrame): FrameResult;
  /** After the guide took its pose: what it holds follows its paws, and the paws hold on to it. */
  afterPose?(frame: StoryFrame): void;
  /**
   * What the guide holds, takes up or puts down (rod, paddle, key, brushes …), solid things that must never reach
   * into its body: `three/collisions.*.test.ts` checks them, and the paws, in every frame of the story.
   */
  held?(): THREE.Object3D[];
  /** Where the camera's attention is, so shadows stay sharp there. */
  focus: THREE.Vector3;
}

/**
 * Sounds a world can ask for. `startle` is the birds flying up from a sound that must stay heard (the drums): a soft
 * chirp, asked for a moment after that sound, never at full loudness with it.
 */
export type Cue = "splash" | "whoosh" | "rumble" | "chime" | "sparkle" | "pop" | "knock" | "tweet" | "startle" | "drum" | "bell" | "meow";

export interface Story {
  sequence: Sequence;
  /**
   * The language `lines`, the sequence's title and its steps' names are written in: German where left out (the older
   * stories), English for what is new (user decision, November 2026). Translations follow these lines.
   */
  language?: TargetLanguageId;
  lines: StepLines[];
  /** The lines in other languages; a language left out is said in the story's first language. */
  translations?: Partial<Record<TargetLanguageId, StoryTranslation>>;
  /** Before the first step: what the story is about, e.g. the way on a map. */
  opening?: { seconds: number; lines: { at: number; text: string }[] };
  /** Seconds before each step's movement: travel, then showing it (`demo`). */
  lead: number[];
  /** Seconds the guide shows each movement alone before the child joins in. */
  demo: number[];
  /** Seconds of praise at the end of each step. */
  praise: number[];
  build(stage: Stage, guide: Guide, cue: (c: Cue) => void): StoryWorld;
  /**
   * Shorter versions of the story, chosen on the start screen (`STORY_LENGTHS`): the same story with fewer stations.
   * Left out where a story has only its one length; the story itself is the long one.
   */
  versions?: Partial<Record<StoryLength, Story>>;
}

/** How long a story is played, where it comes in several lengths (Die Schatzinsel). */
export type StoryLength = "kurz" | "normal" | "lang";

/** The lengths in the order the start screen offers them. */
export const STORY_LENGTHS: StoryLength[] = ["kurz", "normal", "lang"];

/** The story in the length chosen: the story itself where it has no such version. */
export const storyOfLength = (story: Story, length: StoryLength) => story.versions?.[length] ?? story;

/** True if `at` was passed between the last frame and this one. */
export const crossed = (f: StoryFrame, at: number) => f.prevLocal < at && f.local >= at;

/** What the guide says when the child joins in, where a step of a German story has no `turn` of its own. */
export const DEFAULT_TURN = "Jetzt du!";

/** The German lines put into another language: same steps, icons and times; a step without `turn` gets the language's `defaultTurn`. */
export function translateLines(opening: { at: number; text: string }[], lines: StepLines[], t: StoryTranslation) {
  return {
    opening: opening.map((line, i) => ({ at: line.at, text: t.opening[i] })),
    lines: lines.map((step, i): StepLines => {
      const own = t.steps[i];
      return {
        icon: step.icon,
        situation: own.situation,
        instruction: own.instruction,
        turn: own.turn ?? t.defaultTurn,
        again: own.again,
        more: step.more?.map((line, k) => ({ at: line.at, text: own.more?.[k] ?? line.text })),
        praise: own.praise,
      };
    }),
  };
}

/** The language a story's own lines are written in (`Story.language`). */
export const firstLanguage = (story: Story): TargetLanguageId => story.language ?? "de";

/** True if the story can be said in `language`: its own lines' language, or one it has a translation into. */
export const toldIn = (story: Story, language: TargetLanguageId) => language === firstLanguage(story) || Boolean(story.translations?.[language]);

/** The story's title in `language` (for grown-ups' screens), the one of its first language where it has none. */
export const storyTitle = (story: Story, language: TargetLanguageId) => story.translations?.[language]?.title ?? story.sequence.title;

/** The story as it is said in `language`: as it was written where it has no translation into it. */
export function storyIn(story: Story, language: TargetLanguageId): Story {
  if (language === firstLanguage(story)) return story;
  const t = story.translations?.[language];
  if (!t) return story;
  const { opening, lines } = translateLines(story.opening?.lines ?? [], story.lines, t);
  return { ...story, opening: story.opening && { ...story.opening, lines: opening }, lines };
}
