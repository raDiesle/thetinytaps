import type { EverydayStory } from "./stories";

// „Little Claws“ (idea U-17, 8 December 2026): after the bath Tapsi's claws are soft and long, and Tapsi doesn't want
// the scissors. Mama says they will go slowly; first the bunny has its turn (Mama only pretends), then Tapsi counts
// every claw that is snipped and rubs them smooth with the little file alone – one paw today, and the next evening
// Tapsi holds out the other one unasked. Cut after the bath, a nail or two a day is enough. A short story. Written
// English first (root CLAUDE.md), translated into every app language (`<language>.ts`), in Tapsi's room from the
// Schnullerfee (`pictures.ts`). Its sun-cream pages were a story of their own from 21 December 2026 („Sunscreen Dots“,
// `sunCream.ts`; user feedback: one story, one trouble).

/** „Little Claws“: from „No scissors!“, past the bunny's turn and counting, to the other paw the next evening. */
export const CLAWS: EverydayStory = {
  id: "krallen",
  emoji: "✂️",
  sort: "alltag",
  cover: "zaehlen",
  chapters: [
    {
      id: "lang",
      title: "Long claws",
      pages: [
        {
          id: "lang",
          text: "After the bath, Tapsi's claws are soft – and long. They catch on everything.",
          place: "kinderzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Evening: Tapsi in pyjamas sits on the bed and looks at the long little claws on one paw, which have caught on a thread of the blue blanket; Mama sits beside Tapsi with a small pair of round-tipped children's nail scissors and a nail file on her lap.",
        },
        {
          id: "nein",
          text: "Tapsi hides both paws. “No scissors!” Mama nods: “We'll go very slowly.”",
          place: "kinderzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Tapsi in pyjamas sits on the bed and hides both paws behind the back, shaking the head; Mama sits beside Tapsi, calm and understanding, the little nail scissors resting on her open paw, not reaching for Tapsi.",
        },
      ],
    },
    {
      id: "hase",
      title: "The bunny goes first",
      pages: [
        {
          id: "hase",
          text: "First it's the bunny's turn. Snip, snip – Mama only pretends.",
          place: "kinderzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Mama holds the plush bunny's paw and pretends to snip with the little nail scissors, closed, never touching it; Tapsi in pyjamas sits beside her, leaning in and watching closely, starting to giggle.",
        },
        {
          id: "dran",
          text: "Now Tapsi holds out one paw. “Your turn, Mama.”",
          place: "kinderzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Tapsi in pyjamas sits on Mama's lap on the bed and holds out one paw towards her, a little unsure but ready, the plush bunny tucked under the other arm; Mama holds the little nail scissors and smiles warmly.",
        },
      ],
    },
    {
      id: "zaehlen",
      title: "Counting the claws",
      pages: [
        {
          id: "zaehlen",
          text: "Snip! “One!” Snip! “Two!” Tapsi counts every single claw.",
          place: "kinderzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Tapsi in pyjamas sits on Mama's lap, one paw held gently in Mama's paw while she snips the tip of a claw with the little nail scissors; Tapsi watches closely and counts out loud, holding up two fingers of the other paw.",
        },
        {
          id: "feile",
          text: "Then Tapsi rubs them smooth with the little file. Shh, shh.",
          place: "kinderzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Tapsi in pyjamas sits on the bed and rubs the claws of one paw with a little nail file all alone, concentrating hard, tongue peeking out; Mama sits beside Tapsi and watches proudly.",
        },
      ],
    },
    {
      id: "andere",
      title: "One paw at a time",
      pages: [
        {
          id: "morgen",
          text: "One paw today, the other one tomorrow. Tapsi strokes the bunny: so soft!",
          place: "kinderzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Tapsi in pyjamas lies in bed under the blue blanket and strokes the plush bunny's ears with a smooth paw, happy and sleepy; Mama tucks the blanket in, the nail scissors and file put away on the night table.",
        },
        {
          id: "andere",
          text: "The next evening, Tapsi holds out the other paw without being asked. Snip! “One!”",
          place: "kinderzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Next evening: Tapsi in pyjamas sits on Mama's lap on the bed and holds out the other paw all on Tapsi's own, smiling and confident, the plush bunny beside them; Mama snips the tip of a claw with the little nail scissors.",
        },
      ],
    },
  ],
};
