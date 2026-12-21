import type { EverydayStory } from "./stories";

// „Waking Up Takes Time“ (idea U-35, 8 December 2026): after the nap Tapsi is grumpy – the sock is wrong, the cup is
// wrong, even Mama is wrong. Mama doesn't hurry or ask; she sits down quietly and waits, Tapsi creeps onto her lap, the
// curtains open a little, there are apple slices and water, and suddenly Tapsi wants to play again. Some children need a
// long time to arrive after sleeping, and hunger and thirst play their part: calm, closeness and a little snack help more
// than questions. A short story, told calmly. Written English first (root CLAUDE.md), translated into every app
// language. Tapsi's room and living room.
//
// Made long on 21 December 2026 (user request: every read-aloud story about thirty pages), keeping every page it had.
// The first nap stays the story's start, and in the evening Tapsi names what helped – „a lap first, then light, then
// apples“: the step of Tapsi's own. Then the same trouble on other days and at other places: waking up cross in the
// stroller on a walk, where Papa stops at a bench and asks „Lap first?“; one hurried morning, where Papa's „Quick!“
// makes everything worse until he stops, says sorry, and Tapsi asks for the lap from under the blanket; after the nap at
// the Kita, where Tapsi tells Mia what helps; and at last Papa wakes up grumpy from his Sunday nap, and Tapsi waits
// beside him and brings the apple slices. Tapsi's room, the living room, the park and the Kita's play room.

/** „Waking Up Takes Time“: from a grumpy waking over a quiet lap to apple slices and play. */
export const WAKING_UP: EverydayStory = {
  id: "aufwachen",
  emoji: "🥱",
  sort: "alltag",
  cover: "schoss",
  long: true,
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
        {
          id: "abend",
          text: "In the evening Tapsi tells Papa: “After sleeping I need a lap first. Then light, then apples!”",
          place: "wohnzimmer",
          cast: ["tapsi", "mama", "papa_fuchs"],
          picture:
            "Evening, warm lamp light; Papa sits in the mustard-yellow armchair and listens with a big smile; Tapsi in pyjamas stands in front of him on the round rug and counts on three fingers, explaining eagerly; Mama sits on the green sofa and smiles.",
        },
      ],
    },
    {
      id: "spaziergang",
      title: "Waking up on a walk",
      pages: [
        {
          id: "wagen",
          text: "On a walk Tapsi falls asleep in the stroller. Papa pushes slowly through the park.",
          place: "park",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Sunny afternoon; Papa pushes the stroller slowly along the gravel path through the meadow; Tapsi sleeps in the stroller in the shade of its sunshade, head to one side, mouth a little open.",
        },
        {
          id: "hell",
          text: "Tapsi wakes up. Too bright! Tapsi kicks and shouts: “No! Out! No, not out!”",
          place: "park",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Bright sun on the gravel path; Tapsi sits in the stroller with tousled fur, squinting against the light, kicking both legs and shouting crossly; Papa has stopped behind the stroller and looks at Tapsi calmly.",
        },
        {
          id: "bank",
          text: "Papa doesn't push on. He sits down on the bench beside the stroller and waits.",
          place: "park",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "The stroller stands beside the park's one wooden bench, at its place in the first reference picture – no second bench anywhere; Papa sits on the bench with his paws resting on his knees and a calm, patient face; Tapsi sits grumpily in the stroller with crossed arms and peeks at him.",
        },
        {
          id: "schossfrage",
          text: "“Lap first?” asks Papa quietly. Tapsi nods and creeps onto Papa's lap.",
          place: "park",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Papa sits on the wooden bench; Tapsi has climbed out of the stroller beside it onto Papa's lap and snuggles against his green sweater with half-closed eyes; Papa holds Tapsi softly.",
        },
        {
          id: "schatten",
          text: "Papa's paw is a little roof against the sun. Tapsi sips water from the beaker.",
          place: "park",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "On the wooden bench Tapsi sits on Papa's lap and drinks from the drinking beaker held in both paws; Papa holds one paw over Tapsi's eyes like a little roof against the sun; the empty stroller stands beside the bench.",
        },
        {
          id: "los",
          text: "Then Tapsi climbs down and runs along the path. “Come on, Papa!”",
          place: "park",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Tapsi runs ahead along the gravel path through the meadow, laughing and looking back over one shoulder; Papa gets up from the bench and pushes the empty stroller after Tapsi, smiling.",
        },
      ],
    },
    {
      id: "eile",
      title: "A morning in a hurry",
      pages: [
        {
          id: "schnell",
          text: "One morning Papa is in a hurry. “Quick, Tapsi, wake up! We have to go!”",
          place: "kinderzimmer",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Bright morning light, the curtains pulled wide open; Papa stands by the bed in a rush, holding out a striped sock; Tapsi in pyjamas has just woken up in bed, squinting against the light with a sleepy, startled face.",
        },
        {
          id: "zuschnell",
          text: "Too fast! Tapsi screams, throws the sock away and cries and cries.",
          place: "kinderzimmer",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Bright morning light; Tapsi in pyjamas sits in bed crying loudly with big tears, one arm flung out, the striped sock lying on the rug; Papa stands by the bed looking taken aback.",
        },
        {
          id: "decke",
          text: "“Hurry up!” says Papa. That only makes it worse. Tapsi hides under the blanket.",
          place: "kinderzimmer",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Bright morning light; in the bed there is only a round hump under the blue blanket where Tapsi hides, just the tip of an orange tail peeking out; Papa stands beside the bed, one paw raised, looking unhappy.",
        },
        {
          id: "entschuldigung",
          text: "Papa stops. He sits down on the bed and breathes out. “I was too fast. I'm sorry.”",
          place: "kinderzimmer",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Papa sits quietly on the edge of the bed, breathing out with his eyes closed for a moment, his paws in his lap; Tapsi is still wholly hidden under the blue blanket beside him, only a round hump, no ear, paw or tail of Tapsi's showing; the morning light is calmer.",
        },
        {
          id: "leise",
          text: "From under the blanket comes a small voice: “Lap first, Papa.”",
          place: "kinderzimmer",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Tapsi in pyjamas peeks out from under the blue blanket with teary eyes and reaches one paw towards Papa; Papa, sitting on the edge of the bed, opens his arms with a warm, gentle face.",
        },
        {
          id: "fruehstueck",
          text: "At breakfast Tapsi munches apple slices on Papa's lap. They're a bit late. That's okay.",
          place: "wohnzimmer",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Soft morning light through the window; Papa sits in the mustard-yellow armchair with Tapsi in pyjamas on his lap; Tapsi munches an apple slice, the plate of apple slices on the broad armrest; both look calm and content.",
        },
      ],
    },
    {
      id: "kitaschlaf",
      title: "After the nap at the Kita",
      pages: [
        {
          id: "kita",
          text: "At the Kita, after the nap, Tapsi sits on the rug with tousled fur and a frown.",
          place: "kita_raum",
          cast: ["tapsi", "mia"],
          picture:
            "Afternoon light in the play room; Tapsi sits on the soft round play rug with tousled fur, rubbing one eye and frowning; Mia stands by the low round table and looks over kindly.",
        },
        {
          id: "weggehen",
          text: "Bruno wants to build. “No! Go away, Bruno!” shouts Tapsi.",
          place: "kita_raum",
          cast: ["tapsi", "bruno", "mia"],
          picture:
            "On the play rug Bruno holds out two wooden blocks to Tapsi with a hopeful face; Tapsi turns away with crossed arms and shouts crossly; Mia stands by the low round table and watches calmly.",
        },
        {
          id: "mia",
          text: "Mia doesn't hurry. She kneels down beside Tapsi and waits.",
          place: "kita_raum",
          cast: ["tapsi", "bruno", "mia"],
          picture:
            "Mia kneels quietly on the play rug beside Tapsi with a patient, gentle face; Tapsi sits grumpily and peeks at her; Bruno builds a little further away on the rug with wooden blocks.",
        },
        {
          id: "sagen",
          text: "Then Tapsi says: “I'm still sleepy. Lap first.” Mia sits down on the little chair.",
          place: "kita_raum",
          cast: ["tapsi", "mia"],
          picture:
            "Mia sits on the small wooden chair at the back wall with Tapsi on her lap; Tapsi snuggles against her teal cardigan with half-closed eyes; Mia holds Tapsi softly and smiles.",
        },
        {
          id: "turm",
          text: "After apple slices and water, Tapsi builds a tower – with Bruno.",
          place: "kita_raum",
          cast: ["tapsi", "bruno", "mia"],
          picture:
            "On the play rug Tapsi and Bruno build a tall tower of wooden blocks together, both laughing; behind them on the low round table stands a small plate with a few apple slices left; Mia sits at the table and smiles.",
        },
      ],
    },
    {
      id: "papaschlaf",
      title: "Papa's nap",
      pages: [
        {
          id: "sofa",
          text: "On Sunday Papa naps on the sofa. Tapsi and Mama play very quietly.",
          place: "wohnzimmer",
          cast: ["tapsi", "mama", "papa_fuchs"],
          picture:
            "Soft afternoon light; Papa lies asleep on the green sofa under the light-green blanket; Tapsi and Mama sit on the round rug and play very quietly with a few wooden blocks, Tapsi holding a finger to the mouth.",
        },
        {
          id: "grummeln",
          text: "Papa wakes up with tousled fur and grumbles: “Mmh… everything is wrong.”",
          place: "wohnzimmer",
          cast: ["tapsi", "mama", "papa_fuchs"],
          picture:
            "Soft afternoon light; Papa sits up on the green sofa with tousled fur, the light-green blanket on his lap, squinting sleepily and grumpily; Tapsi and Mama look up from the round rug.",
        },
        {
          id: "neben",
          text: "Tapsi doesn't hurry Papa. Tapsi sits down quietly next to him and waits.",
          place: "wohnzimmer",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Soft afternoon light; Tapsi sits quietly on the green sofa next to sleepy Papa, paws in the lap, with a patient, gentle face; Papa still blinks grumpily, the light-green blanket on his lap.",
        },
        {
          id: "teller",
          text: "Then Tapsi brings apple slices. “Waking up takes time, Papa.”",
          place: "wohnzimmer",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Soft afternoon light; Tapsi stands in front of the green sofa and holds up the small plate of apple slices to Papa with both paws, smiling; Papa, still sitting with the light-green blanket on his lap, starts to smile.",
        },
        {
          id: "papawach",
          text: "Papa laughs and pulls Tapsi onto his lap. “Now I'm awake too!”",
          place: "wohnzimmer",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Soft afternoon light; Papa sits on the green sofa, wide awake now, laughing, and hugs Tapsi on his lap; Tapsi laughs too; the plate of apple slices stands on the sofa beside them.",
        },
      ],
    },
  ],
};
