import type { EverydayStory } from "./stories";

// „Who Lives in the Shadow?“ (idea U-06, 7 December 2026): lights out, and a big shadow on Tapsi's wall. Papa Fox comes
// at once and takes the fright seriously – never laughs or says „there's nothing there“ – and lets Tapsi find out with
// the flashlight in Tapsi's own paw: it is the bathrobe on its hook. Then Tapsi makes shadow animals, the night light
// stays on, the bunny keeps watch and Tapsi falls asleep. No „monster spray“ instead of listening (U-06). Written
// English first (root CLAUDE.md), translated into every app language (`<language>.ts`). Every page is in Tapsi's room
// at night, the room of „Schnullerfee“ (`pictures.ts`). Fear of the dark is common around three.
//
// Made long on 21 December 2026 (user request: every read-aloud story some thirty pages), keeping all ten pages from
// before as they were: fear of the dark comes back on other nights. By day the bathrobe is just a bathrobe, the
// flashlight gets its place under the pillow, shadows in the garden hop along, and at bedtime Tapsi checks the room
// with it. On a windy night with Mama a new shadow moves on the wall, the hardest moment: Mama comes at once and names
// the fear, and Tapsi remembers the flashlight and finds the tree outside the window. When Bruno sleeps over and is
// scared of the bathrobe's shadow, Tapsi lends him the light and the way of looking together. Nobody laughs at the
// fear or says „there's nothing there“; nobody is called brave. The garden is the fox family's (`garten`).

/** „Who Lives in the Shadow?“: from lights out and a big shadow, past Papa and the flashlight, to sleep. */
export const SHADOW: EverydayStory = {
  id: "schatten",
  emoji: "🔦",
  sort: "angst",
  cover: "schatten",
  long: true,
  chapters: [
    {
      id: "licht",
      title: "Lights out",
      pages: [
        {
          id: "gutenacht",
          text: "Papa says good night and switches off the big light. The little night light glows.",
          place: "kinderzimmer",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "At night Tapsi in pyjamas lies in the bed under the blue blanket with the plush bunny; Papa stands at the door with one paw on the light switch and waves good night; the small night light glows softly on the night table; the blue bathrobe hangs on its hook on the wall.",
        },
        {
          id: "dunkel",
          text: "Tapsi looks around. In the dark, the shelf and the toys look so different.",
          place: "kinderzimmer",
          cast: ["tapsi"],
          picture:
            "At night, lit only by the small night light, Tapsi in pyjamas lies in the bed under the blue blanket with the plush bunny and peers into the dim room with wide, uncertain eyes; the low shelf and the toys on it are only dark shapes; the blue bathrobe hangs on its hook beside the door; nobody else is in the room.",
        },
        {
          id: "schatten",
          text: "Then Tapsi sees it: a big dark shadow on the wall! “Papa!”",
          place: "kinderzimmer",
          cast: ["tapsi"],
          picture:
            "At night, lit only by the small night light, Tapsi in pyjamas sits up in the bed clutching the blanket and the plush bunny, eyes wide and frightened, staring at a big tall dark shadow on the wall cast by the blue bathrobe on its hook; the shadow has no face, just a big soft shape; nobody else is in the room.",
        },
      ],
    },
    {
      id: "papa",
      title: "Papa comes",
      pages: [
        {
          id: "kommt",
          text: "Papa comes right away and sits on the bed. “You got a fright. Show me.”",
          place: "kinderzimmer",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "At night by the soft night light, Papa sits on the edge of the bed and holds Tapsi close in one arm, calm and serious; Tapsi in pyjamas presses against him with the plush bunny and points at the big shadow on the wall cast by the blue bathrobe on its hook.",
        },
        {
          id: "nachsehen",
          text: "Papa looks at the wall too. “Let's find out together what that is.”",
          place: "kinderzimmer",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "At night by the soft night light, Papa and Tapsi in pyjamas sit side by side on the bed and both look closely at the big shadow on the wall, Papa curious and calm, Tapsi still a little scared but curious too; the blue bathrobe hangs on its hook.",
        },
      ],
    },
    {
      id: "lampe",
      title: "The flashlight",
      pages: [
        {
          id: "taschenlampe",
          text: "Papa gives Tapsi the flashlight. Tapsi holds it tight and switches it on. Click!",
          place: "kinderzimmer",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "At night, Tapsi in pyjamas sits on the bed and holds a small yellow flashlight in both paws, switching it on, a bright beam coming out; Papa sits beside Tapsi and smiles encouragingly; the blue bathrobe hangs on its hook.",
        },
        {
          id: "bademantel",
          text: "Tapsi shines the light on the wall. It's only the bathrobe on its hook!",
          place: "kinderzimmer",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "At night, Tapsi in pyjamas points the small yellow flashlight at the blue bathrobe on its hook on the wall, the beam lighting it up and the big shadow gone; Tapsi's face is surprised and relieved, mouth open; Papa beside Tapsi laughs softly.",
        },
      ],
    },
    {
      id: "tiere",
      title: "Shadow animals",
      pages: [
        {
          id: "hase",
          text: "Now Tapsi makes shadows too: a bunny with long ears, a bird that flies.",
          place: "kinderzimmer",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "At night, Papa holds the small yellow flashlight pointing at the wall, and Tapsi in pyjamas holds up both paws in front of the beam, making a small shadow bunny with two long ears on the wall, delighted.",
        },
        {
          id: "baer",
          text: "Papa makes a big bear shadow. Tapsi laughs. Shadows are only light and dark.",
          place: "kinderzimmer",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "At night, Tapsi in pyjamas holds the small yellow flashlight, and Papa holds up his paws in the beam, making a big round shadow bear head on the wall; Tapsi laughs out loud, Papa grins.",
        },
      ],
    },
    {
      id: "schlafen",
      title: "Falling asleep",
      pages: [
        {
          id: "wache",
          text: "The night light stays on, and the bunny keeps watch beside the pillow.",
          place: "kinderzimmer",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "At night Tapsi in pyjamas lies under the blue blanket again, and Papa sets the plush bunny upright beside the pillow, facing the room as if keeping watch; the small night light glows on the night table, the small yellow flashlight lies beside it; the blue bathrobe hangs on its hook, its shadow small and soft.",
        },
        {
          id: "einschlafen",
          text: "Tapsi yawns. Papa strokes Tapsi's head, and Tapsi falls asleep.",
          place: "kinderzimmer",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "At night by the soft glow of the night light, Tapsi in pyjamas sleeps peacefully under the blue blanket, the plush bunny beside the pillow; Papa sits on the edge of the bed and strokes Tapsi's head softly, smiling.",
        },
      ],
    },
    {
      id: "tag",
      title: "In the daylight",
      pages: [
        {
          id: "morgen",
          text: "In the morning the sun shines in. Tapsi looks at the hook: it's just a bathrobe!",
          place: "kinderzimmer",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Bright morning sunlight through the big window; Tapsi in pyjamas sits up in the bed with the plush bunny and points at the blue bathrobe on its hook beside the door, smiling; Papa sits on the edge of the bed and smiles too; the small night light on the night table is switched off.",
        },
        {
          id: "platz",
          text: "Tapsi finds a home for the flashlight: under the pillow, right by Tapsi's paw.",
          place: "kinderzimmer",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Morning daylight; Tapsi in pyjamas kneels on the bed and tucks the small yellow flashlight under the pillow, only its end peeking out; Papa sits on the edge of the bed and watches with a warm nod; the plush bunny lies on the blue blanket.",
        },
        {
          id: "garten",
          text: "In the garden Tapsi finds a shadow on the grass. When Tapsi hops, the shadow hops too!",
          place: "garten",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "A sunny morning in the garden; Tapsi in the middle of the lawn hops with both feet off the ground, and Tapsi's own small dark shadow hops on the grass below; Tapsi looks down at it, delighted; Papa stands nearby on the lawn and laughs, his own long shadow beside him.",
        },
        {
          id: "fangen",
          text: "Papa's shadow is long and big. Tapsi jumps on it and laughs: “Got you, shadow!”",
          place: "garten",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "A sunny morning in the garden; Papa stands on the lawn with his long dark shadow stretching across the grass; Tapsi jumps with both feet onto the head of Papa's shadow, laughing; Papa looks over his shoulder and laughs too.",
        },
        {
          id: "pruefen",
          text: "At bedtime Tapsi shines the flashlight around: the bathrobe, the shelf, the toys. All there.",
          place: "kinderzimmer",
          cast: ["tapsi", "papa_fuchs"],
          picture:
            "Evening, the big light already off and the small night light glowing; Tapsi in pyjamas sits in the bed and shines the small yellow flashlight across the room, its beam on the low shelf with the toys; the blue bathrobe hangs on its hook beside the door; Papa sits on the edge of the bed, calm, and lets Tapsi look.",
        },
      ],
    },
    {
      id: "wind",
      title: "The wind at the window",
      pages: [
        {
          id: "wind",
          text: "Another night Mama says good night. Outside, the wind blows hard.",
          place: "kinderzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "At night; Tapsi in pyjamas lies in the bed under the blue blanket with the plush bunny; Mama bends down and gives Tapsi a good-night kiss; the small night light glows on the night table; outside the big window the dark tree bends in the strong wind.",
        },
        {
          id: "wackeln",
          text: "Then a new shadow is on the wall, and it moves! It waves and waves.",
          place: "kinderzimmer",
          cast: ["tapsi"],
          picture:
            "At night, lit only by the small night light and pale moonlight through the big window; Tapsi in pyjamas sits up in the bed clutching the plush bunny, eyes wide, staring at a big shadow of thin waving branches moving on the wall; outside the window the tree sways in the wind; nobody else is in the room.",
        },
        {
          id: "decke",
          text: "Tapsi hides under the blanket. “Mama! It's moving!” Tapsi cries.",
          place: "kinderzimmer",
          cast: ["tapsi"],
          picture:
            "At night by the small night light; Tapsi in pyjamas is hidden under the blue blanket, only the tips of the ears and the plush bunny's ears peeking out, calling out loud; the shadow of waving branches lies on the wall above the bed; nobody else is in the room.",
        },
        {
          id: "mama_kommt",
          text: "Mama comes at once and holds Tapsi tight. “You're very scared. I'm here.”",
          place: "kinderzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "At night by the small night light; Mama sits on the edge of the bed and holds Tapsi in pyjamas tight in her arms, her face calm and caring; Tapsi presses against her with the plush bunny, still frightened; the shadow of branches moves on the wall.",
        },
        {
          id: "erinnern",
          text: "Tapsi is still trembling. Then Tapsi remembers: the flashlight under the pillow!",
          place: "kinderzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "At night by the small night light; Tapsi in pyjamas, still in Mama's arm and looking a little shaky, reaches under the pillow and pulls out the small yellow flashlight; Mama watches, calm and encouraging.",
        },
        {
          id: "fenster",
          text: "Tapsi shines the light at the window. It's the tree outside, waving in the wind!",
          place: "kinderzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "At night; Tapsi in pyjamas kneels on the bed and points the small yellow flashlight at the big window; through the glass its beam lights up the branches of the tree swaying in the wind outside; Tapsi's face is surprised and relieved; Mama beside Tapsi nods softly.",
        },
        {
          id: "tanzen",
          text: "Tapsi makes the shadow bunny dance with the branches. Mama laughs, and Tapsi laughs too.",
          place: "kinderzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "At night by the small night light; Mama holds the small yellow flashlight, and Tapsi in pyjamas holds up both paws in the beam, making a shadow bunny with long ears on the wall right beside the waving shadows of the branches; Tapsi and Mama both laugh.",
        },
      ],
    },
    {
      id: "bruno",
      title: "Bruno sleeps over",
      pages: [
        {
          id: "besuch",
          text: "Bruno sleeps over at Tapsi's! His mattress lies on the floor right next to Tapsi's bed.",
          place: "kinderzimmer",
          cast: ["tapsi", "bruno", "papa_fuchs"],
          picture:
            "Evening, the big light still on; Bruno in pyjamas sits on a low mattress with a red blanket on the round rug right beside Tapsi's bed, hugging his teddy and grinning; Tapsi in pyjamas kneels on the bed and grins down at him with the plush bunny; Papa stands by the door, smiling.",
        },
        {
          id: "fragen",
          text: "Lights out. Then Bruno whispers: “Tapsi! What's that big shadow on the wall?”",
          place: "kinderzimmer",
          cast: ["tapsi", "bruno"],
          picture:
            "At night, lit only by the small night light; Bruno in pyjamas sits up on his mattress on the rug, clutching his teddy, and points with a scared face at the big dark shadow of the blue bathrobe on its hook; Tapsi in pyjamas leans out of the bed towards him; nobody else is in the room.",
        },
        {
          id: "zeigen",
          text: "Tapsi takes the flashlight from under the pillow. “Let's find out together!” Click!",
          place: "kinderzimmer",
          cast: ["tapsi", "bruno"],
          picture:
            "At night by the small night light; Tapsi in pyjamas sits on the edge of the bed and switches on the small yellow flashlight, a bright beam coming out, and smiles at Bruno; Bruno in pyjamas on his mattress holds his teddy and watches, still a little scared but curious.",
        },
        {
          id: "lachen",
          text: "It's only the bathrobe! Then Bruno makes a shadow bear, and both of them laugh.",
          place: "kinderzimmer",
          cast: ["tapsi", "bruno"],
          picture:
            "At night; Tapsi in pyjamas holds the small yellow flashlight, and Bruno in pyjamas kneels on his mattress on the rug and holds up his paws in the beam, making a big round shadow bear head on the wall next to the blue bathrobe on its hook; Tapsi and Bruno both laugh out loud.",
        },
        {
          id: "schlafen_beide",
          text: "The night light stays on. The bunny keeps watch, and Tapsi and Bruno fall asleep.",
          place: "kinderzimmer",
          cast: ["tapsi", "bruno"],
          picture:
            "At night by the soft glow of the night light; Tapsi in pyjamas sleeps in the bed under the blue blanket, the plush bunny sitting upright beside the pillow as if keeping watch, the small yellow flashlight on the night table; Bruno in pyjamas sleeps on his mattress on the rug under his red blanket, hugging his teddy.",
        },
        {
          id: "morgen_bruno",
          text: "In the morning Bruno says: “Tonight I'll make a shadow bear at home too!”",
          place: "kinderzimmer",
          cast: ["tapsi", "bruno"],
          picture:
            "Bright morning sunlight through the big window; Bruno in pyjamas sits on his mattress on the rug and holds up both paws in the shape of a bear head, grinning; Tapsi in pyjamas sits on the edge of the bed with the plush bunny and laughs; the small night light is switched off.",
        },
      ],
    },
  ],
};
