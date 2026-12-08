import type { EverydayStory } from "./stories";

// „Waking Up Takes Time“ (idea U-35, 8 December 2026): after the nap Tapsi is grumpy – the sock is wrong, the cup is
// wrong, even Mama is wrong. Mama doesn't hurry or ask; she sits down quietly and waits, Tapsi creeps onto her lap, the
// curtains open a little, there are apple slices and water, and suddenly Tapsi wants to play again. Some children need a
// long time to arrive after sleeping, and hunger and thirst play their part: calm, closeness and a little snack help more
// than questions. A short story, told calmly. Written English first (root CLAUDE.md), translated into every app
// language. Tapsi's room and living room.

/** „Waking Up Takes Time“: from a grumpy waking over a quiet lap to apple slices and play. */
export const WAKING_UP: EverydayStory = {
  id: "aufwachen",
  emoji: "🥱",
  sort: "alltag",
  cover: "schoss",
  chapters: [
    {
      id: "grummelig",
      title: "Grumpy after the nap",
      pages: [
        {
          id: "wach",
          text: "After the nap Tapsi wakes up – and everything is wrong.",
          place: "kinderzimmer",
          cast: ["tapsi"],
          picture:
            "Afternoon light, the curtains drawn across the window so the room is dim; Tapsi in pyjamas sits in bed with tousled fur and a grumpy, sleepy frown, arms crossed.",
        },
        {
          id: "nein",
          text: "“Not this sock! Not that cup! Go away, Mama!”",
          place: "kinderzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Dim afternoon light through the drawn curtains; Tapsi in pyjamas sits in bed and pushes away a striped sock and a little cup that Mama holds out, with a cross face; Mama stays calm.",
        },
      ],
    },
    {
      id: "warten",
      title: "Mama waits",
      pages: [
        {
          id: "still",
          text: "Mama doesn't hurry. She sits down quietly next to Tapsi and waits.",
          place: "kinderzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Dim afternoon light through the drawn curtains; Mama sits quietly on the edge of the bed with her paws in her lap and a patient, gentle face; Tapsi in pyjamas still sits grumpily at the other end of the bed, peeking at her.",
        },
        {
          id: "schoss",
          text: "Slowly Tapsi creeps onto Mama's lap and snuggles in.",
          place: "kinderzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Dim afternoon light through the drawn curtains; Tapsi in pyjamas has crept onto Mama's lap on the edge of the bed and snuggles against her, eyes half closed; Mama holds Tapsi softly.",
        },
        {
          id: "vorhang",
          text: "Mama opens the curtains a little. Soft light comes in.",
          place: "kinderzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Mama, with Tapsi in pyjamas on her arm, opens the curtains a little; a stripe of soft golden afternoon light falls into the room; Tapsi blinks into it.",
        },
      ],
    },
    {
      id: "ankommen",
      title: "Slowly awake",
      pages: [
        {
          id: "apfel",
          text: "In the living room there are apple slices and water. Tapsi munches.",
          place: "wohnzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Soft afternoon light; Tapsi in pyjamas sits on Mama's lap in the mustard-yellow armchair and munches an apple slice; the plate of apple slices and a little cup of water stand on the broad armrest.",
        },
        {
          id: "laecheln",
          text: "Tapsi looks up and smiles. “Mama, I'm awake now!”",
          place: "wohnzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Soft afternoon light; Tapsi in pyjamas on Mama's lap in the mustard-yellow armchair looks up at Mama with a bright smile, an apple slice in one paw; Mama smiles back warmly.",
        },
        {
          id: "spielen",
          text: "And now Tapsi wants to play – with Mama, on the rug.",
          place: "wohnzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Soft afternoon light; Tapsi in pyjamas kneels on the round rug and pulls Mama by the paw to come and play, laughing; Mama laughs and sits down on the rug.",
        },
      ],
    },
  ],
};
