import type { EverydayStory } from "./stories";

// „Bang Goes the Sky“ (idea U-29, 8 December 2026), the New Year's Eve version of „Boom Goes the Sky“ (U-14): Mama
// tells Tapsi beforehand what will happen tonight. The first bang outside startles Tapsi; Mama takes it seriously („It
// is very loud. But in here we are safe.“) and says what fireworks are. Papa brings soft ear defenders, Tapsi puts them
// on alone, they pick a quiet place – Tapsi's room with the bunny – and look at the colourful lights far away through
// the window. Tapsi yawns and falls asleep long before midnight: nobody has to stay up for it; in the morning everyone
// wishes Tapsi a happy New Year. Tell beforehand, plan a quiet room, ear defenders for children, no need to be awake at
// midnight. Written English first (root CLAUDE.md), translated into every app language (`<language>.ts`). The living
// room from „Abstillen“ and Tapsi's room from the Schnullerfee (`pictures.ts`).
//
// Made long on 21 December 2026 (user request: everyday stories of some thirty pages where there is that much to tell),
// keeping all ten pages from before as they were. Some days before, Papa tells Tapsi in the garden what will come, and
// Tapsi tries the ear defenders on with Papa's help, laughs at a loud clap that sounds soft and far away, and holds them over
// the bunny's ears – so on the night Tapsi puts them on alone. At midnight a huge bang wakes Tapsi, and it goes on and
// on: Tapsi cries, Mama comes at once, and Tapsi reaches for the ear defenders on the night table alone; Mama hums until
// the bangs stop. On New Year's Day Tapsi tells what helped, takes the ear defenders along on a walk and puts them on
// alone at one more bang far away; in the evening Tapsi draws the lights and tells the bunny what helps. The garden
// behind Tapsi's home and the park of „The Big Dog“ (`pictures.ts`); the fireworks stay small and far away.

/** „Bang Goes the Sky“: from trying ear defenders days before, past the first bang, a quiet room and a midnight wake, to New Year's Day. */
export const NEW_YEAR: EverydayStory = {
  id: "silvester",
  emoji: "🎆",
  sort: "angst",
  cover: "knall",
  long: true,
  chapters: [
    {
      id: "bald",
      title: "Soon it's New Year's Eve",
      pages: [
        {
          id: "bald",
          text: "In a few days it's New Year's Eve. Papa says: “Then there are bangs and lights in the sky.”",
          place: "garten",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Morning in the garden; Papa crouches on the lawn beside Tapsi and points up at the blue sky while he explains; Tapsi listens, ears a little flat, holding the plush bunny.",
        },
        {
          id: "sorge",
          text: "Tapsi asks: “Is it very loud?” Papa says: “Yes, quite loud. But we can make it softer.”",
          place: "garten",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Morning in the garden; Tapsi stands on the lawn and looks up at Papa with a worried face, holding the plush bunny tight; Papa crouches in front of Tapsi and answers kindly, one paw on Tapsi's shoulder.",
        },
        {
          id: "probieren",
          text: "Papa shows Tapsi soft ear defenders and helps put them on. Everything sounds softer.",
          place: "garten",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Morning in the garden; Papa crouches on the lawn and gently slips the ear defenders over Tapsi's ears; Tapsi, the plush bunny under one arm, listens with a surprised face.",
        },
        {
          id: "klatschen",
          text: "Papa claps his hands loudly. Clap! With the ear defenders on, it sounds soft and far away.",
          place: "garten",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Morning in the garden; Papa stands on the lawn a few steps away and claps his hands hard; Tapsi, wearing the ear defenders, stands on the lawn and laughs, the plush bunny in one arm.",
        },
        {
          id: "hase",
          text: "Tapsi holds the ear defenders over the bunny's ears: “Now it's soft for you too.”",
          place: "garten",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Morning in the garden; Tapsi sits on the lawn in the shade of the round tree and holds the ear defenders over the plush bunny's long ears, talking to it kindly; Papa sits on the grass beside Tapsi and smiles.",
        },
      ],
    },
    {
      id: "silvester",
      title: "New Year's Eve",
      pages: [
        {
          id: "erzaehlen",
          text: "Tonight is New Year's Eve. Mama tells Tapsi: “Later it will be loud outside.”",
          place: "wohnzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Early evening, dusk outside the window; Mama sits on the green sofa with Tapsi beside her and explains something with a calm, gentle gesture; Tapsi listens closely, holding the plush bunny.",
        },
        {
          id: "knall",
          text: "Bang! Crack! Tapsi jumps and runs to Mama.",
          place: "wohnzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Evening, dark outside the window with a bright burst of coloured light far away in the sky; Tapsi, startled, ears flat, runs across the rug towards Mama, the plush bunny dangling from one paw; Mama, sitting on the green sofa, opens her arms.",
        },
        {
          id: "ernst",
          text: "“It's very loud. But in here we are safe. Those are fireworks: coloured lights.”",
          place: "wohnzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Evening lamp light; Tapsi sits on Mama's lap on the green sofa, pressed against her; Mama holds Tapsi close and talks calmly, pointing gently towards the window, where a small spray of coloured light shows far away in the dark sky.",
        },
      ],
    },
    {
      id: "ruhig",
      title: "A quiet place",
      pages: [
        {
          id: "ohren",
          text: "Papa brings soft ear defenders. Tapsi puts them on all alone.",
          place: "wohnzimmer",
          cast: ["tapsi", "mama", "papa_fuchs"],
          picture:
            "Evening lamp light; Papa kneels on the rug and holds out the ear defenders; Tapsi, standing in front of him, pulls them over both ears alone, concentrating; Mama sits on the green sofa behind and smiles.",
        },
        {
          id: "zimmer",
          text: "Tapsi chooses the quiet place: the bedroom, with the bunny and the night light.",
          place: "kinderzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Night; Tapsi in pyjamas, wearing the ear defenders, sits on the bed under the blue blanket with the plush bunny; the night light glows warmly; Mama sits on the edge of the bed beside Tapsi, the curtains half closed.",
        },
      ],
    },
    {
      id: "lichter",
      title: "Lights in the sky",
      pages: [
        {
          id: "fenster",
          text: "From the window Tapsi watches the lights far away. Red! Green! Gold!",
          place: "kinderzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Night; Tapsi in pyjamas with the ear defenders on kneels on the wide windowsill in Mama's arms and looks out at small red, green and golden fireworks blooming far away over the rooftops, eyes wide and calm now; the plush bunny on the sill.",
        },
        {
          id: "farben",
          text: "The lights sparkle and fall like stars. Tapsi isn't scared any more.",
          place: "kinderzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Night; close at the window, Tapsi in pyjamas with the ear defenders on points at a golden firework falling like little stars far away in the dark sky and smiles; Mama beside Tapsi smiles too.",
        },
      ],
    },
    {
      id: "gutenacht",
      title: "Good night",
      pages: [
        {
          id: "muede",
          text: "Tapsi yawns a big yawn. “You don't have to wait for midnight,” says Mama.",
          place: "kinderzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Night; Tapsi in pyjamas lies in bed under the blue blanket with the plush bunny and yawns widely, the ear defenders now off on the night table beside the night light; Mama tucks the blanket in gently.",
        },
        {
          id: "schlafen",
          text: "Tapsi falls asleep with the bunny. Outside it gets quiet.",
          place: "kinderzimmer",
          cast: ["tapsi"],
          picture:
            "Night; Tapsi in pyjamas sleeps peacefully in bed under the blue blanket, hugging the plush bunny; the night light glows softly, the ear defenders on the night table, dark quiet sky in the window.",
        },
      ],
    },
    {
      id: "mitternacht",
      title: "Midnight",
      pages: [
        {
          id: "wach",
          text: "In the middle of the night a huge bang wakes Tapsi. Outside it booms and crackles.",
          place: "kinderzimmer",
          cast: ["tapsi"],
          picture:
            "Deep night; Tapsi in pyjamas sits bolt upright in bed under the blue blanket, ears flat, eyes wide, clutching the plush bunny; through the window many bright bursts of coloured light far away over the rooftops; the ear defenders lie on the night table beside the night light.",
        },
        {
          id: "rufen",
          text: "Tapsi cries and calls: “Mama!” It's so loud, and it goes on and on.",
          place: "kinderzimmer",
          cast: ["tapsi"],
          picture:
            "Deep night; Tapsi in pyjamas sits in bed crying, the mouth open in a call, both paws pressed over the ears, the plush bunny in the lap; far away outside the window bright coloured light flashes; the night light glows, the ear defenders on the night table.",
        },
        {
          id: "da",
          text: "Mama comes at once and sits close. “I'm here. It's loud, and you are safe.”",
          place: "kinderzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Deep night; Mama sits on the edge of the bed and holds crying Tapsi in pyjamas close; the night light glows warmly, the ear defenders on the night table; far away outside the window coloured light flashes.",
        },
        {
          id: "selbst",
          text: "Tapsi reaches for the ear defenders on the night table and puts them on, all alone.",
          place: "kinderzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Deep night; Tapsi in pyjamas sits in bed and pulls the ear defenders over both ears alone, still teary but concentrating, the plush bunny in the lap; Mama sits on the edge of the bed and watches calmly; the night light glows.",
        },
        {
          id: "summen",
          text: "Mama hums softly and strokes Tapsi's back. Tapsi breathes in and out, slowly.",
          place: "kinderzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Deep night; Tapsi in pyjamas with the ear defenders on lies in bed under the blue blanket, hugging the plush bunny, calmer now; Mama sits on the edge of the bed, humming, one paw stroking Tapsi's back; the night light glows softly.",
        },
        {
          id: "wieder",
          text: "Bit by bit the bangs stop. Tapsi's eyes close, and Mama stays a little longer.",
          place: "kinderzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Deep night, all quiet; Tapsi in pyjamas sleeps in bed under the blue blanket, the ear defenders still on, hugging the plush bunny; Mama still sits on the edge of the bed and looks at Tapsi tenderly; a dark, quiet sky in the window.",
        },
      ],
    },
    {
      id: "neujahr",
      title: "Happy New Year",
      pages: [
        {
          id: "morgen",
          text: "In the morning Mama and Papa say: “Happy New Year, Tapsi!”",
          place: "wohnzimmer",
          cast: ["tapsi", "mama", "papa_fuchs"],
          picture:
            "Bright, calm morning light through the window; Tapsi, rested and happy, runs into Papa's open arms on the rug, and Mama, kneeling beside them, laughs; a quiet sky outside.",
        },
        {
          id: "erzaehlt",
          text: "Tapsi tells them: “In the night it boomed. I put on my ear defenders myself.”",
          place: "wohnzimmer",
          cast: ["tapsi", "mama", "papa_fuchs"],
          picture:
            "Bright, calm morning light; Tapsi sits between Mama and Papa on the green sofa and tells them something eagerly, both paws held over the ears to show how; Mama and Papa listen closely, smiling.",
        },
        {
          id: "einpacken",
          text: "In the afternoon they go for a walk. Tapsi takes the ear defenders along, just in case.",
          place: "park",
          cast: ["tapsi", "mama", "papa_fuchs"],
          picture:
            "Afternoon in the park; Tapsi walks along the gravel path towards us between Mama and Papa, holding Mama's hand, the ear defenders hanging round the neck; a calm sky.",
        },
        {
          id: "peng",
          text: "Bang! Far away there is one more bang. Tapsi stops, startled.",
          place: "park",
          cast: ["tapsi", "mama", "papa_fuchs"],
          picture:
            "Afternoon in the park; Tapsi stops on the gravel path, ears flat, startled, gripping Mama's hand, the ear defenders round the neck; far away over the trees a small grey puff of smoke; Mama and Papa stop too and look down at Tapsi calmly.",
        },
        {
          id: "halten",
          text: "Tapsi puts the ear defenders on, all alone, and holds Papa's hand tight.",
          place: "park",
          cast: ["tapsi", "mama", "papa_fuchs"],
          picture:
            "Afternoon in the park; on the gravel path Tapsi pulls the ear defenders over both ears with one paw and holds Papa's hand tight with the other; Papa holds it firmly; Mama crouches beside Tapsi.",
        },
        {
          id: "weiter",
          text: "“Shall we go on?” asks Mama. Tapsi nods, and the three walk on together.",
          place: "park",
          cast: ["tapsi", "mama", "papa_fuchs"],
          picture:
            "Afternoon in the park; Tapsi, the ear defenders on, walks on along the gravel path towards us between Mama and Papa, holding both their hands, calm again; a calm sky.",
        },
      ],
    },
    {
      id: "hilft",
      title: "What helps",
      pages: [
        {
          id: "malen",
          text: "In the evening Tapsi draws the lights from the night: red, green and gold.",
          place: "kinderzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Evening lamp light; Tapsi kneels at the wide windowsill and draws with crayons on a big sheet of paper: round bursts of red, green and gold like stars; Mama kneels beside Tapsi and looks; the plush bunny on the sill.",
        },
        {
          id: "zeigen",
          text: "Tapsi tells the bunny: “When it's loud: ear defenders on, and off to the quiet place.”",
          place: "kinderzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Evening lamp light; Tapsi sits on the bed with the plush bunny on the knees, holds up the ear defenders and explains something to the bunny seriously; Mama sits beside Tapsi and listens with a smile.",
        },
        {
          id: "aufhaengen",
          text: "Mama hangs the drawing over the bed. “For next New Year's Eve,” says Tapsi.",
          place: "kinderzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Evening lamp light; Mama pins Tapsi's crayon drawing of red, green and golden bursts to the wall over the bed; Tapsi in pyjamas stands on the bed beside her, points at it and smiles; the ear defenders on the night table.",
        },
      ],
    },
  ],
};
