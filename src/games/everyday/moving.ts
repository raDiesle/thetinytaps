import type { EverydayStory } from "./stories";

// „We're Moving“ (idea U-08, 8 December 2026): boxes everywhere in the bears' living room. Bruno gets a box of his own and
// packs his favourite things himself, Teddy last and right on top, so he comes out first. Mama Bear names that a goodbye
// is sad, and is a little sad too; Bruno says goodbye to the rooms and watches his box and his very own bed go into the
// big moving van. The new room is empty and strange – Papa Bear says honestly that everything new feels strange at first
// –, so Bruno unpacks his own box first. The same bed, the same evening song, the next day a new playground round the
// corner, and Bruno waves from his new window. What stays the same (Teddy, the bed, the song) carries a child through
// the change, and exploring the new street together makes it home (U-08). Written English first (root CLAUDE.md),
// translated into every app language (`<language>.ts`). Bruno, Papa and Mama Bear are the ones of „Sleep Tight“, in the
// same clothes; the move starts in the bears' living room (`pictures.ts`) – never the foxes' home, which other books show.

/** „We're Moving“: from packing his own box, past goodbyes and the van, to his new room and a new playground. */
export const MOVING: EverydayStory = {
  id: "umzug",
  emoji: "📦",
  sort: "abschied",
  cover: "traurig",
  chapters: [
    {
      id: "kisten",
      title: "We're moving",
      pages: [
        {
          id: "kisten",
          text: "Boxes everywhere! Papa says: “We're moving to a new home, and all our things come along.”",
          place: "zuhause",
          cast: ["bruno", "papa"],
          picture:
            "The living room is full of closed moving boxes stacked on the rug and beside the sofa, the shelf already half empty; Bruno stands among the moving boxes and looks around with big curious eyes, a little unsure; Papa Bear crouches beside him with one paw on a moving box and explains kindly.",
        },
        {
          id: "eigene",
          text: "Bruno gets a box of his own. He packs his favourite things: his ball and his green picture book.",
          place: "zuhause",
          cast: ["bruno", "papa"],
          picture:
            "Bruno kneels on the rug in front of Bruno's box, which is open, and puts his striped ball into it with both paws, busy and proud; his green picture book lies beside him, ready to go in next; Papa Bear sits on the rug beside him and watches with a smile; a few closed moving boxes stand behind them.",
        },
        {
          id: "teddy",
          text: "Teddy goes in last, right on top. “Then he comes out first,” says Papa.",
          place: "zuhause",
          cast: ["bruno", "papa"],
          picture:
            "Bruno carefully lays his teddy on top of the striped ball and the green picture book in Bruno's box, so the teddy's head peeks out over the edge; Papa Bear kneels beside him and holds the flaps of the box open, smiling; closed moving boxes stand behind them.",
        },
      ],
    },
    {
      id: "tschuess",
      title: "Saying goodbye",
      pages: [
        {
          id: "traurig",
          text: "Bruno is sad. “I like it here.” Mama hugs him. “Goodbye is sad. I'm a little sad too.”",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Bruno stands among the stacked moving boxes with drooping ears, his lower lip pushed out and eyes sad and wet, plainly sad; Mama Bear kneels in front of him and hugs him close, her own face a little sad and very loving; Bruno's box stands closed beside them.",
        },
        {
          id: "tschuess",
          text: "Bruno says goodbye to every room. “Bye, living room! Bye, window! Bye, kitchen!”",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "The living room looks bare now: the moving boxes are gone, the shelf is empty, only the sofa and the rug are left; Bruno holds Mama Bear's paw and waves with his other paw at the window, a little sad and a little brave; Mama Bear waves too.",
        },
        {
          id: "wagen",
          text: "Outside stands a big moving van. Bruno's box goes in, and his very own bed too!",
          place: "umzug",
          cast: ["bruno", "papa"],
          picture:
            "Papa Bear carries Bruno's box up the ramp into the moving van; inside the van, among closed moving boxes, stands Bruno's bed; Bruno stands on the pavement at the foot of the ramp and watches with wide, excited eyes, pointing at his bed.",
        },
      ],
    },
    {
      id: "zimmer",
      title: "The new room",
      pages: [
        {
          id: "fremd",
          text: "The new room is empty and strange. Papa holds Bruno's paw: “Everything new feels strange at first.”",
          place: "neues_zimmer",
          cast: ["bruno", "papa"],
          picture:
            "The new room is completely empty, with bare walls and nothing on the floor but Bruno's box by the wall; Bruno stands in the middle and holds Papa Bear's paw tight, looking around unsure and a little shy; Papa Bear stands beside him, calm, and smiles down at him.",
        },
        {
          id: "auspacken",
          text: "Bruno unpacks his own box first. “Hello, Teddy! Hello, ball! Hello, book!”",
          place: "neues_zimmer",
          cast: ["bruno", "papa"],
          picture:
            "Bruno kneels on the floor beside Bruno's box, open now, and hugs his teddy, smiling with relief; his striped ball and his green picture book already lie on the floor beside him; Papa Bear kneels nearby and smiles; the room is still empty otherwise.",
        },
      ],
    },
    {
      id: "nacht",
      title: "The first night",
      pages: [
        {
          id: "bett",
          text: "Papa sets up Bruno's bed – the same bed as before. Bruno puts Teddy on the pillow.",
          place: "neues_zimmer",
          cast: ["bruno", "papa"],
          picture:
            "In the late afternoon light, Bruno's bed now stands against the wall of the new room; Papa Bear kneels at its foot with a small screwdriver, just finished; Bruno stands on tiptoe at the head of the bed and sets his teddy on the pillow, happy to see his own bed; Bruno's box stands empty in the corner.",
        },
        {
          id: "lied",
          text: "At bedtime Mama sings the same evening song as always. Bruno snuggles in and falls asleep.",
          place: "neues_zimmer",
          cast: ["bruno", "mama_baer"],
          picture:
            "In the evening, the window dark blue with a few stars, a small lamp on the floor glows warmly; Bruno lies in Bruno's bed under its blanket with his teddy in his arms, eyes falling shut, peaceful; Mama Bear sits on the edge of the bed, stroking his head and singing softly, her mouth gently open.",
        },
      ],
    },
    {
      id: "spielplatz",
      title: "A new playground",
      pages: [
        {
          id: "spielplatz",
          text: "The next day they explore the new street and find a playground. Bruno swings up high!",
          place: "spielplatz",
          cast: ["bruno", "papa"],
          picture:
            "In bright morning sunshine Bruno sits on one of the two swings and swings up high, laughing with his arms holding the ropes; Papa Bear stands behind the swing and gives it a gentle push, smiling; the sandpit and the small red slide are empty, waiting to be tried.",
        },
        {
          id: "fenster",
          text: "Back home Bruno waves from his new window. “Hello, new home!”",
          place: "neues_zimmer",
          cast: ["bruno", "mama_baer"],
          picture:
            "In daylight the new room looks cosy now: Bruno's bed stands against the wall with his teddy on the pillow, his green picture book and striped ball lie on a small rug; Bruno stands on a small wooden step stool at the closed window and waves through the glass at the green tree and the street outside, happy and at home; Mama Bear stands beside him with one paw on his back and smiles.",
        },
      ],
    },
  ],
};
