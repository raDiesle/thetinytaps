// The flap book (idea Q-01, December 2026): what a page of it holds and how a tap moves it, apart from the drawing
// (`FlapPicture.tsx`), so a story's data and its tests can use it without loading a page. A page is one painted picture
// with one or two things on it to tap; each thing is made of paper parts and lights, and goes through a few steps, one
// per tap, as often as the child likes (a door: shut – open, somebody yawns – shut again, the light out – open once
// more, asleep – shut …). Three ways to move are enough for the first story and are all there is until a story needs
// another: a flap on a hinge, something sliding over, a picture changing into another.

/** A place on a page's picture, in percent of its width and height, from the top left. */
export interface FlapBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** How a paper part moves: turning on one of its edges like a door or a leaf, or sliding (and turning a little) over the page. */
export type FlapMove =
  | {
      by: "hinge";
      /** The edge it hangs on. */
      edge: "left" | "right" | "top" | "bottom";
      /** How far it opens, in degrees: past 90 it stands away from what it covered. */
      turn?: number;
    }
  | {
      by: "slide";
      /** How far, in percent of its own width and height. */
      x: number;
      y: number;
      /** How much it turns on the way, in degrees. */
      turn?: number;
      /** How big it gets (1: as it was), for what draws itself in, like a snail into its shell. */
      size?: number;
    };

/** One part cut from paper, lying on the page's picture. Later ones lie on top. */
export interface FlapPart {
  /** Its picture, found by the story (`FlapBook.pictureOf`). */
  picture: string;
  box: FlapBox;
  /** How it moves; a part without it keeps its place. */
  move?: FlapMove;
  /** The steps at which it has moved. */
  moved?: readonly number[];
  /** The steps at which it is seen; all of them without this. */
  seen?: readonly number[];
  /**
   * It changes while a flap covers it (somebody falls asleep behind the shut door), so the change waits until the flap
   * lies over it, instead of fading in front of the child's eyes.
   */
  covered?: boolean;
}

/** A light on the page: its glow lies over everything there, and where it goes out the place is left in the dark. */
export interface FlapLight {
  box: FlapBox;
  /** The steps at which it burns. */
  on: readonly number[];
  /** What lies in the dark once it is out: a soft round place, or the whole picture; nothing where only the glow goes. */
  dark?: FlapBox | "all";
  /** The dark place is a window's pane: straight-edged and nearly black, so the painted light in it is gone too. */
  pane?: boolean;
}

/** What a thing's step sounds like as it comes. */
export type FlapSound = "open" | "shut" | "yawn" | "slide" | "light";

/** One thing on a page to tap. */
export interface FlapThing {
  id: string;
  /** Where it is tapped, and where the hint points. */
  spot: FlapBox;
  /** What is heard as each step comes, by step; the first one is how the page opens, silent. */
  steps: readonly (readonly FlapSound[])[];
  /** The step after the last one: 0 goes round, a later one leaves the first steps behind (a light once out stays out). */
  again: number;
  parts: readonly FlapPart[];
  lights?: readonly FlapLight[];
}

/** One page of a flap book, beside its sentence (`StoryPage`). */
export interface FlapPage {
  /** Nothing on the last pages of a bedtime story. */
  things: readonly FlapThing[];
  /** How dark the paper round the picture is, from 0 (by day) to 1: the book gets darker with its story. */
  dusk: number;
  /** How dark it gets once the page's light was put out. */
  duskAfter?: number;
}

/** The step a tap leads to from `step`. */
export const nextStep = (thing: FlapThing, step: number): number => (step + 1 < thing.steps.length ? step + 1 : thing.again);

/** Every picture a page needs besides its painted one. */
export const partsOf = (page: FlapPage): string[] => [...new Set(page.things.flatMap((thing) => thing.parts.map((part) => part.picture)))];

/** How long a part takes to move, in ms: a hand opening a flap, not a trap snapping. `FlapPicture` passes it to its CSS. */
export const FLAP_MS = 900;

/** The darkness from which on the words and arrows are printed in light ink; between it and `DARKEST_BY_DAY` neither ink reads well. */
export const LIGHT_INK_FROM = 0.7;
export const DARKEST_BY_DAY = 0.42;

/** Cut-outs are square pictures: a box as wide as `w` percent of the 4 : 3 page and, so it is square, a third higher in percent. */
export const square = (x: number, y: number, w: number): FlapBox => ({ x, y, w, h: (w * 4) / 3 });

/**
 * Somebody going to bed behind a flap, one tap after the other: shut with the light on; open, and they yawn; shut again,
 * and the light goes out; open once more, and they sleep. From then on it only opens and shuts – a light once out stays out.
 */
export function bedtime(
  who: string,
  { flap, over, inside, move, glow, dark }: { flap: string; over: FlapBox; inside: FlapBox; move: FlapMove; glow: FlapBox; dark: FlapBox },
): FlapThing {
  return {
    id: who,
    spot: over,
    steps: [["shut"], ["open", "yawn"], ["shut", "light"], ["open"]],
    again: 2,
    lights: [{ box: glow, on: [0, 1], dark }],
    parts: [
      { picture: `${who}-wach`, box: inside, seen: [0, 1], covered: true },
      { picture: `${who}-schlaeft`, box: inside, seen: [2, 3], covered: true },
      { picture: flap, box: over, move, moved: [1, 3] },
    ],
  };
}
