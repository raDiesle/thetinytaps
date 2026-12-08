import type { EverydayStory } from "./stories";

// „Two Homes“ (idea U-21, 8 December 2026): Mo, the little bear with the round red glasses from Tapsi's Kita group
// („Everyone Is Different“), has two homes now – at Mama's the front door is red, at Papa's blue. Mama and Papa don't
// live together any more, and both love Mo, always (said plainly, as Zero to Three advises; that it is never the
// child's fault stands on the search page for the parents). What stays the same holds Mo: the knitted elephant goes
// along, a week picture shows red and blue days, the good-night song is the same in both homes. Mo may be sad, a call
// to the other parent helps. Read only by parents who look for it (`unlisted`: no card, no trophy, no „Weiter“; its
// search page finds it). Mo's two homes are places of their own, Mo's mama and papa new bears (`pictures.ts`).
// Written English first (root CLAUDE.md), translated into every app language.

/** „Two Homes“: Mama's red door and Papa's blue one, changing over, missing the other, and the same song in both. */
export const TWO_HOMES: EverydayStory = {
  id: "zweizuhause",
  emoji: "🏠",
  sort: "abschied",
  cover: "lieb",
  unlisted: true,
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
