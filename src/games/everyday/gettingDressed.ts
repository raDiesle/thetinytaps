import type { EverydayStory } from "./stories";

// „I Get Dressed!“ (idea U-10, 8 December 2026): Bruno has slept at Grandma Bear's, it has snowed, and he would rather
// play than get dressed. Grandma says what comes first and what then („First we get dressed, then we go out in the
// snow“), gives him a job at the nappy change – he holds the fresh nappy himself –, lets him choose between two jumpers
// (two, never more), turns the head going in into peekaboo, lets him pull on his socks himself with a little help at the
// heel and decide which foot goes into its boot first. A look in the mirror, the woolly hat, and out into the snow. Doing
// it oneself takes time, and Grandma gives it. Written English first (root CLAUDE.md), translated into every app language
// (`<language>.ts`). Bruno wears what each page's picture says (pyjamas, only a nappy, his red T-shirt and blue
// dungarees, the green jumper over them; `pictures.ts`); Grandma Bear is the app's (`src/components/bilder/buch-oma-baer.webp`).

/** „I Get Dressed!“: from pyjamas at Grandma's, past the nappy, the jumper and the boots, out into the snow. */
export const GETTING_DRESSED: EverydayStory = {
  id: "anziehen",
  emoji: "👕",
  sort: "alltag",
  cover: "da",
  chapters: [
    {
      id: "morgen",
      title: "Morning at Grandma's",
      pages: [
        {
          id: "aufwachen",
          text: "Good morning! Bruno wakes up at Grandma's house. Outside, everything is white with snow.",
          place: "oma_zimmer",
          cast: ["bruno", "oma"],
          picture:
            "In the fresh morning light, Bruno in pyjamas sits up in the small wooden bed under the patchwork quilt with his teddy in one arm, rubbing his eyes and smiling sleepily; Grandma Bear stands at the window and pulls the curtain open, smiling at him, and outside the window everything is white with snow.",
        },
        {
          id: "spielen",
          text: "Bruno would rather play. Grandma says: “First we get dressed, then we go out in the snow!”",
          place: "oma_zimmer",
          cast: ["bruno", "oma"],
          picture:
            "Bruno in pyjamas sits on the round rug and plays with his teddy, turning half away with a stubborn little pout, not wanting to stop; Grandma Bear kneels beside him, friendly and patient, and points with one paw at the window full of snow; a small pile of folded clothes lies ready on the chest of drawers.",
        },
      ],
    },
    {
      id: "wickeln",
      title: "Changing the nappy",
      pages: [
        {
          id: "windel",
          text: "First a fresh nappy. Grandma asks: “Can you hold the new one for me?”",
          place: "oma_zimmer",
          cast: ["bruno", "oma"],
          picture:
            "Bruno in only a nappy lies on his back on a soft changing mat on the round rug and proudly holds up a fresh nappy in both paws, glad to have a job; Grandma Bear kneels beside the mat and smiles at him warmly.",
        },
        {
          id: "frisch",
          text: "Bruno hands Grandma the nappy at just the right moment. Quick, quick – fresh and dry!",
          place: "oma_zimmer",
          cast: ["bruno", "oma"],
          picture:
            "Bruno in only a nappy lies on the soft changing mat on the round rug, kicks his legs happily and hands the fresh nappy up to Grandma Bear, who kneels beside him and takes it with a warm smile; Bruno looks pleased to help.",
        },
      ],
    },
    {
      id: "anziehen",
      title: "Getting dressed",
      pages: [
        {
          id: "hose",
          text: "Now the red T-shirt. Bruno steps into the blue dungarees: one leg, two legs!",
          place: "oma_zimmer",
          cast: ["bruno", "oma"],
          picture:
            "Bruno in his red T-shirt and nappy stands on the round rug and steps into the blue dungarees, one foot already in, holding on to Grandma Bear's shoulder for balance and concentrating hard; Grandma Bear kneels in front of him and holds the dungarees open for him.",
        },
        {
          id: "zwei",
          text: "Grandma holds up two jumpers. “Green or orange?” Bruno points: “Green!”",
          place: "oma_zimmer",
          cast: ["bruno", "oma"],
          picture:
            "Bruno in his red T-shirt and blue dungarees stands on the round rug and points with a big smile at the green jumper; Grandma Bear kneels in front of him and holds up the two jumpers, the green one in one paw and the orange one in the other.",
        },
        {
          id: "kopf",
          text: "Head in! Bruno's head is gone. “Where's Bruno?” asks Grandma.",
          place: "oma_zimmer",
          cast: ["bruno", "oma"],
          picture:
            "Bruno in his red T-shirt and blue dungarees stands on the round rug with the green jumper pulled over his head, his head and ears completely hidden inside it and his arms up in the air; Grandma Bear kneels beside him, holds the jumper's hem and looks around playfully as if searching for him.",
        },
        {
          id: "da",
          text: "Pop! “There he is!” Bruno laughs and pushes his arms into the sleeves.",
          place: "oma_zimmer",
          cast: ["bruno", "oma"],
          picture:
            "Bruno in the green jumper stands on the round rug, his head has just popped out of the collar and he laughs out loud with joy, pushing one arm into a sleeve; Grandma Bear kneels in front of him and laughs with him, her paws open in happy surprise.",
        },
      ],
    },
    {
      id: "schuhe",
      title: "Socks and boots",
      pages: [
        {
          id: "socken",
          text: "Bruno pulls on his socks himself. Grandma helps a little at the heel.",
          place: "oma_zimmer",
          cast: ["bruno", "oma"],
          picture:
            "Bruno in the green jumper sits on the round rug and pulls a striped sock onto one foot himself, tongue out in concentration, the other striped sock already on; Grandma Bear kneels beside him and gently helps the sock over his heel with one paw.",
        },
        {
          id: "stiefel",
          text: "Now the snow boots. Which foot goes first? Bruno decides: “This one!”",
          place: "oma_zimmer",
          cast: ["bruno", "oma"],
          picture:
            "Bruno in the green jumper, his striped socks on, sits on the edge of the small bed and points at one of his feet, sure of his choice; Grandma Bear kneels in front of him and holds up the pair of snow boots, waiting for his choice with a smile.",
        },
      ],
    },
    {
      id: "raus",
      title: "Out into the snow",
      pages: [
        {
          id: "spiegel",
          text: "Bruno looks in the mirror. Jumper, dungarees, socks, boots. “I'm ready!”",
          place: "oma_zimmer",
          cast: ["bruno", "oma"],
          picture:
            "Bruno in the green jumper, his snow boots on, stands in front of the tall standing mirror and looks at his reflection, beaming with pride, arms spread wide; Grandma Bear stands a little behind him and smiles.",
        },
        {
          id: "schnee",
          text: "Bruno pulls on his woolly hat, Grandma opens the green door – out into the snow! Crunch!",
          place: "schnee",
          cast: ["bruno", "oma"],
          picture:
            "On a bright winter morning, Bruno in the green jumper, with his woolly hat and snow boots on, stamps out into the deep fresh snow in front of the little house, laughing, his boots leaving small footprints behind him; Grandma Bear stands in the open green front door and smiles after him.",
        },
      ],
    },
  ],
};
