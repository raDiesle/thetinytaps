import type { EverydayStory } from "./stories";

// „Bruno Goes to Hospital“ (idea U-09, 8 December 2026): Bruno's ear needs a small operation. Papa Bear tells him
// honestly and simply what will happen – the doctors make his ear better while he sleeps, and Papa stays with him, it is
// never a punishment. Bruno packs his own backpack, Teddy comes along. At the hospital he gets a wristband and a bed of
// his own, and Papa sleeps on the bed beside it. Before the operation Theo, the nurse, shows him the breathing mask and
// Bruno may hold it and blow into it himself (the step of his own that a picture book before anaesthesia is shown to
// help with: less fear, better cooperation, study with 116 children, 2022). Papa stays until Bruno is asleep, waits
// with Teddy, and is right there when he wakes, the ear sore and bandaged – honest. An ice cream, home, and Bruno winds
// a bandage round Teddy's ear as the nurse did. No needle, scalpel or blood in any picture. Written English first (root
// CLAUDE.md), translated into every app language (`<language>.ts`). Bruno and Papa Bear are the ones of „Sleep Tight“
// and „Click! Buckle Up“, in the same clothes (`pictures.ts`).

/** „Bruno Goes to Hospital“: from „they make your ear better“ at home, past the mask and sleep, to Teddy's bandage. */
export const HOSPITAL: EverydayStory = {
  id: "krankenhaus",
  emoji: "🏥",
  sort: "arzt",
  cover: "pusten",
  chapters: [
    {
      id: "vorbereiten",
      title: "Getting ready for hospital",
      pages: [
        {
          id: "erzaehlen",
          text: "Bruno's ear hurts again and again. Papa says: “At the hospital they make it better. I'll stay with you.”",
          place: "zuhause",
          cast: ["bruno", "papa"],
          picture:
            "Papa Bear sits on the sofa with Bruno on his knee, one arm round him, and explains something gently and seriously, looking him in the eyes; Bruno holds one paw to his ear and his small brown plush teddy in the other arm, listening with big, a little worried eyes.",
        },
        {
          id: "packen",
          text: "Bruno packs his red backpack himself: his toothbrush, his favourite book and Teddy.",
          place: "zuhause",
          cast: ["bruno", "papa"],
          picture:
            "Bruno kneels on the rug in front of his open small red backpack and puts his small brown plush teddy in on top, so its head looks out, a picture book and a small green toothbrush already inside; Papa Bear crouches beside him and holds the backpack open, smiling.",
        },
      ],
    },
    {
      id: "zimmer",
      title: "In the hospital room",
      pages: [
        {
          id: "armband",
          text: "At the hospital Theo the nurse says hello. Bruno gets a soft band round his wrist.",
          place: "krankenzimmer",
          cast: ["bruno", "papa", "pfleger"],
          picture:
            "Bruno sits on the edge of the child's hospital bed with his plush teddy beside him and holds out one arm; Theo the nurse crouches in front of him and puts a soft wristband round his wrist, friendly and calm; Bruno looks at the wristband, curious and a little shy; Papa Bear stands beside the bed with the small red backpack, one paw on Bruno's shoulder.",
        },
        {
          id: "bett",
          text: "Bruno has his very own bed, and Papa's bed stands right beside it. At night Papa sleeps there.",
          place: "krankenzimmer",
          cast: ["bruno", "papa"],
          picture:
            "In the evening, the window dark blue with a few stars and a small lamp glowing warmly: Bruno lies in the child's hospital bed under the light-blue blanket hugging his plush teddy, his wristband on his wrist; Papa Bear lies on the fold-out bed right beside it, turned towards him, and holds his paw across the gap between the beds; both smile sleepily.",
        },
      ],
    },
    {
      id: "maske",
      title: "Before the operation",
      pages: [
        {
          id: "maske",
          text: "Theo shows Bruno a mask. “You breathe in and out through it, and then you fall asleep.”",
          place: "narkose",
          cast: ["bruno", "papa", "pfleger"],
          picture:
            "Bruno sits on the trolley bed hugging his plush teddy, his wristband on his wrist; Theo the nurse sits beside the bed and holds up the soft breathing mask for Bruno to look at, explaining kindly; Bruno looks at it with wide, curious, slightly worried eyes; Papa Bear stands close on the other side with a paw on Bruno's back.",
        },
        {
          id: "pusten",
          text: "Bruno holds the mask himself and blows into it. Fooo! It smells a little funny.",
          place: "narkose",
          cast: ["bruno", "papa", "pfleger"],
          picture:
            "Bruno sits on the trolley bed and holds the soft breathing mask to his own face with both paws, cheeks puffed out, blowing hard, his eyes over the mask bright, surprised and proud, his plush teddy in his lap; Theo the nurse beside him gives a thumbs-up and laughs; Papa Bear beside Bruno smiles warmly.",
        },
        {
          id: "einschlafen",
          text: "Papa holds Bruno's paw and stays with him. Bruno breathes in and out, and falls asleep.",
          place: "narkose",
          cast: ["bruno", "papa", "pfleger"],
          picture:
            "Bruno lies on the trolley bed with his eyes closing, calm and drowsy, the soft breathing mask resting gently over his nose and mouth, held by Theo the nurse, who sits at the head of the bed; Papa Bear sits close beside the bed holding Bruno's paw in both of his and the plush teddy under his arm, looking at Bruno lovingly.",
        },
      ],
    },
    {
      id: "aufwachen",
      title: "Waking up",
      pages: [
        {
          id: "warten",
          text: "While Bruno sleeps, the doctors make his ear better. Papa waits with Teddy.",
          place: "krankenzimmer",
          cast: ["papa"],
          picture:
            "Papa Bear sits alone on a chair by the window of the hospital room beside the empty child's bed, holding Bruno's small brown plush teddy on his lap with both paws, calm and patient, looking at the door and waiting.",
        },
        {
          id: "aufwachen",
          text: "Bruno wakes up, and Papa is right there. His ear has a bandage and feels a bit sore.",
          place: "krankenzimmer",
          cast: ["bruno", "papa"],
          picture:
            "Bruno lies in the child's hospital bed under the light-blue blanket, just waking up, sleepy and a little sore, a soft white bandage round his head over one ear; Papa Bear sits right beside the bed, leans close and strokes his cheek, smiling with relief, and holds out the plush teddy to him.",
        },
        {
          id: "eis",
          text: "Theo brings Bruno an ice cream. It is cold and sweet, and Bruno eats it all up.",
          place: "krankenzimmer",
          cast: ["bruno", "papa", "pfleger"],
          picture:
            "Bruno sits up in the child's hospital bed with the white bandage over one ear and the plush teddy beside him, and eats the ice cream with a little spoon, happy again; Theo the nurse stands by the bed and smiles; Papa Bear sits beside the bed and laughs with him.",
        },
      ],
    },
    {
      id: "heim",
      title: "Home again",
      pages: [
        {
          id: "heim",
          text: "Then Bruno and Papa go home. Bruno is tired, and happy to be back.",
          place: "zuhause",
          cast: ["bruno", "papa"],
          picture:
            "Bruno, with the white bandage over one ear, snuggles into the sofa with his plush teddy, tired and content; Papa Bear has just put the small red backpack down on the rug and tucks a soft cushion behind Bruno, smiling.",
        },
        {
          id: "verband",
          text: "Now Bruno is the nurse. He winds a bandage round Teddy's ear. “I'm here, Teddy.”",
          place: "zuhause",
          cast: ["bruno", "papa"],
          picture:
            "Bruno, with the white bandage over his own ear, sits on the rug and carefully winds a white bandage round the head and one ear of his small brown plush teddy, gentle and proud, like a nurse; Papa Bear sits on the sofa behind him and watches with a warm smile.",
        },
      ],
    },
  ],
};
