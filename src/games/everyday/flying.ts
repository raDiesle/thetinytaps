import type { EverydayStory } from "./stories";

// „We're Flying!“ (idea U-15, 8 December 2026): the fox family flies on holiday. Tapsi packs a backpack of its own, the
// big airport is held through Papa's paw, backpack and bunny ride through the little tunnel of the security check and
// come out again, in the plane the belt goes click, the ears pop at take-off and drinking and yawning help. Clouds out
// of the window, a new bed with the same goodnight song, and then the sea. Telling the steps beforehand, drinking at
// take-off and keeping the evening ritual are what the parents take from it. Written English first (root CLAUDE.md),
// translated into every app language (`<language>.ts`). Packing is in Tapsi's room from the Schnullerfee; the airport,
// the plane, the holiday room and the beach are places of their own (`pictures.ts`).

/** „We're Flying!“: from packing a backpack, past the airport and popping ears, to a new bed and the sea. */
export const FLYING: EverydayStory = {
  id: "fliegen",
  emoji: "✈️",
  sort: "unterwegs",
  cover: "wolken",
  chapters: [
    {
      id: "packen",
      title: "Packing",
      pages: [
        {
          id: "packen",
          text: "We're flying on holiday! Tapsi packs a backpack: the bunny, a book and a snack.",
          place: "kinderzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Tapsi kneels on the round rug and proudly puts the plush bunny into a small open backpack, a little book and a snack box already inside; Mama kneels beside Tapsi with a big suitcase open on the floor, smiling.",
        },
      ],
    },
    {
      id: "flughafen",
      title: "At the airport",
      pages: [
        {
          id: "gross",
          text: "The airport is very big and loud. Tapsi holds Papa's paw tight.",
          place: "flughafen",
          cast: ["tapsi", "mama", "papa_fuchs"],
          picture:
            "The fox family walks into the big airport hall: Tapsi holds Papa's paw tight and looks up at the huge hall with big eyes, a bit unsure, wearing the small backpack; Papa pulls a big suitcase and smiles down at Tapsi; Mama walks beside them.",
        },
        {
          id: "tunnel",
          text: "The backpack and the bunny ride into a little tunnel. Tapsi waits at the other end.",
          place: "flughafen",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "At the security check the small backpack with the plush bunny peeking out rides on the low conveyor belt into the grey box tunnel with soft flaps; Tapsi stands at the far end of the belt and waits, watching curiously; Papa stands beside Tapsi.",
        },
        {
          id: "wieder",
          text: "There they are again! Tapsi hugs the bunny tight.",
          place: "flughafen",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "The small backpack has come out of the grey box tunnel at the end of the conveyor belt; Tapsi hugs the plush bunny with a big relieved smile; Papa lifts the backpack off the belt and smiles.",
        },
      ],
    },
    {
      id: "flugzeug",
      title: "In the plane",
      pages: [
        {
          id: "gurt",
          text: "In the plane, Tapsi sits by the window. Click! The belt is closed.",
          place: "flugzeug",
          cast: ["tapsi", "mama", "papa_fuchs"],
          picture:
            "Tapsi sits in the window seat of the plane and closes the lap belt with a click, proud; Mama sits in the middle seat beside Tapsi and watches; Papa sits in the aisle seat, putting the small backpack under the seat.",
        },
        {
          id: "start",
          text: "Whoosh! The plane flies up into the sky. Tapsi's ears feel funny. Pop!",
          place: "flugzeug",
          cast: ["tapsi", "mama", "papa_fuchs"],
          picture:
            "Through the oval window the ground tilts away below as the plane climbs; Tapsi in the window seat touches both ears with a puzzled face; Mama beside Tapsi smiles reassuringly; Papa leans over to look.",
        },
        {
          id: "trinken",
          text: "Mama gives Tapsi a drink. Gulp, gulp, a big yawn – and the ears feel better.",
          place: "flugzeug",
          cast: ["tapsi", "mama"],
          picture:
            "Tapsi in the window seat drinks through a straw from a small green children's drinking beaker held in both paws, eyes heavy as if about to yawn; Mama beside Tapsi smiles and strokes Tapsi's ear.",
        },
        {
          id: "wolken",
          text: "Out of the window, Tapsi sees clouds, like soft white pillows.",
          place: "flugzeug",
          cast: ["tapsi", "mama"],
          picture:
            "Tapsi presses both paws and nose against the oval window, amazed and happy, looking out at a sea of soft white clouds under a blue sky in the sunshine; Mama leans close beside Tapsi and looks out too.",
        },
      ],
    },
    {
      id: "urlaub",
      title: "On holiday",
      pages: [
        {
          id: "bett",
          text: "The holiday bed is new. But the bunny is here, and Mama sings the same goodnight song.",
          place: "ferienzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Tapsi in pyjamas lies in an unfamiliar bed in the holiday room, hugging the plush bunny, eyes getting sleepy; Mama sits on the edge of the bed and sings softly; evening light through the window.",
        },
        {
          id: "meer",
          text: "In the morning they go to the sea. Splash! Tapsi laughs in the little waves.",
          place: "strand",
          cast: ["tapsi", "mama", "papa_fuchs"],
          picture:
            "Tapsi, trousers rolled up, stands in the shallow little waves at the edge of the sea and laughs, splashing; Mama and Papa stand on the wet sand right behind Tapsi, hand in hand, smiling in the morning sun.",
        },
      ],
    },
  ],
};
