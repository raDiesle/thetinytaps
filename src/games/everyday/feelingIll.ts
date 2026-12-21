import type { EverydayStory } from "./stories";

// „Tapsi Feels Ill“ (idea U-03, 7 December 2026): Tapsi has a fever and a stuffed-up nose. Mama Fox says honestly and
// briefly what comes next, and wherever there is a choice Tapsi makes it – the spoon or the little syringe, the red cup or
// the blue one – while taking the medicine itself is never a choice and is never threatened with. Tapsi holds the bunny
// while the thermometer beeps, counts „one, two, three“ for the nose drops and gives the bunny pretend drops too (playing
// it through helps). Written English first (root CLAUDE.md), translated into every app language (`<language>.ts`). Tapsi
// and the fox family are the ones of „Abstillen“, „Schnullerfee“ and „Kita-Start“, at home in the same living room and
// room (`pictures.ts`).
//
// Made long on 21 December 2026 (user request: everyday stories of some thirty pages where there is that much to tell),
// keeping all eleven pages from before as they were: being ill lasts some days. A hot night where Mama comforts and
// Tapsi cools the own forehead with a cloth and gives the bunny a pretend sip; the doctor, who listens to the bunny first
// and looks into the ears while Tapsi counts „one, two, three“ as for the nose drops; long, boring days on the sofa
// where Tapsi is cross and misses Bruno, until Bruno knocks at the window; then the well morning, and back at the Kita
// Tapsi plays doctor with the bunny. Nobody is called brave and nothing is promised for it; the doctor says honestly it
// takes a few days. The doctor is the bear woman of „The Little Prick“ in her room (`sprechzimmer`).

/** „Tapsi Feels Ill“: from a hot forehead on the sofa, past medicine, a hot night, the doctor and long days, back to the Kita. */
export const FEELING_ILL: EverydayStory = {
  id: "krank",
  emoji: "🤒",
  sort: "arzt",
  cover: "heiss",
  long: true,
  chapters: [
    {
      id: "krank",
      title: "Tapsi feels ill",
      pages: [
        {
          id: "heiss",
          text: "Today Tapsi is hot and tired and only wants to lie on the sofa with the bunny.",
          place: "wohnzimmer",
          cast: ["tapsi"],
          picture:
            "Tapsi in pyjamas lies on the green sofa under a soft blanket, the head on a cushion, cheeks a little red, eyes half closed, tired and unwell, hugging the plush bunny; the rug in the middle is empty, no blocks on it.",
        },
        {
          id: "stirn",
          text: "Mama feels Tapsi's forehead. “You're very warm. Let's see if you have a fever.”",
          place: "wohnzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Tapsi in pyjamas lies on the green sofa under the blanket with the plush bunny, tired; Mama sits on the edge of the sofa beside Tapsi and lays the back of her paw gently on Tapsi's forehead, caring and calm.",
        },
      ],
    },
    {
      id: "fieber",
      title: "Taking the temperature",
      pages: [
        {
          id: "messen",
          text: "The thermometer goes under Tapsi's arm. Tapsi hugs the bunny and holds still.",
          place: "wohnzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Tapsi in pyjamas sits on Mama's lap on the green sofa, wrapped in the blanket, one arm pressed to the side holding the small thermometer under the arm, the other arm hugging the plush bunny tight; Mama holds Tapsi close.",
        },
        {
          id: "piep",
          text: "They count together until it beeps. Beep! “A fever. Your body is fighting the cold.”",
          place: "wohnzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Mama, sitting on the green sofa, holds up the small thermometer and looks at it, explaining kindly; Tapsi in pyjamas sits close beside her under the blanket with the plush bunny and looks at the thermometer too, curious.",
        },
        {
          id: "zuhause",
          text: "“No Kita today,” says Mama. “You'll stay at home with me until you're well again.”",
          place: "wohnzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Tapsi in pyjamas lies on the green sofa under the blanket with the plush bunny and looks a little sad; Mama sits on the edge of the sofa, bends down close and strokes Tapsi's head, warm and calm; the rug in the middle is empty.",
        },
      ],
    },
    {
      id: "medizin",
      title: "The medicine",
      pages: [
        {
          id: "waehlen",
          text: "The medicine helps Tapsi feel better. Tapsi may choose: the spoon or the little syringe?",
          place: "wohnzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Mama kneels in front of the green sofa and holds out a small spoon in one paw and a small oral medicine syringe without a needle in the other; Tapsi in pyjamas sits on the sofa under the blanket with the plush bunny and looks from one to the other, thinking, one finger at the chin.",
        },
        {
          id: "schlucken",
          text: "“The syringe!” Tapsi opens wide. Gulp! It tastes funny, and then it's gone.",
          place: "wohnzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Tapsi in pyjamas sits on the green sofa and swallows the medicine from the small oral syringe that Mama holds at Tapsi's mouth, Tapsi's nose a little wrinkled at the funny taste; Mama kneels in front of the sofa, calm and smiling.",
        },
        {
          id: "becher",
          text: "Red cup or blue cup? Tapsi picks the red one and drinks a big gulp of water.",
          place: "wohnzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Tapsi in pyjamas sits on the green sofa and drinks from the small red cup held in both paws; Mama kneels in front of the sofa holding the small blue cup that was not chosen, smiling.",
        },
      ],
    },
    {
      id: "nase",
      title: "Nose drops",
      pages: [
        {
          id: "tropfen",
          text: "Tapsi's nose is all stuffed up. Mama has nose drops, and Tapsi counts: “One, two, three!”",
          place: "wohnzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Tapsi in pyjamas sits on Mama's lap on the green sofa, head tipped back a little, holding up three fingers and counting; Mama holds the small nose-drop bottle ready above Tapsi's nose, calm and gentle.",
        },
        {
          id: "hase",
          text: "Drip! That feels funny. Then Tapsi gives the bunny pretend drops too.",
          place: "wohnzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Tapsi in pyjamas sits on the green sofa and, very serious and careful, holds the closed nose-drop bottle above the plush bunny's nose as if giving it drops; Mama sits beside Tapsi and smiles warmly.",
        },
      ],
    },
    {
      id: "nacht",
      title: "A hot night",
      pages: [
        {
          id: "nachtwach",
          text: "In the night Tapsi wakes up. Too hot! The nose is stuffed up. Tapsi cries for Mama.",
          place: "kinderzimmer",
          cast: ["tapsi"],
          picture:
            "Night, the small lamp on the night table is off and soft moonlight falls through the big window. Tapsi in pyjamas sits up in the wooden bed, the blue blanket kicked aside, cheeks red, crying with the mouth open, the plush bunny in one arm.",
        },
        {
          id: "trost",
          text: "Mama comes at once and sits on the bed. “I'm here. Being ill feels horrible, doesn't it?”",
          place: "kinderzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Night, the small lamp on the night table is lit now, warm and soft. Mama sits on the edge of the bed and holds Tapsi in pyjamas close in her arms; Tapsi leans against her, still teary, hugging the plush bunny.",
        },
        {
          id: "tuch",
          text: "Mama brings a bowl of water and a cool cloth. Tapsi holds the cloth on the forehead. Ahh!",
          place: "kinderzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Night, the small lamp glows. Tapsi in pyjamas sits against the pillow in the bed and holds the soft blue cloth on the own forehead with both paws, eyes closed, relieved; Mama sits on the edge of the bed with a small white bowl with a little water in it on her lap; the plush bunny lies beside Tapsi.",
        },
        {
          id: "schluck",
          text: "A sip from the red cup. Then Tapsi gives the bunny a pretend sip too.",
          place: "kinderzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Night, the small lamp glows. Tapsi in pyjamas sits in the bed and, serious and caring, holds the small red cup to the plush bunny's mouth as if giving it a sip; Mama sits on the edge of the bed and smiles softly.",
        },
        {
          id: "summen",
          text: "Mama stays and hums softly. Slowly, slowly Tapsi's eyes close again.",
          place: "kinderzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Night, the small lamp glows softly. Tapsi in pyjamas lies under the blue blanket with the plush bunny, calm now, the eyes closing; Mama sits on the edge of the bed, strokes Tapsi's ears and hums, her eyes soft and tired.",
        },
      ],
    },
    {
      id: "arzt",
      title: "At the doctor's",
      pages: [
        {
          id: "husten",
          text: "In the morning Tapsi is still hot and coughs a lot. “Let's go and see the doctor,” says Papa.",
          place: "wohnzimmer",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Grey morning light. Tapsi in pyjamas sits on the green sofa under the blanket, coughing into the bent elbow, cheeks a little red, the plush bunny beside; Papa kneels in front of the sofa with one paw on Tapsi's back, caring and calm.",
        },
        {
          id: "fische",
          text: "In the waiting room Tapsi sits on Papa's lap with the bunny and watches the fish. Blub, blub.",
          place: "wartezimmer",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Papa sits on one of the light-wooden chairs with Tapsi on his lap; Tapsi, a little tired, leans against him, hugs the plush bunny and looks at the orange fish in the round fish tank; Papa holds Tapsi close.",
        },
        {
          id: "hasezuerst",
          text: "The doctor says hello. “Shall I listen to the bunny first?” Tapsi nods and holds the bunny out.",
          place: "sprechzimmer",
          cast: ["tapsi", "papa_fuchs", "aerztin"],
          picture:
            "Papa sits on the chair beside the examination couch with Tapsi on his lap; Tapsi holds the plush bunny out with both paws; the doctor bends forward and holds the round end of her stethoscope gently to the bunny's tummy, smiling; Tapsi watches closely.",
        },
        {
          id: "abhoeren",
          text: "Then it's Tapsi's turn. The stethoscope feels cold. “Big breath in … and out.”",
          place: "sprechzimmer",
          cast: ["tapsi", "papa_fuchs", "aerztin"],
          picture:
            "Tapsi sits on the examination couch on the white paper sheet and takes a big breath with a round chest and puffed cheeks; the doctor holds the round end of her stethoscope to Tapsi's chest and listens, kind; Papa stands close beside Tapsi with the plush bunny in his paw.",
        },
        {
          id: "ohren",
          text: "Now the ears. Tapsi counts: “One, two, three!” And it's already done.",
          place: "sprechzimmer",
          cast: ["tapsi", "papa_fuchs", "aerztin"],
          picture:
            "Tapsi sits on Papa's lap on the chair beside the examination couch and holds up three fingers, counting; the doctor bends down and gently looks into Tapsi's ear with a small ear light with a soft round tip; Tapsi holds the plush bunny with the other arm, calm.",
        },
        {
          id: "erklaeren",
          text: "“A bad cold,” says the doctor. “It takes a few days, and then you'll feel well again.”",
          place: "sprechzimmer",
          cast: ["tapsi", "papa_fuchs", "aerztin"],
          picture:
            "The doctor sits on a chair facing Tapsi and Papa and explains kindly with open paws; Tapsi sits on Papa's lap, leans tired against him and listens, the plush bunny in the arms; Papa nods.",
        },
      ],
    },
    {
      id: "sofa",
      title: "Long days on the sofa",
      pages: [
        {
          id: "lang",
          text: "The next days are long. Tapsi lies on the sofa, and lies, and lies. “So boring!”",
          place: "wohnzimmer",
          cast: ["tapsi"],
          picture:
            "A grey cloudy day outside the window. Tapsi in pyjamas lies on the back on the green sofa under the blanket, the feet up against the backrest, staring at the ceiling, bored, the plush bunny on the tummy.",
        },
        {
          id: "wuetend",
          text: "“I don't want to lie down any more!” Tapsi kicks the blanket off and cries.",
          place: "wohnzimmer",
          cast: ["tapsi"],
          picture:
            "Tapsi in pyjamas sits on the green sofa, angry and crying, fists clenched, and kicks the blanket so it slides down onto the rug; the plush bunny lies at the edge of the sofa.",
        },
        {
          id: "schwer",
          text: "Papa sits down close by. “You're cross. Being ill for so long is hard.”",
          place: "wohnzimmer",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Papa sits close beside Tapsi on the green sofa with one arm round Tapsi, calm and understanding; Tapsi in pyjamas leans against him, still sniffing, the plush bunny in Tapsi's lap; the blanket lies on the rug.",
        },
        {
          id: "puzzle",
          text: "“A puzzle or a story?” asks Papa. Tapsi picks the puzzle, and they do it piece by piece.",
          place: "wohnzimmer",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Tapsi in pyjamas sits on the green sofa under the blanket with the jigsaw puzzle on a wooden tray on the lap and presses a piece in, concentrating; Papa sits beside Tapsi and points at a gap, smiling; the plush bunny sits on the armrest.",
        },
        {
          id: "malen",
          text: "“I miss Bruno,” says Tapsi. So Tapsi draws a picture for Bruno: Tapsi, the bunny and a big sun.",
          place: "wohnzimmer",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Tapsi in pyjamas kneels on the round rug in front of the green sofa and draws with crayons on a big sheet of white paper: a little orange fox, a grey bunny and a big yellow sun; Tapsi looks a little wistful but busy; Papa sits on the sofa behind Tapsi and watches, the plush bunny beside him.",
        },
        {
          id: "besuch",
          text: "Knock, knock! Bruno and Papa Bear wave at the window. Tapsi holds up the picture and laughs.",
          place: "wohnzimmer",
          cast: ["tapsi", "papa_fuchs", "bruno", "papa"],
          picture:
            "Outside the window at the back, in the green garden, Bruno and Papa Bear stand close to the glass and wave, Bruno knocking on it with one paw and beaming; inside, Tapsi in pyjamas kneels on the green sofa and holds the drawing of the fox, the bunny and the sun up towards the window, laughing; Papa stands beside the sofa, smiling.",
        },
      ],
    },
    {
      id: "gesund",
      title: "Rest and get well",
      pages: [
        {
          id: "buch",
          text: "In bed, Papa reads a book. Tapsi cuddles up and rests. Being ill makes you tired.",
          place: "kinderzimmer",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "In the evening Tapsi in pyjamas lies in the bed under the blue blanket with the plush bunny, eyes nearly closed; Papa sits on the edge of the bed beside Tapsi and reads aloud from an open picture book, the small lamp on the night table lit.",
        },
        {
          id: "morgen",
          text: "Next morning Tapsi wakes up cool and hungry. “Mama, I want to play!”",
          place: "kinderzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "In the bright morning Tapsi in pyjamas sits up in the bed with a big happy smile and lively eyes, arms stretched up, the plush bunny beside the pillow; Mama stands beside the bed and laughs, one paw on Tapsi's head.",
        },
        {
          id: "kita",
          text: "Soon Tapsi goes back to Kita. Bruno runs over: “Tapsi! You're back!”",
          place: "kita_flur",
          cast: ["tapsi", "mama", "bruno"],
          picture:
            "Morning. Mama and Tapsi come in through the green front door, Tapsi holding the plush bunny under one arm and beaming; Bruno runs towards Tapsi from the open doorway on the right with his arms wide open, laughing; Mama smiles.",
        },
        {
          id: "spielen",
          text: "Tapsi and Bruno play doctor. Tapsi listens to the bunny's tummy: “All well again!”",
          place: "kita_raum",
          cast: ["tapsi", "bruno"],
          picture:
            "Tapsi and Bruno kneel on the soft round play rug; the plush bunny lies on its back between them on the rug; Tapsi bends far down over the bunny, the side of Tapsi's head and one ear pressed flat on the bunny's round tummy, eyes closed, listening like a doctor and smiling happily, relieved: all well again (Tapsi's face is happy, not sad); Bruno holds the bunny's paw and laughs.",
        },
      ],
    },
  ],
};
