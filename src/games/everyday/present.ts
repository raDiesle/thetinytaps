import type { EverydayStory } from "./stories";

// „The Present Is for Lina“ (idea U-39, 8 December 2026): Tapsi helps wrap Lina's birthday present, a little red ball
// Tapsi would love to keep. At Lina's door giving is hard; Mama names it („You'd like the ball yourself. That's hard.“),
// and Tapsi gives it anyway – and sees Lina's joy. Every child gets cake, Tapsi goes home with a little party bag, and
// at home Tapsi remembers Lina's face. Giving is hard for toddlers, since „mine“ is only just growing: the feeling is
// named, the child helps wrap, and the other's joy is shown instead of praise. Lina is a little bear girl of Tapsi's age.
// Written English first (root CLAUDE.md), translated into every app language. Tapsi's living room, Lina's door, her party.

/** „The Present Is for Lina“: from wrapping over the hard moment at the door to Lina's joy and a party bag. */
export const PRESENT: EverydayStory = {
  id: "geschenk",
  emoji: "🎁",
  sort: "alltag",
  cover: "freut",
  chapters: [
    {
      id: "geschenk",
      title: "A present for Lina",
      pages: [
        {
          id: "ball",
          text: "Tomorrow is Lina's birthday. Her present is a little red ball – Tapsi likes it a lot.",
          place: "wohnzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "Tapsi sits on the rug and holds the small shiny red ball up close with both paws, gazing at it longingly; Mama sits beside Tapsi with a roll of wrapping paper.",
        },
        {
          id: "einpacken",
          text: "Tapsi helps wrap it: paper around it and a ribbon on top.",
          place: "wohnzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "On the rug Tapsi and Mama wrap the red ball together: Tapsi presses the yellow wrapping paper down with both paws while Mama ties a blue ribbon; the present is nearly done.",
        },
      ],
    },
    {
      id: "tuer",
      title: "At the door",
      pages: [
        {
          id: "tuer",
          text: "Tapsi carries the present to Lina's door – and stops. Tapsi holds it tight.",
          place: "linas_tuer",
          cast: ["tapsi", "mama"],
          picture:
            "Tapsi stands on the doormat in front of Lina's blue front door and clutches the wrapped present to the chest with both arms, looking down, unsure; Mama stands beside Tapsi.",
        },
        {
          id: "schwer",
          text: "Mama kneels down: “You'd like the ball yourself. That's hard.”",
          place: "linas_tuer",
          cast: ["tapsi", "mama"],
          picture:
            "Mama kneels down to Tapsi in front of the blue door and lays a gentle paw on Tapsi's back, looking at Tapsi kindly; Tapsi still holds the present tight, with a sad, torn face.",
        },
        {
          id: "geben",
          text: "Lina opens the door. Tapsi takes a deep breath – and gives her the present.",
          place: "linas_tuer",
          cast: ["tapsi", "mama", "lina", "linas_mama"],
          picture:
            "The blue door stands open; Lina in her paper crown stands in it with her mama behind her; Tapsi holds out the wrapped present to Lina with both arms; Mama stands behind Tapsi and smiles.",
        },
      ],
    },
    {
      id: "freude",
      title: "Lina's joy",
      pages: [
        {
          id: "auspacken",
          text: "Lina tears off the paper. A red ball!",
          place: "geburtstag",
          cast: ["tapsi", "mama", "lina", "linas_mama"],
          picture:
            "Lina sits on the rug and tears the yellow wrapping paper off the present, the red ball peeking out; Tapsi kneels beside her and watches closely; the two mamas watch from the sofa.",
        },
        {
          id: "freut",
          text: "Lina hugs the ball and beams. Tapsi sees her happy face – and smiles too.",
          place: "geburtstag",
          cast: ["tapsi", "mama", "lina", "linas_mama"],
          picture:
            "Lina hugs the red ball to her chest and beams with joy; Tapsi looks at her face and starts to smile too, warm and proud; the two mamas smile at each other on the sofa.",
        },
        {
          id: "kuchen",
          text: "Then there's cake. Every child gets a piece – Tapsi too.",
          place: "geburtstag",
          cast: ["tapsi", "mama", "lina", "linas_mama", "bruno"],
          picture:
            "Lina, Tapsi and Bruno sit at the low party table, each with a slice of the birthday cake on a little plate, munching happily; Lina's mama hands out the last slice, Mama sits beside them.",
        },
      ],
    },
    {
      id: "heim",
      title: "On the way home",
      pages: [
        {
          id: "tuete",
          text: "At goodbye time Lina gives every child a little bag. One for Tapsi!",
          place: "linas_tuer",
          cast: ["tapsi", "mama", "lina", "linas_mama"],
          picture:
            "At the open blue door Lina hands Tapsi a small party bag with a smile; Tapsi takes it with both paws, delighted; Mama holds Tapsi's jacket, Lina's mama waves.",
        },
        {
          id: "seifenblasen",
          text: "At home Tapsi blows bubbles from the bag. “Lina was so happy!”",
          place: "wohnzimmer",
          cast: ["tapsi", "mama"],
          picture:
            "On the rug Tapsi blows soap bubbles from a little wand, the open party bag beside Tapsi; Mama sits close and smiles; shimmering bubbles float through the room.",
        },
      ],
    },
  ],
};
