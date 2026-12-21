import type { EverydayStory } from "./stories";

// „First You, Then Me“ (idea U-12, 8 December 2026): Bruno and Grandma Bear come to the playground, which has only one
// swing (`ONE_SWING` in `pictures.ts`, drawn alike on every page; a second one tied up over the bar until 21 December
// 2026), and Tapsi is already on it. Bruno wants it now and is sad; Grandma names it („Waiting is hard.“) and offers a
// way he holds in his own paws: Tapsi swings until they count to ten, then it is Bruno's turn. Bruno counts along
// himself, swings, then counts for Tapsi and gives the swing back, and both laugh. Taking turns, never „sharing“ by
// taking a thing away from a child. Written English first (root CLAUDE.md), translated into every app language
// (`<language>.ts`). Every page is at the park playground (`pictures.ts`), the one of U-11 (Tapsi and Bruno in the
// sandpit), kept here to the swing.
//
// Made long on 21 December 2026 (user request: every everyday story some thirty pages), keeping all eleven pages from
// before as they were. The one trouble stays waiting for a turn, widened to other days at the same playground (every
// picture still shows the one swing, `everyday.test.ts`): at the slide both push at the ladder, and Bruno himself says
// „First you, then me!“; then Mo from the daycare is on the swing and knows nothing of counting – Bruno counts alone, Mo
// swings on, and Bruno cries (the hard part), until Grandma helps him ask in words („Can I have a turn after you?“) and
// Mo gives it after five more swings; and at last Bruno is on the swing first and counts to ten for Tapsi himself.
// Taking turns, never taking a thing away from a child.

/** „First You, Then Me“: from one swing for two, past waiting and counting to ten, the slide's ladder and asking Mo in words, to Bruno giving the swing first. */
export const TAKING_TURNS: EverydayStory = {
  id: "abwechseln",
  emoji: "🛝",
  sort: "wut",
  cover: "jetzt",
  long: true,
  chapters: [
    {
      id: "spielplatz",
      title: "At the playground",
      pages: [
        {
          id: "ankommen",
          text: "Bruno and Grandma come to the playground. Bruno wants to swing!",
          place: "spielplatz",
          cast: ["bruno", "oma", "tapsi"],
          picture:
            "Bruno walks into the playground holding Grandma Bear's paw and points eagerly with his other paw at the wooden swing frame in the middle, his face happy and excited; Grandma Bear smiles down at him. The swing frame has one single swing, and Tapsi sits on it and swings gently, happy.",
        },
        {
          id: "nur_eine",
          text: "But Tapsi is on the swing already. There is only one swing.",
          place: "spielplatz",
          cast: ["bruno", "oma", "tapsi"],
          picture:
            "Close to the wooden swing frame in the middle: Tapsi sits on the single swing, holding both ropes and swinging, cheerful. Bruno stands in front of the swing frame and looks up at Tapsi on the swing, his face falling; Grandma Bear stands a step behind him.",
        },
      ],
    },
    {
      id: "warten",
      title: "Waiting is hard",
      pages: [
        {
          id: "jetzt",
          text: "“I want to swing! Now!” Bruno is sad, and tears come.",
          place: "spielplatz",
          cast: ["bruno", "oma", "tapsi"],
          picture:
            "Bruno stands in the middle in front of the wooden swing frame with his paws hanging down, very sad, big tears running down his cheeks, mouth open in a wail; behind him Tapsi sits on the single swing and has stopped swinging, looking at Bruno, surprised; Grandma Bear comes closer, calm and kind.",
        },
        {
          id: "schwer",
          text: "Grandma kneels down beside him. “You really want to swing. Waiting is hard.”",
          place: "spielplatz",
          cast: ["bruno", "oma", "tapsi"],
          picture:
            "Grandma Bear kneels on the grass beside Bruno, at his height, one paw on his shoulder, looking at him warmly; Bruno, still sad with wet cheeks, looks at her and sniffs; in the background Tapsi sits on the single swing of the wooden swing frame and watches them.",
        },
        {
          id: "vorschlag",
          text: "Grandma says: “Tapsi swings until we count to ten. Then it's your turn.” Tapsi nods.",
          place: "spielplatz",
          cast: ["bruno", "oma", "tapsi"],
          picture:
            "Grandma Bear, still kneeling beside Bruno, holds up both paws with all ten fingers spread wide; Bruno looks at her paws, curious now, his tears drying; Tapsi on the single swing of the wooden swing frame nods with a friendly smile.",
        },
      ],
    },
    {
      id: "zaehlen",
      title: "Counting to ten",
      pages: [
        {
          id: "zaehlen",
          text: "Bruno counts along himself: “One, two, three, four, five, six, seven…”",
          place: "spielplatz",
          cast: ["bruno", "oma", "tapsi"],
          picture:
            "Bruno stands in front of the wooden swing frame and counts on his raised paws, folding down one finger after another, concentrating with a small proud smile; Grandma Bear kneels beside him and counts along on her own paws; in the middle Tapsi swings high on the single swing, laughing.",
        },
        {
          id: "zehn",
          text: "“…eight, nine, ten!” Tapsi slows down and climbs off. “Your turn, Bruno!”",
          place: "spielplatz",
          cast: ["bruno", "oma", "tapsi"],
          picture:
            "Tapsi has stopped the single swing of the wooden swing frame with both feet on the ground and climbs off it, holding the empty swing out towards Bruno with a friendly smile; Bruno holds up both paws with all fingers spread, beaming; Grandma Bear beside him smiles.",
        },
      ],
    },
    {
      id: "dran",
      title: "Bruno's turn",
      pages: [
        {
          id: "schaukeln",
          text: "Now Bruno swings, up high and back. Whee! Grandma gives him a little push.",
          place: "spielplatz",
          cast: ["bruno", "oma", "tapsi"],
          picture:
            "Bruno sits on the single swing of the wooden swing frame, holding both ropes tight, swinging forwards with his feet stretched out, laughing with joy; Grandma Bear stands behind the swing and gives him a gentle push; Tapsi stands on the grass beside the swing frame and watches, waiting calmly.",
        },
        {
          id: "fuer_tapsi",
          text: "Now Tapsi is waiting. Bruno counts out loud himself: “…eight, nine, ten!”",
          place: "spielplatz",
          cast: ["bruno", "oma", "tapsi"],
          picture:
            "Bruno swings gently on the single swing of the wooden swing frame and counts out loud, his mouth open, holding up one paw with the fingers spread while the other holds a rope; Tapsi stands on the grass in front of him and counts along on the paws, eager; Grandma Bear stands beside the swing frame and smiles.",
        },
        {
          id: "zurueck",
          text: "Bruno lets the swing slow down and climbs off. “Your turn, Tapsi!”",
          place: "spielplatz",
          cast: ["bruno", "oma", "tapsi"],
          picture:
            "Bruno has climbed off the single swing of the wooden swing frame and holds it still with one paw for Tapsi, smiling, proud; Tapsi comes towards the swing happily, paws reaching for the ropes; Grandma Bear stands beside them and smiles warmly.",
        },
      ],
    },
    {
      id: "abwechseln",
      title: "Taking turns",
      pages: [
        {
          id: "lachen",
          text: "Tapsi swings, Bruno counts, and both of them laugh. First you, then me!",
          place: "spielplatz",
          cast: ["bruno", "oma", "tapsi"],
          picture:
            "Tapsi swings on the single swing of the wooden swing frame, laughing out loud; Bruno stands on the grass in front of the swing frame, counting on his raised paws and laughing too, the two looking at each other happily; Grandma Bear sits on the wooden bench at the back and smiles at them both.",
        },
      ],
    },
    {
      id: "rutsche",
      title: "One after the other",
      pages: [
        {
          id: "rutsche",
          text: "Another day Bruno and Tapsi both run to the red slide at the same time.",
          place: "spielplatz",
          cast: ["bruno", "oma", "tapsi"],
          picture:
            "Bruno and Tapsi run side by side across the grass towards the small red slide, both eager to be first; the single swing of the wooden swing frame hangs still and empty in the middle; Grandma Bear sits on the wooden bench at the back.",
        },
        {
          id: "draengeln",
          text: "Both want to climb up first. They push at the ladder. “Me first!” “No, me!”",
          place: "spielplatz",
          cast: ["bruno", "oma", "tapsi"],
          picture:
            "At the foot of the small red slide's ladder Bruno and Tapsi push against each other, each with a paw on the ladder, cross faces, both calling out; the single swing of the wooden swing frame hangs still in the background; Grandma Bear gets up from the wooden bench at the back.",
        },
        {
          id: "oma_rutsche",
          text: "Grandma comes over. “Only one fits on the ladder. Who goes first?”",
          place: "spielplatz",
          cast: ["bruno", "oma", "tapsi"],
          picture:
            "Grandma Bear stands beside the small red slide and bends down to Bruno and Tapsi, calm and kind; the two stand at the foot of the ladder and look up at her, still a little cross; the single swing of the wooden swing frame hangs still behind them.",
        },
        {
          id: "bruno_sagt",
          text: "Bruno thinks of the swing. He steps back and says: “First you, then me!”",
          place: "spielplatz",
          cast: ["bruno", "oma", "tapsi"],
          picture:
            "Bruno takes a step back from the ladder of the small red slide and holds out a paw to let Tapsi go first, smiling; Tapsi looks at him, surprised and glad; Grandma Bear beside the slide smiles warmly; the single swing of the wooden swing frame hangs still in the background.",
        },
        {
          id: "rutscht",
          text: "Whee! Tapsi slides down. And now Bruno climbs up the ladder.",
          place: "spielplatz",
          cast: ["bruno", "oma", "tapsi"],
          picture:
            "Tapsi whizzes down the small red slide with arms up, laughing; Bruno climbs up the slide's ladder behind, beaming; Grandma Bear stands beside the slide and watches; the single swing of the wooden swing frame hangs still in the background.",
        },
        {
          id: "hintereinander",
          text: "One after the other, again and again. Nobody needs to push.",
          place: "spielplatz",
          cast: ["bruno", "oma", "tapsi"],
          picture:
            "Bruno slides down the small red slide, laughing, while Tapsi waits calmly at the foot of the ladder for the next turn; Grandma Bear sits on the wooden bench at the back and smiles; the single swing of the wooden swing frame hangs still in the middle.",
        },
      ],
    },
    {
      id: "mo",
      title: "Mo doesn't know",
      pages: [
        {
          id: "mo",
          text: "One afternoon Mo is on the swing. Bruno wants to swing too.",
          place: "spielplatz",
          cast: ["bruno", "oma", "mo"],
          picture:
            "Mo swings on the single swing of the wooden swing frame, happily, with his round red glasses on; Bruno stands on the grass at the side and watches the swing with longing eyes; Grandma Bear sits on the wooden bench at the back.",
        },
        {
          id: "zaehlt_allein",
          text: "Bruno waits and counts quietly to ten, all by himself.",
          place: "spielplatz",
          cast: ["bruno", "oma", "mo"],
          picture:
            "Bruno stands on the grass in front of the swing frame and holds up one paw with three fingers spread and counts them with the other, his lips moving, waiting – he does not wave; Mo swings on the single swing of the wooden swing frame without looking at him; Grandma Bear sits on the wooden bench at the back.",
        },
        {
          id: "weiter",
          text: "Ten! But Mo doesn't know about counting. He just swings on and on.",
          place: "spielplatz",
          cast: ["bruno", "oma", "mo"],
          picture:
            "Mo swings on and on on the single swing of the wooden swing frame, happily, paying no attention; Bruno stands on the grass with both paws still raised and his mouth open, upset that the counting did nothing; Grandma Bear on the wooden bench at the back looks over.",
        },
        {
          id: "weinen",
          text: "Bruno sits down on the grass and cries. Counting didn't work!",
          place: "spielplatz",
          cast: ["bruno", "oma", "mo"],
          picture:
            "Bruno sits on the grass beside the swing frame and cries with tears running down his cheeks, paws in his lap; Mo swings on the single swing of the wooden swing frame; Grandma Bear gets up from the wooden bench at the back.",
        },
        {
          id: "oma_troestet",
          text: "Grandma kneels down beside him. “You counted, and Mo didn't know. Waiting is hard.”",
          place: "spielplatz",
          cast: ["bruno", "oma", "mo"],
          picture:
            "Grandma Bear kneels on the grass beside Bruno and lays a gentle paw on his back, kind and calm; Bruno, still teary, leans against her; Mo swings on the single swing of the wooden swing frame behind them.",
        },
        {
          id: "fragen",
          text: "“Mo can't hear the counting in your head,” says Grandma. “You can ask him.”",
          place: "spielplatz",
          cast: ["bruno", "oma", "mo"],
          picture:
            "Grandma Bear kneels on the grass beside Bruno and points towards Mo on the single swing of the wooden swing frame, explaining softly; Bruno wipes his tears and looks over at Mo, listening; Mo lets the swing slow down.",
        },
        {
          id: "bitte",
          text: "Bruno walks to Mo. “Mo, can I have a turn after you?” Mo nods: “Five more swings.”",
          place: "spielplatz",
          cast: ["bruno", "oma", "mo"],
          picture:
            "Bruno stands on the grass in front of the swing frame and asks Mo with a hopeful face; Mo sits on the single swing of the wooden swing frame, looks at Bruno through his round red glasses and nods; Grandma Bear kneels on the grass behind Bruno and watches.",
        },
        {
          id: "fuenf",
          text: "Bruno and Grandma count Mo's five swings. Then Mo climbs off and holds the swing for Bruno.",
          place: "spielplatz",
          cast: ["bruno", "oma", "mo"],
          picture:
            "Mo has climbed off the single swing of the wooden swing frame and holds it still for Bruno, smiling; Bruno climbs onto the seat, beaming; Grandma Bear stands nearby and smiles.",
        },
        {
          id: "danach",
          text: "Bruno swings high. Later he calls: “Your turn again, Mo!”",
          place: "spielplatz",
          cast: ["bruno", "oma", "mo"],
          picture:
            "Bruno has stopped the single swing of the wooden swing frame and climbs off, offering it to Mo with a happy face; Mo reaches for the ropes, delighted; Grandma Bear sits on the wooden bench at the back and smiles.",
        },
      ],
    },
    {
      id: "erst_du",
      title: "Now Bruno is first",
      pages: [
        {
          id: "zuerst",
          text: "A few days later Bruno is at the playground first. He sits on the swing and swings high.",
          place: "spielplatz",
          cast: ["bruno", "oma", "tapsi"],
          picture:
            "Bruno swings high on the single swing of the wooden swing frame, laughing; Tapsi arrives on the grass at the side and watches the swing; Grandma Bear sits on the wooden bench at the back.",
        },
        {
          id: "wartet",
          text: "Tapsi wants to swing too. Bruno calls: “Count to ten, Tapsi! Then it's your turn.”",
          place: "spielplatz",
          cast: ["bruno", "oma", "tapsi"],
          picture:
            "Bruno, swinging on the single swing of the wooden swing frame, calls out to Tapsi with a friendly face; Tapsi stands on the grass in front of the swing frame, looking at him; Grandma Bear on the wooden bench at the back listens and smiles.",
        },
        {
          id: "zaehlt",
          text: "Tapsi counts out loud, and Bruno counts along: “… eight, nine, ten!”",
          place: "spielplatz",
          cast: ["bruno", "oma", "tapsi"],
          picture:
            "Tapsi stands on the grass in front of the swing frame and counts out loud on raised paws; Bruno on the single swing slows down and counts along on his paws; Grandma Bear on the wooden bench at the back counts along too, smiling.",
        },
        {
          id: "ende",
          text: "Bruno climbs off and holds the swing for Tapsi. “Your turn!” First me, then you.",
          place: "spielplatz",
          cast: ["bruno", "oma", "tapsi"],
          picture:
            "Bruno has climbed off the single swing of the wooden swing frame and holds it still for Tapsi; Tapsi climbs onto the seat, beaming; Grandma Bear stands on the grass a few steps behind the swing frame and watches them both with a warm, proud smile; nobody sits anywhere, and there is no bench at the sandpit.",
        },
      ],
    },
  ],
};
