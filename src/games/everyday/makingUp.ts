import type { EverydayStory } from "./stories";

// „Friends Again“ (idea U-22, 8 December 2026): Tapsi and Bruno build a sandcastle, both want the red spade, Bruno
// pushes, the castle falls over and both cry. First a little distance: each sits with their own grown-up and breathes.
// Then Tapsi says what Tapsi wanted („I wanted to dig too.“), Bruno fetches his bucket, and now one digs and one fills;
// they build the castle again, bigger than before, and Bruno brings a shell for its top. Nobody looks for who is to
// blame, calm down first, then let both say what they wanted; making up comes from the child, never a „Say sorry!“ on
// command (P-13). Written English first (root CLAUDE.md), translated into every app language (`<language>.ts`). Every
// page is in the sandpit of the park playground (`pictures.ts`), with Mama Fox and Papa Bear on the bench.
//
// Made long on 21 December 2026 (user request: everyday stories of about thirty pages), keeping every page it had. At
// bedtime Tapsi tells Papa Fox what helped (first breathe, then say what you wanted) and practises it with the plush
// bunny. A few rainy days later both want to drive Tapsi's wooden toy train and the quarrel is back, harder („You're not my
// friend anymore!“); Mama Fox names that both are cross, they breathe, both say what they wanted and Tapsi finds a way
// to play together. At the Kita Bruno treads on Tapsi's sand cake by mistake, and this time Tapsi stops before pushing,
// breathes as practised and finds the words alone; Mia the teacher (Kita-Start) only sees it.

/** „Friends Again“: from one red spade for two, past the fallen castle and breathing, to a bigger castle together. */
export const MAKING_UP: EverydayStory = {
  id: "wiedergut",
  emoji: "🏰",
  sort: "wut",
  cover: "kaputt",
  long: true,
  chapters: [
    {
      id: "burg",
      title: "A sandcastle",
      pages: [
        {
          id: "bauen",
          text: "Tapsi and Bruno build a sandcastle together. It's getting bigger and bigger!",
          place: "spielplatz",
          cast: ["tapsi", "bruno", "mama", "papa"],
          picture:
            "Tapsi and Bruno kneel in the sandpit on either side of a small sandcastle and pat it with their paws, the red spade lying in the sand between them; Mama Fox and Papa Bear sit side by side on the wooden bench at the back and watch, relaxed.",
        },
        {
          id: "schaufel",
          text: "Both want the red spade at the same time. “Mine!” – “No, mine!”",
          place: "spielplatz",
          cast: ["tapsi", "bruno", "mama", "papa"],
          picture:
            "In the sandpit Tapsi and Bruno kneel on either side of the small sandcastle and both pull hard at the one red spade, each holding one end of it with both paws, their faces cross; it is the only spade in the whole picture, no other spade lies in the sand; Mama Fox and Papa Bear on the bench at the back look up.",
        },
      ],
    },
    {
      id: "streit",
      title: "The castle falls",
      pages: [
        {
          id: "schubsen",
          text: "Bruno pushes. Tapsi tumbles – right into the castle.",
          place: "spielplatz",
          cast: ["tapsi", "bruno", "mama", "papa"],
          picture:
            "The very moment of the push, the biggest thing in the picture: in the sandpit Bruno, up on his knees with the red spade in one paw, pushes Tapsi away from the side with his other paw flat against Tapsi's shoulder, his arm stretched out, his face cross; Tapsi tips over sideways, arms flung up, mouth open in surprise, and lands bottom first right on the sandcastle beside Tapsi, which breaks apart under Tapsi in a spray of sand; nobody is hurt; Mama Fox and Papa Bear jump up from the bench at the back, startled.",
        },
        {
          id: "kaputt",
          text: "The castle is broken. Now Tapsi is crying, and Bruno is crying too.",
          place: "spielplatz",
          cast: ["tapsi", "bruno", "mama", "papa"],
          picture:
            "The sandcastle lies flattened in the sandpit; Tapsi sits beside it crying, Bruno stands nearby crying too, the red spade dropped in the sand; Mama Fox and Papa Bear come over from the bench, calm and kind.",
        },
      ],
    },
    {
      id: "ruhig",
      title: "First, calm down",
      pages: [
        {
          id: "abstand",
          text: "Tapsi sits with Mama, Bruno with Papa. Everyone takes a little break.",
          place: "spielplatz",
          cast: ["tapsi", "bruno", "mama", "papa"],
          picture:
            "A little apart from each other, each pair at its own place of the playground: Mama Fox sits on the wooden bench at the back with Tapsi on her lap, Tapsi leaning against her; Papa Bear sits on the grass in front of the slide with Bruno on his lap, Bruno leaning against him; plain empty grass between the two pairs, and nobody sits on the sandpit's wooden edge. Both children still look sad, the grown-ups hold them calmly. In the one sandpit lie only the flat broken heap of the sandcastle and the red spade.",
        },
        {
          id: "atmen",
          text: "They breathe in deep and slowly out. Bit by bit it gets calmer.",
          place: "spielplatz",
          cast: ["tapsi", "bruno", "mama", "papa"],
          picture:
            "Everyone exactly where they sat on the page before, still apart: Mama Fox on the wooden bench at the back with Tapsi on her lap, Papa Bear on the grass in front of the slide with Bruno on his lap. Tapsi and Bruno both breathe out slowly with round cheeks and closed eyes, the grown-ups breathing along with them; the faces are calmer now. The flat broken heap of sand and the red spade still lie in the sandpit.",
        },
      ],
    },
    {
      id: "wiedergut",
      title: "Making up",
      pages: [
        {
          id: "sagen",
          text: "Tapsi says: “I wanted to dig too.” Bruno nods: “Me too.”",
          place: "spielplatz",
          cast: ["tapsi", "bruno", "mama", "papa"],
          picture:
            "Back in the sandpit, beside the flat broken heap of the old sandcastle – not built again yet –, Tapsi and Bruno stand facing each other and look at each other openly; Tapsi talks with a little gesture of the paws, Bruno nods; the red spade lies in the sand between them; Mama Fox and Papa Bear kneel on both knees on the grass right behind the sandpit, their lower legs lying flat on the grass, upright and listening; the one bench at the back stays empty, and there is no other seat.",
        },
        {
          id: "eimer",
          text: "Bruno fetches his bucket. Now Tapsi digs, and Bruno fills.",
          place: "spielplatz",
          cast: ["tapsi", "bruno", "mama", "papa"],
          picture:
            "In the sandpit beside the flat heap of the old sandcastle, each with a job of their own: Tapsi digs with the red spade, lifting a spadeful of sand out of a small hole; Bruno kneels next to Tapsi with his red bucket and fills it, scooping the dug sand into it with both paws. The red spade is in Tapsi's paw and is the only spade; both are busy and friendly again; Mama Fox and Papa Bear sit back on the bench and smile.",
        },
        {
          id: "neu",
          text: "Together they build the castle again – even bigger than before!",
          place: "spielplatz",
          cast: ["tapsi", "bruno", "mama", "papa"],
          picture:
            "Tapsi and Bruno kneel on either side of a new sandcastle, much bigger than the first, with two towers, and pat its walls together, laughing; Mama Fox and Papa Bear on the bench at the back look on happily.",
        },
        {
          id: "muschel",
          text: "Bruno brings a little shell for the top. “For our castle!”",
          place: "spielplatz",
          cast: ["tapsi", "bruno", "mama", "papa"],
          picture:
            "Bruno sets a small white seashell on top of the big sandcastle's highest tower while Tapsi claps and laughs beside him; Mama Fox and Papa Bear on the bench at the back smile at each other.",
        },
        {
          id: "tschuess",
          text: "Time to go home. “Bye-bye, Bruno! Tomorrow we'll build again!”",
          place: "spielplatz",
          cast: ["tapsi", "bruno", "mama", "papa"],
          picture:
            "Late-afternoon light. On the path at the back of the playground Tapsi holds Mama Fox's paw and waves back, and Bruno holds Papa Bear's paw and waves too, both smiling; the big sandcastle with the white seashell on top stands in the one sandpit, the red spade lying beside it.",
        },
      ],
    },
    {
      id: "abend",
      title: "What helped?",
      pages: [
        {
          id: "abend",
          text: "At bedtime Tapsi tells Papa: “Bruno pushed me, and our castle broke.”",
          place: "kinderzimmer",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Evening, the small lamp on the night table glowing warm and a dark-blue sky in the window. Tapsi in pyjamas sits in the bed under the blue blanket and tells Papa something with a serious face; Papa sits on the edge of the bed and listens.",
        },
        {
          id: "geholfen",
          text: "Papa asks: “What helped?” Tapsi thinks. “First we breathed. Then I said what I wanted.”",
          place: "kinderzimmer",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Evening lamp light. Tapsi in pyjamas sits in the bed, one finger at the chin, thinking hard; Papa sits on the edge of the bed and looks at Tapsi warmly, a little smile on his face.",
        },
        {
          id: "ueben",
          text: "Tapsi shows the bunny: breathe in deep, slowly out. “And now say what you want!”",
          place: "kinderzimmer",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Evening lamp light. Tapsi in pyjamas holds the light-grey plush bunny up in front of Tapsi's face and breathes out slowly with round cheeks, showing it how; Papa on the edge of the bed breathes along and laughs softly.",
        },
        {
          id: "schlafen",
          text: "Then Tapsi snuggles down with the bunny. Tomorrow is another day to play.",
          place: "kinderzimmer",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Evening lamp light. Tapsi in pyjamas lies in the bed under the blue blanket, eyes closed, the light-grey plush bunny in Tapsi's arms; Papa bends over the bed and tucks the blanket in gently.",
        },
      ],
    },
    {
      id: "regen",
      title: "Not my friend anymore!",
      pages: [
        {
          id: "regen",
          text: "A few days later it rains. Bruno comes to play at Tapsi's house.",
          place: "wohnzimmer",
          cast: ["tapsi", "bruno", "mama"],
          picture:
            "A grey rainy day, raindrops running down the window. Tapsi and Bruno sit on the round rug and play with a small red wooden toy train with two carriages, Tapsi pushing it, Bruno watching; Mama Fox sits in the big mustard-yellow armchair and smiles.",
        },
        {
          id: "zug",
          text: "Both want to drive the train. Bruno pulls – and the carriages come off. “Mine!”",
          place: "wohnzimmer",
          cast: ["tapsi", "bruno", "mama"],
          picture:
            "Raindrops on the window. On the round rug Bruno pulls the small red wooden engine away from Tapsi and holds it tight against his tummy, his face cross; its two carriages have come off and lie on the rug in front of Tapsi, who reaches after the engine, mouth open in surprise; Mama Fox in the mustard-yellow armchair looks up.",
        },
        {
          id: "nichtfreund",
          text: "Tapsi shouts: “Give it back! You're not my friend anymore!”",
          place: "wohnzimmer",
          cast: ["tapsi", "bruno", "mama"],
          picture:
            "Raindrops on the window. Tapsi stands on the round rug, fists balled, shouting at Bruno with a very cross face; Bruno holds the small red wooden engine and looks hurt and cross too; Mama Fox gets up from the mustard-yellow armchair.",
        },
        {
          id: "traenen",
          text: "Now both are crying. The engine lies here, the carriages there, and nobody plays.",
          place: "wohnzimmer",
          cast: ["tapsi", "bruno", "mama"],
          picture:
            "Raindrops on the window. Tapsi and Bruno sit apart on the round rug, both crying, turned away from each other; the small red wooden engine lies on the rug on one side, its two carriages on the other; Mama Fox comes over to them, calm and kind.",
        },
        {
          id: "knien",
          text: "Mama kneels down between them. “You're both very cross. Let's breathe first.”",
          place: "wohnzimmer",
          cast: ["tapsi", "bruno", "mama"],
          picture:
            "Raindrops on the window. Mama Fox kneels on the round rug between Tapsi and Bruno and lays one paw gently on each child's back; both children still look sad, the small red wooden engine and its two carriages lie apart in front of them.",
        },
      ],
    },
    {
      id: "woerter",
      title: "Finding the words",
      pages: [
        {
          id: "luft",
          text: "Tapsi remembers: breathe in deep, slowly out. Bruno breathes along.",
          place: "wohnzimmer",
          cast: ["tapsi", "bruno", "mama"],
          picture:
            "Raindrops on the window. On the round rug Tapsi and Bruno both breathe out slowly with round cheeks and closed eyes, Mama Fox kneeling between them and breathing along; their faces are getting calmer.",
        },
        {
          id: "woerter",
          text: "Tapsi says: “I was driving it.” Bruno says: “I wanted to drive it too.”",
          place: "wohnzimmer",
          cast: ["tapsi", "bruno", "mama"],
          picture:
            "Raindrops on the window. Tapsi and Bruno sit facing each other on the round rug and look at each other openly, Tapsi talking with a little gesture of the paws, Bruno nodding; the small red wooden engine and its two carriages lie between them; Mama Fox kneels beside them and listens.",
        },
        {
          id: "idee",
          text: "Then Tapsi has an idea: “You drive the engine, I drive the carriages – then we join them up!”",
          place: "wohnzimmer",
          cast: ["tapsi", "bruno", "mama"],
          picture:
            "On the round rug Tapsi holds the two wooden carriages and points at the small red engine in Bruno's paws with a bright idea face; Bruno looks at the carriages and starts to smile; Mama Fox, back in the mustard-yellow armchair, smiles too.",
        },
        {
          id: "freunde",
          text: "“You are my friend,” says Tapsi. And the long train goes round and round the rug.",
          place: "wohnzimmer",
          cast: ["tapsi", "bruno", "mama"],
          picture:
            "On the round rug Bruno pulls the small red wooden engine and Tapsi pushes the two carriages hooked on behind it, the whole train going round, both laughing; outside the window the rain has stopped; Mama Fox in the mustard-yellow armchair looks on happily.",
        },
      ],
    },
    {
      id: "kita",
      title: "At the Kita",
      pages: [
        {
          id: "kuchen",
          text: "At the Kita Tapsi bakes a sand cake. Bruno runs past – and treads right on it.",
          place: "kita_garten",
          cast: ["tapsi", "bruno", "mia"],
          picture:
            "In the sandpit Tapsi kneels beside a squashed little sand cake with a paw print in it; Bruno, running past, has just stepped on it and looks back over his shoulder; Mia kneels on the grass by the slide, a little way off.",
        },
        {
          id: "heiss",
          text: "Tapsi gets so cross and lifts both paws to push.",
          place: "kita_garten",
          cast: ["tapsi", "bruno", "mia"],
          picture:
            "In the sandpit Tapsi stands up beside the squashed sand cake, very cross, both paws lifted towards Bruno, who stands just outside the sandpit's wooden edge; Mia kneels on the grass by the slide and looks over.",
        },
        {
          id: "stopp",
          text: "But Tapsi stops and breathes, just like with the bunny: in deep, slowly out.",
          place: "kita_garten",
          cast: ["tapsi", "bruno", "mia"],
          picture:
            "In the sandpit Tapsi stands still, paws lowered, and breathes out slowly with round cheeks and closed eyes; Bruno, just outside the sandpit's edge, watches; Mia kneels on the grass by the slide and watches quietly.",
        },
        {
          id: "sagt",
          text: "“I'm cross! That was my cake!” Bruno looks down. “Oh no. I didn't see it.”",
          place: "kita_garten",
          cast: ["tapsi", "bruno", "mia"],
          picture:
            "Tapsi stands in the sandpit and tells Bruno firmly, pointing at the squashed sand cake; Bruno looks down at it with a sorry face, one paw at his mouth; Mia kneels on the grass by the slide and listens.",
        },
        {
          id: "zusammen",
          text: "Then they bake a new cake together, with a green leaf on top.",
          place: "kita_garten",
          cast: ["tapsi", "bruno", "mia"],
          picture:
            "Tapsi and Bruno kneel side by side in the sandpit and pat a new round sand cake into shape, Bruno putting a green leaf on its top, both smiling; Mia kneels on the grass by the slide and smiles.",
        },
        {
          id: "mia",
          text: "Mia smiles: “You two found the words all by yourselves.”",
          place: "kita_garten",
          cast: ["tapsi", "bruno", "mia"],
          picture:
            "Mia kneels on the grass at the sandpit's edge and smiles at Tapsi and Bruno, who show her their new sand cake with the green leaf on top, proud and happy.",
        },
      ],
    },
  ],
};
