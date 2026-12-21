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
//
// Made long on 21 December 2026 (user request: about thirty pages where a story has that much to tell), keeping its
// twelve pages as they were. Each new section is a small story of its own: the way there (Mama's goodbye, the big hall,
// the elevator button Bruno presses himself), the night and the hungry morning before the operation, and getting better
// (first wobbly steps, Mama's visit, the doctor saying „home“). Blowing into the mask is practised first at home with a
// paper cup and in hospital with Teddy, counts at the mask, comes back when the sore ear makes him cry, and at the end
// Bruno shows Tapsi how it goes. Honest about what is hard: the ear is sore afterwards, there is no breakfast, the night
// is strange, waiting is long.

/** „Bruno Goes to Hospital“: from „they make your ear better“ at home, past the mask and sleep, to Teddy's bandage and telling Tapsi. */
export const HOSPITAL: EverydayStory = {
  id: "krankenhaus",
  emoji: "🏥",
  sort: "arzt",
  cover: "pusten",
  long: true,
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
          id: "fragen",
          text: "Bruno asks: “Will it hurt?” Papa says: “Afterwards your ear will be sore for a while. Then it gets better.”",
          place: "zuhause",
          cast: ["bruno", "papa"],
          picture:
            "Papa Bear sits on the rug beside Bruno, one paw on his back, and answers his question gently and honestly; Bruno looks up at him, thoughtful and a little worried, hugging his small brown plush teddy.",
        },
        {
          id: "spielen",
          text: "Then they play hospital. Bruno holds a paper cup to his face like a mask and blows. Fooo!",
          place: "zuhause",
          cast: ["bruno", "papa"],
          picture:
            "Bruno kneels on the rug playing hospital: his small brown plush teddy lies on a soft cushion like a patient, and Bruno holds a plain white paper cup over his own nose and mouth like a mask, the cup covering both his nose and mouth, his cheeks puffed out wide, blowing hard (not drinking); Papa Bear kneels beside him and laughs.",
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
      id: "los",
      title: "Off to the hospital",
      pages: [
        {
          id: "abschied",
          text: "Hospital day! Mama hugs Bruno goodbye at the car. “I'll come and visit you!”",
          place: "auto",
          cast: ["bruno", "papa", "mama_baer"],
          picture:
            "In the morning in front of the bears' house, Mama Bear kneels by the open back door of the car and hugs Bruno goodbye, Bruno holding his small brown plush teddy and hugging her back, a little sad; Papa Bear stands beside them with the small red backpack over his shoulder and smiles warmly.",
        },
        {
          id: "gross",
          text: "The hospital is so big! Bruno holds Papa's paw tight, and Teddy even tighter.",
          place: "klinik_halle",
          cast: ["bruno", "papa"],
          picture:
            "Bruno walks into the big hall beside Papa Bear, holding his paw tight and pressing his small brown plush teddy to his chest with the other arm, looking up at the high ceiling with big eyes, a little scared; Papa Bear carries the small red backpack and looks down at him calmly and kindly.",
        },
        {
          id: "aufzug",
          text: "Bruno presses the elevator button himself. Ding! The doors open, and up they go.",
          place: "klinik_halle",
          cast: ["bruno", "papa"],
          picture:
            "Bruno stretches up on tiptoe and presses the big round button beside the elevator's silver doors with one paw, proud and concentrating, his plush teddy under his other arm, the doors just sliding open; Papa Bear stands beside him with the small red backpack and smiles.",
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
          id: "knopf",
          text: "Bruno's bed has a button. He presses it, and the bed goes up and down. Whee!",
          place: "krankenzimmer",
          cast: ["bruno", "papa", "pfleger"],
          picture:
            "Bruno sits in the child's hospital bed, his wristband on his wrist, and presses a big round button on a small handset hanging from the bed rail; the head end of the bed is rising with him, and he laughs with delight, his plush teddy beside him; Theo the nurse stands by the bed and shows him how it works; Papa Bear sits on the fold-out bed and laughs too.",
        },
        {
          id: "tablett",
          text: "For dinner Theo brings a tray with soup and bread. Bruno eats in his bed!",
          place: "krankenzimmer",
          cast: ["bruno", "papa", "pfleger"],
          picture:
            "Early evening light in the window: Bruno sits up in the child's hospital bed with a small bed tray across his lap, on it a little bowl of soup, a slice of bread and a small cup of water, and spoons up the soup, pleased to eat in bed, his wristband on his wrist and his plush teddy beside him; Theo the nurse has just set the tray down and smiles; Papa Bear sits on the fold-out bed beside him with a bowl of his own.",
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
      id: "nacht",
      title: "Night and morning in hospital",
      pages: [
        {
          id: "nacht",
          text: "In the night Bruno wakes up. Everything is dark and strange. Papa takes him into his bed for a cuddle.",
          place: "krankenzimmer",
          cast: ["bruno", "papa"],
          picture:
            "At night, the room dim, the window dark blue, a thin strip of light under the door: Papa Bear sits up on the fold-out bed and holds Bruno in his arms; Bruno, sleepy and a little frightened, clings to him with his plush teddy, his wristband on his wrist, and starts to calm down.",
        },
        {
          id: "hunger",
          text: "No breakfast today, because of the sleep. Bruno is hungry and cross, and Papa doesn't eat either.",
          place: "krankenzimmer",
          cast: ["bruno", "papa"],
          picture:
            "Morning light in the window: Bruno sits in the child's hospital bed with his arms crossed and a cross, hungry face, his plush teddy beside him and his wristband on his wrist, no food anywhere in the room; Papa Bear sits on the edge of the bed beside him and strokes his back with an understanding face.",
        },
        {
          id: "lesen",
          text: "Waiting takes so long. Papa reads Bruno's favorite book, once, twice, three times.",
          place: "krankenzimmer",
          cast: ["bruno", "papa"],
          picture:
            "Bruno snuggles against Papa Bear in the child's hospital bed, both looking into an open picture book Papa holds, Bruno a little calmer and pointing at something in it, his plush teddy on his lap and his wristband on his wrist; the small red backpack stands open on the bedside cabinet.",
        },
        {
          id: "ueben",
          text: "Bruno cups his paws over Teddy's nose like a mask. “Breathe in and out, Teddy. Fooo!”",
          place: "krankenzimmer",
          cast: ["bruno", "papa"],
          picture:
            "Bruno sits cross-legged in the child's hospital bed with his small brown plush teddy on his knees and holds both paws cupped over the teddy's nose and mouth like a mask, cheeks puffed, showing it how to blow, serious and caring, his wristband on his wrist; Papa Bear sits beside the bed and watches, smiling.",
        },
        {
          id: "fahren",
          text: "Then Theo comes. Bruno gets to ride in his bed, with Teddy on his tummy. Off we go!",
          place: "krankenzimmer",
          cast: ["bruno", "papa", "pfleger"],
          picture:
            "Theo the nurse pushes the child's hospital bed on its wheels towards the open door of the room, smiling; Bruno sits in the bed riding along, holding his plush teddy on his tummy, a little excited and a little nervous, his wristband on his wrist; Papa Bear walks right beside the bed with one paw on its rail.",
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
          id: "weh",
          text: "Then Bruno cries. His ear hurts, and everything is too much. Papa holds him close.",
          place: "krankenzimmer",
          cast: ["bruno", "papa"],
          picture:
            "Bruno, the soft white bandage round his head over one ear, sits in the child's hospital bed and cries, tired and sore; Papa Bear sits on the edge of the bed and holds him close in his arms, his cheek against Bruno's head, calm and loving, the plush teddy beside them.",
        },
        {
          id: "atmen",
          text: "Bruno breathes in and blows out slowly, like into the mask. Fooo. Bit by bit it gets better.",
          place: "krankenzimmer",
          cast: ["bruno", "papa"],
          picture:
            "Bruno, the white bandage round his head over one ear and his eyes still wet, sits in Papa Bear's arms on the edge of the child's hospital bed and blows out slowly through rounded lips, a little calmer; Papa Bear blows out slowly with him, smiling gently, the plush teddy in Bruno's lap.",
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
      id: "besser",
      title: "Getting better",
      pages: [
        {
          id: "laufen",
          text: "In the afternoon Bruno wants to get up. His legs are wobbly, so Papa holds both his paws.",
          place: "krankenzimmer",
          cast: ["bruno", "papa"],
          picture:
            "Bruno, the white bandage round his head over one ear, stands beside the child's hospital bed and takes small wobbly steps towards the window, concentrating; Papa Bear bends over him and holds both his paws, smiling and encouraging; the plush teddy sits on the bed.",
        },
        {
          id: "mama",
          text: "Mama comes to visit! Bruno shows her his bandage, and she hugs him very gently.",
          place: "krankenzimmer",
          cast: ["bruno", "papa", "mama_baer"],
          picture:
            "Mama Bear sits on the edge of the child's hospital bed and gives Bruno a very gentle hug, careful of his ear; Bruno, the white bandage round his head over one ear, points proudly at the bandage and beams at her, his plush teddy in his arm; Papa Bear sits on the fold-out bed and smiles.",
        },
        {
          id: "arzt",
          text: "The next morning the doctor looks at Bruno's ear. “It looks good. You can go home today!”",
          place: "krankenzimmer",
          cast: ["bruno", "papa", "aerztin"],
          picture:
            "Morning light: Bruno sits on the edge of the child's hospital bed with the white bandage round his head over one ear and his plush teddy beside him; the doctor bends down to him and looks at the bandage carefully, smiling and kind; Papa Bear stands beside the bed with the small red backpack packed, happy.",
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
        {
          id: "ab",
          text: "A few days later the doctor takes the bandage off. Bruno's ear feels cool and light.",
          place: "sprechzimmer",
          cast: ["bruno", "papa", "aerztin"],
          picture:
            "Bruno sits on Papa Bear's lap on the chair beside the examination couch; the doctor holds the soft white bandage, already half unwound, hanging loose from her paw; one of Bruno's ears is free again, and Bruno touches that free ear with his own paw, surprised and relieved; Papa Bear holds him round the tummy and smiles.",
        },
        {
          id: "spielplatz",
          text: "At the playground Bruno tells Tapsi all about the hospital. “And then you blow: Fooo!”",
          place: "spielplatz",
          cast: ["bruno", "tapsi", "papa"],
          picture:
            "In the sandpit Bruno, his ear healed and free again, his eyes open, holds both paws cupped over his own nose and mouth like a mask, his cheeks puffed out hard, showing Tapsi how to blow, proud and lively; Tapsi kneels opposite him, watching with wide fascinated eyes, Tapsi's cheeks puffed out too; Papa Bear sits on the bench at the back and smiles.",
        },
      ],
    },
  ],
};
