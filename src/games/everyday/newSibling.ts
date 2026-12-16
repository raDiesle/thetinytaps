import type { EverydayStory } from "./stories";

// „A Baby Is Coming“ (idea H-12, 16 December 2026): the first long story of the book, some thirty pages instead of ten
// (user feedback, 16 December 2026: the stories of 8 to 12 pages are „ganz schön kurz“) – long enough to be read a
// section at a time while the belly grows, and again once the baby is there. Bruno hears of it early and in seasons, not
// months (KidsHealth), sees his own baby photo, helps with the cot, and is told honestly that the baby can't play yet
// but drinks, sleeps and cries – never that it comes as a playmate (Familienhandbuch). Grandma stays while Mama is at the
// hospital; at the first visit Mama's arms are free for him. Then come the hard weeks: waiting, wanting to be a baby
// again, which he may (AAP), and „Take the baby away again!“ – Papa lets him be angry, never lets Juna be hurt, and gives
// him words for what he needs: „Now me!“, the step of his own. It ends with what only Bruno can do: hum the evening song
// of „We're Moving“ until Juna is quiet. Juna is never alone with Bruno in a picture. Nobody tells Bruno to be big now:
// he may be big and little. Written English first (root CLAUDE.md), translated into every app language (`<language>.ts`).

/** „A Baby Is Coming“: from the news and the growing belly, past Grandma's stay and the hard weeks, to Juna's first smile. */
export const NEW_SIBLING: EverydayStory = {
  id: "geschwister",
  emoji: "👶",
  sort: "alltag",
  cover: "finger",
  long: true,
  chapters: [
    {
      id: "bauch",
      title: "A baby is growing",
      pages: [
        {
          id: "neuigkeit",
          text: "Mama and Papa have news. “A baby is growing in my tummy,” says Mama. “It belongs to our family.”",
          place: "zuhause",
          cast: ["bruno", "mama_baer", "papa"],
          picture:
            "Mama Bear and Papa Bear sit side by side on the sofa with Bruno between them; Mama Bear, still slim, has one paw on her tummy and tells Bruno something lovely, Papa Bear has an arm round both; Bruno looks up at her with big, surprised eyes and an open mouth.",
        },
        {
          id: "waechst",
          text: "The leaves fall, then the snow comes. And Mama's tummy gets rounder and rounder.",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Outside the window thick snowflakes fall. Mama Bear stands in the middle of the rug, seen from the side, both paws on her big round belly; Bruno stands right in front of her, also from the side, and sticks out his own little tummy as far as he can to compare, both laughing.",
        },
        {
          id: "tritt",
          text: "Bruno puts his paw on the tummy. Bump! “The baby kicked me!” he laughs.",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Mama Bear sits on the sofa, leaning back, with her big round belly; Bruno kneels beside her on the sofa with one paw flat on her belly and laughs in surprise, eyes wide; Mama Bear smiles at him.",
        },
        {
          id: "foto",
          text: "Mama shows him an old photo. “That's you, Bruno. You were just as tiny, and I carried you everywhere.”",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Mama Bear with her big round belly sits on the rug, leaning against the sofa, Bruno snuggled against her side; together they hold one baby photo, and Bruno points at it, amazed and proud.",
        },
      ],
    },
    {
      id: "vorbereiten",
      title: "Getting everything ready",
      pages: [
        {
          id: "bettchen",
          text: "Papa builds a little cot beside the big bed. Bruno passes him the wooden bars, one by one.",
          place: "baeren_schlafzimmer",
          cast: ["bruno", "papa"],
          picture:
            "Papa Bear kneels on the floor beside the big bed in front of the half-finished baby cot and fits a wooden bar into it; Bruno stands next to him and holds out the next light wooden bar with both paws, eager and proud.",
        },
        {
          id: "strampler",
          text: "Bruno finds his old yellow romper. “Much too small for me!” he says. “Just right for the baby.”",
          place: "baeren_schlafzimmer",
          cast: ["bruno", "mama_baer"],
          picture:
            "Mama Bear with her big round belly sits on the edge of the big bed with a small pile of folded baby clothes beside her; Bruno stands in front of her and holds the tiny yellow romper up against his own chest, where it is far too small, and laughs; the finished baby cot stands empty beside the bed.",
        },
        {
          id: "spielen",
          text: "“Can the baby play ball with me?” – “Not yet. First it drinks, it sleeps and it cries.”",
          place: "zuhause",
          cast: ["bruno", "papa"],
          picture:
            "Bruno stands on the rug hugging his small striped ball and looks up with a questioning face; Papa Bear sits on the floor in front of him and explains kindly, his two paws held only a little apart to show how small the baby will be.",
        },
        {
          id: "lieb",
          text: "“Will you still love me then?” asks Bruno. “Always,” says Mama. “Love doesn't run out. It grows.”",
          place: "neues_zimmer",
          cast: ["bruno", "mama_baer"],
          picture:
            "It is evening, with warm lamp light and a dark-blue sky outside the window. Bruno in pyjamas sits in Bruno's bed under the blanket, his small brown plush teddy in his arm, and looks up a little worried; Mama Bear with her big round belly sits on the edge of the bed, holds his face gently in both paws and smiles at him with love.",
        },
        {
          id: "plan",
          text: "“When the baby comes, Grandma stays with you,” says Papa. “And soon after, we all come home.”",
          place: "zuhause",
          cast: ["bruno", "papa", "mama_baer"],
          picture:
            "Mama Bear with her big round belly sits on the sofa and lays the tiny yellow romper into an open blue hospital bag beside her; Papa Bear crouches on the rug in front of Bruno, one paw on his shoulder, and tells him something calmly; Bruno listens and nods.",
        },
      ],
    },
    {
      id: "oma",
      title: "Grandma stays with Bruno",
      pages: [
        {
          id: "los",
          text: "It's time! Grandma is here. Mama gives Bruno a big kiss: “See you soon, my Bruno.”",
          place: "zuhause",
          cast: ["bruno", "mama_baer", "papa", "oma"],
          picture:
            "Early morning, pale light in the window. Mama Bear with her big round belly bends down to Bruno in pyjamas and kisses him on the forehead; Grandma Bear stands right behind Bruno with both paws on his shoulders; Papa Bear waits at the side with the closed blue hospital bag in his paw, excited and happy.",
        },
        {
          id: "backen",
          text: "Grandma and Bruno bake buns: one for Papa, one for Mama and one for Bruno.",
          place: "kueche",
          cast: ["bruno", "oma"],
          picture:
            "It is daytime, bright light in the window. Bruno kneels on the wooden child's chair at the table and presses a small ball of dough flat with both paws, a little flour on his nose; Grandma Bear stands beside him and puts a round bun on a baking tray, where two round buns already lie – three buns in all.",
        },
        {
          id: "vermissen",
          text: "At bedtime Bruno misses Mama. Grandma sings the evening song and stays until he sleeps.",
          place: "neues_zimmer",
          cast: ["bruno", "oma"],
          picture:
            "It is night, a small warm lamp is lit. Bruno in pyjamas lies in Bruno's bed and hugs his small brown plush teddy, a little sad, his eyes nearly closing; Grandma Bear sits on a chair right beside the bed, strokes his head and sings softly.",
        },
        {
          id: "anruf",
          text: "In the morning the phone rings. “The baby is here!” calls Papa. “Your sister's name is Juna.”",
          place: "zuhause",
          cast: ["bruno", "oma"],
          picture:
            "Bright morning light. Grandma Bear sits on the sofa and holds Grandma's phone to Bruno's ear; Bruno in pyjamas kneels beside her on the sofa and listens, his mouth open with joy, both paws in the air; Grandma Bear beams.",
        },
      ],
    },
    {
      id: "hallo",
      title: "Hello, baby!",
      pages: [
        {
          id: "umarmen",
          text: "Bruno visits Mama at the hospital. First of all she hugs him, for a long, long time.",
          place: "wochenzimmer",
          cast: ["bruno", "mama_baer", "papa", "baby"],
          picture:
            "Mama Bear sits on the edge of her hospital bed and hugs Bruno tightly with both arms, her cheek on his head, her eyes closed; Bruno hugs her back with all his might; Juna the baby lies asleep in the little see-through baby bed on wheels at the other side, and Papa Bear stands beside it with one paw on its edge, smiling.",
        },
        {
          id: "winzig",
          text: "Then he looks into the little bed. How tiny Juna is! Her whole paw is as small as Bruno's nose.",
          place: "wochenzimmer",
          cast: ["bruno", "papa", "baby"],
          picture:
            "Papa Bear lifts Bruno up on his arm so he can look down into the little see-through baby bed on wheels, where Juna the baby lies on her back asleep, one tiny paw beside her face; Bruno touches his own nose and gazes at her in wonder.",
        },
        {
          id: "finger",
          text: "“Hello, I'm Bruno,” he whispers. Juna holds on to his finger, very tightly.",
          place: "wochenzimmer",
          cast: ["bruno", "mama_baer", "baby"],
          picture:
            "Close to each other on the hospital bed: Mama Bear sits leaning on her pillows with Juna the baby in her arm, Bruno kneels right beside them and holds out one finger; Juna's tiny paw is closed tightly round his finger, her eyes a little open; Bruno smiles, moved and very gentle.",
        },
        {
          id: "broetchen",
          text: "Bruno gives Mama the bun he baked. “The best bun in the whole world!” she says.",
          place: "wochenzimmer",
          cast: ["bruno", "mama_baer", "papa", "baby"],
          picture:
            "Mama Bear sits in her hospital bed and bites happily into a round bun, Bruno sits close beside her on the bed and watches her proudly; Papa Bear sits on the chair next to the bed with Juna the baby asleep in his arms.",
        },
      ],
    },
    {
      id: "anders",
      title: "Everything is different",
      pages: [
        {
          id: "daheim",
          text: "Now Juna lives here too. She drinks and she sleeps. And she cries, really loudly: Waaah!",
          place: "zuhause",
          cast: ["bruno", "papa", "baby"],
          picture:
            "Papa Bear walks across the rug with Juna the baby on his shoulder, who cries with her mouth wide open, and pats her back gently, a little tired; Bruno stands beside them and covers both ears with his paws, his face screwed up.",
        },
        {
          id: "warten",
          text: "“Mama, play with me!” – “In a moment, Bruno. Juna is drinking.” In a moment takes so long.",
          place: "zuhause",
          cast: ["bruno", "mama_baer", "baby"],
          picture:
            "Mama Bear sits on the sofa with Juna the baby close in her arm, drinking under a light white cloth over Mama's shoulder; Mama Bear looks over at Bruno, kind and a little sorry; Bruno sits alone on the rug in front with his small striped ball in his lap, chin on his paws, bored and a little sad.",
        },
        {
          id: "babysein",
          text: "Now Bruno wants to be a baby too. He curls up on Mama's lap: “Waaah! I'm tiny!”",
          place: "zuhause",
          cast: ["bruno", "mama_baer", "papa", "baby"],
          picture:
            "Bruno lies curled up like a baby across Mama Bear's lap on the sofa, his arms and legs pulled in, looking up at her to see what she says; Mama Bear looks down at him, surprised and smiling; at the other end of the sofa Papa Bear sits with Juna the baby asleep in his arms.",
        },
        {
          id: "wiegen",
          text: "Mama rocks him to and fro. “You may be big, and you may be little. You are always my Bruno.”",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Close up on the sofa: Mama Bear rocks Bruno in both arms like a baby, her forehead against his; Bruno has closed his eyes and smiles, completely happy, one paw on her cheek.",
        },
      ],
    },
    {
      id: "zuviel",
      title: "When it's all too much",
      pages: [
        {
          id: "turm",
          text: "Crash! Bruno's tower falls down, but Juna is crying and nobody looks. “Take the baby away again!”",
          place: "zuhause",
          cast: ["bruno", "mama_baer", "papa", "baby"],
          picture:
            "In front Bruno stands on the rug beside his fallen tower of blocks, fists clenched, his mouth wide open in a shout, tears of anger in his eyes; at the back by the sofa Mama Bear holds crying Juna the baby, and Papa Bear bends over her; both grown-ups turn their heads to Bruno just now.",
        },
        {
          id: "darf",
          text: "Papa kneels down beside him. “It's hard to share Mama and Papa. You may be angry.”",
          place: "zuhause",
          cast: ["bruno", "papa"],
          picture:
            "Papa Bear kneels on the rug in front of Bruno at his eye height and looks at him warmly, both paws open, offering his arms; Bruno still has his fists clenched and a tear on his cheek, but looks at him; a few blocks lie round them.",
        },
        {
          id: "stampfen",
          text: "“Stamp as hard as you like. But hurting Juna is never okay. I look after you both.”",
          place: "zuhause",
          cast: ["bruno", "papa"],
          picture:
            "Bruno stamps on the rug with one foot high in the air and roars like a little lion; Papa Bear stands beside him and stamps along, one foot in the air too, calm and friendly; a few blocks lie at the side.",
        },
        {
          id: "jetztich",
          text: "“And when you need us, say: Now me!” Bruno tries it out, loud and clear: “Now me!”",
          place: "zuhause",
          cast: ["bruno", "papa", "mama_baer", "baby"],
          picture:
            "Bruno stands upright in the middle of the rug, one paw on his own chest, and calls something out loud and clear, brave and almost laughing; Papa Bear crouches beside him and nods; on the sofa Mama Bear, with Juna the baby now quiet in her arm, looks straight at Bruno and smiles.",
        },
        {
          id: "brunozeit",
          text: "Mama puts Juna in Papa's arms. Now it's Bruno time: only Mama, Bruno and the green book.",
          place: "neues_zimmer",
          cast: ["bruno", "mama_baer"],
          picture:
            "Daylight. Mama Bear sits on the floor, leaning against Bruno's bed, with Bruno on her lap in both her arms; together they look at his green picture book, Bruno points at something in it and laughs; the door is closed, nobody else is there.",
        },
      ],
    },
    {
      id: "kann",
      title: "What Bruno can do",
      pages: [
        {
          id: "windel",
          text: "Bruno wants to help. He fetches the fresh nappy, and Papa changes Juna.",
          place: "baeren_schlafzimmer",
          cast: ["bruno", "papa", "baby"],
          picture:
            "Juna the baby lies in her romper on a changing mat on the big bed and kicks her legs; Papa Bear bends over her, one paw always on her tummy; Bruno stands beside him on tiptoe and holds up a fresh nappy to him with both paws, proud.",
        },
        {
          id: "summen",
          text: "Juna cries and cries. Bruno hums the evening song, very softly. Juna listens … and goes quiet.",
          place: "baeren_schlafzimmer",
          cast: ["bruno", "papa", "baby"],
          picture:
            "Evening, soft lamp light. Juna the baby lies in the baby cot beside the big bed and looks with big eyes at Bruno, who stands at the cot, his face close to the bars, and hums to her with softly closed eyes; Papa Bear stands right behind him, amazed, one paw on the cot.",
        },
        {
          id: "kinderwagen",
          text: "On their walk Bruno helps to push the pram. “This is Juna!” he tells the birds. “My sister!”",
          place: "heimweg",
          cast: ["bruno", "mama_baer", "baby"],
          picture:
            "Mama Bear and Bruno push the dark-blue pram together along the path, Bruno walking between her arms with both paws on the lower bar; he calls up happily to three small birds on a hedge; Juna the baby lies in the pram, only her face and one paw peeking out.",
        },
        {
          id: "laecheln",
          text: "And one morning Juna smiles for the very first time. She smiles at Bruno!",
          place: "zuhause",
          cast: ["bruno", "mama_baer", "baby"],
          picture:
            "Bright spring morning light. Juna the baby lies on her back on a soft white blanket on the rug and smiles with her whole face up at Bruno, who lies on his tummy right in front of her, chin on his paws, and beams back at her; Mama Bear sits close beside them, one paw on the blanket, touched.",
        },
        {
          id: "alle",
          text: "In the evening they all snuggle up: Papa, Mama, Bruno and Juna. There's room for everyone.",
          place: "baeren_schlafzimmer",
          cast: ["bruno", "mama_baer", "papa", "baby"],
          picture:
            "Evening, warm lamp light. The whole family sits close together on the big bed, leaning on the pillows: Mama Bear with Juna the baby awake in her arm, Papa Bear on the other side, and Bruno in pyjamas right in the middle between them with his small brown plush teddy, one arm round Mama, everyone happy and calm.",
        },
      ],
    },
  ],
};
