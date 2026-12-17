import type { StoryChapter } from "@/components/ChapterBook";
import type { FlapBox, FlapMove, FlapPage, FlapThing } from "@/lib/flaps";

// „The Last Light in the Forest“ (idea Q-03, December 2026): the app's first flap story (`FlapPicture.tsx`, idea Q-01)
// and its first one for falling asleep. Tapsi and Papa walk home through the evening forest with a lantern. Behind every
// door, leaf and petal somebody yawns, their light goes out and they sleep in their own true way; the forest and the
// paper round it get darker page by page, until only Tapsi's own window is lit – and the child puts that out too.
//
// How the animals sleep was read up before it was written (December 2026; the pages are named beside each animal, the
// whole list in this folder's CLAUDE.md): it is an evening early in June, when all of it fits together. Only animals
// that do sleep at night go to sleep here; the hedgehog, who sleeps by day, is just getting up.
//
// English first (root CLAUDE.md), translated into every app language (`<language>.ts`); its pictures come from Gemini
// (`lastLightPictures.ts`). Plain data: no picture imports.

/** Who of the fox family is in a page's painted picture. */
export type Cast = "tapsi" | "papa" | "mama";

/** One page: what is read under it, what its painted picture shows, and the paper parts and lights on it. */
export interface LastLightPage extends FlapPage {
  /** Unique in the story, also the picture's file name (`bilder/licht-<id>.webp`). */
  id: string;
  /** What is read aloud, English, present tense, short. It tells the page by itself: nobody has to tap to follow. */
  text: string;
  /** The painted picture, for its prompt: the place without the paper parts, which lie on it. */
  picture: string;
  cast: readonly Cast[];
  /** The picture it is drawn from: the fox family's, the forest house of page „haus“, Tapsi's room; none where no fox is in it. */
  from?: "familie" | "haus" | "zimmer";
}

/** The sentence that comes back on every page where a light goes out. */
export const REFRAIN = "Good night. See you tomorrow.";

/** Cut-outs are square pictures: a box as wide as `w` percent of the 4 : 3 page and, so it is square, a third higher in percent. */
const square = (x: number, y: number, w: number): FlapBox => ({ x, y, w, h: (w * 4) / 3 });

/**
 * Somebody going to bed behind a flap, one tap after the other: shut with the light on; open, and they yawn; shut again,
 * and the light goes out; open once more, and they sleep. From then on it only opens and shuts – a light once out stays out.
 */
function bedtime(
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

/** The story, in three parts: setting out, the forest going to sleep, at home. */
export const LAST_LIGHT_STORY: (StoryChapter & { pages: LastLightPage[] })[] = [
  {
    id: "los",
    title: "The way home",
    pages: [
      {
        id: "abend",
        text: "The sun has gone. Tapsi and Papa walk home through the forest.",
        picture:
          "A wide forest path at dusk, the sky soft violet and peach between tall trees. Papa and Tapsi walk along the path towards us, small in the big friendly forest, Tapsi holding Papa's paw. In Papa's other paw hangs an old round-topped lantern, not lit yet.",
        cast: ["tapsi", "papa"],
        from: "familie",
        dusk: 0,
        things: [],
      },
      {
        id: "laterne",
        text: "Papa lights the lantern. Now they can see the path.",
        picture:
          "Seen close: Papa stands on the left half of the forest path and holds an old round-topped lantern out by its handle, so that the lantern hangs big and free right in the middle of the picture, its glass plain and pale, not lit. Tapsi stands on the right and looks up at the lantern with big eyes. Blue dusk between the trees.",
        cast: ["tapsi", "papa"],
        from: "familie",
        dusk: 0.04,
        things: [
          {
            id: "laterne",
            spot: { x: 38, y: 36, w: 24, h: 34 },
            steps: [["light"], ["light"]],
            again: 0,
            lights: [{ box: { x: 10, y: 0, w: 80, h: 106 }, on: [1] }],
            parts: [],
          },
        ],
      },
    ],
  },
  {
    id: "wald",
    title: "Good night, forest",
    pages: [
      {
        id: "lichter",
        text: "So many little lights are still on! Who lives there?",
        picture:
          "Papa and Tapsi stand small at the bottom left, seen from behind, the lantern in Papa's paw, and look up at a big old forest at dusk. High and low in the tree trunks, under roots, in the bushes and between the grasses shine many tiny round windows and little hanging lanterns in warm yellow, about twenty of them, all small.",
        cast: ["tapsi", "papa"],
        from: "familie",
        dusk: 0.08,
        things: [],
      },
      {
        // Day-active, sleeps at night in its drey or a tree hole, the tail over it like a blanket (NABU, „Das Eichhörnchen im Porträt“).
        id: "eichhoernchen",
        text: `The squirrel yawns and curls up under a big, soft tail. ${REFRAIN}`,
        picture:
          "A big old oak trunk fills the middle of the picture from top to bottom, forest at dusk behind it. Exactly in the middle of the trunk is one large round tree hole, about a third of the picture's width, seen straight from the front: inside it a cosy little room with a brown wooden back wall and a bed of soft moss at its bottom. The room is empty: nobody is in it, and there is no door.",
        cast: [],
        dusk: 0.12,
        things: [
          bedtime("eichhoernchen", {
            flap: "tuer",
            over: square(32.5, 28, 36),
            inside: square(37.5, 35, 26),
            move: { by: "hinge", edge: "left" },
            glow: { x: 22, y: 12, w: 56, h: 75 },
            dark: { x: 34, y: 30, w: 33, h: 46 },
          }),
        ],
      },
      {
        // Butterflies hang under leaves at night; the brimstone rests with its wings shut (Florida Museum; Kent Wildlife Trust).
        id: "schmetterling",
        text: `The yellow butterfly hangs under a leaf and closes both wings. ${REFRAIN}`,
        picture:
          "Seen close, a single strong twig runs across the upper third of the picture from left to right, a few small green leaves only at its far ends; a tiny round paper lantern hangs on the twig at the right. Below the twig, the whole middle of the picture is empty: only the soft blurred blue-green of the forest at dusk. No animal, no insect.",
        cast: [],
        dusk: 0.15,
        things: [
          bedtime("schmetterling", {
            flap: "blatt",
            over: square(33, 22, 34),
            inside: square(38, 30, 24),
            move: { by: "hinge", edge: "top" },
            glow: { x: 22, y: 14, w: 56, h: 75 },
            dark: { x: 32, y: 26, w: 36, h: 48 },
          }),
        ],
      },
      {
        id: "weg",
        text: "The path is soft. Tapsi and Papa walk very slowly.",
        picture:
          "Papa and Tapsi walk from left to right along a mossy forest path in blue evening light, seen from the side, close together, Tapsi holding Papa's paw. The lit lantern in Papa's other paw throws a small warm circle on the moss. Ferns and tree trunks behind them, calm and roomy.",
        cast: ["tapsi", "papa"],
        from: "familie",
        dusk: 0.18,
        things: [],
      },
      {
        // Male bumblebees spend the night in flowers, often in one that closes (UC ANR, „Nighty-Night, Mr. Bumble Bee!“).
        id: "hummel",
        text: `The bumblebee lies in a flower, and the flower closes. ${REFRAIN}`,
        picture:
          "Seen very close in a meadow at dusk: one big flower stands exactly in the middle on a strong green stem, seen from the side like an open cup. Only the back of the cup is there: three big soft pink petals standing up in a row behind, and the green calyx below; the inside of the cup in front of them is empty. A few small closed daisies and grasses left and right, far apart. No animal, no insect.",
        cast: [],
        dusk: 0.21,
        things: [
          bedtime("hummel", {
            flap: "blueten",
            over: square(33, 15, 34),
            inside: square(39, 26, 22),
            move: { by: "hinge", edge: "bottom" },
            glow: { x: 22, y: 4, w: 56, h: 75 },
            dark: { x: 34, y: 20, w: 32, h: 40 },
          }),
        ],
      },
      {
        // Born in May, it lies hidden in the grass; its mother comes at dusk to feed it (SDW, „Das Europäische Reh“; Baur et al. 2024).
        id: "reh",
        text: `The fawn has had warm milk and lies down in the tall grass. ${REFRAIN}`,
        picture:
          "A small clearing at dusk with tall soft grass all round. In the middle the tall grass is pressed flat into a round, shallow, empty hollow of flattened green blades, seen a little from above, about a third of the picture's width; nobody lies in it. It is no bird's nest: no straw, no twigs, no woven rim. A tiny round paper lantern hangs on a bent stalk at the right of the hollow. Far behind, at the edge of the trees, the calm doe, small, looks over. No other animal.",
        cast: [],
        dusk: 0.24,
        things: [
          bedtime("reh", {
            flap: "gras",
            over: square(30, 28, 38),
            inside: square(34, 35, 30),
            move: { by: "hinge", edge: "bottom" },
            glow: { x: 20, y: 18, w: 60, h: 80 },
            dark: { x: 30, y: 45, w: 38, h: 32 },
          }),
        ],
      },
      {
        id: "stern",
        text: "A cloud drifts by. And there is the first star.",
        picture:
          "Looking up from a forest clearing: the dark tips of fir trees only along the bottom edge and up both sides, and between them a wide clear evening sky, deep blue above and a last glow of violet below. Exactly in the middle of the sky stands one single star, large, bright and friendly, without a face. No other star, no moon, no cloud, nobody.",
        cast: [],
        dusk: 0.27,
        things: [
          {
            id: "wolke",
            spot: { x: 34, y: 24, w: 32, h: 40 },
            steps: [["slide"], ["slide"]],
            again: 0,
            parts: [{ picture: "wolke", box: square(29, 16, 42), move: { by: "slide", x: 62, y: -8 }, moved: [1] }],
          },
        ],
      },
      {
        // In dry weather a snail draws in and closes its shell with a thin skin (ANL Bayern, „Schnecken“); on a wet night it is up.
        id: "schnecke",
        text: `It hasn't rained, so the snail stays in and shuts the front door. ${REFRAIN}`,
        picture:
          "Seen very close on the forest floor at dusk: one broad flat stone lies across the lower middle of the picture, dry and empty, with soft moss round it and a big mushroom far on the left with a tiny round paper lantern hanging under its cap. Behind it only blurred dark blue-green forest. No animal.",
        cast: [],
        dusk: 0.3,
        things: [
          {
            id: "schnecke",
            spot: { x: 32, y: 32, w: 42, h: 42 },
            steps: [["open"], ["slide", "light"], ["slide"]],
            again: 1,
            lights: [{ box: { x: 18, y: 8, w: 66, h: 88 }, on: [0], dark: { x: 28, y: 26, w: 46, h: 56 } }],
            parts: [
              { picture: "schnecke-wach", box: square(43, 38, 28), move: { by: "slide", x: -42, y: -2, size: 0.4 }, moved: [1] },
              { picture: "schneckenhaus", box: square(31, 27, 34) },
              { picture: "schneckentuer", box: square(45, 47, 14), seen: [1] },
            ],
          },
        ],
      },
      {
        // The bill goes into the back feathers, and the one at the end of the row keeps its outer eye open (Buffalo Bill
        // Center, „How Do Birds Sleep?“; Alaska Science Forum, „Bird brains stay alert while ducks sleep“).
        id: "enten",
        text: `The ducks tuck their bills into their feathers. One keeps one eye open. ${REFRAIN}`,
        picture:
          "The bank of a still forest pond at dusk: across the middle of the picture a low flat grassy bank, empty, with room for three ducks side by side; calm dark blue water in front of it, and dark trees far behind. A tiny round paper lantern hangs on a bent reed far on the right. No animal.",
        cast: [],
        dusk: 0.32,
        things: [
          bedtime("enten", {
            flap: "schilf",
            over: square(28, 24, 44),
            inside: square(32, 28, 36),
            move: { by: "hinge", edge: "bottom" },
            glow: { x: 16, y: 8, w: 68, h: 90 },
            dark: { x: 28, y: 32, w: 44, h: 44 },
          }),
        ],
      },
      {
        id: "teich",
        text: "The pond is very still. The moon is in it, too.",
        picture:
          "A round forest pond at night, seen from its bank, wide and calm: the big soft full moon stands over the dark trees in the upper middle, and its reflection lies in the smooth dark water below. A few first small stars. Nobody is there, no animal.",
        cast: [],
        dusk: 0.34,
        things: [],
      },
      {
        // Sleeps by day in a nest of leaves and gets up in the evening (ANL Bayern, „Igel“).
        id: "igel",
        text: "The hedgehog has slept all day and is just getting up. “Good night, Tapsi,” says the hedgehog.",
        picture:
          "The foot of an old tree at night in soft moonlight: between two thick roots, in the middle of the picture, a small empty hollow lined with dry brown leaves, about a third of the picture's width. Moss and a few small mushrooms left and right. No animal.",
        cast: [],
        dusk: 0.36,
        things: [
          {
            id: "igel",
            spot: square(34, 36, 32),
            steps: [["shut"], ["open"]],
            again: 0,
            parts: [
              { picture: "igel-steht-auf", box: square(37, 38, 26) },
              { picture: "laub", box: square(31, 34, 38), move: { by: "slide", x: 62, y: 18, turn: 16 }, moved: [1] },
            ],
          },
        ],
      },
      {
        // Long-tailed tits sleep in a huddle in a row, and the end places are the cold ones (Hatchwell et al. 2009).
        id: "meisen",
        text: `The little birds sit in a row, close together. It's warm in the middle. ${REFRAIN}`,
        picture:
          "Seen close inside a thick bush at night: one single straight branch runs across the middle of the picture from left to right, empty, dark soft leaves round the edges of the picture, and a tiny round paper lantern hanging from a twig at the top right. No bird, no animal.",
        cast: [],
        dusk: 0.38,
        things: [
          bedtime("meisen", {
            flap: "zweig",
            over: square(25, 17, 40),
            inside: square(27, 26, 34),
            move: { by: "hinge", edge: "top" },
            glow: { x: 16, y: 2, w: 68, h: 90 },
            dark: { x: 25, y: 28, w: 40, h: 40 },
          }),
        ],
      },
      {
        // Each woodpecker sleeps in a hole of its own, partners too (waldwissen.net, „Der Schwarzspecht“; Nyholm).
        id: "specht",
        text: `The woodpecker has a cozy tree hole, just for one. ${REFRAIN}`,
        picture:
          "A smooth grey beech trunk fills the middle of the picture from top to bottom, night forest with a few stars behind it. Exactly in the middle of the trunk is one tall oval tree hole, about a third of the picture's width, seen straight from the front: inside it a plain cosy hollow of warm light-brown wood. The hole is empty: no bird is in it, and there is no door.",
        cast: [],
        dusk: 0.4,
        things: [
          bedtime("specht", {
            flap: "rinde",
            over: square(25, 15, 53),
            inside: square(39.5, 33, 24),
            move: { by: "hinge", edge: "right" },
            glow: { x: 22, y: 12, w: 56, h: 75 },
            dark: { x: 39, y: 24, w: 25, h: 52 },
          }),
        ],
      },
      {
        id: "tragen",
        text: "Now Tapsi yawns, too. Papa carries Tapsi the rest of the way.",
        picture:
          "Seen close in the night forest: Papa carries Tapsi on one arm, Tapsi's head resting on Papa's shoulder, mouth wide open in a big sleepy yawn, eyes closed. In Papa's other paw the lit lantern. Papa smiles down at Tapsi. Stars between the dark treetops.",
        cast: ["tapsi", "papa"],
        from: "familie",
        dusk: 0.4,
        things: [],
      },
      {
        id: "still",
        text: "Now the forest is dark and quiet. The lantern shows the way home.",
        picture:
          "The night forest, wide and dark blue, under a sky full of stars; every little window in the trees is dark now. Papa, seen from behind and small on the path, carries Tapsi on his arm, the one lit lantern in his other paw making a small warm circle of light on the path. Far ahead at the end of the path one tiny yellow window.",
        cast: ["tapsi", "papa"],
        from: "familie",
        dusk: 0.42,
        things: [],
      },
    ],
  },
  {
    id: "daheim",
    title: "At home",
    pages: [
      {
        id: "haus",
        text: "Home! Mama is waiting at the door.",
        picture:
          "A small round-roofed wooden house at the edge of the night forest, seen from the front, its door in the middle wide open with warm light behind it, and to the right of the door one big square window with a cross bar, dark blue curtains open. Mama stands in the open door and waves. Papa with Tapsi on his arm and the lantern in his other paw comes up the path from the left. Stars over the roof.",
        cast: ["tapsi", "papa", "mama"],
        from: "familie",
        dusk: 0.42,
        things: [],
      },
      {
        id: "umarmung",
        text: "Mama hugs Tapsi. Tapsi smells of forest and fresh air.",
        picture:
          "Seen close in the warm hallway of a wooden house: Mama kneels and holds Tapsi in a long, quiet hug, her nose in the fur between Tapsi's ears, both with eyes closed and a soft smile. The lantern stands on the floor beside them, no longer lit. Nobody else.",
        cast: ["tapsi", "mama"],
        from: "familie",
        dusk: 0.42,
        things: [],
      },
      {
        id: "decke",
        text: "Papa pulls the blanket up, all the way to Tapsi's chin.",
        picture:
          "It is late in the evening: the window is shut and dark with stars outside, the bedside lamp is on, and the room lies in its warm dim light. Tapsi in pyjamas lies on the back in the bed, head on the pillow in the upper middle of the picture, both arms along the body, looking up at Papa with sleepy happy eyes. No blanket lies on the bed: all of Tapsi in the pyjamas is seen, and the plain white sheet. Papa sits on the edge of the bed on the right and bends over Tapsi.",
        cast: ["tapsi", "papa"],
        from: "zimmer",
        dusk: 0.42,
        things: [
          {
            id: "decke",
            spot: { x: 33, y: 40, w: 40, h: 45 },
            steps: [["slide"], ["slide"]],
            again: 0,
            parts: [{ picture: "bettdecke", box: square(30.5, 80, 46), move: { by: "slide", x: 0, y: -50 }, moved: [1] }],
          },
        ],
      },
      {
        id: "fenster",
        text: "From the bed, Tapsi can see the forest. All its lights are out.",
        picture:
          "Tapsi in pyjamas lies tucked in under the blanket up to the chin, head turned towards the window, sleepy and content. Outside the window the dark forest stands under many stars, and nothing is lit in it. The bedside lamp gives a small warm light. Nobody else.",
        cast: ["tapsi"],
        from: "zimmer",
        dusk: 0.42,
        things: [],
      },
      {
        id: "licht",
        text: "Only one light is still on: Tapsi's window. Now it goes out, too.",
        picture:
          "The same small house from outside, a little further away, quiet in the dark night forest under a sky full of stars. The camera stands further right than in the reference, so that the one big square window – the one right of the door, with the cross bar and the dark blue curtains, never a window in the door – is seen large, exactly in the middle of the picture, plain warm yellow behind its cross bar, the only bright place in the whole picture. The door is shut, dark and plain, with no window in it, at the left edge of the picture. Nobody is there.",
        cast: [],
        from: "haus",
        dusk: 0.42,
        duskAfter: 0.84,
        things: [
          {
            id: "fenster",
            spot: { x: 52, y: 32, w: 24, h: 34 },
            steps: [["light"], ["light"]],
            again: 0,
            lights: [
              { box: { x: 24, y: 0, w: 76, h: 100 }, on: [0], dark: "all" },
              { box: { x: 48, y: 24, w: 32, h: 48 }, on: [0], dark: { x: 53, y: 35, w: 20, h: 26 }, pane: true },
            ],
            parts: [],
          },
        ],
      },
      {
        id: "dunkel",
        text: "It is dark and soft and warm. Papa stays a little longer.",
        picture:
          "The room in deep blue darkness, every lamp off, a little moonlight on the blanket. Tapsi in pyjamas lies in bed under the blanket with eyes closed. Papa sits on the edge of the bed, one paw resting on the blanket, calm. Everything is still clearly seen.",
        cast: ["tapsi", "papa"],
        from: "zimmer",
        dusk: 0.86,
        things: [],
      },
      {
        id: "draussen",
        text: "Outside, the hedgehog walks through the grass, as quiet as can be.",
        picture:
          "A moonlit forest meadow at night, wide and calm, dark blue: one small friendly hedgehog walks through the grass from left to right, seen from the side, small in the picture. Many stars. Nobody else.",
        cast: [],
        dusk: 0.9,
        things: [],
      },
      {
        id: "ende",
        text: `Good night, Tapsi. Good night, forest. ${REFRAIN.split(". ")[1]}`,
        picture:
          "The same small house from far away, tiny at the bottom of the picture among the dark sleeping trees, door and window dark. Above it, over more than half of the picture, the huge deep-blue night sky full of soft stars, with a thin crescent moon. Nobody is there.",
        cast: [],
        from: "haus",
        dusk: 0.95,
        things: [],
      },
    ],
  },
];

/** Every page in order. */
export const LAST_LIGHT_PAGES: LastLightPage[] = LAST_LIGHT_STORY.flatMap((c) => c.pages);

/** Its paper parts and lights by page, as `FlapPicture` takes them. */
export const LAST_LIGHT_FLAPS: Readonly<Record<string, FlapPage>> = Object.fromEntries(LAST_LIGHT_PAGES.map((page) => [page.id, page]));
