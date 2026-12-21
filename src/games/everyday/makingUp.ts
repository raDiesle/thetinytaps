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
            "In the sandpit Tapsi and Bruno kneel on either side of the small sandcastle and both pull hard at the one red spade, each holding one end of it with both paws, their faces cross; it is the only spade in the whole picture, no other spade lies in the sand; Mama Fox and Papa Bear on the bench at the back look up.",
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
            "The very moment of the push, the biggest thing in the picture: in the sandpit Bruno, up on his knees with the red spade in one paw, pushes Tapsi away from the side with his other paw flat against Tapsi's shoulder, his arm stretched out, his face cross; Tapsi tips over sideways, arms flung up, mouth open in surprise, and lands bottom first right on the sandcastle beside Tapsi, which breaks apart under Tapsi in a spray of sand; nobody is hurt; Mama Fox and Papa Bear jump up from the bench at the back, startled.",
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
            "A little apart from each other, each pair at its own place of the playground: Mama Fox sits on the wooden bench at the back with Tapsi on her lap, Tapsi leaning against her; Papa Bear sits on the grass in front of the slide with Bruno on his lap, Bruno leaning against him; plain empty grass between the two pairs, and nobody sits on the sandpit's wooden edge. Both children still look sad, the grown-ups hold them calmly. In the one sandpit lie only the flat broken heap of the sandcastle and the red spade.",
        },
        {
          id: "atmen",
          text: "They breathe in deep and slowly out. Bit by bit it gets calmer.",
          place: "spielplatz",
          cast: ["tapsi", "bruno", "mama", "papa"],
          picture:
            "Everyone exactly where they sat on the page before, still apart: Mama Fox on the wooden bench at the back with Tapsi on her lap, Papa Bear on the grass in front of the slide with Bruno on his lap. Tapsi and Bruno both breathe out slowly with round cheeks and closed eyes, the grown-ups breathing along with them; the faces are calmer now. The flat broken heap of sand and the red spade still lie in the sandpit.",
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
            "Back in the sandpit, beside the flat broken heap of the old sandcastle – not built again yet –, Tapsi and Bruno stand facing each other and look at each other openly; Tapsi talks with a little gesture of the paws, Bruno nods; the red spade lies in the sand between them; Mama Fox and Papa Bear kneel on both knees on the grass right behind the sandpit, their lower legs lying flat on the grass, upright and listening; the one bench at the back stays empty, and there is no other seat.",
        },
        {
          id: "eimer",
          text: "Bruno fetches his bucket. Now Tapsi digs, and Bruno fills.",
          place: "spielplatz",
          cast: ["tapsi", "bruno", "mama", "papa"],
          picture:
            "In the sandpit beside the flat heap of the old sandcastle, each with a job of their own: Tapsi digs with the red spade, lifting a spadeful of sand out of a small hole; Bruno kneels next to Tapsi with his red bucket and fills it, scooping the dug sand into it with both paws. The red spade is in Tapsi's paw and is the only spade; both are busy and friendly again; Mama Fox and Papa Bear sit back on the bench and smile.",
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
