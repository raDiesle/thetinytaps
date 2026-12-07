import type { EverydayStory } from "./stories";

// „When Anger Comes“ (idea U-07, 7 December 2026): Bruno's tower falls and he is so angry that he stamps and shouts.
// Mama Bear sits down beside him and only names it („You're angry.“) – a tantrum is being overwhelmed, not disobeying.
// The limit stays: when he wants to throw a block she holds his paw and offers something allowed instead, stamping on a
// cushion. They blow the anger away, he grows quieter, they cuddle, and then they build the tower again together. A
// whole story from the start of the anger to all better, unlike the short scenes of „Alltagssituationen“. Written
// English first (root CLAUDE.md), translated into every app language (`<language>.ts`). Bruno and Mama Bear are the ones
// of „Sleep Tight“, in the same clothes, in the bears' living room (`pictures.ts`).

/** „When Anger Comes“: from a falling tower, past stamping and blowing, to building it again together. */
export const ANGER: EverydayStory = {
  id: "wut",
  emoji: "🌋",
  sort: "wut",
  cover: "stampfen",
  unfinished: true,
  chapters: [
    {
      id: "turm",
      title: "The tower falls",
      pages: [
        {
          id: "bauen",
          text: "Bruno builds a tall tower, block on block. Higher and higher!",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Bruno kneels on the rug and carefully puts one more wooden block on top of a tall wobbly tower of colourful blocks, tongue out in concentration; Mama Bear sits on the sofa behind him with a book and watches with a smile.",
        },
        {
          id: "kaputt",
          text: "Crash! The tower falls down. Bruno is so angry!",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "The tower of colourful wooden blocks tumbles down and the blocks scatter over the rug; Bruno sits among them with clenched fists and a furious face, mouth wide open; Mama Bear on the sofa looks up from her book.",
        },
      ],
    },
    {
      id: "wut",
      title: "Big anger",
      pages: [
        {
          id: "stampfen",
          text: "Bruno stamps his feet and shouts: “No! No! No!”",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Bruno stands among the scattered blocks, stamping one foot hard, fists clenched, shouting with his whole body, very angry; Mama Bear has put her book down and gets up from the sofa, calm.",
        },
        {
          id: "daneben",
          text: "Mama sits down beside him on the floor. She only says: “You're angry.”",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Mama Bear sits on the rug close beside Bruno, calm, her paws in her lap, looking at him kindly; Bruno stands among the scattered blocks, still angry, arms crossed, face red.",
        },
        {
          id: "werfen",
          text: "Bruno wants to throw a block. Mama holds his paw: “No throwing. You can stamp.”",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Bruno holds a wooden block raised in one paw as if to throw it; Mama Bear, sitting beside him, gently holds his raised wrist, calm and firm, and with her other paw points at a big soft cushion on the rug.",
        },
        {
          id: "kissen",
          text: "Bruno stamps on the big cushion. Stamp, stamp, stamp!",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Bruno stamps with both feet on a big soft round cushion on the rug, letting out the anger, fists clenched; Mama Bear kneels beside the cushion, there for him, calm.",
        },
      ],
    },
    {
      id: "leiser",
      title: "Getting calm",
      pages: [
        {
          id: "pusten",
          text: "Mama blows out slowly, and Bruno blows too. Fooo. The anger blows away.",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Bruno and Mama Bear sit face to face on the rug and both blow out a long slow breath with round lips, Bruno's fists opening, his face less angry now.",
        },
        {
          id: "ruhig",
          text: "Bit by bit Bruno gets quieter. His paws feel soft again.",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Bruno sits on the rug, calm now, looking at his open soft paws, a little tired, the last of the anger gone from his face; Mama Bear sits beside him and lays a paw on his back.",
        },
      ],
    },
    {
      id: "gut",
      title: "All better",
      pages: [
        {
          id: "kuscheln",
          text: "Bruno climbs onto Mama's lap. They cuddle for a long time.",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Bruno sits curled up on Mama Bear's lap on the rug and hugs her, eyes closed; Mama Bear holds him in both arms, cheek on his head, the scattered blocks around them.",
        },
        {
          id: "neu",
          text: "Then they build the tower again together. “The tower fell. Now we build a new one.”",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Bruno and Mama Bear kneel side by side on the rug and build a new tower of colourful wooden blocks together, Bruno placing a block on top with a happy smile, Mama Bear steadying the tower.",
        },
      ],
    },
  ],
};
