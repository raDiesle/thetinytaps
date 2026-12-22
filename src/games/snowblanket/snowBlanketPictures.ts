import type { QueuedPicture } from "@/content/pictureQueue";
import { type Cast, SNOW_BLANKET_PAGES, type SnowBlanketPage } from "./snowBlanket";

// The pictures of „The Snow Tucks Everyone In“ (`snowBlanket.ts`), as the picture queue takes them until they are made
// (`/bild-erzeugen`, made in a Claude cloud session): a painted background per page, and the paper parts that lie on it
// as cut-outs – every sleeper once, and what covers it (snow, earth, a leaf, bark, moss), painted in the shape of the
// hollow it covers. The flashlight's light is no painting but CSS (`flapPicture.css`), so it can go on and out: on its
// two pages the flashlight is painted switched off. Plain data, no picture imports. A made picture goes on `MADE`, so it
// leaves the queue; the prompts stay here, so a picture can be drawn again.

const DIR = "src/games/snowblanket/bilder";

/** The painted picture of a page. */
export const pictureFile = (id: string) => `${DIR}/schnee-${id}.webp`;

/** A paper part's cut-out. */
export const partFile = (part: string) => `${DIR}/teile/${part}.webp`;

/** What each page is drawn from, what that picture shows and what must not come along from it. */
const FROM: Record<NonNullable<SnowBlanketPage["from"]>, { ref: string; says: string }> = {
  oma: {
    ref: "src/components/bilder/buch-oma-fuchs.webp",
    says: "Draw the two foxes like the grandmother fox and the fox child in the reference picture – the same faces, orange fur, the grandmother's grey hair bun and round glasses, ears and line style – and nothing else of it: not its place, not its book, not its poses, not its clothes where this page names others.",
  },
  garten: {
    ref: pictureFile("zudecken"),
    says: "Draw the very garden and little house of the reference picture again – the same house, hedge, pond, log pile, beehive and colours. It is later now, deep in the night, and the house's windows are dark.",
  },
  zimmer: {
    ref: pictureFile("warm"),
    says: "This is the guest room from the reference picture: the same bed, pillow, lamp, small window, slanted ceiling and colours, the same line style. In that reference picture Tapsi stands by the bed and Grandma sits on a chair: that was another moment. Now they are where this page says, the chair is empty or gone, and the little boots by the door may stay.",
  },
};

/** Pages in the guest room with a camera of their own: close up, the blanket has to lie straight to slide. */
const CLOSE = new Set(["decke"]);

/** Everyone in a page's picture, each described with what they wear there. */
function castOf(page: SnowBlanketPage): string {
  if (!page.cast.length) return "Nobody is in this picture: no fox, no person, no character beside what is said here.";
  const clothes = page.clothes ?? "outside";
  const tapsi = {
    outside: "a warm light-blue snowsuit, a red knitted hat with the fox ears poking out through it, and little yellow boots",
    inside: "a light-blue sweater and blue trousers",
    night: "light-blue pajamas with small yellow stars",
  }[clothes];
  const oma =
    clothes === "outside"
      ? "a long brown winter coat, her long warm teal-green shawl wrapped round her neck"
      : "a cream cable-knit cardigan, a long brown skirt and her long warm teal-green shawl round her shoulders";
  const who: Record<Cast, string> = {
    tapsi: `Tapsi, a small fox toddler with orange fur and a white muzzle, in ${tapsi}`,
    oma: `Grandma, an old fox woman with orange fur like the family's, a little grey only on her head in a neat grey hair bun, and round glasses, in ${oma}`,
  };
  const n = page.cast.length;
  const flashlight = /flashlight/.test(page.picture) ? " There is only one flashlight in the picture." : "";
  return `Exactly ${n === 1 ? "one character" : `${n} characters, each once`}: ${page.cast.map((c) => who[c]).join("; ")}. Nobody else: only ONE of each in the whole picture, nobody more in the garden or peeking in from an edge.${flashlight}`;
}

/** What the room's pages keep, as the guides ask for a safe bed (Tapsi's Big Bed). */
export const SAFE_BED =
  "The bed is safe and calm: Tapsi lies fully inside it, never over the rail or the edge; besides one pillow and the blanket nothing lies in the bed.";

/** A flashlight the app lights is painted dark: its light is laid on by the app and goes on and out there. */
const UNLIT = "The flashlight is switched off: its glass plain and pale, no beam, no glow, no light falling from it on anything.";

/** Snow is soft and friendly here, never cold or harsh: under it everyone is warm. */
const SNOW = "The snow is soft, thick and friendly like a white blanket, never icy or harsh; nobody looks cold.";

/** Every page is full bleed. */
const END =
  "A calm, gentle bedtime picture in soft muted winter evening colours, everything still clearly seen, nothing scary: round friendly shapes, no dark figures, no eyes in the dark. Every face is friendly and tender, with soft brows raised in a friendly curve. The illustration fills the whole picture edge to edge (full bleed): no border, no frame, no white margin, no rounded corners, no vignette. No text, no letters, no numbers.";

const SAME_VIEW = "Keep the reference's camera framing: the same room from the same place.";
const CLOSE_VIEW =
  "Do not keep the reference's camera: go close to the bed and look at it straight from its foot end and a little from above, the bed upright and symmetrical in the middle of the picture, the headboard and the pillow at the top, the mattress running straight down out of the picture's bottom edge; the footboard is not seen.";

/** The pages whose flashlight the app lights or puts out. */
const LIT_BY_THE_APP = new Set(["taschenlampe", "lampe"]);

/**
 * A page drawn again after the room's later pages were made takes the room from one of them, so the guest room stays one
 * room (22 December 2026: „warm“ drawn again from the family picture alone came out as another room, its bed, window and
 * door elsewhere than on „decke“ and „lampe“).
 */
const ROOM_FROM: Record<string, { ref: string; says: string }> = {
  warm: {
    ref: pictureFile("lampe"),
    says: "The second reference picture shows this same guest room later in the night: keep that room exactly – the bed with its head at the left, the bedside table with its lamp left of the bed, the small window with pink curtains in the middle of the back wall, the wooden door at the right with the little yellow boots on a mat beside it, the slanted wooden ceiling – only lit warmly by the bedside lamp now, early in the evening, with nobody in the bed. Take nothing else from it.",
  },
};

/** The prompt of a page's painted picture, without the style block. */
export function promptOf(page: SnowBlanketPage): string {
  const view = page.from !== "zimmer" ? "" : CLOSE.has(page.id) ? CLOSE_VIEW : SAME_VIEW;
  return [
    page.from ? FROM[page.from].says : "",
    ROOM_FROM[page.id]?.says ?? "",
    view,
    `This is the picture: ${page.picture}`,
    castOf(page),
    LIT_BY_THE_APP.has(page.id) ? UNLIT : "",
    page.from === "zimmer" ? SAFE_BED : "",
    /snow/i.test(page.picture) ? SNOW : "",
    END,
  ]
    .filter(Boolean)
    .join(" ");
}

/** Said of every cut-out: it lies on the painted pages as paper, so it brings no light, ground or edge of its own. */
const PART_END =
  "Only this one thing, drawn once, whole, with clear room on every side: nothing of it is cut off. No glow, no light rays, no shadow on the ground, no ground, no circle or disc behind it, no white outline, sticker edge or halo round it. Soft muted winter evening colours, round friendly shapes. No text, no letters.";

/** What each part's picture shows. A sleeper is drawn as big as the hollow it lies in; a cover in the shape of that hollow, a little bigger. */
export const PARTS: Record<string, string> = {
  "igel-schlaeft":
    "A small brown hedgehog with a light face, rolled up into a round ball of soft spines and fast asleep, its little face tucked in so only its closed eyes, a tiny smile and its nose show, lying in a few dry brown leaves.",
  schneehaufen:
    "One round soft mound of dry brown and ochre leaves under a thick cap of fresh white snow, like a little snowy hill, a few leaf edges peeking out at its sides, dense so that nothing shows through it.",
  "tulpe-schlaeft":
    "One single brown tulip bulb seen from the side, round and plump with a short pointed tip at the top and a tuft of fine pale roots at its bottom, resting calmly, with a tiny friendly sleeping face: two closed eyes and a small smile. No flower, no leaves.",
  erdscholle:
    "One single round clod of soft dark-brown garden earth seen from the side, smooth and a little rounder than an egg, with a few tiny pebbles and one thin root in it, dense so that nothing shows through it.",
  "frosch-schlaeft":
    "A brown-olive common frog seen straight from above, lying still and flat on its belly with its legs folded close to its body, eyes shut, calm and friendly, its colours a little soft and bluish as if seen through clear water.",
  eisschnee:
    "One round flat layer of fresh white snow lying on pale blue ice, seen straight from above, shaped like a small round pond, its edge soft and slightly uneven, dense so that nothing shows through it.",
  "marienkaefer-schlaeft":
    "About ten small round red ladybugs with black spots, huddled close together in one little heap, their legs tucked in, all fast asleep with tiny closed eyes, seen from above. Nothing under them.",
  rinde:
    "One single wide oval piece of rough brown tree bark with deep cracks running across it, seen straight from the front, flat, about one and a half times as wide as it is tall and filling the picture from its left edge to its right edge, a thin line of white snow along its top edge. No hole in it.",
  "haselmaus-schlaeft":
    "A small golden-brown hazel dormouse with a pale belly, curled up in a tight round ball and fast asleep, its long fluffy tail wrapped over its face and round its body, eyes shut, a tiny smile, lying in a small round cup of woven dry grass.",
  schneeblatt:
    "One single big brown oak leaf, broad and round-lobed, seen flat from above, lying on its back with a soft thick layer of white snow on it, dense so that nothing shows through it.",
  "hummel-schlaeft":
    "A big round fluffy bumblebee queen in soft brown-black and warm yellow with a white bottom, seen from the side, curled up with her legs tucked under her and her small clear wings folded flat, eyes shut, fast asleep with a tiny smile. Nothing under her.",
  moospolster:
    "One single round thick cushion of soft green moss with a cap of fresh white snow on its top, seen from the side, with a little brown earth and a few fine roots at its bottom, dense so that nothing shows through it.",
  bettdecke:
    "One single plain blue child's blanket spread out flat and smooth, seen straight from the front, upright, wider than a pillow, its upper hem folded over as a light-blue stripe along the top edge, soft folds running down, its bottom edge straight. No bed, no pillow, nobody.",
};

/** What is left to do, once the pictures come. */
const AFTER =
  "Jede Seite ansehen: nur wer genannt ist, jede Figur einmal, kein Tier auf den leeren Seiten, die Mulde / das Loch / die blanke Stelle mitten im Bild, die Taschenlampe auf „taschenlampe“ und „lampe“ aus. Oma wie in buch-oma-fuchs.webp (Dutt, runde Brille, grüner Schal), nicht grau am ganzen Körper. Danach auf dem Dev-Server /schnee-deckt-zu/ durchblättern und in src/games/snowblanket/snowBlanket.ts die Boxen der Decken (Schnee, Erde, Blatt, Rinde, Moos), der Schläfer und der Lichter auf die gemalten Stellen schieben (die Decke ganz über der Mulde, der Schläfer ganz darunter, die Bettdecke bis ans Kinn, der Schein der Taschenlampe um die Lampe). Jede fertige id in MADE in src/games/snowblanket/snowBlanketPictures.ts. Wenn SNOW_BLANKET_PICTURE_QUEUE leer ist: /schnee-deckt-zu/ aus WAITING_PATHS in src/content/seo.ts und aus WAITING_PAGES in src/content/sharePictures.ts nehmen (Teilen-Bild aus „draussen“ mit Text in allen Sprachen), die Geschichte in den Suchtexten von /grosses-bett/ und „/“ und in BED_STORY_BLURB (src/games/bedstory/names.ts) in allen sieben Sprachen nennen, in tools/perfScenarios.ts einen Ablauf „schnee-deckt-zu“ anlegen (Schnee weg und wieder drauf, Taschenlampe aus), `bun run previews /grosses-bett/`, in src/games/snowblanket/CLAUDE.md und languageStatus.ts „veröffentlicht“ vermerken und die Auswahl der Geschichten in der gebauten Seite bei 844×390 und 1024×768 ansehen.";

const DATE = "2026-12-22";

/** The queue entry of a page's painted picture. */
export function snowBlanketPicture(page: SnowBlanketPage): QueuedPicture {
  return {
    id: `schnee-${page.id}`,
    file: pictureFile(page.id),
    use: `Schlaf gut, „The Snow Tucks Everyone In“: ${page.text}`,
    prompt: promptOf(page),
    aspect: "4:3",
    size: "1200x900",
    quality: 70,
    ...(page.from && { ref: [FROM[page.from].ref, ...(ROOM_FROM[page.id] ? [ROOM_FROM[page.id].ref] : [])] }),
    // Drawn from the story's own garden or room, sheets lost what must stay the same; the other pages share sheets.
    ...((page.from === "garten" || page.from === "zimmer") && { alone: "story picture" as const }),
    after: AFTER,
    date: DATE,
  };
}

/** The frame a part is painted in where its hole is not square (`src/games/lastlight/CLAUDE.md`: a part has the hole's shape); trimmed to its outline after. */
const SHAPE: Record<string, { aspect: string; size: string }> = {
  rinde: { aspect: "3:2", size: "768x512" },
};

/** The queue entry of a paper part. */
export function snowBlanketPart(part: string): QueuedPicture {
  return {
    id: `schnee-teil-${part}`,
    file: partFile(part),
    use: `Schlaf gut, „The Snow Tucks Everyone In“: bewegliches Teil „${part}“`,
    prompt: `${PARTS[part]} ${PART_END}`,
    ...(SHAPE[part] ?? { aspect: "1:1", size: "512x512" }),
    transparent: true,
    after: AFTER,
    date: DATE,
  };
}

/** The pictures that are made, by their queue id; the others wait in the queue. */
const MADE = new Set<string>([
  // Made on 22 December 2026 and looked at.
  "schnee-oma",
  "schnee-warm",
  "schnee-dunkel",
  "schnee-teil-rinde",
  "schnee-flocken",
  "schnee-zudecken",
  "schnee-taschenlampe",
  "schnee-igel",
  "schnee-knirschen",
  "schnee-tulpe",
  "schnee-frosch",
  "schnee-sterne",
  "schnee-marienkaefer",
  "schnee-bienen",
  "schnee-haselmaus",
  "schnee-gaehnen",
  "schnee-hummel",
  "schnee-heim",
  "schnee-decke",
  "schnee-lampe",
  "schnee-draussen",
  "schnee-ende",
  "schnee-teil-igel-schlaeft",
  "schnee-teil-schneehaufen",
  "schnee-teil-tulpe-schlaeft",
  "schnee-teil-erdscholle",
  "schnee-teil-frosch-schlaeft",
  "schnee-teil-eisschnee",
  "schnee-teil-marienkaefer-schlaeft",
  "schnee-teil-haselmaus-schlaeft",
  "schnee-teil-schneeblatt",
  "schnee-teil-hummel-schlaeft",
  "schnee-teil-moospolster",
  "schnee-teil-bettdecke",
]);

/** Every picture of the story still to make: the pages, then the parts. */
export const SNOW_BLANKET_PICTURE_QUEUE: QueuedPicture[] = [...SNOW_BLANKET_PAGES.map(snowBlanketPicture), ...Object.keys(PARTS).map(snowBlanketPart)].filter(
  (p) => !MADE.has(p.id),
);
