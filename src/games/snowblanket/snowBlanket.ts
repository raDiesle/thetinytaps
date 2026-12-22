import type { StoryChapter } from "@/components/ChapterBook";
import { type FlapBox, type FlapMove, type FlapPage, type FlapThing, square } from "@/lib/flaps";

// „The Snow Tucks Everyone In“ (idea Q-09, December 2026): a good-night flap story (src/components/FLAP-STORIES.md).
//
// The story sheet, written before the pages:
// - Idea: on the evening of the first snow, Tapsi and Grandma Fox peek under the snow in Grandma's garden with a
//   flashlight – who sleeps there until spring? A tap slides the snow aside, the next tucks them in again; last of all,
//   Grandma tucks Tapsi in.
// - Cast: Tapsi (the flashlight) and Grandma Fox (her warm green shawl, round glasses, grey bun). Tapsi stays the night.
// - Place: Grandma's garden behind her little wooden house at the edge of the forest, then the guest bed inside.
// - Season and light: the first snow on an evening early in December – everything below has gone to its winter place
//   by then – blue snowy dusk, then the stars, then the dark room.
// - Tonight's goal (page 3): „Who else is under the snow?“, and Grandma's answer on page 4: look, very quietly.
// - Refrain: „Shh. Sleep tight until spring.“ – on each sleeper's page, the same in every language.
// - Stations, each true (sources in this folder's CLAUDE.md and on the parents' page):
//   hedgehog curled up in its nest of leaves under the hedge (slide) · tulip bulb in the cold earth, the cold helps it
//   bloom (slide) · frog resting on the bottom of the pond under the ice (slide) · ladybugs huddled behind the bark of an
//   old log (hinge) · hazel dormouse in its round nest on the ground, its tail over its face (slide) · bumblebee queen
//   all by herself in a little hole in the earth (slide). The honeybees are the one family awake: they hum and keep
//   each other warm (a page without a flap and without the refrain), so somebody friendly is always awake.
// - Movements: slide (the snow, a leaf, the earth, the moss slide aside and back), one hinge (the bark), light (the
//   flashlight on at the start and off at the end). Each sleeper's thing goes covered – uncovered – covered, so when the
//   flaps move by themselves (`useAutoFlaps`) the last step is the restful one: tucked in again.
// - Darkening: the paper from 0 by day to 0.42 at the guest bed, then the flashlight goes out (0.84) and the last three
//   pages are dark, with nothing to tap.
// - Ending: Grandma tucks Tapsi in „like the snow tucks in the garden“, Tapsi puts out the flashlight, Grandma stays and
//   hums, the snow goes on falling, „Good night, Tapsi. Good night, everyone under the snow.“
// - What differs from „The Last Light in the Forest“: cast (Grandma, not Papa), place (a garden, not the forest),
//   season (winter, first snow), what the flaps do (snow covers and uncovers), its own refrain, and its gift: under the
//   cold white snow everyone is warm and safe, and in a real garden we only look.
//
// Never wake anyone: the flashlight points down at the snow, we only peek and tuck them in again. English first (root
// CLAUDE.md), translated into every app language (`<language>.ts`); its pictures come from Gemini
// (`snowBlanketPictures.ts`). Plain data: no picture imports.

/** Who of the fox family is in a page's painted picture. */
export type Cast = "tapsi" | "oma";

/** One page: what is read under it, what its painted picture shows, and the paper parts and lights on it. */
export interface SnowBlanketPage extends FlapPage {
  /** Unique in the story, also the picture's file name (`bilder/schnee-<id>.webp`). */
  id: string;
  /** What is read aloud, English, present tense, short. It tells the page by itself: nobody has to tap to follow. */
  text: string;
  /** The painted picture, for its prompt: the place without the paper parts, which lie on it, and its light. */
  picture: string;
  cast: readonly Cast[];
  /** What the foxes wear: winter things in the garden (the default), house clothes inside, pajamas at night. */
  clothes?: "outside" | "inside" | "night";
  /** The picture it is drawn from: Grandma and the fox child, the snowy garden of page „zudecken“, the guest room of page „warm“. */
  from?: "oma" | "garten" | "zimmer";
}

/** The sentence that comes back on every page where somebody sleeps under the snow. */
export const REFRAIN = "Shh. Sleep tight until spring.";

/**
 * Somebody asleep under the snow, one tap after the other: covered; the cover slides aside and we see them; it slides
 * back and tucks them in. From then on it only uncovers and covers – and its last step is always the covered one.
 */
function underSnow(who: string, { cover, over, sleeper, move }: { cover: string; over: FlapBox; sleeper: FlapBox; move: FlapMove }): FlapThing {
  return {
    id: who,
    spot: over,
    steps: [["slide"], ["slide"], ["slide"]],
    again: 1,
    parts: [
      { picture: `${who}-schlaeft`, box: sleeper },
      { picture: cover, box: over, move, moved: [1] },
    ],
  };
}

/** The story, in three parts: the first snow, the garden asleep, inside. */
export const SNOW_BLANKET_STORY: (StoryChapter & { pages: SnowBlanketPage[] })[] = [
  {
    id: "abend",
    title: "The first snow",
    pages: [
      {
        id: "oma",
        text: "Tapsi is staying at Grandma's tonight. Grandma wears her warm green shawl.",
        picture:
          "Early evening in late autumn, the sky soft grey-violet: a small round-roofed wooden house at the edge of a forest, its windows warmly lit, a bare garden in front of it with no snow yet. Grandma stands in the open door with her arms wide, and Tapsi with a small backpack runs up the path into her hug.",
        cast: ["tapsi", "oma"],
        from: "oma",
        dusk: 0,
        things: [],
      },
      {
        id: "flocken",
        text: "Look! The first snow is falling, very softly.",
        picture:
          "Inside Grandma's cozy wooden house in the evening, a warm lamp on: Tapsi kneels on a window seat with both paws and nose at the glass, Grandma beside Tapsi, one arm round Tapsi. Outside the big window, in the blue dusk over the garden, the first big soft snowflakes float down.",
        cast: ["tapsi", "oma"],
        clothes: "inside",
        from: "oma",
        dusk: 0.04,
        things: [],
      },
      {
        id: "zudecken",
        text: "Snow covers Grandma's car, the bench and the forgotten bucket. Who else is under the snow?",
        picture:
          "Grandma's garden in the blue snowy dusk, seen wide, everything under a thick soft layer of fresh white snow: at the left the back of the small round-roofed wooden house with warmly lit windows; a small round old car, a garden bench and a little toy bucket with a spade, each with a fat cap of snow; behind them a long hedge, a flower bed, a small round pond, a pile of logs and a white wooden beehive, all white and quiet. A few last snowflakes. Nobody is there.",
        cast: [],
        dusk: 0.08,
        things: [],
      },
      {
        id: "taschenlampe",
        text: "Grandma says, “Let's look with the flashlight. Very quietly, so nobody wakes up.”",
        picture:
          "Seen close in the snowy garden at blue dusk: Grandma bends down on the left and smiles at Tapsi, a finger at her lips. Tapsi stands on the right and holds a small round yellow flashlight out in both paws, so that the flashlight is big and free right in the middle of the picture, pointing down at the snow, switched off: its glass plain and pale.",
        cast: ["tapsi", "oma"],
        from: "oma",
        dusk: 0.12,
        things: [
          {
            id: "taschenlampe",
            spot: { x: 50, y: 51, w: 18, h: 22 },
            steps: [["light"], ["light"]],
            again: 0,
            lights: [{ box: { x: 39.5, y: 37.5, w: 36, h: 48 }, on: [1] }],
            parts: [],
          },
        ],
      },
    ],
  },
  {
    id: "garten",
    title: "Under the snow",
    pages: [
      {
        // Hibernates from about November in a nest of dry leaves under a hedge (British Hedgehog Preservation Society, „Hedgehog Hibernation“).
        id: "igel",
        text: `In the leaf pile under the hedge, the hedgehog sleeps in a ball. ${REFRAIN}`,
        picture:
          "Seen close at blue dusk: the snowy foot of a dark green hedge across the back of the picture. In front of it, in the middle of the picture, a round cozy hollow in a heap of dry brown leaves, about a third of the picture's width, seen a little from above and open towards us like a nest; the hollow is empty. Snow all round it, soft and white. No animal.",
        cast: [],
        dusk: 0.15,
        things: [
          underSnow("igel", {
            cover: "schneehaufen",
            over: square(28, 29.5, 43),
            sleeper: square(35.5, 39.5, 29),
            move: { by: "slide", x: 85, y: -6, turn: 10 },
          }),
        ],
      },
      {
        id: "knirschen",
        text: "The snow crunches under their boots. Crunch, crunch, very softly.",
        picture:
          "Grandma and Tapsi walk slowly from left to right through the snowy garden at dusk, seen from the side, close together, Tapsi's paw in Grandma's. Behind them a line of small footprints and big footprints in the fresh snow. The flashlight in Tapsi's other paw throws a small soft circle of light on the snow just ahead.",
        cast: ["tapsi", "oma"],
        from: "oma",
        dusk: 0.18,
        things: [],
      },
      {
        // Tulip bulbs need weeks of winter cold before they can flower (Purdue Extension; University of Minnesota Extension).
        id: "tulpe",
        text: `In the cold earth, a tulip bulb rests. The cold helps it bloom. ${REFRAIN}`,
        picture:
          "A picture-book cut through a flower bed at dusk, seen from the side: the top fifth of the picture is the snowy surface of the bed with a small wooden plant label sticking out of the snow and the blue dusk sky above; below it, the whole rest of the picture is soft dark-brown garden earth seen in cross-section, with tiny pebbles and a few thin roots. In the middle of the earth, a smooth round empty hollow, about a quarter of the picture's width. Nobody, no animal.",
        cast: [],
        dusk: 0.21,
        things: [
          underSnow("tulpe", {
            cover: "erdscholle",
            over: square(26.5, 37.8, 47),
            sleeper: square(37, 54, 27),
            move: { by: "slide", x: -80, y: 4, turn: -8 },
          }),
        ],
      },
      {
        // Common frogs often spend the winter on the soft mud at the bottom of a pond (Freshwater Habitats Trust, „Common Frog“).
        id: "frosch",
        text: `Under the ice, the frog rests on the bottom of the pond. ${REFRAIN}`,
        picture:
          "A small round garden pond at dusk, seen straight from above, filling the middle of the picture: its ice clear and dark like glass, and through it the calm brown muddy bottom with a few fallen leaves, empty. Snowy grass and a few snowy reeds all round its edge. No animal, no frog.",
        cast: [],
        dusk: 0.24,
        things: [
          underSnow("frosch", {
            cover: "eisschnee",
            over: square(30, 33.5, 40),
            sleeper: square(39, 45.5, 22),
            move: { by: "slide", x: 80, y: -40, turn: 12 },
          }),
        ],
      },
      {
        id: "sterne",
        text: "The snow stops. One by one, the stars come out.",
        picture:
          "Looking up from the snowy garden: the white tops of the hedge and of a few snowy fir trees along the bottom edge, and above them a wide clear sky, deep blue above and a last soft violet below, with a few first small friendly stars. No moon, no cloud, nobody.",
        cast: [],
        dusk: 0.27,
        things: [],
      },
      {
        // Ladybirds spend the winter in groups in sheltered places, under tree bark and logs too (Countryfile).
        id: "marienkaefer",
        text: `Behind the bark of the old log, the ladybugs huddle close. ${REFRAIN}`,
        picture:
          "Seen close at blue dusk: one thick old log lies across the middle of the picture on a pile of logs, snow on top of it. In the middle of the log a patch of its bark is missing, so the pale smooth wood beneath shows there in a tall oval, about a quarter of the picture's width; the patch is empty. No insect, no animal.",
        cast: [],
        dusk: 0.3,
        things: [
          {
            id: "marienkaefer",
            spot: { x: 26, y: 36, w: 48, h: 33 },
            steps: [["shut"], ["open"], ["shut"]],
            again: 1,
            parts: [
              { picture: "marienkaefer-schlaeft", box: square(40, 39.5, 20) },
              // The bark is a wide oval (738 × 381), so its box keeps that shape: h = w × 12 / 9 / 1.937.
              { picture: "rinde", box: { x: 26, y: 36, w: 48, h: 33 }, move: { by: "hinge", edge: "left" }, moved: [1] },
            ],
          },
        ],
      },
      {
        // Honeybees stay awake all winter in a tight cluster, warming it by shivering their wing muscles (University of
        // Georgia, „Where do bees go in the winter?“); we only listen from outside and never open or knock on the hive.
        id: "bienen",
        text: "Grandma puts her ear to the beehive. Inside, the bees hum softly and keep warm.",
        picture:
          "Seen close at dusk with the first stars: a white wooden beehive with a thick cap of snow stands on the right. Grandma bends down and lays one ear against its side, eyes shut, smiling; Tapsi stands beside her on the left and does the same, ear at the hive, eyes wide and happy. The flashlight hangs from Tapsi's wrist, pointing at the snow.",
        cast: ["tapsi", "oma"],
        from: "oma",
        dusk: 0.32,
        things: [],
      },
      {
        // Hazel dormice hibernate in a small round nest on the ground, the tail wrapped round face and body (PTES; Woodland Trust).
        id: "haselmaus",
        text: `In a round nest, the dormouse sleeps with their tail over their nose. ${REFRAIN}`,
        picture:
          "Seen very close on the ground at the foot of a snowy hedge at dusk: dry brown leaves and moss round a small hollow in the middle of the picture, about a quarter of the picture's width; in the hollow a little round nest woven of dry grass, open at the top, empty. Snow on the leaves round it. No animal.",
        cast: [],
        dusk: 0.34,
        things: [
          underSnow("haselmaus", {
            cover: "schneeblatt",
            over: square(23, 28.5, 54),
            sleeper: square(36.5, 45.5, 28),
            move: { by: "slide", x: -70, y: -25, turn: -20 },
          }),
        ],
      },
      {
        id: "gaehnen",
        text: "Tapsi yawns. Grandma wraps her warm green shawl around Tapsi, too.",
        picture:
          "Seen close in the snowy garden under the first stars: Grandma kneels in the snow and wraps one end of her long teal-green shawl round Tapsi's shoulders, so the shawl goes round both of them. Tapsi yawns a big sleepy yawn, eyes closed, the switched-on flashlight in one paw pointing down at the snow.",
        cast: ["tapsi", "oma"],
        from: "oma",
        dusk: 0.36,
        things: [],
      },
      {
        // Only the bumblebee queen lives through the winter, alone, often dug into the soil (Bumblebee Conservation Trust).
        id: "hummel",
        text: `In a tiny hole in the earth, the bumblebee queen sleeps all by herself. ${REFRAIN}`,
        picture:
          "A picture-book cut through a little grassy bank at dusk, seen from the side: the top fifth of the picture is the bank's snowy grass under the starry blue sky; below it the rest of the picture is soft brown earth in cross-section with small stones and thin roots. In the middle of the earth a small round empty hole, about a sixth of the picture's width. Nobody, no animal.",
        cast: [],
        dusk: 0.38,
        things: [
          underSnow("hummel", {
            cover: "moospolster",
            over: square(30.5, 43, 39),
            sleeper: square(40.5, 57, 19),
            move: { by: "slide", x: 92, y: -10, turn: 8 },
          }),
        ],
      },
      {
        id: "heim",
        text: "The garden is white and still. Grandma and Tapsi go back inside.",
        picture:
          "The snowy garden at night under many stars, seen from behind Grandma and Tapsi: the two walk paw in paw up the path towards the small wooden house, its door open with warm light inside. Their footprints run behind them through the white garden.",
        cast: ["tapsi", "oma"],
        from: "oma",
        dusk: 0.4,
        things: [],
      },
    ],
  },
  {
    id: "drinnen",
    title: "Inside",
    pages: [
      {
        id: "warm",
        text: "Inside, it is warm. Tapsi puts on cozy pajamas.",
        picture:
          "Late evening in Grandma's small guest room under the roof, lit by a warm bedside lamp: a wooden bed with a white pillow, a slanted ceiling, a small window with snow on its sill and stars outside. Tapsi, already in pajamas, stands beside the bed and pulls the pajama top straight, smiling. Grandma sits on a chair by the bed. The bed's one blanket, a plain blue child's blanket with a light-blue hem, lies folded back at the foot of the bed; no patchwork quilt, no second blanket. Little snowy boots stand by the door.",
        cast: ["tapsi", "oma"],
        clothes: "night",
        from: "oma",
        dusk: 0.42,
        things: [],
      },
      {
        id: "decke",
        text: "Grandma tucks Tapsi in, soft and warm, like the snow tucks in the garden.",
        picture:
          "It is late in the evening: the small window is dark with snow on its sill and stars outside, the bedside lamp is on, and the room lies in its warm dim light. Tapsi in pajamas lies on the back in the bed, head on the pillow in the upper middle of the picture, both arms along the body, looking up at Grandma with sleepy happy eyes. No blanket lies on the bed: all of Tapsi in the pajamas is seen, and the plain white sheet. Grandma sits on the edge of the bed on the right and bends over Tapsi.",
        cast: ["tapsi", "oma"],
        clothes: "night",
        from: "zimmer",
        dusk: 0.42,
        things: [
          {
            id: "decke",
            spot: { x: 33, y: 40, w: 40, h: 45 },
            steps: [["slide"], ["slide"]],
            again: 0,
            parts: [{ picture: "bettdecke", box: square(30.5, 86.4, 46), move: { by: "slide", x: 0, y: -50 }, moved: [1] }],
          },
        ],
      },
      {
        id: "lampe",
        text: "Tapsi switches off the flashlight. Good night, little light.",
        picture:
          "The guest room at night, the bedside lamp switched off, everything in a dim deep blue but still clearly seen: Tapsi lies tucked in under a blue blanket up to the chest, both paws out, and holds the small round yellow flashlight up in the middle of the picture, its glass plain and pale, switched off. Snow on the window sill and stars outside. Nobody else.",
        cast: ["tapsi"],
        clothes: "night",
        from: "zimmer",
        dusk: 0.42,
        duskAfter: 0.84,
        things: [
          {
            id: "lampe",
            spot: { x: 20, y: 44, w: 16, h: 22 },
            steps: [["light"], ["light"]],
            again: 0,
            lights: [{ box: { x: 10, y: 30, w: 36, h: 48 }, on: [0], dark: "all" }],
            parts: [],
          },
        ],
      },
      {
        id: "dunkel",
        text: "It is dark and warm. Grandma sits by the bed and hums very softly.",
        picture:
          "The guest room in deep blue darkness, every lamp off, a little snowy moonlight from the window on the blanket. Tapsi in pajamas lies in bed under the plain blue blanket with its light-blue hem, tucked up to the chest, with eyes closed (never a patchwork quilt), the flashlight on the bedside table. Grandma sits on the edge of the bed, one paw resting on the blanket, eyes half closed, humming. Everything is still clearly seen.",
        cast: ["tapsi", "oma"],
        clothes: "night",
        from: "zimmer",
        dusk: 0.86,
        things: [],
      },
      {
        id: "draussen",
        text: "Outside, the snow falls and falls, and tucks everyone in.",
        picture:
          "Grandma's garden at night, wide, calm and dark blue: big soft snowflakes fall slowly on the white hedge, the leaf pile, the pond, the log pile and the beehive, all under thick snow. The windows of the little house are dark. Nobody is there.",
        cast: [],
        from: "garten",
        dusk: 0.9,
        things: [],
      },
      {
        id: "ende",
        text: "Good night, Tapsi. Good night, everyone under the snow.",
        picture:
          "The small round-roofed wooden house from far away, tiny at the bottom of the picture in its snowy garden at the edge of the dark forest, every window dark. Above it, over more than half of the picture, the huge deep-blue night sky with soft stars and a thin crescent moon; a few snowflakes still drift down. Nobody is there.",
        cast: [],
        from: "garten",
        dusk: 0.95,
        things: [],
      },
    ],
  },
];

/** Every page in order. */
export const SNOW_BLANKET_PAGES: SnowBlanketPage[] = SNOW_BLANKET_STORY.flatMap((c) => c.pages);

/** Its paper parts and lights by page, as `FlapPicture` takes them. */
export const SNOW_BLANKET_FLAPS: Readonly<Record<string, FlapPage>> = Object.fromEntries(SNOW_BLANKET_PAGES.map((page) => [page.id, page]));

/** The pages where somebody sleeps under the snow until spring, in order. */
export const SNOW_BLANKET_STATIONS = ["igel", "tulpe", "frosch", "marienkaefer", "haselmaus", "hummel"] as const;
