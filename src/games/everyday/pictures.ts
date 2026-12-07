import type { QueuedPicture } from "@/content/pictureQueue";
import { type Cast, EVERYDAY_STORIES, type EverydayPage, type EverydayStory, type Place, pagesOf } from "./stories";

// The pictures of the everyday stories (`stories.ts`), as the picture queue takes them until they are made
// (`/bild-erzeugen`, in a Claude cloud session: Zscaler blocks Gemini on the Mac). Each story's first page at a place is
// drawn from the app's family pictures, every later page there from that first one, so a place stays the same – the
// queue holds those back until it is made. Every picture is landscape with what matters in its middle, so the app's
// frame, a 16 : 9 video and an upright cut for Shorts all hold it (U ideas, user wish, 7 December 2026), and has no word
// in it: the sentence stands under it. Plain data, no picture imports. A made picture goes on `MADE`, so it leaves the
// queue; the prompts stay here, so a picture can be drawn again.

const DIR = "src/games/everyday/bilder";

/** A page's picture file. */
export const pictureFile = (story: EverydayStory, page: EverydayPage) => `${DIR}/${story.id}-${page.id}.webp`;

/** The bear family as the app draws it, and Grandma Bear. */
const BEARS = "src/components/bilder/buch-baeren.webp";
const GRANDMA = "src/components/bilder/buch-oma-baer.webp";

/** A bear's tail, said for every bear: Kita-Start's Mia once came with a fox's bushy tail. */
const BEAR_TAIL = "with only a tiny round bear tail, never a long bushy one";

/** Everyone who can be in a picture, in the same clothes as in the other books (Kita-Start, „Sleep Tight“). */
const WHO: Record<Cast, string> = {
  bruno: `Bruno, a small bear toddler with dark-brown fur, as small as a toddler, in a red T-shirt and blue dungarees, ${BEAR_TAIL}`,
  papa: `Papa Bear, a grown-up bear man with dark-brown fur like Bruno's, in a mustard-yellow sweater and grey trousers, ${BEAR_TAIL}`,
  oma: `Grandma Bear, an elderly bear woman with warm brown fur, a grey tuft of hair on top of her head and small round golden glasses, in a lilac cardigan over a white blouse with a round collar and dark-blue trousers, ${BEAR_TAIL}`,
};

/** What each place looks like, said on every page there, and the family picture its first page is drawn from. */
const PLACES: Record<Place, { text: string; ref: string }> = {
  zuhause: {
    text: "The bear family's cosy living room in daylight, seen at a child's eye height: a soft round green rug in the middle, a light-brown sofa at the back, a low shelf with a few toys, a window with friendly daylight.",
    ref: BEARS,
  },
  auto: {
    text: "A quiet street in front of the bear family's house in friendly daylight: a small round blue family car parked at the kerb, its back door wide open, a child car seat with red straps on the back seat seen through the door.",
    ref: BEARS,
  },
  fahrt: {
    text: "The same small round blue family car driving along a friendly country road in daylight, green fields and a few trees outside, drawn as a cut-away from the side so everyone inside is seen.",
    ref: BEARS,
  },
  oma: {
    text: "Grandma Bear's little house with a green front door standing open, flowers by the door, the small round blue family car parked on the path behind, friendly afternoon light.",
    ref: GRANDMA,
  },
};

/** What comes back from page to page, so it stays the same – each only once. */
function thingsOf(page: EverydayPage): string[] {
  const things: string[] = [];
  if (/teddy/.test(page.picture)) things.push("The teddy is Bruno's small brown plush teddy bear, a toy, not a living bear; there is only one.");
  if (/backpack/.test(page.picture)) things.push("The backpack is small and red; there is only one.");
  if (/car seat/.test(page.picture))
    things.push(
      "The child car seat faces backwards or forwards as a real toddler seat does, with a five-point harness of red straps and a buckle in front of the tummy; whoever sits in it sits fully inside it.",
    );
  return things;
}

/** Said at the end of every prompt. */
const END =
  "Landscape picture with everything that matters in its middle, so a narrower cut still holds it. Everyone's face shows plainly what they feel, friendly and warm. The illustration fills the whole picture edge to edge (full bleed): no border, no frame, no white margin, no rounded corners, no vignette. No speech bubbles. No text, no letters, no numbers, also not on cars, signs or number plates.";

/** A page's prompt: place, who is there, what happens, the things that come back. */
function promptOf(page: EverydayPage): string {
  const n = page.cast.length;
  const cast = `Exactly ${n === 1 ? "one character" : `${n} characters, each once`}: ${page.cast.map((c) => WHO[c]).join("; ")}. Nobody else in the whole picture.`;
  return [PLACES[page.place].text, cast, page.picture, ...thingsOf(page), END].join(" ");
}

/** The first page of each place in a story, which the others there are drawn from. */
const firstAt = (story: EverydayStory, place: Place) => pagesOf(story).find((p) => p.place === place);

/** What a page is drawn from: the family pictures for a place's first page (Grandma's too where she is), else that first page. */
function refOf(story: EverydayStory, page: EverydayPage): string[] {
  const first = firstAt(story, page.place);
  if (first && first !== page) return [pictureFile(story, first), ...(page.cast.includes("oma") && page.place !== "oma" ? [GRANDMA] : [])];
  return [...new Set([PLACES[page.place].ref, BEARS, ...(page.cast.includes("oma") ? [GRANDMA] : [])])];
}

/** What is left once a story's last picture is made. */
const after = (story: EverydayStory) =>
  `Wenn damit das letzte Bild von „${story.id}“ gemacht ist: \`bun run previews alltagsgeschichten\` laufen lassen (gegen den Dev-Server mit \`--url\`, da der Build eine Geschichte erst mit Bildern zeigt) für die Karte der Geschichte (Bild „${story.cover}“) und die Zeile im Inhaltsverzeichnis des Buchs „Gefühle“ (src/components/vorschau/alltagsgeschichten.webp, mit ihrem Bild statt des Emojis) und beide anschauen, in src/games/everyday/CLAUDE.md vermerken, dass ihre Bilder da sind.`;

/** A page's queue entry. */
export function everydayPicture(story: EverydayStory, page: EverydayPage): QueuedPicture {
  return {
    id: `${story.id}-${page.id}`,
    file: pictureFile(story, page),
    use: `Geschichten aus dem Alltag, „${story.id}“: ${page.text}`,
    prompt: promptOf(page),
    aspect: "4:3",
    size: "1200x900",
    quality: 70,
    ref: refOf(story, page),
    alone: "story picture",
    after: after(story),
    date: "2026-12-07",
  };
}

/** The pages whose pictures are made (`bilder/<story id>-<page id>.webp`); the others wait in the queue. */
const MADE = new Set<string>([]);

/** Every picture of the stories still to make. */
export const EVERYDAY_PICTURE_QUEUE: QueuedPicture[] = EVERYDAY_STORIES.flatMap((story) =>
  pagesOf(story)
    .filter((page) => !MADE.has(`${story.id}-${page.id}`))
    .map((page) => everydayPicture(story, page)),
);
