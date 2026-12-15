import type { TargetLanguageId } from "@/content/targetLanguages";
import type { StepLines } from "../story";

// What Tapsi says in „Snowy Forest“: short English sentences, one set per step. Written English first (user decision,
// November 2026); the other app languages, German among them, are lines.<language>.ts next to it.

/** The language these lines are in; the voice script (`bun run voice`) reads it too. */
export const LANGUAGE: TargetLanguageId = "en";

/** Said over the opening shots, `at` seconds into it. */
export const OPENING_LINES = [
  { at: 0.4, text: "Look, it snowed in the forest!" },
  { at: 3.2, text: "Here is a snowman's head. But where is his tummy?" },
  { at: 6.4, text: "Let's build it! Are you coming?" },
];

/** One entry per step of the story, in the order of the steps; every step has its own `turn` (DEFAULT_TURN is German). */
export const LINES: StepLines[] = [
  {
    icon: "👋",
    situation: "Hi! I'm Tapsi. And this is Zippy, my magic sled!",
    instruction: "Here comes Kiki! Let's wave – like this!",
    turn: "Can you wave to Kiki too?",
    again: "Hello, Kiki!",
    praise: "Kiki is coming along!",
  },
  {
    icon: "🌲",
    situation: "Zippy glides into the forest. Look, low branches!",
    instruction: "When one comes, we duck – like this!",
    turn: "Watch out! Duck!",
    again: "And duck again!",
    praise: "We made it through!",
  },
  {
    icon: "⚪",
    situation: "Oh! Snow is stuck in front of the bird houses.",
    instruction: "Take a snowball and throw it – like this!",
    turn: "Your turn – throw!",
    again: "Pop! A bird looks out!",
    praise: "All the birds can come out!",
  },
  {
    icon: "🪑",
    // Sitting down is done together at once, with no showing first: the turn is never said, but every line has one.
    instruction: "Now Zippy goes fast! Sit down with me – like this!",
    turn: "Sit down with me!",
    praise: "Hold on tight!",
  },
  {
    icon: "🎿",
    situation: "Zippy goes round the little trees.",
    instruction: "Lean to the side and reach out – like this!",
    turn: "Your turn – lean!",
    again: "Whoosh! The snow flies off!",
    praise: "What a fun ride!",
  },
  {
    icon: "🧍",
    instruction: "Here's a clearing! Stand up with me – like this!",
    turn: "Stand up with me!",
    praise: "Up we are!",
  },
  {
    icon: "⛄",
    situation: "Look, a snowball! It can be the snowman's tummy.",
    instruction: "Both paws on it, and push – like this!",
    turn: "Your turn – push!",
    again: "It's getting bigger and bigger!",
    praise: "What a big tummy!",
  },
  {
    icon: "🎉",
    situation: "Hop! The head is on top!",
    instruction: "Arms up – hooray!",
    turn: "You too – hooray!",
    praise: "Hooray for the snowman!",
  },
  {
    icon: "👋",
    situation: "Now Zippy takes us home.",
    instruction: "Let's wave goodbye – like this!",
    turn: "Will you wave too?",
    again: "Bye-bye, snowman! Bye, Kiki!",
    praise: "Thank you for helping! See you soon!",
  },
];
