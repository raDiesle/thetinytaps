import type { EverydayStory } from "./stories";

// „Mama Comes Back“ (idea U-05, 7 December 2026): Mama Fox goes out for the evening and Lena babysits. Lena first comes
// to play while Mama stays (meeting a babysitter together first), Mama never slips away secretly: she says Tapsi's sad
// feeling out loud, and their goodbye is short and always the same – a kiss on the nose, a big hug, a wave at the window
// – with the return said in a child's time („When you're asleep I come home, and in the morning I'm there“). Tapsi holds
// Mama's scarf, eats and reads with Lena, and in the morning Mama wakes Tapsi, keeping her promise. Written English
// first (root CLAUDE.md), translated into every app language (`<language>.ts`). Tapsi and the fox family are the ones of
// the chapter books, at home in their living room and room (`pictures.ts`); Lena is a young bear woman.

/** „Mama Comes Back“: from Lena's first visit, past Mama's goodbye and an evening with Lena, to Mama waking Tapsi. */
export const MAMA_COMES_BACK: EverydayStory = {
  id: "wiederkommen",
  emoji: "🧣",
  sort: "abschied",
  cover: "winken",
  unfinished: true,
  chapters: [
    {
      id: "lena",
      title: "Meeting the babysitter",
      pages: [
        {
          id: "kommt",
          text: "Today Lena comes to play. Lena is the babysitter, and Mama stays right there.",
          place: "wohnzimmer",
          cast: ["tapsi", "mama", "lena"],
          picture:
            "Lena sits on the round rug and waves hello to Tapsi with a friendly smile; Tapsi stands close beside Mama, holding on to Mama's leg and peeking at Lena, shy but curious; Mama stands calm and smiling.",
        },
        {
          id: "spielen",
          text: "Tapsi shows Lena the blocks. They build a tower together, and Mama is close by.",
          place: "wohnzimmer",
          cast: ["tapsi", "mama", "lena"],
          picture:
            "Tapsi and Lena sit on the round rug and build a tower of colourful wooden blocks together, Tapsi laughing; Mama sits on the green sofa close behind them with a cup of tea and smiles.",
        },
      ],
    },
    {
      id: "abschied",
      title: "Saying goodbye",
      pages: [
        {
          id: "mantel",
          text: "In the evening Mama puts on her coat. Tapsi's ears droop. “Don't go!”",
          place: "wohnzimmer",
          cast: ["tapsi", "mama", "lena"],
          picture:
            "In the evening with the lamp lit, Mama, now wearing her red coat over the yellow sweater, buttons it up; Tapsi in pyjamas stands in front of her with drooping ears and a sad face, reaching up to her; Lena sits on the rug in the background, waiting kindly.",
        },
        {
          id: "traurig",
          text: "Mama kneels down. “You're sad that I'm going. That's okay.”",
          place: "wohnzimmer",
          cast: ["tapsi", "mama", "lena"],
          picture:
            "Mama in her red coat kneels so her eyes are at Tapsi's height and holds both of Tapsi's paws, her face warm and understanding; Tapsi in pyjamas looks at her, sad, eyes a little wet; Lena sits on the rug in the background.",
        },
        {
          id: "kuss",
          text: "Then their goodbye, the same as always: a kiss on the nose and one big hug.",
          place: "wohnzimmer",
          cast: ["tapsi", "mama", "lena"],
          picture:
            "Mama in her red coat gives Tapsi in pyjamas a kiss on the nose, and they hug tight, Tapsi's eyes closed; Lena sits on the rug in the background, smiling softly.",
        },
        {
          id: "versprechen",
          text: "“When you're asleep, I come home. And in the morning I'm there.”",
          place: "wohnzimmer",
          cast: ["tapsi", "mama", "lena"],
          picture:
            "Mama in her red coat, still kneeling, lays her soft red scarf with white dots round Tapsi's shoulders and says something with a promising smile; Tapsi in pyjamas holds the scarf with both paws; Lena sits on the rug in the background.",
        },
        {
          id: "winken",
          text: "Tapsi waves at the window. Mama waves back, and then she is gone.",
          place: "wohnzimmer",
          cast: ["tapsi", "lena"],
          picture:
            "Tapsi in pyjamas stands at the window, holding Mama's red scarf with white dots in one paw and waving with the other, sad but brave; Lena kneels beside Tapsi with one arm round Tapsi and waves too; outside the window it is dusk, and nobody else is in the room.",
        },
      ],
    },
    {
      id: "abend",
      title: "An evening with Lena",
      pages: [
        {
          id: "halstuch",
          text: "Tapsi cuddles Mama's scarf. It smells like Mama.",
          place: "wohnzimmer",
          cast: ["tapsi", "lena"],
          picture:
            "Tapsi in pyjamas sits curled up in the big mustard-yellow armchair and holds Mama's red scarf with white dots against the nose, eyes closed, comforted; Lena sits on the arm of the armchair and smiles gently.",
        },
        {
          id: "essen",
          text: "Lena and Tapsi eat bread and cucumber together. Crunch!",
          place: "wohnzimmer",
          cast: ["tapsi", "lena"],
          picture:
            "Tapsi in pyjamas and Lena sit at a small low table in front of the green sofa with a plate of bread and cucumber slices, Tapsi biting into a cucumber slice and laughing, Mama's red scarf with white dots lying over Tapsi's shoulder; Lena laughs too.",
        },
        {
          id: "lesen",
          text: "In bed Lena reads a story, and Tapsi falls asleep with the scarf.",
          place: "kinderzimmer",
          cast: ["tapsi", "lena"],
          picture:
            "At night with the small lamp on the night table lit, Tapsi in pyjamas lies in the bed under the blue blanket, asleep, holding Mama's red scarf with white dots and the plush bunny; Lena sits on a small chair beside the bed with an open picture book on her lap and smiles.",
        },
      ],
    },
    {
      id: "morgen",
      title: "Mama is there",
      pages: [
        {
          id: "wecken",
          text: "In the morning Mama wakes Tapsi. “I came back, just as I said.”",
          place: "kinderzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "In the bright morning Mama, in her yellow sweater without a coat, sits on the edge of the bed and strokes Tapsi's head; Tapsi in pyjamas sits up and hugs her with a big happy smile, Mama's red scarf with white dots and the plush bunny on the blanket.",
        },
      ],
    },
  ],
};
