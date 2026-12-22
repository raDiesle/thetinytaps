import type { QueuedPicture } from "@/content/pictureQueue";
import { type Cast, NIGHT_WATCH_PAGES, type NightWatchPage } from "./nightWatch";

// The pictures of „Who Is Awake at Night?“ (`nightWatch.ts`), as the picture queue takes them until they are made
// (`/bild-erzeugen`, made in a Claude cloud session): a painted picture per page, and the paper parts that lie on it as
// cut-outs – a shutter, a bus door, a curtain, a boat, a gate and Bruno's door. What a flap hides is painted on the page
// (the baker, the passenger, the nurse, Papa Bear), the opening it covers painted plainly where its box lies, and the
// light round a window is no painting but CSS (`flapPicture.css`): the lighthouse's lamp and Bruno's lamp are painted
// unlit. Plain data, no picture imports. A made picture goes on `MADE`, so it leaves the queue; the prompts stay here, so
// a picture can be drawn again.

const DIR = "src/games/nightwatch/bilder";

/** The painted picture of a page. */
export const pictureFile = (id: string) => `${DIR}/wach-${id}.webp`;

/** A paper part's cut-out. */
export const partFile = (part: string) => `${DIR}/teile/${part}.webp`;

/** Bruno's room at night in „Sleep Tight“: the bed, the window with yellow curtains, the shelf, the red rug. */
const BRUNO_ROOM = "src/games/bedstory/bilder/bett-bruno-nacht.webp";

/** The dark bear family on the sofa: given only for the bears' fur (src/games/everyday/CLAUDE.md, `DARK_BEARS`). */
const DARK_BEARS = "src/games/everyday/bilder/geschwister-neuigkeit.webp";

/** What each page is drawn from, what that picture shows and what must not come along from it. */
const FROM: Record<NonNullable<NightWatchPage["from"]>, { ref: string[]; says: string }> = {
  zimmer: {
    ref: [BRUNO_ROOM, DARK_BEARS],
    says: "The first reference picture is Bruno's room: the same low light-wood bed against the back wall with the green blanket and the pillow with little blue boats, the small bedside table with its lamp, the window with yellow curtains on the left of the back wall, the shelf with a wooden toy boat and blocks, the round red rug, the same line style and colours. In that picture Papa Bear kneels beside the bed and Bruno lies in it: that was another moment, nobody keeps a pose from it. The second reference picture gives only the bears' dark-brown fur, faces, round ears and line style – nothing else of it: not its place, not its sofa, not its clothes, and nobody of it whom this page doesn't name.",
  },
  stadt: {
    ref: [pictureFile("zeigen")],
    says: "The town is the little harbor town seen through the window in the reference picture – the same houses with pointed roofs, colours, street, harbor and lighthouse, the same line style – now seen from where this page says. Bruno and Mama Bear at the window in that picture were another moment: they are not in this picture, and there is no window frame round it.",
  },
};

/** The light of a page, said in every prompt: a picture keeps its reference's light otherwise (`src/games/lastlight/CLAUDE.md`). */
const LIGHT: Record<NightWatchPage["light"], string> = {
  evening: "It is evening: dusk outside, the sky soft violet and peach, the room in warm soft lamplight.",
  late: "It is late evening: the sky deep blue with the first stars, lit windows and street lamps glowing warm yellow.",
  night: "It is night: dark blue moonlight and stars, the few lit windows warm yellow, everything still clearly seen.",
};

/** A bear's tail, said for every bear: Kita-Start's Mia once came with a fox's bushy tail. */
const BEAR_TAIL = "with only a tiny round bear tail, never a long bushy one";

/** Everyone who can be in a picture, each described with what they wear. Every description starts with their name. */
export const WHO: Record<Cast, string> = {
  bruno: `Bruno, a small bear toddler with dark-brown fur, as dark as a grown-up bear's – never light or reddish brown, as small as a toddler, in red pajamas with small white dots, ${BEAR_TAIL}`,
  mamaBaer: `Mama Bear, a grown-up bear woman with dark-brown fur like Bruno's, in a pink cardigan over a light-pink shirt and dark-blue trousers, ${BEAR_TAIL}`,
  papaBaer: `Papa Bear, a grown-up bear man with dark-brown fur like Bruno's, in a mustard-yellow sweater and grey trousers, ${BEAR_TAIL}`,
  baker: "the baker, a grown-up fox woman with orange fur, in a white baker's jacket, a white apron and a small white cap, flour on her paws",
  driver: `the bus driver, a grown-up bear man with light-brown fur and a round friendly face, in a light-blue shirt with a dark-blue cap, ${BEAR_TAIL}`,
  passenger: "the passenger, an old fox man with grey-white fur round his muzzle, in a brown coat and a flat cap, a little bag in his paw",
  nurse: "the nurse, a grown-up fox man with orange fur, in soft light-blue nurse's clothes, calm and kind",
  little: `the little one, a small bear girl with honey-brown fur in a pale-yellow nightgown, ${BEAR_TAIL}`,
};

/** Everyone in a page's picture. */
function castOf(page: NightWatchPage): string {
  if (!page.cast.length)
    return "Nobody is in this picture: no bear, no fox, no person, no character beside what is said here, nobody at a window or on the street.";
  const n = page.cast.length;
  return `Exactly ${n === 1 ? "one character" : `${n} characters, each once`}: ${page.cast.map((c) => WHO[c]).join("; ")}. Nobody else: only ONE of each in the whole picture, nobody more at a window, in a doorway or peeking in from an edge.`;
}

/** What the pages in Bruno's room keep, as the guides ask for a safe bed (Tapsi's Big Bed). */
export const SAFE_BED =
  "The bed is safe and calm: whoever lies in it lies fully inside it, never over its edge; besides the one pillow and the blanket nothing lies in the bed.";

/** Every page is full bleed. */
const END =
  "A calm, gentle bedtime picture in soft muted colours, everything still clearly seen, nothing scary: round friendly shapes, no dark figures, no eyes in the dark, no siren, no fire, no flashing lights. Every face is friendly and tender, with soft brows raised in a friendly curve. Everyone who is a fox or a bear wears clothes. The illustration fills the whole picture edge to edge (full bleed): no border, no frame, no white margin, no rounded corners, no vignette. No text, no letters, no numbers, no signs with writing.";

/** The prompt of a page's painted picture, without the style block. */
export function promptOf(page: NightWatchPage): string {
  return [
    page.from ? FROM[page.from].says : "",
    `This is the picture: ${page.picture}`,
    LIGHT[page.light],
    castOf(page),
    page.from === "zimmer" && /\bbed\b/.test(page.picture) ? SAFE_BED : "",
    END,
  ]
    .filter(Boolean)
    .join(" ");
}

/** Said of every cut-out: it lies on the painted pages as paper, so it brings no light, ground or edge of its own. */
const PART_END =
  "Only this one thing, drawn once, whole, with clear room on every side: nothing of it is cut off. No glow, no light rays, no shadow on the ground, no ground, no wall round it, no circle or disc behind it, no white outline, sticker edge or halo round it. Soft muted night colours, round friendly shapes. No text, no letters, no numbers.";

/** Said of a door, which lies on a tall box: the part is cut to the door afterwards (see `AFTER`). */
const TALL = "It is tall and narrow, standing upright, and fills the whole height of the picture from its top edge to its bottom edge.";

/**
 * What each part's picture shows. Each is painted in the shape of the opening it covers on its page (a square window, a
 * square gateway, a tall doorway), seen straight from the front.
 */
export const PARTS: Record<string, string> = {
  fensterladen:
    "One pair of wooden window shutters, closed, side by side and meeting in the middle, seen straight from the front, together about one and a half times as wide as they are tall and filling the picture from its left edge to its right edge, made of warm red-brown upright boards with a diagonal board across each, small dark iron hinges on the outer edges and two small round iron knobs where they meet, a little heart cut out near the top of each. Flat, no frame, no wall.",
  bustuer: `One single bus door leaf, closed, seen straight from the front: a blue metal frame round two tall glass panes, one above the other, the glass pale grey-blue and not see-through, a long silver handle bar on its right edge. ${TALL} No bus round it.`,
  gardine:
    "One single square curtain of soft pale-blue cloth with small white stars on it, hanging straight down in gentle folds from a thin wooden rod along its top edge, closed, seen straight from the front, not see-through.",
  boot: "One small friendly fishing boat on a little bit of calm dark-blue water, seen from the side, its bow pointing to the right: a red wooden hull, a small white cabin with one round warm-yellow window, and in the cabin's open door the captain, a grown-up bear man with dark-brown fur in a yellow raincoat and a blue woolly hat, with only a tiny round bear tail, holding the wheel and smiling. A small lamp on the cabin's roof.",
  garagentor:
    "One single square depot gate, closed, seen straight from the front, made of wide horizontal grey-green metal panels with a slim handle in the middle of its bottom edge. Flat, no frame, no wall, no writing.",
  zimmertuer: `One single plain wooden room door, closed, seen straight from the front, in light honey-coloured wood with two panels, a round brass door knob on its right edge and two small hinges on its left edge. ${TALL} No frame, no wall.`,
};

/** What is left to do, once the pictures come. */
const AFTER =
  "Jede Seite ansehen: nur wer genannt ist, jede Figur einmal, jeder Fuchs und Bär angezogen, Bruno dunkelbraun, nichts Unheimliches, das Fenster / Tor / die Türöffnung genau dort, wo die Klappe liegt, der Leuchtturm und Brunos Lampe unbeleuchtet (das Licht legt die App darauf). Die hohen Teile (bustuer, zimmertuer) links und rechts bis an die Tür zuschneiden, damit sie ihre hohe Box füllen. Danach auf dem Dev-Server /wer-ist-wach/ durchblättern und in src/games/nightwatch/nightWatch.ts die Boxen der Klappen, des Boots und der Lichter auf die gemalten Stellen schieben (Laden genau übers Bäckereifenster, Bustür über die Türöffnung, Gardine übers Krankenhausfenster, Boot von der See in den Hafen, Tor übers Depot-Tor, Zimmertür über die Türöffnung, Schein am Leuchtturm und an Brunos Lampe). Jede fertige id in MADE in src/games/nightwatch/nightWatchPictures.ts. Wenn NIGHT_WATCH_PICTURE_QUEUE leer ist: /wer-ist-wach/ aus WAITING_PATHS in src/content/seo.ts und aus WAITING_PAGES in src/content/sharePictures.ts nehmen (Teilen-Bild aus „draussen“ mit Text in allen Sprachen), die Geschichte in den Suchtexten von /grosses-bett/ und „/“ in allen sieben Sprachen nennen, in tools/perfScenarios.ts einen Ablauf „wer-ist-wach“ anlegen (Laden auf und zu, Lampe aus), `bun run previews /grosses-bett/`, in src/games/nightwatch/CLAUDE.md und languageStatus.ts „veröffentlicht“ vermerken und die Auswahl der Geschichten in der gebauten Seite bei 844×390 und 1024×768 ansehen.";

const DATE = "2026-12-22";

/** The queue entry of a page's painted picture. */
export function nightWatchPicture(page: NightWatchPage): QueuedPicture {
  return {
    id: `wach-${page.id}`,
    file: pictureFile(page.id),
    use: `Schlaf gut, „Who Is Awake at Night?“: ${page.text}`,
    prompt: promptOf(page),
    aspect: "4:3",
    size: "1200x900",
    quality: 70,
    ...(page.from && { ref: FROM[page.from].ref }),
    // Drawn from Bruno's room or the town of page „zeigen“, sheets lost what must stay the same (Last Light, Gefühle).
    ...(page.from && { alone: "story picture" as const }),
    after: AFTER,
    date: DATE,
  };
}

/** The frame a part is painted in where its hole is not square (`src/games/lastlight/CLAUDE.md`: a part has the hole's shape); trimmed to its outline after. */
const SHAPE: Record<string, { aspect: string; size: string }> = {
  fensterladen: { aspect: "4:3", size: "640x480" },
};

/** The queue entry of a paper part. */
export function nightWatchPart(part: string): QueuedPicture {
  return {
    id: `wach-teil-${part}`,
    file: partFile(part),
    use: `Schlaf gut, „Who Is Awake at Night?“: bewegliches Teil „${part}“`,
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
  "wach-strasse",
  "wach-tuer",
  "wach-teil-fensterladen",
  "wach-abend",
  "wach-frage",
  "wach-zeigen",
  "wach-baeckerei",
  "wach-bus",
  "wach-weiter",
  "wach-mond",
  "wach-krankenhaus",
  "wach-meer",
  "wach-leuchtturm",
  "wach-gaehnen",
  "wach-muell",
  "wach-schauen",
  "wach-lampe",
  "wach-dunkel",
  "wach-draussen",
  "wach-ende",
  "wach-teil-bustuer",
  "wach-teil-gardine",
  "wach-teil-boot",
  "wach-teil-garagentor",
  "wach-teil-zimmertuer",
]);

/** Every picture of the story still to make, for `src/content/pictureQueue.ts`. */
export const NIGHT_WATCH_PICTURE_QUEUE: QueuedPicture[] = [...NIGHT_WATCH_PAGES.map(nightWatchPicture), ...Object.keys(PARTS).map(nightWatchPart)].filter(
  (picture) => !MADE.has(picture.id),
);
