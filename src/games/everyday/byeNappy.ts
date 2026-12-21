import type { EverydayStory } from "./stories";

// „Bye-Bye, Diaper!“ (21 December 2026): the fourth long story of some thirty pages (user request, 21 December 2026: new
// everyday stories of about thirty pages), learning to use the potty – a change a family lives with for weeks, never in a
// day. Bruno first feels that his nappy is wet and learns where wee goes; the step of his own is a paw on the tummy to
// listen when it says something, practised early and coming back when it counts. The potty is a hat before it is a
// potty, Teddy sits on it first, and nothing comes – fine. Then underpants and the first puddle, wiped up together.
// In the middle it is really hard: puddle after puddle, „No potty!“, „I can't do it!“, and the family takes a break,
// the nappy back on with relief, until the leaves fall and Bruno himself wants to try again. Then the paw on the
// tummy, „Potty!“, and the first wee in it; „Bye-bye, wee!“ at the flush, washing paws, the little step to the big
// toilet, the travel potty at the playground, still a puddle now and then, and at night still a nappy – that comes
// later. Nobody scolds, shames or calls him good, and no reward is promised: Bruno is proud himself. This is the
// bears' home, which the fox family's has never shown with a toilet; Juna, the baby of „A Baby Is Coming“, is not in
// it, as in every other story. Written English first (root CLAUDE.md), translated into every app language.

/** „Bye-Bye, Diaper!“: from „Wet!“ and the potty hat, past the puddles and the break, to underpants and a nappy only at night. */
export const BYE_NAPPY: EverydayStory = {
  id: "windel",
  emoji: "🚽",
  sort: "alltag",
  cover: "geschafft",
  long: true,
  chapters: [
    {
      id: "wohin",
      title: "Where does it go?",
      pages: [
        {
          id: "nass",
          text: "Bruno stops playing and pats his diaper. “Wet!” he says. Papa nods. “You can feel that.”",
          place: "zuhause",
          cast: ["bruno", "papa"],
          picture:
            "Bruno in his red T-shirt and nappy stands on the green rug beside a few wooden blocks and pats the front of his nappy with both paws, looking up with a serious, surprised face; Papa Bear kneels on the rug in front of him and nods kindly.",
        },
        {
          id: "spuelen",
          text: "In the bathroom Bruno may press the flush. Whoosh! “Where does it go?” – “Down the pipe, far away.”",
          place: "baerenbad",
          cast: ["bruno", "papa"],
          picture:
            "Bruno stands on the little wooden step beside the toilet with its lid open and presses the big flush button on the wall with both paws, fascinated; Papa Bear stands beside him, one paw ready behind Bruno's back, and points down into the toilet bowl.",
        },
        {
          id: "winken",
          text: "Bruno waves at the toilet. “Bye-bye, wee!” Papa has to laugh.",
          place: "baerenbad",
          cast: ["bruno", "papa"],
          picture:
            "Bruno stands on the little wooden step beside the toilet and waves into the bowl with one paw, beaming; Papa Bear stands beside him with a paw over his mouth, laughing.",
        },
        {
          id: "bauch",
          text: "“Your tummy tells you when a wee is coming,” says Mama. Bruno puts a paw on his tummy and listens.",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Mama Bear sits on the sofa with Bruno standing between her knees; both have one paw flat on their own tummy – Mama Bear's tummy is flat, she is not expecting a baby – and Bruno tilts his head as if listening very carefully, his eyes looking up; Mama Bear smiles.",
        },
      ],
    },
    {
      id: "toepfchen",
      title: "A potty for Bruno",
      pages: [
        {
          id: "hut",
          text: "Mama brings a new green potty. Bruno turns it round and puts it on his head. A hat!",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Bruno stands on the green rug wearing the new green potty upside down on his head like a hat, laughing, arms spread wide; Mama Bear kneels in front of him and laughs too.",
        },
        {
          id: "teddy",
          text: "First Teddy sits on the potty. Then Bruno sits on it too, with his dungarees on.",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "The green potty stands on the green rug with the teddy sitting on it; Bruno has lifted the teddy off and now sits on the potty himself, fully dressed in his dungarees, trying it out with a curious face, the teddy in his arms; Mama Bear sits on the rug beside him.",
        },
        {
          id: "buch",
          text: "After breakfast Bruno sits on the potty for a little while and looks at a book.",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Bruno in his red T-shirt and nappy sits on the green potty on the green rug, the T-shirt reaching to his lap, and looks at a small open board book with animals on his knees; Mama Bear sits on the floor beside him and looks at the book too.",
        },
        {
          id: "nichts",
          text: "Nothing comes. “That's fine,” says Mama. Bruno gets up and plays again.",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Bruno in his red T-shirt and nappy has got up from the green potty and already toddles off to the wooden blocks on the rug, cheerful; Mama Bear sits beside the empty potty and smiles after him.",
        },
      ],
    },
    {
      id: "unterhose",
      title: "Underpants!",
      pages: [
        {
          id: "aussuchen",
          text: "Bruno picks out his own underpants: the ones with little rockets. “Rocket pants!”",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Mama Bear kneels on the rug and holds out three small folded children's underpants in different colours; Bruno in his red T-shirt and nappy grabs the white rocket underpants with both paws and holds them up high, delighted.",
        },
        {
          id: "leicht",
          text: "At home Bruno wears no diaper now. It feels funny and light. He runs and runs.",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Bruno in his red T-shirt and underpants runs across the living room with his arms out like an aeroplane, laughing; Mama Bear sits on the sofa and watches him with a smile; the green potty stands at the edge of the rug.",
        },
        {
          id: "pfuetze",
          text: "Oops! Suddenly there's a puddle on the floor. Bruno stands still and stares at it.",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Bruno in his red T-shirt and underpants stands still beside the green rug and stares down in surprise at a small clear puddle on the wooden floor in front of his feet; Mama Bear gets up from the sofa, calm and friendly.",
        },
        {
          id: "wischen",
          text: "“Oops. That's okay,” says Mama. “We'll wipe it up.” Bruno helps with the cloth.",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Mama Bear and Bruno in his red T-shirt and underpants kneel side by side on the wooden floor; Bruno wipes the small puddle with the yellow floor cloth, very busy; Mama Bear holds a dry pair of the rocket underpants ready and smiles at him.",
        },
      ],
    },
    {
      id: "schwer",
      title: "Too many puddles",
      pages: [
        {
          id: "turm",
          text: "Bruno is building a tall tower. He doesn't want to stop. And then: another puddle.",
          place: "zuhause",
          cast: ["bruno", "papa"],
          picture:
            "Bruno in his red T-shirt and underpants kneels on the green rug beside a tall tower of wooden blocks, frozen, looking down at a small clear puddle beside his knees with a dismayed face; Papa Bear stands at the door of the room and has just noticed.",
        },
        {
          id: "nein",
          text: "“No potty! No underpants!” shouts Bruno, and he stamps his feet.",
          place: "zuhause",
          cast: ["bruno", "papa"],
          picture:
            "Bruno in his red T-shirt and underpants stands on the green rug with his fists clenched and stamps one foot, his face angry, his mouth wide open, shouting; the green potty stands beside him; Papa Bear crouches a little way off, calm, and lets him be angry.",
        },
        {
          id: "weinen",
          text: "Then Bruno cries. “I can't do it!” Papa holds him. “You're learning. Learning takes time.”",
          place: "zuhause",
          cast: ["bruno", "papa"],
          picture:
            "Papa Bear sits on the rug and holds Bruno in his red T-shirt and underpants on his lap in a warm hug; Bruno cries into Papa's mustard-yellow sweater; Papa Bear strokes his back, his eyes kind.",
        },
        {
          id: "pause",
          text: "“Let's take a break,” says Mama. The diaper goes back on, and Bruno breathes out.",
          place: "zuhause",
          cast: ["bruno", "mama_baer", "papa"],
          picture:
            "Bruno in his red T-shirt and nappy lies on the yellow changing mat on the rug, relaxed now, both arms spread wide, letting out a big breath; Mama Bear kneels beside him and pats the fresh nappy she has just fastened; Papa Bear sits on the sofa and smiles; the green potty stands at the edge of the rug.",
        },
        {
          id: "warten",
          text: "The leaves turn yellow and fall. Bruno plays and grows. The potty waits in its corner.",
          place: "zuhause",
          cast: ["bruno"],
          picture:
            "Outside the window yellow and orange leaves fall from a tree. Bruno in his red T-shirt and nappy sits on the green rug and plays happily with a toy car; the green potty stands quietly in the corner of the room by the shelf.",
        },
      ],
    },
    {
      id: "spueren",
      title: "My tummy says so",
      pages: [
        {
          id: "nochmal",
          text: "One morning Bruno points at the rocket underpants. “I want to try again!”",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Morning light. Bruno in his red T-shirt and nappy stands on the green rug and points eagerly at the white rocket underpants that Mama Bear holds up; Mama Bear kneels in front of him and smiles, pleased and surprised.",
        },
        {
          id: "lauschen",
          text: "Bruno is playing. Suddenly he stops. He puts a paw on his tummy and listens.",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Bruno in his red T-shirt and underpants kneels on the green rug beside a toy car, quite still, one paw flat on his tummy, his head tilted, listening carefully; Mama Bear on the sofa has noticed and looks at him.",
        },
        {
          id: "rufen",
          text: "“Potty!” calls Bruno, and he runs. Mama runs with him.",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Bruno in his red T-shirt and underpants runs across the rug towards the green potty, one paw stretched out ahead, his mouth open calling; Mama Bear hurries along beside him, smiling.",
        },
        {
          id: "geschafft",
          text: "Plink! A wee in the potty! Bruno looks in, then at Mama, with great big eyes.",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Close up: Bruno in his red T-shirt and underpants stands beside the green potty, his underpants already pulled up, and looks up at Mama Bear with great big amazed and proud eyes and an open mouth; Mama Bear kneels in front of him, her paws over her mouth, overjoyed; nothing is seen inside the potty.",
        },
      ],
    },
    {
      id: "tschuess",
      title: "Bye-bye, wee!",
      pages: [
        {
          id: "tanz",
          text: "Bruno does a happy dance. “I did it myself!” Mama dances along.",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Bruno in his red T-shirt and underpants dances on the green rug with his arms up high and one leg lifted, laughing; Mama Bear dances beside him, holding his paw, laughing too.",
        },
        {
          id: "ausleeren",
          text: "Together they tip the potty into the toilet. Bruno presses the flush. Whoosh! “Bye-bye, wee!”",
          place: "baerenbad",
          cast: ["bruno", "mama_baer"],
          picture:
            "Bruno in his red T-shirt and underpants stands on the little wooden step and presses the big flush button with both paws, waving into the toilet bowl; Mama Bear stands beside him holding the empty green potty.",
        },
        {
          id: "haende",
          text: "Then they wash their paws. Lots of foam, rub, rub, and rinse.",
          place: "baerenbad",
          cast: ["bruno", "mama_baer"],
          picture:
            "Bruno in his red T-shirt and underpants stands on the little wooden step right under the washbasin on the right wall and holds his foamy paws over the basin under the running tap; Mama Bear stands close behind him and holds her paws over the basin too, both smiling; the water runs only from the tap into the basin, nothing drips onto the floor; the toilet stays at the left with nobody beside it.",
        },
        {
          id: "grosses",
          text: "Some days Bruno wants the big toilet. He climbs the little step to a small seat just for him.",
          place: "baerenbad",
          cast: ["bruno", "papa"],
          picture:
            "Bruno in his red T-shirt and underpants climbs up the little wooden step towards the toilet, which has a small blue children's seat on it, one paw on the step's rail, proud and determined; Papa Bear stands beside him, ready to help.",
        },
      ],
    },
    {
      id: "draussen",
      title: "Out and about",
      pages: [
        {
          id: "spielplatz",
          text: "At the playground Bruno feels it in his tummy. “Potty!” he says, just in time.",
          place: "spielplatz",
          cast: ["bruno", "papa"],
          picture:
            "Bruno stands in the sandpit with a blue toy spade in one paw and the other paw on his tummy, calling to Papa Bear; Papa Bear sitting on the bench has jumped up and is already coming, with a small bag over his shoulder.",
        },
        {
          id: "reisetopf",
          text: "Papa has the little travel potty in his bag. Bruno can do it out here too.",
          place: "spielplatz",
          cast: ["bruno", "papa"],
          picture:
            "Papa Bear crouches by the bench and unfolds the little red travel potty from his bag; Bruno stands beside him and looks at it with interest, the blue toy spade still in his paw.",
        },
        {
          id: "manchmal",
          text: "Sometimes there's still a puddle at home. “Oops,” says Bruno now, and fetches the cloth himself.",
          place: "zuhause",
          cast: ["bruno", "papa"],
          picture:
            "Bruno in his red T-shirt and underpants comes trotting across the room with the yellow floor cloth in his paw towards a small clear puddle on the wooden floor, calm and matter-of-fact; Papa Bear sits on the sofa and smiles at him.",
        },
      ],
    },
    {
      id: "nacht",
      title: "At night",
      pages: [
        {
          id: "nachtwindel",
          text: "At night Bruno still wears a diaper. “That comes later,” says Papa. “Your body is still learning.”",
          place: "neues_zimmer",
          cast: ["bruno", "papa"],
          picture:
            "Evening, a small lamp glows. Bruno in pyjamas lies in Bruno's bed with the teddy in his arm and looks up, sleepy and content; Papa Bear sits on the edge of the bed and tucks the blanket in.",
        },
        {
          id: "morgen",
          text: "In the morning Bruno pulls on his rocket underpants all by himself. Well, almost.",
          place: "neues_zimmer",
          cast: ["bruno", "papa"],
          picture:
            "Morning sun through the window. Bruno in his red T-shirt and underpants stands beside Bruno's bed and hops on one leg, pulling the rocket underpants up the last bit, laughing; Papa Bear sits on the edge of the bed and gives him a little help with one finger, smiling.",
        },
      ],
    },
  ],
};
