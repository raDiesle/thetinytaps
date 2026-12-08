import type { EverydayStory } from "./stories";

// „Boom Goes the Sky“ (idea U-14, 8 December 2026): a thunderstorm comes while Tapsi plays in the living room, and the
// first boom is a fright. Mama takes it seriously and says it simply and truly: „It's loud, but we are safe inside.“
// Tapsi holds both ears shut, they count together between flash and boom and find the storm moving away, build a cave
// of the sofa blanket between armchair and sofa, and when the thunder grows quiet a rainbow stands over the garden.
// Written English first (root CLAUDE.md), translated into every app language (`<language>.ts`). Every page is in
// Tapsi's living room from „Abstillen“ (`pictures.ts`), its window showing the storm in the garden. The New Year's
// version with fireworks is an idea of its own (U-29).

/** „Boom Goes the Sky“: from the first boom, past holding the ears and counting, to a blanket cave and a rainbow. */
export const THUNDER: EverydayStory = {
  id: "gewitter",
  emoji: "⛈️",
  sort: "angst",
  cover: "mama",
  chapters: [
    {
      id: "gewitter",
      title: "The storm comes",
      pages: [
        {
          id: "dunkel",
          text: "Tapsi is playing on the rug. Outside, the sky turns dark and grey.",
          place: "wohnzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Tapsi kneels on the round rug and plays with a small toy car; through the window at the back the sky over the garden is dark grey with heavy clouds and the trees bend in the wind; Mama sits on the green sofa reading. The room's lamp is on, warm.",
        },
        {
          id: "blitz",
          text: "Flash! A bright light at the window. Then: BOOM! Tapsi jumps with fright.",
          place: "wohnzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "A bright white flash of lightning lights up the dark garden behind the window; Tapsi on the rug jumps with fright, ears flat, eyes wide, the toy car dropped; Mama on the green sofa looks up.",
        },
        {
          id: "mama",
          text: "Tapsi runs to Mama. “It's very loud. But we are safe in here,” says Mama.",
          place: "wohnzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Tapsi has run to the green sofa and clings to Mama, frightened, face pressed against her; Mama holds Tapsi close in both arms and speaks calmly, her face warm and steady; rain streams down the window behind.",
        },
      ],
    },
    {
      id: "laut",
      title: "Loud, but safe",
      pages: [
        {
          id: "ohren",
          text: "Tapsi holds both ears shut. Mama holds Tapsi tight.",
          place: "wohnzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Tapsi sits on Mama's lap on the green sofa, pressing both paws over the ears, eyes squeezed shut; Mama wraps her arms around Tapsi and rests her cheek on Tapsi's head; rain on the window.",
        },
        {
          id: "erklaeren",
          text: "“Thunder is the noise lightning makes. It's loud, but it can't come in.”",
          place: "wohnzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Tapsi sits on Mama's lap on the green sofa and peeks at the rainy window, paws lowered a little from the ears, listening; Mama points calmly at the window and explains, her face gentle.",
        },
      ],
    },
    {
      id: "zaehlen",
      title: "Counting the storm",
      pages: [
        {
          id: "zaehlen",
          text: "Flash! Tapsi and Mama count together: one, two, three, four … BOOM!",
          place: "wohnzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "A flash of lightning far away over the garden in the window; Tapsi on Mama's lap holds up four fingers, counting with a concentrated face; Mama counts along on her own fingers.",
        },
        {
          id: "weiter",
          text: "Next time they count to seven. “The storm is moving away,” says Mama.",
          place: "wohnzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Tapsi on Mama's lap on the green sofa holds up both paws with seven fingers, proud and a little braver; Mama smiles; through the window the lightning is only a faint glow far away, the rain lighter.",
        },
      ],
    },
    {
      id: "hoehle",
      title: "A blanket cave",
      pages: [
        {
          id: "hoehle",
          text: "Tapsi and Mama build a cave: the big blanket goes from the armchair to the sofa.",
          place: "wohnzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Mama spreads the big blanket from the back of the mustard-yellow armchair across to the green sofa so it forms a roof over the rug; Tapsi helps tug one corner of the blanket, busy and eager.",
        },
        {
          id: "drinnen",
          text: "Inside the cave they cuddle with the bunny. The rain goes pitter-patter.",
          place: "wohnzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Under the blanket stretched from the armchair to the sofa, Tapsi and Mama lie cosily on the rug in the soft half-light of the cave, Tapsi hugging the plush bunny, calm and safe; drops on the window behind.",
        },
      ],
    },
    {
      id: "regenbogen",
      title: "The rainbow",
      pages: [
        {
          id: "regenbogen",
          text: "The thunder grows quiet, and then it stops. Tapsi peeks out: a rainbow!",
          place: "wohnzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Tapsi crawls out from under the blanket between the armchair and the sofa and points at the window with delight, the plush bunny under one arm; outside the sun shines over the wet garden and a big rainbow arches in the sky; Mama peeks out of the blanket cave behind Tapsi and smiles.",
        },
      ],
    },
  ],
};
