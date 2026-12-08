import type { EverydayStory } from "./stories";

// „All By Myself – Almost!“ (idea U-34, 8 December 2026): Bruno wants to zip up his jacket by himself, the zip gets
// stuck, he gets cross and throws the jacket down. Mama doesn't take it over: she sits down, waits, names how hard it is
// and lets Bruno choose („Shall I help a little, or will you try again?“). Bruno tries again, Mama holds the bottom of
// the zip, and Bruno pulls it up himself – the last step is his. Later, at the puzzle, Bruno asks for help himself:
// asking is a strength too. Frustration about one's own doing rather than about others; fits „I'll try again.“ of the
// encouraging sentences (P-04). Written English first (root CLAUDE.md), translated into every app language. The bear
// family's living room.

/** „All By Myself – Almost!“: from the stuck zip over trying again to asking for help at the puzzle. */
export const ALL_BY_MYSELF: EverydayStory = {
  id: "allein",
  emoji: "🧩",
  sort: "wut",
  cover: "zipp",
  chapters: [
    {
      id: "allein",
      title: "All by myself",
      pages: [
        {
          id: "jacke",
          text: "Time to go out! Bruno wants to zip up his jacket all by himself.",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Bruno stands on the green rug in his open yellow jacket, holding both ends of the zip and looking at them eagerly; Mama Bear, already in her shoes, waits by the sofa and smiles.",
        },
        {
          id: "klemmt",
          text: "He pulls and pulls. But the zip is stuck.",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Bruno tugs hard at the stuck zip of his yellow jacket, his tongue between his lips, his face straining; Mama Bear watches from the sofa without stepping in.",
        },
      ],
    },
    {
      id: "frust",
      title: "So frustrating!",
      pages: [
        {
          id: "wirft",
          text: "Bruno gets hot and cross. He throws the jacket on the floor!",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Bruno has thrown his yellow jacket onto the rug and stands over it with clenched fists and a red, cross face; Mama Bear looks on calmly from the sofa.",
        },
        {
          id: "wartet",
          text: "Mama sits down next to him and waits. Bruno breathes.",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Mama Bear sits on the rug beside Bruno, quiet and close; Bruno sits too, breathing out deeply with puffed cheeks, starting to calm down; the yellow jacket lies on the rug in front of them.",
        },
        {
          id: "fragen",
          text: "“That's hard. Shall I help a little, or will you try again?”",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture: "Mama Bear, sitting on the rug, holds out the yellow jacket to Bruno and asks him kindly; Bruno looks at the jacket, thinking it over.",
        },
      ],
    },
    {
      id: "nochmal",
      title: "Trying again",
      pages: [
        {
          id: "nochmal",
          text: "Bruno says: “I'll try again.” Mama holds the zip at the bottom.",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Bruno stands in his yellow jacket and takes hold of the zip's pull; Mama Bear kneels in front of him and holds only the bottom end of the zip steady with two fingers.",
        },
        {
          id: "zipp",
          text: "Bruno pulls it up all by himself – zip! Done!",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Bruno pulls the zip of his yellow jacket right up to his chin, his face lit up in surprise and joy; Mama Bear kneels in front of him with her paws now in her lap.",
        },
        {
          id: "geschafft",
          text: "Bruno beams: “I did it!” Mama smiles: “You kept on trying.”",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture: "Bruno stands proudly in his zipped-up yellow jacket, beaming; Mama Bear stands beside him, ready to go out, and smiles at him warmly.",
        },
      ],
    },
    {
      id: "hilfe",
      title: "Asking for help",
      pages: [
        {
          id: "puzzle",
          text: "Later Bruno does a puzzle. One piece just won't fit.",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Evening lamp light; Bruno sits on the green rug over an almost finished jigsaw puzzle, holding the last piece and frowning; Mama Bear sits on the sofa behind him with a book.",
        },
        {
          id: "hilfst",
          text: "Bruno asks: “Will you help me?” Together they find its place.",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Evening lamp light; Mama Bear sits on the rug beside Bruno, pointing to the one gap in the jigsaw puzzle, and Bruno presses the last piece in himself, both smiling.",
        },
      ],
    },
  ],
};
