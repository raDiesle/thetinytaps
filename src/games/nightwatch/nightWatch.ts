import type { StoryChapter } from "@/components/ChapterBook";
import { type FlapBox, type FlapPage, type FlapThing, square } from "@/lib/flaps";

// „Who Is Awake at Night?“ (idea Q-05, December 2026): a good-night flap story (src/components/FLAP-STORIES.md).
//
// Story sheet
// - Idea: a child going to bed wonders whether the whole world sleeps. It does not: behind the bright windows a few
//   people are awake and look after the night, so the child can rest. Told gently – never „go to sleep“, never a must.
// - Cast: Bruno, the little bear of „Sleep Tight“ and Kita-Start, and Mama Bear; Papa Bear on the last flap. The night's
//   workers are foxes and bears in their roles: the baker (a fox woman), the bus driver (a bear man) and his passenger (an
//   old fox), the nurse (a fox man) and a little bear girl in the children's hospital, the captain of a small boat (a bear).
// - Place: Bruno's room in the bears' home, its window looking out over a little harbor town by the sea.
// - Season and time: a clear evening, late; from dusk to the dark of night.
// - Goal: to find out who is awake while Bruno sleeps.
// - Refrain (the same on every station, in every language): „Someone is awake. All is well.“ – a night watchman's call.
// - Stations, each behind a bright window or gate, opened, looked at and quietly shut again:
//   - the bakery (a shutter on a hinge): the baker kneads dough that rests all night for the morning rolls – bakers
//     make their dough the day before and let it rest and rise for a long time (Deutsche Handwerks Zeitung, see
//     CLAUDE.md);
//   - the night bus (its door on a hinge): the driver brings the last passengers home;
//   - the children's hospital (a curtain sliding aside): the nurse on the night shift tucks a little one in – nothing
//     about illness or pain;
//   - the lighthouse (a boat sliding into the harbor): its light shines all night and the boat finds its way home;
//     no keeper is named, since lighthouses run by themselves today (National Park Service, see CLAUDE.md);
//   - the depot (a gate tilting up): the garbage truck rests too and drives out early tomorrow – no refrain here, the
//     town is getting sleepy;
//   - Bruno's own door (on a hinge, the last flap): Papa Bear sits in the hall and reads.
// - Darkening: the paper darkens a little with every page while Bruno looks out; when Mama Bear switches off the lamp the
//   room goes dark (`duskAfter`), and the last pages are printed in light ink on dark paper.
// - Ending: Mama Bear hums, the town's little lights glow far away, „Good night, Bruno. Mama and Papa are close.“
// - It differs from „The Last Light in the Forest“ in cast (the bears), place (a town by the sea), its flaps (shutter,
//   bus door, curtain, boat, gate), its movement (looking out rather than walking home) and its refrain.
//
// English first (root CLAUDE.md), translated into every app language (`<language>.ts`); its pictures come from Gemini
// (`nightWatchPictures.ts`). Plain data: no picture imports.

/** Who is in a page's painted picture (beside what the paper parts show). */
export type Cast = "bruno" | "mamaBaer" | "papaBaer" | "baker" | "driver" | "passenger" | "nurse" | "little";

/** One page: what is read under it, what its painted picture shows, and the paper parts and lights on it. */
export interface NightWatchPage extends FlapPage {
  /** Unique in the story, also the picture's file name (`bilder/wach-<id>.webp`). */
  id: string;
  /** What is read aloud, English, present tense, short. It tells the page by itself: nobody has to tap to follow. */
  text: string;
  /** The painted picture, for its prompt: the place without the paper parts, which lie on it. */
  picture: string;
  cast: readonly Cast[];
  /** The picture it is drawn from: Bruno's room of „Sleep Tight“, or the town as page „zeigen“ shows it through the window. */
  from?: "zimmer" | "stadt";
  /** The time of day and light, said in its prompt: a picture drawn from another keeps that one's light otherwise. */
  light: "evening" | "late" | "night";
}

/** The sentence that comes back on every page where someone is awake and looks after the night. */
export const REFRAIN = "Someone is awake. All is well.";

/** A shutter, gate or door that opens on a tap and shuts on the next, with what is behind it painted on the page. */
const peek = (id: string, picture: string, box: FlapBox, edge: "left" | "right" | "top", turn?: number): FlapThing => ({
  id,
  spot: box,
  steps: [["shut"], ["open"]],
  again: 0,
  parts: [{ picture, box, move: turn ? { by: "hinge", edge, turn } : { by: "hinge", edge }, moved: [1] }],
});

/** The story, in three parts: at the window, who is awake in the town, good night. */
export const NIGHT_WATCH_STORY: (StoryChapter & { pages: NightWatchPage[] })[] = [
  {
    id: "fenster",
    title: "At the window",
    pages: [
      {
        id: "abend",
        text: "Evening comes to the little town by the sea. Bruno is in his pajamas.",
        picture:
          "Bruno's room as in the reference, from the same place. Bruno in pajamas stands on the round red rug and stretches his arms up, happy. Mama Bear stands beside him and holds out his pillow with the little blue boats. The window with the yellow curtains is open wide; outside it the sky is soft violet and peach, and below it a few roofs of a little town.",
        cast: ["bruno", "mamaBaer"],
        from: "zimmer",
        light: "evening",
        dusk: 0,
        things: [],
      },
      {
        id: "frage",
        text: "Bruno looks out of the window. “Is everyone asleep now?” he asks.",
        picture:
          "Seen close at the window of Bruno's room, from the side: Bruno in pajamas kneels on a little wooden stool at the window sill, his paws on the sill, and looks out with big curious eyes. Mama Bear stands beside him, one paw on his back. The yellow curtains are drawn aside. Outside, under a deep blue evening sky, the roofs of a little town go down to the sea.",
        cast: ["bruno", "mamaBaer"],
        from: "zimmer",
        light: "late",
        dusk: 0.03,
        things: [],
      },
      {
        id: "zeigen",
        text: "“Not everyone,” says Mama Bear. “Look at the bright windows. Who is awake?”",
        picture:
          "Seen from behind Bruno and Mama Bear, who stand small at the bottom left inside the window, Bruno in pajamas on the little stool and Mama Bear pointing out with one paw: a wide view over a little harbor town in the late evening, under a deep blue sky with the first stars. Houses with pointed roofs go down a hill to a small harbor with a few boats. Most windows are dark; a few are warm yellow – the bakery at the corner with one big square window, the children's hospital, a long low depot with a big gate. A street winds down between the houses, and far out on a rock at the sea stands a white lighthouse with a red top.",
        cast: ["bruno", "mamaBaer"],
        from: "zimmer",
        light: "late",
        dusk: 0.06,
        things: [],
      },
    ],
  },
  {
    id: "stadt",
    title: "Who is awake?",
    pages: [
      {
        // Bakers prepare the dough the day before and let it rest and rise for a long time (Deutsche Handwerks Zeitung).
        id: "baeckerei",
        text: `The baker kneads soft dough. It rests all night for the morning rolls. ${REFRAIN}`,
        picture:
          "The bakery at the corner from the street, seen straight from the front, a cosy old house front with a little striped awning. Exactly in the middle of the picture is one big square window, about a third of the picture's width, open, without glass bars: through it we see into the warm lit bakery, where the baker stands at a wooden table dusted with flour and kneads a big round soft dough with both paws, smiling, a few bowls and a tray of shaped rolls beside her, the oven glowing softly behind. The quiet street in front is empty.",
        cast: ["baker"],
        from: "stadt",
        light: "late",
        dusk: 0.09,
        things: [
          { ...peek("laden", "fensterladen", { x: 21.4, y: 37.8, w: 32.5, h: 34.6 }, "left"), lights: [{ box: { x: 14, y: 24, w: 48, h: 62 }, on: [0, 1] }] },
        ],
      },
      {
        id: "strasse",
        text: "Down the quiet street come two round lights, slowly, slowly.",
        picture:
          "A quiet street of the little town winding down between the houses, seen from the top of the hill; the houses' windows are dark, only the street lamps glow softly. In the middle of the picture, halfway down the street and plain to see, comes the friendly blue bus towards us, its two round headlights shining warm yellow like two big bright eyes with soft beams of light on the cobbles before it – the two headlights are the brightest thing in the picture. Nobody on the street.",
        cast: [],
        from: "stadt",
        light: "late",
        dusk: 0.12,
        things: [],
      },
      {
        id: "bus",
        text: `The night bus stops. The driver brings everyone home. ${REFRAIN}`,
        picture:
          "A friendly round blue night bus stands at a little bus stop with a lamp, seen from the side, big in the picture, its lit windows warm yellow. Its door in the middle of its side, exactly in the middle of the picture, is wide open, the doorway empty of any door leaf: through it we see the lit inside of the bus with its steps, and the passenger coming down the steps with a little bag, smiling and sleepy. Through the front window the driver sits at the big wheel and waves.",
        cast: ["driver", "passenger"],
        from: "stadt",
        light: "late",
        dusk: 0.15,
        things: [peek("bus", "bustuer", { x: 46.8, y: 42.8, w: 13.6, h: 38.3 }, "left", -80)],
      },
      {
        id: "weiter",
        text: "The bus drives on. Its lights get smaller and smaller.",
        picture:
          "The same street from behind: the night bus drives away down the hill towards the harbor, small, its two red back lights glowing. At the bus stop under the lamp the passenger with the little bag walks to a house whose door stands open with warm light. Everything is calm.",
        cast: ["passenger"],
        from: "stadt",
        light: "late",
        dusk: 0.18,
        things: [],
      },
      {
        id: "mond",
        text: "The moon is over the roofs. The town is very quiet.",
        picture:
          "The roofs and chimneys of the little town seen from above, quiet in the night, the windows dark but for a few small warm ones. A big friendly round moon hangs over the roofs, the sky full of soft stars. Nobody is in the picture.",
        cast: [],
        from: "stadt",
        light: "night",
        dusk: 0.21,
        things: [],
      },
      {
        id: "krankenhaus",
        text: `In the children's hospital, the nurse tucks a little one in. ${REFRAIN}`,
        picture:
          "The children's hospital from outside, a friendly house painted pale yellow with a round roof and a big flower box. Exactly in the middle of the picture is one big square window, about a third of the picture's width, without glass bars: through it we see a cosy little room in soft lamplight, with pictures of fish on the wall. The little one lies in a small white bed with a plush lamb, smiling and sleepy, and the nurse bends over the bed and pulls the soft blanket up to her chin. Nothing medical in the room: no machines, no tubes, no plasters.",
        cast: ["nurse", "little"],
        from: "stadt",
        light: "night",
        dusk: 0.24,
        things: [
          {
            id: "gardine",
            spot: square(32.3, 34.6, 35.7),
            steps: [["slide"], ["slide"]],
            again: 0,
            lights: [{ box: { x: 26, y: 27, w: 48, h: 62 }, on: [0, 1] }],
            parts: [{ picture: "gardine", box: square(32.3, 34.6, 35.7), move: { by: "slide", x: 90, y: 0 }, moved: [1] }],
          },
        ],
      },
      {
        id: "meer",
        text: "Far out by the sea, a big light goes round and round.",
        picture:
          "Bruno and Mama Bear at the window of Bruno's room, seen from behind and small at the bottom left, Bruno in pajamas on the little stool, and looking far out over the dark roofs to the sea: there, on a rock, the white lighthouse with its red top sends a long soft beam of light across the water. Night sky with stars.",
        cast: ["bruno", "mamaBaer"],
        from: "zimmer",
        light: "night",
        dusk: 0.27,
        things: [],
      },
      {
        // Lighthouses shine through every night; in the United States all but one run by themselves today (National Park Service).
        id: "leuchtturm",
        text: `The lighthouse shines all night. The captain sees it and steers home. ${REFRAIN}`,
        picture:
          "The sea at night under stars, seen wide from the shore. At the left a white lighthouse with a red top stands on dark rocks, tall, its lamp room at the top, not lit: plain pale glass, no beam, no glow. At the right a small harbor with a stone pier, a lamp on a post and a few small boats tied up, the water calm. The open sea in the lower middle of the picture is empty: no boat, no ship on it.",
        cast: [],
        from: "stadt",
        light: "night",
        dusk: 0.3,
        things: [
          {
            id: "boot",
            spot: { x: 31.7, y: 38.9, w: 15, h: 20 },
            steps: [["slide"], ["slide"]],
            again: 0,
            lights: [{ box: { x: 5, y: 5, w: 24, h: 32 }, on: [0, 1] }],
            parts: [{ picture: "boot", box: { x: 31.7, y: 38.9, w: 15, h: 20 }, move: { by: "slide", x: 122, y: 130.6, size: 1.1 }, moved: [1] }],
          },
        ],
      },
      {
        id: "gaehnen",
        text: "Bruno yawns a big bear yawn. Mama Bear strokes his ears.",
        picture:
          "Seen close at the window of Bruno's room: Bruno in pajamas sits on the little stool and yawns a big bear yawn, paws stretched up, eyes squeezed shut. Mama Bear stands behind him and gently strokes his round ears. Behind the window the dark night with stars and a few small warm lights of the town.",
        cast: ["bruno", "mamaBaer"],
        from: "zimmer",
        light: "night",
        dusk: 0.33,
        things: [],
      },
      {
        id: "muell",
        text: "Behind the big gate, the garbage truck rests, too. Early tomorrow it drives out again.",
        picture:
          "A long low depot building at the edge of the town at night, seen straight from the front, a small lamp over its gate. Exactly in the middle of the picture is one big square gateway, open, about a third of the picture's width, without any gate leaf: inside, in a dim quiet hall, a friendly green garbage truck stands parked, its lights off, as if it were asleep. Nobody is there.",
        cast: [],
        from: "stadt",
        light: "night",
        dusk: 0.36,
        things: [peek("tor", "garagentor", square(34, 42.2, 31.8), "top", 80)],
      },
    ],
  },
  {
    id: "daheim",
    title: "Good night, Bruno",
    pages: [
      {
        id: "schauen",
        text: "“So many are awake,” says Mama Bear. “They look after the night. You can rest.”",
        picture:
          "Bruno's room as in the reference, from the same place. Bruno in pajamas climbs into his low bed, the green blanket pulled back. Mama Bear sits on the edge of the bed, smiles and holds the blanket for him. The yellow curtains are half drawn; behind them the night with stars.",
        cast: ["bruno", "mamaBaer"],
        from: "zimmer",
        light: "night",
        dusk: 0.38,
        things: [],
      },
      {
        id: "lampe",
        text: "Bruno snuggles into bed. Mama Bear switches off the lamp.",
        picture:
          "Bruno's room as in the reference, from the same place, the curtains drawn. Bruno in pajamas lies in his bed under the green blanket up to his chin, his head on the pillow with the little blue boats, smiling sleepily. Mama Bear sits on the edge of the bed, one paw on the lamp on the bedside table. The lamp is not lit: plain pale shade, no glow, no light falling from it on anything.",
        cast: ["bruno", "mamaBaer"],
        from: "zimmer",
        light: "night",
        dusk: 0.4,
        duskAfter: 0.8,
        things: [
          {
            id: "lampe",
            spot: { x: 32, y: 37, w: 12, h: 18 },
            steps: [["light"], ["light"]],
            again: 0,
            lights: [{ box: { x: 18.2, y: 19, w: 40, h: 53.3 }, on: [0], dark: "all" }],
            parts: [],
          },
        ],
      },
      {
        id: "tuer",
        text: `Outside the door, Papa Bear sits in the hall and reads. ${REFRAIN}`,
        picture:
          "Bruno's room at night seen from beside the bed, looking towards the room's door in the right part of the room, which the reference does not show: a plain wooden door. Bruno in pajamas lies in his bed in the lower left, under the green blanket, eyes half shut and smiling. The room is in dark blue moonlight, the lamp off. Exactly where the door is, the doorway is an empty opening in the wall with only its plain frame: no door leaf in it or beside it, neither open nor shut, nothing swung into the room – the door is not in this picture at all. Through the opening we see the warm lit hall, where Papa Bear sits on a chair in the middle of the opening, a little back from it, with a book on his knees, reading, calm. Mama Bear is not in this picture.",
        cast: ["bruno", "papaBaer"],
        from: "zimmer",
        light: "night",
        dusk: 0.82,
        things: [
          { ...peek("tuer", "zimmertuer", { x: 67.2, y: 8.9, w: 27.2, h: 63.3 }, "left", 105), lights: [{ box: { x: 62, y: 59, w: 37, h: 30 }, on: [0, 1] }] },
        ],
      },
      {
        id: "dunkel",
        text: "It is dark and soft and warm. Mama Bear hums a quiet song.",
        picture:
          "Bruno's room in deep blue darkness, the lamp off, a little moonlight on the green blanket. Bruno in pajamas lies in bed with his eyes closed, smiling. Mama Bear sits on the edge of the bed, one paw on the blanket, and hums with her eyes half shut. Everything is still clearly seen.",
        cast: ["bruno", "mamaBaer"],
        from: "zimmer",
        light: "night",
        dusk: 0.86,
        things: [],
      },
      {
        id: "draussen",
        text: "Out in the town, the little lights glow softly in the night.",
        picture:
          "The little harbor town at night seen from far, dark blue and calm under a sky full of stars and the moon: only a few small warm windows glow here and there – the bakery, the hospital, the depot – and far out the lighthouse sends its soft beam over the sea. Nobody is in the picture.",
        cast: [],
        from: "stadt",
        light: "night",
        dusk: 0.9,
        things: [],
      },
      {
        id: "ende",
        text: "Good night, Bruno. Mama and Papa are close. All is well.",
        picture:
          "Bruno's room in deep blue night, seen close at the bed: Bruno in pajamas sleeps under the green blanket, his head on the pillow with the little blue boats, a tiny smile. The door at the right stands open a crack, and a thin line of warm light from the hall falls across the floor. Nobody else is in the picture.",
        cast: ["bruno"],
        from: "zimmer",
        light: "night",
        dusk: 0.95,
        things: [],
      },
    ],
  },
];

/** Every page in reading order. */
export const NIGHT_WATCH_PAGES = NIGHT_WATCH_STORY.flatMap((c) => c.pages);

/** Each page's things to tap, by page id, as the flap book reads them. */
export const NIGHT_WATCH_FLAPS: Readonly<Record<string, FlapPage>> = Object.fromEntries(NIGHT_WATCH_PAGES.map((page) => [page.id, page]));
