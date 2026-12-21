import type { EverydayStory } from "./stories";

// „Two Homes“ (idea U-21, 8 December 2026): Mo, the little bear with the round red glasses from Tapsi's Kita group
// („Everyone Is Different“), has two homes now – at Mama's the front door is red, at Papa's blue. Mama and Papa don't
// live together any more, and both love Mo, always (said plainly, as Zero to Three advises), and Papa says it too: it is
// never Mo's fault. What stays the same holds Mo: the knitted elephant goes along, a week picture shows red and blue
// days, the good-night song is the same in both homes. Mo may be sad, a call to the other parent helps. Read only by
// parents who look for it (`unlisted`: no card, no trophy, no „Weiter“; its search page finds it). Mo's two homes are
// places of their own, Mo's mama and papa new bears (`pictures.ts`).
// Made long on 21 December 2026 (user request: about thirty pages where a story has that much to tell), keeping its ten
// pages as they were: Mo makes a place of his own at Papa's and, the first night, whispers to the elephant how he feels –
// his step of his own. Then a hard handover: Mo cries, stamps and asks whether it is because of him; both parents say
// no, together, and Mo whispers „I'm sad“ to the elephant and goes. Missing works both ways (a call to Mama, a drawing
// for Papa), and at the Kita's summer party both parents come, friendly with each other: Mo's wish that they all go home
// together is answered honestly and gently, and this goodbye is easier. Neither parent ever speaks badly of the other.
// Written English first (root CLAUDE.md), translated into every app language.

/** „Two Homes“: Mama's red door and Papa's blue one, a place at Papa's, changing over, a hard goodbye, missing the other, both at the party, and the same song in both. */
export const TWO_HOMES: EverydayStory = {
  id: "zweizuhause",
  emoji: "🏠",
  sort: "abschied",
  cover: "lieb",
  unlisted: true,
  long: true,
  chapters: [
    {
      id: "zwei",
      title: "Two homes",
      pages: [
        {
          id: "rot",
          text: "Mo has two homes now. At Mama's the front door is red.",
          place: "mos_mama",
          cast: ["mo", "mos_mama"],
          picture:
            "Mo and Mo's mama stand hand in hand in front of the open red front door of her flat and smile; Mo holds the knitted elephant under one arm.",
        },
        {
          id: "blau",
          text: "At Papa's the front door is blue.",
          place: "mos_papa",
          cast: ["mo", "mos_papa"],
          picture:
            "Mo rides on Mo's papa's shoulders in front of the open blue front door of his flat, both laughing; Mo holds the knitted elephant up in one paw.",
        },
        {
          id: "lieb",
          text: "Mama and Papa don't live together any more. But both love Mo – always.",
          place: "mos_mama",
          cast: ["mo", "mos_mama"],
          picture: "On the sofa Mo's mama holds Mo on her lap in a big warm hug, her cheek on Mo's head; Mo hugs the knitted elephant and looks safe and calm.",
        },
        {
          id: "schuld",
          text: "“It's not because of you, Mo,” says Papa. “Mama and I decided it. It's never your fault.”",
          place: "mos_papa",
          cast: ["mo", "mos_papa"],
          picture:
            "Mo's papa sits in the big green armchair with Mo on his knee, holds Mo's paw and looks Mo kindly in the eyes; Mo holds the knitted elephant and listens, calm and serious.",
        },
      ],
    },
    {
      id: "ecke",
      title: "A place at Papa's",
      pages: [
        {
          id: "neu",
          text: "Papa's flat is still new to Mo. Papa shows him around.",
          place: "mos_papa",
          cast: ["mo", "mos_papa"],
          picture:
            "Mo's papa stands in the middle of his flat and shows it to Mo with an open paw, smiling; Mo looks around with big curious eyes, the knitted elephant held tight under one arm.",
        },
        {
          id: "bett",
          text: "And here's a bed just for Mo! Mo bounces on it: “My bed!”",
          place: "mos_papa",
          cast: ["mo", "mos_papa"],
          picture: "Mo bounces happily on the small child's bed, both arms and the knitted elephant up in the air; Mo's papa stands beside the bed and laughs.",
        },
        {
          id: "regal",
          text: "Mo puts his books and cars on the shelf. Now some of Mo's things live here too.",
          place: "mos_papa",
          cast: ["mo", "mos_papa"],
          picture:
            "Mo stands at the low shelf and puts two picture books and a small red toy car on it, proud; Mo's papa crouches beside Mo and hands Mo a little blue toy car.",
        },
        {
          id: "fremd",
          text: "At night the new bed feels strange. Mo whispers to the elephant: “I feel funny.”",
          place: "mos_papa",
          cast: ["mo"],
          picture:
            "Night, a close view of the same small bed as in the reference picture, in the middle of the picture: Mo lies awake in it in pyjamas, the biggest thing in the picture, eyes wide open, holding the knitted elephant right at his mouth and whispering to it, his face and the elephant plainly seen; the small lamp on the night table glows softly, the window shows the dark night sky.",
        },
        {
          id: "da",
          text: "Papa sits down on the bed. “New things feel strange at first. I'm right here, Mo.”",
          place: "mos_papa",
          cast: ["mo", "mos_papa"],
          picture:
            "Night: Mo's papa sits on the edge of the small bed and lays a paw gently on Mo's blanket; Mo in pyjamas lies in the bed with the knitted elephant and looks up at Mo's papa, calmer now; the small lamp glows warmly.",
        },
      ],
    },
    {
      id: "wechsel",
      title: "Changing over",
      pages: [
        {
          id: "woche",
          text: "The week picture shows it: red days with Mama, blue days with Papa.",
          place: "mos_mama",
          cast: ["mo", "mos_mama"],
          picture:
            "Mo stands at the fridge and points at the week picture stuck on it; Mo's mama crouches beside Mo and points at a blue circle together with Mo.",
        },
        {
          id: "packen",
          text: "Today is a blue day. Mo packs the bag – and the elephant always comes along.",
          place: "mos_mama",
          cast: ["mo", "mos_mama"],
          picture: "Mo kneels on the rug by a small open travel bag and puts the knitted elephant in on top, smiling; Mo's mama holds the bag open.",
        },
        {
          id: "abholen",
          text: "Papa comes to the red door. Mama hugs Mo: “See you on Sunday!”",
          place: "mos_mama",
          cast: ["mo", "mos_mama", "mos_papa"],
          picture:
            "At the open red front door Mo's mama kneels and hugs Mo goodbye; Mo's papa stands in the doorway with the small travel bag in his paw and waits kindly.",
        },
      ],
    },
    {
      id: "schwer",
      title: "A hard goodbye",
      pages: [
        {
          id: "nein",
          text: "On the next blue day Mo doesn't want to go. “I want to stay here!” Mo cries and stamps.",
          place: "mos_mama",
          cast: ["mo", "mos_mama", "mos_papa"],
          picture:
            "At the open red front door Mo stands with tears on his cheeks, stamping one foot, the knitted elephant pressed to his chest; Mo's mama stands close beside Mo; Mo's papa waits in the doorway with the small travel bag, calm and kind.",
        },
        {
          id: "knien",
          text: "Mama kneels down. “You're sad and angry. That's okay. On Sunday you'll be back here.”",
          place: "mos_mama",
          cast: ["mo", "mos_mama", "mos_papa"],
          picture:
            "Mo's mama kneels in front of Mo by the open red front door and holds both of Mo's paws, looking at Mo warmly; Mo still has tears on his cheeks and listens; Mo's papa waits patiently in the doorway with the small travel bag.",
        },
        {
          id: "frage",
          text: "Then Mo asks very quietly: “Is it because of me?”",
          place: "mos_mama",
          cast: ["mo", "mos_mama", "mos_papa"],
          picture:
            "Mo stands small and quiet by the open red front door, head bowed, holding the knitted elephant, and looks up shyly; Mo's mama kneels in front of Mo, and Mo's papa in the doorway sets down the small travel bag; both look at Mo with soft, caring faces.",
        },
        {
          id: "beide",
          text: "“No, Mo, never!” say Mama and Papa. “It's not because of you. We both love you.”",
          place: "mos_mama",
          cast: ["mo", "mos_mama", "mos_papa"],
          picture:
            "By the open red front door Mo's mama and Mo's papa both kneel in front of Mo, one on each side, each laying a paw gently on Mo's shoulders and smiling warmly at Mo; Mo looks from one to the other with the knitted elephant in his arms, relieved.",
        },
        {
          id: "fluestern",
          text: "Mo whispers to the elephant: “I'm sad.” Then, slowly, Mo takes Papa's paw.",
          place: "mos_mama",
          cast: ["mo", "mos_mama", "mos_papa"],
          picture:
            "By the open red front door Mo holds the knitted elephant right up at his mouth, its ear at his lips, and whispers to it, with one paw already in Mo's papa's paw; Mo's papa holds the small travel bag in his other paw; Mo's mama kneels beside them and strokes Mo's head goodbye.",
        },
      ],
    },
    {
      id: "vermissen",
      title: "Sometimes sad",
      pages: [
        {
          id: "vermissen",
          text: "At Papa's, Mo misses Mama a little. Mo is sad – and that's okay.",
          place: "mos_papa",
          cast: ["mo", "mos_papa"],
          picture: "Mo sits on Mo's papa's lap in his armchair with a sad face, hugging the knitted elephant; Mo's papa holds Mo close and listens.",
        },
        {
          id: "anrufen",
          text: "Papa asks: “Shall we call Mama?” Mo says good night to Mama.",
          place: "mos_papa",
          cast: ["mo", "mos_papa"],
          picture: "Mo sits beside Mo's papa and holds his phone in both paws; on its screen Mo's mama smiles and waves; Mo waves back, happier now.",
        },
        {
          id: "auchpapa",
          text: "Back at Mama's, Mo sometimes misses Papa. That's okay too.",
          place: "mos_mama",
          cast: ["mo", "mos_mama"],
          picture:
            "Mo sits on the soft round orange rug hugging the knitted elephant, looking a little sad towards the red front door; Mo's mama sits beside Mo on the rug with a paw around Mo's back.",
        },
        {
          id: "malen",
          text: "Mo draws a picture for Papa: the red door and the blue door, side by side.",
          place: "mos_mama",
          cast: ["mo", "mos_mama"],
          picture:
            "Mo lies on his tummy on the soft round orange rug with a few crayons and is busy drawing the door drawing, the knitted elephant beside him; Mo's mama sits beside Mo and watches, smiling.",
        },
      ],
    },
    {
      id: "fest",
      title: "Both come to the party",
      pages: [
        {
          id: "warten",
          text: "It's the Kita summer party! Mo waits at the gate with the picture for Papa.",
          place: "kita_garten",
          cast: ["mo", "mia"],
          picture:
            "The daycare garden on a sunny summer afternoon, colourful paper garlands hanging in the big tree: seen from a few steps behind Mo, one small closed wooden garden gate large in the middle of the picture, set in a low picket fence no higher than Mo's chin, the path running away beyond it; Mo stands right at the gate, on tiptoe, his chin over its top bar, his head turned to look out along the path for someone coming (seen from behind, his face in profile), holding the door drawing in one paw and the knitted elephant under the other arm; Mia stands one step behind him on the grass, not touching him, and smiles; no sandpit in this picture.",
        },
        {
          id: "kommen",
          text: "Here come Mama and Papa – both of them! They say hello to each other kindly.",
          place: "kita_garten",
          cast: ["mo", "mos_mama", "mos_papa"],
          picture:
            "In the summer garden with the paper garlands Mo's mama and Mo's papa arrive and nod and smile at each other in a friendly way; Mo stands between them and beams up at them both, the door drawing in one paw and the knitted elephant under one arm.",
        },
        {
          id: "bild",
          text: "Mo gives Papa the picture. Mama and Papa look at it together and smile.",
          place: "kita_garten",
          cast: ["mo", "mos_mama", "mos_papa"],
          picture:
            "In the summer garden Mo's papa holds up the door drawing and looks at it with a big smile, Mo's mama – her fur grey-brown exactly like Mo's and Papa's, never golden – stands close beside him and looks at it too, smiling; Mo stands in front of them, proud, the knitted elephant under one arm.",
        },
        {
          id: "wunsch",
          text: "Then Mo asks: “Can we all go home together?”",
          place: "kita_garten",
          cast: ["mo", "mos_mama", "mos_papa"],
          picture:
            "In the summer garden as the party ends, Mo stands between Mo's mama and Mo's papa, holds the knitted elephant and looks up at them both, hopeful and a little sad; Mo's papa holds the door drawing; both listen to Mo.",
        },
        {
          id: "antwort",
          text: "“No, Mo,” say Mama and Papa gently. “But we're both your mama and papa – always.”",
          place: "kita_garten",
          cast: ["mo", "mos_mama", "mos_papa"],
          picture:
            "In the summer garden Mo's mama and Mo's papa both kneel in front of Mo, close together and calm, and each lays a paw gently on Mo; Mo leans against Mo's mama with the knitted elephant, a little sad and comforted.",
        },
        {
          id: "winken",
          text: "Today Mo goes with Papa. Goodbye is easier now: Mo waves to Mama with the elephant's trunk.",
          place: "kita_garten",
          cast: ["mo", "mos_mama", "mos_papa"],
          picture:
            "At the garden gate Mo walks off hand in hand with Mo's papa, who carries the door drawing, turns round and waves the knitted elephant's trunk at Mo's mama, smiling; Mo's mama waves back warmly from the gate.",
        },
      ],
    },
    {
      id: "gutenacht",
      title: "Good night in both homes",
      pages: [
        {
          id: "lied",
          text: "At bedtime Papa sings the good-night song – the same one Mama sings.",
          place: "mos_papa",
          cast: ["mo", "mos_papa"],
          picture:
            "Mo lies in a small bed in pyjamas with the knitted elephant; Mo's papa sits on the edge of the bed and sings softly; a small lamp gives warm light.",
        },
        {
          id: "schlafen",
          text: "Mo falls asleep with the elephant. Two homes – and love in both.",
          place: "mos_papa",
          cast: ["mo"],
          picture:
            "Mo sleeps peacefully in the small bed in pyjamas, the knitted elephant in the arm; the small lamp glows softly, through the window the night sky with a moon.",
        },
      ],
    },
  ],
};
