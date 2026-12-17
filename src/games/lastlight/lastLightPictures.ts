import type { QueuedPicture } from "@/content/pictureQueue";
import { type Cast, LAST_LIGHT_PAGES, type LastLightPage } from "./lastLight";

// The pictures of „The Last Light in the Forest“ (`lastLight.ts`), as the picture queue takes them until they are made
// (`/bild-erzeugen`, made in a Claude cloud session): a painted background per page, and the paper parts that lie on it
// as cut-outs – every animal once awake and yawning, once asleep, and what it sleeps behind. The light round a home is no
// painting but CSS (`flapPicture.css`), so it can go out: a home's lantern is painted unlit. Plain data, no picture
// imports. A made picture goes on `MADE`, so it leaves the queue; the prompts stay here, so a picture can be drawn again.

const DIR = "src/games/lastlight/bilder";

/** The painted picture of a page. */
export const pictureFile = (id: string) => `${DIR}/licht-${id}.webp`;

/** A paper part's cut-out. */
export const partFile = (part: string) => `${DIR}/teile/${part}.webp`;

/** What each page is drawn from, what that picture shows and what must not come along from it. */
const FROM: Record<NonNullable<LastLightPage["from"]>, { ref: string; says: string }> = {
  familie: {
    ref: "src/components/bilder/buch-fuechse.webp",
    says: "Draw the foxes like the fox family in the reference picture – the same faces, fur, ears and line style – and nothing else of it: not its place, not its furniture, not its book, not its poses, and nobody of it whom this page doesn't name.",
  },
  haus: {
    ref: pictureFile("haus"),
    says: "Draw the very house of the reference picture again – the same shape, roof, door, window and colours. In that reference picture foxes stand in the door and on the path: that was another moment. They are gone now, the path and the door are empty.",
  },
  zimmer: {
    ref: "src/games/bedstory/bilder/bett-machen.webp",
    says: "This is Tapsi's room from the reference picture: the same bed, bedding, lamp, window and colours, the same line style. In that reference picture it is day, the window is open and Mama and Tapsi make the bed with a plush bunny and a folded yellow blanket: that was another moment. Now it is night, the window is shut, the little moon at the socket is switched off and dark, and the bunny, the yellow blanket and Mama (the grown-up fox woman) are not in this picture at all: leave their places empty, and give nobody else their place or clothes.",
  },
};

/** Pages in Tapsi's room with a camera of their own: close up, the blanket has to lie straight to slide. */
const CLOSE = new Set(["decke"]);

/** Everyone in a page's picture, each described with what they wear there. */
function castOf(page: LastLightPage): string {
  if (!page.cast.length) return "Nobody is in this picture: no fox, no person, no character beside what is said here.";
  const night = /Tapsi in pyjamas/.test(page.picture);
  const who: Record<Cast, string> = {
    tapsi: `Tapsi, a small fox toddler with orange fur and a white muzzle, in ${night ? "light-blue pyjamas with small yellow stars" : "a light-blue T-shirt and light-blue trousers"}`,
    papa: "Papa, a grown-up fox man with round glasses and no flower, in a green sweater and brown trousers",
    mama: "Mama, a grown-up fox woman with a small red flower behind one ear and no glasses, in a yellow sweater and brown trousers",
  };
  const n = page.cast.length;
  const two = page.cast.includes("mama") && page.cast.includes("papa") ? " Mama and Papa are two separate foxes." : "";
  const lantern = /lantern/.test(page.picture) && page.id !== "lichter" ? " There is only one hand lantern in the picture." : "";
  return `Exactly ${n === 1 ? "one character" : `${n} characters, each once`}: ${page.cast.map((c) => who[c]).join("; ")}.${two} Nobody else: only ONE of each in the whole picture, nobody more between the trees or peeking in from an edge.${lantern}`;
}

/** What the room's pages keep, as the guides ask for a safe bed (Tapsi's Big Bed). */
export const SAFE_BED =
  "The bed is safe and calm: Tapsi lies fully inside it, never over the rail or the edge; besides one pillow and the blanket nothing lies in the bed.";

/** A home's little lantern is painted dark: its light is laid on by the app and goes out there. */
const UNLIT = "The little paper lantern is not lit: plain pale paper, no glow, no shine, no light falling from it on anything.";

/** Every page is full bleed. */
const END =
  "A calm, gentle bedtime picture in soft muted evening colours, everything still clearly seen, nothing scary: round friendly shapes, no dark figures, no eyes in the dark. Every face is friendly and tender, with soft brows raised in a friendly curve. The illustration fills the whole picture edge to edge (full bleed): no border, no frame, no white margin, no rounded corners, no vignette. No text, no letters, no numbers.";

/** The prompt of a page's painted picture, without the style block. */
export function promptOf(page: LastLightPage): string {
  const view = !page.from || page.from === "familie" ? "" : CLOSE.has(page.id) ? CLOSE_VIEW : page.from === "zimmer" ? SAME_VIEW : "";
  return [
    page.from ? FROM[page.from].says : "",
    view,
    `This is the picture: ${page.picture}`,
    castOf(page),
    /paper lantern/.test(page.picture) ? UNLIT : "",
    page.from === "zimmer" ? SAFE_BED : "",
    END,
  ]
    .filter(Boolean)
    .join(" ");
}

const SAME_VIEW = "Keep the reference's camera framing: the same room from the same place.";
const CLOSE_VIEW =
  "Do not keep the reference's camera: go close to the bed and look at it straight from its foot end and a little from above, the bed upright and symmetrical in the middle of the picture, the headboard and the pillow at the top, the mattress running straight down out of the picture's bottom edge; the footboard is not seen.";

/** Said of every cut-out: it lies on the painted pages as paper, so it brings no light, ground or edge of its own. */
const PART_END =
  "Only this one thing, drawn once, whole, with clear room on every side: nothing of it is cut off. No glow, no light rays, no shadow on the ground, no ground, no circle or disc behind it, no white outline, sticker edge or halo round it. Soft muted evening colours, round friendly shapes. No text, no letters.";

/** What each part's picture shows. An animal's two pictures are the very same animal, in the same size and place. */
export const PARTS: Record<string, string> = {
  "eichhoernchen-wach":
    "A small reddish-brown squirrel with tufted ears and a white belly sits upright, seen from the front, and yawns with a wide open mouth and squeezed-shut happy eyes, one paw at its mouth, the big bushy tail standing up behind it.",
  "eichhoernchen-schlaeft":
    "The same small reddish-brown squirrel with tufted ears, curled up in a round ball and fast asleep, eyes shut, a tiny smile, its big bushy tail laid over it from behind to the nose like a blanket.",
  "schmetterling-wach":
    "A lemon-yellow brimstone butterfly with a small friendly round face, seen from the side, hanging head up by its thin legs, its wings half open, yawning with a tiny open mouth.",
  "schmetterling-schlaeft":
    "The same lemon-yellow brimstone butterfly with a small friendly round face, seen from the side, hanging head up by its thin legs, its two wings folded tightly together over its back so that only one leaf-shaped wing side is seen, eyes shut, fast asleep.",
  "hummel-wach":
    "A round fluffy bumblebee in soft brown-black and warm yellow with a white bottom and small clear wings sits upright, seen from the front, and yawns with a wide open little mouth and sleepy half-shut eyes.",
  "hummel-schlaeft":
    "The same round fluffy bumblebee in soft brown-black and warm yellow with a white bottom, lying on its belly with its small clear wings folded flat, its cheek on its front legs, eyes shut, fast asleep with a tiny smile.",
  "reh-wach":
    "A small roe deer fawn, reddish-brown with rows of white spots and big soft ears, lies with its legs folded under it and its head up, seen from the side, and yawns with a wide open mouth and sleepy half-shut eyes.",
  "reh-schlaeft":
    "The same small roe deer fawn, reddish-brown with rows of white spots and big soft ears, lies curled up flat, its head laid on its own back leg, its nose at its tail, eyes shut, fast asleep with a tiny smile.",
  "enten-wach":
    "Three brown mallard ducks sit side by side in one row, close together, all the same size, seen from the front; the middle one yawns with a wide open bill, the two others look sleepy with half-shut eyes.",
  "enten-schlaeft":
    "The same three brown mallard ducks sit side by side in one row, close together, all the same size, each with its head turned back and its bill tucked deep into the feathers of its own back; the two on the left have their eyes shut, the one at the right end keeps the one eye that is seen round and open, calm and friendly.",
  "meisen-wach":
    "Five tiny round fluffy long-tailed tits, white and pink-brown with black stripes over their eyes and long thin tails hanging down, sit side by side in one straight row, close together, seen from the front; one in the middle yawns with a wide open little bill, the others look sleepy. No branch.",
  "meisen-schlaeft":
    "The same five tiny round fluffy long-tailed tits, white and pink-brown with black stripes over their eyes and long thin tails hanging down, sit in one straight row pressed so close together that they look like one long ball of fluff, all puffed up, all eyes shut, fast asleep. No branch.",
  "specht-wach":
    "A great spotted woodpecker, black and white with a small red patch at the back of its head and a red lower belly, seen from the front, and yawns with a wide open bill and squeezed-shut happy eyes. No tree, no branch.",
  "specht-schlaeft":
    "The same great spotted woodpecker, black and white with a small red patch at the back of its head and a red lower belly, fluffed up round, its head turned back and its bill tucked into its back feathers, eyes shut, fast asleep. No tree, no branch.",
  "igel-steht-auf":
    "A small brown hedgehog with a light face stands on all fours, seen a little from the front, and stretches its front legs far out, wide awake with big friendly eyes and a smile, two dry leaves stuck on its spines.",
  laub: "A big loose heap of dry brown, ochre and orange oak and beech leaves, round like a little hill.",
  "schnecke-wach":
    "Only the soft beige body of a snail without its shell, seen from the side: the head on the right, held up, two long feelers with small friendly eyes, yawning with a small open mouth, the foot running flat to the left. No shell.",
  schneckenhaus:
    "A single empty snail's shell in warm brown and cream spirals, round and big, seen from the side, its round opening at the bottom right towards us. No snail, nobody in it.",
  schneckentuer:
    "A single small round lid of thin cream-white parchment, upright and slightly oval, with a fine spiral line drawn on it like a tiny front door with one small round brown knob.",
  wolke: "One single soft fluffy evening cloud, grey-violet with a pale rosy rim, wide and round, not see-through. No face.",
  tuer: "One single round wooden door for a tree hole, seen straight from the front, perfectly round, made of warm brown upright boards with two small dark iron hinges at its left edge, a small round brass knob at its right edge, and a tiny heart-shaped hole in its middle. Shut, flat, no frame round it.",
  blatt:
    "One single big fresh-green lime leaf, broad and heart-shaped, seen flat from the front, hanging straight down: its short stalk at the top edge in the middle, its tip at the bottom.",
  blueten:
    "The three big front petals of one pink flower, side by side and overlapping like a shut tulip, standing upright, seen straight from the front, joined at the bottom in the middle. Only the petals: no stem, no leaves, no inside of the flower.",
  gras: "One single thick wide tuft of tall soft grass in muted green and straw yellow, standing upright, dense so that nothing shows through it, all its blades growing from one line at the bottom, a few tiny white flowers in it.",
  schilf:
    "One single thick wide row of green reeds with a few brown bulrush heads, standing upright, dense so that nothing shows through it, all growing from one line at the bottom.",
  zweig:
    "One single broad curtain of dense round dark-green leaves hanging straight down from one straight horizontal twig along its top edge, about twice as wide as it is tall: the leaves fill its whole width from end to end, so that nothing shows through it.",
  rinde:
    "One single wide oval flap of smooth silver-grey beech bark with fine cross lines, seen straight from the front, flat, about two thirds as wide as it is tall, with two small knots of brown string at its right edge like hinges. No hole in it.",
  bettdecke:
    "One single plain blue child's blanket spread out flat and smooth, seen straight from the front, upright, wider than a pillow, its upper hem folded over as a light-blue stripe along the top edge, soft folds running down, its bottom edge straight. No bed, no pillow, nobody.",
};

/** What is left to do, once the pictures come. */
const AFTER =
  "Jede Seite ansehen: nur wer genannt ist, jede Figur einmal, kein Tier auf den leeren Tierseiten, die Baumhöhle / Blüte / Mulde mitten im Bild, die kleinen Laternen aus. Zwei Bilder eines Tiers zeigen dasselbe Tier gleich groß. Danach auf dem Dev-Server /letztes-licht/ durchblättern und in src/games/lastlight/lastLight.ts die Boxen der Klappen, Tiere und Lichter auf die gemalten Stellen schieben (Tür genau über dem Loch, Decke bis ans Kinn, Schein und dunkle Stelle am Fenster von „licht“, der Schneckenkörper ganz unter dem Haus). Jede fertige id in MADE in src/games/lastlight/lastLightPictures.ts. Wenn LAST_LIGHT_PICTURE_QUEUE leer ist: standIns.tsx und seinen Aufruf in story.ts löschen, /letztes-licht/ aus WAITING_PATHS in src/content/seo.ts und aus WAITING_PAGES in src/content/sharePictures.ts nehmen (Teilen-Bild aus „still“ mit Text in allen Sprachen), die Geschichte in den Suchtexten von /grosses-bett/ und „/“ und in BED_STORY_BLURB (src/games/bedstory/names.ts) in allen sieben Sprachen nennen, in tools/perfScenarios.ts einen Ablauf „letztes-licht“ anlegen (Tür auf und zu, letztes Licht aus), `bun run previews /grosses-bett/`, in src/games/lastlight/CLAUDE.md und languageStatus.ts „veröffentlicht“ vermerken und die Auswahl der Geschichten in der gebauten Seite bei 844×390 und 1024×768 ansehen.";

const DATE = "2026-12-16";

/** The queue entry of a page's painted picture. */
export function lastLightPicture(page: LastLightPage): QueuedPicture {
  return {
    id: `licht-${page.id}`,
    file: pictureFile(page.id),
    use: `Schlaf gut, „The Last Light in the Forest“: ${page.text}`,
    prompt: promptOf(page),
    aspect: "4:3",
    size: "1200x900",
    quality: 70,
    ...(page.from && { ref: [FROM[page.from].ref] }),
    // Drawn from a story's own room or house, sheets lost what must stay the same; the forest pages share sheets.
    ...((page.from === "haus" || page.from === "zimmer") && { alone: "story picture" as const }),
    after: AFTER,
    date: DATE,
  };
}

/** The queue entry of a paper part. */
export function lastLightPart(part: string): QueuedPicture {
  return {
    id: `licht-teil-${part}`,
    file: partFile(part),
    use: `Schlaf gut, „The Last Light in the Forest“: bewegliches Teil „${part}“`,
    prompt: `${PARTS[part]} ${PART_END}`,
    aspect: "1:1",
    size: "512x512",
    transparent: true,
    after: AFTER,
    date: DATE,
  };
}

/** The pictures that are made, by their queue id; the others wait in the queue. */
const MADE = new Set<string>([
  "licht-abend",
  "licht-draussen",
  "licht-decke",
  "licht-dunkel",
  "licht-ende",
  "licht-eichhoernchen",
  "licht-enten",
  "licht-fenster",
  "licht-haus",
  "licht-hummel",
  "licht-igel",
  "licht-laterne",
  "licht-licht",
  "licht-lichter",
  "licht-meisen",
  "licht-reh",
  "licht-schmetterling",
  "licht-schnecke",
  "licht-specht",
  "licht-stern",
  "licht-still",
  "licht-teich",
  "licht-teil-bettdecke",
  "licht-teil-blatt",
  "licht-teil-blueten",
  "licht-teil-eichhoernchen-schlaeft",
  "licht-teil-eichhoernchen-wach",
  "licht-teil-enten-schlaeft",
  "licht-teil-enten-wach",
  "licht-teil-gras",
  "licht-teil-hummel-schlaeft",
  "licht-teil-hummel-wach",
  "licht-teil-igel-steht-auf",
  "licht-teil-laub",
  "licht-teil-meisen-schlaeft",
  "licht-teil-meisen-wach",
  "licht-teil-reh-schlaeft",
  "licht-teil-reh-wach",
  "licht-teil-schilf",
  "licht-teil-schmetterling-schlaeft",
  "licht-teil-schmetterling-wach",
  "licht-teil-schnecke-wach",
  "licht-teil-schneckenhaus",
  "licht-teil-schneckentuer",
  "licht-teil-specht-schlaeft",
  "licht-teil-specht-wach",
  "licht-teil-tuer",
  "licht-teil-wolke",
  "licht-teil-zweig",
  "licht-teil-rinde",
  "licht-tragen",
  "licht-umarmung",
  "licht-weg",
]);

/** Every picture of the story still to make: the pages, then the parts, an animal's two pictures on one sheet. */
export const LAST_LIGHT_PICTURE_QUEUE: QueuedPicture[] = [...LAST_LIGHT_PAGES.map(lastLightPicture), ...Object.keys(PARTS).map(lastLightPart)].filter(
  (p) => !MADE.has(p.id),
);
