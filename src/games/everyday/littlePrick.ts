import type { EverydayStory } from "./stories";

// „The Little Prick“ (idea U-04, 7 December 2026): Bruno gets a vaccination. Mama Bear says honestly beforehand that it
// pricks for a moment – never „it won't hurt“ – and Bruno brings his own helpers: Teddy to hold, and blowing out like a
// candle, practised in the waiting room. He sits on Mama's lap for the prick (being held calms best), says „Ouch!“ and
// cries, and crying is fine: Mama holds him. Then he picks his plaster himself and, at home, vaccinates Teddy (playing it
// through helps). The doctor is a bear woman. Written English first (root CLAUDE.md), translated into every app language
// (`<language>.ts`). Bruno and Mama Bear are the ones of „Sleep Tight“, in the same clothes (`pictures.ts`). Also fits a
// blood test; the whole visit to the doctor is H-13.
//
// Made long on 21 December 2026 (user request: every everyday story about thirty pages), keeping every page it had and
// its one trouble, the prick. Before the visit Bruno asks whether he will cry (maybe – crying is allowed), in the
// waiting room he shows Teddy how to blow, and in the evening the arm is a little sore. Weeks later comes one more
// vaccination, and now Bruno knows it pricks: he shouts „No!“ and hides, Mama says his fear out loud and asks what
// helped last time, and they practise blowing at home. In the waiting room it is really hard – he clings to Mama's leg
// and cries –, then he blows all on his own until he is ready, tells the doctor his plan himself and gets through the
// prick with a few tears. At home he plays doctor with Mama and gives her his own sentence: „It will prick for a
// moment. I'll hold you.“ Every page stays in the three rooms of the pages made before, with Bruno and Mama Bear only,
// so the new pictures are drawn from those and Bruno keeps the fur he has there.

/** „The Little Prick“: from „it will prick for a moment“ at home, past the waiting room and the prick, to Teddy's plaster. */
export const LITTLE_PRICK: EverydayStory = {
  id: "pieks",
  emoji: "💉",
  sort: "arzt",
  cover: "pusten",
  long: true,
  chapters: [
    {
      id: "impftag",
      title: "Vaccination day",
      pages: [
        {
          id: "ehrlich",
          text: "Today Bruno gets his vaccination. Mama says: “It will prick for a moment. I'll hold you.”",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Mama Bear kneels on the rug so her eyes are at Bruno's height and explains something gently, one paw on his arm; Bruno stands in front of her holding his small brown plush teddy and listens with big serious eyes.",
        },
        {
          id: "weinen",
          text: "“Will I cry?” asks Bruno. Mama says: “Maybe. It's okay to cry. I'll be right there.”",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Bruno sits beside Mama Bear on the light-brown sofa with his small brown plush teddy on his lap and looks up at her with a worried, asking face; Mama Bear has one arm round him and answers softly and honestly.",
        },
        {
          id: "teddy",
          text: "Bruno takes Teddy along. “Teddy comes too, so I can hold him tight.”",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Bruno hugs his small brown plush teddy tight to his chest and looks determined; Mama Bear stands beside him in the living room holding her handbag, ready to go, and smiles at him.",
        },
      ],
    },
    {
      id: "warten",
      title: "In the waiting room",
      pages: [
        {
          id: "schoss",
          text: "In the waiting room Bruno sits on Mama's lap. He hugs Teddy and looks at the fish.",
          place: "wartezimmer",
          cast: ["bruno", "mama_baer"],
          picture:
            "Mama Bear sits on a chair in the waiting room with Bruno on her lap; Bruno hugs his small brown plush teddy and looks at the round fish tank, a little nervous but curious.",
        },
        {
          id: "pusten",
          text: "Mama shows him how to blow, like blowing out a candle. Bruno blows: fooo!",
          place: "wartezimmer",
          cast: ["bruno", "mama_baer"],
          picture:
            "Bruno sits on Mama Bear's lap on the waiting-room chair, cheeks puffed out, blowing a long breath as if blowing out a candle, the plush teddy in his arms; Mama Bear blows too and smiles at him.",
        },
        {
          id: "teddypusten",
          text: "Bruno shows Teddy how to blow too. Fooo! Now they are both ready.",
          place: "wartezimmer",
          cast: ["bruno", "mama_baer"],
          picture:
            "Bruno sits on Mama Bear's lap on the waiting-room chair and holds his small brown plush teddy high up in both paws in front of his face and blows at it, his cheeks round and puffed and his lips pursed, a few tiny puff lines in the air between his mouth and the teddy; Mama Bear watches and smiles.",
        },
      ],
    },
    {
      id: "pieks",
      title: "The little prick",
      pages: [
        {
          id: "aerztin",
          text: "The doctor says hello. “First I wipe your arm. Then comes a little prick.”",
          place: "sprechzimmer",
          cast: ["bruno", "mama_baer", "aerztin"],
          picture:
            "The doctor crouches in front of Bruno, who sits on Mama Bear's lap on a chair beside the examination couch, and shows him a small cotton pad, explaining kindly; Bruno holds his plush teddy and listens, a little worried; Mama Bear holds him round his tummy.",
        },
        {
          id: "festhalten",
          text: "Mama holds Bruno close. Bruno holds Teddy and blows hard: fooo!",
          place: "sprechzimmer",
          cast: ["bruno", "mama_baer", "aerztin"],
          picture:
            "Bruno sits on Mama Bear's lap and blows hard with puffed cheeks, eyes squeezed shut, hugging his plush teddy; Mama Bear holds him close with both arms; the doctor wipes his upper arm with a cotton pad; no needle is seen.",
        },
        {
          id: "aua",
          text: "Prick! “Ouch!” Bruno cries. Mama holds him: “That hurt. I'm here.”",
          place: "sprechzimmer",
          cast: ["bruno", "mama_baer", "aerztin"],
          picture:
            "Bruno cries on Mama Bear's lap, mouth open, one tear on his cheek, the plush teddy pressed to him; Mama Bear hugs him close and comforts him, her cheek on his head; the doctor beside them presses a small cotton pad on his upper arm, gentle and kind; no needle is seen.",
        },
        {
          id: "vorbei",
          text: "And then it's over. Bruno breathes in and out, and slowly the tears stop.",
          place: "sprechzimmer",
          cast: ["bruno", "mama_baer", "aerztin"],
          picture:
            "Bruno sits on Mama Bear's lap, calmer now, breathing out slowly, the last tear drying on his cheek, holding his plush teddy; Mama Bear strokes his back; the doctor sits on a stool in front of them and smiles warmly.",
        },
      ],
    },
    {
      id: "pflaster",
      title: "The plaster",
      pages: [
        {
          id: "aussuchen",
          text: "Bruno may pick his plaster himself. He takes the one with the yellow stars.",
          place: "sprechzimmer",
          cast: ["bruno", "mama_baer", "aerztin"],
          picture:
            "The doctor holds out a small open box of colourful plasters; Bruno, on Mama Bear's lap with his plush teddy, reaches in and picks one with yellow stars, his face lighting up; Mama Bear smiles.",
        },
        {
          id: "geschafft",
          text: "“It pricked,” says Bruno. “And I blew!” Mama nods: “You blew really hard.”",
          place: "sprechzimmer",
          cast: ["bruno", "mama_baer", "aerztin"],
          picture:
            "Bruno stands on the floor beside Mama Bear and proudly shows the plaster with yellow stars on his upper arm, the plush teddy under his other arm; Mama Bear holds his paw and nods; the doctor waves goodbye from her desk.",
        },
      ],
    },
    {
      id: "zuhause",
      title: "Teddy's turn",
      pages: [
        {
          id: "teddyimpfen",
          text: "At home Bruno is the doctor. “It will prick for a moment, Teddy. Blow!”",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Bruno sits on the rug, very serious, holding his plush teddy on his lap and touching its arm with a toy wooden doctor's syringe without a needle, the plaster with yellow stars on his own upper arm; Mama Bear sits on the sofa behind him and smiles.",
        },
        {
          id: "teddypflaster",
          text: "Then Teddy gets a plaster too, and Bruno holds him tight.",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Bruno sticks a small plaster with yellow stars on his plush teddy's arm and then hugs the teddy tight, happy and proud; Mama Bear sits on the rug beside him with one arm round him.",
        },
        {
          id: "abends",
          text: "In the evening Bruno's arm feels a little sore. Mama strokes it softly, and Bruno snuggles in.",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Evening, warm lamp light and a dark-blue sky in the window. Bruno sits snuggled against Mama Bear on the light-brown sofa, the plaster with yellow stars on his upper arm; Mama Bear gently strokes his arm beside the plaster; his small brown plush teddy lies in his lap.",
        },
      ],
    },
    {
      id: "nochmal",
      title: "One more vaccination",
      pages: [
        {
          id: "bescheid",
          text: "A few weeks later Mama says: “Tomorrow you get one more vaccination.”",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Mama Bear kneels on the round green rug at Bruno's height and tells him something gently and honestly; Bruno stands in front of her with his small brown plush teddy, a small plaster with yellow stars on the teddy's arm, and his face starts to fall.",
        },
        {
          id: "nein",
          text: "“No!” shouts Bruno. “It pricked last time!” And he hides behind the sofa.",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Bruno crouches behind the arm of the light-brown sofa with only his upset face and his small brown plush teddy peeking out, his mouth wide open in a shout; Mama Bear stands calmly in the middle of the room and looks at him.",
        },
        {
          id: "erinnern",
          text: "Mama sits down on the floor beside him. “Yes, it pricked. You're scared. That's okay.”",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Mama Bear sits on the floor beside the sofa's arm, close to Bruno, who still crouches there hugging his small brown plush teddy; she looks at him warmly and lays one paw on his back; Bruno peeks at her, still scared.",
        },
        {
          id: "weisstdu",
          text: "“And what helped last time?” Bruno looks at Teddy's plaster. “Blowing. And you held me.”",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Bruno sits on Mama Bear's lap on the floor beside the sofa and looks at the small plaster with yellow stars on his plush teddy's arm, thinking; Mama Bear holds him round his tummy and listens.",
        },
        {
          id: "ueben",
          text: "That evening Bruno and Teddy practice on the sofa: blow, fooo! And once more: fooo!",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Evening, warm lamp light and a dark-blue sky in the window. Bruno sits on the light-brown sofa with his plush teddy on his knees and blows a long breath with puffed cheeks, as if blowing out a candle; Mama Bear sits beside him and blows too, smiling.",
        },
      ],
    },
    {
      id: "schwer",
      title: "Too scared",
      pages: [
        {
          id: "klammern",
          text: "The next day in the waiting room Bruno won't sit down. He holds on tight to Mama's leg.",
          place: "wartezimmer",
          cast: ["bruno", "mama_baer"],
          picture:
            "In the waiting room Mama Bear stands upright beside the row of chairs, and Bruno stands at her side wrapping both arms all the way round her one leg, as a child hugs a tree trunk, his two paws locked together behind her leg and his cheek pressed against her knee, eyes shut; his small brown plush teddy sits alone on the chair beside them; Mama Bear lays a calm paw on his head.",
        },
        {
          id: "angst",
          text: "“I don't want to!” Bruno cries. Mama sits down and holds him: “You're scared. I'm here.”",
          place: "wartezimmer",
          cast: ["bruno", "mama_baer"],
          picture:
            "Mama Bear sits on a waiting-room chair and holds Bruno close on her lap; Bruno cries with tears on his cheeks, hugging his plush teddy; Mama Bear's cheek rests on his head, her face calm and loving.",
        },
        {
          id: "selbst",
          text: "Then Bruno hugs Teddy tight and blows all on his own: fooo! And once more: fooo!",
          place: "wartezimmer",
          cast: ["bruno", "mama_baer"],
          picture:
            "Bruno sits on Mama Bear's lap on the waiting-room chair, a last tear on his cheek, hugging his plush teddy and blowing a long breath with puffed cheeks, his eyes open and determined; Mama Bear holds him and watches him with a soft smile, not blowing herself.",
        },
        {
          id: "bereit",
          text: "Slowly Bruno gets calmer. “Okay,” he whispers. “But you hold me.” – “I will,” says Mama.",
          place: "wartezimmer",
          cast: ["bruno", "mama_baer"],
          picture:
            "Bruno sits calmer on Mama Bear's lap on the waiting-room chair and whispers something up to her, holding his plush teddy; Mama Bear bends her head down to him and nods; the round fish tank glows behind them.",
        },
      ],
    },
    {
      id: "allein",
      title: "Blowing on my own",
      pages: [
        {
          id: "plan",
          text: "Bruno tells the doctor: “I'll blow. And Mama holds me.” The doctor nods: “A good plan.”",
          place: "sprechzimmer",
          cast: ["bruno", "mama_baer", "aerztin"],
          picture:
            "Bruno sits on Mama Bear's lap on the chair beside the examination couch, holding his plush teddy, and tells the doctor something seriously, one paw raised; the doctor crouches in front of them with a small cotton pad in her paw, nodding kindly; Mama Bear holds him round his tummy.",
        },
        {
          id: "gepiekst",
          text: "Mama holds him close. Bruno blows – fooo! – and there is the little prick.",
          place: "sprechzimmer",
          cast: ["bruno", "mama_baer", "aerztin"],
          picture:
            "Bruno sits on Mama Bear's lap and blows hard with puffed cheeks, hugging his plush teddy; Mama Bear holds him close with both arms; the doctor presses a small cotton pad on his other upper arm; no needle is seen.",
        },
        {
          id: "kurz",
          text: "“Ouch!” A few tears – and then it's already over. Bruno breathes in and out.",
          place: "sprechzimmer",
          cast: ["bruno", "mama_baer", "aerztin"],
          picture:
            "Bruno sits on Mama Bear's lap with a few tears on his cheeks, breathing out slowly, his plush teddy in his arms; Mama Bear strokes his back; the doctor sits on a stool in front of them and smiles gently.",
        },
        {
          id: "stolz",
          text: "Bruno picks the plaster with yellow stars again. “It pricked. And I blew on my own!”",
          place: "sprechzimmer",
          cast: ["bruno", "mama_baer", "aerztin"],
          picture:
            "Bruno stands on the floor beside Mama Bear, beaming, and points proudly at the new plaster with yellow stars on his upper arm, the plush teddy under his other arm; Mama Bear smiles proudly; the doctor holds the small open box of colourful plasters and smiles.",
        },
        {
          id: "mamaimpfen",
          text: "At home Bruno is the doctor, and Mama is his patient. “It will prick for a moment. I'll hold you.”",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Mama Bear sits on the round green rug and holds out her arm; Bruno kneels in front of her and gently touches her upper arm with a toy wooden doctor's syringe without a needle, holding her paw with his other paw, very serious; his plush teddy sits beside them.",
        },
        {
          id: "mamapflaster",
          text: "Mama blows: fooo! Bruno sticks a plaster on her arm and holds her tight.",
          place: "zuhause",
          cast: ["bruno", "mama_baer"],
          picture:
            "Bruno has just stuck a small plaster on Mama Bear's upper arm and now hugs her tight round her neck, happy and proud; Mama Bear sits on the round green rug, hugs him back and laughs; the plush teddy sits beside them.",
        },
      ],
    },
  ],
};
