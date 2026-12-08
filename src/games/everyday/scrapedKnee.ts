import type { EverydayStory } from "./stories";

// „Ouch, My Knee!“ (idea U-33, 8 December 2026): Tapsi runs too fast in the park, trips and scrapes a knee – a little
// blood, a fright, tears. Papa Fox comforts first („You fell. That hurts.“) and just holds Tapsi until the crying gets
// quieter; at home he says beforehand that the water will sting for a moment, Tapsi picks the star patch and gives the
// bunny a sticker star too, and a few days later they peel the patch off together, slowly, counting. Comfort first, then
// care; say honestly what stings. What a parent must know about a fall on the head belongs on the parents' page (U-25),
// written from a health body read first – never in the story or its search text. Written English first (root
// CLAUDE.md), translated into every app language. The park, Tapsi's living room and room, the garden.

/** „Ouch, My Knee!“: from the fall in the park over comfort, washing and a patch to the crust days later. */
export const SCRAPED_KNEE: EverydayStory = {
  id: "knie",
  emoji: "🩹",
  sort: "arzt",
  cover: "halten",
  chapters: [
    {
      id: "fallen",
      title: "The fall",
      pages: [
        {
          id: "rennen",
          text: "Tapsi runs along the path in the park, faster and faster.",
          place: "park",
          cast: ["tapsi", "papa_fuchs"],
          picture: "Tapsi runs along the gravel path with big happy strides, ears flying in the wind; Papa walks behind on the path, smiling.",
        },
        {
          id: "stolpern",
          text: "Oops! Tapsi trips and falls down on the path.",
          place: "park",
          cast: ["tapsi", "papa_fuchs"],
          picture: "Tapsi has tripped and lands on hands and knees on the gravel path with a surprised face; a few steps behind, Papa starts to hurry over.",
        },
        {
          id: "weinen",
          text: "The knee is red and stings. A little bit of blood! Tapsi gets a fright and cries.",
          place: "park",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Tapsi sits on the gravel path holding one knee and cries with big tears; there is a small scrape on the knee; Papa is just crouching down beside Tapsi.",
        },
      ],
    },
    {
      id: "trost",
      title: "Comfort first",
      pages: [
        {
          id: "halten",
          text: "Papa kneels down. “You fell. That hurts.” He holds Tapsi close.",
          place: "park",
          cast: ["tapsi", "papa_fuchs"],
          picture: "Papa kneels on the gravel path and holds Tapsi close in his arms; Tapsi cries against his shoulder; Papa's face is calm and loving.",
        },
        {
          id: "ruhig",
          text: "Papa just holds Tapsi until the crying gets quieter.",
          place: "park",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Papa sits on the wooden bench beside the path with Tapsi on his lap; Tapsi sniffs, the tears almost gone, leaning against Papa; Papa strokes Tapsi's back.",
        },
      ],
    },
    {
      id: "pflaster",
      title: "Washing and a patch",
      pages: [
        {
          id: "waschen",
          text: "At home Papa says: “The water stings for a moment.” It does – and then it stops.",
          place: "wohnzimmer",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Tapsi sits on the green sofa with one leg stretched out; Papa kneels in front of the sofa and gently dabs the scrape on Tapsi's knee with a wet cloth from the bowl of water on the rug; Tapsi scrunches up the face for a moment.",
        },
        {
          id: "aussuchen",
          text: "Tapsi picks a patch from the tin – the one with yellow stars!",
          place: "wohnzimmer",
          cast: ["tapsi", "papa_fuchs"],
          picture: "Papa holds out the open patch tin; Tapsi on the green sofa reaches into it and picks out one star patch with a happy face.",
        },
        {
          id: "kleben",
          text: "Tapsi sticks it on the knee, and the bunny gets a sticker star too.",
          place: "wohnzimmer",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Tapsi on the green sofa presses the star patch onto the knee and smiles; the plush bunny sits beside Tapsi with a yellow sticker star on its knee; Papa kneels in front of the sofa and smiles.",
        },
      ],
    },
    {
      id: "kruste",
      title: "A few days later",
      pages: [
        {
          id: "schauen",
          text: "A few days later there is a little crust under the patch. The knee is healing.",
          place: "kinderzimmer",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Morning light; Tapsi in pyjamas sits on the edge of the bed and peeks under the lifted edge of the star patch on the knee with a curious face; Papa sits beside Tapsi and looks too.",
        },
        {
          id: "abziehen",
          text: "Together they peel the patch off, slowly, and count: “One, two, three!”",
          place: "kinderzimmer",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Morning light; Tapsi in pyjamas and Papa sit on the edge of the bed and slowly peel the star patch off Tapsi's knee together, both counting; under it is only a small dry brown crust.",
        },
        {
          id: "wieder",
          text: "And then Tapsi runs again – a little slower round the corners.",
          place: "garten",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Tapsi runs across the lawn, laughing, carefully slowing down to go round the tree; Papa stands in the open garden door and watches, smiling.",
        },
      ],
    },
  ],
};
