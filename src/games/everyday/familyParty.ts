import type { EverydayStory } from "./stories";

// „So Many People!“ (idea U-38, 8 December 2026): it's Grandma Bear's birthday and the whole family comes – loud, warm
// and crowded. It gets too much for Bruno; he clings to Mama, and Mama names it and takes him to a quiet room, where he
// drinks some water, cuddles his teddy and looks at a book with her. Then he goes back, watches from Grandma's lap and
// helps blow out the candles, and when he gets tired they go home early – which is all right. Too much is not anger
// here but drawing back; no particular holiday, so it fits every family and language. Written English first (root
// CLAUDE.md), translated into every app language. Grandma's front door, her living room, her little quiet room, the car.

/** „So Many People!“: from the full, loud party over a quiet room back to Grandma's lap, and home early. */
export const FAMILY_PARTY: EverydayStory = {
  id: "fest",
  emoji: "🎉",
  sort: "angst",
  cover: "zuviel",
  chapters: [
    {
      id: "geburtstag",
      title: "Grandma's birthday",
      pages: [
        {
          id: "ankommen",
          text: "It's Grandma's birthday! Bruno and Mama bring her a bunch of flowers.",
          place: "oma",
          cast: ["bruno", "mama_baer", "oma"],
          picture:
            "Grandma opens her green front door with a big happy smile; Bruno holds up a bunch of flowers to her, Mama stands behind him with his teddy under her arm.",
        },
        {
          id: "voll",
          text: "Inside, everyone is there: aunts, uncles, cousins. It's loud, warm and crowded.",
          place: "oma_stube",
          cast: ["bruno", "mama_baer", "oma", "onkel", "tante", "cousins"],
          picture:
            "The living room is full: Uncle Bear laughs loudly, Aunt Bear talks with her paws in the air, the two cousins run round the table; Bruno stands close to Mama in the doorway and looks at it all with big eyes; Grandma waves from her armchair.",
        },
      ],
    },
    {
      id: "zuviel",
      title: "Too much",
      pages: [
        {
          id: "zuviel",
          text: "Everyone talks at once. It's all too much for Bruno. He clings to Mama's leg.",
          place: "oma_stube",
          cast: ["bruno", "mama_baer", "oma", "onkel", "tante", "cousins"],
          picture:
            "Bruno presses his face against Mama's leg and holds on tight, his ears drooping, overwhelmed; around them the relatives talk and laugh, the cousins run past; Mama lays a calm paw on his head.",
        },
        {
          id: "leise",
          text: "Mama kneels down: “It's very loud here. Let's find a quiet room.”",
          place: "oma_stube",
          cast: ["bruno", "mama_baer", "oma", "onkel", "tante", "cousins"],
          picture:
            "Mama kneels down to Bruno at the edge of the room and talks to him softly, face to face, holding his paws; the relatives chat in the background, out of focus.",
        },
        {
          id: "kammer",
          text: "In Grandma's little room it's quiet. Bruno drinks some water and cuddles his teddy.",
          place: "oma_kammer",
          cast: ["bruno", "mama_baer"],
          picture:
            "Bruno sits on the old armchair holding his teddy and drinks from a small glass of water with both paws; Mama sits on the footstool beside him; the room is calm and soft.",
        },
        {
          id: "buch",
          text: "Mama and Bruno look at a book together. Slowly Bruno feels calm again.",
          place: "oma_kammer",
          cast: ["bruno", "mama_baer"],
          picture:
            "Bruno sits on Mama's lap in the old armchair, his teddy in his arm, and they look at an open picture book together; Bruno's face is relaxed again.",
        },
      ],
    },
    {
      id: "zurueck",
      title: "Back to the party",
      pages: [
        {
          id: "zurueck",
          text: "Then Bruno wants to go back – holding Mama's paw.",
          place: "oma_stube",
          cast: ["bruno", "mama_baer", "oma", "onkel", "tante", "cousins"],
          picture:
            "Bruno comes back into the living room holding Mama's paw, his teddy under his other arm; Grandma smiles and holds out her arms to him from her armchair; the relatives sit at the table.",
        },
        {
          id: "schoss",
          text: "Bruno sits on Grandma's lap and watches the others from there.",
          place: "oma_stube",
          cast: ["bruno", "mama_baer", "oma", "onkel", "tante", "cousins"],
          picture:
            "Bruno sits snugly on Grandma's lap in her armchair and watches, curious now; the cousins play with a toy car on the rug, Uncle Bear and Aunt Bear chat at the table, Mama sits nearby.",
        },
        {
          id: "kerzen",
          text: "Grandma lets Bruno help blow out the candles. Whoosh!",
          place: "oma_stube",
          cast: ["bruno", "mama_baer", "oma", "onkel", "tante", "cousins"],
          picture:
            "Grandma and Bruno lean over a cream cake with a few lit candles on the table and blow together, Bruno's cheeks puffed out; the relatives clap around the table, Mama smiles.",
        },
      ],
    },
    {
      id: "heim",
      title: "Going home early",
      pages: [
        {
          id: "muede",
          text: "Then Bruno gets tired. Mama says: “We'll go home early. That's okay.”",
          place: "oma",
          cast: ["bruno", "mama_baer", "oma"],
          picture:
            "In front of Grandma's green door in the soft evening light, Bruno lies tired on Mama's arm with his teddy and waves; Grandma waves back from the doorway with a warm smile.",
        },
        {
          id: "schlafen",
          text: "In the car Bruno falls asleep with his teddy. What a day!",
          place: "fahrt",
          cast: ["bruno", "mama_baer"],
          picture:
            "Mama drives the car calmly in the soft evening light; Bruno sleeps in his car seat behind her, his head to one side, his teddy in his arms.",
        },
      ],
    },
  ],
};
