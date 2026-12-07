import type { EverydayStory } from "./stories";

// „Tapsi Feels Ill“ (idea U-03, 7 December 2026): Tapsi has a fever and a stuffed-up nose. Mama Fox says honestly and
// briefly what comes next, and wherever there is a choice Tapsi makes it – the spoon or the little syringe, the red cup or
// the blue one – while taking the medicine itself is never a choice and is never threatened with. Tapsi holds the bunny
// while the thermometer beeps, counts „one, two, three“ for the nose drops and gives the bunny pretend drops too (playing
// it through helps). Then cuddles, a book with Papa, rest, and the next morning Tapsi is well again. Written English
// first (root CLAUDE.md), translated into every app language (`<language>.ts`). Tapsi and the fox family are the ones of
// „Abstillen“, „Schnullerfee“ and „Kita-Start“, at home in the same living room and room (`pictures.ts`).

/** „Tapsi Feels Ill“: from a hot forehead on the sofa, past thermometer, medicine and nose drops, to a well morning. */
export const FEELING_ILL: EverydayStory = {
  id: "krank",
  emoji: "🤒",
  sort: "arzt",
  cover: "heiss",
  unfinished: true,
  chapters: [
    {
      id: "krank",
      title: "Tapsi feels ill",
      pages: [
        {
          id: "heiss",
          text: "Today Tapsi is hot and tired and only wants to lie on the sofa with the bunny.",
          place: "wohnzimmer",
          cast: ["tapsi"],
          picture:
            "Tapsi in pyjamas lies on the green sofa under a soft blanket, the head on a cushion, cheeks a little red, eyes half closed, tired and unwell, hugging the plush bunny; the rug in the middle is empty, no blocks on it.",
        },
        {
          id: "stirn",
          text: "Mama feels Tapsi's forehead. “You're very warm. Let's see if you have a fever.”",
          place: "wohnzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Tapsi in pyjamas lies on the green sofa under the blanket with the plush bunny, tired; Mama sits on the edge of the sofa beside Tapsi and lays the back of her paw gently on Tapsi's forehead, caring and calm.",
        },
      ],
    },
    {
      id: "fieber",
      title: "Taking the temperature",
      pages: [
        {
          id: "messen",
          text: "The thermometer goes under Tapsi's arm. Tapsi hugs the bunny and holds still.",
          place: "wohnzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Tapsi in pyjamas sits on Mama's lap on the green sofa, wrapped in the blanket, one arm pressed to the side holding the small thermometer under the arm, the other arm hugging the plush bunny tight; Mama holds Tapsi close.",
        },
        {
          id: "piep",
          text: "They count together until it beeps. Beep! “A fever. Your body is fighting the cold.”",
          place: "wohnzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Mama, sitting on the green sofa, holds up the small thermometer and looks at it, explaining kindly; Tapsi in pyjamas sits close beside her under the blanket with the plush bunny and looks at the thermometer too, curious.",
        },
      ],
    },
    {
      id: "medizin",
      title: "The medicine",
      pages: [
        {
          id: "waehlen",
          text: "The medicine helps Tapsi feel better. Tapsi may choose: the spoon or the little syringe?",
          place: "wohnzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Mama kneels in front of the green sofa and holds out a small spoon in one paw and a small oral medicine syringe without a needle in the other; Tapsi in pyjamas sits on the sofa under the blanket with the plush bunny and looks from one to the other, thinking, one finger at the chin.",
        },
        {
          id: "schlucken",
          text: "“The syringe!” Tapsi opens wide. Gulp! It tastes funny, and then it's gone.",
          place: "wohnzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Tapsi in pyjamas sits on the green sofa and swallows the medicine from the small oral syringe that Mama holds at Tapsi's mouth, Tapsi's nose a little wrinkled at the funny taste; Mama kneels in front of the sofa, calm and smiling.",
        },
        {
          id: "becher",
          text: "Red cup or blue cup? Tapsi picks the red one and drinks a big gulp of water.",
          place: "wohnzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Tapsi in pyjamas sits on the green sofa and drinks from the small red cup held in both paws; Mama kneels in front of the sofa holding the small blue cup that was not chosen, smiling.",
        },
      ],
    },
    {
      id: "nase",
      title: "Nose drops",
      pages: [
        {
          id: "tropfen",
          text: "Tapsi's nose is all stuffed up. Mama has nose drops, and Tapsi counts: “One, two, three!”",
          place: "wohnzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Tapsi in pyjamas sits on Mama's lap on the green sofa, head tipped back a little, holding up three fingers and counting; Mama holds the small nose-drop bottle ready above Tapsi's nose, calm and gentle.",
        },
        {
          id: "hase",
          text: "Drip! That feels funny. Then Tapsi gives the bunny pretend drops too.",
          place: "wohnzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Tapsi in pyjamas sits on the green sofa and, very serious and careful, holds the closed nose-drop bottle above the plush bunny's nose as if giving it drops; Mama sits beside Tapsi and smiles warmly.",
        },
      ],
    },
    {
      id: "gesund",
      title: "Rest and get well",
      pages: [
        {
          id: "buch",
          text: "In bed, Papa reads a book. Tapsi cuddles up and rests. Being ill makes you tired.",
          place: "kinderzimmer",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "In the evening Tapsi in pyjamas lies in the bed under the blue blanket with the plush bunny, eyes nearly closed; Papa sits on the edge of the bed beside Tapsi and reads aloud from an open picture book, the small lamp on the night table lit.",
        },
        {
          id: "morgen",
          text: "Next morning Tapsi wakes up cool and hungry. “Mama, I want to play!”",
          place: "kinderzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "In the bright morning Tapsi in pyjamas sits up in the bed with a big happy smile and lively eyes, arms stretched up, the plush bunny beside the pillow; Mama stands beside the bed and laughs, one paw on Tapsi's head.",
        },
      ],
    },
  ],
};
