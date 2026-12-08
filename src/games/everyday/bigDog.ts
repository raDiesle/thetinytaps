import type { EverydayStory } from "./stories";

// „The Big Dog“ (idea U-31, 8 December 2026): in the park a big dog comes, and Tapsi hides behind Mama. Mama picks Tapsi
// up and takes the fear seriously („It's okay to be scared“), they watch from far away, and when the dog's owner asks,
// Tapsi may say no – and does. Another day the same owner comes with her little calm dog, and Tapsi asks by itself („May
// I stroke him?“), holds out a paw to sniff and strokes his back: never pushed to stroke, distance allowed, the rules for
// later (ask first, let the dog sniff, not at the face). The scenes C-08 and C-65 show a moment, this story the way.
// Written English first (root CLAUDE.md), translated into every app language (`<language>.ts`). A park of its own.

/** „The Big Dog“: from hiding behind Mama over saying no to stroking a little dog after asking. */
export const BIG_DOG: EverydayStory = {
  id: "hund",
  emoji: "🐕",
  sort: "angst",
  cover: "streicheln",
  chapters: [
    {
      id: "hund",
      title: "A big dog",
      pages: [
        {
          id: "park",
          text: "Tapsi and Mama walk in the park. Look, a big dog is coming!",
          place: "park",
          cast: ["tapsi", "mama", "hundefrau", "grosser_hund"],
          picture:
            "Tapsi and Mama walk hand in hand along the path in the middle; further along the path, coming towards them, the dog's owner walks with the big dog trotting happily beside her; Tapsi looks at the big dog with wide eyes.",
        },
        {
          id: "verstecken",
          text: "Quick! Tapsi hides behind Mama's legs.",
          place: "park",
          cast: ["tapsi", "mama", "hundefrau", "grosser_hund"],
          picture:
            "Tapsi hides behind Mama's legs, peeking out with a scared face and holding on to her trousers; Mama stands still and calm; a little way off the big dog sits beside its owner on the path.",
        },
      ],
    },
    {
      id: "angst",
      title: "It's okay to be scared",
      pages: [
        {
          id: "arm",
          text: "Mama picks Tapsi up: “He is big. It's okay to be scared.”",
          place: "park",
          cast: ["tapsi", "mama", "hundefrau", "grosser_hund"],
          picture:
            "Mama holds Tapsi safely on her hip and looks at Tapsi kindly, speaking softly; Tapsi clings to her and calms down a little; far away on the meadow the owner stands with the big dog.",
        },
        {
          id: "zuschauen",
          text: "From far away they watch the dog fetch a stick. Run, jump, fetch!",
          place: "park",
          cast: ["tapsi", "mama", "hundefrau", "grosser_hund"],
          picture:
            "Mama with Tapsi on her hip stands by the wooden bench in the front and watches; far away on the meadow the big dog leaps after a stick its owner has thrown; Tapsi watches curiously now, not scared any more.",
        },
      ],
    },
    {
      id: "nein",
      title: "Saying no",
      pages: [
        {
          id: "fragen",
          text: "The dog's owner asks: “Do you want to say hello?” Tapsi says: “No.”",
          place: "park",
          cast: ["tapsi", "mama", "hundefrau", "grosser_hund"],
          picture:
            "The owner stands a few steps away from Mama, holding the big dog by its collar so it sits, and asks kindly; Tapsi, on Mama's hip, shakes the head firmly; Mama smiles at the owner.",
        },
        {
          id: "okay",
          text: "“That's fine,” she says. She walks on, and Tapsi waves from far away.",
          place: "park",
          cast: ["tapsi", "mama", "hundefrau", "grosser_hund"],
          picture:
            "The owner walks away along the path with the big dog trotting beside her, turning to wave back with a friendly smile; Tapsi, on Mama's hip, waves after them from far away.",
        },
      ],
    },
    {
      id: "klein",
      title: "A little dog",
      pages: [
        {
          id: "klein",
          text: "Another day the lady comes with her little dog. It sits very still.",
          place: "park",
          cast: ["tapsi", "mama", "hundefrau", "kleiner_hund"],
          picture:
            "On the path the owner stands with the little dog sitting calmly at her feet; Tapsi stands beside Mama, holding her hand, and looks at the little dog, curious and only a little shy.",
        },
        {
          id: "darf",
          text: "Tapsi asks all alone: “May I stroke him?” – “Yes, gently.”",
          place: "park",
          cast: ["tapsi", "mama", "hundefrau", "kleiner_hund"],
          picture:
            "Tapsi takes one step towards the owner and asks her, looking up; the owner crouches down beside the little dog and nods with a warm smile; Mama stands right behind Tapsi.",
        },
        {
          id: "schnuppern",
          text: "First Tapsi holds out a paw, very still. The little dog sniffs it.",
          place: "park",
          cast: ["tapsi", "mama", "hundefrau", "kleiner_hund"],
          picture:
            "Tapsi crouches and holds out one paw low and still; the little dog sniffs it gently with its nose; the owner holds the little dog's collar; Mama crouches beside Tapsi.",
        },
        {
          id: "streicheln",
          text: "Then Tapsi strokes his back, softly. His fur is warm!",
          place: "park",
          cast: ["tapsi", "mama", "hundefrau", "kleiner_hund"],
          picture:
            "Tapsi gently strokes the little dog's back, beaming; the little dog sits calmly with its eyes half closed, enjoying it; the owner and Mama crouch on either side and smile.",
        },
      ],
    },
  ],
};
