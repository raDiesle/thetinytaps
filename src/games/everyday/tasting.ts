import type { EverydayStory } from "./stories";

// „The Tasting Plate“ (idea U-13, 8 December 2026): something new lies on Bruno's plate, broccoli. „Yuck!“ – and Papa
// Bear says „You don't have to eat it.“ Bruno explores it step by step on his own: looks, sniffs, taps it, licks it once
// and puts it back on his little tasting plate. Papa simply eats his own. A few days later Bruno bites off a tiny piece,
// and when he has had enough, that is fine too. Told wholly without pressure: the grown-up decides what is on the table,
// the child how much it eats; nothing is rewarded or punished, and the child need not eat anything. Written English first
// (root CLAUDE.md), translated into every app language (`<language>.ts`). Every page is in the bears' kitchen (`pictures.ts`).
//
// Made long on 21 December 2026 (user request: every everyday story about thirty pages), keeping every page it had. A
// tired evening is hard: pumpkin, „It's all yucky!“, tears because the rice touches it; Papa stays calm, and the tasting
// plate helps – Bruno moves the pumpkin over himself and eats a little rice. Cooking together on Saturday, Bruno washes a
// red pepper and tries a strip in his steps (look, sniff, touch, lick) – crunch, sweet. At the Kita he shows Tapsi those
// steps with beetroot (Mia says what Papa says), and in the garden he picks peas and tastes one. At dinner he puts the
// broccoli on his tasting plate himself. The new rooms are the Kita's play room and the bears' garden.

/** „The Tasting Plate“: from „Yuck!“, past looking, sniffing and licking, to a tiny bite another day. */
export const TASTING: EverydayStory = {
  id: "probieren",
  emoji: "🥦",
  sort: "alltag",
  cover: "baeh",
  long: true,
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
    {
      id: "schwer",
      title: "A hard evening",
      pages: [
        {
          id: "muede",
          text: "Another evening Bruno is very tired. On his plate: rice and something new and orange – pumpkin.",
          place: "kueche",
          cast: ["bruno", "papa"],
          picture:
            "In warm evening light, Bruno sits in his wooden child's chair at the kitchen table, rubbing one eye, very tired; on his blue plate lie rice and a few orange pieces of pumpkin; Papa Bear sits beside him with his own plate.",
        },
        {
          id: "alles",
          text: "“Yuck! It's all yucky!” Bruno pushes his plate away. The rice is touching the pumpkin!",
          place: "kueche",
          cast: ["bruno", "papa"],
          picture:
            "Bruno pushes his blue plate away with both paws and shouts with a cross face, the rice and the orange pumpkin pieces touching on the plate; Papa Bear sits beside him, calm.",
        },
        {
          id: "weinen",
          text: "Bruno cries. Papa stays calm: “You're tired. You don't have to eat it.”",
          place: "kueche",
          cast: ["bruno", "papa"],
          picture:
            "Bruno sits in his child's chair and cries, his blue plate pushed away; Papa Bear sits close beside him and lays a big paw gently on his back, calm and kind.",
        },
        {
          id: "rueber",
          text: "Papa puts the tasting plate beside him. Bruno moves the pumpkin over, piece by piece.",
          place: "kueche",
          cast: ["bruno", "papa"],
          picture:
            "Bruno, his tears drying, moves the orange pumpkin pieces from his blue plate onto the small yellow tasting plate one by one with his spoon; Papa Bear sits beside him and watches calmly.",
        },
        {
          id: "reis",
          text: "Now the rice is just rice. Bruno eats a little and leans on Papa. That's enough for today.",
          place: "kueche",
          cast: ["bruno", "papa"],
          picture:
            "Bruno eats a spoonful of rice from his blue plate, sleepy, leaning against Papa Bear's arm, the orange pumpkin pieces lying on the small yellow tasting plate; Papa Bear holds him and smiles.",
        },
      ],
    },
    {
      id: "kochen",
      title: "Cooking together",
      pages: [
        {
          id: "helfen",
          text: "On Saturday Bruno helps Papa cook. He stands on a little stool at the counter.",
          place: "kueche",
          cast: ["bruno", "papa"],
          picture:
            "In bright morning light, Bruno stands on a small wooden step stool at the kitchen counter in front of the green cupboards, proud; Papa Bear stands beside him and puts a red bell pepper and a bowl of water on the counter.",
        },
        {
          id: "waschen",
          text: "Bruno washes a red pepper in a bowl of water. Splish, splash!",
          place: "kueche",
          cast: ["bruno", "papa"],
          picture:
            "Bruno, on the small wooden step stool at the counter, washes a red bell pepper in the bowl of water with both paws, splashing a little and laughing; Papa Bear stands beside him with a tea towel and laughs too.",
        },
        {
          id: "aufschneiden",
          text: "Papa cuts it open. Inside it's hollow, with little white seeds. Bruno looks closely.",
          place: "kueche",
          cast: ["bruno", "papa"],
          picture:
            "Papa Bear has cut the red bell pepper in half on a wooden board on the counter, the knife laid down far from Bruno; Bruno, on the small wooden step stool, peers into one hollow half with its little white seeds, amazed.",
        },
        {
          id: "streifen",
          text: "Red strips go onto Papa's plate – and a few onto Bruno's tasting plate.",
          place: "kueche",
          cast: ["bruno", "papa"],
          picture:
            "At the kitchen table, a few strips of red bell pepper lie on Papa Bear's plate and three on the small yellow tasting plate beside Bruno's blue plate; Bruno looks at them, curious, and Papa sits beside him.",
        },
        {
          id: "knack",
          text: "Look, sniff, touch, lick… crunch! “It's sweet!” says Bruno.",
          place: "kueche",
          cast: ["bruno", "papa"],
          picture:
            "Bruno bites into a strip of red bell pepper, his eyes wide with surprise and delight; Papa Bear beside him smiles warmly, the other strips on the small yellow tasting plate.",
        },
      ],
    },
    {
      id: "kita",
      title: "Lunch at the Kita",
      pages: [
        {
          id: "mittag",
          text: "At the Kita there's lunch at the little round table. Today there's something purple: beetroot.",
          place: "kita_raum",
          cast: ["bruno", "tapsi", "mia"],
          picture:
            "At lunch time at the daycare, Bruno, Tapsi and Mia sit on the small chairs at the low round wooden table, each with a small white plate of potatoes and a few purple pieces of beetroot; Bruno looks at the purple pieces, curious.",
        },
        {
          id: "tapsi",
          text: "Tapsi says: “Yuck!” Mia says: “You don't have to eat it.”",
          place: "kita_raum",
          cast: ["bruno", "tapsi", "mia"],
          picture:
            "Tapsi leans back from the small white plate with a wrinkled nose and tongue out at the purple beetroot; Mia sits beside Tapsi at the low round table, calm and kind; Bruno watches from his small chair.",
        },
        {
          id: "zeigen",
          text: "Bruno whispers to Tapsi: “Look first. Then sniff. Then touch.”",
          place: "kita_raum",
          cast: ["bruno", "tapsi", "mia"],
          picture:
            "Bruno leans over to Tapsi at the low round table and whispers, holding up one purple piece of beetroot to show; Tapsi listens closely; Mia smiles at both of them.",
        },
        {
          id: "lila",
          text: "Bruno licks a piece. His tongue turns purple! Tapsi laughs and licks one too.",
          place: "kita_raum",
          cast: ["bruno", "tapsi", "mia"],
          picture:
            "Bruno sticks out his tongue, bright purple from the beetroot, and Tapsi laughs out loud and licks a purple piece too; Mia laughs with them at the low round table.",
        },
        {
          id: "tellerchen",
          text: "Mia brings two little plates just for trying. Tapsi puts the beetroot there: “That's enough.”",
          place: "kita_raum",
          cast: ["bruno", "tapsi", "mia"],
          picture:
            "Mia sets two very small green plates on the low round table; Tapsi puts a piece of purple beetroot onto one of them, done with it, and Bruno eats a potato; everyone is relaxed.",
        },
      ],
    },
    {
      id: "garten",
      title: "Peas from the garden",
      pages: [
        {
          id: "erbsen",
          text: "In the garden, peas are growing. Bruno and Papa pick the fat green pods.",
          place: "baerengarten",
          cast: ["bruno", "papa"],
          picture:
            "In the bears' garden on a sunny day, pea plants climb up wooden sticks along the fence, full of fat green pods; Bruno picks a pod and Papa Bear holds a small bowl, both smiling.",
        },
        {
          id: "schote",
          text: "Pop! Bruno opens a pod. Inside, little green balls sit in a row.",
          place: "baerengarten",
          cast: ["bruno", "papa"],
          picture:
            "Bruno sits on the lawn and pops open a green pea pod with his thumbs, the little green peas in a row inside, amazed; Papa Bear kneels beside him with the small bowl.",
        },
        {
          id: "kugel",
          text: "Bruno looks, sniffs, and pops one pea into his mouth. Mmm, sweet!",
          place: "baerengarten",
          cast: ["bruno", "papa"],
          picture: "Bruno pops a single green pea into his mouth, eyes closed, tasting; Papa Bear kneels beside him with the small bowl of peas and smiles.",
        },
        {
          id: "handvoll",
          text: "A few peas go into the bowl for dinner, and a few go into Bruno's mouth.",
          place: "baerengarten",
          cast: ["bruno", "papa"],
          picture:
            "Bruno drops a handful of peas into the small bowl Papa Bear holds and pops another one into his own mouth, cheeks round, laughing; the pea plants climb up the sticks behind them.",
        },
        {
          id: "abendessen",
          text: "At dinner there's broccoli again. Bruno puts a little tree on his tasting plate himself.",
          place: "kueche",
          cast: ["bruno", "papa"],
          picture:
            "At dinner in the kitchen, Bruno takes the broccoli floret from his blue plate and puts it on the small yellow tasting plate himself, a bowl of green peas on the table; Papa Bear sits beside him and smiles.",
        },
      ],
    },
  ],
};
