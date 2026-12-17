import type { PicturePrompt, PicturePromptSet } from "@/content/picturePrompts";
import type { QueuedPicture } from "@/content/pictureQueue";
import { ACTIVITIES, type DrawnGround, MARKS, REWARDS, SHEET_GROUNDS, type SheetGround, TASKS, THEMES, type ThemeGround } from "../catalog";
import { type PaintedSet, signFile } from "../daySigns";
import { picture } from "../pictures";
import { RITUALS } from "../rituals";

// Every picture the Belohnungstafel has, as the Gemini prompt it was made from, kept to change and make again
// (through the picture queue, /bild-erzeugen). All of them were made on 30 October 2026 (the user asked for them before
// reviewing) and show in place of the catalogue's emoji (pictures.tsx). Tapsi is the fox of
// „Aufs Töpfchen“, drawn after its first picture so it looks the same.

const DIR = "src/games/rewards/bilder";

/** The style block of /bild-erzeugen, without the background line (the stickers are cut out). */
const STYLE =
  "Children's picture-book illustration for 2–4 year olds. Soft, flat, rounded shapes with thick dark-purple outlines (#2a1e5c), bright friendly colours, gentle shading. No text, no letters, no numbers, no speech bubbles, no frames.";

/** Tapsi as in the potty story, word for word the same every time. */
const TAPSI =
  "Tapsi, a little fox cub (a toddler): orange fur, white muzzle and white belly, big dark eyes, pointy ears, a bushy tail with a white tip, wearing a light blue T-shirt and blue trousers";
const MAMA = "Mama fox, a grown-up fox with a yellow sweater and a small red flower behind one ear";
const PAPA = "Papa fox, a grown-up fox with a green sweater and round glasses";

/** Tapsi's first picture, for its look only. */
const TAPSI_REF = "src/games/potty/bilder/fox-essen.webp";
const REF_ONLY = "Use the reference picture only for how the fox looks and for the drawing style, not for the place or the pose. ";

/**
 * A task or reward picture: one action a two-year-old knows at a glance, small enough for a field. Free-standing, never
 * „inside a circle“: asked for a round sticker, Gemini drew a disc that kept the magenta of the cut-out backdrop, or a
 * white ring, or a small circle on a white square.
 */
const STICKER =
  "One clear action a two-year-old recognises at a glance, only the few things the action needs, drawn as a free-standing cut-out illustration that fills most of the picture: no circle, disc, ring, frame or background shape behind it, no floor patch, nothing pink or magenta.";

/** What Tapsi does on each task's picture, by catalogue id. */
const TASK_ACTIONS: Record<string, string> = {
  zaehne: "stands at a small sink and brushes its teeth with a green toothbrush, a little white foam at the mouth, happy eyes",
  toepfchen: "sits proudly on a small round turquoise potty, trousers down at the ankles, the T-shirt covers the tummy, only fur shows, smiling",
  anziehen: "pulls its light blue T-shirt over its head, the head just coming out of the collar, one arm already in a sleeve",
  bett: "sleeps peacefully in its own small bed under a yellow blanket, hugging a soft toy rabbit, a small moon in the corner",
  haende: "washes its paws at a small sink, lots of soap bubbles, water running from the tap",
  aufraeumen: "puts colourful toy blocks and a teddy bear into a red toy box, smiling",
  schuhe: "sits on the floor and pulls on a red shoe with a velcro strap, the other red shoe beside it",
  jacke: "puts on a yellow rain jacket, one arm in the sleeve, reaching for the other",
  probieren: "holds a fork with one small piece of broccoli in front of its open mouth, curious and brave",
  essen: "sits at a little table and eats soup by itself with a spoon, a bowl in front of it",
  tisch: "carries a plate and a cup carefully with both paws, proud, tongue a little out in concentration",
  baden: "sits in a bathtub full of foam and plays with a yellow rubber duck",
  haare:
    "sits in a small bathtub with foam on its head, holding a small washcloth over its eyes, smiling, while a few light blue water drops from a hand shower rinse the foam; the whole bathtub fits in the picture",
  nase: "blows its nose into a white tissue held with both paws, eyes closed",
  eincremen: "rubs white cream onto its arm, a small cream bottle next to it",
  anschnallen: "sits in a child car seat and clicks the buckle shut, smiling",
  hand: `walks on a pavement holding the paw of ${MAMA}, seen from the side, both smiling`,
  abschied: "waves goodbye with a big smile, a little backpack on its back, an open door behind it",
  helfen: "waters a flower pot with a small green watering can",
  schnuller: "puts its dummy (pacifier) into a small gift box with a ribbon, proud",
  schlafanzug: "pulls on striped pyjama trousers, sitting on the edge of a bed",
  kaemmen: "combs the fur on its head with a small comb in front of a round mirror",
  trinken: "drinks from a small cup with both paws, eyes happily closed",
  // The undressing beside each dressing (user request, 17 December 2026): the moment a piece comes off, plainly not on.
  ausziehen:
    "sits on a small stool in its white vest and underpants and pulls its blue trousers off one foot, its light blue T-shirt already lies folded on the stool beside it",
  "schuhe-aus": "sits on a low step in a hallway and pulls a red shoe off one foot, the other red shoe already stands on a low shoe rack beside it",
  "jacke-aus":
    "seen from the front, turned towards the viewer with its smiling face, hangs its yellow rain jacket on a low coat hook beside it, in its light blue T-shirt; the hook board is small and wholly in the picture",
  hausschuhe: "slips its feet into a pair of soft green slippers with little fox ears, sitting on the floor",
  muetze: "pulls a red woolly hat with a pompom over its ears, red mittens already on its paws, a scarf round its neck",
  gummistiefel: "steps into a pair of yellow rain boots, holding on to the top of one boot with both paws",
  gesicht: "washes its face with both paws at a small sink, a few water drops, a towel hanging beside the sink",
  windel: `lies on its back on a changing mat and laughs, holding its own feet, while ${MAMA} closes a fresh white diaper on it`,
  toilette:
    "sits on a small child's seat on a big white toilet, its feet on a little step stool, trousers down at the ankles, the T-shirt covers the tummy, only fur shows",
  waesche: "drops a pair of socks into a round laundry basket that is already half full of clothes",
  abraeumen: "puts its plate and cup into an open dishwasher, standing on tiptoe",
};

/** What Tapsi does on each card of the Tagesplan, by activity id: one moment of the day a toddler knows. */
const ACTIVITY_ACTIONS: Record<string, string> = {
  aufstehen: "sits up in a small wooden bed with a pillow and a yellow blanket over its legs, stretching both arms up with a big yawn; the whole bed shows",
  fruehstueck: "sits at a little table eating cereal from a bowl with a spoon, a glass of milk next to it",
  kita: "walks happily towards a small colourful kindergarten building with a little backpack on its back",
  mittagessen: "sits at a little table with a plate of noodles and vegetables, holding a fork",
  mittagsschlaf: "naps on a small mattress under a light blanket in daylight, hugging a soft toy rabbit",
  draussen: "runs across a green meadow under a tree, arms out, a ball in front of it",
  spielplatz: "sits on a swing on a playground, laughing, a small slide behind it",
  spielen: "builds a tower of colourful wooden blocks on the floor, concentrating",
  malen: "paints with a thick brush on a sheet of paper on a little table, colourful blobs on the paper",
  abendessen: "sits at a table in the evening eating a slice of bread, a small lamp hanging above (just the lamp, no light rays or glow)",
  vorlesen: `sits on the lap of ${PAPA} in an armchair, both looking at a picture book (the pages show only pictures)`,
  schlafen: "sleeps in its bed under a blue blanket at night, a crescent moon and stars in the window",
  oma: "hugs a kind grandmother fox with grey fur, round glasses and a knitted cardigan, both smiling",
  freunde: "stands hand in hand with a little white rabbit friend and a little brown bear friend, all three side by side and laughing",
  einkaufen: "sits in the seat of a shopping trolley full of fruit and vegetables, holding a banana",
  ausflug: "walks along a forest path with a small backpack and a little water bottle, pointing ahead",
  schwimmen: "jumps into a small round children's pool wearing orange water wings, splashing; the whole pool fits in the picture",
  turnen: "does a forward roll on a blue gym mat, a small ball and a balance beam nearby",
  musik: "plays a small drum with two sticks, music notes in the air",
  arzt: "sits on an examination table while a friendly doctor bear with a stethoscope listens to its chest, Tapsi smiling",
  geburtstag:
    "sits at a little table in front of a round birthday cake with three lit candles (small yellow flames, no glow), a paper party hat on its head, beaming, two balloons behind it",
  urlaub: "stands barefoot on a sunny sandy beach with a red bucket and spade, a small sandcastle beside it, blue sea waves behind",
  // From other families' visual schedules and a Kita's day (research „tagesplan-karten“, 17 December 2026).
  snack: "sits on a small chair and bites into a red apple, a few slices of cucumber on a small plate beside it",
  morgenkreis:
    "sits cross-legged on a round blue rug together with a little white rabbit friend and a little brown bear friend, the three facing each other, all clapping their paws and singing",
  abholen: `runs with open arms towards ${MAMA}, who kneels at a small open garden gate with her arms open, both beaming; only the gate and a bit of fence, no building`,
  tagesmutter:
    "waves hello to a kind lady bear with an apron, who stands in an open front door and waves back; only the door in its frame with a doormat, no house round it",
  autofahren:
    "sits in a child car seat in the back of a small red car, seen from the side through the open window, holding a soft toy and looking out happily; the car has no face",
  bus: "sits at the window of a big yellow city bus and waves out, seen from the side; the whole bus shows and has no face",
  spazieren: "walks along a park path with colourful autumn leaves, holding a small leaf up in one paw",
  laufrad: "rides a small red balance bike without pedals, wearing a blue helmet, feet pushing off the ground",
  sandkasten: "sits in a sandbox and fills a red bucket with a small shovel, a sand cake shaped by a mould in front of it",
  garten: "kneels in a garden bed and pulls a big orange carrot out of the soil, a sunflower behind it",
  pfuetzen: "jumps into a puddle in yellow rain boots and a yellow rain jacket, water splashing up on both sides, laughing",
  schnee: "sits on a small wooden sledge sliding down a gentle snowy hill, wearing a red woolly hat, scarf and mittens, laughing",
  puzzle: "sits on the floor and puts the last piece into a big wooden puzzle with a picture of a cow",
  kneten: "squeezes and rolls colourful play dough on a little table, a play-dough snail and a ball in front of it",
  basteln: "glues paper shapes onto a sheet with a glue stick at a little table, child's safety scissors and coloured paper beside it",
  singen: "stands and sings into a red toy microphone held in one paw, mouth wide open, eyes open and bright, a few music notes floating in the air",
  tanzen: "dances, spinning on one foot with both arms up, a few music notes in the air",
  kochen: `stands on a small step stool at the kitchen counter beside ${PAPA}, both stirring a big bowl of salad with wooden spoons; no stove, no flames`,
  tiere: "kneels and fills a small bowl with cat food for a fluffy grey cat, who eats happily",
  ruhe: "lies relaxed in a big soft beanbag with a soft toy rabbit on its tummy, eyes open, smiling contentedly",
  kuscheln: `cuddles on a sofa with ${MAMA}, both arms round her, a soft blanket over their legs`,
  zoo: "stands at a low wooden fence at the zoo and looks up at a friendly young grey elephant behind it, pointing at it; the whole elephant with its tail fits in the picture",
  bibliothek:
    "sits on a little green cushion in front of a low shelf full of colourful books, holding an open picture book (the pages show only pictures); no other cushions, no shadows on the floor",
  zahnarzt: "sits in a dentist's chair and opens its mouth wide, laughing, while a friendly dentist bear in a white coat holds a small mirror",
  friseur:
    "sits on a booster cushion on a hairdresser's chair with a cape round its neck, beaming into a mirror, while a friendly hairdresser bear holds a comb and scissors",
};

/**
 * Who else stands on a task's or card's picture, by id; Tapsi alone where nobody is named. Every one once, since
 * Gemini otherwise draws a second Mama or a crowd of children.
 */
const CAST: Record<string, string> = {
  windel: "Exactly two characters, each once: Tapsi and Mama fox.",
  abholen: "Exactly two characters, each once: Tapsi and Mama fox.",
  kochen: "Exactly two characters, each once: Tapsi and Papa fox.",
  kuscheln: "Exactly two characters, each once: Tapsi and Mama fox.",
  tagesmutter: "Exactly two characters, each once: Tapsi and the lady bear.",
  zahnarzt: "Exactly two characters, each once: Tapsi and the dentist bear.",
  friseur: "Exactly two characters, each once: Tapsi and the hairdresser bear; the mirror shows only Tapsi's smiling face.",
  tiere: "Exactly two characters, each once: Tapsi and the grey cat.",
  zoo: "Exactly two characters, each once: Tapsi and the elephant.",
  morgenkreis: "Exactly three characters, each once: Tapsi, the rabbit and the bear cub.",
};

/**
 * Tapsi's face on every card (user request, 17 December 2026: „achte darauf, dass die Gesichter immer fröhlich
 * aussehen“): eight of the first cards came back frowning, worried, startled or blank and were redrawn.
 */
export const HAPPY_FACE =
  "Tapsi's face plainly shows that it is happy: a big warm smile with the corners of the mouth curved up, soft eyebrows raised in a friendly curve – never frowning, worried, sulky, startled or blank, also while it concentrates; open eyes are bright and cheerful. Everyone else in the picture smiles kindly too.";

/** What Tapsi (and its parents) do on each reward's picture, by catalogue id. */
const REWARD_SCENES: Record<string, string> = {
  spielplatz: `${TAPSI} slides down a small yellow slide on a playground, arms up, laughing; ${PAPA} waits at the bottom with open arms`,
  buch: `${TAPSI} cuddles on a sofa with ${MAMA}, who reads a big picture book to Tapsi (the open pages show only pictures)`,
  backen: `${TAPSI} bakes with ${PAPA}: both wear small aprons, Tapsi stirs a bowl of dough, a tray of cupcakes next to them`,
  kuscheln: `${TAPSI} gets a big hug from ${MAMA} and ${PAPA}, all three with eyes closed and happy smiles`,
  hoehle: `${TAPSI} peeks out of a cosy blanket fort made of two chairs and a big blanket, fairy lights inside`,
  seifenblasen: `${TAPSI} blows big shiny soap bubbles outside on a meadow, bubbles everywhere`,
  tanzen: `${TAPSI} dances with ${MAMA} in a living room, both spinning with arms out, a few music notes in the air`,
  malen: `${TAPSI} paints with a big brush on a large sheet of paper together with ${PAPA}, colourful blobs and a sun on the paper`,
  picknick: `${TAPSI} has a picnic with ${MAMA} and ${PAPA} on a red and white checked blanket in a meadow, a basket, apples and sandwiches`,
  laufrad: `${TAPSI} rides a small red balance bike without pedals, wearing a helmet, ${PAPA} walking behind`,
  freunde: `${TAPSI} plays in a sandpit with a little rabbit friend, both building a sandcastle and laughing`,
  zoo: `${TAPSI} stands at a low wooden fence at the zoo, holding the paw of ${MAMA}, and looks up at a friendly giraffe`,
  schwimmen: `${TAPSI} splashes in a children's pool wearing orange water wings, ${PAPA} in the water next to it`,
  eis: `${TAPSI} holds an ice cream cone with one pink scoop and licks it happily`,
};

/** Each mark as a sticker, by catalogue id. */
const MARK_LOOKS: Record<string, string> = {
  stern: "a big golden star with a happy face: two dot eyes, a smile, rosy cheeks",
  herz: "a plump red heart with a happy face: two dot eyes, a smile",
  blume: "a pink flower with five round petals and a yellow middle with a happy face",
  sonne: "a round yellow sun with short rounded rays and a happy face",
  kaefer: "a cute red ladybird with black dots, seen from above, with a smiling face",
  schmetterling: "a colourful butterfly with round wings in pink, yellow and blue, seen from the front, smiling",
  pfote: "a single orange fox paw print, round and soft",
  smiley: "a round yellow face with a big smile and closed happy eyes",
};

/** What decorates the top of a printed board, by theme id. */
const THEME_LOOKS: Record<string, string> = {
  sonne: "a sunny sky: a smiling sun on the left, small white clouds and a few birds",
  meer: "the sea: soft blue waves along the bottom, a little fish jumping, a sailing boat and a seagull",
  wiese: "a meadow: green grass along the bottom with daisies, a ladybird and a butterfly",
  beere: "berries: strawberries, raspberries and blueberries with green leaves scattered along the strip",
  nacht: "a calm night: a smiling crescent moon, small stars and soft clouds on dark blue",
};

const task = (id: string, use: string, action: string): PicturePrompt => ({
  id: `aufgabe-${id}`,
  file: `${DIR}/aufgabe-${id}.webp`,
  use,
  prompt: `${REF_ONLY}${STYLE} ${STICKER} ${TAPSI}, ${action}. ${HAPPY_FACE} ${CAST[id] ?? "Tapsi is the only character."}`,
  // At least 600 px, so a card is still sharp as a 5 cm photo print at 300 dpi.
  options: "--transparent --size 768",
  ref: [TAPSI_REF],
});

const TASK_PROMPTS = TASKS.map((t) => task(t.id, `Aufgabe „${t.label.de}“ (statt ${t.emoji})`, TASK_ACTIONS[t.id]));

/** The cards of the Tagesplan: like a task's picture, a moment Tapsi lives through. */
const STEP_PROMPTS: PicturePrompt[] = ACTIVITIES.map((a) => ({
  ...task(a.id, `Tagesplan-Karte „${a.label.de}“ (statt ${a.emoji})`, ACTIVITY_ACTIONS[a.id]),
  id: `schritt-${a.id}`,
  file: `${DIR}/schritt-${a.id}.webp`,
}));

/** What each ritual's card shows (H-58): Tapsi doing it with a grown-up beside it, as the book is read together. */
const RITUAL_SCENES: Record<string, string> = {
  mutmachen: `${TAPSI} stands in front of a round mirror with ${MAMA} kneeling beside it; both hold one paw on their heart, and Tapsi's reflection in the mirror smiles bravely`,
  erzaehlen: `${TAPSI}, a little backpack still on its back, sits on a small blue sofa next to ${PAPA} and tells him something with lively paws; Papa listens with a warm smile`,
  wiegehts: `${TAPSI} points at a big picture card that shows a small sun and a small rain cloud side by side, ${MAMA} kneels beside it and listens kindly`,
  gutenacht: `${TAPSI} lies in its small bed under a yellow blanket, ${PAPA} sits on the edge of the bed and gently strokes its head, a crescent moon in the window, both smiling softly`,
};

/** The ritual cards: like a step's picture, but with its grown-up; they wait in the picture queue until made. */
const RITUAL_PROMPTS: PicturePrompt[] = RITUALS.map((r) => ({
  id: `schritt-${r.id}`,
  file: `${DIR}/schritt-${r.id}.webp`,
  use: `Ritual-Karte „${r.label.de}“ im Tagesplan (statt ${r.emoji})`,
  prompt: `${REF_ONLY}${STYLE} ${STICKER} ${RITUAL_SCENES[r.id]}. Only these two characters.`,
  options: "--transparent --size 768",
  ref: [TAPSI_REF],
}));

/** The picture of Tapsi asleep (the Tagesplan's „Schlafen“), the bed and the night every night look follows. */
const SLEEP_REF = `${DIR}/schritt-schlafen.webp`;
/** The bear family of the book's menus, for how a bear child looks. */
const BEARS_REF = "src/components/bilder/buch-baeren.webp";

/**
 * A Countdown's nights (`NIGHT_LOOKS`, user feedback, November 2026: „das Kind sollte im Bett liegen“): the fox child's
 * night is the Tagesplan's „Schlafen“ picture; these are the others, drawn like it so they stand side by side. Small
 * enough to share one sheet of four.
 */
const NIGHT_SCENES: Record<string, string> = {
  fuechsin: `a little fox girl like Tapsi in the first reference (orange fur, white muzzle, pointy ears), with two short pigtails tied with small pink bows and a light pink pyjama top, sleeps peacefully on her back in a small wooden bed under a light purple blanket, eyes closed, a soft smile, her bushy tail with a white tip over the blanket's edge`,
  baer: `a little brown bear cub like the small bear in the second reference (round ears, light brown muzzle), in a light blue pyjama top, sleeps peacefully in a small wooden bed under a light blue blanket, eyes closed, a soft smile, hugging a small soft toy rabbit`,
  zusammen: `a little fox cub like Tapsi in the first reference and a little brown bear cub like the small bear in the second reference sleep side by side in one small wooden bed under one shared yellow blanket, heads on two pillows, eyes closed, soft smiles, the fox's tail peeking out`,
  mond: "a sleepy smiling crescent moon in soft yellow with closed eyes and a little nightcap, resting on a small fluffy cloud, three small golden stars around it; no animal",
};

/** The night looks besides the fox's, as cut-outs for the Countdown's fields. */
const NIGHT_PROMPTS: PicturePrompt[] = Object.entries(NIGHT_SCENES).map(([id, scene]) => ({
  id: `nacht-${id}`,
  file: `${DIR}/nacht-${id}.webp`,
  use: `Eine Nacht im Countdown „Wie lange warten?“: ${{ fuechsin: "Fuchsmädchen im Bett", baer: "Bärenkind im Bett", zusammen: "Fuchs und Bär zusammen im Bett", mond: "schlafender Mond" }[id]}`,
  prompt: `${REF_ONLY}${STYLE} ${STICKER} ${scene}. The whole bed fits in the picture. Nobody else, only ONE of each character in the whole picture.`,
  options: "--transparent --size 512",
  ref: [SLEEP_REF, BEARS_REF],
}));

const REWARD_PROMPTS: PicturePrompt[] = REWARDS.map((r) => ({
  id: `belohnung-${r.id}`,
  file: `${DIR}/belohnung-${r.id}.webp`,
  use: `Belohnung „${r.label.de}“ (statt ${r.emoji}), im Ziel-Feld und beim Fest`,
  prompt: `${REF_ONLY}${STYLE} ${STICKER} ${REWARD_SCENES[r.id]}. Nobody else.`,
  options: "--transparent --size 768",
  ref: [TAPSI_REF],
}));

/**
 * Line-art twins for black-and-white prints with „Felder zum Ausmalen“: the colour picture redrawn as outlines. When
 * made, the reference is the colour picture flattened onto white (the cut-out's transparent parts might come out black).
 */
const lineArt = (picture: PicturePrompt): PicturePrompt => ({
  id: `${picture.id}-linie`,
  file: picture.file.replace(".webp", "-linie.webp"),
  use: `Ausmalfassung von ${picture.id}`,
  prompt:
    "Redraw this exact picture as a colouring page for toddlers: only clean, thick, even black outlines on pure white, no colour, no grey, no shading, no filled areas. Keep every character, pose and thing exactly as it is, the same framing. No text, no letters.",
  options: "--size 768",
  ref: [picture.file],
});

/**
 * Tapsi jumping for joy in confetti: the party when a goal is reached, and the reward's picture of a chart „Ohne
 * Belohnung“, printed like any reward (user request, 4 December 2026).
 */
const FEST_PROMPT: PicturePrompt = {
  id: "fest",
  file: `${DIR}/fest.webp`,
  use: "Das große Fest, wenn das Ziel erreicht ist, und das Bild im Belohnungsfeld „Ohne Belohnung“",
  prompt: `${REF_ONLY}${STYLE} ${TAPSI}, jumps for joy with both arms up, mouth wide open laughing, colourful confetti and small golden stars falling all around. Tapsi is the only character.`,
  options: "--transparent --size 768",
  ref: [TAPSI_REF],
};

/** The prompts with the URL of each picture already in bilder/. */
const withPictures = (set: PicturePromptSet): PicturePromptSet => ({
  ...set,
  groups: set.groups.map((g) => ({ ...g, prompts: g.prompts.map((p) => ({ ...p, url: picture(p.file.slice(DIR.length + 1, -".webp".length)) })) })),
});

/** All picture prompts of the Belohnungstafel, shown on /management/. */
export const REWARDS_PICTURE_PROMPTS: PicturePromptSet = withPictures({
  id: "belohnungstafel",
  emoji: "🌟",
  title: "Belohnungstafel",
  date: "2026-10-28",
  intro:
    "Bilder, die die Emoji der Belohnungstafel ersetzen könnten – auf dem Bildschirm und im Ausdruck. Tapsi ist der Fuchs aus „Aufs Töpfchen“ (dessen erstes Bild ist die Referenz). Prüfen: Erkennt ein Zweijähriger die Aufgabe ohne Worte? Passt die Belohnung (Zeit zusammen)? Fehlt eine Aufgabe? Alle erzeugt am 30. Oktober 2026 (src/games/rewards/bilder/) und eingebaut; nur das Vorschaubild „tafel“ wartet noch auf eigene Vorschaubilder je Seite. Ein geändertes Bild wird einzeln neu erzeugt (Batch, je Bild etwa 2 Cent).",
  groups: [
    {
      title: "Aufgaben",
      note: "Freigestellt (transparent), 768 px (scharf auch als Fotoabzug). Jede Aufgabe des Katalogs, dazu vier, für die es kein Emoji gibt.",
      prompts: TASK_PROMPTS,
    },
    {
      title: "Tagesplan-Karten",
      note: "Freigestellt, 768 px: die Schritte eines Tages (Essen, Kita, Schlafen …) für den Tagesplan und seine Bildkarten zum Ausschneiden; Aufgaben wie Zähne putzen nehmen die Bilder oben.",
      prompts: STEP_PROMPTS,
    },
    {
      title: "Ritual-Karten",
      note: "Freigestellt, 768 px: die Rituale des Tagesplans (H-58, C-33) – Tapsi mit Mama oder Papa, gemacht am 4. November 2026.",
      prompts: RITUAL_PROMPTS,
    },
    {
      title: "Nächte im Countdown",
      note: "Freigestellt, 512 px: wie eine Nacht im Countdown „Wie lange warten?“ aussieht – das Kind im Bett (das Fuchskind ist „Schlafen“ vom Tagesplan) oder der Mond, gewählt mit einem Tippen auf eine Nacht. Bestellt am 5. November 2026.",
      prompts: NIGHT_PROMPTS,
    },
    { title: "Belohnungen", note: "Freigestellt, 768 px: im Ziel-Feld groß und beim Fest bildschirmfüllend.", prompts: REWARD_PROMPTS },
    {
      title: "Zeichen fürs Feld (Sticker)",
      note: "Freigestellt, 256 px; als 2×2-Raster billiger (--grid 2x2, je vier in einem Bild). Auch für den Ausschneidebogen.",
      prompts: MARKS.map((m) => ({
        id: `zeichen-${m.id}`,
        file: `${DIR}/zeichen-${m.id}.webp`,
        use: `Zeichen „${m.label.de}“ (statt ${m.emoji}) im Feld und auf dem Ausschneidebogen`,
        prompt: `${STYLE} A single sticker: ${MARK_LOOKS[m.id]}. Centred, nothing else.`,
        options: "--transparent --size 256",
      })),
    },
    {
      title: "Tapsi feiert",
      prompts: [
        FEST_PROMPT,
        {
          id: "stern-halten",
          file: `${DIR}/stern-halten.webp`,
          use: "Der große Stern, den das Kind antippt, gehalten von Tapsi",
          prompt: `${REF_ONLY}${STYLE} ${TAPSI}, holds a big shining golden star high above its head with both paws, proud and happy. Tapsi is the only character.`,
          options: "--transparent --size 768",
          ref: [TAPSI_REF],
        },
        {
          id: "tafel",
          file: `${DIR}/tafel.webp`,
          use: "Vorschaubild für Suchmaschinen und Links (og:image) und für die Seite /belohnungstafel/",
          prompt: `${REF_ONLY}${STYLE} Simple, uncluttered background. ${TAPSI}, stands next to a big chart on a wall and points at it happily. The chart is a grid of round fields, some with golden stars, some still empty; small pictures of a toothbrush and a potty mark its rows. No writing anywhere on the chart. Tapsi is the only character. Wide picture with calm space around.`,
          options: "--aspect 16:9 --size 1200x630",
          ref: [TAPSI_REF],
        },
      ],
    },
    {
      title: "Schmuck für den Ausdruck",
      note: "Ein schmaler Streifen oben auf der gedruckten Tafel, je Farbe einer; nur im Farbdruck.",
      prompts: THEMES.map((th) => ({
        id: `streifen-${th.id}`,
        file: `${DIR}/streifen-${th.id}.webp`,
        use: `Streifen für die Farbe ${th.label.de}`,
        prompt: `Children's picture-book illustration for 2–4 year olds. Soft, flat, rounded shapes with thick dark-purple outlines (#2a1e5c), bright friendly colours, gentle shading. No text, no letters, no numbers. A long, narrow decorative strip showing ${THEME_LOOKS[th.id]}, evenly spread from left to right, nothing important at the very ends (they may be cut off). The scene fills the whole picture from edge to edge: no border, margin, frame, outline round the strip or rounded corners.`,
        options: "--aspect 21:9 --size 1680x420",
      })),
    },
    {
      title: "Zum Ausmalen (Schwarz-weiß-Druck)",
      note: "Jedes Aufgaben-, Tagesplan- und Belohnungsbild noch einmal als Ausmalbild, mit dem farbigen als einziger Referenz – erst nachdem das farbige gelungen ist.",
      prompts: [...TASK_PROMPTS, ...STEP_PROMPTS, ...RITUAL_PROMPTS, ...NIGHT_PROMPTS, ...REWARD_PROMPTS, FEST_PROMPT].map(lineArt),
    },
  ],
});

/**
 * The ritual cards and the Countdown's nights with their line-art twins as the picture queue takes them
 * (src/content/pictureQueue.ts), until they are made.
 */
export const RITUAL_PICTURE_QUEUE: QueuedPicture[] = [...RITUAL_PROMPTS, ...NIGHT_PROMPTS]
  .flatMap((p) => [p, lineArt(p)])
  // A made picture leaves the queue by itself.
  .filter((p) => !picture(p.id))
  .map((p) => ({
    id: p.id,
    file: p.file,
    use: p.use,
    prompt: p.prompt,
    // The prompt already holds the style; nothing goes before it.
    style: "",
    aspect: "1:1",
    size: p.options.match(/--size (\d+)/)?.[1],
    ...(p.options.includes("--transparent") ? { transparent: true } : {}),
    ref: p.ref,
    date: p.id.startsWith("nacht-") ? "2026-11-05" : "2026-11-04",
  }));

/**
 * The tasks' and Tagesplan cards' pictures with their line-art twins as the picture queue takes them, until they are
 * made: a card new in the catalogue waits here for its picture (user request, 17 December 2026: many more cards).
 */
export const CARD_PICTURE_QUEUE: QueuedPicture[] = [...TASK_PROMPTS, ...STEP_PROMPTS]
  .flatMap((p) => [p, lineArt(p)])
  .filter((p) => !picture(p.id))
  .map((p) => ({
    id: p.id,
    file: p.file,
    use: p.use,
    prompt: p.prompt,
    style: "",
    aspect: "1:1",
    size: p.options.match(/--size (\d+)/)?.[1],
    ...(p.options.includes("--transparent") ? { transparent: true } : {}),
    ref: p.ref,
    date: "2026-12-17",
  }));

/**
 * The example photo of a child that stands where a chart being made has none (user request, 1 December 2026: an
 * example picture of a real-looking boy's or girl's face top left, `ChildPhoto`'s `ExamplePortrait`, by „Wer spielt?“),
 * pale and marked „wird nicht gedruckt“ – never on paper. Until it is made a drawn head stands there. A made child, no
 * real one: the prompt asks for a generic, friendly face, and the picture never leaves the editor.
 */
export const EXAMPLE_PHOTO_QUEUE: QueuedPicture[] = (
  [
    { id: "beispiel-kind-junge", who: "a cheerful little boy of about three years with short light-brown hair" },
    { id: "beispiel-kind-maedchen", who: "a cheerful little girl of about three years with shoulder-length dark-blonde hair in two small pigtails" },
  ] as const
)
  .map((child) => ({
    id: child.id,
    file: `${DIR}/${child.id}.webp`,
    use: `Belohnungstafel & Zeitplan: Beispielfoto des Kindes oben links, solange kein eigenes gewählt ist (${child.id.endsWith("junge") ? "Junge" : "Mädchen"})`,
    prompt: `A natural, realistic photo portrait of ${child.who}, head and shoulders, looking into the camera with a warm smile, in a plain colourful T-shirt. Soft daylight at home, a calm softly blurred light background. Framed like a family snapshot, the face in the upper middle with room around the head. Not a real or famous person, no text, no letters, no logo, no frame, no border.`,
    style: "",
    aspect: "4:5",
    size: "480x600",
    after:
      "Look at it on /belohnungstafel/ under „Bearbeiten“ on a chart without a photo, with „Wer spielt?“ on the boy and on the girl: the face must sit whole in the pale print top left, beside the struck printer in its corner.",
    date: "2026-12-01",
  }))
  // A made picture leaves the queue by itself.
  .filter((p) => !picture(p.id));

/**
 * The line-art twin of Tapsi jumping for joy (`fest-linie`): since a chart „Ohne Belohnung“ prints Tapsi in confetti in
 * its reward's field (user request, 4 December 2026), a black-and-white print to colour in needs it like every reward.
 * Until it is made `PartyPic` greys the colour picture with the sheet.
 */
export const FEST_LINE_QUEUE: QueuedPicture[] = [lineArt(FEST_PROMPT)]
  .map((p) => ({
    id: p.id,
    file: p.file,
    use: `Belohnungstafel & Zeitplan: ${p.use} – im Belohnungsfeld „Ohne Belohnung“ auf dem Schwarz-weiß-Druck zum Ausmalen`,
    prompt: p.prompt,
    style: "",
    aspect: "1:1",
    size: "768",
    ref: [`${DIR}/fest.webp`],
    after:
      "Flatten fest.webp onto white for the reference (its transparent parts may come out black). Then look at a chart „Ohne Belohnung“ under „Bearbeiten & Drucken“ → Drucken with „Schwarz-weiß zum Ausmalen“: the reward's field shows the outlines, not the greyed colour picture.",
    date: "2026-12-04",
  }))
  // A made picture leaves the queue by itself.
  .filter((p) => !picture(p.id));

/** A ground painted by Gemini: not „Schlicht“, and not one of the motifs drawn in code (`drawnGround.tsx`). */
type PaintedGround = Exclude<SheetGround, "none" | DrawnGround>;

/**
 * What each painted ground of a sheet shows round its edges („Stil“ → „Hintergrund“, `SHEET_GROUNDS`; user request,
 * 2 December 2026: the chart should look loved, not only its cards). A small world of its own along the border, never a
 * figure: no people, no fox or bear standing by.
 */
const FIRST_GROUND_MOTIFS: Record<Exclude<PaintedGround, ThemeGround>, string> = {
  sunny:
    "a sunny sky: a big friendly round sun with soft rays in one top corner, a light blue sky softly fading in along the top edge, small white clouds along the top and down both sides, a few small birds and a soft rainbow arc low in one bottom corner, light green grass tufts along the bottom edge",
  meadow:
    "a flowering meadow: soft grass with daisies, tulips, dandelions and clover along the bottom edge, a few flowers climbing up the sides, small butterflies and a ladybird near the top corners",
  sea: "a gentle seaside: soft waves along the bottom edge with shells, a starfish and pebbles in the sand, a small sailing boat at one side, a few seagulls and little clouds along the top",
  sky: "a sky of balloons: colourful round balloons on curly strings rising along the sides and corners, a few soft clouds and small paper stars along the top, a light breeze of tiny confetti dots near the edges",
  forest:
    "a friendly forest edge: small round fir and leaf trees along the bottom, red-capped mushrooms, ferns and acorns in the corners, a few autumn leaves and pine cones drifting along the sides",
  garden:
    "a berry garden: strawberry plants with red berries along the bottom, branches of raspberries and blueberries reaching in from the corners, small white blossoms and a few bees along the sides",
  stars:
    "a calm starry night: small soft stars and dots of light scattered along all four edges, a round crescent moon in one top corner, a few soft clouds and a paper star garland along the top",
};

/**
 * The grounds of a child's favourite theme (user request, 17 December 2026: „Themes, was Kinder mögen, wie Pferde,
 * Feuerwehr“): its world along the border like every ground – vehicles without faces, animals as real animals, nothing
 * frightening (no flames, no skulls, no weapons, no teeth bared).
 */
const THEME_GROUND_MOTIFS: Record<ThemeGround, string> = {
  horses:
    "a pony paddock: two or three friendly ponies and a foal grazing along the bottom edge on soft grass, a wooden fence running along the bottom and up one side, a horseshoe, hay bales and a few flowers in the corners, a small stable roof peeking in from one top corner",
  fire: "a fire station: a red fire engine with its ladder along the bottom edge, a smaller fire truck, a fire hydrant, a coiled fire hose, a firefighter's helmet and a spotted dalmatian dog in the corners, a red fire-station door peeking in from one top corner",
  dinos:
    "a friendly dinosaur valley: a round long-necked dinosaur and a small baby triceratops along the bottom edge among ferns and palm leaves, a few dinosaur eggs in a nest in one corner, a gentle volcano with a puff of white cloud far off in one top corner, a flying pterosaur near the top",
  digger:
    "a building site: a yellow excavator digging, a dump truck with a load of sand and a small cement mixer along the bottom edge, orange traffic cones and a pile of sand in the corners, a tall crane rising up one side to the top corner",
  trains:
    "a toy railway: a little steam locomotive pulling colourful wagons along a track that runs along the bottom edge, a small station with a roof in one corner, a signal and a tunnel in a green hill at one side, puffs of white steam drifting up",
  space:
    "outer space for little ones: a rocket with a soft trail rising up one side, colourful planets with rings, a round moon with craters, a satellite and many little stars along the edges, a pale blue-violet night softly fading in only near the border",
  farm: "a farm: a red barn in one bottom corner, a tractor, a cow, a pig, a sheep and a hen with chicks along the bottom edge on green grass, a wooden fence, sunflowers up one side and a silo in the other corner",
  undersea:
    "under the sea: colourful fish, a little turtle, an octopus, a seahorse and a crab among seaweed, corals and shells along the bottom edge and up the sides, small bubbles rising, light blue water softly fading in only near the border",
  unicorns:
    "a unicorn dreamland: two gentle white unicorns with pastel manes on soft clouds along the bottom edge, a rainbow arc in one top corner, little stars, hearts and flowers along the sides, pastel pink, lilac and mint",
  pirates:
    "a friendly pirate island: a small wooden pirate ship with patched sails along the bottom edge on gentle waves, a palm island with an open treasure chest of gold coins in one corner, a colourful parrot, a treasure map and a ship's wheel in the corners – no skulls, no swords",
  jungle:
    "a jungle: big green leaves and vines hanging in from the top corners, a monkey on a vine, a toucan, a parrot, a friendly elephant and a giraffe peeking in along the bottom edge and the sides, bright tropical flowers",
  pets: "cats and dogs at home: a sleeping cat on a cushion, a puppy with a ball, a kitten playing with a ball of wool and a dog bowl along the bottom edge, paw prints, a bone and a little fish-shaped toy along the sides",
  cars: "cars on a road: a road winding along the bottom edge with a little red car, a blue police car, a white ambulance, a yellow taxi and a bus driving on it, traffic lights and road signs without letters up the sides, small houses and trees in the corners",
  planes:
    "airplanes in the sky: a friendly passenger plane, a small propeller plane and a helicopter flying along the top edge among soft clouds, a hot-air balloon up one side, a little airport with a control tower and a runway along the bottom edge",
  football:
    "football: a green football pitch with white lines along the bottom edge, a small goal with a net in each bottom corner, footballs bouncing up the sides, a pennant garland and a little trophy cup in the top corners",
  penguins:
    "a snowy ice land: a family of penguins waddling and sliding on ice floes along the bottom edge, a seal on the ice, an igloo in one corner, snowflakes drifting along the sides and the top, light icy blue water near the border",
};

const SHEET_GROUND_MOTIFS: Record<PaintedGround, string> = { ...FIRST_GROUND_MOTIFS, ...THEME_GROUND_MOTIFS };

/** The two shapes a sheet's ground is painted in: a lying sheet's and, with „-hoch“, a standing one's (`SheetGround.tsx`). */
const SHEET_GROUND_SHAPES = [
  { suffix: "", aspect: "3:2", size: "1536x1024", words: "wide", where: "Bearbeiten (quer)" },
  { suffix: "-hoch", aspect: "2:3", size: "1024x1536", words: "tall", where: "Bearbeiten (hochkant)" },
] as const;

/**
 * The painted grounds of a chart's sheet, one per motif in both shapes (user request, 2 December 2026). „Stil“ offers a
 * ground only once both shapes are made (`groundsOffered`); until then the dev server shows its emoji in the corners.
 */
export const SHEET_GROUND_QUEUE: QueuedPicture[] = SHEET_GROUNDS.filter((ground) => ground.id !== "none" && !ground.drawn)
  .flatMap((ground) =>
    SHEET_GROUND_SHAPES.map((shape) => ({
      id: `grund-${ground.id}${shape.suffix}`,
      file: `${DIR}/grund-${ground.id}${shape.suffix}.webp`,
      use: `Belohnungstafel & Zeitplan: gemalter Hintergrund des Blatts „${ground.label.de}“ (Stil → Hintergrund), ${shape.suffix ? "hochkant" : "quer"}`,
      prompt: `A ${shape.words} children's picture-book border in warm watercolour and coloured pencil, as the background of a printable daily schedule for small children: ${SHEET_GROUND_MOTIFS[ground.id as PaintedGround]}. The motifs stand only along the edges and in the corners, small and calm like a border; the whole middle – about three quarters of the width and of the height – is plain, light, almost white paper, as picture cards will lie over it. Gentle paper texture, soft light colours. No people, no foxes, no bears, no faces on things, no text, no letters, no numbers, no frame line.`,
      style: "",
      aspect: shape.aspect,
      size: shape.size,
      after: `${
        shape.suffix
          ? ""
          : `Also cut its small picture for the „Stil“ button: \`sharp(file).resize(180, 120).webp({ quality: 80 })\` into ${DIR}/grund-${ground.id}-klein.webp. Where the search texts of /tagesplan/ and /belohnungstafel/ (seo.ts and every seo.<lang>.ts) don't name the painted backgrounds yet, add one sentence on them in all seven languages, naming only the grounds now made. `
      }Look at it on /tagesplan/ and /belohnungstafel/ under „Bearbeiten“ → Stil → Hintergrund „${ground.label.de}“ (${shape.where}, at 1400×900 and 844×390), then under „Drucken“ in the A4 preview (colour and grey) and on a Fotoposter: the cards must lie on the calm middle, the motifs only round them.`,
      // The sunny sky was a strip along the top until 6 December 2026 (user feedback: it covered only the top).
      date: ground.id === "sunny" ? "2026-12-06" : ground.id in THEME_GROUND_MOTIFS ? "2026-12-17" : "2026-12-02",
    })),
  )
  .filter((p) => !picture(p.id));

/**
 * The painted signs of the times of day (user request, 7 December 2026: „keine Emojis oder Favicons, sondern
 * Gemini-Bilder in guter Qualität“, and good ideas for how times of day can be shown to children): each set is one
 * request of three panels – morning, midday, evening – so its three signs are drawn alike, the same thing at three times
 * of day. Every set leans on what a toddler already knows of a day: the light through the window, the sun going up and
 * down, a house by day and by night, the animals that are awake then, and the day's own anchors (the rooster waking,
 * lunch, the bed). Until all three of a set are made the built site doesn't offer it (`setMade` in `daySigns.tsx`).
 */
const DAY_SIGN_SHARED =
  "Three panels side by side, each the sign for one time of day on a printable daily picture schedule for children of two to four: first MORNING, then MIDDAY, then EVENING. A sign a two-year-old recognises at a glance from across the room: big, simple, only the few things named, filling most of its panel. The three belong together: the same thing in the same drawing, size, line and place in each panel, only the time of day changes – morning in soft pink, orange and light gold, midday bright and clear with a high sun and blue, evening in calm deep blue with warm little lights. No people, no children, no foxes, no bears, no faces on anything unless named, no text, no letters, no numbers, no clock.";

/** Cut out: no shape behind the sign, so it stands on any sheet. */
const DAY_SIGN_CUTOUT =
  "Each sign is a free-standing cut-out illustration: no circle, disc, ring, frame, floor patch or background shape behind it, nothing pink or magenta round it.";

/** What each painted set shows, as its three panels. `landscape` is a whole little picture, the others are cut out. */
const DAY_SIGN_PANELS: Record<PaintedSet, { name: string; panels: Record<"morning" | "noon" | "evening", string>; whole?: boolean }> = {
  sky: {
    name: "Himmel (Fenster)",
    panels: {
      morning:
        "A child's bedroom window with a wooden frame and two curtains drawn aside; through the panes a soft pink-orange sunrise, the sun just peeking over a green hill, a little bird on the sill.",
      noon: "The same window, curtains open wide; through the panes a bright blue sky, the round yellow sun high up, one small white cloud.",
      evening:
        "The same window, curtains half closed; through the panes a deep blue night sky with a crescent moon and a few stars, a small night light glowing warm on the sill.",
    },
  },
  sun: {
    name: "Sonne & Mond",
    panels: {
      morning: "The sun just rising over a round green hill, a pink and orange dawn sky behind it.",
      noon: "The same hill; the sun high up, round and shining in a clear blue sky.",
      evening: "The same hill, dark now; the moon rising over it in a deep blue sky with the first stars.",
    },
  },
  landscape: {
    name: "Landschaft",
    whole: true,
    panels: {
      morning: "Sunrise: the sky pink and orange, the sun just over the hill behind the house, dew on the grass.",
      noon: "Bright midday: blue sky, the sun high above the house, a few flowers in the grass.",
      evening: "Night: dark blue sky with the moon and stars, the house dark but one window glowing warm yellow.",
    },
  },
  animals: {
    name: "Tiere",
    panels: {
      morning: "A small round songbird singing on a blossoming branch, a little rising sun behind it.",
      noon: "A plump friendly bumblebee flying to a big yellow sunflower in bright sunshine.",
      evening: "A round owl with big eyes sitting on a branch in front of a crescent moon.",
    },
  },
  routine: {
    name: "Hahn, Teller, Bett",
    panels: {
      morning: "A rooster crowing on a wooden fence post, a small sun rising behind it.",
      noon: "A child's plate of lunch – pasta, carrots and peas – with a child's spoon beside it, two or three short soft wavy lines of steam rising straight up (plain waves, never hooks, curls or question-mark shapes).",
      evening:
        "A cosy child's bed with a blue blanket and a pillow, a teddy tucked in, a small night light beside it, its little flame lit but with no glow, halo or coloured light around it.",
    },
  },
};

export const DAY_SIGN_QUEUE: QueuedPicture[] = (Object.keys(DAY_SIGN_PANELS) as PaintedSet[])
  .map((set): QueuedPicture => {
    const { name, panels, whole } = DAY_SIGN_PANELS[set];
    const parts = ["morning", "noon", "evening"] as const;
    return {
      id: signFile(set, "morning"),
      file: `${DIR}/${signFile(set, "morning")}.webp`,
      use: `Belohnungstafel & Zeitplan: die Zeichen der Tageszeiten „${name}“ (Morgen, Mittag, Abend), gewählt mit einem Tipp auf das Zeichen einer Tageszeit`,
      prompt: `${REF_ONLY.replace("how the fox looks and for ", "")}${STYLE} ${DAY_SIGN_SHARED} ${
        whole
          ? "Each panel is a whole small square picture to its edges: a little house with a red roof and a round tree beside it on a green hill, the same framing in all three."
          : DAY_SIGN_CUTOUT
      }`,
      style: "",
      panels: parts.map((part) => ({ file: `${DIR}/${signFile(set, part)}.webp`, prompt: panels[part] })),
      aspect: "1:1",
      size: "768",
      ...(whole ? {} : { transparent: true }),
      ref: [`${DIR}/schritt-aufstehen.webp`],
      after: `Look at the set on /tagesplan/?seite=bearbeiten: tap a time of day's sign, pick „${name}“ – each of the three must be told apart at a glance at the line's size and in the window's tile, and in the A4 preview under „Drucken“ in colour and grey. The built site offers the set by itself once all three files are there (\`setMade\`). Where the search texts of /tagesplan/ (seo.ts and every seo.<lang>.ts) don't name the painted time-of-day signs yet, add one sentence on them in all seven languages, naming only the sets now made.`,
      date: "2026-12-07",
    };
  })
  .filter((p) => !p.panels?.every((panel) => picture(panel.file.replace(/^.*\/|\.webp$/g, ""))));
