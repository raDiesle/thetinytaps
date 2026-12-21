import type { EverydayStory } from "./stories";

// „Click! Buckle Up“ (idea U-02, 7 December 2026): Bruno the bear doesn't want into the car seat. Papa Bear names what
// Bruno feels instead of arguing, announces the change beforehand („One more tower“) and lets Bruno choose how to get in –
// and buckling up itself is never a choice: it always happens, kindly and firmly. Bruno climbs in alone, pushes the
// buckle together, Papa pulls the straps snug and checks them (a grown-up always checks), and Teddy gets a pretend belt.
// At Grandma Bear's Bruno is proud of having climbed in alone. Written English first (root CLAUDE.md), translated into
// every app language (`<language>.ts`). Bruno is Tapsi's bear friend from Kita-Start and „Sleep Tight“, in the same
// clothes; Grandma Bear is the app's (`src/components/bilder/buch-oma-baer.webp`).
//
// Made long on 21 December 2026 (user request: everyday stories of about thirty pages), keeping every page it had. The
// afternoon at Grandma's ends with the hard part: Bruno is too tired to choose, holds on to Grandma, cries and arches at
// the car, and Papa names it, lifts him in gently and firmly and does the click himself – the belt always goes on. The
// next morning they talk about it, Papa makes a plan (wave to Grandma three times, then car time) and Bruno practises
// with Teddy on the blue cushion. The next visit the three waves help: still a little sad, Bruno climbs in by himself,
// clicks, and reminds Papa of his own belt.

/** „Click! Buckle Up“: from the block tower at home, past a „No!“ at the car, to Grandma's door. */
export const BUCKLE_UP: EverydayStory = {
  id: "anschnallen",
  emoji: "🚗",
  sort: "unterwegs",
  cover: "klick",
  long: true,
  chapters: [
    {
      id: "losfahren",
      title: "Off to Grandma's",
      pages: [
        {
          id: "packen",
          text: "Today Bruno and Papa Bear drive to Grandma's. Bruno packs Teddy into the little backpack.",
          place: "zuhause",
          cast: ["bruno", "papa"],
          picture:
            "Bruno kneels on the rug and pushes a small brown teddy bear into a little red backpack, smiling; Papa Bear stands beside him holding a set of car keys and smiles down at him. Nobody reads: no book anywhere in the picture.",
        },
        {
          id: "bescheid",
          text: "Papa says: “One more tower, then we go to the car.” Bruno builds, and Papa waits.",
          place: "zuhause",
          cast: ["bruno", "papa"],
          picture:
            "Bruno sits on the rug and stacks colourful wooden blocks into a small tower; Papa Bear crouches beside him and holds up one finger, friendly and patient, the little red backpack beside him on the floor.",
        },
      ],
    },
    {
      id: "nein",
      title: "I don't want to!",
      pages: [
        {
          id: "steif",
          text: "At the car Bruno goes stiff as a board. “No! I want to play!”",
          place: "auto",
          cast: ["bruno", "papa"],
          picture:
            "Bruno stands beside the open back door of the car, his whole body stiff and straight, arms pressed down, face scrunched up and cross; Papa Bear stands beside him and looks at him calmly.",
        },
        {
          id: "sehen",
          text: "Papa kneels down. “You'd rather play. That's hard.” Bruno nods. It really is hard.",
          place: "auto",
          cast: ["bruno", "papa"],
          picture:
            "Papa Bear kneels on the ground so his eyes are at Bruno's height and lays one paw gently on Bruno's shoulder; Bruno, still a little sad, looks at him and nods.",
        },
      ],
    },
    {
      id: "waehlen",
      title: "Bruno chooses",
      pages: [
        {
          id: "wahl",
          text: "Papa asks: “Do you want to climb in by yourself, or shall I lift you in?”",
          place: "auto",
          cast: ["bruno", "papa"],
          picture:
            "Papa Bear, still kneeling, holds out both paws open like a question, one towards the open car door and one towards himself; Bruno looks from the car to Papa, thinking, one finger at his chin.",
        },
        {
          id: "klettern",
          text: "“By myself!” Bruno climbs into the car seat, one paw after the other.",
          place: "auto",
          cast: ["bruno", "papa"],
          picture:
            "Bruno climbs up into the child car seat on the back seat through the open car door, one knee already on the seat, proud and busy; Papa Bear stands close behind him at the door, ready to help.",
        },
      ],
    },
    {
      id: "klick",
      title: "Click!",
      pages: [
        {
          id: "klick",
          text: "Bruno pushes the buckle together. Click! Papa pulls the straps snug and checks them.",
          place: "auto",
          cast: ["bruno", "papa"],
          picture:
            "Bruno sits in the child car seat and pushes the two parts of the buckle together in front of his tummy with both paws, beaming; Papa Bear leans in through the open door and checks the shoulder straps.",
        },
        {
          id: "teddy",
          text: "Bruno buckles Teddy in too, with a pretend belt. Click! “Everyone is safe,” says Papa.",
          place: "auto",
          cast: ["bruno", "papa"],
          picture:
            "Bruno sits buckled in the child car seat with the small brown teddy bear on his lap and lays a pretend belt made of his little scarf across the teddy, very serious and careful; Papa Bear at the open door smiles.",
        },
        {
          id: "fahren",
          text: "On the way they sing, and Bruno counts the red cars. One, two, three!",
          place: "fahrt",
          cast: ["bruno", "papa"],
          picture:
            "Seen from the side as a cut-away of the driving car: Papa Bear drives in front with both paws on the steering wheel, singing; behind him Bruno sits buckled in the child car seat with the teddy on his lap, pointing out of the window at a small red car and singing too.",
        },
      ],
    },
    {
      id: "oma",
      title: "At Grandma's",
      pages: [
        {
          id: "ankommen",
          text: "Grandma waves at the door. Papa opens the buckle, and Bruno runs into her arms.",
          place: "oma",
          cast: ["bruno", "papa", "oma"],
          picture:
            "Grandma Bear kneels at her open front door with her arms wide open, and Bruno runs into them with the little red backpack on his back; Papa Bear walks behind him from the parked car, smiling.",
        },
        {
          id: "stolz",
          text: "“I climbed in all by myself!” says Bruno. Grandma beams: “And then – click!”",
          place: "oma",
          cast: ["bruno", "oma"],
          picture: "Grandma Bear holds Bruno in a warm hug at her front door; Bruno looks up at her, proud and happy, the small brown teddy bear in his paw.",
        },
        {
          id: "blumen",
          text: "All afternoon Bruno plays with Grandma. They pick flowers and blow on the dandelions.",
          place: "oma",
          cast: ["bruno", "oma"],
          picture:
            "Bruno and Grandma Bear kneel together in the grass by the flowers beside her front door; Bruno blows on a fluffy white dandelion clock and laughs, Grandma holds a few picked flowers and laughs with him.",
        },
      ],
    },
    {
      id: "muede",
      title: "Too tired",
      pages: [
        {
          id: "spaet",
          text: "Then Papa says: “One more flower, then it's car time.” But Bruno is very tired now.",
          place: "oma",
          cast: ["bruno", "papa", "oma"],
          picture:
            "Late-afternoon light. Papa Bear crouches beside Bruno in the grass and holds up one finger, friendly; Bruno rubs his eyes with one paw, sleepy and grumpy; Grandma Bear stands at her open front door.",
        },
        {
          id: "festhalten",
          text: "“No! I want to stay!” Bruno holds on tight to Grandma's leg.",
          place: "oma",
          cast: ["bruno", "papa", "oma"],
          picture:
            "Late-afternoon light. Bruno clings with both arms to Grandma Bear's leg at her front door, his face pressed against her, crying; Grandma strokes his head gently; Papa Bear stands close beside them, calm.",
        },
        {
          id: "weinen",
          text: "At the car Bruno cries and arches his back. Today he is much too tired to choose.",
          place: "oma",
          cast: ["bruno", "papa"],
          picture:
            "Late-afternoon light. In front of the small round blue car on the path, its back door open, Papa Bear holds Bruno in his arms; Bruno cries loudly and arches his back, arms flung out; Papa holds him safely and stays calm.",
        },
        {
          id: "verstehen",
          text: "Papa says softly: “You're so tired, and you wanted to stay. I know.”",
          place: "oma",
          cast: ["bruno", "papa"],
          picture:
            "Late-afternoon light. Papa Bear stands by the open back door of the blue car and holds the crying Bruno close against his chest, his cheek against Bruno's head, speaking softly; Bruno still cries.",
        },
        {
          id: "heben",
          text: "Then Papa lifts him in, gently and firmly. “I'm right here. The belt always goes on.”",
          place: "oma",
          cast: ["bruno", "papa"],
          picture:
            "Late-afternoon light. Papa Bear leans in through the open back door of the blue car and gently sets Bruno down in the child car seat; Bruno still cries, his face wet with tears; Papa looks at him kindly.",
        },
        {
          id: "papaklick",
          text: "Today Papa pushes the buckle together. Click! Bruno cries, and Papa stays close.",
          place: "oma",
          cast: ["bruno", "papa"],
          picture:
            "Late-afternoon light. Through the open back door of the blue car: Bruno sits crying in the child car seat, and Papa Bear leans in and pushes the buckle together in front of Bruno's tummy, one paw stroking Bruno's arm.",
        },
        {
          id: "schlafen",
          text: "On the way home Bruno's tears dry. Soon he is asleep, with Teddy in his arms.",
          place: "fahrt",
          cast: ["bruno", "papa"],
          picture:
            "Seen from the side as a cut-away of the driving car: Papa Bear drives in front, calm; behind him Bruno sleeps buckled in the child car seat, his head to one side, the small brown teddy bear in his arms.",
        },
      ],
    },
    {
      id: "morgen",
      title: "The next morning",
      pages: [
        {
          id: "morgen",
          text: "The next morning Bruno says: “I cried at the car.” Papa nods: “You were so tired.”",
          place: "zuhause",
          cast: ["bruno", "papa"],
          picture:
            "Morning light. Papa Bear sits on the green rug with Bruno on his lap; Bruno looks up at him, thoughtful and a little sad; Papa looks down at him kindly and nods.",
        },
        {
          id: "plan",
          text: "“Next time we'll wave to Grandma three times. Then it's car time.” Bruno likes that.",
          place: "zuhause",
          cast: ["bruno", "papa"],
          picture:
            "Papa Bear and Bruno sit on the green rug facing each other; Papa holds up three fingers and smiles; Bruno holds up three fingers too and waves with his other paw, smiling.",
        },
        {
          id: "kissen",
          text: "Then Bruno plays car. The blue cushion is the car seat, and Teddy rides in it.",
          place: "zuhause",
          cast: ["bruno", "papa"],
          picture:
            "Bruno kneels on the green rug in front of a big blue cushion and sets the small brown teddy bear on it as if in a car seat; Papa Bear sits beside them on the rug and watches, smiling.",
        },
        {
          id: "teddywahl",
          text: "“Teddy, climb in by yourself, or shall I lift you?” Teddy climbs. Click!",
          place: "zuhause",
          cast: ["bruno", "papa"],
          picture:
            "Bruno holds his two paws together in front of the small brown teddy bear on the blue cushion, as if pushing a buckle together, very serious; Papa Bear sits beside them on the rug and laughs.",
        },
        {
          id: "ueben",
          text: "Then it's Bruno's turn. He climbs onto the cushion himself. “Click!” Papa claps.",
          place: "zuhause",
          cast: ["bruno", "papa"],
          picture:
            "Bruno sits on the big blue cushion with the small brown teddy bear on his lap and pushes his paws together in front of his tummy, beaming; Papa Bear sits on the rug beside him and claps.",
        },
      ],
    },
    {
      id: "wieder",
      title: "Back to Grandma's",
      pages: [
        {
          id: "winken",
          text: "A few days later they visit Grandma again. At car time they wave: one, two, three!",
          place: "oma",
          cast: ["bruno", "papa", "oma"],
          picture:
            "Grandma Bear stands at her open front door and waves; on the path in front of the blue car Bruno and Papa Bear wave back to her, Bruno with the little red backpack on his back.",
        },
        {
          id: "traurig",
          text: "Bruno is a little sad. Papa asks: “By yourself, or shall I lift you in?”",
          place: "oma",
          cast: ["bruno", "papa"],
          picture:
            "By the open back door of the blue car Papa Bear kneels and holds out both paws open like a question; Bruno, the little red backpack on his back, looks a little sad and thinks, the small brown teddy bear in his paw.",
        },
        {
          id: "selbst",
          text: "“By myself!” Bruno climbs into the car seat and pushes the buckle together. Click!",
          place: "oma",
          cast: ["bruno", "papa"],
          picture:
            "Through the open back door of the blue car: Bruno sits in the child car seat and pushes the buckle together in front of his tummy, proud; Papa Bear leans in and checks the shoulder straps.",
        },
        {
          id: "papagurt",
          text: "On the road Bruno asks: “Papa, is your belt on too?” Papa laughs: “Yes! Everyone is safe.”",
          place: "fahrt",
          cast: ["bruno", "papa"],
          picture:
            "Seen from the side as a cut-away of the driving car: Papa Bear drives in front with his seat belt on across his chest, laughing; behind him Bruno sits buckled in the child car seat and points at Papa's belt, the teddy on his lap.",
        },
        {
          id: "tschuess",
          text: "All the way home they sing, and Teddy rides along, safe and snug.",
          place: "fahrt",
          cast: ["bruno", "papa"],
          picture:
            "Seen from the side as a cut-away of the driving car: Papa Bear drives in front, singing; behind him Bruno sits buckled in the child car seat with the small brown teddy bear on his lap, singing too and happy.",
        },
      ],
    },
  ],
};
