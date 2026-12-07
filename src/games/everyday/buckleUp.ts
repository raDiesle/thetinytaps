import type { EverydayStory } from "./stories";

// „Click! Buckle Up“ (idea U-02, 7 December 2026): Bruno the bear doesn't want into the car seat. Papa Bear names what
// Bruno feels instead of arguing, announces the change beforehand („One more tower“) and lets Bruno choose how to get in –
// and buckling up itself is never a choice: it always happens, kindly and firmly. Bruno climbs in alone, pushes the
// buckle together, Papa pulls the straps snug and checks them (a grown-up always checks), and Teddy gets a pretend belt.
// At Grandma Bear's Bruno is proud of having climbed in alone. Written English first (root CLAUDE.md), translated into
// every app language (`<language>.ts`). Bruno is Tapsi's bear friend from Kita-Start and „Sleep Tight“, in the same
// clothes; Grandma Bear is the app's (`src/components/bilder/buch-oma-baer.webp`).

/** „Click! Buckle Up“: from the block tower at home, past a „No!“ at the car, to Grandma's door. */
export const BUCKLE_UP: EverydayStory = {
  id: "anschnallen",
  emoji: "🚗",
  sort: "unterwegs",
  cover: "klick",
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
      ],
    },
  ],
};
