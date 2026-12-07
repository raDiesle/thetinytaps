import type { EverydayStory } from "./stories";

// „The Little Prick“ (idea U-04, 7 December 2026): Bruno gets a vaccination. Mama Bear says honestly beforehand that it
// pricks for a moment – never „it won't hurt“ – and Bruno brings his own helpers: Teddy to hold, and blowing out like a
// candle, practised in the waiting room. He sits on Mama's lap for the prick (being held calms best), says „Ouch!“ and
// cries, and crying is fine: Mama holds him. Then he picks his plaster himself and, at home, vaccinates Teddy (playing it
// through helps). The doctor is a bear woman. Written English first (root CLAUDE.md), translated into every app language
// (`<language>.ts`). Bruno and Mama Bear are the ones of „Sleep Tight“, in the same clothes (`pictures.ts`). Also fits a
// blood test; the whole visit to the doctor is H-13.

/** „The Little Prick“: from „it will prick for a moment“ at home, past the waiting room and the prick, to Teddy's plaster. */
export const LITTLE_PRICK: EverydayStory = {
  id: "pieks",
  emoji: "💉",
  sort: "arzt",
  cover: "pusten",
  unfinished: true,
  chapters: [
    {
      id: "impftag",
      title: "Vaccination day",
      pages: [
        {
          id: "ehrlich",
          text: "Today Bruno gets his vaccination. Mama says: “It will prick for a moment. I'll hold you.”",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Mama Bear kneels on the rug so her eyes are at Bruno's height and explains something gently, one paw on his arm; Bruno stands in front of her holding his small brown plush teddy and listens with big serious eyes.",
        },
        {
          id: "teddy",
          text: "Bruno takes Teddy along. “Teddy comes too, so I can hold him tight.”",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Bruno hugs his small brown plush teddy tight to his chest and looks determined; Mama Bear stands beside him in the living room holding her handbag, ready to go, and smiles at him.",
        },
      ],
    },
    {
      id: "warten",
      title: "In the waiting room",
      pages: [
        {
          id: "schoss",
          text: "In the waiting room Bruno sits on Mama's lap. He hugs Teddy and looks at the fish.",
          place: "wartezimmer",
          cast: ["bruno", "mama_baer"],
          picture:
            "Mama Bear sits on a chair in the waiting room with Bruno on her lap; Bruno hugs his small brown plush teddy and looks at the round fish tank, a little nervous but curious.",
        },
        {
          id: "pusten",
          text: "Mama shows him how to blow, like blowing out a candle. Bruno blows: fooo!",
          place: "wartezimmer",
          cast: ["bruno", "mama_baer"],
          picture:
            "Bruno sits on Mama Bear's lap on the waiting-room chair, cheeks puffed out, blowing a long breath as if blowing out a candle, the plush teddy in his arms; Mama Bear blows too and smiles at him.",
        },
      ],
    },
    {
      id: "pieks",
      title: "The little prick",
      pages: [
        {
          id: "aerztin",
          text: "The doctor says hello. “First I wipe your arm. Then comes a little prick.”",
          place: "sprechzimmer",
          cast: ["bruno", "mama_baer", "aerztin"],
          picture:
            "The doctor crouches in front of Bruno, who sits on Mama Bear's lap on a chair beside the examination couch, and shows him a small cotton pad, explaining kindly; Bruno holds his plush teddy and listens, a little worried; Mama Bear holds him round his tummy.",
        },
        {
          id: "festhalten",
          text: "Mama holds Bruno close. Bruno holds Teddy and blows hard: fooo!",
          place: "sprechzimmer",
          cast: ["bruno", "mama_baer", "aerztin"],
          picture:
            "Bruno sits on Mama Bear's lap and blows hard with puffed cheeks, eyes squeezed shut, hugging his plush teddy; Mama Bear holds him close with both arms; the doctor wipes his upper arm with a cotton pad; no needle is seen.",
        },
        {
          id: "aua",
          text: "Prick! “Ouch!” Bruno cries. Mama holds him: “That hurt. I'm here.”",
          place: "sprechzimmer",
          cast: ["bruno", "mama_baer", "aerztin"],
          picture:
            "Bruno cries on Mama Bear's lap, mouth open, one tear on his cheek, the plush teddy pressed to him; Mama Bear hugs him close and comforts him, her cheek on his head; the doctor beside them presses a small cotton pad on his upper arm, gentle and kind; no needle is seen.",
        },
        {
          id: "vorbei",
          text: "And then it's over. Bruno breathes in and out, and slowly the tears stop.",
          place: "sprechzimmer",
          cast: ["bruno", "mama_baer", "aerztin"],
          picture:
            "Bruno sits on Mama Bear's lap, calmer now, breathing out slowly, the last tear drying on his cheek, holding his plush teddy; Mama Bear strokes his back; the doctor sits on a stool in front of them and smiles warmly.",
        },
      ],
    },
    {
      id: "pflaster",
      title: "The plaster",
      pages: [
        {
          id: "aussuchen",
          text: "Bruno may pick his plaster himself. He takes the one with the yellow stars.",
          place: "sprechzimmer",
          cast: ["bruno", "mama_baer", "aerztin"],
          picture:
            "The doctor holds out a small open box of colourful plasters; Bruno, on Mama Bear's lap with his plush teddy, reaches in and picks one with yellow stars, his face lighting up; Mama Bear smiles.",
        },
        {
          id: "geschafft",
          text: "“It pricked,” says Bruno. “And I blew!” Mama nods: “You blew really hard.”",
          place: "sprechzimmer",
          cast: ["bruno", "mama_baer", "aerztin"],
          picture:
            "Bruno stands on the floor beside Mama Bear and proudly shows the plaster with yellow stars on his upper arm, the plush teddy under his other arm; Mama Bear holds his paw and nods; the doctor waves goodbye from her desk.",
        },
      ],
    },
    {
      id: "zuhause",
      title: "Teddy's turn",
      pages: [
        {
          id: "teddyimpfen",
          text: "At home Bruno is the doctor. “It will prick for a moment, Teddy. Blow!”",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Bruno sits on the rug, very serious, holding his plush teddy on his lap and touching its arm with a toy wooden doctor's syringe without a needle, the plaster with yellow stars on his own upper arm; Mama Bear sits on the sofa behind him and smiles.",
        },
        {
          id: "teddypflaster",
          text: "Then Teddy gets a plaster too, and Bruno holds him tight.",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Bruno sticks a small plaster with yellow stars on his plush teddy's arm and then hugs the teddy tight, happy and proud; Mama Bear sits on the rug beside him with one arm round him.",
        },
      ],
    },
  ],
};
