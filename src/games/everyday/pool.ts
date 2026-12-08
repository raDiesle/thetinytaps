import type { EverydayStory } from "./stories";

// „Splash! At the Pool“ (idea U-16, 8 December 2026): the big pool echoes and Bruno clings to Papa Bear. He sits at the
// edge and splashes with his feet, scoops water over his own paw, and when Papa asks whether he wants to come in, Bruno
// decides. Papa carries him in slowly, Bruno blows bubbles, a splash hits his face and he wipes it away himself. A warm
// shower at the end. Nothing is forced, the child sets the pace and is never ducked under against its will. Written
// English first (root CLAUDE.md), translated into every app language (`<language>.ts`). Every page is at the indoor
// pool (`pictures.ts`), Bruno and Papa in swimming trunks there (`brunoWears`, `WHO.papa`).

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
            "Bruno clings to Papa Bear's leg at the edge of the big pool and looks at the wide blue water with big unsure eyes; Papa Bear stands calmly and lays a paw on Bruno's back.",
        },
        {
          id: "rand",
          text: "Bruno sits down at the edge and splashes with his feet. Splish, splash!",
          place: "schwimmbad",
          cast: ["bruno", "papa"],
          picture:
            "Bruno sits on the tiled edge of the pool and dangles his feet in the water, kicking little splashes, starting to smile; Papa Bear sits right beside him on the edge, his feet in the water too.",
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
            "Bruno, sitting on the edge of the pool, cups water in one paw and pours it over the other, surprised and pleased; Papa Bear sits beside him and watches with a smile.",
        },
        {
          id: "fragen",
          text: "Papa stands in the water. “Do you want to come in? You decide.”",
          place: "schwimmbad",
          cast: ["bruno", "papa"],
          picture:
            "Papa Bear stands waist-deep in the shallow water in front of the edge and holds out both open paws, patient and friendly; Bruno sits on the edge and thinks, looking at Papa's paws.",
        },
        {
          id: "rein",
          text: "Bruno nods. Papa carries him in, slowly, slowly, and holds him close.",
          place: "schwimmbad",
          cast: ["bruno", "papa"],
          picture:
            "Papa Bear stands in the water and holds Bruno close against his chest, Bruno's legs just touching the water, Bruno's arms round Papa's neck, a little brave smile; the water calm around them.",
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
            "Bruno, held safely in Papa Bear's arms in the water, puts his mouth just to the surface and blows, bubbles rising round his muzzle, his eyes laughing; Papa Bear laughs too.",
        },
        {
          id: "spritzer",
          text: "Splash! Water in his face. Bruno blinks – and wipes it away himself.",
          place: "schwimmbad",
          cast: ["bruno", "papa"],
          picture:
            "A few drops of water splash on Bruno's face; Bruno, held in Papa Bear's arm, blinks and wipes his eyes with his own paw, surprised but fine; Papa Bear holds him steady and smiles.",
        },
        {
          id: "nochmal",
          text: "“Again!” Bruno kicks his legs and laughs. Papa holds him tight.",
          place: "schwimmbad",
          cast: ["bruno", "papa"],
          picture:
            "Bruno lies on his tummy in the water, held firmly under his tummy by Papa Bear's paws, kicking his legs and laughing with joy, little splashes behind him; Papa Bear laughs along.",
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
          place: "schwimmbad",
          cast: ["bruno", "papa"],
          picture:
            "At the row of showers on the tiled wall beside the pool, Bruno and Papa Bear stand together under a warm shower, eyes closed and happy, the water running over their fur.",
        },
        {
          id: "handtuch",
          text: "Wrapped in a big towel, Bruno says: “Next time I'll splash again!”",
          place: "schwimmbad",
          cast: ["bruno", "papa"],
          picture:
            "Bruno is wrapped up to his ears in a big soft orange towel and beams proudly up at Papa Bear; Papa Bear kneels in front of him on the tiles, a towel over his own shoulders, and smiles.",
        },
      ],
    },
  ],
};
