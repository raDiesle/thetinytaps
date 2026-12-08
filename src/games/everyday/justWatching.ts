import type { EverydayStory } from "./stories";

// „Just Watching First“ (idea U-41, 8 December 2026): the playground is full and loud, and Bruno stays at the edge with
// Grandma Bear. Grandma doesn't push („Let's just watch for a while.“); Bruno watches from her lap, then digs in the
// sandpit next to Tapsi, each on their own, until Tapsi pushes the digger over – and soon they bake sand cakes together.
// Little children play side by side first, only later together; watching is a beginning, not a problem, and a child is
// never called „shy“ in front of others (Grandma Bear instead of the idea's Grandpa: she is drawn already). Written
// English first (root CLAUDE.md), translated into every app language. The playground and the way home.

/** „Just Watching First“: from the loud playground over Grandma's lap and side-by-side digging to sand cakes together. */
export const JUST_WATCHING: EverydayStory = {
  id: "zuschauen",
  emoji: "👫",
  sort: "angst",
  cover: "buddeln",
  chapters: [
    {
      id: "laut",
      title: "So many children",
      pages: [
        {
          id: "ankommen",
          text: "Bruno and Grandma come to the playground. It's full and loud!",
          place: "spielplatz",
          cast: ["bruno", "oma", "ole", "ida"],
          picture:
            "Bruno and Grandma stand at the edge of the playground hand in paw; Ole whizzes down the red slide shouting and Ida swings high on a swing, laughing loudly; Bruno looks at them with big eyes.",
        },
        {
          id: "festhalten",
          text: "Bruno holds Grandma's paw tight and stays at the edge.",
          place: "spielplatz",
          cast: ["bruno", "oma", "ole", "ida"],
          picture:
            "Bruno presses against Grandma's legs at the edge of the grass and holds her paw tight with a shy, unsure face; Ole and Ida run past in the background chasing each other.",
        },
        {
          id: "schauen",
          text: "Grandma doesn't push. “Let's just watch for a while.”",
          place: "spielplatz",
          cast: ["bruno", "oma", "ole", "ida"],
          picture:
            "Grandma sits down on the wooden bench and lifts Bruno onto her lap with a calm, warm smile; in the background Ole climbs up the slide and Ida swings.",
        },
      ],
    },
    {
      id: "nebeneinander",
      title: "Side by side",
      pages: [
        {
          id: "zuschauen",
          text: "From Grandma's lap Bruno watches the big children slide and swing.",
          place: "spielplatz",
          cast: ["bruno", "oma", "ole", "ida"],
          picture:
            "Bruno sits on Grandma's lap on the bench and watches closely, his face curious now; Ole slides down the red slide and Ida swings; Grandma watches with him.",
        },
        {
          id: "sand",
          text: "Then Bruno goes to the sandpit. A little fox is digging there: Tapsi.",
          place: "spielplatz",
          cast: ["bruno", "oma", "tapsi", "papa_fuchs"],
          picture:
            "Bruno carries his bucket towards the sandpit and looks at Tapsi, who sits in the sand digging with the digger; Grandma and Papa sit on the bench at the back and watch.",
        },
        {
          id: "buddeln",
          text: "Bruno digs on his own, right next to Tapsi. Each one plays alone.",
          place: "spielplatz",
          cast: ["bruno", "oma", "tapsi", "papa_fuchs"],
          picture:
            "Bruno and Tapsi sit side by side in the sandpit, each busy alone: Bruno fills his bucket with his paws, Tapsi digs with the digger; Grandma and Papa sit on the bench at the back.",
        },
      ],
    },
    {
      id: "zusammen",
      title: "Playing together",
      pages: [
        {
          id: "bagger",
          text: "Tapsi pushes the digger over to Bruno. Bruno fills its scoop with sand.",
          place: "spielplatz",
          cast: ["bruno", "oma", "tapsi", "papa_fuchs"],
          picture:
            "In the sandpit Tapsi pushes the digger over to Bruno with a friendly look; Bruno scoops sand into its little scoop and smiles for the first time; Grandma and Papa watch from the bench.",
        },
        {
          id: "kuchen",
          text: "Soon they bake sand cakes together – one with the bucket, one with the digger.",
          place: "spielplatz",
          cast: ["bruno", "oma", "tapsi", "papa_fuchs"],
          picture:
            "Bruno and Tapsi kneel together in the sandpit and laugh; Bruno tips his bucket over to make a round sand cake, Tapsi brings more sand with the digger; three little sand cakes stand in a row; Grandma and Papa smile on the bench.",
        },
        {
          id: "heim",
          text: "On the way home Bruno says: “Tomorrow I'll play with Tapsi again!”",
          place: "heimweg",
          cast: ["bruno", "oma"],
          picture: "Bruno walks home beside Grandma on the path, swinging his bucket and chatting happily up at her; Grandma listens with a smile.",
        },
      ],
    },
  ],
};
