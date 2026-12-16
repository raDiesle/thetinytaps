import { Guide } from "@/games/adventure/three/guide";
import { quietStage, withoutScreen } from "@/games/adventure/three/headless";
import { dueLines, lineWaits, storyFrame, storyPose, storyTimes, worldPose } from "@/games/adventure/three/player";
import { TWEET_GAP_MS } from "@/games/adventure/cues";
import type { Cue, Story } from "@/games/adventure/stories/story";

// What a story says and which sounds its world asks for, with their seconds: the story played through once without a
// picture, so the video's sound comes from the very moments the game would play it at.

/** A line Tapsi begins to say at `at` seconds of the story; `queue`: it waits for the line before it. */
export interface HeardLine {
  at: number;
  text: string;
  queue: boolean;
}

/** A sound of the story's world at `at` seconds of the story. */
export interface HeardCue {
  at: number;
  cue: Cue;
}

/** Everything heard in a story but its music. */
export interface Hearing {
  lines: HeardLine[];
  cues: HeardCue[];
}

/** How finely the story is played through: twice a video's frame is close enough for an ear. */
const STEP = 1 / 30;

/** Plays `story` (in the language it is told in) without a picture and notes what is heard when. */
export function hearStory(story: Story): Hearing {
  const lines: HeardLine[] = [];
  const cues: HeardCue[] = [];
  const guide = new Guide();
  let now = 0;
  let lastTweet = Number.NEGATIVE_INFINITY;
  // In the browser the story's own canvases (cobwebs, the riddle) can be made; the tests have none.
  const build = typeof document === "undefined" ? withoutScreen : <T>(make: () => T) => make();
  const world = build(() =>
    story.build(quietStage(), guide, (cue) => {
      // As in the game: Kiki chirps at most this often, here by the story's clock.
      if (cue === "tweet") {
        if ((now - lastTweet) * 1000 < TWEET_GAP_MS) return;
        lastTweet = now;
      }
      cues.push({ at: now, cue });
    }),
  );
  const { starts, total } = storyTimes(story);
  let before = -1;
  for (let i = 0; i * STEP <= total; i++) {
    now = i * STEP;
    const frame = storyFrame(story, starts, now, before, STEP);
    for (const line of dueLines(story, frame, before)) lines.push({ at: now, text: line.text, queue: lineWaits(story, line.kind, frame.step) });
    before = now;
    const result = world.update(frame);
    guide.apply(worldPose(storyPose(story, frame, result.walking ? 1 : 0), result), now);
    world.afterPose?.(frame);
  }
  return { lines, cues };
}
