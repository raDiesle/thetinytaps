import type { EverydayStory } from "./stories";

// „Uncle Bear Comes to Visit“ (idea U-36, 8 December 2026): Uncle Bear, with a big beard and a deep voice, comes to visit,
// and Bruno hides behind Papa. Papa says Bruno may just look first, and nobody asks for a kiss or a hug. Uncle sits on
// the floor and builds a tower without looking at Bruno, Bruno comes closer, hands him a block, they build together,
// and at the end Bruno chooses how to say goodbye – wave, high five or hug: he waves. Being shy of strangers is healthy;
// give time, never push a child to hug or kiss, let it choose its greeting (where body safety begins). Scene C-25 and
// game J-15 show the same in short. Written English first (root CLAUDE.md), translated into every app language. The
// bear family's living room.

/** „Uncle Bear Comes to Visit“: from hiding behind Papa over building a tower together to waving goodbye. */
export const VISITOR: EverydayStory = {
  id: "besuch",
  emoji: "🧔",
  sort: "angst",
  cover: "klotz",
  chapters: [
    {
      id: "besuch",
      title: "A visitor",
      pages: [
        {
          id: "kommt",
          text: "Ding-dong! Uncle Bear comes to visit. He has a big beard and a deep voice.",
          place: "zuhause",
          cast: ["bruno", "papa", "onkel"],
          picture:
            "Uncle Bear has just come into the living room and greets Papa with a big friendly wave, laughing; Bruno stands beside Papa and stares up at Uncle Bear's big beard with wide eyes.",
        },
        {
          id: "verstecken",
          text: "Bruno hides behind Papa. He doesn't know Uncle very well yet.",
          place: "zuhause",
          cast: ["bruno", "papa", "onkel"],
          picture:
            "Bruno hides behind Papa's legs and peeks out shyly at Uncle Bear; Papa rests a calm paw on Bruno's head; Uncle Bear stays where he is by the sofa and smiles gently.",
        },
      ],
    },
    {
      id: "schauen",
      title: "Just looking first",
      pages: [
        {
          id: "schauen",
          text: "Papa says: “You can just look first.” Nobody has to hug.",
          place: "zuhause",
          cast: ["bruno", "papa", "onkel"],
          picture:
            "Papa crouches beside Bruno and speaks to him softly, an arm round him; Bruno stays close to Papa and looks over at Uncle Bear, who sits down on the sofa, relaxed.",
        },
        {
          id: "turm",
          text: "Uncle sits on the floor and quietly builds a tower of blocks.",
          place: "zuhause",
          cast: ["bruno", "papa", "onkel"],
          picture:
            "Uncle Bear sits on the green rug and calmly stacks blocks into a small tower, not looking at Bruno; Bruno watches from beside Papa, who sits on the sofa.",
        },
        {
          id: "naeher",
          text: "Bruno watches. Then he comes a little closer.",
          place: "zuhause",
          cast: ["bruno", "papa", "onkel"],
          picture:
            "Bruno has taken a few steps towards the rug and stands at its edge, watching the tower of blocks with interest; Uncle Bear keeps building quietly; Papa watches from the sofa and smiles.",
        },
      ],
    },
    {
      id: "zusammen",
      title: "Building together",
      pages: [
        {
          id: "klotz",
          text: "Bruno holds out a block. Uncle smiles: “Thank you! Up it goes.”",
          place: "zuhause",
          cast: ["bruno", "papa", "onkel"],
          picture:
            "Bruno, standing on the rug, holds out a red block to Uncle Bear with an outstretched arm; Uncle Bear, sitting on the rug, takes it with a warm smile; Papa watches from the sofa.",
        },
        {
          id: "hoch",
          text: "They build the tower higher and higher. Crash! Both laugh.",
          place: "zuhause",
          cast: ["bruno", "papa", "onkel"],
          picture: "The tower of blocks tumbles over on the rug; Bruno and Uncle Bear, sitting side by side, laugh out loud together; Papa laughs on the sofa.",
        },
      ],
    },
    {
      id: "tschuess",
      title: "Saying goodbye your way",
      pages: [
        {
          id: "waehlen",
          text: "Time to go. Uncle asks: “Wave, high five or a hug – you choose!”",
          place: "zuhause",
          cast: ["bruno", "papa", "onkel"],
          picture:
            "Uncle Bear, in the doorway of the living room, crouches down to Bruno's height and asks him kindly, holding up an open paw; Bruno stands in front of him and thinks; Papa stands behind Bruno.",
        },
        {
          id: "winken",
          text: "Bruno waves. “Bye, Uncle Bear!” Uncle waves back.",
          place: "zuhause",
          cast: ["bruno", "papa", "onkel"],
          picture: "Bruno waves happily to Uncle Bear, standing beside Papa; Uncle Bear, in the doorway of the living room, waves back with a big smile.",
        },
      ],
    },
  ],
};
