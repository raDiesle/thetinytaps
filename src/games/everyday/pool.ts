import type { EverydayStory } from "./stories";

// „Splash! At the Pool“ (idea U-16, 8 December 2026): the big pool echoes and Bruno clings to Papa Bear. He sits at the
// edge and splashes with his feet, scoops water over his own paw, and when Papa asks whether he wants to come in, Bruno
// decides. Papa carries him in slowly, Bruno blows bubbles, a splash hits his face and he wipes it away himself. A warm
// shower at the end. Nothing is forced, the child sets the pace and is never ducked under against its will. Written
// English first (root CLAUDE.md), translated into every app language (`<language>.ts`). The pool pages are in the pool
// hall (`schwimmbad`), the shower and the towel in the changing room beside it (`umkleide`, user feedback, 21 December
// 2026: showers beside the pool were wrong), Bruno and Papa in swimming trunks at both (`brunoWears`, `WHO.papa`). Each
// picture text says where everyone is – on the dry tiles, on the edge or in the water up to Papa's waist –, since the
// first pictures had Papa „in the water“ with his legs sunk into the tiled floor.
//
// Made long on 21 December 2026 (about thirty pages): the evening before, Bruno practices at dinner and at the washbasin
// what he does in the pool – wiping water off his face himself. A week later water goes in his nose and he wants out;
// sitting on Papa's lap at the edge he wipes his face himself, decides, and goes back in one toe at a time. At home he
// shows Mama. The kitchen, the bathroom and the living room are the bear family's (`kueche`, `baerenbad`, `zuhause`).

/** „Splash! At the Pool“: from practicing at home, past the edge and bubbles, a fright in the water and one toe at a time, to telling Mama. */
export const POOL: EverydayStory = {
  id: "schwimmbad",
  emoji: "🏊",
  sort: "angst",
  cover: "blubber",
  long: true,
  chapters: [
    {
      id: "vorher",
      title: "Tomorrow we go swimming",
      pages: [
        {
          id: "abend",
          text: "At dinner Papa says: “Tomorrow we go to the swimming pool, Bruno.”",
          place: "kueche",
          cast: ["bruno", "papa", "mama_baer"],
          picture:
            "At the kitchen table at dinner, Bruno sits on the wooden child's chair beside Papa Bear, Mama Bear on the chair at the table's other end; Papa Bear turns to Bruno and tells him something with a warm smile, and Bruno listens with wide curious eyes, a spoon in his paw.",
        },
        {
          id: "gross",
          text: "“Is the water deep?” asks Bruno. Mama says: “Papa holds you. And you decide.”",
          place: "kueche",
          cast: ["bruno", "papa", "mama_baer"],
          picture:
            "At the kitchen table, Bruno has put his spoon down and looks up with a worried little frown, asking; Mama Bear leans towards him from the table's other end and answers kindly; Papa Bear beside him nods.",
        },
        {
          id: "becher",
          text: "Papa drips a little water on Bruno's nose. Bruno blinks – and wipes it away himself.",
          place: "kueche",
          cast: ["bruno", "papa", "mama_baer"],
          picture:
            "At the kitchen table, Papa Bear holds a small cup of water above Bruno and lets a few drops fall onto Bruno's nose; Bruno blinks and wipes his nose with his own paw, giggling; Mama Bear watches from the table's other end and laughs.",
        },
        {
          id: "waschbecken",
          text: "Before bed Bruno splashes his face at the washbasin. “Look, I wipe it away myself!”",
          place: "baerenbad",
          cast: ["bruno", "papa"],
          picture:
            "Bruno in pyjamas stands on the little wooden step in front of the low washbasin, drops of water on his face, and wipes his eyes with his own paw, proud; Papa Bear stands beside him and smiles.",
        },
      ],
    },
    {
      id: "becken",
      title: "The big pool",
      pages: [
        {
          id: "ankommen",
          text: "The pool is big, and everything echoes. Bruno holds on to Papa tight.",
          place: "schwimmbad",
          cast: ["bruno", "papa"],
          picture:
            "Bruno and Papa Bear stand on the dry tiled floor behind the pool's edge; Bruno clings to Papa Bear's leg with both arms and looks at the wide blue water with big unsure eyes; Papa Bear stands calmly beside him and lays a paw on Bruno's back.",
        },
        {
          id: "rand",
          text: "Bruno sits down at the edge and splashes with his feet. Splish, splash!",
          place: "schwimmbad",
          cast: ["bruno", "papa"],
          picture:
            "Bruno sits on the pool's tiled edge facing us, his legs dangling down in front of the edge into the water, kicking little splashes, starting to smile; Papa Bear sits right beside him on the edge, his feet down in the water too.",
        },
      ],
    },
    {
      id: "langsam",
      title: "Bit by bit",
      pages: [
        {
          id: "pfote",
          text: "He scoops up water and pours it over his own paw. It's warm!",
          place: "schwimmbad",
          cast: ["bruno", "papa"],
          picture:
            "Bruno sits on the pool's tiled edge facing us, his feet down in the water, cups water in one paw and pours it over the other, surprised and pleased; Papa Bear sits beside him on the edge, his feet in the water too, and watches with a smile.",
        },
        {
          id: "fragen",
          text: "Papa stands in the water. “Do you want to come in? You decide.”",
          place: "schwimmbad",
          cast: ["bruno", "papa"],
          picture:
            "Papa Bear has gone into the pool: he stands in the water in front of the edge; the pool is deep here: the water's surface crosses Papa Bear at his waist, his swimming trunks wholly under the water and seen only faintly through it, only his tummy, chest, arms and head above the surface, the tiled edge Bruno sits on level with Papa's chest; he holds out both open paws, patient and friendly; Bruno still sits on the tiled edge behind him, his feet down in the water, and thinks, looking at Papa's paws.",
        },
        {
          id: "rein",
          text: "Bruno nods. Papa carries him in, slowly, slowly, and holds him close.",
          place: "schwimmbad",
          cast: ["bruno", "papa"],
          picture:
            "Papa Bear stands in the pool in front of the edge, the water up to his waist, and holds Bruno close against his chest, Bruno's feet just touching the water, Bruno's arms round Papa's neck, a little brave smile; the water calm around them.",
        },
      ],
    },
    {
      id: "blubbern",
      title: "Bubbles",
      pages: [
        {
          id: "blubber",
          text: "Bruno blows into the water. Blub, blub, blub – bubbles!",
          place: "schwimmbad",
          cast: ["bruno", "papa"],
          picture:
            "Papa Bear stands in the pool, the water up to his waist, and holds Bruno safely in both arms in the water; Bruno puts his mouth just to the water's surface and blows, bubbles rising round his muzzle, his eyes laughing; Papa Bear laughs too.",
        },
        {
          id: "spritzer",
          text: "Splash! Water in his face. Bruno blinks – and wipes it away himself.",
          place: "schwimmbad",
          cast: ["bruno", "papa"],
          picture:
            "Papa Bear stands in the pool, the water up to his waist, and holds Bruno in his arm in the water; a few drops of water splash onto Bruno's face, and Bruno blinks and wipes his eyes with his own paw, surprised but fine, not crying; Papa Bear holds him steady and smiles.",
        },
        {
          id: "nochmal",
          text: "“Again!” Bruno kicks his legs and laughs. Papa holds him tight.",
          place: "schwimmbad",
          cast: ["bruno", "papa"],
          picture:
            "Papa Bear stands in the pool, the water up to his waist, and holds Bruno firmly under his tummy with both paws; Bruno lies on his tummy on the water's surface, kicking his legs and laughing with joy, little splashes behind him; Papa Bear laughs along.",
        },
      ],
    },
    {
      id: "dusche",
      title: "A warm shower",
      pages: [
        {
          id: "dusche",
          text: "Afterwards they stand under the warm shower. Aaah, cosy!",
          place: "umkleide",
          cast: ["bruno", "papa"],
          picture:
            "In the shower corner of the changing room, Bruno and Papa Bear stand side by side under two running warm showers, the water falling from the shower heads onto their heads and running down over their fur, eyes closed and happy.",
        },
        {
          id: "handtuch",
          text: "Wrapped in a big towel, Bruno says: “Next time I'll splash again!”",
          place: "umkleide",
          cast: ["bruno", "papa"],
          picture:
            "In the changing room, Bruno stands on the long wooden bench in front of the changing cubicles, wrapped up to his ears in a big soft orange towel, and beams proudly up at Papa Bear; Papa Bear stands in front of him, a plain blue towel over his own shoulders, and smiles; beside Bruno on the bench lie their dry clothes, folded: a small red T-shirt, small blue dungarees and a mustard-yellow sweater.",
        },
      ],
    },
    {
      id: "zuviel",
      title: "Too much water",
      pages: [
        {
          id: "wiederda",
          text: "A week later they are back. Bruno hops on the tiles: “Quick, into the water!”",
          place: "schwimmbad",
          cast: ["bruno", "papa"],
          picture:
            "Bruno stands on the dry tiled floor behind the pool's edge and hops with excitement, one arm up, pointing at the water; Papa Bear stands beside him on the dry tiles and laughs.",
        },
        {
          id: "strampeln",
          text: "Papa holds Bruno in the water. Bruno kicks and wriggles, wilder and wilder.",
          place: "schwimmbad",
          cast: ["bruno", "papa"],
          picture:
            "Papa Bear stands in the pool in front of the edge, the water up to his waist, and holds Bruno under his arms in the water; Bruno kicks his legs and wriggles wildly, big splashes all round them; Papa Bear holds on, a little surprised.",
        },
        {
          id: "rutschen",
          text: "Suddenly Bruno slips. Splosh – water in his nose and in his mouth!",
          place: "schwimmbad",
          cast: ["bruno", "papa"],
          picture:
            "Papa Bear stands in the pool in front of the edge, the water up to his waist; Bruno has slipped lower in his paws, a big splash of water over Bruno's face, his eyes squeezed shut and his mouth open in surprise; Papa Bear holds him firmly.",
        },
        {
          id: "husten",
          text: "Papa lifts him up at once. Bruno coughs and cries: “Out! I want out!”",
          place: "schwimmbad",
          cast: ["bruno", "papa"],
          picture:
            "Papa Bear stands in the pool in front of the edge, the water up to his waist, and lifts Bruno high out of the water against his shoulder; Bruno coughs and cries, water dripping from his fur; Papa Bear holds him close, calm and caring.",
        },
        {
          id: "kante",
          text: "Papa sits down on the edge with him. “That was a fright. I've got you.”",
          place: "schwimmbad",
          cast: ["bruno", "papa"],
          picture:
            "Papa Bear sits on the pool's tiled edge facing us, his feet down in the water; Bruno sits on Papa Bear's lap with both legs pulled up high, away from the water, clinging to Papa's chest, still teary; Papa Bear holds him in both arms.",
        },
        {
          id: "beine",
          text: "Bruno keeps his feet up high. “No more water,” he whispers.",
          place: "schwimmbad",
          cast: ["bruno", "papa"],
          picture:
            "Papa Bear sits on the pool's tiled edge facing us, his feet down in the water; Bruno sits curled up on Papa Bear's lap, his feet held up high, and looks down at the water warily; Papa Bear strokes his back and waits.",
        },
      ],
    },
    {
      id: "wieder",
      title: "One toe at a time",
      pages: [
        {
          id: "abwischen",
          text: "Bruno wipes the last drops off his face himself. His breathing gets slow again.",
          place: "schwimmbad",
          cast: ["bruno", "papa"],
          picture:
            "Papa Bear sits on the pool's tiled edge facing us, his feet down in the water; Bruno sits on his lap and wipes the last drops off his face with his own paw, calmer now; Papa Bear smiles at him.",
        },
        {
          id: "entscheiden",
          text: "Papa says: “We can stay here and watch, or go home. You decide.”",
          place: "schwimmbad",
          cast: ["bruno", "papa"],
          picture:
            "Papa Bear and Bruno sit side by side on the pool's tiled edge facing us, Papa Bear's feet down in the water, Bruno's knees pulled up and both his feet on the dry tiles beside him, not touching the water; Papa Bear looks at Bruno kindly, and Bruno thinks.",
        },
        {
          id: "zehen",
          text: "After a while Bruno dips in one toe. Just one. Then a whole foot.",
          place: "schwimmbad",
          cast: ["bruno", "papa"],
          picture:
            "Bruno sits on the pool's tiled edge facing us and carefully dips one foot down into the water, concentrating hard; Papa Bear sits beside him on the edge, his feet in the water, and watches quietly.",
        },
        {
          id: "pusten",
          text: "He leans forward and blows at the water. Fff! Little ripples run away.",
          place: "schwimmbad",
          cast: ["bruno", "papa"],
          picture:
            "A close-up from the side, framed tight like a photo, so the hall is only a blur of tiles behind: Bruno lies on his tummy on the dry tiled edge of the pool, his chest on the tiles and his head stretched out over the water, his mouth a hand's width above the surface, cheeks puffed out round, blowing; right under his mouth the water's surface is pushed into a small dent with three rings of ripples spreading from it, the biggest thing in the picture and the only ripples in it; Bruno's paws hold on to the edge; at the right edge of the picture only Papa Bear's knee and paw are seen, his paw lying in his own lap.",
        },
        {
          id: "arme",
          text: "Papa stands in the water again. Bruno slides into his paws, slowly, slowly.",
          place: "schwimmbad",
          cast: ["bruno", "papa"],
          picture:
            "Papa Bear stands in the pool in front of the edge, the water up to his waist, and holds out his open paws; Bruno slides from the tiled edge into Papa Bear's paws, holding Papa's arms tight, with a careful little smile.",
        },
        {
          id: "lachen",
          text: "A drop lands on his nose. Bruno wipes it away himself – and laughs again.",
          place: "schwimmbad",
          cast: ["bruno", "papa"],
          picture:
            "Papa Bear stands in the pool in front of the edge, the water up to his waist, and holds Bruno close in the water; Bruno wipes his nose with his own paw and laughs; Papa Bear laughs with him.",
        },
      ],
    },
    {
      id: "zuhause",
      title: "Look, Mama!",
      pages: [
        {
          id: "erzaehlen",
          text: "At home Bruno tells Mama: “Water went in my nose. I cried. Then I went in again.”",
          place: "zuhause",
          cast: ["bruno", "papa", "mama_baer"],
          picture:
            "In the living room, Bruno stands on the round green rug and tells Mama Bear about the pool with big gestures; Mama Bear kneels in front of him and listens; Papa Bear sits on the sofa behind them and smiles.",
        },
        {
          id: "zeigen",
          text: "“And when it splashes, I do this!” Bruno wipes his face with his paw.",
          place: "zuhause",
          cast: ["bruno", "papa", "mama_baer"],
          picture:
            "In the living room, Bruno stands on the round green rug and proudly wipes his face with his own paw to show how; Mama Bear kneels in front of him, delighted; Papa Bear sits on the sofa behind them and smiles.",
        },
        {
          id: "teppich",
          text: "Bruno lies on the rug and kicks his legs. “Next time Papa holds me tight again.”",
          place: "zuhause",
          cast: ["bruno", "papa", "mama_baer"],
          picture:
            "In the living room, Bruno lies on his tummy on the round green rug and kicks his legs as if swimming, laughing; Mama Bear and Papa Bear sit together on the sofa behind him and laugh along.",
        },
      ],
    },
  ],
};
