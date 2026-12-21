import type { EverydayStory } from "./stories";

// „Where Is Bunny?“ (idea U-40, 8 December 2026): at bedtime Tapsi's plush bunny, there in so many stories, is missing.
// Mama and Papa take the sorrow seriously and search with Tapsi, but the bunny isn't there; Tapsi falls asleep with
// Mama's soft scarf (from „Mama Comes Back“). In the morning they go back to the bakery where they were yesterday – and
// the baker has kept the bunny on the shelf. A cuddly toy is a real comfort, losing it a real sorrow: search together,
// comfort, something for the night. Scene C-13 shows the moment, this story the way to finding it again. Written English
// first (root CLAUDE.md), translated into every app language. Tapsi's room and living room, and a bakery of its own.
//
// Made long on 21 December 2026 (user request: every read-aloud story about thirty pages), keeping every page it had.
// First how the bunny belongs to Tapsi's days – in the garden, its floppy ears stroked when Tapsi is tired, on a walk in
// the park – and Papa's „Let's look back“ before they leave the bench: the step of Tapsi's own. Then the old night of
// searching and the bakery. Afterwards Tapsi holds the bunny tight all day, still frightened; Mama names the scare,
// Tapsi sees that at the bakery they forgot to look back, and they practice it. On the next visit to the bakery Tapsi
// sets the bunny on the counter – and at the door looks back and finds it. At last Bruno loses his teddy at the
// playground, and Tapsi, who knows how that feels, helps: „Let's look back! Where did you play?“ – the sandbox.

/** „Where Is Bunny?“: the bunny lost and found again at the bakery, then Tapsi looks back – and helps Bruno find his teddy. */
export const LOST_BUNNY: EverydayStory = {
  id: "hase",
  emoji: "🐰",
  sort: "alltag",
  cover: "regal",
  long: true,
  chapters: [
    {
      id: "zusammen",
      title: "Tapsi and the bunny",
      pages: [
        {
          id: "garten",
          text: "Tapsi's bunny comes along everywhere – even into the garden to smell the flowers.",
          place: "garten",
          cast: ["tapsi", "mama"],
          picture:
            "Morning sun; Tapsi kneels at the flower bed and holds the plush bunny's nose up to a flower as if it were smelling it, laughing; Mama stands on the lawn and smiles.",
        },
        {
          id: "ohren",
          text: "When Tapsi is tired, Tapsi strokes the bunny's soft floppy ears, very slowly.",
          place: "garten",
          cast: ["tapsi", "mama"],
          picture:
            "In the shade of the round tree Tapsi sits on the lawn leaning against Mama and slowly strokes the long floppy ears of the plush bunny with sleepy eyes; Mama sits beside Tapsi with an arm round Tapsi.",
        },
        {
          id: "park",
          text: "On a walk in the park the bunny rides along in Tapsi's arms and looks at everything.",
          place: "park",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Daylight; Tapsi walks along the gravel path through the meadow and holds the plush bunny up high to look at the pond far at the back; Papa walks beside Tapsi and smiles.",
        },
        {
          id: "bank",
          text: "Before they go home, Papa says: “Let's look back.” Nothing is left on the bench.",
          place: "park",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Tapsi, the plush bunny in one arm, and Papa stand beside the wooden bench at the front of the path and look back at it together, Tapsi pointing; the bench is empty, nothing lies on it.",
        },
      ],
    },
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
    {
      id: "festhalten",
      title: "Holding on tight",
      pages: [
        {
          id: "tagsueber",
          text: "At home Tapsi holds the bunny tight all day long. “You must never get lost again!”",
          place: "wohnzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Daylight; Tapsi sits in the mustard-yellow armchair and hugs the plush bunny very tightly with both arms and a serious, worried face; Mama sits on the green sofa and looks over gently.",
        },
        {
          id: "angst",
          text: "Mama sits down beside Tapsi. “You got a big scare. The bunny was gone a whole night.”",
          place: "wohnzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Daylight; Mama sits on the broad armrest of the mustard-yellow armchair and puts an arm round Tapsi; Tapsi leans against her, still holding the plush bunny tight.",
        },
        {
          id: "vergessen",
          text: "Tapsi says: “At the bakery we forgot to look back.” – “Yes. That can happen to anyone.”",
          place: "wohnzimmer",
          cast: ["tapsi", "mama"],
          picture: "Daylight; Tapsi in the mustard-yellow armchair looks up at Mama and explains, the plush bunny in the lap; Mama on the armrest nods kindly.",
        },
        {
          id: "ueben",
          text: "So they practice: get up, turn around, look back. “Bunny?” – “Here!”",
          place: "wohnzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Daylight; Tapsi has got up from the armchair and turns round to look back at the empty seat, laughing, the plush bunny held up in one paw; Mama stands beside Tapsi and turns round too, playing along.",
        },
        {
          id: "broetchen",
          text: "On Saturday they go to the bakery again. Tapsi sets the bunny on the counter and gets a round bun.",
          place: "baeckerei",
          cast: ["tapsi", "mama", "baecker"],
          picture:
            "The baker hands Tapsi a round bun over the counter; Tapsi has set the plush bunny down on the counter to take the bun with both paws; Mama stands beside Tapsi and smiles.",
        },
        {
          id: "tuer",
          text: "At the door Tapsi stops and looks back. Oh – the bunny is still on the counter!",
          place: "baeckerei",
          cast: ["tapsi", "mama", "baecker"],
          picture:
            "At the shop door Mama holds the door open; Tapsi, the round bun in one paw, has stopped and turned round and looks back with wide eyes at the plush bunny sitting on the counter; the baker stands behind the counter.",
        },
        {
          id: "zurueck",
          text: "Tapsi runs back and picks the bunny up. “Here!” The baker smiles: “Good thing you looked back!”",
          place: "baeckerei",
          cast: ["tapsi", "mama", "baecker"],
          picture:
            "Tapsi stands at the counter hugging the plush bunny and the round bun together, beaming; the baker leans over the counter and smiles; Mama smiles by the door.",
        },
      ],
    },
    {
      id: "teddy",
      title: "Bruno's teddy",
      pages: [
        {
          id: "spielplatz",
          text: "At the playground Bruno is crying. “My teddy is gone!”",
          place: "spielplatz",
          cast: ["tapsi", "bruno", "mama", "papa"],
          picture:
            "Daylight; Bruno stands by the wooden bench crying with big tears, both arms empty; Papa Bear crouches beside him; Tapsi, the plush bunny in one arm, and Mama come along the path and look over.",
        },
        {
          id: "wissen",
          text: "Tapsi knows how that feels. “You miss your teddy. Let's look together.”",
          place: "spielplatz",
          cast: ["tapsi", "bruno", "mama", "papa"],
          picture:
            "Tapsi stands in front of Bruno and holds his paw with a kind, serious face, the plush bunny in the other arm; Bruno sniffs; Mama and Papa Bear stand close by.",
        },
        {
          id: "rutsche",
          text: "They look under the slide and behind the bench. Nothing there.",
          place: "spielplatz",
          cast: ["tapsi", "bruno", "mama", "papa"],
          picture:
            "Papa Bear bends down and looks under the red slide; Tapsi, the plush bunny in one arm, and Bruno look behind the wooden bench; Mama looks by the swing frame; nothing lies there but grass.",
        },
        {
          id: "idee",
          text: "Then Tapsi has an idea: “Let's look back! Where did you play?” – “In the sandbox!”",
          place: "spielplatz",
          cast: ["tapsi", "bruno", "mama", "papa"],
          picture:
            "Tapsi, the plush bunny in one arm, points back across the playground with a bright face; Bruno turns round and looks back at the sandpit; Mama and Papa Bear turn to look too.",
        },
        {
          id: "sand",
          text: "And there in the sandbox sits Bruno's teddy, all sandy!",
          place: "spielplatz",
          cast: ["tapsi", "bruno", "mama", "papa"],
          picture:
            "Bruno's teddy sits half buried in the sand of the sandpit; Bruno runs towards it with his arms out and a big happy gasp; Tapsi runs beside him, the plush bunny in one arm, laughing; Mama and Papa Bear follow.",
        },
        {
          id: "umarmen",
          text: "Bruno hugs his teddy tight. Tapsi hugs the bunny too. “Now everyone's here!”",
          place: "spielplatz",
          cast: ["tapsi", "bruno", "mama", "papa"],
          picture:
            "Bruno kneels at the edge of the sandpit and hugs his sandy teddy with closed eyes; Tapsi stands beside him and hugs the plush bunny too; both are smiling; Mama and Papa Bear smile behind them.",
        },
        {
          id: "heim",
          text: "Before going home Bruno and Tapsi look back together. Nothing is left behind!",
          place: "spielplatz",
          cast: ["tapsi", "bruno", "mama", "papa"],
          picture:
            "Seen from behind, at the edge of the playground: Bruno with his teddy and Tapsi with the plush bunny stand in front on the path with their backs to us and look together into the picture at the empty sandpit and the empty bench, their heads turned to each other a little, laughing – nothing lies there any more; Mama and Papa Bear wait further along the path, smiling.",
        },
        {
          id: "gutenacht",
          text: "At bedtime Tapsi strokes the bunny's floppy ears. “Good night, Bunny. You're here.”",
          place: "kinderzimmer",
          cast: ["tapsi"],
          picture:
            "Night; the night light glows softly; Tapsi in pyjamas lies in bed under the blue blanket and slowly strokes the long floppy ears of the plush bunny, smiling sleepily.",
        },
      ],
    },
  ],
};
