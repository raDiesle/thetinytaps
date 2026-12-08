import type { EverydayStory } from "./stories";

// „Little Claws“ (idea U-17, 8 December 2026): after the bath Tapsi's claws are soft and long, and Tapsi doesn't want
// the scissors. Mama says they will go slowly; first the bunny has its turn (Mama only pretends), then Tapsi counts
// every claw that is snipped and rubs them smooth with the little file alone – one paw today, the other tomorrow. Next
// morning the sun shines: Tapsi dabs sun-cream dots on nose and cheeks, Mama rubs them in, sun hat on and out. Cut after
// the bath, a nail or two a day is enough, let the child put the cream on itself. A short story. Written English first
// (root CLAUDE.md), translated into every app language (`<language>.ts`). The claws are in Tapsi's room from the
// Schnullerfee, the sun cream in the living room from „Abstillen“, the end in the garden behind (`pictures.ts`).

/** „Little Claws“: from „No scissors!“, past the bunny's turn and counting, to sun-cream dots and the garden. */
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
        {
          id: "morgen",
          text: "One paw today, the other one tomorrow. Tapsi strokes the bunny: so soft!",
          place: "kinderzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Tapsi in pyjamas lies in bed under the blue blanket and strokes the plush bunny's ears with a smooth paw, happy and sleepy; Mama tucks the blanket in, the nail scissors and file put away on the night table.",
        },
      ],
    },
    {
      id: "sonne",
      title: "Sun cream",
      pages: [
        {
          id: "punkte",
          text: "Next morning the sun is shining. Tapsi dabs sun cream dots on nose and cheeks.",
          place: "wohnzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Bright morning sun through the window; Tapsi stands on the rug and dabs white sun-cream dots on the nose and both cheeks with one finger, very pleased; Mama kneels in front of Tapsi holding the sun-cream tube and laughs.",
        },
        {
          id: "verreiben",
          text: "Mama rubs them in. Tapsi giggles: “That tickles!”",
          place: "wohnzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Mama kneels on the rug and gently rubs in the sun cream on Tapsi's cheeks with her fingertips; Tapsi scrunches up the face and giggles; the sun-cream tube lies on the rug beside them.",
        },
        {
          id: "raus",
          text: "Sun hat on – and out into the garden!",
          place: "garten",
          cast: ["tapsi", "mama"],
          picture:
            "Tapsi in the yellow sun hat runs happily out across the green grass into the sunshine, arms wide; Mama steps out of the open garden door of the house behind, smiling.",
        },
      ],
    },
  ],
};
