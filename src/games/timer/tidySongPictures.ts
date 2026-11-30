import type { QueuedPicture } from "@/content/pictureQueue";
import { PAINTED_PARTS, PLACE_IDS, type PlaceId } from "./tidyPainted";

// The painted parts of the Tidy-Up Song's room (H-135 with H-119), as the picture queue takes them until they are made
// (`/bild-erzeugen`, in a Claude cloud session: Zscaler blocks Gemini on the Mac). The room is one painted backdrop,
// empty along its wall; the five places, the box's lid, the doll's blanket and the twenty toys are cut-outs laid over it
// as layers of their own (`tidyRoom.tsx`), so each toy can hop into its place and a phone only moves small layers. All
// were made on 30 November 2026 (the box and the garage a second time: the first box came with its lid painted on, the
// first garage with cars in it – their prompts below say so now). Plain data, no picture imports. A made picture goes
// on `MADE`, so it leaves the queue; the prompts stay, so a picture can be made again from them.

const DIR = "src/games/timer/bilder/aufraeumlied";

/** Where a painted part lies. */
const file = (name: string) => `${DIR}/${name}.webp`;

/** What every cut-out shares: one room's things, seen from the front at a small child's eye height. */
const THING =
  "One single object of a cosy children's room, seen straight from the front at a small child's eye height, standing upright and whole, centred with a little empty room on every side. Nothing else in the picture: no floor, no wall, no shadow on the ground, no people, no animals, no toys unless named.";

/** The five places along the wall, each painted empty (the toys come as cut-outs of their own). */
const PLACES: Record<PlaceId, string> = {
  box: "An open toy chest WITHOUT ANY LID: a wide, low wooden box painted bright red with a big yellow star on its front, its open top seen a little from above so its dark empty inside shows as a band along its back rim. There is no lid at all – nothing stands up behind the box, its back rim is the top edge of the picture of it. Empty.",
  basket:
    "A round woven wicker laundry-style basket for balls, light honey brown, a little wider at the top than at the bottom, its open top seen a little from above as a dark oval. Empty.",
  bed: "A doll's bed of light pink painted wood: a taller headboard on the left, a lower footboard on the right, a white pillow at the head end, and a frilled light-pink valance hanging from the mattress all the way down to the floor, so nothing under the bed can be seen. No blanket, no doll, nothing lying on it.",
  garage:
    "A toy garage of two floors one above the other, light blue painted wood with a red pointed roof, each floor an open bay. COMPLETELY EMPTY: no cars, no vehicles, nothing standing in either floor – only the bare painted floors and back walls.",
  shelf:
    "A tall narrow open bookshelf of light wood with two shelf boards, the top board at a third of its height and the second at two thirds, every board empty.",
};

/** The covers that close two places at their end. */
const COVERS: { name: string; prompt: string }[] = [
  {
    name: "deckel",
    prompt:
      "The flat lid of a toy chest seen straight from the front: a thick, wide red wooden plank with rounded corners and a yellow star painted in its middle, lying flat, seen edge on so it is about four times as wide as it is high.",
  },
  {
    name: "bettdecke",
    prompt:
      "A small light-blue doll's blanket with white dots, folded softly along its top edge, as it lies pulled up over a doll's bed, seen straight from the front: wide and low.",
  },
];

/** The four toys of each place, in the order they hop in. */
const TOYS: Record<PlaceId, string[]> = {
  box: [
    "a red wooden toy block with a yellow star on it",
    "a stacking toy of rainbow-coloured rings on a wooden peg",
    "a red and yellow spinning top",
    "a small toy drum with a white top",
  ],
  basket: ["a red and white beach ball", "a small blue rubber ball with white dots", "a green soft ball with yellow stripes", "an orange bouncy ball"],
  bed: ["a small brown teddy bear toy", "a yellow plush duck toy", "a grey plush bunny toy with long ears", "a light-blue plush elephant toy"],
  garage: ["a small red toy car", "a small red toy fire engine with a ladder", "a small green toy tractor", "a small yellow toy bus"],
  shelf: [
    "a picture book standing upright with a sun on its cover",
    "a picture book standing upright with a moon on its cover",
    "a picture book standing upright with a fish on its cover",
    "a picture book standing upright with a flower on its cover",
  ],
};

/** What every toy shares. */
const TOY =
  "One small toy of a children's room, seen from the front and a little from above, whole and centred with a little empty room on every side, nothing else in the picture, no shadow on the ground:";

/** The pictures made so far (all of them, 30 November 2026); the prompts stay here, so a picture can be made again from them. */
const MADE = new Set<string>(PAINTED_PARTS.map((name) => `aufraeumlied-${name}`));

/** What is left once every part is there, written on each entry so whichever comes last finishes it. */
const AFTER =
  "Once every part of `bilder/aufraeumlied/` is there (`PAINTED_PARTS` in `tidyPainted.ts`): trim each cut-out to its object with no empty margin, so it fills its layer (`object-fit: contain`), then look at `/timer/tidysong5/?sekunden=60` and `/timer/tidysong10/?sekunden=60` in the dev server at 844×390 and 1024×768: each place's rim must lie where `PLACES` in `tidyRoom.tsx` puts its `front` (the toys sink in behind it), the toys sit inside their places' slots, the lid lies on the box and the blanket on the bed – move `front`, `slots` or the covers' sizes there if not. Take the stand-ins out of `tidyRoom.tsx` (`PlaceStandIn`, `STAND_IN`, the drawn backdrop and covers) once the built site no longer needs them. Then, if the song is made too (`TIDY_SONG_MADE`), the two cards are published: mark it in the Timer's `CLAUDE.md`, in H-119 and H-135, and name the Tidy-Up Song in the Timer's search texts (`seo.ts` and `seo.<lang>.ts`) in all seven languages.";

const DATE = "2026-11-30";

/** Every painted part of the room while it is not made: the backdrop, then the places with their covers, then the toys. */
export const TIDY_SONG_PICTURE_QUEUE: QueuedPicture[] = [
  {
    id: "aufraeumlied-zimmer",
    file: file("zimmer"),
    use: "Timer, Aufräumlied: das leere Kinderzimmer als Hintergrund – Wand mit Fenster, Holzboden mit grünem Teppich, nichts an der Wand (die Plätze und Spielsachen kommen einzeln darüber)",
    prompt:
      "An empty, cosy children's room seen straight from the front at a small child's eye height, as the backdrop of a picture: a warm cream wall with soft vertical stripes taking the upper 62 % of the picture, a big wooden window with four panes and a light-blue sky in the upper middle of the wall, a white skirting board where the wall meets the floor, and a warm honey wooden floor below with a big soft green rug lying across its middle. The whole length of the wall above the skirting board and the rug stay empty: no furniture, no toys, no shelves, no pictures on the wall, no people, no animals – the things of the room are added later. Calm, even daylight.",
    aspect: "16:9",
    size: "1280x720",
    quality: 72,
    after: AFTER,
    date: DATE,
  },
  ...PLACE_IDS.map((id) => ({
    id: `aufraeumlied-platz-${id}`,
    file: file(`platz-${id}`),
    use: `Timer, Aufräumlied: der Platz „${{ box: "Spielzeugkiste", basket: "Ballkorb", bed: "Puppenbett", garage: "Spielzeuggarage", shelf: "Bücherregal" }[id]}“, leer, freigestellt`,
    prompt: `${THING} ${PLACES[id]}`,
    aspect: "1:1",
    size: "512",
    transparent: true,
    after: AFTER,
    date: DATE,
  })),
  ...COVERS.map(({ name, prompt }) => ({
    id: `aufraeumlied-${name}`,
    file: file(name),
    use: `Timer, Aufräumlied: ${name === "deckel" ? "der Deckel der Spielzeugkiste, der am Ende zuklappt" : "die Decke, die am Ende übers Puppenbett gezogen wird"}, freigestellt`,
    prompt: `${THING} ${prompt}`,
    aspect: "1:1",
    size: "512",
    transparent: true,
    after: AFTER,
    date: DATE,
  })),
  ...PLACE_IDS.flatMap((id) =>
    TOYS[id].map((toy, n) => ({
      id: `aufraeumlied-spielzeug-${id}-${n}`,
      file: file(`spielzeug-${id}-${n}`),
      use: `Timer, Aufräumlied: Spielzeug ${n + 1} von 4 für „${id}“ (${toy}), freigestellt`,
      prompt: `${TOY} ${toy}.`,
      aspect: "1:1",
      size: "256",
      transparent: true,
      after: AFTER,
      date: DATE,
    })),
  ),
].filter((p) => !MADE.has(p.id));
