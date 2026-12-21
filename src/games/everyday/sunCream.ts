import type { EverydayStory } from "./stories";

// „Sunscreen Dots“ (21 December 2026, user feedback: the sun cream at the end of „Little Claws“ is a story of its own):
// the sun is out and Tapsi wants into the garden at once, but the sunscreen is cold and sticky. Mama doesn't insist; she
// holds out the tube, and Tapsi dabs the dots on nose and cheeks alone while Mama rubs them in. Sun hat on and out, in
// the hottest hour they play in the tree's shade, and when it is time for more, Tapsi makes the dots without help. Let
// the child put the cream on itself; shade, a hat and cream again every two hours (its parents' page). A short story.
// Written English first (root CLAUDE.md), translated into every app language (`<language>.ts`). Three of its pages were
// the last section of „Little Claws“ and keep their pictures and recordings; the living room is „Abstillen“'s, the
// garden the one behind it (`pictures.ts`).

/** „Sunscreen Dots“: from „No, it's cold!“ over dabbing the dots alone to the shade of the tree and dots again. */
export const SUN_CREAM: EverydayStory = {
  id: "sonnencreme",
  emoji: "🧴",
  sort: "alltag",
  cover: "punkte",
  chapters: [
    {
      id: "sonne",
      title: "The sun is out",
      pages: [
        {
          id: "sonne",
          text: "The sun is shining! Tapsi wants to go out into the garden right away.",
          place: "wohnzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Bright morning sun through the window; Tapsi stands at the window on tiptoe, pointing out at the sunny green garden, eager to go out; Mama kneels on the rug behind Tapsi with the sun-cream tube in her paw, smiling.",
        },
        {
          id: "kalt",
          text: "Mama opens the sunscreen. “No! It's cold and sticky!” Tapsi turns away.",
          place: "wohnzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Bright morning sun through the window; Tapsi stands on the rug, turned half away with arms crossed and a scrunched-up face; Mama kneels on the rug holding the open sun-cream tube, calm and patient, not reaching for Tapsi.",
        },
      ],
    },
    {
      id: "punkte",
      title: "Sunscreen dots",
      pages: [
        {
          id: "selbst",
          text: "Mama holds out the tube. “Do you want to make the dots yourself?”",
          place: "wohnzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Bright morning sun through the window; Mama kneels on the rug and holds out the sun-cream tube towards Tapsi with a friendly smile; Tapsi looks back over the shoulder, curious now, starting to turn around and reach for it.",
        },
        {
          id: "punkte",
          text: "Tapsi dabs sunscreen dots on nose and cheeks. Dot, dot, dot!",
          place: "wohnzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Bright morning sun through the window; Tapsi stands on the rug and dabs white sun-cream dots on the nose and both cheeks with one finger, very pleased; Mama kneels in front of Tapsi holding the sun-cream tube and laughs.",
        },
        {
          id: "verreiben",
          text: "Mama rubs them in. Tapsi giggles: “That tickles!”",
          place: "wohnzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Mama kneels on the rug and gently rubs in the sun cream on Tapsi's cheeks with her fingertips; Tapsi scrunches up the face and giggles; the sun-cream tube lies on the rug beside them.",
        },
      ],
    },
    {
      id: "draussen",
      title: "Hat and shade",
      pages: [
        {
          id: "raus",
          text: "Sun hat on – and out into the garden!",
          place: "garten",
          cast: ["tapsi", "mama"],
          picture:
            "Tapsi in the yellow sun hat runs happily out across the green grass into the sunshine, arms wide; Mama steps out of the open garden door of the house behind, smiling.",
        },
        {
          id: "schatten",
          text: "When the sun is hottest, Tapsi and Mama play in the shade of the tree.",
          place: "garten",
          cast: ["tapsi", "mama"],
          picture:
            "The shade is the biggest thing in the picture: seen closer, the same round tree as on the page before stands just left of the middle, its trunk right beside the small picnic rug and its crown spreading over it; under the crown a big dark round pool of shade on the grass, the whole rug inside it, and Tapsi in the yellow sun hat and Mama sit on it fully in the shade and roll a big soft red ball to each other, laughing, their fur and clothes drawn in cooler, darker shade colours; only outside the shade do the lawn and the house wall shine bright in the sun.",
        },
        {
          id: "nochmal",
          text: "Later it's time for more sunscreen. Tapsi makes the dots without any help!",
          place: "garten",
          cast: ["tapsi", "mama"],
          picture:
            "Everyone where they were on the page before, the whole picnic rug inside the round tree's big dark shadow, sunny grass only beyond its edge: Tapsi in the yellow sun hat dabs white sun-cream dots on the nose with one finger all on Tapsi's own, proud and smiling; Mama sits beside Tapsi on the small picnic rug holding the sun-cream tube, ready to rub them in.",
        },
      ],
    },
  ],
};
