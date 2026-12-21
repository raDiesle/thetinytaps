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

/** „Splash! At the Pool“: from clinging to Papa, past the edge and bubbles, to a warm shower and wanting to come again. */
export const POOL: EverydayStory = {
  id: "schwimmbad",
  emoji: "🏊",
  sort: "angst",
  cover: "blubber",
  chapters: [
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
  ],
};
