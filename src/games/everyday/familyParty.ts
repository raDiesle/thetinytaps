import type { EverydayStory } from "./stories";

// „So Many People!“ (idea U-38, 8 December 2026): it's Grandma Bear's birthday and the whole family comes – loud, warm
// and crowded. It gets too much for Bruno; he clings to Mama, and Mama names it and takes him to a quiet room, where he
// drinks some water, cuddles his teddy and looks at a book with her. Then he goes back, watches from Grandma's lap and
// helps blow out the candles, and when he gets tired they go home early – which is all right. Too much is not anger
// here but drawing back; no particular holiday, so it fits every family and language. Written English first (root
// CLAUDE.md), translated into every app language. Grandma's front door, her living room, her little quiet room, the car.
//
// Made long on 21 December 2026 (user request: every everyday story about thirty pages), keeping every page it had.
// Before the party Mama and Bruno agree on a sign of his own: squeeze her paw twice when it gets too much, practiced at
// dinner. At the party it all comes at once and he forgets it, which is okay. Weeks later the relatives visit the bears'
// home: Bruno gives the sign, but Mama is busy and misses it, and he crawls behind the sofa crying – Mama says sorry,
// takes him to his room and asks everyone to be a bit quieter, and he finds his way back to the cousins' puzzle. At the
// next party at Grandma's he gives the sign in time, Mama sees it at once, and after a rest he goes back by himself.
// Bruno's quiet room at home is his room from „We're Moving“ (`neues_zimmer`).

/** „So Many People!“: from a sign of his own, forgotten at the party and missed at home, to giving it in time. */
export const FAMILY_PARTY: EverydayStory = {
  id: "fest",
  emoji: "🎉",
  sort: "angst",
  cover: "zuviel",
  long: true,
  chapters: [
    {
      id: "bald",
      title: "A big party",
      pages: [
        {
          id: "nachricht",
          text: "At dinner Mama says: “On Sunday it's Grandma's birthday. The whole family is coming.”",
          place: "kueche",
          cast: ["bruno", "mama_baer"],
          picture:
            "Bruno and Mama sit side by side at the kitchen table at dinner; Mama tells him the news with a warm smile, and Bruno looks up at her from his plate, curious.",
        },
        {
          id: "viele",
          text: "Bruno asks: “Everyone? The cousins too?” Mama nods. “It will be loud.”",
          place: "kueche",
          cast: ["bruno", "mama_baer"],
          picture: "At the kitchen table Bruno holds up his paws wide as if to show a great many, his eyes big; Mama nods and listens to him.",
        },
        {
          id: "zeichen",
          text: "Mama says: “If it gets too much, squeeze my paw twice. That's our sign.”",
          place: "kueche",
          cast: ["bruno", "mama_baer"],
          picture:
            "At the kitchen table Mama holds out her open paw to Bruno across the corner of the table and explains with a gentle smile; Bruno looks at her paw, listening.",
        },
        {
          id: "ueben",
          text: "Bruno tries it: squeeze, squeeze! Mama whispers: “Quiet room?” Bruno giggles.",
          place: "kueche",
          cast: ["bruno", "mama_baer"],
          picture:
            "Close-up at the kitchen table: in the middle of the picture Bruno's two paws are wrapped round Mama's one paw and squeeze it, the biggest thing in the picture; nothing else is in his paws, no bowl and no spoon on the table before him; Bruno giggles; Mama bends close to his ear and whispers with a playful smile.",
        },
        {
          id: "teddy",
          text: "On Sunday Bruno takes his teddy. “Teddy is coming to the party too.”",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "In the living room Bruno holds his teddy up to Mama with a determined little face; Mama stands by the door in her coat with a bunch of flowers and smiles at him.",
        },
      ],
    },
    {
      id: "geburtstag",
      title: "Grandma's birthday",
      pages: [
        {
          id: "ankommen",
          text: "It's Grandma's birthday! Bruno and Mama bring her a bunch of flowers.",
          place: "oma",
          cast: ["bruno", "mama_baer", "oma"],
          picture:
            "Grandma opens her green front door with a big happy smile; Bruno holds up a bunch of flowers to her, Mama stands behind him with his teddy under her arm.",
        },
        {
          id: "voll",
          text: "Inside, everyone is there: aunts, uncles, cousins. It's loud, warm and crowded.",
          place: "oma_stube",
          cast: ["bruno", "mama_baer", "oma", "onkel", "tante", "cousins"],
          picture:
            "The living room is full: Uncle Bear laughs loudly, Aunt Bear talks with her paws in the air, the two cousins run round the table; Bruno stands close to Mama in the doorway and looks at it all with big eyes; Grandma waves from her armchair.",
        },
      ],
    },
    {
      id: "zuviel",
      title: "Too much",
      pages: [
        {
          id: "zuviel",
          text: "Everyone talks at once. It's all too much for Bruno. He clings to Mama's leg.",
          place: "oma_stube",
          cast: ["bruno", "mama_baer", "oma", "onkel", "tante", "cousins"],
          picture:
            "Bruno presses his face against Mama's leg and holds on tight, his ears drooping, overwhelmed; around them the relatives talk and laugh, the cousins run past; Mama lays a calm paw on his head.",
        },
        {
          id: "leise",
          text: "Mama kneels down: “It's very loud here. Let's find a quiet room.”",
          place: "oma_stube",
          cast: ["bruno", "mama_baer", "oma", "onkel", "tante", "cousins"],
          picture:
            "Mama kneels down to Bruno at the edge of the room and talks to him softly, face to face, holding his paws; the relatives chat in the background, out of focus.",
        },
        {
          id: "kammer",
          text: "In Grandma's little room it's quiet. Bruno drinks some water and cuddles his teddy.",
          place: "oma_kammer",
          cast: ["bruno", "mama_baer"],
          picture:
            "Bruno sits on the old armchair holding his teddy and drinks from a small glass of water with both paws; Mama sits on the footstool beside him; the room is calm and soft.",
        },
        {
          id: "buch",
          text: "Mama and Bruno look at a book together. Slowly Bruno feels calm again.",
          place: "oma_kammer",
          cast: ["bruno", "mama_baer"],
          picture:
            "Bruno sits on Mama's lap in the old armchair, his teddy in his arm, and they look at an open picture book together; Bruno's face is relaxed again.",
        },
        {
          id: "vergessen",
          text: "Bruno whispers: “I forgot our sign.” Mama says: “That's okay. It all came at once.”",
          place: "oma_kammer",
          cast: ["bruno", "mama_baer"],
          picture:
            "Bruno sits on Mama's lap in the old armchair holding his teddy and whispers to her, a little sorry; Mama strokes his head and answers kindly.",
        },
      ],
    },
    {
      id: "zurueck",
      title: "Back to the party",
      pages: [
        {
          id: "zurueck",
          text: "Then Bruno wants to go back – holding Mama's paw.",
          place: "oma_stube",
          cast: ["bruno", "mama_baer", "oma", "onkel", "tante", "cousins"],
          picture:
            "Bruno comes back into the living room holding Mama's paw, his teddy under his other arm; Grandma smiles and holds out her arms to him from her armchair; the relatives sit at the table.",
        },
        {
          id: "schoss",
          text: "Bruno sits on Grandma's lap and watches the others from there.",
          place: "oma_stube",
          cast: ["bruno", "mama_baer", "oma", "onkel", "tante", "cousins"],
          picture:
            "Bruno sits snugly on Grandma's lap in her armchair and watches, curious now; the cousins play with a toy car on the rug, Uncle Bear and Aunt Bear chat at the table, Mama sits nearby.",
        },
        {
          id: "kerzen",
          text: "Grandma lets Bruno help blow out the candles. Whoosh!",
          place: "oma_stube",
          cast: ["bruno", "mama_baer", "oma", "onkel", "tante", "cousins"],
          picture:
            "Grandma and Bruno lean over a cream cake with a few lit candles on the table and blow together, Bruno's cheeks puffed out; the relatives clap around the table, Mama smiles.",
        },
      ],
    },
    {
      id: "heim",
      title: "Going home early",
      pages: [
        {
          id: "muede",
          text: "Then Bruno gets tired. Mama says: “We'll go home early. That's okay.”",
          place: "oma",
          cast: ["bruno", "mama_baer", "oma"],
          picture:
            "In front of Grandma's green door in the soft evening light, Bruno lies tired on Mama's arm with his teddy and waves; Grandma waves back from the doorway with a warm smile.",
        },
        {
          id: "schlafen",
          text: "In the car Bruno falls asleep with his teddy. What a day!",
          place: "fahrt",
          cast: ["bruno", "mama_baer"],
          picture:
            "Mama drives the car calmly in the soft evening light; Bruno sleeps in his car seat behind her, his head to one side, his teddy in his arms.",
        },
      ],
    },
    {
      id: "daheim",
      title: "Visitors at home",
      pages: [
        {
          id: "besuch",
          text: "A few weeks later Uncle Bear, Aunt Bear and the cousins come to Bruno's home.",
          place: "zuhause",
          cast: ["bruno", "mama_baer", "onkel", "tante", "cousins"],
          picture:
            "In the bears' living room Uncle Bear, Aunt Bear and the two cousins have just come in and say hello cheerfully; Bruno stands beside Mama holding his teddy and looks at them.",
        },
        {
          id: "laut",
          text: "The cousins race around the sofa. Uncle Bear laughs loudly. It's getting too much again.",
          place: "zuhause",
          cast: ["bruno", "mama_baer", "onkel", "tante", "cousins"],
          picture:
            "The two cousins chase each other round the room's one light-brown sofa shrieking; Uncle Bear stands beside the sofa and laughs with his head thrown back; Aunt Bear stands and talks loudly; Bruno stands in the middle with his ears drooping and his teddy pressed to him; Mama talks with Aunt Bear. No armchair and no other seat in the room, only that one sofa.",
        },
        {
          id: "drueckt",
          text: "Bruno squeezes Mama's paw twice. But Mama is busy and doesn't notice.",
          place: "zuhause",
          cast: ["bruno", "mama_baer", "onkel", "tante", "cousins"],
          picture:
            "Bruno holds Mama's paw and squeezes it, looking up at her; Mama is turned towards Aunt Bear, talking, and doesn't look down; the cousins run past and Uncle Bear sits on the sofa laughing.",
        },
        {
          id: "weint",
          text: "Bruno crawls behind the sofa and cries: “Too loud!”",
          place: "zuhause",
          cast: ["bruno", "mama_baer", "onkel", "tante", "cousins"],
          picture:
            "Bruno crouches in the gap behind the light-brown sofa with his teddy, crying, his paws over his ears; on the other side of the room Mama turns round, worried; the relatives stop and look.",
        },
        {
          id: "entschuldigung",
          text: "Mama finds him. “You gave our sign, and I missed it. I'm sorry.”",
          place: "zuhause",
          cast: ["bruno", "mama_baer", "onkel", "tante", "cousins"],
          picture:
            "Mama kneels beside the sofa and looks at Bruno behind it with a warm, sorry face, holding out her paw to him; Bruno looks back at her with tears on his cheeks; the relatives wait quietly in the background.",
        },
      ],
    },
    {
      id: "stille",
      title: "A quiet spot at home",
      pages: [
        {
          id: "ruhig",
          text: "In his room it's quiet. Bruno drinks a little water and cuddles his teddy.",
          place: "neues_zimmer",
          cast: ["bruno", "mama_baer"],
          picture:
            "Bruno sits on a soft round rug in his small room holding his teddy and drinks from a glass of water with both paws; Mama sits beside him on the floor; the door is closed and the room is calm.",
        },
        {
          id: "leiser",
          text: "Mama asks everyone: “A bit quieter, please. Bruno needs a little break.”",
          place: "zuhause",
          cast: ["mama_baer", "onkel", "tante", "cousins"],
          picture:
            "Mama stands in the living room and speaks kindly to the relatives with a calm paw raised; Uncle Bear nods, Aunt Bear smiles, and the two cousins sit down on the rug.",
        },
        {
          id: "wieder",
          text: "Then Bruno comes back. The cousins are doing a jigsaw puzzle quietly on the rug.",
          place: "zuhause",
          cast: ["bruno", "mama_baer", "onkel", "tante", "cousins"],
          picture:
            "Bruno comes back into the living room holding Mama's paw and his teddy; the two cousins kneel on the green rug over a jigsaw puzzle; Uncle Bear and Aunt Bear sit calmly side by side on the room's one light-brown sofa, the same sofa as in the reference picture – no second sofa, bench or armchair anywhere in the room.",
        },
        {
          id: "puzzle",
          text: "Bruno sits down with them and finds the last piece. Click!",
          place: "zuhause",
          cast: ["bruno", "mama_baer", "onkel", "tante", "cousins"],
          picture:
            "Bruno kneels on the green rug with the two cousins and presses the last piece into the jigsaw puzzle, proud; the cousins cheer softly; Mama, Uncle Bear and Aunt Bear smile from the sofa.",
        },
      ],
    },
    {
      id: "mein",
      title: "My sign",
      pages: [
        {
          id: "naechstes",
          text: "Next time at Grandma's it gets loud again. Bruno squeezes Mama's paw twice.",
          place: "oma_stube",
          cast: ["bruno", "mama_baer", "oma", "onkel", "tante", "cousins"],
          picture:
            "In Grandma's full living room the relatives chat and laugh and the cousins run round the table; Bruno stands by Mama and squeezes her paw, looking up at her; Grandma sits in her armchair.",
        },
        {
          id: "sofort",
          text: "Mama sees it at once. “Quiet room?” Bruno nods.",
          place: "oma_stube",
          cast: ["bruno", "mama_baer", "oma", "onkel", "tante", "cousins"],
          picture:
            "Mama bends down to Bruno at once and asks him softly, her paw in his; Bruno nods; behind them the relatives chat at the table and Grandma watches from her armchair.",
        },
        {
          id: "pause",
          text: "In Grandma's little room Bruno rests with his teddy. Then he says: “Now I'm ready.”",
          place: "oma_kammer",
          cast: ["bruno", "mama_baer"],
          picture:
            "Bruno sits on the footstool with his teddy, calm, and looks up at Mama with a small determined smile; Mama sits in the old armchair and smiles back.",
        },
        {
          id: "stolz",
          text: "Back at the party Grandma says: “You know what you need, Bruno.”",
          place: "oma_stube",
          cast: ["bruno", "mama_baer", "oma", "onkel", "tante", "cousins"],
          picture:
            "Bruno comes back into the living room by himself, his teddy under his arm, and Grandma smiles at him warmly from her armchair; Mama follows him; the relatives sit at the table.",
        },
      ],
    },
  ],
};
