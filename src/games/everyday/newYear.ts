import type { EverydayStory } from "./stories";

// „Bang Goes the Sky“ (idea U-29, 8 December 2026), the New Year's Eve version of „Boom Goes the Sky“ (U-14): Mama
// tells Tapsi beforehand what will happen tonight. The first bang outside startles Tapsi; Mama takes it seriously („It
// is very loud. But in here we are safe.“) and says what fireworks are. Papa brings soft ear defenders, Tapsi puts them
// on alone, they pick a quiet place – Tapsi's room with the bunny – and look at the colourful lights far away through
// the window. Tapsi yawns and falls asleep long before midnight: nobody has to stay up for it; in the morning everyone
// wishes Tapsi a happy New Year. Tell beforehand, plan a quiet room, ear defenders for children, no need to be awake at
// midnight. Written English first (root CLAUDE.md), translated into every app language (`<language>.ts`). The living
// room from „Abstillen“ and Tapsi's room from the Schnullerfee (`pictures.ts`).

/** „Bang Goes the Sky“: from the first bang, past ear defenders and a quiet room, to sleeping and New Year's morning. */
export const NEW_YEAR: EverydayStory = {
  id: "silvester",
  emoji: "🎆",
  sort: "angst",
  cover: "knall",
  chapters: [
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
        {
          id: "morgen",
          text: "In the morning Mama and Papa say: “Happy New Year, Tapsi!”",
          place: "wohnzimmer",
          cast: ["tapsi", "mama", "papa_fuchs"],
          picture:
            "Bright, calm morning light through the window; Tapsi, rested and happy, runs into Papa's open arms on the rug, and Mama, kneeling beside them, laughs; a quiet sky outside.",
        },
      ],
    },
  ],
};
