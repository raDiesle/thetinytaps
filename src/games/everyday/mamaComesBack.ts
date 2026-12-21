import type { EverydayStory } from "./stories";

// „Mama Comes Back“ (idea U-05, 7 December 2026): Mama Fox goes out for the evening and Lena babysits. Lena first comes
// to play while Mama stays (meeting a babysitter together first), Mama never slips away secretly: she says Tapsi's sad
// feeling out loud, and their goodbye is short and always the same – a kiss on the nose, a big hug, a wave at the window
// – with the return said in a child's time („When you're asleep I come home, and in the morning I'm there“). Tapsi holds
// Mama's scarf, eats and reads with Lena, and in the morning Mama wakes Tapsi, keeping her promise. Written English
// first (root CLAUDE.md), translated into every app language (`<language>.ts`). Tapsi and the fox family are the ones of
// the chapter books, at home in their living room and room (`pictures.ts`); Lena is a young bear woman.
//
// Made long on 21 December 2026 (user request: every everyday story about thirty pages), keeping every page it had and
// its one trouble, Mama going out. Mama tells Tapsi the day before, Tapsi asks Lena where Mama is, and in the morning
// gives the scarf back. A week later the goodbye is much harder – Tapsi cries and holds on –, Mama says it out loud and
// keeps to their goodbye all the same; in the night Tapsi wakes while Mama is still out, Lena sits by the bed, Tapsi
// breathes with the scarf, and Mama comes home. The next time Tapsi starts the goodbye and says Mama's promise as
// Tapsi's own sentence. Only the living room and Tapsi's room, the night lit by the small lamp.

/** „Mama Comes Back“: from Lena's first visit, past Mama's goodbye and an evening with Lena, to Mama waking Tapsi. */
export const MAMA_COMES_BACK: EverydayStory = {
  id: "wiederkommen",
  emoji: "🧣",
  sort: "abschied",
  cover: "winken",
  long: true,
  chapters: [
    {
      id: "lena",
      title: "Meeting the babysitter",
      pages: [
        {
          id: "kommt",
          text: "Today Lena comes to play. Lena is the babysitter, and Mama stays right there.",
          place: "wohnzimmer",
          cast: ["tapsi", "mama", "lena"],
          picture:
            "Lena sits on the round rug and waves hello to Tapsi with a friendly smile; Tapsi stands close beside Mama, holding on to Mama's leg and peeking at Lena, shy but curious; Mama stands calm and smiling.",
        },
        {
          id: "spielen",
          text: "Tapsi shows Lena the blocks. They build a tower together, and Mama is close by.",
          place: "wohnzimmer",
          cast: ["tapsi", "mama", "lena"],
          picture:
            "Tapsi and Lena sit on the round rug and build a tower of colourful wooden blocks together, Tapsi laughing; Mama sits on the green sofa close behind them with a cup of tea and smiles.",
        },
        {
          id: "tschuess",
          text: "Then Lena goes home. “See you soon, Tapsi!” Tapsi waves goodbye.",
          place: "wohnzimmer",
          cast: ["tapsi", "mama", "lena"],
          picture:
            "Lena stands by the living-room doorway, about to leave, and waves to Tapsi with a warm smile; Tapsi sits on Mama's arm and waves back, happy; the block tower still stands on the round rug.",
        },
        {
          id: "ankuendigen",
          text: "Mama says: “Tomorrow evening I'm going out. Then Lena stays with you.”",
          place: "wohnzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Mama sits on the green sofa with Tapsi on her lap and tells Tapsi something gently and honestly; Tapsi listens and looks up at her, a little unsure; daylight comes in through the window.",
        },
      ],
    },
    {
      id: "abschied",
      title: "Saying goodbye",
      pages: [
        {
          id: "mantel",
          text: "In the evening Mama puts on her coat. Tapsi's ears droop. “Don't go!”",
          place: "wohnzimmer",
          cast: ["tapsi", "mama", "lena"],
          picture:
            "In the evening with the lamp lit, Mama, now wearing her red coat over the yellow sweater, buttons it up; Tapsi in pyjamas stands in front of her with drooping ears and a sad face, reaching up to her; Lena sits on the rug in the background, waiting kindly.",
        },
        {
          id: "traurig",
          text: "Mama kneels down. “You're sad that I'm going. That's okay.”",
          place: "wohnzimmer",
          cast: ["tapsi", "mama", "lena"],
          picture:
            "Mama in her red coat kneels so her eyes are at Tapsi's height and holds both of Tapsi's paws, her face warm and understanding; Tapsi in pyjamas looks at her, sad, eyes a little wet; Lena sits on the rug in the background.",
        },
        {
          id: "kuss",
          text: "Then their goodbye, the same as always: a kiss on the nose and one big hug.",
          place: "wohnzimmer",
          cast: ["tapsi", "mama", "lena"],
          picture:
            "Mama in her red coat gives Tapsi in pyjamas a kiss on the nose, and they hug tight, Tapsi's eyes closed; Lena sits on the rug in the background, smiling softly.",
        },
        {
          id: "versprechen",
          text: "“When you're asleep, I come home. And in the morning I'm there.”",
          place: "wohnzimmer",
          cast: ["tapsi", "mama", "lena"],
          picture:
            "Mama in her red coat, still kneeling, lays her soft red scarf with white dots round Tapsi's shoulders and says something with a promising smile; Tapsi in pyjamas holds the scarf with both paws; Lena sits on the rug in the background.",
        },
        {
          id: "winken",
          text: "Tapsi waves at the window. Mama waves back, and then she is gone.",
          place: "wohnzimmer",
          cast: ["tapsi", "lena"],
          picture:
            "Tapsi in pyjamas stands at the window, holding Mama's red scarf with white dots in one paw and waving with the other, sad but brave; Lena kneels beside Tapsi with one arm round Tapsi and waves too; outside the window it is dusk, and nobody else is in the room.",
        },
      ],
    },
    {
      id: "abend",
      title: "An evening with Lena",
      pages: [
        {
          id: "halstuch",
          text: "Tapsi cuddles Mama's scarf. It smells like Mama.",
          place: "wohnzimmer",
          cast: ["tapsi", "lena"],
          picture:
            "Tapsi in pyjamas sits curled up in the big mustard-yellow armchair and holds Mama's red scarf with white dots against the nose, eyes closed, comforted; Lena sits on the arm of the armchair and smiles gently.",
        },
        {
          id: "essen",
          text: "Lena and Tapsi eat bread and cucumber together. Crunch!",
          place: "wohnzimmer",
          cast: ["tapsi", "lena"],
          picture:
            "Tapsi in pyjamas and Lena sit at a small low table in front of the green sofa with a plate of bread and cucumber slices, Tapsi biting into a cucumber slice and laughing, Mama's red scarf with white dots lying over Tapsi's shoulder; Lena laughs too.",
        },
        {
          id: "wo",
          text: "“Where is Mama now?” asks Tapsi. Lena says: “Out. She comes back when you're asleep.”",
          place: "wohnzimmer",
          cast: ["tapsi", "lena"],
          picture:
            "Evening, the lamp lit. Tapsi in pyjamas sits on the green sofa beside Lena, Mama's red scarf with white dots round the shoulders, and asks Lena something with a questioning face; Lena answers calmly with a kind smile.",
        },
        {
          id: "lesen",
          text: "In bed Lena reads a story, and Tapsi falls asleep with the scarf.",
          place: "kinderzimmer",
          cast: ["tapsi", "lena"],
          picture:
            "At night with the small lamp on the night table lit, Tapsi in pyjamas lies in the bed under the blue blanket, asleep, holding Mama's red scarf with white dots and the plush bunny; Lena sits on a small chair beside the bed with an open picture book on her lap and smiles.",
        },
      ],
    },
    {
      id: "morgen",
      title: "Mama is there",
      pages: [
        {
          id: "wecken",
          text: "In the morning Mama wakes Tapsi. “I came back, just as I said.”",
          place: "kinderzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "In the bright morning Mama, in her yellow sweater without a coat, sits on the edge of the bed and strokes Tapsi's head; Tapsi in pyjamas sits up and hugs her with a big happy smile, Mama's red scarf with white dots and the plush bunny on the blanket.",
        },
        {
          id: "erzaehlen",
          text: "Tapsi tells Mama all about it: the cucumber, the story and the scarf.",
          place: "kinderzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "In the bright morning Tapsi in pyjamas sits on the bed and tells Mama something excitedly with both paws wide; Mama in her yellow sweater sits on the edge of the bed and listens, smiling; Mama's red scarf with white dots and the plush bunny lie on the blanket.",
        },
        {
          id: "zurueck",
          text: "Tapsi gives Mama her scarf back. “I looked after it.” Mama smiles: “Thank you.”",
          place: "kinderzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "In the bright morning Tapsi in pyjamas holds out Mama's red scarf with white dots to Mama with both paws, proud; Mama in her yellow sweater, sitting on the edge of the bed, takes it and smiles warmly.",
        },
      ],
    },
    {
      id: "nochmal",
      title: "A hard goodbye",
      pages: [
        {
          id: "wieder",
          text: "A week later Lena comes again. In the evening Mama puts on her red coat.",
          place: "wohnzimmer",
          cast: ["tapsi", "mama", "lena"],
          picture:
            "Evening, the lamp lit. Mama, wearing her red coat over the yellow sweater, buttons it up by the door; Tapsi in pyjamas stands in the middle of the room and stares at the coat with wide eyes; Lena sits on the round rug in the background.",
        },
        {
          id: "nein",
          text: "This time Tapsi cries hard and holds on to Mama. “Stay here! Don't go!”",
          place: "wohnzimmer",
          cast: ["tapsi", "mama", "lena"],
          picture:
            "Tapsi in pyjamas clings with both arms to Mama's leg and cries hard with big tears; Mama in her red coat stands still and lays both paws on Tapsi's back; Lena waits on the round rug in the background, calm.",
        },
        {
          id: "bleib",
          text: "Mama holds Tapsi tight. “You want me to stay. I know. It's hard.”",
          place: "wohnzimmer",
          cast: ["tapsi", "mama", "lena"],
          picture:
            "Mama in her red coat kneels on the floor and holds Tapsi in pyjamas close in her arms; Tapsi still cries against her shoulder; Mama's face is calm and loving; Lena sits on the round rug in the background.",
        },
        {
          id: "abschied2",
          text: "Then their goodbye, the same as always: a kiss on the nose, one big hug, the scarf.",
          place: "wohnzimmer",
          cast: ["tapsi", "mama", "lena"],
          picture:
            "Mama in her red coat, kneeling, gives Tapsi in pyjamas a kiss on the nose and lays her red scarf with white dots round Tapsi's shoulders; Tapsi sniffs, eyes still wet; Lena sits on the round rug in the background.",
        },
        {
          id: "lenahaelt",
          text: "Lena holds Tapsi at the window, and they wave. Tapsi still cries a little.",
          place: "wohnzimmer",
          cast: ["tapsi", "lena"],
          picture:
            "Lena holds Tapsi in pyjamas on her arm at the window, and both wave; Tapsi has a few tears on the cheeks and holds Mama's red scarf with white dots; outside it is dusk, and nobody else is in the room.",
        },
      ],
    },
    {
      id: "nacht",
      title: "Awake in the night",
      pages: [
        {
          id: "aufwachen",
          text: "In the night Tapsi wakes up. “Mama?” But Mama isn't home yet.",
          place: "kinderzimmer",
          cast: ["tapsi"],
          picture:
            "At night with the small lamp on the night table lit, Tapsi in pyjamas sits up in the bed under the blue blanket, eyes wide, calling out, Mama's red scarf with white dots in one paw; the room is otherwise empty.",
        },
        {
          id: "lenakommt",
          text: "Lena comes and sits by the bed. “Mama is still out. She's coming back soon.”",
          place: "kinderzimmer",
          cast: ["tapsi", "lena"],
          picture:
            "At night with the small lamp lit, Lena sits on the edge of the bed and strokes Tapsi's arm; Tapsi in pyjamas sits under the blue blanket and listens, sad, holding Mama's red scarf with white dots.",
        },
        {
          id: "riechen",
          text: "Tapsi sniffs the scarf. It smells like Mama. Breathe in, breathe out.",
          place: "kinderzimmer",
          cast: ["tapsi", "lena"],
          picture:
            "At night with the small lamp lit, Tapsi in pyjamas lies under the blue blanket and holds Mama's red scarf with white dots to the nose, breathing slowly, eyes half closed; Lena sits on a small chair beside the bed.",
        },
        {
          id: "tuer",
          text: "Then the door opens softly. Mama is home, still in her red coat.",
          place: "kinderzimmer",
          cast: ["tapsi", "mama", "lena"],
          picture:
            "At night with the small lamp lit, Mama, wearing her red coat, steps quietly through the open bedroom door; Tapsi in pyjamas sits up in bed with a big relieved smile and reaches out to her; Lena gets up from the small chair beside the bed, smiling.",
        },
        {
          id: "einschlafen",
          text: "“You came back,” Tapsi whispers, and falls asleep holding Mama's paw.",
          place: "kinderzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "At night with the small lamp lit, Tapsi in pyjamas lies under the blue blanket, falling asleep, Mama's red scarf with white dots under the cheek; Mama, wearing her red coat, sits on the edge of the bed and holds Tapsi's paw, smiling softly.",
        },
      ],
    },
    {
      id: "selbst",
      title: "Tapsi knows the way",
      pages: [
        {
          id: "weiss",
          text: "Next time Lena comes, Tapsi already knows: Mama goes out, and Mama comes back.",
          place: "wohnzimmer",
          cast: ["tapsi", "mama", "lena"],
          picture:
            "Evening, the lamp lit. Lena comes into the living room and waves; Tapsi in pyjamas runs to meet her with a calm smile; Mama in her yellow sweater stands by the green sofa and smiles.",
        },
        {
          id: "zuerst",
          text: "When Mama puts on her coat, Tapsi says: “First the kiss on the nose!”",
          place: "wohnzimmer",
          cast: ["tapsi", "mama", "lena"],
          picture:
            "Mama, wearing her red coat over the yellow sweater, has just buttoned it up; Tapsi in pyjamas stands in front of her and points at Tapsi's own nose, eager; Lena sits on the round rug in the background and smiles.",
        },
        {
          id: "umarmung",
          text: "A kiss on the nose, one big hug. Tapsi is a little sad, and that's okay.",
          place: "wohnzimmer",
          cast: ["tapsi", "mama", "lena"],
          picture:
            "Mama in her red coat kneels and hugs Tapsi in pyjamas tight; Tapsi's face is a little sad but calm, eyes closed; Lena sits on the round rug in the background, smiling softly.",
        },
        {
          id: "sagt",
          text: "Tapsi says it this time: “When I'm asleep, you come home. And in the morning you're there.”",
          place: "wohnzimmer",
          cast: ["tapsi", "mama", "lena"],
          picture:
            "Tapsi in pyjamas, Mama's red scarf with white dots round the shoulders, says something to Mama with a serious, proud face; Mama in her red coat, still kneeling, listens and nods with shining eyes; Lena sits on the round rug in the background.",
        },
        {
          id: "turm",
          text: "Tapsi waves at the window with Lena. Then they build a tower together.",
          place: "wohnzimmer",
          cast: ["tapsi", "lena"],
          picture:
            "Evening, the lamp lit. Tapsi in pyjamas and Lena sit on the round rug and build a tower of colourful wooden blocks together, Mama's red scarf with white dots over Tapsi's shoulder; Tapsi smiles; nobody else is in the room.",
        },
      ],
    },
  ],
};
