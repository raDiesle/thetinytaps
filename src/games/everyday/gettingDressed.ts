import type { EverydayStory } from "./stories";

// „I Get Dressed!“ (idea U-10, 8 December 2026): Bruno has slept at Grandma Bear's, it has snowed, and he would rather
// play than get dressed. Grandma says what comes first and what then („First we get dressed, then we go out in the
// snow“), gives him a job at the nappy change – he holds the fresh nappy himself –, lets him choose between two jumpers
// (two, never more), turns the head going in into peekaboo, lets him pull on his socks himself with a little help at the
// heel and decide which foot goes into its boot first. A look in the mirror, the woolly hat, and out into the snow. Doing
// it oneself takes time, and Grandma gives it. Written English first (root CLAUDE.md), translated into every app language
// (`<language>.ts`). Bruno wears what each page's picture says (pyjamas, only a nappy, his red T-shirt and blue
// dungarees, the green jumper over them; `pictures.ts`); Grandma Bear is the app's (`src/components/bilder/buch-oma-baer.webp`).
//
// Made long on 21 December 2026 (user request: every everyday story about thirty pages), keeping every page it had. The
// snow makes him wet and cold, and back inside the same steps go backwards: he picks the boot to come off first, the wet
// jumper comes off as peekaboo, Grandma asks before she helps at the heel, and in the evening he pulls on his pyjamas
// himself. The next morning is hard: no getting dressed, he hides under the quilt, the sock twists, he throws it and
// cries „I can't do it!“; Grandma names it and waits, and he asks for the help he had the first day („help at the heel,
// please“) – then the snowman. On the last morning he does almost all of it himself, laughs at both feet in one leg,
// says „Where's Bruno?“ himself and dresses his teddy. All new pages stay in Grandma's room and garden, whose first
// pages were drawn with the lighter Bruno of 8 December, so the new ones are drawn from them (no `DARK_BEARS`).

/** „I Get Dressed!“: from pyjamas at Grandma's, past the nappy, the jumper and the boots, out into the snow. */
export const GETTING_DRESSED: EverydayStory = {
  id: "anziehen",
  emoji: "👕",
  sort: "alltag",
  cover: "da",
  long: true,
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
    {
      id: "nass",
      title: "Wet and cold",
      pages: [
        {
          id: "nass",
          text: "Bruno rolls in the snow until his paws are cold and his jumper is wet through.",
          place: "schnee",
          cast: ["bruno", "oma"],
          picture:
            "Bruno in the green jumper, with his woolly hat and snow boots on, sits in the deep snow in front of the little house, his jumper covered in snow, and holds up his cold paws with a little shiver; Grandma Bear stands beside him in the snow and holds out her paw to him.",
        },
        {
          id: "rein",
          text: "Back inside, the boots come off. Which one first? “This one!” says Bruno.",
          place: "oma_zimmer",
          cast: ["bruno", "oma"],
          picture:
            "Bruno in the green jumper, damp with melted snow, sits on the edge of the small bed and points at one of his snow boots; Grandma Bear kneels in front of him and gently pulls that boot off, the other boot still on his foot, a small puddle of melted snow on the floor.",
        },
        {
          id: "kopfraus",
          text: "Off with the wet jumper, over his head. “Where's Bruno?” – “Here!”",
          place: "oma_zimmer",
          cast: ["bruno", "oma"],
          picture:
            "Bruno stands on the round rug in his red T-shirt and blue dungarees, the wet green jumper halfway off over his head, his head hidden inside it and his arms up; Grandma Bear kneels beside him, holds the jumper's hem and looks around playfully as if searching for him.",
        },
        {
          id: "warm",
          text: "Dry socks now. “Help at the heel?” asks Grandma. Bruno nods.",
          place: "oma_zimmer",
          cast: ["bruno", "oma"],
          picture:
            "Bruno in his red T-shirt and blue dungarees sits on the round rug with the patchwork quilt round his shoulders and pulls a dry striped sock onto one foot; Grandma Bear kneels beside him and asks with a look before she helps the sock over his heel, and Bruno nods.",
        },
        {
          id: "schlafanzug",
          text: "In the evening Bruno pulls on his pyjamas all by himself: one leg, two legs!",
          place: "oma_zimmer",
          cast: ["bruno", "oma"],
          picture:
            "In warm evening lamplight, dark blue night and snow outside the window, Bruno in pyjamas stands on the round rug and pulls the pyjama trousers up himself, proud and concentrating; Grandma Bear sits on the edge of the small bed with his teddy on her lap and watches him with a smile.",
        },
      ],
    },
    {
      id: "schwer",
      title: "A hard morning",
      pages: [
        {
          id: "nein",
          text: "Next morning Grandma says: “Today we'll build a snowman!” But Bruno says: “No getting dressed!”",
          place: "oma_zimmer",
          cast: ["bruno", "oma"],
          picture:
            "In the fresh morning light, Bruno in pyjamas sits in the small wooden bed with his arms crossed and a cross face, shaking his head; Grandma Bear stands beside the bed, calm and friendly, the pile of folded clothes ready on the chest of drawers and snow outside the window.",
        },
        {
          id: "decke",
          text: "Bruno hides under the quilt. Only his feet stick out. Grandma sits down and waits.",
          place: "oma_zimmer",
          cast: ["bruno", "oma"],
          picture:
            "Bruno in pyjamas is hidden under the patchwork quilt in the small wooden bed, only his two feet in red pyjama legs sticking out at the end; Grandma Bear sits calmly on the edge of the bed with her paws in her lap, waiting, the folded clothes on the chest of drawers.",
        },
        {
          id: "socke",
          text: "Later the dungarees go on, but the sock twists and sticks. Bruno throws it: “I can't do it!”",
          place: "oma_zimmer",
          cast: ["bruno", "oma"],
          picture:
            "Bruno in his red T-shirt and blue dungarees sits on the round rug with one bare foot, his face cross and teary, and a striped sock lies on the floor where he threw it; Grandma Bear kneels a little way off, calm and kind.",
        },
        {
          id: "weinen",
          text: "Grandma says: “That sock is tricky. You're cross. I'm right here.”",
          place: "oma_zimmer",
          cast: ["bruno", "oma"],
          picture:
            "Bruno in his red T-shirt and blue dungarees sits on the round rug and cries, his bare foot out in front of him; Grandma Bear kneels close beside him with one paw gently on his back, the striped sock lying on the rug.",
        },
        {
          id: "hilfe",
          text: "Bruno sniffs. Then he says: “Grandma, help at the heel, please!”",
          place: "oma_zimmer",
          cast: ["bruno", "oma"],
          picture:
            "Bruno in his red T-shirt and blue dungarees sits on the round rug, a last tear on his cheek, and holds the striped sock out to Grandma Bear; she kneels beside him and smiles warmly.",
        },
        {
          id: "geschafft",
          text: "Together the sock goes on, and the other one too. Bruno takes a big breath.",
          place: "oma_zimmer",
          cast: ["bruno", "oma"],
          picture:
            "Bruno in his red T-shirt and blue dungarees sits on the round rug with both striped socks on and takes a big deep breath, his chest puffed up and his eyes closed; Grandma Bear kneels beside him and breathes with him.",
        },
        {
          id: "schneemann",
          text: "Then they build a snowman. “I put on my socks!” Bruno tells him.",
          place: "schnee",
          cast: ["bruno", "oma"],
          picture:
            "Bruno in the green jumper, with his woolly hat and snow boots on, stands beside a snowman as tall as he is, with a carrot nose and two pebble eyes, and pats its round snowy tummy, telling it something proudly; Grandma Bear stands behind the snowman and laughs.",
        },
      ],
    },
    {
      id: "allein",
      title: "Almost all by myself",
      pages: [
        {
          id: "selbst",
          text: "On the last morning at Grandma's, Bruno says: “I'll do it myself!”",
          place: "oma_zimmer",
          cast: ["bruno", "oma"],
          picture:
            "In the fresh morning light, Bruno in pyjamas stands at the chest of drawers and reaches for the pile of folded clothes, sure of himself; Grandma Bear sits on the edge of the small bed and watches with a smile.",
        },
        {
          id: "hoppla",
          text: "Oops – both feet in one leg of the dungarees! Bruno wobbles and laughs.",
          place: "oma_zimmer",
          cast: ["bruno", "oma"],
          picture:
            "Bruno in his red T-shirt and nappy stands on the round rug with both feet stuck together in the same one leg of the blue dungarees, the other leg hanging empty beside them (there is only this one pair of dungarees in the picture), wobbling and laughing out loud; Grandma Bear sits on the edge of the bed, laughs with him and holds out one paw in case he tips.",
        },
        {
          id: "nochmal",
          text: "Out again, and once more: one leg, two legs! Now it's right.",
          place: "oma_zimmer",
          cast: ["bruno", "oma"],
          picture:
            "Bruno in his red T-shirt and blue dungarees stands on the round rug and pulls the straps of the blue dungarees over his shoulders himself, pleased; Grandma Bear sits on the edge of the small bed and nods to him.",
        },
        {
          id: "wobist",
          text: "Head into the jumper. Now Bruno asks: “Where's Bruno?” Pop! “Here I am!”",
          place: "oma_zimmer",
          cast: ["bruno", "oma"],
          picture:
            "Bruno in the green jumper stands on the round rug, his head has just popped out of the collar and he laughs, both arms up; Grandma Bear sits on the edge of the small bed and claps her paws in happy surprise.",
        },
        {
          id: "teddy",
          text: "Then Bruno dresses his teddy: “First we get dressed, then we go out!”",
          place: "oma_zimmer",
          cast: ["bruno", "oma"],
          picture:
            "Bruno in the green jumper sits on the round rug and pulls a small orange jumper over his teddy, much too big for it, the sleeves hanging down; Grandma Bear sits on the edge of the small bed and watches, smiling.",
        },
        {
          id: "fertig",
          text: "In the snow Grandma says: “That took time – and you did almost all of it yourself!”",
          place: "schnee",
          cast: ["bruno", "oma"],
          picture:
            "Bruno in the green jumper, with his woolly hat and snow boots on and his teddy in the orange jumper under one arm, stands proudly in the snow beside the snowman with the carrot nose and two pebble eyes; Grandma Bear bends down to him and smiles warmly.",
        },
      ],
    },
  ],
};
