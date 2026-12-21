import type { EverydayStory } from "./stories";

// „Goodbye, Hoppel“ (idea U-20, 8 December 2026): Bruno's old pet rabbit dies. Mama says it in plain words – „Hoppel
// has died. His body doesn't work any more.“ –, never „gone to sleep“ or „gone away“, which make a toddler afraid of
// sleeping or wait for him; she answers honestly that it doesn't hurt him and that he doesn't come back, she is sad too,
// and they cry together. Bruno helps with the goodbye (a dandelion leaf in the box, a flower on the grave), asks again
// and is answered again, and remembering comes with the photos; sad and glad may take turns. Read only by parents who
// look for it (`unlisted`: no card, no trophy, no „Weiter“; its search page finds it). The bears' garden is a place of
// its own, Hoppel a real rabbit drawn as an animal. Written English first (root CLAUDE.md), translated into every app language.
//
// Made long on 21 December 2026 (user request: everyday stories of some thirty pages), gently, over the days and weeks
// of grief: before, Bruno's dandelion leaf for the old rabbit every day and Mama saying plainly that his body grows weak;
// after the goodbye, the empty hutch next morning (Bruno forgets and asks again, and is answered again), a hard day when
// anger turns into tears and Mama, sad too, holds him, Tapsi's visit (Bruno says it in his own plain words, and then
// they hop like Hoppel and laugh) and a drawing of Hoppel hung up at home. Bruno's own step is the dandelion he brings
// Hoppel, which comes back at the box, the grave, with Tapsi and on the sunny day later. Every old page stayed as it
// was; the new garden pages show only Bruno, Mama Bear and Tapsi (no Papa Bear, whom the garden's first page lacks), so
// the bears stay as light as on the pages made on 8 December.

/**
 * „Goodbye, Hoppel“: from the old rabbit over the morning he lies still and the goodbye under the tree, the empty hutch
 * and a very sad day, to remembering with photos, Tapsi and a drawing.
 */
export const HOPPEL: EverydayStory = {
  id: "hoppel",
  emoji: "🐇",
  sort: "abschied",
  cover: "erinnern",
  unlisted: true,
  long: true,
  chapters: [
    {
      id: "alt",
      title: "Hoppel is very old",
      pages: [
        {
          id: "alt",
          text: "Hoppel the rabbit is very old. He sleeps a lot and hops only slowly.",
          place: "baerengarten",
          cast: ["bruno", "mama_baer", "hoppel"],
          picture:
            "Bruno crouches on the lawn by the rabbit hutch and gently strokes Hoppel, who sits calmly in the grass with half-closed eyes; Mama Bear crouches beside them and smiles.",
        },
        {
          id: "loewenzahn",
          text: "Every day Bruno brings Hoppel a dandelion leaf. Hoppel nibbles it very slowly.",
          place: "baerengarten",
          cast: ["bruno", "mama_baer", "hoppel"],
          picture:
            "Bruno crouches on the lawn by the rabbit hutch and holds out a green dandelion leaf; Hoppel sits in the grass and nibbles it slowly; Mama Bear crouches beside them and watches.",
        },
        {
          id: "muede",
          text: "Mama says gently: “Hoppel is very, very old now. His body is getting weaker.”",
          place: "baerengarten",
          cast: ["bruno", "mama_baer", "hoppel"],
          picture:
            "Mama Bear sits on the lawn with Bruno beside her and talks to him softly; Bruno listens and looks over at Hoppel, who lies resting in the grass by the rabbit hutch.",
        },
        {
          id: "still",
          text: "One morning Hoppel lies very still in his hutch. He doesn't move any more.",
          place: "baerengarten",
          cast: ["bruno", "mama_baer", "hoppel"],
          picture:
            "Early morning: inside the open rabbit hutch Hoppel lies on his side on soft straw, peaceful, eyes closed, not moving; Bruno stands in front of the hutch and looks in, puzzled; Mama Bear kneels beside Bruno, her face serious and gentle.",
        },
      ],
    },
    {
      id: "gestorben",
      title: "Hoppel has died",
      pages: [
        {
          id: "gestorben",
          text: "Mama holds Bruno close: “Hoppel has died. His body doesn't work any more.”",
          place: "baerengarten",
          cast: ["bruno", "mama_baer"],
          picture:
            "Mama Bear sits on the lawn with Bruno on her lap and holds him close, speaking calmly and gently; Bruno looks up at her face, listening; the closed rabbit hutch stands behind them.",
        },
        {
          id: "weh",
          text: "“Does it hurt him?” – “No. Hoppel feels nothing now. He isn't cold or hungry.”",
          place: "baerengarten",
          cast: ["bruno", "mama_baer"],
          picture: "Bruno sits on Mama Bear's lap on the lawn and asks her something with a worried face; Mama Bear answers softly, one paw on his back.",
        },
        {
          id: "weinen",
          text: "Bruno cries. Mama is sad too, and they cry together.",
          place: "baerengarten",
          cast: ["bruno", "mama_baer"],
          picture: "Bruno and Mama Bear hug each other tight on the lawn, both crying quietly with tears on their cheeks; it looks sad but safe and warm.",
        },
      ],
    },
    {
      id: "abschied",
      title: "Saying goodbye",
      pages: [
        {
          id: "kiste",
          text: "Papa lays Hoppel in a box on soft straw. Bruno puts in a dandelion leaf.",
          place: "baerengarten",
          cast: ["bruno", "mama_baer", "papa"],
          picture:
            "Papa Bear kneels on the lawn by an open cardboard box lined with straw, in which Hoppel lies peacefully curled up as if resting; Bruno carefully lays a green dandelion leaf beside Hoppel; Mama Bear kneels close.",
        },
        {
          id: "begraben",
          text: "Under the apple tree they bury Hoppel. Bruno lays a flower on top.",
          place: "baerengarten",
          cast: ["bruno", "mama_baer", "papa"],
          picture:
            "Under the apple tree there is a small fresh mound of earth, nothing of the box or of Hoppel to be seen; Bruno lays a yellow flower on it; Papa Bear holds a small spade, Mama Bear stands with a paw on Bruno's back; all three are quiet.",
        },
        {
          id: "zurueck",
          text: "“Is Hoppel coming back?” – “No, he isn't. But we can always remember him.”",
          place: "baerengarten",
          cast: ["bruno", "papa"],
          picture:
            "Bruno sits on Papa Bear's arm by the small mound of earth with the yellow flower under the apple tree and asks him something; Papa Bear answers gently and holds him close.",
        },
      ],
    },
    {
      id: "morgen",
      title: "The empty hutch",
      pages: [
        {
          id: "leer",
          text: "The next morning Bruno runs to the hutch with a dandelion leaf. The hutch is empty.",
          place: "baerengarten",
          cast: ["bruno", "mama_baer"],
          picture:
            "Morning: Bruno stands in front of the open, empty rabbit hutch with straw inside, a green dandelion leaf in his paw, and looks in; there is nothing in the hutch; Mama Bear comes across the lawn behind him.",
        },
        {
          id: "vergessen",
          text: "For a moment Bruno forgets. “Mama, when is Hoppel coming back?”",
          place: "baerengarten",
          cast: ["bruno", "mama_baer"],
          picture:
            "Bruno turns round to Mama Bear by the empty rabbit hutch, the green dandelion leaf still in his paw, and asks her something; Mama Bear stands close behind him and listens.",
        },
        {
          id: "wieder",
          text: "Mama crouches down: “Hoppel has died, Bruno. He doesn't come back.”",
          place: "baerengarten",
          cast: ["bruno", "mama_baer"],
          picture:
            "Mama Bear crouches in front of Bruno by the empty rabbit hutch and holds both his paws, speaking calmly and gently; Bruno looks at her with a sad face.",
        },
        {
          id: "fuerdich",
          text: "Bruno lays the dandelion leaf under the apple tree. “This is for you, Hoppel.”",
          place: "baerengarten",
          cast: ["bruno", "mama_baer"],
          picture:
            "Under the apple tree Bruno crouches by the small fresh mound of earth with the yellow flower and lays the green dandelion leaf on it; Mama Bear stands beside him with a paw on his back.",
        },
      ],
    },
    {
      id: "traurig",
      title: "A very sad day",
      pages: [
        {
          id: "ball",
          text: "A few days later Bruno plays with his ball. Then he sees the empty hutch.",
          place: "baerengarten",
          cast: ["bruno", "mama_baer"],
          picture:
            "A few days later: Bruno stands on the lawn holding his striped ball and looks over at the empty rabbit hutch with its open door; his face turns sad; Mama Bear sits in the grass nearby.",
        },
        {
          id: "wuetend",
          text: "Suddenly Bruno is angry. He throws the ball away and shouts: “I want Hoppel back!”",
          place: "baerengarten",
          cast: ["bruno", "mama_baer"],
          picture:
            "Bruno stands on the lawn with clenched paws and an angry face, shouting; his striped ball rolls away across the grass, far from everyone; Mama Bear looks at him calmly from where she sits in the grass.",
        },
        {
          id: "traenen",
          text: "Then the anger turns into tears. Bruno cries and cries.",
          place: "baerengarten",
          cast: ["bruno", "mama_baer"],
          picture:
            "Bruno stands on the lawn crying hard, tears running down his cheeks; Mama Bear has got up and comes to him with open arms; the striped ball lies still in the grass further away.",
        },
        {
          id: "halten",
          text: "Mama holds him tight: “It's okay to be sad. And to be angry too.”",
          place: "baerengarten",
          cast: ["bruno", "mama_baer"],
          picture:
            "Mama Bear sits in the grass and holds Bruno tight on her lap; he cries against her shoulder; she rocks him gently, her face kind and calm. The hutch stands empty with its little door open: no rabbit anywhere in the picture.",
        },
        {
          id: "auch",
          text: "“I miss Hoppel too,” Mama says quietly. Her eyes are wet as well.",
          place: "baerengarten",
          cast: ["bruno", "mama_baer"],
          picture:
            "Mama Bear sits in the grass with Bruno on her lap and wipes a tear from her own cheek; Bruno looks up at her face; they are sad together, close and warm.",
        },
        {
          id: "lange",
          text: "They sit under the apple tree for a long time. Slowly Bruno feels a little better.",
          place: "baerengarten",
          cast: ["bruno", "mama_baer"],
          picture:
            "Mama Bear and Bruno sit close together in the grass under the apple tree, her arm around him; Bruno has stopped crying and leans against her, calmer; the small mound of earth with the yellow flower is nearby.",
        },
      ],
    },
    {
      id: "erinnern",
      title: "Remembering Hoppel",
      pages: [
        {
          id: "erinnern",
          text: "In the evening they look at photos. “Hoppel loved carrots so much!”",
          place: "zuhause",
          cast: ["bruno", "mama_baer", "papa"],
          picture:
            "Evening, warm lamp light: Bruno sits between Mama Bear and Papa Bear on the sofa, and they look at a small photo album open on their laps with photos of a brown-and-white rabbit eating a carrot; Bruno points at one and smiles a little through his sadness.",
        },
        {
          id: "blume",
          text: "Bruno is still sad sometimes. And sometimes he smiles when he thinks of Hoppel.",
          place: "baerengarten",
          cast: ["bruno", "mama_baer"],
          picture:
            "A sunny day some time later: Bruno puts a fresh dandelion on the small grass-covered mound under the apple tree, smiling softly; Mama Bear stands beside him; grass already grows on the mound.",
        },
      ],
    },
    {
      id: "besuch",
      title: "Tapsi comes to visit",
      pages: [
        {
          id: "besuch",
          text: "Tapsi comes to play and looks at the hutch. “Where is Hoppel?”",
          place: "baerengarten",
          cast: ["tapsi", "bruno", "mama_baer"],
          picture:
            "Tapsi stands on the lawn beside Bruno and points at the empty rabbit hutch with a curious face; Bruno looks at the hutch too; Mama Bear stands by the open garden door in the background.",
        },
        {
          id: "erzaehlen",
          text: "Bruno says: “Hoppel has died. He is buried under the apple tree.”",
          place: "baerengarten",
          cast: ["tapsi", "bruno", "mama_baer"],
          picture:
            "Bruno stands with Tapsi on the lawn and points to the small grass-covered mound under the apple tree, telling Tapsi calmly; Tapsi listens with a gentle face; Mama Bear stands by the garden door.",
        },
        {
          id: "gemeinsam",
          text: "Together they pick a dandelion and lay it there for Hoppel.",
          place: "baerengarten",
          cast: ["tapsi", "bruno"],
          picture:
            "Bruno and Tapsi crouch side by side at the small grass-covered mound under the apple tree and lay one yellow dandelion flower on it together, both with quiet, gentle faces.",
        },
        {
          id: "hoppeln",
          text: "“Hoppel hopped like this!” Bruno hops across the grass, and Tapsi hops along. They laugh.",
          place: "baerengarten",
          cast: ["tapsi", "bruno"],
          picture:
            "Bruno and Tapsi hop across the lawn like rabbits, their paws held up by their heads like long ears, both laughing; the apple tree and the empty rabbit hutch stand behind them.",
        },
      ],
    },
    {
      id: "bild",
      title: "A picture of Hoppel",
      pages: [
        {
          id: "malen",
          text: "At home Bruno draws Hoppel, with long ears and a big orange carrot.",
          place: "zuhause",
          cast: ["bruno", "mama_baer", "papa"],
          picture:
            "In the living room Bruno lies on his tummy on the rug and draws with crayons on a sheet of paper – the rabbit drawing; Mama Bear and Papa Bear sit beside him on the rug and look at it.",
        },
        {
          id: "aufhaengen",
          text: "Papa hangs the drawing on the wall. “Now we can look at Hoppel every day.”",
          place: "zuhause",
          cast: ["bruno", "mama_baer", "papa"],
          picture:
            "Papa Bear fixes the rabbit drawing to the living room wall beside the window; Bruno stands beside him and points at it, pleased; Mama Bear smiles from the sofa.",
        },
        {
          id: "gutenacht",
          text: "At bedtime Bruno waves at the drawing. “Good night, Hoppel. I love you.”",
          place: "zuhause",
          cast: ["bruno", "mama_baer", "papa"],
          picture:
            "Evening, warm lamp light: Bruno in pyjamas stands on the rug and waves at the rabbit drawing on the living room wall beside the window, smiling softly; Mama Bear and Papa Bear stand behind him.",
        },
      ],
    },
  ],
};
