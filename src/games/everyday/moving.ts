import type { EverydayStory } from "./stories";

// „We're Moving“ (idea U-08, 8 December 2026; made long on 21 December 2026, user request: about thirty pages where a
// story has that much to tell). At dinner Bruno hears that the family will move, and he sees the empty new room first,
// where he whispers „Hello, tree“ to the tree outside its window – saying hello and goodbye is his own step. Over days
// the boxes fill; Bruno packs a box of his own, only Teddy stays out till the last night and goes in last, right on top,
// so he comes out first. Mama Bear names that a goodbye is sad, and is a little sad too; Bruno says goodbye to the rooms,
// watches his box and his very own bed go into the big moving van, and Papa takes a photo of him at the old front door.
// The new room is empty and strange – Papa Bear says honestly that everything new feels strange at first –, so Bruno
// unpacks his own box first. The same bed, the same evening song, and when he wakes in the night Papa comes. The next
// day a new playground; on Monday a new way to the Kita, where everything is as always (Tapsi, Mia). Weeks later the
// missing comes back hard: Bruno cries for the old home, Mama holds him and says missing can take a long time, and with
// the photo he says „Bye, old home“. Then he has his own idea – Tapsi comes to see his new home –, leads the way to the
// playground himself and says good night to his tree and his home. What stays the same (Teddy, the bed, the song, the
// Kita) carries a child through the change, and missing may be (U-08). Every page of the short story stayed as it was
// (`KEPT_PAGES` in `everyday.test.ts`). Written English first (root CLAUDE.md), translated into every app language
// (`<language>.ts`). Bruno, Papa and Mama Bear are the ones of „Sleep Tight“, in the same clothes; the move starts in the
// bears' living room and kitchen (`pictures.ts`) – never the foxes' home, which other books show.

/** „We're Moving“: from the news and packing his own box, past goodbyes and the van, to his new room, the missing and his new home. */
export const MOVING: EverydayStory = {
  id: "umzug",
  emoji: "📦",
  sort: "abschied",
  cover: "traurig",
  long: true,
  chapters: [
    {
      id: "neuigkeit",
      title: "A new home",
      pages: [
        {
          id: "neuigkeit",
          text: "At dinner Mama says: “We're going to move. Soon we'll live in a new home.”",
          place: "kueche",
          cast: ["bruno", "mama_baer", "papa"],
          picture:
            "Evening at the kitchen table: Bruno sits on the wooden child's chair with his spoon stopped in mid-air and looks up at Mama Bear with big, surprised eyes; Mama Bear sits on the grown-up's chair beside him, one paw on his arm, and tells him kindly; Papa Bear stands behind them with a small bowl in his paws and smiles.",
        },
        {
          id: "ansehen",
          text: "Then they go and look at it. One room is empty, with a big window. “This will be your room,” says Papa.",
          place: "neues_zimmer",
          cast: ["bruno", "papa", "mama_baer"],
          picture:
            "The new room is completely empty – no box, no bed, nothing at all on the floor. Bruno stands in the open doorway on the left, holding Mama Bear's paw, and peeks in with curious, careful eyes; Papa Bear stands in the middle of the room and opens his arms wide to show it, smiling.",
        },
        {
          id: "baum",
          text: "Bruno goes to the big window. Outside stands a green tree. He whispers: “Hello, tree.”",
          place: "neues_zimmer",
          cast: ["bruno", "mama_baer"],
          picture:
            "The room is still completely empty, with nothing on the floor. Bruno stands on tiptoe at the big window, both paws on the wide white windowsill, and looks out at the big green tree with a small, shy smile; Mama Bear crouches beside him and looks out too.",
        },
      ],
    },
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
          id: "klebeband",
          text: "Day after day, more things go into boxes. Bruno helps tape them shut: rrrip!",
          place: "zuhause",
          cast: ["bruno", "papa"],
          picture:
            "More closed moving boxes than before are stacked round the living room, the shelf nearly empty; Bruno and Papa Bear kneel at one moving box, Papa Bear pulls a long strip of brown tape over its top and Bruno presses the strip down flat with both paws, laughing.",
        },
        {
          id: "draussen",
          text: "Only Teddy stays out. “He sleeps with me,” says Bruno, “until the very last night.”",
          place: "zuhause",
          cast: ["bruno", "papa"],
          picture:
            "Evening in the living room, a small lamp glowing warmly, closed moving boxes stacked all round: Bruno in pyjamas sits on the sofa and hugs his teddy tight with both arms, sure of himself; Papa Bear sits beside him with an arm round him and smiles.",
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
        {
          id: "foto",
          text: "Before they drive off, Papa takes a photo of Bruno at the old front door.",
          place: "umzug",
          cast: ["bruno", "papa"],
          picture:
            "Bruno stands on the doorstep in front of the open front door of the house and waves with a small, brave smile; Papa Bear stands on the pavement in front of him and holds up a small black camera to take his photo; the loaded moving van waits at the kerb.",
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
        {
          id: "aufwachen",
          text: "In the night Bruno wakes up. Where am I? Papa comes: “In your new room. I'm right here.”",
          place: "neues_zimmer",
          cast: ["bruno", "papa"],
          picture:
            "Night, the window dark blue with a few stars, the small lamp on the floor glowing softly: Bruno in pyjamas sits up in Bruno's bed holding his teddy and looks around, a little scared; Papa Bear kneels beside the bed and strokes his back, calm and warm.",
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
            "In bright morning sunshine Bruno sits on the single swing and swings up high, laughing with his arms holding the ropes; Papa Bear stands behind the swing and gives it a gentle push, smiling; the sandpit and the small red slide are empty, waiting to be tried.",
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
    {
      id: "kita",
      title: "The new way to the Kita",
      pages: [
        {
          id: "weg",
          text: "On Monday Papa and Bruno take the new way to the Kita. It goes through a big park.",
          place: "park",
          cast: ["bruno", "papa"],
          picture:
            "Morning: Papa Bear and Bruno walk paw in paw along the gravel path through the park, Bruno looking around at the big trees with curious eyes; far at the back the small pond glitters in the sun.",
        },
        {
          id: "gleich",
          text: "“Is the Kita new too?” asks Bruno. “No. Same Kita, same Mia, same Tapsi,” says Papa.",
          place: "park",
          cast: ["bruno", "papa"],
          picture:
            "Papa Bear crouches on the gravel path beside the bench and looks at Bruno kindly, holding up three fingers as he counts; Bruno stands in front of him and looks up with a worried, questioning face that is just starting to relax.",
        },
        {
          id: "kita",
          text: "And it's true! Tapsi runs up: “Bruno!” And Mia waves, just like always.",
          place: "kita_flur",
          cast: ["bruno", "papa", "tapsi", "mia"],
          picture:
            "Bruno has just come in through the green front door with Papa Bear right behind him; Tapsi runs towards Bruno across the cloakroom with open arms, laughing; Mia kneels by the cubbies and waves; Bruno beams.",
        },
        {
          id: "erzaehlen",
          text: "Bruno tells Tapsi all about it: “I have a new room. With a tree at the window!”",
          place: "kita_raum",
          cast: ["bruno", "tapsi"],
          picture:
            "Bruno and Tapsi sit side by side at the low round table; Bruno stretches his arms wide and high like a big tree, telling eagerly; Tapsi listens with big round eyes and an open mouth.",
        },
      ],
    },
    {
      id: "vermissen",
      title: "Missing the old home",
      pages: [
        {
          id: "weinen",
          text: "Weeks later, at bedtime, Bruno cries: “I want to go back! Back to our old home!”",
          place: "neues_zimmer",
          cast: ["bruno", "mama_baer"],
          picture:
            "Evening, warm lamp light, the window dark blue; the room is cosy now, Bruno's bed against the wall: Bruno in pyjamas sits on Bruno's bed and cries hard, his face scrunched up, tears on his cheeks, his teddy in his lap; Mama Bear sits down beside him, her face soft and caring.",
        },
        {
          id: "halten",
          text: "Mama holds him close. “You miss our old home. Missing can take a long time.”",
          place: "neues_zimmer",
          cast: ["bruno", "mama_baer"],
          picture:
            "The same evening, warm lamp light, the window dark blue: Mama Bear sits on the edge of Bruno's bed and holds Bruno in pyjamas on her lap, both arms round him, her cheek on his head; Bruno leans against her, still sad but quieter, holding his teddy tight.",
        },
        {
          id: "abschied",
          text: "They look at the photo of the old home together. “Bye, old home,” says Bruno softly.",
          place: "neues_zimmer",
          cast: ["bruno", "mama_baer"],
          picture:
            "The same evening, warm lamp light, the window dark blue: Bruno in pyjamas sits on Mama Bear's lap on Bruno's bed and holds the photo of the old home in one paw, looking at it calmly, a little sad, and gently waves at it with his other paw; Mama Bear looks at it with him and smiles softly.",
        },
        {
          id: "idee",
          text: "The next morning Bruno has an idea: “Tapsi can come and see my new home!”",
          place: "neues_zimmer",
          cast: ["bruno", "papa"],
          picture:
            "Morning sun in the window; the room is cosy now, Bruno's bed against the wall with his teddy on the pillow, his green picture book and striped ball on a small round rug: Bruno stands in front of Papa Bear and points at the window and the green tree with a big, excited smile; Papa Bear crouches in front of him, laughing and nodding.",
        },
        {
          id: "besuch",
          text: "On Saturday Tapsi comes. Bruno shows everything: “My bed! My Teddy! My tree!”",
          place: "neues_zimmer",
          cast: ["bruno", "tapsi", "mama_baer"],
          picture:
            "Daylight; the room is cosy, Bruno's bed against the wall, his green picture book and striped ball on a small rug: Bruno proudly holds up his teddy to Tapsi with one paw and points out of the window at the green tree with the other; Tapsi looks out with wonder; Mama Bear stands in the doorway on the left and smiles.",
        },
        {
          id: "zeigen",
          text: "Then Bruno shows Tapsi the way to the new playground. He knows it all by himself!",
          place: "spielplatz",
          cast: ["bruno", "tapsi", "papa"],
          picture:
            "Sunny afternoon: Bruno runs ahead along the path into the playground, pointing at the single swing, proud; Tapsi runs right behind him, laughing; Papa Bear follows a few steps back, smiling.",
        },
        {
          id: "gutenacht",
          text: "At night Bruno waves at the window. “Good night, tree. Good night, my home.”",
          place: "neues_zimmer",
          cast: ["bruno", "papa", "mama_baer"],
          picture:
            "Night, the window dark blue with stars and the dark round shape of the tree outside, the small lamp glowing: Bruno in pyjamas kneels in Bruno's bed and waves at the window, calm and happy, his teddy under one arm; Mama Bear and Papa Bear sit on the edge of the bed and smile; the photo of the old home stands on a small shelf beside the bed.",
        },
      ],
    },
  ],
};
