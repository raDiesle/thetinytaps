import type { EverydayStory } from "./stories";

// „Stop Means Stop“ (idea U-37, 8 December 2026): Tapsi and Papa Fox romp on the sofa, Papa tickles, Tapsi laughs –
// until it is too much and Tapsi shouts „Stop!“. Papa stops at once, hands up („You said stop. I stop.“), Tapsi gets a
// breath and then decides how to go on („Again – but only my feet!“). Later Tapsi tickles Bruno, Bruno says „Stop!“, and
// Tapsi stops too. Little children learn early that their no counts when grown-ups take it seriously in play – and so
// does everyone else's. Told everyday and without fear; the title avoids the names of known prevention programmes. Next
// to „Stop, Not Hit“ (U-11), where „Stop!“ is the word instead of hitting. Written English first (root CLAUDE.md),
// translated into every app language. Tapsi's living room.
//
// Made long on 21 December 2026 (user request: every everyday story about thirty pages), keeping every page it had. The
// one trouble stays a no in play and about one's own body. Tapsi tries „Stop!“ once more just to see, and Papa stops
// again. The next morning the freeze game in the garden practises the step of Tapsi's own – the stop paw held up and
// „Stop!“ – both ways round. At the Kita Tapsi chooses a high five instead of Mama's goodbye kiss, and Mama is fine with
// it. Then the hard part: Ben hugs too tight, a quiet „stop“ isn't heard, Tapsi is scared and cries – and then holds up
// the stop paw and shouts it; Ben lets go at once, Mia comforts, and Ben learns to ask first, without anyone being told
// off. Tapsi in turn finds it hard to stop a game of chase when Mo says stop, and stops anyway. At bedtime: your stop
// counts, and everyone's does.

/** „Stop Means Stop“: from tickling that gets too much over Papa stopping at once and the freeze game to a hug too tight at the Kita. */
export const STOP_MEANS_STOP: EverydayStory = {
  id: "stopp",
  emoji: "✋",
  sort: "alltag",
  cover: "haende",
  long: true,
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
        {
          id: "testen",
          text: "Then Tapsi says “Stop!” again, just to see. And Papa stops again, at once. Tapsi laughs.",
          place: "wohnzimmer",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Tapsi lies on the green sofa and holds up one paw, palm forward, with a cheeky, curious grin; Papa kneels beside the sofa with both paws lifted in the air at once, smiling; Tapsi laughs.",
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
    {
      id: "spiel",
      title: "The freeze game",
      pages: [
        {
          id: "idee",
          text: "The next morning in the garden Papa says: “Let's play the freeze game!”",
          place: "garten",
          cast: ["tapsi", "papa_fuchs", "mama"],
          picture:
            "Sunny morning on the lawn: Papa crouches in front of Tapsi with one finger raised and an excited smile, telling Tapsi about a game; Tapsi listens eagerly; Mama stands by the open garden door and smiles.",
        },
        {
          id: "einfrieren",
          text: "Tapsi runs and dances on the grass. Papa calls “Stop!” – and Tapsi freezes like a statue.",
          place: "garten",
          cast: ["tapsi", "papa_fuchs", "mama"],
          picture:
            "On the lawn Tapsi stands frozen in the middle of a dance, one leg up and both arms out, perfectly still with a giggle held in; Papa holds up one paw, palm forward, and laughs; Mama watches from the open garden door.",
        },
        {
          id: "papa",
          text: "Now it's Tapsi's turn. Tapsi holds up a paw: “Stop!” Papa freezes on one leg.",
          place: "garten",
          cast: ["tapsi", "papa_fuchs", "mama"],
          picture:
            "On the lawn Tapsi holds up one paw, palm forward, standing tall and proud; Papa stands frozen on one leg with his arms out like a funny statue, wobbling a little; Mama laughs by the open garden door.",
        },
        {
          id: "zaehlt",
          text: "Papa kneels down: “When you say stop, I stop. Every time.”",
          place: "garten",
          cast: ["tapsi", "papa_fuchs", "mama"],
          picture:
            "On the lawn Papa kneels in front of Tapsi and touches Tapsi's raised paw gently with his own paw, looking at Tapsi warmly and seriously; Tapsi looks back, proud; Mama stands behind Tapsi and smiles.",
        },
      ],
    },
    {
      id: "kuss",
      title: "A high five instead",
      pages: [
        {
          id: "kuss",
          text: "At the Kita Mama bends down for a goodbye kiss. But Tapsi turns away: “No kiss today.”",
          place: "kita_flur",
          cast: ["tapsi", "mama"],
          picture:
            "By the row of hooks Mama in her red coat bends down to Tapsi for a kiss; Tapsi turns the head away with a firm little face, one paw raised, palm forward.",
        },
        {
          id: "lieber",
          text: "Mama nods: “Okay. No kiss. What would you like instead?” – “A high five!”",
          place: "kita_flur",
          cast: ["tapsi", "mama"],
          picture:
            "By the row of hooks Mama in her red coat kneels in front of Tapsi and nods kindly, not hurt at all; Tapsi smiles again and holds up one open paw high.",
        },
        {
          id: "abklatschen",
          text: "High five! Mama laughs and waves at the door, and Tapsi waves back.",
          place: "kita_flur",
          cast: ["tapsi", "mama"],
          picture: "Mama in her red coat stands at the green front door and waves, laughing; Tapsi, already in slippers by the hooks, waves back happily.",
        },
      ],
    },
    {
      id: "fest",
      title: "Too tight",
      pages: [
        {
          id: "umarmen",
          text: "In the play room Ben is so happy to see Tapsi. He gives Tapsi a big, big hug.",
          place: "kita_raum",
          cast: ["tapsi", "ben", "mia"],
          picture:
            "On the play rug tall Ben bends down and hugs Tapsi with both arms, beaming with joy; Tapsi is wrapped in the hug, surprised; Mia sits at the low round table at the back.",
        },
        {
          id: "leise",
          text: "Too tight! “Stop,” says Tapsi quietly. But Ben doesn't hear and squeezes on.",
          place: "kita_raum",
          cast: ["tapsi", "ben", "mia"],
          picture:
            "On the play rug tall Ben still hugs Tapsi tightly with his eyes closed and a happy face; Tapsi's face is squashed and uneasy, mouth small, whispering; Mia at the low round table at the back hasn't looked up yet.",
        },
        {
          id: "angst",
          text: "Tapsi can't get out. Tapsi gets scared and starts to cry.",
          place: "kita_raum",
          cast: ["tapsi", "ben", "mia"],
          picture:
            "On the play rug Tapsi is still held tight in tall Ben's arms and cries, tears on the cheeks; Ben doesn't see it, his eyes closed; Mia at the low round table at the back looks up.",
        },
        {
          id: "laut",
          text: "Then Tapsi holds up the stop paw and shouts as loud as Tapsi can: “STOP!”",
          place: "kita_raum",
          cast: ["tapsi", "ben", "mia"],
          picture:
            "On the play rug Tapsi pushes one paw up high, palm forward, between them and shouts with the mouth wide open, tears still on the cheeks; tall Ben opens his eyes wide in surprise; Mia stands up at the back.",
        },
        {
          id: "los",
          text: "Ben lets go at once. Mia comes and holds Tapsi until the tears stop.",
          place: "kita_raum",
          cast: ["tapsi", "ben", "mia"],
          picture:
            "On the play rug Mia kneels and holds Tapsi in her arms; Tapsi sniffs, calmer; tall Ben stands a step away with his paws held up, open and away, looking worried.",
        },
        {
          id: "fragen",
          text: "Ben looks sad: “I just wanted a hug.” Mia says kindly: “Then ask first, Ben.”",
          place: "kita_raum",
          cast: ["tapsi", "ben", "mia"],
          picture:
            "On the play rug Mia, still with one arm round Tapsi, turns to tall Ben and speaks to him kindly; Ben looks down a little sad and listens; Tapsi watches him.",
        },
        {
          id: "klatschen",
          text: "Ben asks: “Hug?” Tapsi thinks. “No. But a high five!” And they high-five.",
          place: "kita_raum",
          cast: ["tapsi", "ben", "mia"],
          picture: "On the play rug Tapsi and tall Ben high-five, their paws meeting in the air, both smiling again; Mia kneels beside them and smiles.",
        },
      ],
    },
    {
      id: "schwer",
      title: "When it's hard to stop",
      pages: [
        {
          id: "fangen",
          text: "In the garden Tapsi and Mo play chase. Tapsi catches Mo again and again – what fun!",
          place: "kita_garten",
          cast: ["tapsi", "mo", "mia"],
          picture: "On the lawn Tapsi runs after Mo laughing and reaches out to tag him; Mo runs ahead, laughing too; Mia stands by the slide.",
        },
        {
          id: "mostopp",
          text: "Mo holds up a paw: “Stop! I don't want to anymore.” But Tapsi wants to keep going.",
          place: "kita_garten",
          cast: ["tapsi", "mo", "mia"],
          picture:
            "On the lawn Mo has stopped running and holds up one paw, palm forward, out of breath; Tapsi stands in front of him, still eager to run, leaning forward; Mia by the slide looks over.",
        },
        {
          id: "stampfen",
          text: "Stopping is hard when it's so much fun. Tapsi stamps a foot – and then stops.",
          place: "kita_garten",
          cast: ["tapsi", "mo", "mia"],
          picture:
            "On the lawn Tapsi stands still with a grumpy face, one foot just stamped down on the grass, arms hanging, no longer chasing; Mo stands a step away and watches, his paw still raised; Mia by the slide nods.",
        },
        {
          id: "buddeln",
          text: "Mo sits down in the sandbox. Tapsi sits beside Mo, and they dig together instead.",
          place: "kita_garten",
          cast: ["tapsi", "mo", "mia"],
          picture: "Tapsi and Mo sit side by side in the sandpit and dig with the sand toys, both content again; Mia stands by the slide and smiles.",
        },
      ],
    },
    {
      id: "abend",
      title: "Every stop counts",
      pages: [
        {
          id: "erzaehlen",
          text: "At bedtime Tapsi tells Papa: “Ben hugged too tight. I shouted stop – and he stopped!”",
          place: "kinderzimmer",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Evening, warm lamp light and a dark-blue sky in the window. Tapsi in pyjamas sits up in bed under the blue blanket and tells Papa something eagerly, one paw held up, palm forward; Papa sits on the edge of the bed and listens. Only the lamp stands on the night table.",
        },
        {
          id: "jeder",
          text: "Papa says: “Your stop counts. Mo's stop counts too. Everyone's does.”",
          place: "kinderzimmer",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Evening, warm lamp light and a dark-blue sky in the window. Papa strokes Tapsi's head gently and speaks warmly; Tapsi in pyjamas lies back on the pillow under the blue blanket and listens, content. Only the lamp stands on the night table.",
        },
        {
          id: "gutenacht",
          text: "Tapsi holds up the stop paw one last time. Papa freezes – and they both laugh.",
          place: "kinderzimmer",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Evening, warm lamp light and a dark-blue sky in the window. Tapsi in pyjamas lies in bed under the blue blanket and holds up one paw, palm forward, giggling; Papa sits frozen on the edge of the bed in a funny pose, about to tuck in the blanket, and laughs. Only the lamp stands on the night table.",
        },
      ],
    },
  ],
};
