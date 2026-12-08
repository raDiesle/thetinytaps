import type { EverydayStory } from "./stories";

// „Stop Means Stop“ (idea U-37, 8 December 2026): Tapsi and Papa Fox romp on the sofa, Papa tickles, Tapsi laughs –
// until it is too much and Tapsi shouts „Stop!“. Papa stops at once, hands up („You said stop. I stop.“), Tapsi gets a
// breath and then decides how to go on („Again – but only my feet!“). Later Tapsi tickles Bruno, Bruno says „Stop!“, and
// Tapsi stops too. Little children learn early that their no counts when grown-ups take it seriously in play – and so
// does everyone else's. Told everyday and without fear; the title avoids the names of known prevention programmes. Next
// to „Stop, Not Hit“ (U-11), where „Stop!“ is the word instead of hitting. Written English first (root CLAUDE.md),
// translated into every app language. Tapsi's living room.

/** „Stop Means Stop“: from tickling that gets too much over Papa stopping at once to Tapsi stopping for Bruno. */
export const STOP_MEANS_STOP: EverydayStory = {
  id: "stopp",
  emoji: "✋",
  sort: "alltag",
  cover: "haende",
  chapters: [
    {
      id: "toben",
      title: "Romping on the sofa",
      pages: [
        {
          id: "kitzeln",
          text: "Tapsi and Papa romp on the sofa. Papa tickles, and Tapsi laughs and laughs.",
          place: "wohnzimmer",
          cast: ["tapsi", "papa_fuchs"],
          picture: "Tapsi lies on the green sofa, laughing with the mouth wide open; Papa kneels beside the sofa and tickles Tapsi's tummy, laughing too.",
        },
        {
          id: "zuviel",
          text: "Then it gets too much. Tapsi shouts: “Stop!”",
          place: "wohnzimmer",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Tapsi on the green sofa holds out both paws, palms forward, with a strained, too-much face, no longer laughing; Papa's paws are still near Tapsi's tummy.",
        },
      ],
    },
    {
      id: "aufhoeren",
      title: "Papa stops at once",
      pages: [
        {
          id: "haende",
          text: "Papa stops at once and holds up his hands. “You said stop. I stop.”",
          place: "wohnzimmer",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Papa kneels beside the green sofa and holds both paws up in the air, away from Tapsi, with a calm, friendly face; Tapsi sits up on the sofa and looks at him.",
        },
        {
          id: "atmen",
          text: "Tapsi gets a breath. Papa waits, his hands in his lap.",
          place: "wohnzimmer",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Tapsi sits on the green sofa and breathes out, a paw on the chest, the face relaxing; Papa sits on the rug in front of the sofa with his paws in his lap and waits patiently.",
        },
        {
          id: "bestimmen",
          text: "Then Tapsi decides: “Again – but only my feet!”",
          place: "wohnzimmer",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Tapsi lies back on the green sofa and stretches both feet out towards Papa with a cheeky grin, pointing at the feet; Papa smiles and raises his eyebrows.",
        },
        {
          id: "fuesse",
          text: "Papa tickles only Tapsi's feet, very gently. Tapsi giggles.",
          place: "wohnzimmer",
          cast: ["tapsi", "papa_fuchs"],
          picture: "Papa gently tickles the soles of Tapsi's feet with one finger; Tapsi lies on the green sofa and giggles happily.",
        },
      ],
    },
    {
      id: "bruno",
      title: "Bruno says stop",
      pages: [
        {
          id: "spielen",
          text: "Later Bruno comes to play. Now Tapsi tickles Bruno.",
          place: "wohnzimmer",
          cast: ["tapsi", "bruno", "papa_fuchs"],
          picture: "Tapsi tickles Bruno on the round rug, both laughing; Papa sits in the mustard-yellow armchair and watches with a smile.",
        },
        {
          id: "brunostopp",
          text: "Bruno shouts: “Stop!” And Tapsi stops at once, paws up.",
          place: "wohnzimmer",
          cast: ["tapsi", "bruno", "papa_fuchs"],
          picture:
            "Bruno sits on the round rug holding out one paw, palm forward; Tapsi kneels in front of him and has lifted both paws up in the air at once; Papa watches from the mustard-yellow armchair and nods.",
        },
        {
          id: "turm",
          text: "“Thanks,” says Bruno. Then they both laugh and build a tower instead.",
          place: "wohnzimmer",
          cast: ["tapsi", "bruno", "papa_fuchs"],
          picture:
            "Tapsi and Bruno kneel on the round rug and build a tall tower of blocks together, both laughing; Papa watches from the mustard-yellow armchair.",
        },
      ],
    },
  ],
};
