import type { EverydayStory } from "./stories";

// „All By Myself – Almost!“ (idea U-34, 8 December 2026): Bruno wants to zip up his jacket by himself, the zip gets
// stuck, he gets cross and throws the jacket down. Mama doesn't take it over: she sits down, waits, names how hard it is
// and lets Bruno choose („Shall I help a little, or will you try again?“). Bruno tries again, Mama holds the bottom of
// the zip, and Bruno pulls it up himself – the last step is his. Later, at the puzzle, Bruno asks for help himself:
// asking is a strength too. Frustration about one's own doing rather than about others; fits „I'll try again.“ of the
// encouraging sentences (P-04). Written English first (root CLAUDE.md), translated into every app language. The bear
// family's living room.
//
// Grown to about thirty pages on 21 December 2026 (user request: the read-aloud stories about thirty pages long). The
// same trouble – something of one's own doing that won't work – comes back three times, each a little harder: the
// shoe's strap the next morning, where Bruno already breathes and tries again by himself; a rainy afternoon where
// nothing works, the hard middle, which Mama only gets through by being close until Bruno can take one small step with
// her help; and at last Mama stuck at a wheel of the toy train, where Bruno offers her the very question she asked him.
// Every page stays in the bear family's living room, so Bruno keeps the look of the first pictures.

/** „All By Myself – Almost!“: from the stuck zip over trying again to asking for help at the puzzle. */
export const ALL_BY_MYSELF: EverydayStory = {
  id: "allein",
  emoji: "🧩",
  sort: "wut",
  cover: "zipp",
  long: true,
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
    {
      id: "schuhe",
      title: "The shoes",
      pages: [
        {
          id: "morgen",
          text: "The next morning Bruno wants to put on his shoes by himself.",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Morning light. Bruno sits on the green rug and pulls on one of his small red shoes with a wide strap that closes by pressing, the other shoe beside him; Mama Bear stands by the sofa and waits, smiling.",
        },
        {
          id: "klett",
          text: "But the strap keeps flopping open. Bruno huffs and pulls.",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Bruno sits on the green rug and tugs at the strap of his small red shoe, which flaps open again, his face cross and straining; Mama Bear watches from beside the sofa without stepping in.",
        },
        {
          id: "atmen",
          text: "Then he stops and breathes, like with the jacket. “I'll try again.”",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Bruno sits still on the green rug, his paws in his lap, and breathes out deeply with puffed cheeks, the small red shoe on his foot with its strap open; Mama Bear by the sofa smiles at him.",
        },
        {
          id: "druecken",
          text: "He lays the strap down and presses it flat with his paw. It holds!",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Bruno sits on the green rug and presses the strap of his small red shoe down flat with his whole paw, looking surprised and delighted; Mama Bear by the sofa claps her paws together softly.",
        },
        {
          id: "fertig",
          text: "Both shoes are on! Bruno stamps proudly to the door.",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture: "Bruno marches across the green rug with both small red shoes on and closed, knees high, proud; Mama Bear walks beside him, laughing.",
        },
      ],
    },
    {
      id: "heute",
      title: "Nothing works today",
      pages: [
        {
          id: "malen",
          text: "One rainy afternoon Bruno draws a sun. But it comes out all bumpy.",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "A grey rainy afternoon, raindrops on the window. Bruno lies on his tummy on the green rug over a sheet of white paper with a thick yellow crayon and frowns at a lopsided, bumpy yellow circle; Mama Bear sits on the sofa.",
        },
        {
          id: "knuellen",
          text: "Bruno scrunches up the paper. “It's wrong!”",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Raindrops on the window. Bruno kneels on the green rug and scrunches the sheet of paper into a ball with both paws, his face cross; the thick yellow crayon lies on the rug; Mama Bear on the sofa looks over.",
        },
        {
          id: "socke",
          text: "Then his sock won't go on. “I can't do anything!” Bruno shouts.",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Raindrops on the window. Bruno sits on the green rug with a red-and-white striped sock half on his foot, twisted, the heel on top, and shouts with an angry, unhappy face; the scrunched paper ball lies beside him; Mama Bear gets up from the sofa.",
        },
        {
          id: "hinwerfen",
          text: "He throws himself onto the rug, kicks and cries.",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Raindrops on the window. Bruno lies on his back on the green rug, kicking his legs and crying loudly, the twisted striped sock still on one foot; Mama Bear stands near him, calm.",
        },
        {
          id: "schwer",
          text: "Mama sits down close. “Everything is hard today. That's so frustrating.”",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Raindrops on the window. Mama Bear sits on the green rug right beside Bruno, quiet and close, one paw lying open near him; Bruno lies there still sobbing, but looks at her.",
        },
      ],
    },
    {
      id: "klein",
      title: "One small thing",
      pages: [
        {
          id: "schoss",
          text: "Bruno crawls onto her lap. They breathe together, in and slowly out.",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Raindrops on the window. Mama Bear sits on the green rug with Bruno curled up on her lap, his head against her; both breathe out slowly with round cheeks, eyes closed, and Bruno's face is calmer.",
        },
        {
          id: "sockehilfe",
          text: "Then Mama holds the sock open, and Bruno pushes his foot in himself.",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "On the green rug Mama Bear holds a red-and-white striped sock open with both paws, and Bruno pushes his foot into it himself, concentrating hard, his tongue between his lips.",
        },
        {
          id: "sonne",
          text: "Bruno takes a new sheet of paper. Round and round – a bumpy, happy sun!",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Bruno lies on his tummy on the green rug and draws a big round yellow sun with a smiling face and wobbly rays on a new sheet of white paper with the thick yellow crayon, smiling; Mama Bear sits beside him on the rug and watches.",
        },
        {
          id: "wand",
          text: "Mama hangs the sun on the wall. “You kept on trying.” Bruno beams.",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Mama Bear tapes the sheet with the bumpy yellow sun to the wall beside the window, and Bruno, wearing both striped socks, stands beside her and beams up at it; outside the rain has stopped.",
        },
      ],
    },
    {
      id: "helfen",
      title: "Bruno helps",
      pages: [
        {
          id: "rad",
          text: "In the evening a wheel comes off Bruno's wooden train. Mama tries to fix it.",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Evening lamp light. Mama Bear sits on the green rug with a small wooden toy train in her lap and tries to push a loose red wheel back onto it; Bruno kneels beside her and watches closely.",
        },
        {
          id: "knifflig",
          text: "It won't go back on. Mama huffs: “Oh, this is tricky!”",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Evening lamp light. Mama Bear holds the small wooden toy train and the red wheel and puffs out her cheeks, a little cross and tired; Bruno kneels beside her and looks at her face.",
        },
        {
          id: "fragt",
          text: "Bruno sits down beside her. “Shall I help a little, or will you try again?”",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Evening lamp light. Bruno sits close beside Mama Bear on the green rug and asks her very seriously, one paw on her arm; Mama Bear looks at him in surprise and starts to smile.",
        },
        {
          id: "versucht",
          text: "Mama laughs. “I'll try again. Will you hold the train still?”",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Evening lamp light. Bruno holds the small wooden toy train still on the rug with both paws, very important; Mama Bear, laughing, lines the red wheel up with its axle.",
        },
        {
          id: "klack",
          text: "Bruno holds, Mama pushes – click! “We kept on trying,” says Bruno.",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Evening lamp light. The red wheel sits on the small wooden toy train again; Bruno holds the train up proudly and laughs, and Mama Bear laughs and hugs him from the side.",
        },
      ],
    },
  ],
};
