import type { EverydayStory } from "./stories";

// „Friends Again“ (idea U-22, 8 December 2026): Tapsi and Bruno build a sandcastle, both want the red spade, Bruno
// pushes, the castle falls over and both cry. First a little distance: each sits with their own grown-up and breathes.
// Then Tapsi says what Tapsi wanted („I wanted to dig too.“), Bruno fetches his bucket, and now one digs and one fills;
// they build the castle again, bigger than before, and Bruno brings a shell for its top. Nobody looks for who is to
// blame, calm down first, then let both say what they wanted; making up comes from the child, never a „Say sorry!“ on
// command (P-13). Written English first (root CLAUDE.md), translated into every app language (`<language>.ts`). Every
// page is in the sandpit of the park playground (`pictures.ts`), with Mama Fox and Papa Bear on the bench.

/** „Friends Again“: from one red spade for two, past the fallen castle and breathing, to a bigger castle together. */
export const MAKING_UP: EverydayStory = {
  id: "wiedergut",
  emoji: "🏰",
  sort: "wut",
  cover: "kaputt",
  chapters: [
    {
      id: "burg",
      title: "A sandcastle",
      pages: [
        {
          id: "bauen",
          text: "Tapsi and Bruno build a sandcastle together. It's getting bigger and bigger!",
          place: "spielplatz",
          cast: ["tapsi", "bruno", "mama", "papa"],
          picture:
            "Tapsi and Bruno kneel in the sandpit on either side of a small sandcastle and pat it with their paws, the red spade lying in the sand between them; Mama Fox and Papa Bear sit side by side on the wooden bench at the back and watch, relaxed.",
        },
        {
          id: "schaufel",
          text: "Both want the red spade at the same time. “Mine!” – “No, mine!”",
          place: "spielplatz",
          cast: ["tapsi", "bruno", "mama", "papa"],
          picture:
            "In the sandpit Tapsi and Bruno both pull at the red spade, each holding one end, their faces cross; the sandcastle stands between them; Mama Fox and Papa Bear on the bench at the back look up.",
        },
      ],
    },
    {
      id: "streit",
      title: "The castle falls",
      pages: [
        {
          id: "schubsen",
          text: "Bruno pushes. Tapsi tumbles – right into the castle.",
          place: "spielplatz",
          cast: ["tapsi", "bruno", "mama", "papa"],
          picture:
            "In the sandpit Bruno has just pushed with both paws, holding the red spade, and Tapsi sits down hard in the sand, bumping into the sandcastle; nobody is hurt; Mama Fox and Papa Bear get up from the bench at the back.",
        },
        {
          id: "kaputt",
          text: "The castle is broken. Now Tapsi is crying, and Bruno is crying too.",
          place: "spielplatz",
          cast: ["tapsi", "bruno", "mama", "papa"],
          picture:
            "The sandcastle lies flattened in the sandpit; Tapsi sits beside it crying, Bruno stands nearby crying too, the red spade dropped in the sand; Mama Fox and Papa Bear come over from the bench, calm and kind.",
        },
      ],
    },
    {
      id: "ruhig",
      title: "First, calm down",
      pages: [
        {
          id: "abstand",
          text: "Tapsi sits with Mama, Bruno with Papa. Everyone takes a little break.",
          place: "spielplatz",
          cast: ["tapsi", "bruno", "mama", "papa"],
          picture:
            "At the edge of the sandpit, a little apart from each other: Tapsi sits on Mama Fox's lap and leans against her, Bruno sits on Papa Bear's lap and leans against him; both children still look sad, the grown-ups hold them calmly.",
        },
        {
          id: "atmen",
          text: "They breathe in deep and slowly out. Bit by bit it gets calmer.",
          place: "spielplatz",
          cast: ["tapsi", "bruno", "mama", "papa"],
          picture:
            "Still apart at the edge of the sandpit, Tapsi on Mama Fox's lap and Bruno on Papa Bear's lap both breathe out slowly with round cheeks and closed eyes, the grown-ups breathing along with them; the faces are calmer now.",
        },
      ],
    },
    {
      id: "wiedergut",
      title: "Making up",
      pages: [
        {
          id: "sagen",
          text: "Tapsi says: “I wanted to dig too.” Bruno nods: “Me too.”",
          place: "spielplatz",
          cast: ["tapsi", "bruno", "mama", "papa"],
          picture:
            "Tapsi and Bruno stand facing each other in the sandpit, looking at each other openly; Tapsi talks with a little gesture of the paws, Bruno nods; Mama Fox and Papa Bear crouch close behind them, listening.",
        },
        {
          id: "eimer",
          text: "Bruno fetches his bucket. Now Tapsi digs, and Bruno fills.",
          place: "spielplatz",
          cast: ["tapsi", "bruno", "mama", "papa"],
          picture:
            "In the sandpit Tapsi digs with the red spade and tips the sand into the red bucket that Bruno holds out, both busy and friendly again; Mama Fox and Papa Bear sit back on the bench and smile.",
        },
        {
          id: "neu",
          text: "Together they build the castle again – even bigger than before!",
          place: "spielplatz",
          cast: ["tapsi", "bruno", "mama", "papa"],
          picture:
            "Tapsi and Bruno kneel on either side of a new sandcastle, much bigger than the first, with two towers, and pat its walls together, laughing; Mama Fox and Papa Bear on the bench at the back look on happily.",
        },
        {
          id: "muschel",
          text: "Bruno brings a little shell for the top. “For our castle!”",
          place: "spielplatz",
          cast: ["tapsi", "bruno", "mama", "papa"],
          picture:
            "Bruno sets a small white seashell on top of the big sandcastle's highest tower while Tapsi claps and laughs beside him; Mama Fox and Papa Bear on the bench at the back smile at each other.",
        },
      ],
    },
  ],
};
