import type { EverydayStory } from "./stories";

// „Where Is Bunny?“ (idea U-40, 8 December 2026): at bedtime Tapsi's plush bunny, there in so many stories, is missing.
// Mama and Papa take the sorrow seriously and search with Tapsi, but the bunny isn't there; Tapsi falls asleep with
// Mama's soft scarf (from „Mama Comes Back“). In the morning they go back to the bakery where they were yesterday – and
// the baker has kept the bunny on the shelf. A cuddly toy is a real comfort, losing it a real sorrow: search together,
// comfort, something for the night. Scene C-13 shows the moment, this story the way to finding it again. Written English
// first (root CLAUDE.md), translated into every app language. Tapsi's room and living room, and a bakery of its own.

/** „Where Is Bunny?“: from the empty bed over the search and a night with Mama's scarf to the bunny at the bakery. */
export const LOST_BUNNY: EverydayStory = {
  id: "hase",
  emoji: "🐰",
  sort: "alltag",
  cover: "regal",
  chapters: [
    {
      id: "weg",
      title: "Where is Bunny?",
      pages: [
        {
          id: "fehlt",
          text: "Bedtime! Tapsi looks everywhere. Where is the bunny?",
          place: "kinderzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Evening light; Tapsi in pyjamas stands on the bed and lifts the blanket, looking under it with a worried face; there is no soft toy anywhere; Mama stands by the bed.",
        },
        {
          id: "weint",
          text: "The bunny is gone. Tapsi cries: “I want my bunny!”",
          place: "kinderzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Evening light; Tapsi in pyjamas sits on the bed crying with big tears, both arms empty; Mama sits down on the edge of the bed beside Tapsi with a loving face.",
        },
      ],
    },
    {
      id: "suchen",
      title: "Searching together",
      pages: [
        {
          id: "ernst",
          text: "Mama holds Tapsi: “You miss your bunny. Let's look together.”",
          place: "kinderzimmer",
          cast: ["tapsi", "mama", "papa_fuchs"],
          picture: "Evening light; Mama holds Tapsi in pyjamas close on the edge of the bed and comforts Tapsi; Papa comes in through the door, ready to help.",
        },
        {
          id: "bett",
          text: "They look under the bed and on the windowsill. No bunny.",
          place: "kinderzimmer",
          cast: ["tapsi", "mama", "papa_fuchs"],
          picture:
            "Evening light; Papa kneels and looks under the bed; Tapsi in pyjamas looks along the windowsill; Mama looks behind the night table; there is no soft toy anywhere.",
        },
        {
          id: "sofa",
          text: "Papa looks under the sofa, Tapsi behind the armchair. Not there either.",
          place: "wohnzimmer",
          cast: ["tapsi", "mama", "papa_fuchs"],
          picture:
            "Evening lamp light; Papa lies on the floor and peers under the green sofa; Tapsi in pyjamas peeks behind the mustard-yellow armchair; Mama stands by the window; there is no soft toy anywhere.",
        },
      ],
    },
    {
      id: "nacht",
      title: "A night without Bunny",
      pages: [
        {
          id: "halstuch",
          text: "Mama gives Tapsi her soft scarf. “It smells like me.”",
          place: "kinderzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "The night light glows softly; Tapsi in pyjamas lies in bed under the blue blanket; Mama sits on the edge of the bed and lays her scarf in Tapsi's arms, smiling gently.",
        },
        {
          id: "schlafen",
          text: "Tapsi holds the scarf tight and falls asleep.",
          place: "kinderzimmer",
          cast: ["tapsi"],
          picture: "Night; the night light glows softly; Tapsi in pyjamas sleeps peacefully in bed under the blue blanket, hugging Mama's scarf close.",
        },
      ],
    },
    {
      id: "finden",
      title: "Found!",
      pages: [
        {
          id: "baeckerei",
          text: "In the morning they go to the bakery where they were yesterday.",
          place: "baeckerei",
          cast: ["tapsi", "mama", "baecker"],
          picture:
            "Tapsi and Mama come in through the bakery door hand in hand, Tapsi looking around hopefully; the baker stands behind the counter and greets them with a smile; the shelf behind the counter holds only bread.",
        },
        {
          id: "regal",
          text: "And look – the bunny is sitting on the shelf, waiting!",
          place: "baeckerei",
          cast: ["tapsi", "mama", "baecker"],
          picture:
            "The baker smiles and points to the shelf behind the counter, where Tapsi's plush bunny sits between the loaves; Tapsi stands at the counter and points at it with a big happy gasp; Mama is beside Tapsi.",
        },
        {
          id: "druecken",
          text: "Tapsi hugs the bunny tight. “There you are!” The baker smiles.",
          place: "baeckerei",
          cast: ["tapsi", "mama", "baecker"],
          picture:
            "Tapsi hugs the plush bunny tightly with closed eyes and a blissful smile; Mama crouches beside Tapsi with a hand on Tapsi's back; the baker leans on the counter and smiles warmly.",
        },
      ],
    },
  ],
};
