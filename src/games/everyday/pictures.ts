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
/**
 * Bruno, Mama Bear and Papa Bear on their sofa, all dark brown: given beside every page that draws the bear family
 * without a page of theirs to copy, since the family picture (`BEARS`) and the chapter books' rooms made them light
 * brown – on nine of the pages made on 21 December 2026 (`DARK_BEARS_LOOK`).
 */
const DARK_BEARS = "src/games/everyday/bilder/geschwister-neuigkeit.webp";
const GRANDMA = "src/components/bilder/buch-oma-baer.webp";

/** A bear's tail, said for every bear: Kita-Start's Mia once came with a fox's bushy tail. */
const BEAR_TAIL = "with only a tiny round bear tail, never a long bushy one";

/** The fox family as the app draws it: Papa with glasses in green, Mama with a flower in yellow, the child in light blue. */
const FOXES = "src/components/bilder/buch-fuechse.webp";

/**
 * Tapsi's clothes: pyjamas where the page says so (a child ill at home), vest and pants at the check-up („Tapsi at the
 * Children's Doctor“), else the light-blue clothes of the chapter books.
 */
const tapsiWears = (page: EverydayPage) =>
  /pyjamas/.test(page.picture)
    ? "light-blue pyjamas with small yellow stars"
    : /vest and pants/.test(page.picture)
      ? "only a plain white vest and small plain white pants, no T-shirt and no trousers"
      : "a light-blue T-shirt and light-blue trousers";

/**
 * Bruno's clothes: his red T-shirt and blue dungarees, unless the page's picture text says otherwise by one of these
 * phrases – getting dressed at Grandma's („I Get Dressed!“) goes from pyjamas over a nappy to the green jumper.
 */
function brunoWears(page: EverydayPage) {
  if (atPool(page)) return "in red swimming trunks with small white dots";
  if (/Bruno in only a nappy/.test(page.picture)) return "wearing only a white nappy";
  if (/Bruno in his red T-shirt and nappy/.test(page.picture)) return "in a red T-shirt and a white nappy, his blue dungarees not on yet";
  // „Bye-Bye, Diaper!“: at home, learning to use the potty, he wears his new underpants without dungarees.
  if (/Bruno in his red T-shirt and underpants/.test(page.picture))
    return "in a red T-shirt and small white children's underpants with little blue rockets, no nappy and no dungarees";
  if (/Bruno in pyjamas/.test(page.picture)) return "in red pyjamas with small white dots";
  if (/Bruno in the green jumper/.test(page.picture))
    return "in a green knitted jumper with a big white snowflake on its front over his red T-shirt, the red collar just showing, and blue dungarees";
  return "in a red T-shirt and blue dungarees";
}

/** Whether a page is at the indoor pool: its hall or its changing room, where Bruno and Papa Bear wear swimming trunks. */
const atPool = (page: EverydayPage) => page.place === "schwimmbad" || page.place === "umkleide";

/** Everyone who can be in a picture, in the same clothes as in the other books (Kita-Start, „Sleep Tight“, „Abstillen“). */
const WHO: Record<Cast, (page: EverydayPage) => string> = {
  // „dark-brown“ alone came out light brown three times in „A Baby Is Coming“ (16 December 2026), beside a picture
  // with a light-brown cub.
  bruno: (page) =>
    `Bruno, a small bear toddler with dark-brown fur, as dark as a grown-up bear's – never light or reddish brown, as small as a toddler, ${brunoWears(page)}, ${BEAR_TAIL}`,
  papa: (page) =>
    `Papa Bear, a grown-up bear man with dark-brown fur like Bruno's, ${atPool(page) ? "in dark-blue swimming trunks" : "in a mustard-yellow sweater and grey trousers"}, ${BEAR_TAIL}`,
  // „A Baby Is Coming“: her belly grows and is gone again once Juna is there; every other page says nothing of it.
  mama_baer: (page) =>
    `Mama Bear, a grown-up bear woman with dark-brown fur like Bruno's, in a pink cardigan over a light-pink shirt and dark-blue trousers${/big round belly/.test(page.picture) ? ", pregnant, with a big round belly under the light-pink shirt, the cardigan open over it" : page.cast.includes("baby") ? ", no longer pregnant" : ""}, ${BEAR_TAIL}`,
  oma: () =>
    `Grandma Bear, an elderly bear woman with warm brown fur, a grey tuft of hair on top of her head and small round golden glasses, in a lilac cardigan over a white blouse with a round collar and dark-blue trousers, ${BEAR_TAIL}`,
  tapsi: (page) => `Tapsi, a small fox toddler with orange fur and a white muzzle, in ${tapsiWears(page)}`,
  mama: (page) =>
    `Mama, a grown-up fox woman with a small red flower behind one ear, in a yellow sweater and brown trousers${/Mama[^.;]*red coat/.test(page.picture) ? ", with a red knee-length coat buttoned over them" : ""}`,
  papa_fuchs: () => "Papa, a grown-up fox man with round glasses, in a green sweater and brown trousers",
  lena: () =>
    `Lena, the babysitter, a young grown-up bear woman with light honey-brown fur and round ears, in a turquoise hoodie and dark-blue jeans, a small orange clip in her hair-tuft, ${BEAR_TAIL}`,
  // Lent to Tapsi at the check-up („eigenesherz“), her stethoscope is round Tapsi's neck: never a second one round hers.
  aerztin: (page) =>
    `the doctor, a grown-up bear woman with grey-brown fur and round ears, small square glasses, in a white doctor's coat over a light-green shirt${/wearing the doctor's stethoscope/.test(page.picture) ? "" : ", a stethoscope round her neck"}, ${BEAR_TAIL}`,
  pfleger: () =>
    `Theo the nurse, a grown-up bear man with light-brown fur and round ears and a kind smile, in light-blue scrubs (a short-sleeved light-blue top and light-blue trousers) and white soft shoes, ${BEAR_TAIL}`,
  onkel: () =>
    `Uncle Bear, a big grown-up bear man with dark-brown fur like Bruno's, a big bushy dark-brown beard and kind eyes, in a red-and-black checked flannel shirt and brown corduroy trousers, ${BEAR_TAIL}`,
  hundefrau: () =>
    `the dogs' owner, a grown-up bear woman with reddish-brown fur and round ears, in a dark-green rain jacket and blue jeans, a friendly face, ${BEAR_TAIL}`,
  grosser_hund: () =>
    "the big dog, a real dog, big and friendly, as tall as Mama's waist, with shaggy light-brown fur, floppy ears and a red collar, no lead; drawn as a real dog, not a person – it walks on four legs and wears no clothes",
  kleiner_hund: () =>
    "the little dog, a real dog, small, calm and old, white with brown patches, short legs, floppy ears and a blue collar, no lead; drawn as a real dog, not a person – it walks on four legs and wears no clothes",
  baecker: () =>
    `the baker, a grown-up bear man with light-brown fur and round ears, a round friendly face, in a white baker's jacket, a white apron and a small white baker's cap, ${BEAR_TAIL}`,
  ole: () =>
    `Ole, a bigger bear child of about five, taller than Bruno, with light-brown fur and round ears, in an orange T-shirt and green shorts, lively and loud, ${BEAR_TAIL}`,
  ida: () =>
    `Ida, a bigger bear child of about five, taller than Bruno, with honey-coloured fur and round ears, in a purple dress over striped leggings, laughing loudly, ${BEAR_TAIL}`,
  tante: () =>
    `Aunt Bear, a grown-up bear woman with chestnut-brown fur and round ears, in a bright orange blouse with big white dots and a long green skirt, chatty and cheerful, ${BEAR_TAIL}`,
  cousins: () =>
    `Bruno's two cousins, two bear children of about four, a little taller than Bruno, lively: a bear boy with grey-brown fur in a yellow T-shirt and blue shorts, and a bear girl with light-brown fur in a turquoise dress, both ${BEAR_TAIL}`,
  lina: () =>
    `Lina, the birthday child, a little bear girl as small as Tapsi with honey-brown fur and round ears, in a yellow party dress with white dots and a small golden paper crown on her head (no letters on it), ${BEAR_TAIL}`,
  linas_mama: () => `Lina's mama, a grown-up bear woman with honey-brown fur like Lina's and round ears, in a lilac blouse and grey trousers, ${BEAR_TAIL}`,
  mia: () =>
    `Mia, the daycare teacher of „Kita-Start“, a grown-up bear woman with honey-brown fur and round ears, in a teal cardigan over a white shirt and dark-blue trousers, her hair-tuft held by a small yellow clip, ${BEAR_TAIL}`,
  ben: () =>
    `Ben, a bear toddler of the daycare group with cream-coloured fur and round ears, much taller than all the other children (a whole head taller than Tapsi), in a dark-red sweater and grey trousers, ${BEAR_TAIL}`,
  ella: () =>
    `Ella, a little bear girl of the daycare group as small as Tapsi, with reddish-brown fur and round ears, in a pink sweater and blue leggings, sitting in a small light children's wheelchair with big blue wheels that she moves herself, cheerful and lively, ${BEAR_TAIL}`,
  mo: (page) =>
    /pyjamas/.test(page.picture)
      ? `Mo, a little bear boy as small as Tapsi, with grey-brown fur and round ears, in light-green pyjamas with small white moons, his round red children's glasses lying folded on the night table, ${BEAR_TAIL}`
      : `Mo, a little bear boy of the daycare group as small as Tapsi, with grey-brown fur and round ears, wearing round red children's glasses, in a green-and-white striped T-shirt and blue trousers, ${BEAR_TAIL}`,
  lotta: () =>
    `Lotta, the childminder of „Tapsi Goes to Lotta's“, a grown-up bear woman with warm chestnut-brown fur and round ears, in a mustard-yellow knitted cardigan over a white-and-red striped shirt and dark-green trousers, a red ribbon tied in her hair-tuft, ${BEAR_TAIL}`,
  emil: () => `Emil, Lotta's own child, a small bear toddler as tall as Tapsi with sandy-blond fur, in a teal T-shirt and red dungarees, ${BEAR_TAIL}`,
  hoppel: () =>
    "Hoppel, Bruno's old pet rabbit, a real rabbit drawn as an animal: brown with white patches, long soft ears, a little grey round his muzzle from old age; he sits or lies on four legs and wears no clothes – not a person and not a toy",
  mos_mama: () =>
    `Mo's mama, a grown-up bear woman with grey-brown fur exactly like Mo's – never golden or yellow-brown like Mia the teacher – and round ears, in a coral-red sweater and dark-blue jeans, her hair-tuft in a small bun, ${BEAR_TAIL}`,
  mos_papa: () =>
    `Mo's papa, a grown-up bear man with grey-brown fur like Mo's and round ears, a short trimmed beard, in a navy-blue hoodie and grey trousers, ${BEAR_TAIL}`,
  baby: () =>
    `Juna the baby, Bruno's newborn sister, a tiny baby bear with soft dark-brown fur and small round ears, much smaller than Bruno (about as long as his arm and tummy together), in a soft yellow romper with small white clouds, a real baby who cannot sit, stand or walk, ${BEAR_TAIL}`,
  zahnaerztin: (page) =>
    `the dentist, a grown-up bear woman with cream-coloured fur and round ears, a kind round face, in a light-violet short-sleeved tunic, white trousers and white soft shoes${/mask/.test(page.picture) ? "" : ", no mask and no gloves"}, ${BEAR_TAIL}`,
};

/** A cast member that stands for several characters, so the prompt counts them all. */
const GROUP_SIZE: Partial<Record<Cast, number>> = { cousins: 2 };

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
  pfleger: "Theo (the nurse, a bear man in light-blue scrubs)",
  onkel: "Uncle Bear (the bear man with the big beard)",
  hundefrau: "the dogs' owner (the bear woman in the green rain jacket)",
  grosser_hund: "the big dog",
  kleiner_hund: "the little dog",
  baecker: "the baker (the bear man in white)",
  ole: "Ole (the bigger bear child in orange)",
  ida: "Ida (the bigger bear child in purple)",
  tante: "Aunt Bear (the bear woman in the dotted orange blouse)",
  cousins: "the two cousins (the bear children in yellow and turquoise)",
  lina: "Lina (the little bear girl with the paper crown)",
  linas_mama: "Lina's mama (the bear woman in lilac)",
  mia: "Mia (the daycare teacher, a bear woman in a teal cardigan)",
  ben: "Ben (the tall bear child in dark red)",
  ella: "Ella (the little bear girl in the wheelchair)",
  mo: "Mo (the little bear boy with glasses)",
  lotta: "Lotta (the childminder, a bear woman in a mustard-yellow cardigan)",
  emil: "Emil (Lotta's small sandy-blond bear child)",
  hoppel: "Hoppel (the old brown-and-white rabbit)",
  mos_mama: "Mo's mama (the bear woman in the coral-red sweater)",
  mos_papa: "Mo's papa (the bear man in the navy-blue hoodie)",
  baby: "Juna (the tiny baby bear in the yellow romper)",
  zahnaerztin: "the dentist (the bear woman in the light-violet tunic)",
};

/** Whether a character is one of the fox family. */
const isFox = (c: Cast) => c === "tapsi" || c === "mama" || c === "papa_fuchs";

/**
 * What each place looks like, said on every page there, and the picture its first page is drawn from. Tapsi's home is
 * a place of the chapter books („Abstillen“, „Schnullerfee“): every page there is drawn from that book's picture, which
 * `was` says where the foxes stood in, so Gemini leaves those places empty (Tapsis Milchkette: without it six of twenty
 * pages kept a second Tapsi or Mama, or a tail lying on the rug).
 */
const PLACES: Record<Place, { text: string; ref: string; was?: string; firstRef?: string }> = {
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
  spielplatz: {
    text: "A friendly small playground in a park in daylight, seen at a child's eye height: on the left a sandpit with a low wooden edge, in the middle a wooden swing frame, on the right a small red slide, green grass, a wooden bench at the back, a few round trees and a path. There is exactly one sandpit, one swing frame, one slide and one bench – never a second of any, and none of them moves or goes from picture to picture.",
    ref: BEARS,
  },
  umzug: {
    text: "The street in front of the bear family's house in friendly daylight: a big plain light-blue moving van parked at the kerb with its back doors wide open and a wide ramp down to the pavement, a few closed moving boxes standing on the pavement beside it, the house's front door open behind, a tree and a low hedge.",
    ref: BEARS,
  },
  neues_zimmer: {
    text: "Bruno's new small bedroom in the bear family's new home, seen at a child's eye height: pale-yellow walls, a light wooden floor, a door on the left, a big window on the right with a wide white windowsill and a view of a green tree and the quiet street outside. What stands in the room changes from page to page as the picture says.",
    // Drawn from the made picture of the empty room in „We're Moving“, so a story whose first page there comes before
    // „umzug-fremd“ (the long „We're Moving“ looks at the room before the move) keeps the room of the pages made before.
    ref: `${DIR}/umzug-fremd.webp`,
  },
  krankenzimmer: {
    text: "A friendly, bright room in a children's hospital, seen at a child's eye height: on the left a child's hospital bed with low side rails, white sheets and a light-blue blanket, right beside it a low fold-out bed for a parent with a green blanket, a small bedside cabinet with a lamp between them, a chair by a big window at the back, a cheerful painting of a smiling sun and clouds on the wall without any words; no medical machines, tubes or needles.",
    ref: BEARS,
  },
  // „Bruno Goes to Hospital“ made long (21 December 2026): the way in, where the hospital is big and Bruno presses the
  // elevator's button himself.
  klinik_halle: {
    text: "The big, bright entrance hall of a children's hospital, seen at a child's eye height: a very high ceiling and tall windows with daylight, a shiny light floor, a long reception counter of light wood on the left with nobody behind it, a few green plants in big pots, friendly painted animals (a giraffe and an elephant) on the walls, and on the right a pair of silver elevator doors with one big round button beside them; no signs, no words, no medical machines.",
    ref: BEARS,
  },
  narkose: {
    text: "The bright, calm room before the operation in a children's hospital: a hospital trolley bed with white sheets and a soft pillow in the middle, soft light, light-green walls with a painted rainbow and clouds without any words, a small low trolley beside the bed with the soft breathing mask on it; no needles, no syringes, no sharp tools, no blood, no machines with screens.",
    ref: BEARS,
  },
  oma_zimmer: {
    text: "Grandma Bear's small cosy guest room where Bruno slept, in fresh winter morning light: on the left a small wooden bed with a colourful patchwork quilt, in the middle a soft round rug, on the right a wooden chest of drawers with a tall standing mirror beside it, at the back a window with light curtains, white snow on the sill and snowy trees outside.",
    ref: GRANDMA,
  },
  schnee: {
    text: "Grandma Bear's garden on a bright winter morning, covered in deep fresh snow: her little house with the green front door, snow on its roof and windowsills, a small fir tree with snow on its branches, a low wooden fence, a pale blue sky.",
    ref: GRANDMA,
  },
  kueche: {
    text: "The bear family's cosy kitchen at dinner time, seen at a child's eye height: a light wooden table in the middle with a wooden child's chair and a grown-up's chair side by side at it and a third chair at the table's other end, kitchen cupboards in soft green at the back, a window with warm evening light, a pot on the stove.",
    ref: BEARS,
  },
  flughafen: {
    text: "A bright, friendly airport hall with a high glass roof and soft daylight: on the left a security check with a low grey conveyor belt running through a small grey box tunnel with soft black flaps at both ends, in the middle a wide shiny floor, on the right a row of seats, at the back a big glass wall with a white plane standing outside. No other travellers, no screens, no signs.",
    ref: FOXES,
  },
  flugzeug: {
    text: "Inside a friendly passenger plane, seen from the aisle at a child's eye height: one row of three soft blue seats, the window seat beside an oval window, the seats in front with small folded tables, soft cabin light, no other passengers in sight.",
    ref: FOXES,
  },
  ferienzimmer: {
    text: "A simple bright holiday room in a seaside guest house in the evening: a white child's bed with a light-yellow blanket against the wall, a small wooden night table with a lamp, a big window with light curtains and the sea glowing in the sunset outside, an open suitcase on the floor.",
    ref: FOXES,
  },
  strand: {
    text: "A wide sandy beach on a sunny morning: pale sand in front, small gentle waves rolling onto the shore in the middle, the calm blue sea and a clear sky behind, a few shells in the sand; no one else on the beach.",
    ref: FOXES,
  },
  // Seen from the water, so the pool's edge is one straight line across the picture and nobody can stand „in the water“
  // on the tiles: in the first pictures (seen from the side along the pool) Papa stood on the walkway with his legs sunk
  // into the floor (user feedback, 21 December 2026). The showers are in the changing room (`umkleide`), never here.
  schwimmbad: {
    text: "A bright, friendly indoor swimming pool hall, seen from inside the learners' pool at a child's eye height: the pool's long straight tiled edge runs across the whole picture from left to right a little below its middle, its top just above the water's surface; in front of the edge, filling the lower part of the picture, the clear light-blue water of the pool, waist-deep for a grown-up, its bottom far down and only faintly seen; behind the edge a strip of dry pale tiled floor, then the back wall of pale-blue and white tiles with big windows and daylight high up. A grown-up standing in the pool has the water up to the waist, the swimming trunks wholly under the surface, the tiled edge about level with the grown-up's chest – never only knee- or shin-deep. No showers, no benches and no changing room in this hall, no other swimmers.",
    ref: BEARS,
  },
  // A room of its own beside the pool hall (user feedback, 21 December 2026): showering and changing happen here.
  // Drawn from the pool's first picture for the two bears in their swimming trunks, never for its hall.
  umkleide: {
    text: "The changing room of the indoor swimming pool, a warm bright room of its own – not the pool hall: no pool and no pool water anywhere in it. Seen at a child's eye height: on the left an open shower corner with three shower heads on a pale-blue tiled wall and a drain in the tiled floor; on the right a row of light-wooden changing cubicles with half-open doors, small lockers on the wall and a long low wooden bench in front of them; no other people.",
    ref: "src/games/everyday/bilder/schwimmbad-ankommen.webp",
    firstRef:
      "The first reference picture shows the pool hall, another room: take only Bruno's and Papa Bear's look from it – their fur, faces and swimming trunks –, never its pool, water, windows or poses.",
  },
  garten: {
    text: "The sunny green garden behind Tapsi's home in the morning: a lawn of green grass, a flower bed, a round tree giving shade, the house's back wall on one side with its garden door standing open, a blue sky.",
    ref: FOXES,
  },
  heimweg: {
    text: "A quiet footpath home in friendly late-afternoon light, seen at a child's eye height: a wide path of pale gravel running through green grass between low hedges, a few round trees, a lamppost, and at the far end of the path the bear family's house with its front door.",
    ref: BEARS,
  },
  park: {
    text: "A friendly green park in daylight, seen at a child's eye height: a wide meadow, a pale gravel path winding through it from the front to the back, a few big round trees, a wooden bench beside the path in the front, a small pond far at the back; no playground and nobody else.",
    ref: FOXES,
  },
  baeckerei: {
    text: "A small cosy bakery in fresh morning light, seen at a child's eye height: a wooden counter across the middle with a low glass front showing round rolls and buns, behind it a wooden shelf on the wall with round loaves of bread, a big window with light curtains on the left, the shop door with a little bell on the right; no signs, no prices, no words.",
    ref: FOXES,
  },
  oma_stube: {
    text: "Grandma Bear's cosy living room on her birthday afternoon, seen at a child's eye height: a big wooden table with a white tablecloth on the right, set with cups and plates, Grandma's soft green armchair on the left with a crocheted blanket over it, a round rug in the middle, a garland of small coloured paper flags without any letters across the wall, a doorway at the back on the left, a window with warm afternoon light.",
    ref: GRANDMA,
  },
  oma_kammer: {
    text: "A small quiet room in Grandma Bear's house, seen at a child's eye height: an old soft armchair with a lilac cushion and a low wooden footstool beside it, a small shelf of picture books, a lamp with warm soft light, a window with light curtains and a calm evening sky outside; nobody else, calm and soft.",
    ref: GRANDMA,
  },
  linas_tuer: {
    text: "In front of Lina's family's house on a sunny afternoon, seen at a child's eye height: a small white house with a blue front door, three round balloons (red, yellow, blue) tied to the door handle on strings, a doormat, flower pots on both sides of the door, a few steps of a path.",
    ref: FOXES,
  },
  geburtstag: {
    text: "Lina's family's bright living room decorated for a child's birthday, seen at a child's eye height: a low children's party table with a colourful tablecloth on the right, a light-blue sofa at the back, a soft round rug on the left, a garland of small coloured paper flags without any letters across the wall, a few round balloons in the corner, a window with afternoon sun.",
    ref: BEARS,
  },
  kita_raum: {
    text: "A bright play room of a daycare centre for toddlers, seen from the front: on the left a big low window with a white frame looking out onto the street, a low round wooden table with four small chairs in front of it; on the right a soft round play rug with wooden blocks, a low toy shelf with a toy truck, a doll and picture books; a small wooden chair at the back wall between them; a few children's paintings on the wall.",
    ref: "src/games/kitastory/bilder/kita-stuhl.webp",
    was: "Mama sits on a small chair at the wall with Tapsi on her lap, and Mia and Bruno build with blocks on the rug – Mama is not here now, and the small chair stands empty",
  },
  kita_garten: {
    text: "The garden of the daycare centre behind the house: a green lawn inside a low wooden fence, a sandpit with a wooden edge and a few sand toys in the front, a small slide on the right, a bush and a big tree with low branches on the left, the house's yellow back wall with a door in the background.",
    ref: "src/games/kitastory/bilder/kita-draussen.webp",
    was: "Tapsi and Bruno dig in the sandpit and Mia sits on its edge",
  },
  kita_flur: {
    text: "The cloakroom of a daycare centre for toddlers, seen from the front: along the back wall a row of low wooden cubbies with coat hooks, above every hook a small round picture sign (a yellow star, a sun, a fish, a flower, a car), small shoes under a long low wooden bench in front of them; on the left the green front door with a round window, on the right an open doorway into a bright play room.",
    ref: "src/games/kitastory/bilder/kita-ankommen.webp",
    was: "Mama and Tapsi come in through the front door and Mia kneels in front of them",
  },
  lotta_spielzimmer: {
    text: "The living room of a childminder's flat, made into a cosy play room for a few small children, seen from the front: on the left a big soft blue sofa with cushions; in the middle a round play rug with a wooden toy train track and a few wooden blocks; on the right a low open shelf with toy boxes, picture books and a doll; a small wooden play kitchen in the corner; a big window with plants and light curtains at the back. Homely, a family's living room, not a daycare centre.",
    ref: "src/games/childminder/bilder/tm-sofa.webp",
    was: "Mama sits on the blue sofa with Tapsi on her lap, Lotta sits on the play rug, Emil plays with the train, a baby sits with a block and a bigger girl looks at a book – the baby and the bigger girl are not here now",
  },
  lotta_flur: {
    text: "The small hallway of a childminder's ground-floor flat in an old apartment house, seen from inside at a child's eye height: on the left the flat's wooden front door standing wide open onto a bright stairwell, a doormat with a big flower in front of it; along the right wall a low row of five coat hooks at a child's height, above each a small round picture sign (a red ladybug, a sun, a fish, a flower, a car), a low shoe rack with small shoes and a little wooden bench under them; higher up a coat stand with two grown-up coats, a framed family photo and a plant; at the back an open doorway into a bright living room with toys. Homely, plainly a family's flat and not a daycare centre.",
    ref: "src/games/childminder/bilder/tm-besuch.webp",
    was: "Papa and Tapsi stand hand in hand on the doormat and Lotta kneels in front of them",
  },
  baerengarten: {
    text: "The bear family's garden behind their house, seen at a child's eye height: a green lawn, an old apple tree with a round crown on the right, beside it a small wooden rabbit hutch on short legs with a wire-mesh door, a flower bed with yellow flowers along a low wooden fence at the back, the house's back wall with an open garden door on the left, a soft blue sky.",
    ref: BEARS,
  },
  mos_mama: {
    text: "Mo's mama's small bright flat, seen at a child's eye height: on the left its red front door, in the middle a soft round orange rug, at the back a small grey sofa with yellow cushions under a window with daylight, on the right a white fridge beside a small kitchen counter, a plant in a pot.",
    ref: BEARS,
  },
  mos_papa: {
    text: "Mo's papa's small cosy flat, seen at a child's eye height: on the left its blue front door, in the middle a big green armchair on a striped rug, on the right a small child's bed against the wall beside a little night table with a small lamp, a window at the back, a low shelf with a few toys.",
    ref: BEARS,
  },
  baeren_schlafzimmer: {
    text: "Mama and Papa Bear's cosy bedroom, seen at a child's eye height: in the middle a big wooden double bed with white pillows and a soft moss-green blanket, its headboard against the back wall, a window with light curtains on the left, a night table with a small lamp on the right side of the bed, a soft round cream rug in front, warm cream walls. Right beside the bed on its right side is the place of the small baby cot, as the picture says.",
    ref: BEARS,
  },
  wochenzimmer: {
    text: "A friendly, bright room for mothers and their newborn babies in a hospital, seen at a child's eye height: in the middle a wide white hospital bed with big white pillows and a light-yellow blanket, beside it on the right a small see-through baby bed on a white frame with wheels, a chair with a soft blue seat on the left, a big window with daylight and light curtains at the back, a vase with a few yellow flowers on the windowsill; no medical machines, tubes or needles, no other patients.",
    ref: BEARS,
  },
  bad: {
    text: "Tapsi's warm, friendly family bathroom, seen from the front: a white bathtub along the back wall with a yellow rubber duck on its edge, light-blue tiles up to half the wall and warm cream walls above them, a soft round blue bath mat in front of the tub, a low wooden step at its left end, a low wooden shelf at its right end, a fluffy yellow hooded towel on a hook on the right wall, a small window with a green plant on the left. The tub is empty and dry, there is no water and no foam in it.",
    ref: "src/games/hairstory/bilder/haare-becher.webp",
    was: "Tapsi stands at the shelf holding up a red cup and a bottle of shampoo, and Mama kneels beside Tapsi – the red cup and the shampoo are gone now, and Mama is not here",
  },
  zahnarzt_warten: {
    text: "A small, bright, friendly waiting room at a dentist's, seen at a child's eye height: on the left the front door with a round window, along the back wall three light-wooden chairs with mint-green seats, a closed white door at the back on the right, in the middle of the floor a soft round mint-green rug with a big wooden toy crocodile on it, a big window with daylight, a plant in a pot; no signs, no posters with words, no other patients.",
    ref: BEARS,
  },
  vorsorge: {
    text: "A bright, friendly children's doctor's room for check-ups, seen at a child's eye height: on the left an examination couch with a white paper sheet, a chair beside it; on the back wall a tall painted giraffe as a height chart, without any numbers or marks; on the floor in front of it flat white floor scales with a blank little screen; on the right a low round children's table with two small chairs and a few wooden blocks on it, behind it a desk with a small lamp and a round stool on wheels; a big window with daylight; nothing sharp anywhere: no needles, no syringes, no pointed tools.",
    ref: BEARS,
  },
  baerenbad: {
    text: "The bear family's small, bright bathroom, seen at a child's eye height: on the left a white toilet with its lid, a little wooden step in front of it, a big round flush button on the wall above it; on the right a low white washbasin with a little wooden step in front of it and a soap dispenser; a soft green bath mat, a green towel on a hook, light-green tiles to half the wall and warm cream walls above, a small window with daylight; clean and friendly.",
    ref: BEARS,
  },
  zahnarzt_zimmer: {
    text: "A bright, friendly dentist's room for children, seen at a child's eye height: in the middle one big soft mint-green dentist's chair that can lie back and ride up and down, a soft round lamp on an arm above it, a small round white stool on wheels beside it, a low white cabinet with rounded corners at the back, a big window with daylight and a green tree outside, a cheerful picture of a smiling whale on the light-yellow wall; everything is tidied away: no drill, no syringes, no needles, no pointed or sharp tools, no hoses anywhere.",
    ref: BEARS,
  },
};

/**
 * The one swing of „First You, Then Me“ (user feedback, 21 December 2026): a second swing tied up over the bar came out
 * as one swing with two seats, differently on every page, so the playground has only this one, said alike on every page.
 */
const ONE_SWING =
  "The swing frame is a wooden A-frame: two slanted round wooden posts at each end and one round wooden top bar across them. From the middle of the top bar hangs one single swing: one flat red seat on two light ropes, the ropes tied round the bar side by side. It is the only swing in the whole picture: no second swing, no second seat, no empty ropes, nothing tied up or wound round the top bar. The frame and its swing look exactly like this on every page, only how high the seat swings changes.";

/** What comes back from page to page, so it stays the same – each only once. */
function thingsOf(page: EverydayPage): string[] {
  const things: string[] = [];
  // Told only „on the wooden bench at the back“, Gemini sat Grandma on a stool, a second bench or the sandpit's edge on
  // six of nineteen new playground pages of „First You, Then Me“, and on four of „Just Watching“ it drew a second bench in
  // front for her while the playground's own stood empty behind, a second sandpit and a hole dug in the grass beside it
  // (21 December 2026): on the playground, its one bench and one sandpit are said again on every page naming them.
  if (page.place === "spielplatz" && /\bbench\b/.test(page.picture))
    things.push(
      "Whoever sits on the bench sits on the playground's one wooden bench at the back, at its place in the first reference picture – no stool, chair, second bench or the sandpit's edge is added as a seat, no bench stands in front, and the bench is never left empty while someone sits elsewhere.",
    );
  if (page.place === "spielplatz" && /\bsand(pit)?\b/.test(page.picture))
    things.push(
      "There is one single sandpit with a low wooden edge, at its place in the first reference picture, and every digging, hole or sand heap is inside it – never a second sandpit, never a hole in the grass.",
    );
  // Bruno's mattress went missing on two night pages of „The Big Shadow“, and Mama Bear's toy train changed its look
  // between pages of „All by Myself“ (review, 21 December 2026).
  if (/\bmattress\b/.test(page.picture) && page.place === "kinderzimmer")
    things.push(
      "Bruno's mattress is one low mattress with a red blanket on the round rug right beside Tapsi's bed, at the same place on every page; it is never left out.",
    );
  if (/toy train/.test(page.picture) && /wheel/.test(page.picture))
    things.push(
      "The toy train is one small wooden engine of natural wood with a blue roof and four red wheels – one of them comes loose – the same on every page; there is only one.",
    );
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
  if (/moving box/.test(page.picture))
    things.push("The moving boxes are plain light-brown cardboard boxes closed with brown tape, with no writing, labels or pictures on them.");
  if (/Bruno's box/.test(page.picture))
    things.push("Bruno's box is a smaller light-brown cardboard box with one big red paw print painted on its side and no writing; there is only one.");
  if (/striped ball/.test(page.picture)) things.push("The striped ball is Bruno's small soft ball with red and white stripes; there is only one.");
  if (/green picture book/.test(page.picture))
    things.push("The picture book is Bruno's small square picture book with a green cover showing a yellow sun, no words on it; there is only one.");
  if (/Bruno's bed/.test(page.picture))
    things.push(
      "Bruno's bed is a small wooden child's bed with a blanket of blue and white checks and a white pillow; it is the same bed in the moving van and in the new room, and there is only one.",
    );
  if (/moving van/.test(page.picture))
    things.push("The moving van is big, plain and light blue, with no writing, letters or pictures on it; there is only one.");
  if (/wristband/.test(page.picture))
    things.push("The wristband is a soft plain light-blue band round Bruno's wrist with nothing written on it; there is only one.");
  if (/breathing mask/.test(page.picture))
    things.push(
      "The breathing mask is a small soft see-through child's mask for nose and mouth, on a short soft tube; it looks gentle, not scary, and there is no needle, syringe or sharp tool anywhere in the picture.",
    );
  if (/bandage/.test(page.picture))
    things.push("A bandage here is a soft clean white gauze bandage wound round the head over one ear; there is no blood anywhere.");
  if (/ice cream/.test(page.picture))
    things.push("The ice cream is a small paper tub of pale-yellow vanilla ice cream with a little wooden spoon; there is only one.");
  if (/two jumpers/.test(page.picture))
    things.push("The two jumpers are knitted: a green one with a big white snowflake on its front and a plain orange one; each only once.");
  else if (/green jumper/.test(page.picture)) things.push("The green jumper is knitted, with a big white snowflake on its front; there is only one.");
  if (/fresh nappy/.test(page.picture)) things.push("The fresh nappy is a plain white nappy; there is only one fresh one.");
  if (/changing mat/.test(page.picture))
    things.push(`The changing mat is a soft light-yellow padded mat lying on the ${/on the big bed/.test(page.picture) ? "bed" : "rug"}; there is only one.`);
  if (/striped sock/.test(page.picture)) things.push("The socks are small red-and-white striped socks, one pair.");
  if (/snow boots/.test(page.picture))
    things.push("The snow boots are a pair of small dark-blue children's snow boots with a white fleece rim; only one pair.");
  if (/woolly hat/.test(page.picture)) things.push("The woolly hat is Bruno's red knitted hat with a white bobble; there is only one.");
  if (/standing mirror/.test(page.picture))
    things.push(
      "The mirror is a tall standing mirror in a wooden frame; it only shows the reflection of whoever stands in front of it – the same characters, never anyone more.",
    );
  if (/digger/.test(page.picture))
    things.push("The toy digger is Tapsi's small yellow plastic toy excavator with a black arm and a little scoop, a toy for the sandpit; there is only one.");
  if (/bucket/.test(page.picture)) things.push("The sand bucket is Bruno's small red plastic toy bucket; there is only one.");
  if (/water bottle/.test(page.picture)) things.push("The water bottle is Papa's small green metal drinking bottle, cool to the touch; there is only one.");
  if (/single swing/.test(page.picture)) things.push(ONE_SWING);
  else if (page.place === "spielplatz") things.push("The wooden swing frame has two swings side by side, each a red seat on two ropes.");
  if (/broccoli/.test(page.picture))
    things.push("The broccoli is one small green floret of cooked broccoli, like a tiny tree; there is only one on Bruno's plate.");
  if (/blue plate/.test(page.picture)) things.push("Bruno's plate is a round blue child's plate; there is only one.");
  if (/tasting plate/.test(page.picture)) things.push("The tasting plate is a very small round yellow plate beside Bruno's blue plate; there is only one.");
  if (/suitcase/.test(page.picture)) things.push("The big suitcase is dark green with wheels; there is only one.");
  if (/conveyor belt/.test(page.picture))
    things.push("The conveyor belt and its box tunnel are plain grey, with no screens, words or pictures, and nothing sharp; there is only one.");
  if (/drinking beaker/.test(page.picture))
    things.push("The drinking beaker is a small green plastic children's beaker with a lid and a straw; there is only one.");
  if (/stroller/.test(page.picture))
    things.push("The stroller is Tapsi's small light-blue child's stroller with a sunshade, a seat and a safety bar; there is only one.");
  if (/nail scissors/.test(page.picture))
    things.push("The nail scissors are small children's nail scissors with round tips and a yellow handle; there is only one pair, and no claw is ever hurt.");
  if (/nail file/.test(page.picture)) things.push("The nail file is a short soft pink children's nail file; there is only one.");
  if (/sun-cream/.test(page.picture)) things.push("The sun-cream tube is a small white-and-orange tube; there is only one.");
  if (/sun hat/.test(page.picture)) things.push("Tapsi's sun hat is a small floppy yellow sun hat with a brim; there is only one.");
  if (/pebble/.test(page.picture)) things.push("The pebble is Bruno's small smooth grey pebble with one white stripe round it; there is only one.");
  if (/moon sheet/.test(page.picture))
    things.push(
      "The moon sheet is one big sheet of white paper taped to the wall beside the window, with three big yellow moons drawn on it in a row and nothing else; a moon crossed out has a thick red cross over it.",
    );
  if (/red crayon/.test(page.picture)) things.push("The red crayon is one thick red wax crayon; there is only one.");
  if (/tablet/.test(page.picture)) things.push("The tablet is a plain tablet with a dark frame and no logo; there is only one.");
  if (/red spade/.test(page.picture))
    things.push(
      "The red spade is a small red plastic toy spade for the sandpit; there is only one in the whole picture – where someone holds it, no other spade lies anywhere.",
    );
  if (/sandcastle/.test(page.picture)) things.push("The sandcastle is built of wet sand in the sandpit, with no flags; there is only one.");
  if (/seashell/.test(page.picture)) things.push("The seashell is one small white seashell; there is only one.");
  if (/star patch/.test(page.picture))
    things.push("The star patch is a small children's patch with yellow stars, on Tapsi's knee only; there is only one, and no blood anywhere.");
  if (/scrape/.test(page.picture)) things.push("The scrape is a tiny red graze on the knee, no blood running.");
  if (/ear defenders/.test(page.picture))
    things.push("The ear defenders are small soft children's ear defenders, light blue with a padded headband; there is only one pair.");
  if (/firework|coloured light/.test(page.picture))
    things.push("Fireworks are only seen small and far away in the sky outside the window, never inside the room and never close.");
  if (/yellow jacket/.test(page.picture))
    things.push("Bruno's jacket is a small yellow rain jacket with a big chunky blue zip down its front, worn over his red T-shirt; there is only one.");
  if (/jigsaw puzzle/.test(page.picture))
    things.push("The jigsaw puzzle is a simple wooden children's puzzle of a few big pieces showing a green tree and a blue sky, no words; there is only one.");
  if (/\bstick\b/.test(page.picture)) things.push("The stick is one plain wooden stick from a tree; there is only one.");
  if (/orange towel/.test(page.picture)) things.push("Bruno's towel is a big soft orange bath towel; there is only one.");
  if (/dream drawing/.test(page.picture))
    things.push(
      "The dream drawing is one sheet of white paper with a child's crayon drawing of a big round grey blob with two dot eyes – a silly scribble, not scary; there is only one.",
    );
  if (/grey crayon/.test(page.picture)) things.push("The grey crayon is one thick grey wax crayon; there is only one.");
  if (/patch tin/.test(page.picture)) things.push("The patch tin is a small round red tin full of children's patches in bright colours; there is only one.");
  if (/sticker star/.test(page.picture)) things.push("The sticker star is one small yellow paper sticker shaped like a star; there is only one.");
  if (/bowl of water/.test(page.picture)) things.push("The bowl of water is a small white bowl with a soft blue cloth beside it; there is only one.");
  if (/bunch of flowers/.test(page.picture)) things.push("The bunch of flowers is a small colourful bunch of garden flowers; there is only one.");
  if (/glass of water/.test(page.picture)) things.push("The glass of water is one small clear glass; there is only one.");
  if (/cream cake/.test(page.picture))
    things.push("Grandma's birthday cake is a round white cream cake with strawberries and a few short lit candles, no numbers or letters; there is only one.");
  if (/red ball/.test(page.picture)) things.push("The present is a small shiny red rubber ball, smaller than a child's head; there is only one.");
  if (/wrapping paper|present/.test(page.picture))
    things.push("The present is wrapped in plain yellow wrapping paper with a blue ribbon, no words or pictures on it; there is only one.");
  if (/paper crown/.test(page.picture)) things.push("Lina's paper crown is small and golden, with no letters or numbers; only Lina wears one.");
  if (/birthday cake/.test(page.picture))
    things.push(
      "The birthday cake is a round chocolate cake with colourful sprinkles, cut into slices, no candles with numbers and no letters; there is only one.",
    );
  if (/party bag/.test(page.picture)) things.push("The party bag is a small paper bag with coloured dots, no words; Tapsi has one.");
  if (/soap bubbles/.test(page.picture))
    things.push("The soap bubbles come from a small bubble wand dipped in a little bottle; the bubbles are round, shimmering and see-through.");
  if (/wheelchair/.test(page.picture))
    things.push(
      "Ella's wheelchair is a small light children's wheelchair with big blue wheels she pushes herself; there is only one, and only Ella sits in it.",
    );
  if (/red play ball/.test(page.picture)) things.push("The play ball is one big soft red ball; there is only one.");
  if (/crawl tunnel/.test(page.picture))
    things.push("The crawl tunnel is a long children's play tunnel of colourful fabric on the lawn, open at both ends; there is only one.");
  if (/apple slice/.test(page.picture)) things.push("The apple slices are a few thin slices of a red apple on a small white plate; there is only one plate.");
  if (/photo of the old home/.test(page.picture))
    things.push(
      "The photo of the old home is one small printed photo in a plain white wooden frame, showing only Bruno waving on the doorstep in front of an open front door; there is only one.",
    );
  if (/framed photo/.test(page.picture))
    things.push(
      "The photo is a small photo in a simple light wooden frame, showing a laughing bear woman, a small bear child and a little fox; there is only one.",
    );
  if (/painting/.test(page.picture))
    things.push(
      "The child's painting is a simple, colourful toddler's painting in thick brush strokes of a little orange fox and a big brown bear in a yellow sandpit, no letters; there is only one.",
    );
  if (/rabbit hutch/.test(page.picture))
    things.push("The rabbit hutch is a small wooden hutch on short legs with a wire-mesh door and straw inside; there is only one.");
  if (/cardboard box/.test(page.picture))
    things.push("The box is a plain light-brown cardboard box the size of a shoebox, lined with straw, with no writing on it; there is only one.");
  if (/photo album/.test(page.picture))
    things.push("The photo album is a small album with a blue cover; its photos show only Hoppel, the brown-and-white rabbit, no people.");
  if (/knitted elephant/.test(page.picture))
    things.push("The knitted elephant is Mo's soft light-grey knitted toy elephant with big floppy ears, a toy, not a living elephant; there is only one.");
  if (/week picture/.test(page.picture))
    things.push(
      "The week picture is a sheet of paper held on the fridge by a magnet, with a row of seven big painted circles, the first four red and the last three blue, no letters or numbers; there is only one.",
    );
  if (/travel bag/.test(page.picture)) things.push("The travel bag is a small soft green child's travel bag; there is only one.");
  if (/rabbit drawing/.test(page.picture))
    things.push(
      "The rabbit drawing is one sheet of white paper with a toddler's simple crayon drawing of a brown-and-white rabbit with long ears beside a big orange carrot, no letters; there is only one.",
    );
  if (/door drawing/.test(page.picture))
    things.push(
      "The door drawing is one sheet of white paper with a toddler's simple crayon drawing of a red door and a blue door side by side, no letters; there is only one.",
    );
  if (/his phone/.test(page.picture))
    things.push(
      "The phone is a plain smartphone; on its screen Mo's mama (the bear woman in the coral-red sweater) is seen small in a video call – only on the screen, not in the room – with no words or icons.",
    );
  if (/baby photo/.test(page.picture))
    things.push("The baby photo is one small photo showing only Bruno as a tiny newborn bear baby asleep in a yellow romper, nobody else on it.");
  if (/yellow romper/.test(page.picture))
    things.push("The yellow romper is one tiny soft yellow baby's romper with small white clouds; there is only one, and it is empty clothing here.");
  if (/baby cot/.test(page.picture))
    things.push("The baby cot is a small cot of light wood with upright bars all round, close beside the big bed, with a white mattress; there is only one.");
  if (/baby bed on wheels/.test(page.picture))
    things.push("The baby bed on wheels is a small see-through hospital baby bed on a white frame; there is only one, with only one baby.");
  if (/hospital bag/.test(page.picture)) things.push("The hospital bag is a plain blue soft bag with two handles; there is only one.");
  if (/Grandma's phone/.test(page.picture)) things.push("Grandma's phone is a plain smartphone, its back to us, no screen seen; there is only one.");
  if (/round bun/.test(page.picture)) things.push("The buns are small round golden-brown bread buns.");
  if (/\bpram\b/.test(page.picture)) things.push("The pram is a dark-blue pram with a hood and four wheels; there is only one.");
  if (page.place === "zahnarzt_warten")
    things.push(
      "The crocodile is a big wooden toy for children, painted green, as long as Tapsi is tall, friendly, its mouth wide open with two rows of rounded white wooden teeth; a toy, not a living animal; there is only one.",
    );
  if (page.place === "schwimmbad")
    things.push(
      "Whoever is in the water is inside the pool, in front of its edge, never on the tiled floor behind it: the water's surface crosses their body as a clear line, and below it their legs show faintly through the clear water, lighter and a little wobbly, standing on the pool's bottom – legs are never missing and never sink into the tiled floor. Whoever is out of the water is dry, on the tiles behind the edge or sitting on the edge with the feet hanging down into the water.",
    );
  if (/mouth mirror/.test(page.picture))
    things.push("The mouth mirror is a dentist's tiny round mirror on a thin smooth silver handle, nothing pointed; there is only one.");
  if (/teaspoon/.test(page.picture)) things.push("The teaspoon is one small silver teaspoon, used in play as a dentist's mirror; there is only one.");
  if (/red toothbrush/.test(page.picture)) things.push("The toothbrush is one small red children's toothbrush.");
  if (/yellow toothbrush/.test(page.picture)) things.push("Tapsi's new toothbrush is a small yellow children's toothbrush; there is only one yellow one.");
  if (/toy doctor's kit|toy stethoscope|toy ear light|toy hammer/.test(page.picture))
    things.push(
      "The toy doctor's kit is a small red plastic case for children; its toys are a chunky toy stethoscope of blue and yellow plastic, a toy ear light and a toy hammer of bright plastic – toys, nothing real, nothing pointed; each only once.",
    );
  if (/small grey ear light/.test(page.picture))
    things.push(
      "The ear light is the doctor's small grey ear light with a short, smooth, rounded black tip and a tiny light, nothing pointed or sharp; there is only one.",
    );
  if (/reflex hammer/.test(page.picture))
    things.push("The reflex hammer is small, with a thin silver handle and a soft red rubber triangle as its head; there is only one.");
  if (/lion sticker/.test(page.picture))
    things.push("The lion sticker is one small round sticker with a smiling yellow lion's face, no words; there is only one.");
  if (/wooden ruler/.test(page.picture)) things.push("The ruler is one flat, plain, light wooden ruler with no numbers or marks; there is only one.");
  if (/small card/.test(page.picture)) things.push("The card is one small blank white card with nothing written on it; there is only one.");
  if (/green potty/.test(page.picture))
    things.push(
      "The potty is a small round green children's potty with a high back, plain, no pictures or words; there is only one, and nothing is ever seen inside it.",
    );
  if (/travel potty/.test(page.picture)) things.push("The travel potty is a small red children's potty that folds flat into a bag; there is only one.");
  if (/floor cloth/.test(page.picture)) things.push("The floor cloth is one small soft yellow cloth; there is only one.");
  if (/rocket underpants/.test(page.picture)) things.push("The rocket underpants are small white children's underpants printed with little blue rockets.");
  if (/children's seat/.test(page.picture))
    things.push("The children's seat is a small blue plastic toilet seat for children, lying on the toilet's own seat; there is only one.");
  if (/puddle/.test(page.picture)) things.push("The puddle is small and clear, like a little spilt water on the floor; there is only one.");
  if (/blue toy spade/.test(page.picture)) things.push("The toy spade is a small blue plastic spade for the sandpit; there is only one.");
  if (/banana/.test(page.picture)) things.push("The banana is one ripe yellow banana, peeled, on a plain plate; there is only one.");
  if (/milk jug/.test(page.picture)) things.push("The milk jug is one small plain white jug; there is only one.");
  return things;
}

/** Said at the end of every prompt. */
const END =
  "Landscape picture with everything that matters in its middle, so a narrower cut still holds it. Everyone's face shows plainly what they feel, friendly and warm. The illustration fills the whole picture edge to edge (full bleed): no border, no frame, no white margin, no rounded corners, no vignette. No speech bubbles. No text, no letters, no numbers, also not on cars, signs or number plates.";

/** A page's prompt: place, who is there, what happens, the things that come back. */
function promptOf(story: EverydayStory, page: EverydayPage): string {
  const n = page.cast.reduce((sum, c) => sum + (GROUP_SIZE[c] ?? 1), 0);
  const cast = `Exactly ${n === 1 ? "one character" : `${n} characters, each once`}: ${page.cast.map((c) => WHO[c](page)).join("; ")}. Nobody else in the whole picture.`;
  const place = PLACES[page.place];
  // A place of the chapter books is redrawn from their picture, where the foxes stood at another moment.
  // A later page there is drawn from the story's first (or typical) page at that place, so its reference is that page.
  const first = baseOf(story, page);
  const later = first !== undefined;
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
        // Only where foxes are drawn: without one the second reference is the bears' picture (`refOf`).
        ...(later || !page.cast.some(isFox) ? [] : ["Draw the foxes like the fox family in the second reference picture: the same fur and faces."]),
      ]
    : later && continued(story, page)
      ? [
          `The first reference picture is the moment just before this one (there: ${first.picture}): keep the place exactly as it is there, and everyone exactly where they are there, sitting or standing in the same spot; only their faces and what they do change, as this page says.`,
        ]
      : later
        ? [
            // Told nothing, Gemini kept the reference's poses: the pool's splash page came back with Bruno crying at Papa's
            // leg on the tiles as on its first page (21 December 2026).
            `The first reference picture is this same place at another moment (there: ${first.picture}): keep the place as it is there, but draw each character only where and how this page says – never in a pose or spot of that picture.`,
          ]
        : [];
  const fault = later ? REFERENCE_FAULTS[`${story.id}-${first.id}`] : undefined;
  const newcomers = newcomersOf(story, page).map(
    (c) => `Draw ${NAMED[c]} exactly as in the last reference picture: the same face, fur, size and clothes; take nothing else from that picture.`,
  );
  // The bear family's picture is a sticker of Mama Bear reading to her cub: told nothing, Gemini copied it – the book,
  // the cub's light-blue shirt, and a third bear the page named was left out (16 December 2026, „geschwister-neuigkeit“).
  // Grandma's picture reads to a light-brown cub: Bruno came out light brown beside her and she read a book where the
  // page said she sings („geschwister-anruf“, „geschwister-vermissen“).
  const refs = refOf(story, page);
  // A fur page is told to give only the fur wherever it is not the page drawn from – also as the first reference, where
  // the family picture it replaced stood (`refOf`).
  const furOnly = (ref: string) => refs.includes(ref) && !(later && pictureFile(story, first) === ref);
  const bears = [
    ...(refs.includes(BEARS) ? [BEARS_ONLY_LOOK] : []),
    ...(refs.includes(GRANDMA) ? [bearFurOf(story) === DARK_BEARS ? GRANDMA_ONLY_LOOK : GRANDMA_ONLY_LOOK_OWN] : []),
    ...(furOnly(DARK_BEARS) ? [DARK_BEARS_LOOK] : []),
    ...(bearFurOf(story) !== DARK_BEARS && furOnly(bearFurOf(story)) ? [OWN_BEARS_LOOK] : []),
  ];
  return [
    place.text,
    ...redraw,
    ...(fault ? [fault] : []),
    ...(!later && place.firstRef ? [place.firstRef] : []),
    cast,
    page.picture,
    // Told only the pose, Gemini drew „Friends Again“'s push as children building, and the castle whole again before they
    // rebuild it (user feedback, 21 December 2026): the picture is told the sentence it has to show.
    `This picture must show plainly, as its biggest thing, what the sentence read aloud under it says: “${page.text}” – a child who can't read sees it happen. Never write the sentence or any word into the picture.`,
    ...newcomers,
    ...bears,
    ...thingsOf(page),
    END,
  ].join(" ");
}

/**
 * A mistake in an old page that later pages are drawn from, said wherever it is their first reference: „Verschieden“'s
 * group page shows Bruno twice, and eight pages drawn from it copied the second one (21 December 2026).
 */
const REFERENCE_FAULTS: Record<string, string> = {
  "verschieden-gruppe":
    "The first reference picture wrongly shows a second bear cub in blue dungarees, seen from behind on the rug: that one is nobody – there is only one Bruno, the one this page names, and that spot on the rug stays empty.",
};

/** Said where the bear family's picture is a reference: it gives the bears' look, never its scene. */
const BEARS_ONLY_LOOK =
  "The reference picture of the two bears shows only what the bears' fur and faces look like: take nothing else from it – not its picture book, not its pose, not its clothes. Every bear wears what this prompt says, and every character this prompt names is in the picture.";

/** Said where the dark bear family's picture is a reference (`DARK_BEARS`): it gives their fur colour, never its scene. */
const DARK_BEARS_LOOK =
  "The reference picture of Bruno, Mama Bear and Papa Bear on a sofa shows only the colour of their fur: all three are dark brown, Bruno as dark as his parents – draw them so, also where another reference picture shows lighter bears. Take nothing else from it: not its sofa, room, light or poses, and Mama Bear has a big round belly only where this prompt says so.";

/** Said where a story's own earlier page gives the bears' fur (`bearFurOf`): their colour as this story has drawn them. */
const OWN_BEARS_LOOK =
  "One reference picture is an earlier page of this same story with the bear family in it: it shows only the colour of their fur – Bruno, Mama Bear and Papa Bear keep exactly the fur colour they have there, Bruno's never lighter or darker than on that page, even where another reference picture shows a bear lighter or darker: that one is wrong in its fur. Take nothing else from it: not its room, light, poses or clothes.";

/** `GRANDMA_ONLY_LOOK` in a story whose bears keep the fur of its own pages (`OWN_BEARS`). */
const GRANDMA_ONLY_LOOK_OWN =
  "The reference picture of Grandma Bear with a cub shows only what Grandma Bear looks like: take nothing else from it – not the cub, its fur or its clothes, not the picture book, not the pose. Bruno keeps the fur colour he has in this story's own pictures among the references, and holds a book only where this prompt says so.";

/** Said where Grandma Bear's picture is a reference: it gives her look, never the cub or the book beside her. */
const GRANDMA_ONLY_LOOK =
  "The reference picture of Grandma Bear with a cub shows only what Grandma Bear looks like: take nothing else from it – not the cub, its light-brown fur or its clothes, not the picture book, not the pose. Bruno has dark-brown fur, darker than Grandma's, and holds a book only where this prompt says so.";

/** The first page of each place in a story, which the others there are drawn from. */
const firstAt = (story: EverydayStory, place: Place) => pagesOf(story).find((p) => p.place === place);

/**
 * Per story, the typical page its place's other pages are drawn from instead of the first (`/bild-erzeugen`: the picture
 * a place's pages come from shows the arrangement most of them have). The pool's first page has both bears on the dry
 * tiles, most of its pages Papa in the water: drawn from it, Papa stood „in the water“ on the tiles (21 December 2026),
 * so they come from „fragen“, Papa in the water and Bruno on the edge. Lotta's photo hangs in the Kita's hall only from
 * „haken“ on: drawn from the hall's first page, without it, „hallo“ put a bunny photo on a locker (21 December 2026).
 */
const TYPICAL: Record<string, string> = { schwimmbad: "fragen", lotta: "haken" };

/**
 * Pages that go on with the moment of the page named, everyone where they were (`<story>-<page>` → that page's id): drawn
 * from it rather than from the place's first page, and told to keep who is where. „Friends Again“'s breathing page,
 * drawn from the castle-building page, moved everyone to other seats and put Papa Bear on the sandpit's edge (user
 * feedback, 21 December 2026).
 */
const CONTINUES: Record<string, string> = {
  "wiedergut-atmen": "abstand",
  "verreisen-zeigen": "anruf",
  // Drawn from the move-in day's empty room, the bedtime pages after the crying one came in daylight without the lamp.
  "umzug-halten": "weinen",
  "umzug-abschied": "halten",
  "sonnencreme-nochmal": "schatten",
  // Drawn from the dinner's first page, Mama and Papa Bear swapped seats between two pages of one talk (22 December 2026).
  "besuch-aussuchen": "kennen",
};

/** The page a page goes on from, everyone kept where they were (`CONTINUES`). */
const continued = (story: EverydayStory, page: EverydayPage) => pagesOf(story).find((p) => p.id === CONTINUES[`${story.id}-${page.id}`]);

/** The page a page is drawn from: the page it goes on from, its place's typical page where there is one, else the place's first; none for the first itself. */
function baseOf(story: EverydayStory, page: EverydayPage): EverydayPage | undefined {
  const goesOn = continued(story, page);
  if (goesOn) return goesOn;
  const first = firstAt(story, page.place);
  if (!first || first === page) return undefined;
  const typical = pagesOf(story).find((p) => p.id === TYPICAL[story.id] && p.place === page.place);
  return typical && typical !== page ? typical : first;
}

/**
 * The old page of each story made long on the evening of 21 December 2026 (`OWN_BEARS`) whose bears the new pages take
 * their fur from: its first page with the bear family – „Der böse Traum“'s first, „nacht“, shows only Bruno, and without
 * Papa in a reference he came out light on four pages (21 December 2026), so it takes „licht“ with both. Named here, not
 * searched for in `MADE`, so new pages put on `MADE` never become the reference of the pages after them. The stories
 * missing here have no such page and take `DARK_BEARS`.
 */
const FUR_PAGE: Record<string, string> = {
  pieks: "ehrlich",
  traum: "licht",
  besuch: "kommt",
  zuschauen: "ankommen",
  fest: "ankommen",
  wut: "bauen",
  hauen: "sandkasten",
  allein: "jacke",
  anschnallen: "packen",
  anziehen: "aufwachen",
  probieren: "tisch",
  troesten: "rutschen",
  geschenk: "kuchen",
  verschieden: "gruppe",
  stopp: "spielen",
  nachhause: "rutschen",
  hoppel: "alt",
};

/**
 * Stories whose every page with the bear family is given its fur page, also where the page it is drawn from shows them
 * all: „Hoppel“'s living room, drawn from its evening page, came out with light bears in daylight (21 December 2026).
 */
const FUR_EVERY_PAGE = ["hoppel"];

/**
 * The picture a story's bears take their fur from where the page they are drawn from doesn't show them: the dark family
 * (`DARK_BEARS`), or in a story made long on the evening of 21 December 2026 its own old page with the bear family
 * (`FUR_PAGE`), so Bruno keeps the colour its old pages gave him (U-43: never a few pages dark among lighter ones in one
 * story). A story drawn again whole (`REDONE`) and one with no such page take the dark family.
 */
export function bearFurOf(story: EverydayStory): string {
  if (!OWN_BEARS.includes(story.id) || story.id in REDONE) return DARK_BEARS;
  const own = pagesOf(story).find((p) => p.id === FUR_PAGE[story.id]);
  return own ? pictureFile(story, own) : DARK_BEARS;
}

/** The bears drawn dark brown as in `DARK_BEARS`. */
const BEAR_FAMILY: Cast[] = ["bruno", "mama_baer", "papa"];

/** Who no family picture shows and who comes back at several places of a long story: drawn from the page that first shows them. */
const NEWCOMERS: Cast[] = ["baby", "zahnaerztin"];

/** The first page of a story a character is on. */
const firstWith = (story: EverydayStory, who: Cast) => pagesOf(story).find((p) => p.cast.includes(who));

/** The newcomers of a page whom its place's first page doesn't show, so their own first page has to be shown too. */
function newcomersOf(story: EverydayStory, page: EverydayPage): Cast[] {
  const first = firstAt(story, page.place);
  return NEWCOMERS.filter((who) => page.cast.includes(who) && firstWith(story, who) !== page && (first === page || !first?.cast.includes(who)));
}

/**
 * What a page is drawn from: a place's first page from the family pictures (Grandma's too where she is) – at a place of
 * the chapter books from that book's picture and the fox family –, every later page from that first one (or the
 * place's typical page, `TYPICAL`). A newcomer the
 * place's first page doesn't show is drawn from their own first page, always the last reference.
 */
function refOf(story: EverydayStory, page: EverydayPage): string[] {
  const first = baseOf(story, page);
  const newcomers = newcomersOf(story, page).map((who) => pictureFile(story, firstWith(story, who) ?? page));
  // The bear family comes out light brown unless a picture shows them dark: from the family picture, from a chapter
  // book's room, or beside a page of theirs that doesn't show the one newly there (Mama Bear at the hospital).
  const fur = bearFurOf(story);
  const drawn = BEAR_FAMILY.some((c) => page.cast.includes(c) && (FUR_EVERY_PAGE.includes(story.id) || !first?.cast.includes(c)));
  const dark = drawn && pictureFile(story, page) !== fur ? [fur] : [];
  if (first) return [...new Set([pictureFile(story, first), ...(page.cast.includes("oma") && page.place !== "oma" ? [GRANDMA] : []), ...dark, ...newcomers])];
  // Beside the bears' fur the family picture's light bears won: given both, Bruno came out light on six pages of the
  // second round (21 December 2026: „fest-teddy“, „gewitter-besuch“, „besuch-erzaehlen“), so it goes where the fur is given.
  return [
    ...new Set([
      PLACES[page.place].ref,
      ...(page.cast.some(isFox) ? [FOXES] : [BEARS]),
      ...(page.cast.includes("oma") ? [GRANDMA] : []),
      ...dark,
      ...newcomers,
    ]),
  ].filter((ref) => !(dark.length && ref === BEARS));
}

/** The rest, made long the same evening (user request: „idealerweise für alle“); their new pages keep the bears of their old ones (`bearFurOf`). */
const OWN_BEARS = [
  "pieks",
  "knie",
  "wiederkommen",
  "schatten",
  "traum",
  "gewitter",
  "silvester",
  "schwimmbad",
  "hund",
  "besuch",
  "zuschauen",
  "fest",
  "wut",
  "hauen",
  "abwechseln",
  "wiedergut",
  "allein",
  "anschnallen",
  "anziehen",
  "probieren",
  "krallen",
  "sonnencreme",
  "troesten",
  "geschenk",
  "verschieden",
  "stopp",
  "nachhause",
  "aufwachen",
  "hase",
  "hoppel",
];

/**
 * The short stories made long on 21 December 2026 (user request: everyday stories of some thirty pages, where a story
 * has that much to tell). Their pages from before stay as they were – text, picture, recordings – and the built site
 * shows only those until the new pages' pictures are made (`withPictures`), so the search page keeps telling the short
 * story until then and is told anew afterwards.
 */
const LONGER_2026_12_21 = ["krank", "krankenhaus", "umzug", "fliegen", "verreisen", "lotta", "zweizuhause", ...OWN_BEARS];

/** What is left once the last new picture of a story made long is there: its search texts tell the long story (those of `OWN_BEARS` were told anew with their pages). */
const afterLonger = (story: EverydayStory) =>
  OWN_BEARS.includes(story.id)
    ? `Wenn damit das letzte neue Bild von „${story.id}“ gemacht ist (die Geschichte wurde am Abend des 21. Dezember 2026 auf etwa dreißig Seiten verlängert, ihre alten Seiten blieben, wie sie waren): ihre Suchseite „/alltagsgeschichten/${story.id}/“ erzählt schon die lange Geschichte – mit den neuen Bildern vergleichen und nur ändern, was sie nicht zeigen, in allen sieben Sprachen; in src/games/everyday/CLAUDE.md vermerken, dass ihre neuen Bilder da sind, und in languageStatus.ts die Notiz der Geschichte nachziehen. Brunos Fell auf jedem neuen Bild mit den alten Seiten vergleichen (\`bearFurOf\`).`
    : `Wenn damit das letzte neue Bild von „${story.id}“ gemacht ist (die Geschichte wurde am 21. Dezember 2026 von etwa zehn auf etwa dreißig Seiten verlängert, ihre alten Seiten blieben, wie sie waren): ihre Suchseite „/alltagsgeschichten/${story.id}/“ in src/content/seo.ts und allen sechs seo.<Sprache>.ts neu erzählen – Titel, Beschreibung und Text sagen nun die lange Geschichte Abschnitt für Abschnitt, in allen sieben Sprachen (TRANSLATION-RULES.md) –, in src/games/everyday/CLAUDE.md vermerken, dass ihre neuen Bilder da sind, und in languageStatus.ts die Notiz der Geschichte nachziehen.${story.unlisted ? "" : ` Das Kartenbild (Bild „${story.cover}“) bleibt, es sei denn, ein neues Bild zeigt die Geschichte besser.`}`;

/** What is left once a story's last picture is made; a story without a card (`unlisted`) needs no card picture and stays unnamed in the book's text. */
const after = (story: EverydayStory) =>
  LONGER_2026_12_21.includes(story.id)
    ? afterLonger(story)
    : story.unlisted
      ? `Wenn damit das letzte Bild von „${story.id}“ gemacht ist: in src/games/everyday/CLAUDE.md vermerken, dass ihre Bilder da sind. Sie hat keine Karte (nur für Eltern, die sie suchen), also kein Kartenbild und kein \`bun run previews\`. Dann „/alltagsgeschichten/${story.id}/“ aus \`WAITING_PATHS\` in src/content/seo.ts nehmen (ihre Suchseite geht damit online); im Text des Buchs „/alltagsgeschichten/“ wird sie nicht genannt.`
      : `Wenn damit das letzte Bild von „${story.id}“ gemacht ist: \`bun run previews alltagsgeschichten\` laufen lassen (gegen den Dev-Server mit \`--url\`, da der Build eine Geschichte erst mit Bildern zeigt) für die Karte der Geschichte (Bild „${story.cover}“) und sie anschauen, in src/games/everyday/CLAUDE.md vermerken, dass ihre Bilder da sind.${WAITING.includes(story.id) ? ` Dann „/alltagsgeschichten/${story.id}/“ aus \`WAITING_PATHS\` in src/content/seo.ts nehmen (ihre Suchseite geht damit online) und die Geschichte im Text des Buchs „/alltagsgeschichten/“ in seo.ts und allen seo.<Sprache>.ts nennen, wie die anderen dort. Ihr zweites Bild für geteilte Links machen (\`bun run share alltagsgeschichten-${story.id}-2\`, nach \`bun run build --dry\` mit \`--no-build\`; Seiten in STORY_PAGES in tools/shareSources.ts), anschauen und in allen sieben src/content/share/<Sprache>.ts sagen, was es zeigt.` : ""}${SHARE_WAITS.includes(story.id) ? ` Ihre Zeile in \`WAITING_PAGES\` (src/content/sharePictures.ts) nehmen, in tools/shareSources.ts ihre zwei Seiten in \`STORY_PAGES\` eintragen, \`bun run share alltagsgeschichten-${story.id}\` laufen lassen, die Bilder anschauen und in allen sieben src/content/share/<Sprache>.ts erzählen, was sie zeigen.` : ""}`;

/** What else to do once a story drawn again is made anew, beside `after`; its pages drawn again are those taken off `MADE`. */
const REDONE: Record<string, string> = {
  // User feedback, 21 December 2026: the push showed children building, a second sandpit replaced the slide, everyone
  // changed seats between the two calm pages with Papa Bear on the sandpit's edge, and the bucket page didn't show who digs.
  wiedergut:
    "Sechs Bilder neu (schaufel, schubsen, abstand, atmen, sagen, eimer – die alten zeigten nicht, was der Satz sagt: kein Schubsen, ein zweiter Sandkasten statt der Rutsche, eine zweite Schaufel, die Burg schon wieder heil, auf den zwei ruhigen Seiten saßen alle anders und Papa Bär auf dem Sandkastenrand). Jedes gemachte Bild wieder auf `MADE` setzen und neben seinen Satz und das Bild davor legen: zeigt es, was der Satz sagt, ist der Spielplatz derselbe (ein Sandkasten, Schaukel, Rutsche, Bank), nur eine rote Schaufel, sitzen auf „abstand“ und „atmen“ alle an denselben Plätzen (Mama Fuchs mit Tapsi auf der Bank, Papa Bär mit Bruno im Gras vor der Rutsche)? Dann das zweite Teilen-Bild neu (`bun run share alltagsgeschichten-wiedergut`, „sagen“) und seine Zeile „alltagsgeschichten-wiedergut-2“ in allen sieben `src/content/share/<lang>.ts` nach dem neuen Bild (die Burg ist dort noch kaputt, die Eltern hocken hinter den Kindern).",
  // User feedback, 21 December 2026: Papa stood „in the water“ on the tiles, legs sunk into the floor; showers beside the pool.
  schwimmbad:
    "Alle zehn Bilder neu (die alten lagen falsch: Papa „im Wasser“ auf den Fliesen, Dusche am Becken). Jedes gemachte Bild wieder auf `MADE` setzen (dann fällt es aus der Warteschlange) und ansehen: wer im Wasser ist, steht im Becken vor der Kante, die Beine schwach durchs Wasser sichtbar, nie im Boden versunken; Dusche und Handtuch in der Umkleide, kein Becken dort. Dann die Teilen-Bilder neu (`bun run share alltagsgeschichten-schwimmbad`) und ihre Zeilen in allen sieben `src/content/share/<lang>.ts` nach dem neuen Bild („alltagsgeschichten-schwimmbad-2“ sagt noch „am Beckenrand“: jetzt in der Umkleide), und die Karte neu (`bun run previews alltagsgeschichten`).",
  // User feedback, 21 December 2026: the second swing, tied up over the bar, came out as one swing with two seats, and
  // differently on every page; Bruno was light brown on the first page and nearly black on two.
  abwechseln:
    "Alle elf Bilder neu (die alten zeigen eine zweite, hochgebundene Schaukel, auf jeder Seite anders, und Bruno mal hell, mal fast schwarz). Jedes gemachte Bild wieder auf `MADE` setzen und neben seinen Satz und das Bild davor legen: nur eine Schaukel (ein Holzgestell, ein roter Sitz an zwei Seilen, nichts hochgebunden), auf jeder Seite gleich und am selben Platz, Bruno überall dunkelbraun wie in „geschwister-neuigkeit“ (wo er hell kommt, dieses Bild als zweite Vorlage dazugeben). Dann die Teilen-Bilder neu (`bun run share alltagsgeschichten-abwechseln`) und ihre Zeilen in allen sieben `src/content/share/<lang>.ts` nach dem neuen Bild, und die Karte neu (`bun run previews alltagsgeschichten`, Bild „jetzt“).",
};

/** The long stories queued on 16 December 2026 (H-12, H-107), some thirty pages each. */
const LONG_2026_12_16 = ["geschwister", "zahnarzt"];

/** The long stories queued on 21 December 2026 (H-13 and the potty story), some thirty pages each. */
const LONG_2026_12_21 = ["kinderarzt", "windel"];

/** Stories whose links share the game's picture until theirs are made (`WAITING_PAGES` in src/content/sharePictures.ts). */
const SHARE_WAITS = LONG_2026_12_21;

/** The stories queued on 8 December 2026 and after (U-08 to U-24, U-29 to U-41, and „Sunscreen Dots“ split from U-17 on 21 December 2026), whose search pages wait for their pictures (`WAITING_PATHS`). */
const WAITING = [
  "krankenhaus",
  "umzug",
  "hauen",
  "abwechseln",
  "anziehen",
  "probieren",
  "gewitter",
  "fliegen",
  "schwimmbad",
  "krallen",
  "sonnencreme",
  "verreisen",
  "silvester",
  "wiedergut",
  "troesten",
  "hund",
  "besuch",
  "allein",
  "nachhause",
  "hase",
  "traum",
  "knie",
  "aufwachen",
  "stopp",
  "zuschauen",
  "fest",
  "geschenk",
  "verschieden",
  "lotta",
  "hoppel",
  "zweizuhause",
  ...LONG_2026_12_16,
  ...LONG_2026_12_21,
];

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
    after: [after(story), REDONE[story.id]].filter(Boolean).join(" "),
    ...(story.id in REDONE ? { redo: true as const } : {}),
    date:
      story.id in REDONE || LONGER_2026_12_21.includes(story.id) || LONG_2026_12_21.includes(story.id)
        ? "2026-12-21"
        : LONG_2026_12_16.includes(story.id)
          ? "2026-12-16"
          : WAITING.includes(story.id)
            ? "2026-12-08"
            : "2026-12-07",
  };
}

/** The pages whose pictures are made (`bilder/<story id>-<page id>.webp`); the others wait in the queue. */
const MADE = new Set<string>([
  // Made in the third round (21 December 2026) and looked at.
  "abwechseln-zaehlt_allein",
  "anziehen-hoppla",
  "aufwachen-entschuldigung",
  "aufwachen-hell",
  "aufwachen-los",
  "aufwachen-mia",
  "aufwachen-sagen",
  "aufwachen-schatten",
  "aufwachen-schossfrage",
  "aufwachen-turm",
  "aufwachen-weggehen",
  "besuch-hinter",
  "besuch-klein",
  "besuch-vorlesen",
  "fest-nachricht",
  "fest-teddy",
  "geschenk-atmen",
  "geschenk-erinnern",
  "geschenk-fuerdich",
  "geschenk-fuermich",
  "geschenk-hart",
  "geschenk-hin",
  "geschenk-rollen",
  "geschenk-ueberreichen",
  "geschenk-wand",
  "geschenk-warm",
  "geschenk-zeit",
  "gewitter-besuch",
  "hase-bank",
  "hase-idee",
  "hase-ohren",
  "hase-rutsche",
  "hase-sand",
  "hase-umarmen",
  "hase-wissen",
  "hauen-stopp",
  "hoppel-aufhaengen",
  "hoppel-halten",
  "hoppel-malen",
  "knie-bruno",
  "knie-erzaehlen",
  "knie-faellt",
  "knie-halten2",
  "knie-knien",
  "knie-rennen2",
  "knie-zaehlen2",
  "knie-zuschauen",
  "krallen-feilen",
  "krallen-fuenf",
  "krallen-fuss",
  "krallen-hasezeh",
  "krallen-holen",
  "krallen-kitzeln",
  "krallen-mama",
  "krallen-nie",
  "krallen-schon",
  "krallen-stillhalten",
  "krallen-zaehlt",
  "nachhause-burg",
  "nachhause-drei",
  "nachhause-fuellen",
  "nachhause-kitatschuess",
  "nachhause-tapsinein",
  "pieks-teddypusten",
  "probieren-handvoll",
  "probieren-kugel",
  "probieren-lila",
  "probieren-schote",
  "probieren-tapsi",
  "probieren-tellerchen",
  "probieren-zeigen",
  "schwimmbad-entscheiden",
  "sonnencreme-abends",
  "sonnencreme-baum",
  "sonnencreme-besser",
  "sonnencreme-graben",
  "sonnencreme-handtuch",
  "sonnencreme-heiss",
  "sonnencreme-kann",
  "sonnencreme-nein",
  "sonnencreme-probiert",
  "sonnencreme-schirm",
  "sonnencreme-schwer",
  "sonnencreme-versteckt",
  "sonnencreme-weinen",
  "sonnencreme-wellen",
  "sonnencreme-zeigen",
  "stopp-abklatschen",
  "stopp-angst",
  "stopp-buddeln",
  "stopp-einfrieren",
  "stopp-fragen",
  "stopp-gutenacht",
  "stopp-jeder",
  "stopp-klatschen",
  "stopp-laut",
  "stopp-leise",
  "stopp-lieber",
  "stopp-los",
  "stopp-mostopp",
  "stopp-papa",
  "stopp-stampfen",
  "stopp-zaehlt",
  "traum-atmen_teddy",
  "traum-papa_kurz",
  "traum-spielen",
  "traum-zudecken",
  "troesten-weg",
  "verschieden-alle",
  "verschieden-baeren",
  "verschieden-ellakommt",
  "verschieden-hallo",
  "verschieden-kitawort",
  "verschieden-nachsagen",
  "verschieden-nicht",
  "verschieden-rand",
  "verschieden-wand",
  "wut-will",
  "zuschauen-tiefer",
  // Made in the second round (21 December 2026) and looked at.
  "pieks-weinen",
  "pieks-abends",
  "pieks-bescheid",
  "pieks-nein",
  "pieks-erinnern",
  "pieks-weisstdu",
  "pieks-ueben",
  "pieks-angst",
  "pieks-selbst",
  "pieks-bereit",
  "pieks-plan",
  "pieks-gepiekst",
  "pieks-kurz",
  "pieks-stolz",
  "pieks-mamaimpfen",
  "pieks-mamapflaster",
  "knie-tragen",
  "knie-zaehlen",
  "knie-zeigen",
  "knie-wiederpark",
  "knie-stehen",
  "knie-verstehen",
  "knie-gehen",
  "knie-drei",
  "knie-plumps",
  "knie-nichts",
  "knie-sagen",
  "wiederkommen-tschuess",
  "wiederkommen-ankuendigen",
  "wiederkommen-wo",
  "wiederkommen-erzaehlen",
  "wiederkommen-zurueck",
  "wiederkommen-wieder",
  "wiederkommen-nein",
  "wiederkommen-bleib",
  "wiederkommen-abschied2",
  "wiederkommen-lenahaelt",
  "wiederkommen-aufwachen",
  "wiederkommen-lenakommt",
  "wiederkommen-riechen",
  "wiederkommen-tuer",
  "wiederkommen-einschlafen",
  "wiederkommen-weiss",
  "wiederkommen-zuerst",
  "wiederkommen-umarmung",
  "wiederkommen-sagt",
  "wiederkommen-turm",
  "schatten-fangen",
  "schatten-zeigen",
  "schatten-lachen",
  "traum-mama",
  "traum-ehrlich",
  "gewitter-boom",
  "gewitter-kommen",
  "gewitter-halten",
  "gewitter-korb_nacht",
  "gewitter-zaehlen_nacht",
  "gewitter-schlafen",
  "silvester-sorge",
  "silvester-probieren",
  "silvester-klatschen",
  "silvester-hase",
  "silvester-peng",
  "silvester-halten",
  "silvester-weiter",
  "schwimmbad-gross",
  "schwimmbad-becher",
  "schwimmbad-rand",
  "schwimmbad-pfote",
  "schwimmbad-rein",
  "schwimmbad-blubber",
  "schwimmbad-spritzer",
  "schwimmbad-nochmal",
  "schwimmbad-wiederda",
  "schwimmbad-strampeln",
  "schwimmbad-rutschen",
  "schwimmbad-husten",
  "schwimmbad-kante",
  "schwimmbad-beine",
  "schwimmbad-abwischen",
  "schwimmbad-zehen",
  "schwimmbad-arme",
  "schwimmbad-lachen",
  "schwimmbad-zeigen",
  "schwimmbad-teppich",
  "hund-spiel",
  "hund-ueben",
  "hund-ruecken",
  "hund-grosser",
  "hund-schlafen",
  "besuch-abend",
  "besuch-baeckerei",
  "besuch-hochoben",
  "zuschauen-gross",
  "zuschauen-platz",
  "zuschauen-eimer",
  "zuschauen-schoss",
  "zuschauen-ruhig",
  "zuschauen-loch",
  "zuschauen-schieben",
  "zuschauen-abend",
  "wut-hinwerfen",
  "wut-hier",
  "wut-nicht_pusten",
  "wut-leise_pusten",
  "wut-aufstehen",
  "wut-heim",
  "hauen-stopp_hase",
  "hauen-tauschen",
  "hauen-laut",
  "hauen-hase_lernt",
  "hauen-zu_schnell",
  "hauen-au",
  "hauen-mia",
  "hauen-pusten_ben",
  "hauen-schwer",
  "hauen-wieder",
  "hauen-haelt",
  "hauen-teilen",
  "hauen-zusammen_turm",
  "hauen-mia_lob",
  "hauen-erzaehlen",
  "abwechseln-mo",
  "abwechseln-weiter",
  "abwechseln-zuerst",
  "abwechseln-wartet",
  "abwechseln-zaehlt",
  "wiedergut-geholfen",
  "wiedergut-ueben",
  "wiedergut-schlafen",
  "wiedergut-zug",
  "wiedergut-nichtfreund",
  "wiedergut-traenen",
  "wiedergut-knien",
  "wiedergut-luft",
  "wiedergut-woerter",
  "wiedergut-idee",
  "wiedergut-freunde",
  "wiedergut-heiss",
  "wiedergut-stopp",
  "wiedergut-sagt",
  "wiedergut-zusammen",
  "wiedergut-mia",
  "allein-knifflig",
  "anschnallen-verstehen",
  "anziehen-nass",
  "anziehen-rein",
  "anziehen-kopfraus",
  "anziehen-warm",
  "anziehen-schlafanzug",
  "anziehen-nein",
  "anziehen-decke",
  "anziehen-socke",
  "anziehen-weinen",
  "anziehen-hilfe",
  "anziehen-geschafft",
  "anziehen-schneemann",
  "anziehen-selbst",
  "anziehen-nochmal",
  "anziehen-wobist",
  "anziehen-teddy",
  "anziehen-fertig",
  "probieren-muede",
  "probieren-alles",
  "probieren-weinen",
  "probieren-rueber",
  "probieren-reis",
  "probieren-helfen",
  "probieren-waschen",
  "probieren-aufschneiden",
  "probieren-streifen",
  "probieren-knack",
  "probieren-mittag",
  "probieren-erbsen",
  "probieren-abendessen",
  "krallen-zehen",
  "krallen-autsch",
  "krallen-weinen",
  "krallen-pusten",
  "krallen-nurfeile",
  "krallen-langsam",
  "krallen-toben",
  "krallen-gutenacht",
  "sonnencreme-papa",
  "sonnencreme-hoch",
  "sonnencreme-urlaub",
  "sonnencreme-kita",
  "troesten-stossen",
  "troesten-aufhoeren",
  "troesten-wehtun",
  "troesten-pusten",
  "troesten-danke",
  "troesten-schaukel",
  "troesten-weiss",
  "troesten-traurig",
  "troesten-moment",
  "troesten-bank",
  "troesten-schaut",
  "troesten-anbieten",
  "troesten-nimmt",
  "troesten-daneben",
  "troesten-zurueck",
  "troesten-turm",
  "troesten-fragt",
  "troesten-pfote",
  "troesten-neu",
  "geschenk-denken",
  "geschenk-spielplatz",
  "geschenk-bald",
  "geschenk-malen",
  "geschenk-behalten",
  "geschenk-band",
  "geschenk-hinten",
  "geschenk-pfluecken",
  "verschieden-brillefrage",
  "verschieden-klein",
  "verschieden-allein",
  "verschieden-sagen",
  "verschieden-auch",
  "verschieden-springen",
  "verschieden-sandkasten",
  "verschieden-ellafrage",
  "verschieden-burg",
  "verschieden-malen",
  "stopp-testen",
  "stopp-idee",
  "stopp-kuss",
  "stopp-umarmen",
  "stopp-fangen",
  "stopp-erzaehlen",
  "nachhause-abholen",
  "nachhause-wolken",
  "nachhause-sofort",
  "nachhause-wut",
  "nachhause-trotzdem",
  "nachhause-sitzen",
  "nachhause-tragen",
  "nachhause-handtuch",
  "nachhause-vergessen",
  "nachhause-fensterwinken",
  "nachhause-zusammen",
  "nachhause-helfen",
  "nachhause-zaehlen",
  "nachhause-heim",
  "nachhause-stolz",
  "aufwachen-abend",
  "aufwachen-wagen",
  "aufwachen-schnell",
  "aufwachen-zuschnell",
  "aufwachen-decke",
  "aufwachen-leise",
  "aufwachen-fruehstueck",
  "aufwachen-kita",
  "aufwachen-sofa",
  "aufwachen-grummeln",
  "aufwachen-neben",
  "aufwachen-teller",
  "aufwachen-papawach",
  "hase-garten",
  "hase-park",
  "hase-tagsueber",
  "hase-angst",
  "hase-vergessen",
  "hase-ueben",
  "hase-broetchen",
  "hase-tuer",
  "hase-zurueck",
  "hase-spielplatz",
  "hase-gutenacht",
  "hoppel-loewenzahn",
  "hoppel-muede",
  "hoppel-leer",
  "hoppel-vergessen",
  "hoppel-wieder",
  "hoppel-fuerdich",
  "hoppel-ball",
  "hoppel-wuetend",
  "hoppel-traenen",
  "hoppel-auch",
  "hoppel-lange",
  "hoppel-besuch",
  "hoppel-erzaehlen",
  "hoppel-gemeinsam",
  "hoppel-hoppeln",
  "hoppel-gutenacht",
  // Made in the first round for the stories made long on 21 December 2026 and looked at.
  "schatten-dunkel",
  "schatten-morgen",
  "schatten-platz",
  "schatten-garten",
  "schatten-pruefen",
  "schatten-wind",
  "schatten-wackeln",
  "schatten-decke",
  "schatten-mama_kommt",
  "schatten-erinnern",
  "schatten-fenster",
  "schatten-tanzen",
  "schatten-besuch",
  "schatten-fragen",
  "schatten-schlafen_beide",
  "schatten-morgen_bruno",
  "traum-aufhaengen",
  "traum-angst",
  "traum-plan",
  "traum-selbst",
  "traum-wunsch",
  "traum-wieder",
  "traum-kommt",
  "traum-fest",
  "traum-ruhig",
  "traum-umdrehen",
  "traum-bleiben",
  "traum-troesten",
  "traum-herz",
  "traum-allein",
  "traum-erzaehlt",
  "gewitter-nass",
  "gewitter-frage",
  "gewitter-ueben",
  "gewitter-korb",
  "gewitter-hase",
  "gewitter-weckt",
  "silvester-bald",
  "silvester-wach",
  "silvester-rufen",
  "silvester-da",
  "silvester-selbst",
  "silvester-summen",
  "silvester-wieder",
  "silvester-erzaehlt",
  "silvester-einpacken",
  "silvester-malen",
  "silvester-zeigen",
  "silvester-aufhaengen",
  "hund-erzaehlen",
  "hund-rennen",
  "hund-nah",
  "hund-stopp",
  "hund-zurueck",
  "hund-zittern",
  "hund-atmen",
  "hund-weit",
  "hund-frage",
  "hund-bank",
  "hund-schauen",
  "hund-winken",
  "hund-zeigen",
  "besuch-wieder",
  "besuch-schnell",
  "besuch-weinen",
  "besuch-stopp",
  "besuch-erschreckt",
  "besuch-pfote",
  "besuch-atmen",
  "besuch-klatsch",
  "besuch-schultern",
  "besuch-umarmen",
  "besuch-naechstes",
  "zuschauen-fragen",
  "zuschauen-morgen",
  "zuschauen-fangen",
  "zuschauen-weinen",
  "zuschauen-benennen",
  "zuschauen-daneben",
  "zuschauen-emil",
  "zuschauen-kennen",
  "zuschauen-leise",
  "zuschauen-kuchen2",
  "zuschauen-so",
  "zuschauen-erst",
  "fest-vergessen",
  "fest-ruhig",
  "fest-naechstes",
  "fest-sofort",
  "fest-pause",
  "fest-stolz",
  "wut-ueben",
  "wut-vorlaufen",
  "wut-faellt",
  "wut-sagen",
  "wut-selbst",
  "wut-allein",
  "wut-weiter",
  "hauen-ueben",
  "hauen-turm",
  "allein-morgen",
  "allein-klett",
  "allein-atmen",
  "allein-druecken",
  "allein-fertig",
  "allein-malen",
  "allein-knuellen",
  "allein-socke",
  "allein-hinwerfen",
  "allein-schwer",
  "allein-schoss",
  "allein-sockehilfe",
  "allein-sonne",
  "allein-wand",
  "allein-rad",
  "allein-fragt",
  "allein-versucht",
  "allein-klack",
  "anschnallen-blumen",
  "anschnallen-spaet",
  "anschnallen-festhalten",
  "anschnallen-weinen",
  "anschnallen-heben",
  "anschnallen-papaklick",
  "anschnallen-schlafen",
  "anschnallen-morgen",
  "anschnallen-plan",
  "anschnallen-kissen",
  "anschnallen-teddywahl",
  "anschnallen-ueben",
  "anschnallen-winken",
  "anschnallen-traurig",
  "anschnallen-selbst",
  "anschnallen-papagurt",
  "anschnallen-tschuess",
  "abwechseln-bitte",
  "abwechseln-bruno_sagt",
  "abwechseln-danach",
  "abwechseln-draengeln",
  "abwechseln-fragen",
  "abwechseln-fuenf",
  "abwechseln-hintereinander",
  "abwechseln-oma_rutsche",
  "abwechseln-oma_troestet",
  "abwechseln-rutsche",
  "abwechseln-rutscht",
  "abwechseln-weinen",
  "schwimmbad-abend",
  "schwimmbad-erzaehlen",
  "schwimmbad-fragen",
  "schwimmbad-waschbecken",
  "wiedergut-abend",
  "wiedergut-kuchen",
  "wiedergut-regen",
  "wiedergut-tschuess",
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
  "allein-jacke",
  "anziehen-aufwachen",
  "anziehen-schnee",
  "aufwachen-apfel",
  "aufwachen-wach",
  "besuch-kommt",
  "fest-ankommen",
  "fest-kammer",
  "fest-schlafen",
  "fest-voll",
  "fliegen-bett",
  "fliegen-gross",
  "fliegen-gurt",
  "fliegen-meer",
  "fliegen-packen",
  "geschenk-auspacken",
  "geschenk-ball",
  "geschenk-tuer",
  "gewitter-dunkel",
  "hase-baeckerei",
  "hase-fehlt",
  "hase-sofa",
  "hauen-sandkasten",
  "hoppel-alt",
  "hoppel-erinnern",
  "hund-park",
  "knie-rennen",
  "knie-schauen",
  "knie-waschen",
  "knie-wieder",
  "krallen-lang",
  "sonnencreme-punkte",
  "sonnencreme-raus",
  "krankenhaus-armband",
  "krankenhaus-erzaehlen",
  "krankenhaus-maske",
  "lotta-ansehen",
  "lotta-bald",
  "lotta-tschuess",
  "nachhause-buch",
  "nachhause-eimer",
  "nachhause-rutschen",
  "probieren-tisch",
  "silvester-erzaehlen",
  "silvester-zimmer",
  "stopp-kitzeln",
  "traum-malen",
  "traum-nacht",
  "troesten-erzaehlen",
  "troesten-rutschen",
  "umzug-fremd",
  "umzug-kisten",
  "umzug-spielplatz",
  "umzug-wagen",
  "verreisen-packen",
  "verschieden-ball",
  "verschieden-gruppe",
  "wiedergut-bauen",
  "zuschauen-ankommen",
  "zuschauen-heim",
  "zweizuhause-blau",
  "zweizuhause-rot",
  "krankenhaus-packen",
  "krankenhaus-bett",
  "krankenhaus-pusten",
  "krankenhaus-einschlafen",
  "krankenhaus-warten",
  "krankenhaus-aufwachen",
  "krankenhaus-eis",
  "krankenhaus-heim",
  "krankenhaus-verband",
  "knie-stolpern",
  "knie-weinen",
  "knie-halten",
  "knie-ruhig",
  "knie-aussuchen",
  "knie-kleben",
  "knie-abziehen",
  "umzug-eigene",
  "umzug-teddy",
  "umzug-traurig",
  "umzug-tschuess",
  "umzug-auspacken",
  "umzug-bett",
  "umzug-lied",
  "umzug-fenster",
  "verreisen-kiesel",
  "verreisen-monde",
  "verreisen-tschuess",
  "verreisen-traurig",
  "verreisen-streichen",
  "verreisen-anruf",
  "verreisen-letzter",
  "verreisen-zurueck",
  "verreisen-kiesel_zurueck",
  "lotta-traurig",
  "lotta-malen",
  "lotta-foto",
  "lotta-haken",
  "lotta-vermissen",
  "lotta-besuch",
  "traum-licht",
  "traum-halten",
  "traum-erzaehlen",
  "traum-atmen",
  "traum-kissen",
  "traum-teddy",
  "traum-summen",
  "traum-hut",
  "gewitter-blitz",
  "gewitter-mama",
  "gewitter-ohren",
  "gewitter-erklaeren",
  "gewitter-zaehlen",
  "gewitter-weiter",
  "gewitter-hoehle",
  "gewitter-drinnen",
  "gewitter-regenbogen",
  "silvester-knall",
  "silvester-ernst",
  "silvester-ohren",
  "silvester-fenster",
  "silvester-farben",
  "silvester-muede",
  "silvester-schlafen",
  "silvester-morgen",
  "hund-verstecken",
  "hund-arm",
  "hund-zuschauen",
  "hund-fragen",
  "hund-okay",
  "hund-klein",
  "hund-darf",
  "hund-schnuppern",
  "hund-streicheln",
  "besuch-verstecken",
  "besuch-schauen",
  "besuch-turm",
  "besuch-naeher",
  "besuch-klotz",
  "besuch-hoch",
  "besuch-waehlen",
  "besuch-winken",
  "zuschauen-festhalten",
  "zuschauen-schauen",
  "zuschauen-zuschauen",
  "zuschauen-sand",
  "zuschauen-buddeln",
  "zuschauen-bagger",
  "zuschauen-kuchen",
  "fest-zuviel",
  "fest-leise",
  "fest-buch",
  "fest-zurueck",
  "fest-schoss",
  "fest-kerzen",
  "fest-muede",
  "hauen-wegnehmen",
  "hauen-haut",
  "hauen-halten",
  "hauen-traurig",
  "hauen-pusten",
  "hauen-kuehl",
  "hauen-zeigen",
  "hauen-meins",
  "hauen-graben",
  "hauen-stolz",
  "wiedergut-kaputt",
  "wiedergut-neu",
  "wiedergut-muschel",
  "allein-klemmt",
  "allein-wirft",
  "allein-wartet",
  "allein-fragen",
  "allein-nochmal",
  "allein-zipp",
  "allein-geschafft",
  "allein-puzzle",
  "allein-hilfst",
  "fliegen-tunnel",
  "fliegen-wieder",
  "fliegen-start",
  "fliegen-trinken",
  "fliegen-wolken",
  "anziehen-spielen",
  "anziehen-windel",
  "anziehen-frisch",
  "anziehen-hose",
  "anziehen-zwei",
  "anziehen-kopf",
  "anziehen-da",
  "anziehen-socken",
  "anziehen-stiefel",
  "anziehen-spiegel",
  "probieren-brokkoli",
  "probieren-baeh",
  "probieren-schauen",
  "probieren-riechen",
  "probieren-tippen",
  "probieren-lecken",
  "probieren-papa",
  "probieren-wieder",
  "probieren-beissen",
  "probieren-genug",
  "krallen-nein",
  "krallen-hase",
  "krallen-dran",
  "krallen-zaehlen",
  "krallen-feile",
  "krallen-morgen",
  "sonnencreme-verreiben",
  "troesten-aua",
  "troesten-schauen",
  "troesten-fragen",
  "troesten-teddy",
  "troesten-streicheln",
  "troesten-pflaster",
  "troesten-lachen",
  "troesten-freuen",
  "geschenk-einpacken",
  "geschenk-schwer",
  "geschenk-geben",
  "geschenk-freut",
  "geschenk-kuchen",
  "geschenk-tuete",
  "geschenk-seifenblasen",
  "verschieden-gross",
  "verschieden-brille",
  "verschieden-sprachen",
  "verschieden-schwanz",
  "verschieden-raeder",
  "verschieden-hoch",
  "verschieden-tunnel",
  "verschieden-zug",
  "verschieden-kreis",
  "stopp-zuviel",
  "stopp-haende",
  "stopp-atmen",
  "stopp-bestimmen",
  "stopp-fuesse",
  "stopp-spielen",
  "stopp-brunostopp",
  "stopp-turm",
  "nachhause-bald",
  "nachhause-nein",
  "nachhause-benennen",
  "nachhause-eins",
  "nachhause-zwei",
  "nachhause-tschuess",
  "nachhause-schleichen",
  "aufwachen-nein",
  "aufwachen-still",
  "aufwachen-schoss",
  "aufwachen-vorhang",
  "aufwachen-laecheln",
  "aufwachen-spielen",
  "hase-weint",
  "hase-ernst",
  "hase-bett",
  "hase-halstuch",
  "hase-schlafen",
  "hase-regal",
  "hase-druecken",
  "hoppel-still",
  "hoppel-gestorben",
  "hoppel-weh",
  "hoppel-weinen",
  "hoppel-kiste",
  "hoppel-begraben",
  "hoppel-zurueck",
  "hoppel-blume",
  "zweizuhause-lieb",
  "zweizuhause-woche",
  "zweizuhause-packen",
  "zweizuhause-abholen",
  "zweizuhause-vermissen",
  "zweizuhause-anrufen",
  "zweizuhause-lied",
  "zweizuhause-schlafen",
  "zahnarzt-putzen",
  "zahnarzt-erzaehlen",
  "zahnarzt-abend",
  "zahnarzt-ankommen",
  "geschwister-neuigkeit",
  "geschwister-bettchen",
  "geschwister-lieb",
  "geschwister-backen",
  "geschwister-umarmen",
  "zahnarzt-zaehlen",
  "zahnarzt-fragen",
  "zahnarzt-hase",
  "zahnarzt-lampe",
  "zahnarzt-pfoteheben",
  "zahnarzt-mama",
  "zahnarzt-krokodil",
  "zahnarzt-hallo",
  "zahnarzt-selbst",
  "zahnarzt-gaehnen",
  "zahnarzt-stuhl",
  "zahnarzt-winken",
  "zahnarzt-verstecken",
  "zahnarzt-hasefaehrt",
  "zahnarzt-papazuerst",
  "zahnarzt-schoss",
  "zahnarzt-fahren",
  "zahnarzt-spiegel",
  "zahnarzt-maske",
  "zahnarzt-zu",
  "zahnarzt-krokodilmund",
  "zahnarzt-eins",
  "zahnarzt-pause",
  "zahnarzt-weiter",
  "zahnarzt-lack",
  "zahnarzt-buerste",
  "geschwister-waechst",
  "geschwister-tritt",
  "geschwister-foto",
  "geschwister-strampler",
  "geschwister-spielen",
  "geschwister-plan",
  "geschwister-los",
  "geschwister-vermissen",
  "geschwister-anruf",
  "geschwister-winzig",
  "geschwister-finger",
  "geschwister-broetchen",
  "geschwister-daheim",
  "geschwister-warten",
  "geschwister-babysein",
  "geschwister-wiegen",
  "geschwister-turm",
  "geschwister-darf",
  "geschwister-stampfen",
  "geschwister-jetztich",
  "geschwister-brunozeit",
  "geschwister-windel",
  "geschwister-summen",
  "geschwister-kinderwagen",
  "geschwister-laecheln",
  "geschwister-alle",
  "krank-zuhause",
  "krank-nachtwach",
  "krank-husten",
  "krank-fische",
  "krank-hasezuerst",
  "krank-lang",
  "krank-wuetend",
  "krank-schwer",
  "krank-puzzle",
  "krank-malen",
  "krank-besuch",
  "krank-kita",
  "kinderarzt-hose",
  "kinderarzt-fische",
  "kinderarzt-ausziehen",
  "kinderarzt-abend",
  "krankenhaus-fragen",
  "krankenhaus-knopf",
  "krankenhaus-tablett",
  "krankenhaus-nacht",
  "krankenhaus-hunger",
  "krankenhaus-lesen",
  "krankenhaus-ueben",
  "krankenhaus-fahren",
  "krankenhaus-weh",
  "krankenhaus-atmen",
  "krankenhaus-laufen",
  "krankenhaus-arzt",
  "umzug-neuigkeit",
  "umzug-ansehen",
  "umzug-klebeband",
  "umzug-draussen",
  "umzug-foto",
  "umzug-weg",
  "umzug-kita",
  "umzug-erzaehlen",
  "verreisen-schatz",
  "verreisen-neuigkeit",
  "verreisen-mond",
  "verreisen-mitnehmen",
  "verreisen-winken",
  "verreisen-malen",
  "verreisen-zweiter",
  "verreisen-turm",
  "verreisen-wut",
  "verreisen-weinen",
  "verreisen-warten",
  "verreisen-erzaehlen",
  "lotta-wer",
  "lotta-lieblings",
  "lotta-gleise",
  "lotta-sandkasten",
  "lotta-emil",
  "lotta-gutenacht",
  "lotta-erste",
  "lotta-laut",
  "lotta-bein",
  "lotta-lok",
  "lotta-morgen",
  "lotta-bild",
  "lotta-ella",
  "lotta-spielen",
  "lotta-winken",
  "wiedergut-schaufel",
  "wiedergut-schubsen",
  "wiedergut-abstand",
  "wiedergut-eimer",
  "fliegen-ball",
  "fliegen-decke",
  "fliegen-warten",
  "fliegen-idee",
  "fliegen-lang",
  "fliegen-weinen",
  "fliegen-schlafen",
  "fliegen-landen",
  "fliegen-selbst",
  "fliegen-rumms",
  "fliegen-strandball",
  "fliegen-heimweh",
  "fliegen-schlaefe",
  "fliegen-muschel",
  "fliegen-ohren",
  "fliegen-zuhause",
  "windel-nachtwindel",
  "krallen-andere",
  "sonnencreme-sonne",
  "zweizuhause-schuld",
  "zweizuhause-neu",
  "zweizuhause-bett",
  "zweizuhause-regal",
  "zweizuhause-da",
  "zweizuhause-nein",
  "zweizuhause-knien",
  "zweizuhause-frage",
  "zweizuhause-beide",
  "zweizuhause-auchpapa",
  "zweizuhause-malen",
  // Made on 21 December 2026, second round.
  "krank-trost",
  "krank-tuch",
  "krank-schluck",
  "krank-summen",
  "krank-abhoeren",
  "krank-ohren",
  "krank-erklaeren",
  "krank-spielen",
  "kinderarzt-morgen",
  "kinderarzt-fragen",
  "kinderarzt-koffer",
  "kinderarzt-herz",
  "kinderarzt-hasezuerst",
  "kinderarzt-ohr",
  "kinderarzt-loewe",
  "kinderarzt-aufrufen",
  "kinderarzt-waage",
  "kinderarzt-stethoskop",
  "kinderarzt-hasehoeren",
  "kinderarzt-atmen",
  "kinderarzt-weinen",
  "kinderarzt-pause",
  "kinderarzt-schoss",
  "kinderarzt-haseohr",
  "kinderarzt-aaah",
  "kinderarzt-knie",
  "kinderarzt-nochmal",
  "kinderarzt-turm",
  "kinderarzt-aufkleber",
  "kinderarzt-tschuess",
  "kinderarzt-doktor",
  "krankenhaus-spielen",
  "krankenhaus-abschied",
  "krankenhaus-gross",
  "krankenhaus-mama",
  "krankenhaus-ab",
  "krankenhaus-spielplatz",
  "umzug-baum",
  "umzug-aufwachen",
  "umzug-gleich",
  "umzug-weinen",
  "umzug-besuch",
  "umzug-zeigen",
  "umzug-gutenacht",
  "verreisen-nein",
  "verreisen-ueben",
  "verreisen-leer",
  "verreisen-vorlesen",
  "verreisen-mond_abend",
  "verreisen-zeigen",
  "verreisen-mond_hilft",
  "verreisen-brummen",
  "verreisen-gute_nacht",
  "lotta-nein",
  "lotta-weinen",
  "lotta-abend",
  "lotta-kitakind",
  "lotta-herz",
  "schwimmbad-ankommen",
  "abwechseln-ankommen",
  "wiedergut-atmen",
  "fliegen-rein",
  "fliegen-raus",
  "fliegen-loewe",
  "fliegen-fenster",
  "fliegen-einsteigen",
  "windel-nass",
  "windel-spuelen",
  "windel-spielplatz",
  "windel-morgen",
  "sonnencreme-kalt",
  "sonnencreme-selbst",
  "zweizuhause-fremd",
  "zweizuhause-fluestern",
  // Made on 21 December 2026, third round.
  "kinderarzt-lang",
  "kinderarzt-giraffe",
  "kinderarzt-lampe",
  "kinderarzt-zaehlen",
  "krankenhaus-aufzug",
  "umzug-halten",
  "umzug-idee",
  "schwimmbad-dusche",
  "abwechseln-nur_eine",
  "abwechseln-jetzt",
  "abwechseln-schwer",
  "abwechseln-vorschlag",
  "abwechseln-zaehlen",
  "abwechseln-zehn",
  "abwechseln-schaukeln",
  "abwechseln-fuer_tapsi",
  "abwechseln-zurueck",
  "abwechseln-lachen",
  "wiedergut-sagen",
  "windel-winken",
  "windel-hut",
  "windel-teddy",
  "windel-buch",
  "windel-nichts",
  "windel-aussuchen",
  "windel-leicht",
  "windel-pfuetze",
  "windel-wischen",
  "windel-turm",
  "windel-nein",
  "windel-weinen",
  "windel-pause",
  "windel-warten",
  "windel-nochmal",
  "windel-lauschen",
  "windel-rufen",
  "windel-geschafft",
  "windel-tanz",
  "windel-ausleeren",
  "windel-grosses",
  "windel-reisetopf",
  "windel-manchmal",
  // Made on 21 December 2026, fourth round.
  "kinderarzt-eigenesherz",
  "umzug-abschied",
  "lotta-bruno",
  "lotta-hallo",
  "schwimmbad-handtuch",
  "windel-bauch",
  "windel-haende",
  "sonnencreme-schatten",
  "zweizuhause-warten",
  "sonnencreme-nochmal",
  "zweizuhause-kommen",
  "zweizuhause-winken",
  "zweizuhause-wunsch",
  "zweizuhause-antwort",
  "zweizuhause-bild",
  // Made in the fourth round (21 December 2026) and looked at.
  "abwechseln-ende",
  "aufwachen-bank",
  "fest-besuch",
  "fest-drueckt",
  "fest-entschuldigung",
  "fest-leiser",
  "fest-puzzle",
  "fest-viele",
  "fest-weint",
  "fest-zeichen",
  "gewitter-blitz_bruno",
  "gewitter-hoehle_bruno",
  "gewitter-lieber",
  "gewitter-ohren_bruno",
  "gewitter-pfote",
  "gewitter-zaehlen_bruno",
  "sonnencreme-bank",
  "sonnencreme-wieder",
  "wut-auch",
  "wut-bricht",
  "wut-haelften",
  "wut-milch",
  "wut-schreien",
  "wut-vorbei",
  // Made on 22 December 2026 and looked at beside their sentences.
  "pieks-klammern",
  "schwimmbad-pusten",
  "besuch-erzaehlen",
  "besuch-kennen",
  "besuch-ueben",
  "fest-ueben",
  "fest-laut",
  "fest-wieder",
  "wut-erinnern",
  "krallen-kratzer",
  "krallen-pustet",
  "sonnencreme-ohren",
  "sonnencreme-garten",
  "verschieden-leise",
  "hase-heim",
  "besuch-aussuchen",
]);

/** Every picture of the stories still to make. */
export const EVERYDAY_PICTURE_QUEUE: QueuedPicture[] = EVERYDAY_STORIES.flatMap((story) =>
  pagesOf(story)
    .filter((page) => !MADE.has(`${story.id}-${page.id}`))
    .map((page) => everydayPicture(story, page)),
);
