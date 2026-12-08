import type { EverydayStory } from "./stories";

// „Goodbye, Hoppel“ (idea U-20, 8 December 2026): Bruno's old pet rabbit dies. Mama says it in plain words – „Hoppel
// has died. His body doesn't work any more.“ –, never „gone to sleep“ or „gone away“, which make a toddler afraid of
// sleeping or wait for him; she answers honestly that it doesn't hurt him and that he doesn't come back, she is sad too,
// and they cry together. Bruno helps with the goodbye (a dandelion leaf in the box, a flower on the grave), asks again
// and is answered again, and remembering comes with the photos; sad and glad may take turns. Read only by parents who
// look for it (`unlisted`: no card, no trophy, no „Weiter“; its search page finds it). The bears' garden is a place of
// its own, Hoppel a real rabbit drawn as an animal. Written English first (root CLAUDE.md), translated into every app language.

/** „Goodbye, Hoppel“: from the old rabbit over the morning he lies still and the goodbye under the tree to remembering. */
export const HOPPEL: EverydayStory = {
  id: "hoppel",
  emoji: "🐇",
  sort: "abschied",
  cover: "erinnern",
  unlisted: true,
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
  ],
};
