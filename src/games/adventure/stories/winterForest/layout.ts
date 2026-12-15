import * as THREE from "three";

// The way of „Snowy Forest“, from the forest's edge at +z down the path towards -z:
// Zippy waits at the edge 30 · low fir boughs across the path 24 … 5 · Zippy stops for the snowballs ~-3.5, the bough
// with the bird houses hanging from it 5.5 further on · the slope with the slalom round little firs · the clearing,
// where the snowball lies and the snowman's head waits on a stump.
// Zippy glides along x = 0 but for the slalom, where it swings out to either side, and turns round at the end.
//
// Shared by the scenery and the story: heights, positions along the way, small maths helpers.

export const TAU = Math.PI * 2;
export const clamp01 = (k: number) => Math.max(0, Math.min(1, k));
export const smooth = (k: number) => {
  const c = clamp01(k);
  return c * c * (3 - 2 * c);
};
export const v3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/** Tapsi faces the way ahead (-z); 0 would face home. */
export const AHEAD = Math.PI;

/** Zippy's deck above the snow, where Tapsi stands. */
export const SLED_TOP = 0.28;
/** Half Zippy's width: the paw reaching out to the side in a curve stays well outside it. */
export const SLED_HALF = 0.4;
/** Where Zippy's deck ends at the back and at the front, in its own space (+z its front). */
export const SLED_BACK = -0.62;
export const SLED_FRONT = 0.36;
/** How far Zippy's curled front reaches forwards, and how high above the snow: the snowball's back always stays past it. */
export const CURL_FRONT = 0.48;
export const CURL_TOP = 0.46;

/** Where Zippy waits at the forest's edge. */
export const START_Z = 30;
/** How fast Zippy glides under the boughs (m/s). */
export const DUCK_SPEED = 2.2;
/** Half the path's width between the firs. */
export const PATH_HALF = 2.6;

/** How far ahead of Zippy the bough with the bird houses hangs while Tapsi throws. */
export const HOUSES_AHEAD = 4.4;
/** How high over the snow the bird houses' bottoms hang: Zippy glides under them afterwards, Tapsi's ears well clear. */
export const HOUSES_BOTTOM = 2.6;
/** How long the bird houses' cords are, short and long in turn, so they don't hang in one stiff row. */
export const HOUSE_CORDS = [0.42, 0.54];
/** How far Zippy glides on past the bird houses to sit down. */
export const SIT_AHEAD = 8.5;
/** How far the slalom goes. */
export const CURVES_LENGTH = 38;
/** How far Zippy darts out to each side in the slalom. */
export const CURVE_SWING = 1.2;

/** How far Zippy glides from where Tapsi stood up to the snowball on the clearing. */
export const TO_BALL = 3;
/** How far the snowball rolls on with every push. */
export const PUSH_STEP = 0.7;
/** The snowball's radius as it lies there, and once it is the snowman's belly. */
export const BALL_START = 0.66;
export const BALL_END = 0.9;
/** The snowman's head, and where it waits on its stump: to the left of where the belly stops, as Tapsi sees it. */
export const HEAD_RADIUS = 0.44;
export const STUMP_X = -1.9;
export const STUMP_TOP = 0.5;
/** How far Zippy backs away from the snowman while it turns round to us for the hooray. */
export const PARTY_BACK = 1.1;
/** How far Zippy slides aside (world +x, away from the stump) as it backs off, so Tapsi stands beside the snowman, never in front of it. */
export const PARTY_ASIDE = 1.5;

/** The birds peeking out of the bird houses, one each: a robin, a blue tit, a bullfinch, a sparrow, a goldfinch, a jay. */
export const BIRD_COLORS = [
  { body: "#8a6a4f", breast: "#f07a3a" },
  { body: "#5b8fd6", breast: "#f6dc54" },
  { body: "#5a5f6c", breast: "#e8586a" },
  { body: "#9b7b5c", breast: "#e9dcc6" },
  { body: "#c79a4a", breast: "#f4d03f" },
  { body: "#b48a6e", breast: "#7aa6e0" },
];
/** Colours of the bird houses, in turn. */
export const HOUSE_COLORS = ["#c98b52", "#e2b567", "#b8744a", "#d9a35e", "#a86b43", "#cf9a62"];
