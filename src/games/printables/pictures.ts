import type { QueuedPicture } from "@/content/pictureQueue";
import { OWN_PICTURES, type OwnPicture } from "./sheets";

// The new painted pictures of „Sprüche & Karten“ (P-02, P-04, P-13, P-14, P-15), as the picture queue takes them until
// they are made (`/bild-erzeugen`, in a Claude cloud session: Zscaler blocks Gemini on the Mac). Everything that already
// has a picture elsewhere takes that one (the poster's ten, Gefühle's faces, needs and comfort, Kita-Start's day), so
// these are only the moments no game paints yet. Small pictures of one look, four to a 1K sheet of Lite, with the same
// references as the poster „Mutmach-Sätze“, so cards from both look alike in one jar. Plain data, no picture imports. A
// made picture goes on `MADE`, so it leaves the queue.

const DIR = "src/games/printables/bilder";

/** Where a picture lies. */
export const pictureFile = (id: OwnPicture) => `${DIR}/${id}.webp`;

/** The little bear of „Gefühle“ and the fox family of the shelf's wall, as on the poster. */
const REFS = ["src/games/feelings/bilder/baer-sad-gut.webp", "src/components/bilder/buch-fuechse.webp"];

/** A grown-up and one child: the encouraging sentences, the I-sentences, the comfort a grown-up gives. */
const WITH_GROWN_UP =
  "A small square-ish picture for printed cards of encouraging sentences for small children, one warm everyday moment between a grown-up and a small child. The little bear is the cub of the first reference picture, in his light-blue T-shirt and dark blue-purple trousers; the fox child and its parents look like the fox family of the second reference picture, all in clothes. Only ONE child in the picture and only the grown-up named. The child does the thing and the grown-up is close beside it, kind and calm. Simple, calm background with only what the moment needs. Nothing floats in the air: no hearts, stars, sparkles, tears flying or symbols. No words or letters anywhere.";

/** Two children, the fox child and the little bear: making up, comforting a friend, taking turns. */
const TWO_CHILDREN =
  "A small square-ish picture for printed cards about getting along for small children, one warm everyday moment between two small children: the little bear, the cub of the first reference picture in his light-blue T-shirt and dark blue-purple trousers, and the fox child of the second reference picture in its clothes. Only these TWO children, no grown-up unless named. Kind faces, simple calm background with only what the moment needs. Nothing floats in the air: no hearts, stars, sparkles or symbols. No words or letters anywhere.";

/** Each picture's own moment, and which of the two looks it shares. */
const MOMENTS: Record<OwnPicture, { look: "grown-up" | "two"; moment: string }> = {
  "love-angry": {
    look: "grown-up",
    moment:
      "The little bear sits on the kitchen floor with crossed arms and a cross face after spilling his juice; Mama Bear, in a soft green cardigan, sits down beside him on the floor and puts one arm gently round him, calm and loving.",
  },
  with: {
    look: "grown-up",
    moment:
      "Papa Fox in a mustard sweater and the fox child lie side by side on their bellies on a meadow, chins in their paws, both watching a snail on a leaf; quiet, happy time together.",
  },
  matter: {
    look: "grown-up",
    moment:
      "The fox child holds up a crayon drawing and talks eagerly; Mama Fox, in a blue dress, kneels at its eye height and listens with full attention, her phone lying face down on the table behind her.",
  },
  "as-you-are": {
    look: "grown-up",
    moment:
      "The little bear stands in front of a mirror in odd socks, a superhero cape and a sun hat he chose himself; Papa Bear, in a checked shirt, stands behind him with his paws on his shoulders, both smiling into the mirror.",
  },
  "only-one": {
    look: "grown-up",
    moment:
      "Grandma Bear, in a lilac cardigan and round glasses, and the little bear press their paws into soft clay side by side, making paw prints; she points at his small print with delight.",
  },
  ideas: {
    look: "grown-up",
    moment:
      "The fox child has built a wobbly cardboard-box rocket with a colander as a helmet and shows it proudly; Papa Fox, in a mustard sweater, sits cross-legged and looks at it with real interest, chin in his paw.",
  },
  scared: {
    look: "grown-up",
    moment:
      "At night in a dim bedroom with a small night light, the little bear sits up in bed and holds his blanket tight, a little scared of the shadow of a coat on the door; Mama Bear sits on the edge of the bed and holds his paw, calm.",
  },
  "come-go": {
    look: "grown-up",
    moment:
      "The fox child sits on Mama Fox's lap on a garden bench, its face still a bit sad but calmer, wiping its eyes; Mama Fox, in a blue dress, gently strokes its back; a small rain cloud is far away and the sun comes out behind it.",
  },
  "comfort-you": {
    look: "grown-up",
    moment:
      "The little bear has bumped his knee on the playground and sits on the ground; Papa Bear, in a checked shirt, kneels beside him and gently holds the knee with both paws, the little bear leaning against his arm.",
  },
  practice: {
    look: "grown-up",
    moment:
      "The fox child sits on a low step and tries to close the zip of its jacket, concentrating hard; Mama Fox, in a blue dress, crouches in front of it and waits patiently with her paws on her knees.",
  },
  "not-yet": {
    look: "grown-up",
    moment:
      "The little bear stands on tiptoe trying to reach a door handle that is still a bit too high; Papa Bear, in a checked shirt, kneels beside him and holds up a small sturdy step stool for him.",
  },
  steps: {
    look: "grown-up",
    moment:
      "The fox child climbs the first rungs of a small playground ladder, one paw after the other; Papa Fox, in a mustard sweater, stands right behind it with his arms ready to catch, smiling.",
  },
  time: {
    look: "grown-up",
    moment:
      "The little bear puts on his own shoes in the hallway, slowly, the laces in his paws; Grandma Bear, in a lilac cardigan and round glasses, sits on a little bench beside him and waits calmly, a cup of tea in her paws.",
  },
  rebuild: {
    look: "grown-up",
    moment:
      "On a sandy beach the fox child and Mama Fox, in a blue dress, build a sand castle up again after a wave has washed half of it away; both pat the sand with their paws, smiling.",
  },
  again: {
    look: "grown-up",
    moment:
      "The little bear tries to throw a soft ball into a toy basket; one ball lies beside the basket, and he lifts the next to try again; Papa Bear, in a checked shirt, crouches beside him and cheers him on with a smile.",
  },
  watch: {
    look: "grown-up",
    moment:
      "At the edge of a sandpit the fox child, a little shy, stands holding Mama Fox's skirt and looks at a bucket and spade lying in the sand, not yet sure; Mama Fox, in a blue dress, stands beside it calmly, letting it watch first.",
  },
  ready: {
    look: "grown-up",
    moment:
      "The little bear stands at the top of a small slide, hesitating, holding the rail; Papa Bear, in a checked shirt, stands at the bottom, not pulling, just waiting with a warm, patient smile.",
  },
  hand: {
    look: "grown-up",
    moment:
      "Mama Fox, in a blue dress, and the fox child walk hand in hand across a small wooden bridge over a stream; the child looks down at the water a bit unsure and holds her paw tight.",
  },
  "say-no": {
    look: "grown-up",
    moment:
      "The fox child shakes its head firmly and pushes a plate of broccoli a little away; Papa Fox, in a mustard sweater, sits across the table and nods calmly, accepting the no.",
  },
  stop: {
    look: "grown-up",
    moment:
      "During a pillow-fight game on a big bed the little bear holds up both paws in a clear „stop“ sign, laughing but out of breath; Mama Bear, in a soft green cardigan, stops at once and lowers her pillow.",
  },
  tell: {
    look: "grown-up",
    moment:
      "On a bench in the hallway the fox child whispers something into Mama Fox's ear with its paw cupped round its mouth; Mama Fox, in a blue dress, bends close and listens seriously.",
  },
  together: {
    look: "grown-up",
    moment:
      "Papa Bear, in a checked shirt, and the little bear kneel side by side and do a big floor puzzle together, the little bear holding the last piece; Papa Bear points to where it might fit.",
  },
  belong: {
    look: "grown-up",
    moment:
      "At a small kitchen table the little bear sits between Mama Bear and Papa Bear for supper, everyone passing a bowl of soup; warm lamp light, a family moment, the little bear in the middle.",
  },
  night: {
    look: "grown-up",
    moment:
      "In a cosy bedroom with a night light, Papa Fox, in a mustard sweater, tucks the sleepy fox child into bed and pulls the blanket up to its chin, a soft toy in the child's arm; the window shows a calm night sky.",
  },
  "makeup-stop": {
    look: "two",
    moment:
      "In a playroom the fox child and the little bear both hold one toy truck and pull at it, then both stop and let go of it at the same moment, looking at each other, a little cross but calm.",
  },
  "makeup-say": {
    look: "two",
    moment:
      "The little bear and the fox child sit facing each other on a rug; the little bear talks with a sad face and his paw on his chest, the fox child listens attentively.",
  },
  "makeup-solve": {
    look: "two",
    moment:
      "The fox child and the little bear sit on a rug and push the toy truck back and forth between them, taking turns; a small sand timer stands next to them.",
  },
  "makeup-good": {
    look: "two",
    moment: "The little bear and the fox child give each other a high five, both smiling, the toy truck standing between them on the rug.",
  },
  "comfort-ask": {
    look: "two",
    moment: "On a playground the fox child sits on a bench looking sad; the little bear walks up to it, bends forward a little and looks at it kindly, asking.",
  },
  "comfort-sit": {
    look: "two",
    moment:
      "The sad fox child sits on a low wall in a park; the little bear sits down quietly right beside it, shoulder to shoulder, both looking at the trees.",
  },
  "comfort-grownup": {
    look: "two",
    moment:
      "In a Kita garden the fox child sits crying on the grass holding its knee; the little bear runs to a grown-up, a kind Kita teacher, a grown-up bear in a yellow apron, and pulls her by the paw towards the fox child.",
  },
  waiting: {
    look: "two",
    moment:
      "The fox child rides a red tricycle in a courtyard; the little bear stands beside the path holding a small paper card to his chest, waiting calmly for his turn and watching.",
  },
  "turn-play": {
    look: "two",
    moment: "The fox child sits on a swing and swings happily; the little bear stands a few steps away and watches with a smile.",
  },
  "turn-give": {
    look: "two",
    moment: "The fox child climbs off the swing and holds the swing's ropes out to the little bear, who walks up to take them.",
  },
  "turn-mine": {
    look: "two",
    moment:
      "Outdoors on the sandy playground of the reference pictures, at the same red A-frame swing: the little bear now sits on the swing and swings happily; the fox child, in its light-blue T-shirt and brown trousers, stands beside the frame and watches with a smile.",
  },
  "calm-count": {
    look: "grown-up",
    moment:
      "The fox child, still a little cross with a slightly frowning face, sits on a cushion and holds up one paw with exactly three fingers raised (thumb, first and middle finger), counting; Mama Fox, in a blue dress, sits beside it and holds up exactly three fingers too, counting along calmly. Not two fingers, not a V sign.",
  },
  "calm-jar": {
    look: "grown-up",
    moment:
      "The little bear sits on a soft rug in a cosy corner and holds a big clear jar of water in both paws; colourful glitter swirls inside the jar and slowly sinks to the bottom (all of it stays inside the closed jar), and he watches it, calming down. Papa Bear – a grown-up brown bear like the bears of the third reference picture, no fox – in a red-and-white checked shirt, sits beside him and watches the jar too; his whole head is in the picture.",
  },
};

/** The pictures made; the prompts stay here, so a picture can be made again from them. */
const MADE = new Set<OwnPicture>([
  "love-angry",
  "with",
  "matter",
  "as-you-are",
  "only-one",
  "ideas",
  "scared",
  "come-go",
  "comfort-you",
  "practice",
  "not-yet",
  "steps",
  "time",
  "rebuild",
  "again",
  "watch",
  "ready",
  "hand",
  "say-no",
  "stop",
  "tell",
  "together",
  "belong",
  "night",
  "makeup-stop",
  "makeup-say",
  "makeup-solve",
  "makeup-good",
  "comfort-ask",
  "comfort-sit",
  "comfort-grownup",
  "waiting",
  "turn-play",
  "turn-give",
  "turn-mine",
  "calm-count",
  "calm-jar",
]);

/** The new pictures while they are not made. */
export const PRINTABLES_PICTURE_QUEUE: QueuedPicture[] = OWN_PICTURES.filter((id) => !MADE.has(id)).map((id) => ({
  id: `ausdrucken-${id}`,
  file: pictureFile(id),
  use: `Sprüche & Karten: das Bild „${id}“ auf den Karten und Postern`,
  prompt: `${MOMENTS[id].look === "two" ? TWO_CHILDREN : WITH_GROWN_UP} ${MOMENTS[id].moment}`,
  aspect: "4:3",
  size: "600x450",
  quality: 72,
  ref: REFS,
  after:
    "Look at it in the dev server (`/zum-ausdrucken/`, the sheet using it on the long page): one or two children only as the prompt says, the grown-up named, nothing floating, no words in the picture, every fox and bear in clothes. Once a sheet's pictures are all made it shows in the built site by itself (`sheetComplete`); then the book's line keeps its preview unless a new `bun run previews gefuehle` pictures the cards better (CLAUDE.md), and the search texts of `/zum-ausdrucken/` name the sheets again, in all seven languages (calming and comfort cards, the cosy corner's sign, making up, „I'm next!“; taken out on 16 December 2026, the words are in `git log -S\"Calming cards\" -- src/content/seo.en.ts`).",
  date: "2026-12-07",
}));
