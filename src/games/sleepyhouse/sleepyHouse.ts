import type { StoryChapter } from "@/components/ChapterBook";
import { type FlapPage, square } from "@/lib/flaps";

// „The House That Couldn't Sleep“ (idea Q-04, December 2026): the app's second good-night flap story
// (`src/components/FLAP-STORIES.md`, `FlapPicture.tsx`).
//
// The story sheet:
// - Idea: everyone is tired but the house; Tapsi and Mama go from room to room and put the house to bed, one noise after
//   the other, until the whole house breathes out and all that is left is Papa snoring softly.
// - Cast: Tapsi (pyjamas, a fox child with no gender) and Mama (her yellow sweater, the flower behind her ear); Papa
//   yawns at the start, goes up to bed first and is heard – and seen asleep – at the end.
// - Place: the fox family's own house, inside: living room, kitchen, hall, stairs, bathroom, landing, Tapsi's room.
// - Season and time: a windy autumn evening, dark early; the lamps are on, then go out one by one.
// - Tonight's goal, said on page four: „Let's put the house to bed, too.“
// - Refrain: „Shh, little house. Good night.“ (`REFRAIN`), on every station's page in every language.
// - Stations (what the flap does, the movement): the shutter that claps in the wind is shut (hinge); the dripping tap
//   gives one last drop (slide); the humming fridge's door, open a crack, clicks shut (hinge); the creaking hall cupboard
//   door is shut (hinge); a creaking stair gets a sock like a little blanket (slide); the whistling bathroom window,
//   tilted open, is shut (hinge); then, no station, the landing's big light goes out (light); and last Tapsi's own
//   curtain is drawn (slide), the child's own window. Each thing makes its noise once more, softly, and is still.
// - Gift to the child: the noises of a house at night are friendly – the tap, the fridge, the wind, the wood – and the
//   child can say good night to them. Fantasy that is plainly fantasy (a house that can't sleep); the one fact, that a
//   house really creaks as it cools down in the evening, is for the parents (`parents.ts`).
// - Darkening: the paper goes from 0 (dusk outside) to 0.42 by the landing's light; the curtain drawn takes it to 0.8,
//   and the last five pages, with nothing to tap, go darker still (0.84 to 0.96).
// - Ending: in bed, Mama stays close; they listen – no creak, no drip, no hum, no clap; the house breathes out; Papa
//   snores next door; good night, little house, good night, Tapsi.
//
// English first (root CLAUDE.md), translated into every app language (`<language>.ts`); its pictures come from Gemini
// (`sleepyHousePictures.ts`). Plain data: no picture imports.

/** Who of the fox family is in a page's painted picture. */
export type Cast = "tapsi" | "mama" | "papa";

/** One page: what is read under it, what its painted picture shows, and the paper parts and lights on it. */
export interface SleepyHousePage extends FlapPage {
  /** Unique in the story, also the picture's file name (`bilder/schlafhaus-<id>.webp`). */
  id: string;
  /** What is read aloud, English, present tense, short. It tells the page by itself: nobody has to tap to follow. */
  text: string;
  /** The painted picture, for its prompt: the place without the paper parts, which lie on it. */
  picture: string;
  cast: readonly Cast[];
  /**
   * The picture it is drawn from: the fox family's, the house of page „haus“, or one of the family's rooms already
   * painted for the other books (living room, kitchen, bathroom, Tapsi's room); none where nobody and no room of it is seen.
   */
  from?: "familie" | "haus" | "wohnzimmer" | "kueche" | "bad" | "zimmer";
}

/** The sentence that comes back on every page where a part of the house goes quiet. */
export const REFRAIN = "Shh, little house. Good night.";

/** The story, in four parts: everyone tired, downstairs, upstairs, all quiet. */
export const SLEEPY_HOUSE_STORY: (StoryChapter & { pages: SleepyHousePage[] })[] = [
  {
    id: "abend",
    title: "Everyone is tired",
    pages: [
      {
        id: "haus",
        text: "It is a windy autumn evening. The little house under the trees has all its lights on.",
        picture:
          "A small round-roofed wooden house with two floors, seen from the front across its little garden, on a windy autumn evening just after sunset: the sky deep violet and blue, bare branches swaying, a few orange leaves blowing through the air. Every window of the house is lit warm yellow, downstairs and upstairs, and a wooden shutter hangs open beside the living room window. The front door is shut. Nobody is outside.",
        cast: [],
        dusk: 0,
        things: [],
      },
      {
        id: "gaehnen",
        text: "Inside, Papa yawns, Mama yawns, and Tapsi yawns, too. Everyone is tired.",
        picture:
          "The cosy living room in the evening, the lamps on, the window dark blue behind its curtains. Papa stands by the armchair and yawns a huge yawn, one paw at his mouth. Mama sits on the sofa and yawns too, eyes squeezed shut. Tapsi in pyjamas stands on the rug between them and yawns the biggest yawn of all, arms stretched up.",
        cast: ["tapsi", "mama", "papa"],
        from: "wohnzimmer",
        dusk: 0.03,
        things: [],
      },
      {
        id: "wach",
        text: "Only the house is still wide awake. Creak, drip, hum, clap!",
        picture:
          "The house seen in a cut-away like a doll's house on a windy autumn evening, every room lit warm yellow: downstairs a kitchen with a tap and a big fridge, a hall with a cupboard and a staircase going up, a living room with a window and a wooden shutter swinging outside; upstairs a small bathroom with a little window tilted open and a child's room with a bed. Nobody is in any room. The house looks friendly and lively, nothing scary.",
        cast: [],
        dusk: 0.06,
        things: [],
      },
      {
        id: "los",
        text: "Papa goes up to bed first. Mama takes Tapsi's paw: “Let's put the house to bed, too.”",
        picture:
          "The hall of the house in the evening, warm lamplight: at the back a wooden staircase goes up, and Papa climbs it slowly, seen from behind, one paw on the rail. In front, Mama bends down to Tapsi in pyjamas and holds Tapsi's paw; both smile at each other as if they share a plan.",
        cast: ["tapsi", "mama", "papa"],
        from: "familie",
        dusk: 0.09,
        things: [],
      },
    ],
  },
  {
    id: "unten",
    title: "Downstairs",
    pages: [
      {
        id: "laden",
        text: `Clap, clap! The shutter swings in the wind. Tapsi shuts it with one soft clap. ${REFRAIN}`,
        picture:
          "The living room window seen close from inside on a windy autumn evening, the lamp beside it on. It is a tall window with two square wooden shutters on the inside: the left shutter is shut and covers the left half; the right half is open and shows the dark-blue windy evening outside, bare branches and a few blowing leaves. There is no right shutter. Mama stands at the left and holds Tapsi in pyjamas up on her arm, and Tapsi reaches out towards the open right half.",
        cast: ["tapsi", "mama"],
        from: "wohnzimmer",
        dusk: 0.12,
        things: [
          {
            id: "laden",
            spot: { x: 61, y: 13, w: 22, h: 62 },
            steps: [["open"], ["shut"]],
            again: 0,
            parts: [{ picture: "fensterladen", box: { x: 61.2, y: 12, w: 22.4, h: 65.3 }, move: { by: "hinge", edge: "right" }, moved: [0] }],
          },
        ],
      },
      {
        id: "kueche",
        text: "Pad, pad, pad, into the kitchen. Something in here goes drip, drop.",
        picture:
          "The kitchen in the evening, the light over the sink on, the window black-blue outside. Mama and Tapsi in pyjamas come in through the door on the left, tiptoeing, and look towards the sink. A big fridge stands at the right.",
        cast: ["tapsi", "mama"],
        from: "kueche",
        dusk: 0.15,
        things: [],
      },
      {
        id: "hahn",
        text: `Drip, drop, goes the tap. Tapsi turns it tight. One last little drip. ${REFRAIN}`,
        picture:
          "Seen close at the kitchen sink in the evening, the small lamp over it on: a shiny curved tap stands in the middle of the picture over an empty sink, its spout open and dry, with no drop at it and nothing in the sink. Tapsi in pyjamas stands on a little wooden step stool at the left and holds the tap's handle with both paws; Mama stands behind Tapsi and watches with a smile.",
        cast: ["tapsi", "mama"],
        from: "kueche",
        dusk: 0.18,
        things: [
          {
            id: "tropfen",
            spot: { x: 26, y: 40, w: 20, h: 36 },
            steps: [["slide"], ["slide"]],
            again: 0,
            parts: [{ picture: "tropfen", box: square(35.2, 53, 4), move: { by: "slide", x: 0, y: 320, size: 0.3 }, moved: [1] }],
          },
        ],
      },
      {
        id: "kuehlschrank",
        text: `Hmmm, hums the fridge. Its door is open a crack. Click! ${REFRAIN}`,
        picture:
          "Seen close in the kitchen in the evening: a big friendly cream-coloured fridge stands in the middle of the picture. Its upper door is not there: its inside is seen, lit, with a bottle of milk, a piece of cheese and three apples on two shelves. Its lower door is shut. Tapsi in pyjamas stands at the left of the fridge, ready to push; Mama stands at the right with a smile.",
        cast: ["tapsi", "mama"],
        from: "kueche",
        dusk: 0.21,
        things: [
          {
            id: "kuehlschrank",
            spot: { x: 38, y: 7, w: 27, h: 34 },
            steps: [["open"], ["shut"]],
            again: 0,
            parts: [{ picture: "kuehlschranktuer", box: square(38.7, 7, 25.5), move: { by: "hinge", edge: "right", turn: 40 }, moved: [0] }],
          },
        ],
      },
      {
        id: "leise",
        text: "The kitchen is quiet now. Mama puts out the light, and they tiptoe out.",
        picture:
          "The kitchen in the evening seen from its door: the light is off now, only the moon through the window lays a pale blue square on the floor. Mama and Tapsi in pyjamas tiptoe out through the door on the left, seen from behind, holding paws.",
        cast: ["tapsi", "mama"],
        from: "kueche",
        dusk: 0.24,
        things: [],
      },
      {
        id: "schrank",
        text: `In the hall, the cupboard door creaks open, eek. Tapsi shuts it gently. ${REFRAIN}`,
        picture:
          "The hall of the house in the evening, one small wall lamp on: in the middle stands a tall wooden cupboard for coats. Its door is not there: inside are seen two hanging coats, a scarf, a pair of little rain boots and an umbrella. Tapsi in pyjamas stands at the left of the cupboard and reaches out; Mama stands behind Tapsi and smiles.",
        cast: ["tapsi", "mama"],
        from: "familie",
        dusk: 0.27,
        things: [
          {
            id: "schrank",
            spot: { x: 34, y: 14, w: 26, h: 72 },
            steps: [["open"], ["shut"]],
            again: 0,
            parts: [{ picture: "schranktuer", box: { x: 35.3, y: 12.3, w: 23.7, h: 76.2 }, move: { by: "hinge", edge: "left", turn: 70 }, moved: [0] }],
          },
        ],
      },
      {
        id: "treppe",
        text: `One stair creaks, creak! Tapsi lays a sock on it, like a little blanket. ${REFRAIN}`,
        picture:
          "The wooden staircase of the house seen from its foot in the evening, warm light from a lamp upstairs. Its steps go up from the bottom left to the top right; one step in the middle of the picture is plainly seen and empty. Mama stands on the bottom step at the right and smiles; Tapsi in pyjamas stands beside the stairs at the left, looking at that step. Nothing lies on any step.",
        cast: ["tapsi", "mama"],
        from: "familie",
        dusk: 0.3,
        things: [
          {
            id: "socke",
            spot: { x: 28, y: 44, w: 36, h: 32 },
            steps: [["slide"], ["slide"]],
            again: 0,
            parts: [{ picture: "socke", box: square(48, 49.5, 10), move: { by: "slide", x: -175, y: 201, turn: -25 }, moved: [0] }],
          },
        ],
      },
    ],
  },
  {
    id: "oben",
    title: "Upstairs",
    pages: [
      {
        id: "fluestern",
        text: "Upstairs it is dim and warm. Tapsi and Mama whisper now.",
        picture:
          "The landing upstairs in the evening, dim, a soft lamp hanging from the ceiling. Mama kneels beside Tapsi in pyjamas, and both hold a finger to their lips, smiling, as people do when they whisper. Three doors stand along the wall, all shut.",
        cast: ["tapsi", "mama"],
        from: "familie",
        dusk: 0.33,
        things: [],
      },
      {
        id: "bad",
        text: `Hoo, whistles the bathroom window. Mama lifts Tapsi up, and Tapsi shuts it. ${REFRAIN}`,
        picture:
          "The small bathroom in the evening, the light on: in the upper middle of the picture is a small square window high in the wall. Its glass pane is not there: only its white frame round the empty opening, with the windy dark-blue night and a bare branch outside – no open window wing anywhere, nothing swung out beside it. Mama stands below it a little to the left with Tapsi in pyjamas on her arm, both looking up at it; Tapsi's head stays well below the window's sill, and nothing of them reaches into the window.",
        cast: ["tapsi", "mama"],
        from: "bad",
        dusk: 0.36,
        things: [
          {
            id: "badfenster",
            spot: { x: 42, y: 16, w: 16, h: 22 },
            steps: [["open"], ["shut"]],
            again: 0,
            parts: [{ picture: "badfenster", box: square(44.2, 18.85, 11.9), move: { by: "hinge", edge: "bottom", turn: 28 }, moved: [0] }],
          },
        ],
      },
      {
        id: "flur",
        text: "On the landing, Mama switches off the big light. Only the little night light glows.",
        picture:
          "The landing upstairs in the late evening: a round paper lamp hangs from the ceiling in the upper middle of the picture, plain and pale, not lit. Low on the wall at the right a small moon-shaped night light glows softly in the socket. Mama stands at the left by the light switch, Tapsi in pyjamas beside her. Three doors along the wall, all shut.",
        cast: ["tapsi", "mama"],
        from: "familie",
        dusk: 0.38,
        duskAfter: 0.42,
        things: [
          {
            id: "lampe",
            spot: { x: 38, y: 0, w: 24, h: 27 },
            steps: [["light"], ["light"]],
            again: 0,
            lights: [{ box: { x: 30, y: -13, w: 40, h: 53 }, on: [0], dark: { x: 20, y: -16, w: 60, h: 80 } }],
            parts: [],
          },
        ],
      },
      {
        id: "zimmer",
        text: "Last of all, Tapsi's own room. The moon looks in at the window.",
        picture:
          "Tapsi's room at night, the bedside lamp on: through the window the round friendly moon and a few stars are seen, the curtain still open. Tapsi in pyjamas and Mama stand in the doorway holding paws and look at the window.",
        cast: ["tapsi", "mama"],
        from: "zimmer",
        dusk: 0.42,
        things: [],
      },
      {
        id: "vorhang",
        text: `Tapsi pulls the curtain shut, swish, very softly. ${REFRAIN}`,
        picture:
          "Tapsi's room at night, seen close at the window: the window stands in the upper middle of the picture, the round moon and stars shining in, a curtain rail above it with no curtain hanging on it. Tapsi in pyjamas stands at the right under the window and reaches up; Mama sits on the edge of the bed behind and smiles. Pale moonlight lies on the floor.",
        cast: ["tapsi", "mama"],
        from: "zimmer",
        dusk: 0.42,
        duskAfter: 0.8,
        things: [
          {
            id: "vorhang",
            spot: { x: 13, y: 6, w: 40, h: 50 },
            steps: [["slide"], ["slide"]],
            again: 0,
            lights: [{ box: { x: 10, y: 7, w: 46, h: 61 }, on: [0] }],
            parts: [{ picture: "gardine", box: square(11.2, 4, 38.1), move: { by: "slide", x: -80, y: 0 }, moved: [0] }],
          },
        ],
      },
    ],
  },
  {
    id: "still",
    title: "All quiet",
    pages: [
      {
        id: "bett",
        text: "Tapsi snuggles into bed. Mama pulls up the blanket and stays close.",
        picture:
          "Tapsi's room at night, dark blue, the curtain drawn, only the little moon night light glowing at the socket. Tapsi in pyjamas lies in bed under the blanket up to the chin, eyes half shut. Mama sits on the edge of the bed, one paw on the blanket, calm. Everything is still clearly seen.",
        cast: ["tapsi", "mama"],
        from: "zimmer",
        dusk: 0.84,
        things: [],
      },
      {
        id: "lauschen",
        text: "Mama and Tapsi listen. No creak, no drip, no hum, no clap.",
        picture:
          "Tapsi's room at night, dark blue and calm, seen close at the bed: Tapsi in pyjamas lies under the blanket, eyes open and listening, one ear turned up; Mama sits beside the bed with her head a little tilted, listening too, a soft smile. Only the little night light glows.",
        cast: ["tapsi", "mama"],
        from: "zimmer",
        dusk: 0.87,
        things: [],
      },
      {
        id: "ausatmen",
        text: "Then the whole house breathes out, slow and deep: haaah.",
        picture:
          "The same small house seen from the front across its garden at night, all its windows dark now and its shutter shut. The wind has gone: the trees stand still, the leaves lie on the grass. One soft last curl of smoke rises from the chimney like a long breath. Many stars, a calm moon. Nobody is outside.",
        cast: [],
        from: "haus",
        dusk: 0.9,
        things: [],
      },
      {
        id: "schnarchen",
        text: "All that is left is Papa, snoring softly next door. Rrr … pff.",
        picture:
          "Mama and Papa's bedroom at night, dark blue, a little moonlight through the curtains: Papa in pyjamas lies on his back in the big bed, fast asleep, mouth a little open, a peaceful smile, his round glasses on the bedside table. Nobody else.",
        cast: ["papa"],
        from: "familie",
        dusk: 0.93,
        things: [],
      },
      {
        id: "ende",
        text: "Good night, little house. Good night, Tapsi. Mama is right here.",
        picture:
          "The same small house from far away, small at the bottom of the picture among the still trees, all its windows dark but one tiny soft glow of the night light upstairs. Above it, over more than half of the picture, the deep-blue autumn night sky full of soft stars and a calm moon. Nobody is outside.",
        cast: [],
        from: "haus",
        dusk: 0.96,
        things: [],
      },
    ],
  },
];

/** Every page in order. */
export const SLEEPY_HOUSE_PAGES: SleepyHousePage[] = SLEEPY_HOUSE_STORY.flatMap((c) => c.pages);

/** Its paper parts and lights by page, as `FlapPicture` takes them. */
export const SLEEPY_HOUSE_FLAPS: Readonly<Record<string, FlapPage>> = Object.fromEntries(SLEEPY_HOUSE_PAGES.map((page) => [page.id, page]));

/** The pages where a part of the house goes quiet and the refrain is said, in order. */
export const SLEEPY_HOUSE_STATIONS = ["laden", "hahn", "kuehlschrank", "schrank", "treppe", "bad", "vorhang"] as const;
