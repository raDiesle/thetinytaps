import type { EverydayStory } from "./stories";

// „The Tasting Plate“ (idea U-13, 8 December 2026): something new lies on Bruno's plate, broccoli. „Yuck!“ – and Papa
// Bear says „You don't have to eat it.“ Bruno explores it step by step on his own: looks, sniffs, taps it, licks it once
// and puts it back on his little tasting plate. Papa simply eats his own. A few days later Bruno bites off a tiny piece,
// and when he has had enough, that is fine too. Told wholly without pressure: the grown-up decides what is on the table,
// the child how much it eats; nothing is rewarded or punished, and the child need not eat anything. Written English first
// (root CLAUDE.md), translated into every app language (`<language>.ts`). Every page is in the bears' kitchen (`pictures.ts`).

/** „The Tasting Plate“: from „Yuck!“, past looking, sniffing and licking, to a tiny bite another day. */
export const TASTING: EverydayStory = {
  id: "probieren",
  emoji: "🥦",
  sort: "alltag",
  cover: "baeh",
  chapters: [
    {
      id: "neu",
      title: "Something new",
      pages: [
        {
          id: "tisch",
          text: "Dinner time! Bruno climbs onto his chair. What's on his plate today?",
          place: "kueche",
          cast: ["bruno", "papa"],
          picture:
            "Bruno climbs onto his wooden child's chair at the kitchen table, curious, looking at his blue plate; Papa Bear sits down at the table beside him with his own plate, smiling.",
        },
        {
          id: "brokkoli",
          text: "There are potatoes. And something new: a little green tree. That's broccoli!",
          place: "kueche",
          cast: ["bruno", "papa"],
          picture:
            "Bruno sits at the table and looks down at his blue plate in surprise: a few small potatoes and one floret of broccoli lie on it; Papa Bear points at the broccoli with a friendly face.",
        },
        {
          id: "baeh",
          text: "Bruno pulls a face. “Yuck!” Papa says: “You don't have to eat it.”",
          place: "kueche",
          cast: ["bruno", "papa"],
          picture:
            "Bruno leans back from his blue plate, nose wrinkled, tongue out, a very doubtful face at the broccoli floret; Papa Bear beside him stays calm and relaxed, an open paw on the table, no fuss.",
        },
      ],
    },
    {
      id: "erkunden",
      title: "Look, sniff, touch",
      pages: [
        {
          id: "schauen",
          text: "Bruno looks at the broccoli closely. It looks like a tiny tree.",
          place: "kueche",
          cast: ["bruno", "papa"],
          picture:
            "Bruno bends low over his blue plate and studies the broccoli floret with big curious eyes, nose close to it; Papa Bear eats his own dinner beside him and does not watch Bruno.",
        },
        {
          id: "riechen",
          text: "He sniffs it. Sniff, sniff. It smells green.",
          place: "kueche",
          cast: ["bruno", "papa"],
          picture:
            "Bruno holds the broccoli floret up to his nose in one paw and sniffs it, eyes half closed, thinking hard; Papa Bear beside him smiles a little and eats.",
        },
        {
          id: "tippen",
          text: "He taps it with one finger. It feels bumpy, like a little sponge.",
          place: "kueche",
          cast: ["bruno", "papa"],
          picture:
            "The broccoli floret lies on Bruno's blue plate; Bruno pokes its bumpy top with one finger, surprised and curious; Papa Bear beside him looks on calmly.",
        },
      ],
    },
    {
      id: "lecken",
      title: "Just one lick",
      pages: [
        {
          id: "lecken",
          text: "Then he licks it, very quickly. Lick! And back it goes onto his little tasting plate.",
          place: "kueche",
          cast: ["bruno", "papa"],
          picture:
            "Bruno has just licked the broccoli floret with the tip of his tongue, a funny surprised face, and puts it down on the small yellow tasting plate beside his blue plate; Papa Bear nods at him, relaxed.",
        },
        {
          id: "papa",
          text: "Papa eats his broccoli. Crunch, crunch! Bruno watches him.",
          place: "kueche",
          cast: ["bruno", "papa"],
          picture:
            "Papa Bear bites into a broccoli floret from his own plate with a happy face; Bruno sits beside him, chin in his paws, and watches Papa with great interest, the broccoli resting on his small yellow tasting plate.",
        },
      ],
    },
    {
      id: "wieder",
      title: "Another day",
      pages: [
        {
          id: "wieder",
          text: "A few days later there's broccoli again. Bruno looks, sniffs and licks.",
          place: "kueche",
          cast: ["bruno", "papa"],
          picture:
            "Another dinner at the same kitchen table: Bruno holds a broccoli floret close to his nose and sniffs it, already a little less doubtful; Papa Bear sits beside him with his own plate.",
        },
        {
          id: "beissen",
          text: "And then he bites off a tiny piece. Crunch! He chews and chews.",
          place: "kueche",
          cast: ["bruno", "papa"],
          picture:
            "Bruno chews with puffed cheeks, eyes wide, thinking about the taste, a little bitten broccoli floret in his paw; Papa Bear beside him watches quietly with a warm smile.",
        },
        {
          id: "genug",
          text: "“More?” asks Papa. “No, that's enough,” says Bruno. And that's fine.",
          place: "kueche",
          cast: ["bruno", "papa"],
          picture:
            "Bruno puts the rest of the broccoli floret back on the small yellow tasting plate and happily eats a potato instead; Papa Bear beside him nods, relaxed and content.",
        },
      ],
    },
  ],
};
