import type { QueuedPicture } from "@/content/pictureQueue";
import { type Cast, SLEEPY_HOUSE_PAGES, type SleepyHousePage } from "./sleepyHouse";

// The pictures of „The House That Couldn't Sleep“ (`sleepyHouse.ts`), as the picture queue takes them until they are
// made (`/bild-erzeugen`, made in a Claude cloud session): a painted background per page, and the paper parts that lie on
// it as cut-outs – the shutter, the drop, the fridge's door, the cupboard's door, the sock, the bathroom window and the
// curtain. The landing's light is no painting but CSS (`flapPicture.css`), so it can go out: its lamp is painted unlit.
// Every page is painted without its parts, the place each covers plainly seen and empty, in the shape of the part.
// Plain data, no picture imports. A made picture goes on `MADE`, so it leaves the queue; the prompts stay here.

const DIR = "src/games/sleepyhouse/bilder";

/** The painted picture of a page. */
export const pictureFile = (id: string) => `${DIR}/schlafhaus-${id}.webp`;

/** A paper part's cut-out. */
export const partFile = (part: string) => `${DIR}/teile/${part}.webp`;

/**
 * What each page is drawn from, what that picture shows and what must not come along from it. The family's rooms were
 * painted by day for other books: every page says its own time and light, since a page keeps its reference's light
 * unless told otherwise (lesson of „The Last Light in the Forest“, `src/games/lastlight/CLAUDE.md`).
 */
const FROM: Record<NonNullable<SleepyHousePage["from"]>, { ref: string; says: string }> = {
  familie: {
    ref: "src/components/bilder/buch-fuechse.webp",
    says: "Draw the foxes like the fox family in the reference picture – the same faces, fur, ears and line style – and nothing else of it: not its place, not its furniture, not its book, not its poses, and nobody of it whom this page doesn't name.",
  },
  haus: {
    ref: pictureFile("haus"),
    says: "Draw the very house of the reference picture again – the same shape, roof, windows, door, shutter and colours, the same garden and trees. In that reference picture it was early evening, windy, with every window lit: that was another moment.",
  },
  wohnzimmer: {
    ref: "src/games/milkchain/bilder/kette-fragen-nicht.webp",
    says: "This is the fox family's living room from the reference picture: the same window, armchair, sofa, rug, shelf and colours, the same line style. In that reference picture it is day, Mama sits on the sofa with a cup and Tapsi builds with blocks on the rug: that was another moment. Now it is evening, the lamps are on and the window is dark; the blocks and the cup are put away, and the foxes stand where this page says.",
  },
  kueche: {
    ref: "src/games/milkchain/bilder/kette-essen.webp",
    says: "This is the fox family's kitchen from the reference picture: the same cupboards, sink, tap, window, table and colours, the same line style. In that reference picture it is day and Papa and Tapsi eat at the table: that was another moment. Now it is evening, the window is dark, the table is cleared and empty, the high chair is gone, and only the foxes this page names are there.",
  },
  bad: {
    ref: "src/games/hairstory/bilder/haare-becher.webp",
    says: "This is the fox family's bathroom from the reference picture: the same tiles, bathtub, little stools, towel hook and colours, the same line style. In that reference picture Mama kneels with a shampoo bottle and Tapsi holds a red cup: that was another moment. Now it is evening, the cup and the bottle are put away, the sun lamp on the ceiling is a plain round light, and the foxes stand where this page says.",
  },
  zimmer: {
    ref: "src/games/bedstory/bilder/bett-machen.webp",
    says: "This is Tapsi's room from the reference picture: the same bed, bedding, lamp, window and colours, the same line style. In that reference picture it is day, the window is open and Mama and Tapsi make the bed with a plush bunny and a folded yellow blanket: that was another moment. Now it is night, the window is shut, and the bunny and the yellow blanket are not in this picture at all. The little moon night light at the socket glows softly only where this page says so; otherwise it is off.",
  },
};

/** Everyone in a page's picture, each described with what they wear there. */
function castOf(page: SleepyHousePage): string {
  if (!page.cast.length) return "Nobody is in this picture: no fox, no person, no character, no animal.";
  const who: Record<Cast, string> = {
    tapsi: "Tapsi, a small fox toddler with orange fur and a white muzzle, in light-blue pyjamas with small yellow stars",
    mama: "Mama, a grown-up fox woman with a small red flower behind one ear and no glasses, in a yellow sweater and brown trousers",
    papa: `Papa, a grown-up fox man with round glasses and no flower, in ${/Papa in pyjamas/.test(page.picture) ? "dark-green pyjamas" : "a green sweater and brown trousers"}`,
  };
  const n = page.cast.length;
  const two = page.cast.includes("mama") && page.cast.includes("papa") ? " Mama and Papa are two separate foxes." : "";
  return `Exactly ${n === 1 ? "one character" : `${n} characters, each once`}: ${page.cast.map((c) => who[c]).join("; ")}.${two} Nobody else: only ONE of each in the whole picture, nobody more peeking in from a door or an edge.`;
}

/** What the room's pages keep, as the guides ask for a safe bed (Tapsi's Big Bed). */
const SAFE_BED =
  "The bed is safe and calm: Tapsi lies fully inside it, never over the rail or the edge; besides one pillow and the blanket nothing lies in the bed.";

/** The landing's lamp is painted dark: its light is laid on by the app and goes out there. */
const UNLIT = "The ceiling lamp is not lit: plain pale paper, no glow, no shine, no light falling from it on anything.";

/** Where a paper part will lie, the page shows the place it covers plainly and empty. */
const EMPTY_PLACE = "Where this page says a thing is not there, leave its place plainly empty and seen: the app lays that thing on it.";

/** Every page is full bleed. */
const END =
  "A calm, gentle, cosy bedtime picture in soft muted evening colours, everything still clearly seen, nothing scary: round friendly shapes, no dark figures, no eyes in the dark, no faces on things. Every face is friendly and tender, with soft brows raised in a friendly curve. The illustration fills the whole picture edge to edge (full bleed): no border, no frame, no white margin, no rounded corners, no vignette. No text, no letters, no numbers.";

/** The prompt of a page's painted picture, without the style block. */
export function promptOf(page: SleepyHousePage): string {
  const room = page.from && page.from !== "familie" && page.from !== "haus";
  return [
    page.from ? FROM[page.from].says : "",
    room ? "Keep the reference's room, but take the camera this page asks for." : "",
    `This is the picture: ${page.picture}`,
    castOf(page),
    page.things.some((t) => t.lights?.length && !t.parts.length) ? UNLIT : "",
    page.things.some((t) => t.parts.length) ? EMPTY_PLACE : "",
    / in bed\b/.test(page.picture) ? SAFE_BED : "",
    END,
  ]
    .filter(Boolean)
    .join(" ");
}

/** Said of every cut-out: it lies on the painted pages as paper, so it brings no light, ground or edge of its own. */
const PART_END =
  "Only this one thing, drawn once, whole, with clear room on every side: nothing of it is cut off. No glow, no light rays, no shadow on the ground, no ground, no wall, no circle or disc behind it, no white outline, sticker edge or halo round it. Soft muted evening colours, round friendly shapes, no face. No text, no letters.";

/** What each part's picture shows, in the shape of the place it covers on its page. */
export const PARTS: Record<string, string> = {
  fensterladen:
    "One single tall narrow wooden inside window shutter, seen straight from the front, flat, about half as wide as it is tall, made of warm honey-brown upright boards with two cross boards, two small dark iron hinges at its right edge and a small round wooden knob at its left edge, filling the picture from its top edge to its bottom edge.",
  tropfen: "One single small round water drop, clear light blue with one soft white light in it, plump and friendly, pointed at the top like a drop.",
  kuehlschranktuer:
    "One single square cream-coloured fridge door, seen straight from the front, flat, with soft rounded corners and one long upright silver handle along its left edge. Shut, plain, nothing stuck on it.",
  schranktuer:
    "One single tall narrow wardrobe door of warm medium-brown wood, seen straight from the front, flat, about a third as wide as it is tall, with two simple inset panels one above the other, two small brass hinges at its left edge and a small round brass knob at its right edge, filling the picture from its top edge to its bottom edge.",
  socke:
    "One single soft, thick child's sock, light blue with small yellow stars like the pyjamas, a little crumpled, lying flat, seen from above, its heel and toe round.",
  badfenster:
    "One single small square window seen straight from the front, flat: a white frame round one clear glass pane with a faint dark-blue night and a soft reflection line in it, a small white handle at the middle of its top edge.",
  gardine:
    "One single square curtain of soft dark-blue cloth with small pale-yellow stars, hanging straight down in gentle folds from a row of small rings along its top edge, seen straight from the front, filling its square.",
};

/** What is left to do, once the pictures come. */
const AFTER =
  "Jede Seite ansehen: nur wer genannt ist, jede Figur einmal, das richtige Licht (Abend, später Nacht), und die Stellen, auf die ein Teil kommt, sichtbar leer (Fensterhälfte ohne Laden, Hahn ohne Tropfen, Kühlschrank ohne obere Tür, Schrank ohne Tür, leere Stufe, Badfenster ohne Scheibe, Fenster ohne Vorhang); die Deckenlampe im Flur unbeleuchtet. Danach auf dem Dev-Server /das-haus-schlaeft/ durchblättern und in src/games/sleepyhouse/sleepyHouse.ts die Boxen der Teile und des Lichts auf die gemalten Stellen schieben (Laden genau über der offenen Fensterhälfte, Tropfen am Wasserhahn, Kühlschrank- und Schranktür genau über der Öffnung, Socke auf der Stufe, Badfenster im Rahmen, Vorhang über dem Fenster). Jede fertige id in MADE in src/games/sleepyhouse/sleepyHousePictures.ts. Wenn SLEEPY_HOUSE_PICTURE_QUEUE leer ist: standIns.tsx und seinen Aufruf in story.ts löschen, die Geschichte veröffentlichen wie „The Last Light in the Forest“ (src/games/lastlight/CLAUDE.md): /das-haus-schlaeft/ aus WAITING_PATHS in src/content/seo.ts und aus WAITING_PAGES in src/content/sharePictures.ts nehmen (Teilen-Bild mit Text in allen Sprachen), die Geschichte in den Suchtexten von /grosses-bett/ und „/“ in allen sieben Sprachen nennen, in tools/perfScenarios.ts einen Ablauf „das-haus-schlaeft“ anlegen, `bun run previews /grosses-bett/`, und die Auswahl der Geschichten in der gebauten Seite bei 844×390 und 1024×768 ansehen.";

const DATE = "2026-12-22";

/** The queue entry of a page's painted picture. */
export function sleepyHousePicture(page: SleepyHousePage): QueuedPicture {
  return {
    id: `schlafhaus-${page.id}`,
    file: pictureFile(page.id),
    use: `Schlaf gut, „The House That Couldn't Sleep“: ${page.text}`,
    prompt: promptOf(page),
    aspect: "4:3",
    size: "1200x900",
    quality: 70,
    ...(page.from && { ref: [FROM[page.from].ref] }),
    // Drawn from the family's own rooms or the story's house, sheets lost what must stay the same (Last Light, December 2026).
    ...(page.from && page.from !== "familie" && { alone: "story picture" as const }),
    after: AFTER,
    date: DATE,
  };
}

/** The frame a part is painted in where its hole is not square (`src/games/lastlight/CLAUDE.md`: a part has the hole's shape); trimmed to its outline after. */
const SHAPE: Record<string, { aspect: string; size: string }> = {
  fensterladen: { aspect: "9:16", size: "432x768" },
  schranktuer: { aspect: "9:16", size: "432x768" },
};

/** The queue entry of a paper part. */
export function sleepyHousePart(part: string): QueuedPicture {
  return {
    id: `schlafhaus-teil-${part}`,
    file: partFile(part),
    use: `Schlaf gut, „The House That Couldn't Sleep“: bewegliches Teil „${part}“`,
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
  "schlafhaus-kueche",
  "schlafhaus-hahn",
  "schlafhaus-kuehlschrank",
  "schlafhaus-leise",
  "schlafhaus-zimmer",
  "schlafhaus-vorhang",
  "schlafhaus-bett",
  "schlafhaus-lauschen",
  "schlafhaus-haus",
  "schlafhaus-gaehnen",
  "schlafhaus-wach",
  "schlafhaus-los",
  "schlafhaus-laden",
  "schlafhaus-schrank",
  "schlafhaus-treppe",
  "schlafhaus-fluestern",
  "schlafhaus-flur",
  "schlafhaus-ausatmen",
  "schlafhaus-schnarchen",
  "schlafhaus-ende",
  "schlafhaus-teil-tropfen",
  "schlafhaus-teil-kuehlschranktuer",
  "schlafhaus-bad",
  "schlafhaus-teil-fensterladen",
  "schlafhaus-teil-schranktuer",
  "schlafhaus-teil-socke",
  "schlafhaus-teil-badfenster",
  "schlafhaus-teil-gardine",
]);

/** Every picture of the story still to make: the pages, then the parts. */
export const SLEEPY_HOUSE_PICTURE_QUEUE: QueuedPicture[] = [...SLEEPY_HOUSE_PAGES.map(sleepyHousePicture), ...Object.keys(PARTS).map(sleepyHousePart)].filter(
  (p) => !MADE.has(p.id),
);
