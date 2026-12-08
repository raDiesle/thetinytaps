import type { EverydayStory } from "./stories";

// „First You, Then Me“ (idea U-12, 8 December 2026): Bruno and Grandma Bear come to the playground, and today only one
// swing can be used – the other one is tied up over the top bar – and Tapsi is already on it. Bruno wants it now and is
// sad; Grandma names it („Waiting is hard.“) and offers a way he holds in his own paws: Tapsi swings until they count to
// ten, then it is Bruno's turn. Bruno counts along himself, swings, then counts for Tapsi and gives the swing back, and
// both laugh. Taking turns, never „sharing“ by taking a thing away from a child. Written English first (root CLAUDE.md),
// translated into every app language (`<language>.ts`). Every page is at the park playground (`pictures.ts`), the one
// of U-11 (Tapsi and Bruno in the sandpit), kept here to the swing.

/** „First You, Then Me“: from one swing for two, past waiting and counting to ten, to taking turns and laughing. */
export const TAKING_TURNS: EverydayStory = {
  id: "abwechseln",
  emoji: "🛝",
  sort: "wut",
  cover: "jetzt",
  chapters: [
    {
      id: "spielplatz",
      title: "At the playground",
      pages: [
        {
          id: "ankommen",
          text: "Bruno and Grandma come to the playground. Bruno wants to swing!",
          place: "spielplatz",
          cast: ["bruno", "oma", "tapsi"],
          picture:
            "Bruno walks into the playground holding Grandma Bear's paw and points eagerly with his other paw at the wooden swing frame in the middle, his face happy and excited; Grandma Bear smiles down at him. On the swing frame only one swing can be used today, the second swing tied up over the top bar, high out of reach; Tapsi sits on the one free swing and swings gently, happy.",
        },
        {
          id: "nur_eine",
          text: "But Tapsi is on the swing already. The other swing is tied up high today.",
          place: "spielplatz",
          cast: ["bruno", "oma", "tapsi"],
          picture:
            "Close to the wooden swing frame in the middle: Tapsi sits on the one free swing, holding both ropes and swinging, cheerful; the second swing is tied up over the top bar, high out of reach, so nobody can sit on it. Bruno stands in front of the swing frame and looks from the tied-up swing to Tapsi, his face falling; Grandma Bear stands a step behind him.",
        },
      ],
    },
    {
      id: "warten",
      title: "Waiting is hard",
      pages: [
        {
          id: "jetzt",
          text: "“I want to swing! Now!” Bruno is sad, and tears come.",
          place: "spielplatz",
          cast: ["bruno", "oma", "tapsi"],
          picture:
            "Bruno stands in the middle in front of the wooden swing frame with his paws hanging down, very sad, big tears running down his cheeks, mouth open in a wail; behind him Tapsi sits on the one free swing and has stopped swinging, looking at Bruno, surprised; the second swing is tied up over the top bar, high out of reach; Grandma Bear comes closer, calm and kind.",
        },
        {
          id: "schwer",
          text: "Grandma kneels down beside him. “You really want to swing. Waiting is hard.”",
          place: "spielplatz",
          cast: ["bruno", "oma", "tapsi"],
          picture:
            "Grandma Bear kneels on the grass beside Bruno, at his height, one paw on his shoulder, looking at him warmly; Bruno, still sad with wet cheeks, looks at her and sniffs; in the background Tapsi sits on the one free swing of the wooden swing frame and watches them, the second swing tied up over the top bar, high out of reach.",
        },
        {
          id: "vorschlag",
          text: "Grandma says: “Tapsi swings until we count to ten. Then it's your turn.” Tapsi nods.",
          place: "spielplatz",
          cast: ["bruno", "oma", "tapsi"],
          picture:
            "Grandma Bear, still kneeling beside Bruno, holds up both paws with all ten fingers spread wide; Bruno looks at her paws, curious now, his tears drying; Tapsi on the one free swing of the wooden swing frame nods with a friendly smile; the second swing is tied up over the top bar, high out of reach.",
        },
      ],
    },
    {
      id: "zaehlen",
      title: "Counting to ten",
      pages: [
        {
          id: "zaehlen",
          text: "Bruno counts along himself: “One, two, three, four, five, six, seven…”",
          place: "spielplatz",
          cast: ["bruno", "oma", "tapsi"],
          picture:
            "Bruno stands in front of the wooden swing frame and counts on his raised paws, folding down one finger after another, concentrating with a small proud smile; Grandma Bear kneels beside him and counts along on her own paws; in the middle Tapsi swings high on the one free swing, laughing; the second swing is tied up over the top bar, high out of reach.",
        },
        {
          id: "zehn",
          text: "“…eight, nine, ten!” Tapsi slows down and climbs off. “Your turn, Bruno!”",
          place: "spielplatz",
          cast: ["bruno", "oma", "tapsi"],
          picture:
            "Tapsi has stopped the one free swing of the wooden swing frame with both feet on the ground and climbs off it, holding the empty swing out towards Bruno with a friendly smile; Bruno holds up both paws with all fingers spread, beaming; Grandma Bear beside him smiles; the second swing is tied up over the top bar, high out of reach.",
        },
      ],
    },
    {
      id: "dran",
      title: "Bruno's turn",
      pages: [
        {
          id: "schaukeln",
          text: "Now Bruno swings, up high and back. Whee! Grandma gives him a little push.",
          place: "spielplatz",
          cast: ["bruno", "oma", "tapsi"],
          picture:
            "Bruno sits on the one free swing of the wooden swing frame, holding both ropes tight, swinging forwards with his feet stretched out, laughing with joy; Grandma Bear stands behind the swing and gives him a gentle push; Tapsi stands on the grass beside the swing frame and watches, waiting calmly; the second swing is tied up over the top bar, high out of reach.",
        },
        {
          id: "fuer_tapsi",
          text: "Now Tapsi is waiting. Bruno counts out loud himself: “…eight, nine, ten!”",
          place: "spielplatz",
          cast: ["bruno", "oma", "tapsi"],
          picture:
            "Bruno swings gently on the one free swing of the wooden swing frame and counts out loud, his mouth open, holding up one paw with the fingers spread while the other holds a rope; Tapsi stands on the grass in front of him and counts along on the paws, eager; Grandma Bear stands beside the swing frame and smiles; the second swing is tied up over the top bar, high out of reach.",
        },
        {
          id: "zurueck",
          text: "Bruno lets the swing slow down and climbs off. “Your turn, Tapsi!”",
          place: "spielplatz",
          cast: ["bruno", "oma", "tapsi"],
          picture:
            "Bruno has climbed off the one free swing of the wooden swing frame and holds it still with one paw for Tapsi, smiling, proud; Tapsi comes towards the swing happily, paws reaching for the ropes; Grandma Bear stands beside them and smiles warmly; the second swing is tied up over the top bar, high out of reach.",
        },
      ],
    },
    {
      id: "abwechseln",
      title: "Taking turns",
      pages: [
        {
          id: "lachen",
          text: "Tapsi swings, Bruno counts, and both of them laugh. First you, then me!",
          place: "spielplatz",
          cast: ["bruno", "oma", "tapsi"],
          picture:
            "Tapsi swings on the one free swing of the wooden swing frame, laughing out loud; Bruno stands on the grass in front of the swing frame, counting on his raised paws and laughing too, the two looking at each other happily; Grandma Bear sits on the wooden bench at the back and smiles at them both; the second swing is tied up over the top bar, high out of reach.",
        },
      ],
    },
  ],
};
