import type { EverydayStory } from "./stories";

// „Who Lives in the Shadow?“ (idea U-06, 7 December 2026): lights out, and a big shadow on Tapsi's wall. Papa Fox comes
// at once and takes the fright seriously – never laughs or says „there's nothing there“ – and lets Tapsi find out with
// the flashlight in Tapsi's own paw: it is the bathrobe on its hook. Then Tapsi makes shadow animals, the night light
// stays on, the bunny keeps watch and Tapsi falls asleep. No „monster spray“ instead of listening (U-06). Written
// English first (root CLAUDE.md), translated into every app language (`<language>.ts`). Every page is in Tapsi's room
// at night, the room of „Schnullerfee“ (`pictures.ts`). Fear of the dark is common around three.

/** „Who Lives in the Shadow?“: from lights out and a big shadow, past Papa and the flashlight, to sleep. */
export const SHADOW: EverydayStory = {
  id: "schatten",
  emoji: "🔦",
  sort: "angst",
  cover: "schatten",
  unfinished: true,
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
  ],
};
