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

/** The fox family as the app draws it: Papa with glasses in green, Mama with a flower in yellow, the child in light blue. */
const FOXES = "src/components/bilder/buch-fuechse.webp";

/** Tapsi's clothes: pyjamas where the page says so (a child ill at home), else the light-blue clothes of the chapter books. */
const tapsiWears = (page: EverydayPage) =>
  /pyjamas/.test(page.picture) ? "light-blue pyjamas with small yellow stars" : "a light-blue T-shirt and light-blue trousers";

/** Everyone who can be in a picture, in the same clothes as in the other books (Kita-Start, „Sleep Tight“, „Abstillen“). */
const WHO: Record<Cast, (page: EverydayPage) => string> = {
  bruno: () => `Bruno, a small bear toddler with dark-brown fur, as small as a toddler, in a red T-shirt and blue dungarees, ${BEAR_TAIL}`,
  papa: () => `Papa Bear, a grown-up bear man with dark-brown fur like Bruno's, in a mustard-yellow sweater and grey trousers, ${BEAR_TAIL}`,
  mama_baer: () =>
    `Mama Bear, a grown-up bear woman with dark-brown fur like Bruno's, in a pink cardigan over a light-pink shirt and dark-blue trousers, ${BEAR_TAIL}`,
  oma: () =>
    `Grandma Bear, an elderly bear woman with warm brown fur, a grey tuft of hair on top of her head and small round golden glasses, in a lilac cardigan over a white blouse with a round collar and dark-blue trousers, ${BEAR_TAIL}`,
  tapsi: (page) => `Tapsi, a small fox toddler with orange fur and a white muzzle, in ${tapsiWears(page)}`,
  mama: (page) =>
    `Mama, a grown-up fox woman with a small red flower behind one ear, in a yellow sweater and brown trousers${/Mama[^.;]*red coat/.test(page.picture) ? ", with a red knee-length coat buttoned over them" : ""}`,
  papa_fuchs: () => "Papa, a grown-up fox man with round glasses, in a green sweater and brown trousers",
  lena: () =>
    `Lena, the babysitter, a young grown-up bear woman with light honey-brown fur and round ears, in a turquoise hoodie and dark-blue jeans, a small orange clip in her hair-tuft, ${BEAR_TAIL}`,
  aerztin: () =>
    `the doctor, a grown-up bear woman with grey-brown fur and round ears, small square glasses, in a white doctor's coat over a light-green shirt, a stethoscope round her neck, ${BEAR_TAIL}`,
};

/** How a prompt names a character who is not in a picture its reference shows them in. */
const NAMED: Record<Cast, string> = {
  bruno: "Bruno",
  papa: "Papa Bear",
  mama_baer: "Mama Bear",
  oma: "Grandma Bear",
  tapsi: "Tapsi",
  mama: "Mama (the grown-up fox woman)",
  papa_fuchs: "Papa (the grown-up fox man with glasses)",
  lena: "Lena (the babysitter, a young bear woman)",
  aerztin: "the doctor (the bear woman in a white coat)",
};

/** Whether a character is one of the fox family. */
const isFox = (c: Cast) => c === "tapsi" || c === "mama" || c === "papa_fuchs";

/**
 * What each place looks like, said on every page there, and the picture its first page is drawn from. Tapsi's home is
 * a place of the chapter books („Abstillen“, „Schnullerfee“): every page there is drawn from that book's picture, which
 * `was` says where the foxes stood in, so Gemini leaves those places empty (Tapsis Milchkette: without it six of twenty
 * pages kept a second Tapsi or Mama, or a tail lying on the rug).
 */
const PLACES: Record<Place, { text: string; ref: string; was?: string }> = {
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
  wohnzimmer: {
    text: "Tapsi's cosy living room: on the left a big mustard-yellow armchair with a soft cushion, on the right a green sofa, between them a round rug, a window at the back with a view into a green garden, a low shelf with toys and a plant.",
    ref: "src/games/milkchain/bilder/kette-fragen-nicht.webp",
    was: "Tapsi plays with blocks on the rug and Mama sits on the green sofa with a cup – the blocks and the cup are gone now",
  },
  kinderzimmer: {
    text: "Tapsi's small cosy bedroom: on the left a big window with a wide white windowsill, on the right a wooden child's bed against the wall with a blue blanket and a pillow, a night table with a small lamp between window and bed, a low shelf with a few toys, a round rug.",
    ref: "src/games/pacifierstory/bilder/fee-drei.webp",
    was: "Tapsi sits on the bed holding up three pacifiers – there are no pacifiers at all now",
  },
  wartezimmer: {
    text: "A friendly, bright doctor's waiting room for children: a row of light-wooden chairs along the wall, a round fish tank with a few orange fish on a low cabinet, a small play corner with a wooden toy train on a colourful rug, a big window with daylight, a plant in a pot.",
    ref: BEARS,
  },
  sprechzimmer: {
    text: "A friendly, bright children's doctor's room: an examination couch with a white paper sheet on the left, a chair beside it, a desk with a small lamp and a jar of colourful plasters on the right, a cabinet with a few boxes, a big window with daylight, a poster of a smiling sun without any words.",
    ref: BEARS,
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
  if (/plush bunny/.test(page.picture))
    things.push("The plush bunny is Tapsi's light-grey soft toy with long floppy ears, not a living rabbit; there is only one.");
  if (/thermometer/.test(page.picture))
    things.push("The thermometer is a small white digital fever thermometer with a blank little screen; there is only one.");
  if (/syringe/.test(page.picture) && !/toy wooden/.test(page.picture))
    things.push("The medicine syringe is a small clear plastic oral syringe for children's medicine, with no needle at all, filled with a little pink syrup.");
  if (/red cup|blue cup/.test(page.picture)) things.push("The cups are two small plastic children's cups, one red and one blue, each only once.");
  if (/nose-drop/.test(page.picture)) things.push("The nose drops are a small white bottle with a dropper tip; there is only one.");
  if (/blocks/.test(page.picture) && !/no blocks/.test(page.picture)) things.push("The blocks are simple colourful wooden toy blocks, all of the same set.");
  if (/plaster/.test(page.picture))
    things.push("The plasters are small children's sticking plasters; Bruno's has small yellow stars on it, and there is only one on each arm that has one.");
  if (/toy wooden/.test(page.picture)) things.push("The toy syringe is a chunky wooden toy from a child's doctor's kit, with no needle.");
  if (/cotton pad/.test(page.picture)) things.push("The cotton pad is a small round white pad; there is no needle or syringe anywhere in the picture.");
  if (/scarf/.test(page.picture)) things.push("Mama's scarf is a soft red scarf with small white dots; there is only one.");
  if (/flashlight/.test(page.picture)) things.push("The flashlight is a small yellow child's flashlight; there is only one.");
  if (/bathrobe/.test(page.picture))
    things.push(
      "The bathrobe is Tapsi's soft blue bathrobe hanging on a wooden hook on the wall beside the door; there is only one, and it is only a bathrobe.",
    );
  if (/night light/.test(page.picture)) things.push("The night light is a small round lamp shaped like a moon on the night table, glowing a warm soft yellow.");
  if (/cushion/.test(page.picture) && page.place === "zuhause") things.push("The big cushion is a soft round blue floor cushion; there is only one.");
  if (/blanket/.test(page.picture) && page.place === "wohnzimmer") things.push("The blanket on the sofa is a soft light-green blanket; there is only one.");
  return things;
}

/** Said at the end of every prompt. */
const END =
  "Landscape picture with everything that matters in its middle, so a narrower cut still holds it. Everyone's face shows plainly what they feel, friendly and warm. The illustration fills the whole picture edge to edge (full bleed): no border, no frame, no white margin, no rounded corners, no vignette. No speech bubbles. No text, no letters, no numbers, also not on cars, signs or number plates.";

/** A page's prompt: place, who is there, what happens, the things that come back. */
function promptOf(story: EverydayStory, page: EverydayPage): string {
  const n = page.cast.length;
  const cast = `Exactly ${n === 1 ? "one character" : `${n} characters, each once`}: ${page.cast.map((c) => WHO[c](page)).join("; ")}. Nobody else in the whole picture.`;
  const place = PLACES[page.place];
  const first = firstAt(story, page.place);
  // A place of the chapter books is redrawn from their picture, where the foxes stood at another moment.
  // A later page there is drawn from the story's first page at that place, so what stood in its reference is that page.
  const later = first && first !== page;
  const was = place.was && (later ? `this happened: ${first.picture}` : place.was);
  // Told only that the reference's places are empty, Gemini kept a grown-up there (Kita-Start): name who is gone.
  const gone = later ? first.cast.filter((c) => !page.cast.includes(c)).map((c) => NAMED[c]) : [];
  const redraw = was
    ? [
        "Redraw this exact place from the first reference picture: keep it exactly as it is – the same walls, windows, furniture and objects at the same places, the same colours and line style. Only the characters, their poses, the things they hold and the light change, and who is there.",
        `In that reference picture ${was}: that was another moment. Draw each character only where this page says, and leave every other place empty – no second fox, no fox tail left lying on the floor or the furniture.`,
        ...(gone.length
          ? [`${gone.join(" and ")} ${gone.length === 1 ? "is" : "are"} not in this picture at all: give nobody else their place or clothes.`]
          : []),
        ...(later ? [] : ["Draw the foxes like the fox family in the second reference picture: the same fur and faces."]),
      ]
    : [];
  return [place.text, ...redraw, cast, page.picture, ...thingsOf(page), END].join(" ");
}

/** The first page of each place in a story, which the others there are drawn from. */
const firstAt = (story: EverydayStory, place: Place) => pagesOf(story).find((p) => p.place === place);

/**
 * What a page is drawn from: a place's first page from the family pictures (Grandma's too where she is) – at a place of
 * the chapter books from that book's picture and the fox family –, every later page from that first one.
 */
function refOf(story: EverydayStory, page: EverydayPage): string[] {
  const first = firstAt(story, page.place);
  if (first && first !== page) return [pictureFile(story, first), ...(page.cast.includes("oma") && page.place !== "oma" ? [GRANDMA] : [])];
  return [...new Set([PLACES[page.place].ref, ...(page.cast.some(isFox) ? [FOXES] : [BEARS]), ...(page.cast.includes("oma") ? [GRANDMA] : [])])];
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
    prompt: promptOf(story, page),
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
const MADE = new Set<string>([
  "anschnallen-bescheid",
  "krank-heiss",
  "krank-buch",
  "pieks-ehrlich",
  "pieks-schoss",
  "pieks-aerztin",
  "wiederkommen-kommt",
  "wiederkommen-lesen",
  "schatten-gutenacht",
  "wut-bauen",
  "anschnallen-steif",
  "anschnallen-fahren",
  "anschnallen-ankommen",
  "krank-stirn",
  "krank-messen",
  "krank-piep",
  "krank-waehlen",
  "krank-schlucken",
  "krank-becher",
  "krank-tropfen",
  "krank-hase",
  "krank-morgen",
  "pieks-teddy",
  "pieks-pusten",
  "pieks-festhalten",
  "pieks-aua",
  "pieks-vorbei",
  "pieks-aussuchen",
  "pieks-geschafft",
  "pieks-teddyimpfen",
  "pieks-teddypflaster",
  "wiederkommen-spielen",
  "wiederkommen-mantel",
  "wiederkommen-traurig",
  "wiederkommen-kuss",
  "wiederkommen-versprechen",
  "wiederkommen-winken",
  "wiederkommen-halstuch",
  "wiederkommen-essen",
  "wiederkommen-wecken",
  "schatten-schatten",
  "schatten-kommt",
  "schatten-nachsehen",
  "schatten-taschenlampe",
  "schatten-bademantel",
  "schatten-hase",
  "schatten-baer",
  "schatten-wache",
  "schatten-einschlafen",
  "wut-kaputt",
  "wut-stampfen",
  "wut-daneben",
  "wut-werfen",
  "wut-kissen",
  "wut-pusten",
  "wut-ruhig",
  "wut-kuscheln",
  "wut-neu",
  "anschnallen-packen",
  "anschnallen-sehen",
  "anschnallen-wahl",
  "anschnallen-klettern",
  "anschnallen-klick",
  "anschnallen-teddy",
  "anschnallen-stolz",
]);

/** Every picture of the stories still to make. */
export const EVERYDAY_PICTURE_QUEUE: QueuedPicture[] = EVERYDAY_STORIES.flatMap((story) =>
  pagesOf(story)
    .filter((page) => !MADE.has(`${story.id}-${page.id}`))
    .map((page) => everydayPicture(story, page)),
);
