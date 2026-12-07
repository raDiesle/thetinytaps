import type { QueuedPicture } from "@/content/pictureQueue";
import type { SentenceId } from "./content";

// The painted pictures of „Mutmach-Sätze“ (P-01), one per sentence, as the picture queue takes them until they are made
// (`/bild-erzeugen`, in a Claude cloud session: Zscaler blocks Gemini on the Mac). Ten small pictures of one look, so they
// share 1K sheets of Lite, four to a sheet (all with the same references). In each the child does the thing and the
// grown-up is beside it, helping (root CLAUDE.md, the mascots): the little bear of the book „Gefühle“ with his family,
// or the fox child with its family. Nothing floats up (no hearts, no stars), and no words are in the pictures – the
// sentence stands under each. Plain data, no picture imports. A made picture goes on `MADE`, so it leaves the queue.

const DIR = "src/games/encourage/bilder";

/** Where a sentence's picture lies. */
export const pictureFile = (id: SentenceId) => `${DIR}/${id}.webp`;

/** The little bear of „Gefühle“ and the fox family of the shelf's wall, so the families look as everywhere else. */
const REFS = ["src/games/feelings/bilder/baer-sad-gut.webp", "src/components/bilder/buch-fuechse.webp"];

/** What every picture shares. */
const SHARED =
  "A small square-ish picture for a poster of encouraging sentences for small children, one warm everyday moment between a grown-up and a small child. The little bear is the cub of the first reference picture, in his light-blue T-shirt and dark blue-purple trousers; the fox child and its parents look like the fox family of the second reference picture, all in clothes. Only ONE child in the picture and only the grown-up named. The child does the thing and the grown-up is close beside it, kind and calm. Simple, calm background with only what the moment needs. Nothing floats in the air: no hearts, stars, sparkles, tears flying or symbols.";

/** Each picture's own moment. */
const MOMENTS: Record<SentenceId, string> = {
  love: "On a cosy sofa Mama Bear, in a soft green cardigan, holds the little bear on her lap in a big hug; both smile with their eyes softly closed, a knitted blanket over their knees.",
  glad: "In the morning sunlight at the open front door, Papa Fox in a mustard sweater kneels with his arms wide open and the fox child, in pyjamas, runs into them, both laughing.",
  cry: "Mama Bear kneels on a park path and holds the crying little bear close in her arms; one tear on his cheek, a dropped ice-cream cone lying on the ground beside them; her face calm and warm.",
  angry:
    "The little bear stamps one foot on the floor with clenched fists and an angry face with red cheeks, a toy tower knocked over behind him; Papa Bear, in a checked shirt, crouches beside him calmly and holds out a big soft cushion for him to punch.",
  try: "At a low table the fox child pours water from a small jug into a cup with great care, tongue out in concentration, a few drops spilled on the table; Mama Fox, in a blue dress, sits beside it and watches warmly.",
  mistakes:
    "On a rug Papa Fox and the fox child kneel and build a tower of colourful wooden blocks up again; the fallen blocks of the first tower still lie scattered around them; both smile.",
  courage:
    "At the shallow edge of a children's pool the fox child, in a swimsuit, holds Papa Fox's hand and dips just one toe into the water, a little unsure but trying; Papa Fox, in swim shorts, stands in the shallow water and smiles encouragingly.",
  body: "On the sofa Grandma Bear, in a lilac cardigan and round glasses, has just been tickling the little bear; he holds up one flat paw in a clear „stop“ sign, and Grandma Bear lifts both her paws away and nods kindly.",
  help: "In a playroom the little bear stands under a high shelf with a toy car on top that he can't reach; he tugs Papa Bear's sleeve and points up at it, and Papa Bear, in a checked shirt, bends down to listen, smiling.",
  team: "Mama Fox and the fox child carry a big laundry basket full of clothes together through a sunny garden, each holding one handle, smiling at each other.",
};

/** The order of the pictures, as on the poster. */
const ORDER: SentenceId[] = ["love", "glad", "cry", "angry", "try", "mistakes", "courage", "body", "help", "team"];

/** The pictures made; the prompts stay here, so a picture can be made again from them. */
const MADE = new Set<SentenceId>(["love", "glad", "cry", "angry", "try", "mistakes", "courage", "body", "help", "team"]);

/** The ten pictures while they are not made. */
export const ENCOURAGE_PICTURE_QUEUE: QueuedPicture[] = ORDER.filter((id) => !MADE.has(id)).map((id) => ({
  id: `mutmach-${id}`,
  file: pictureFile(id),
  use: `Mutmach-Sätze (P-01): das Bild zum Satz „${id}“ auf dem Poster`,
  prompt: `${SHARED} ${MOMENTS[id]}`,
  aspect: "4:3",
  size: "600x450",
  quality: 72,
  ref: REFS,
  after:
    "Look at it in the dev server (`/mutmach-saetze/`, tap its tile): one child only, the grown-up named, nothing floating, every fox and bear in clothes. Once all ten are made, take `unfinished` off „Mutmach-Sätze“ in `src/content/games.ts` only after the user checked the title in the trade mark registers (P-06), then `bun run previews /gefuehle/`.",
  date: "2026-12-07",
}));
