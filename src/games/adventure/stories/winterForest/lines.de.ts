import type { StoryTranslation } from "../story";

// What Tapsi says in „Snowy Forest“ in German: the English lines of lines.ts, step by step (translated with the
// story, 14 December 2026). Zippy, the magic sled, is „Flitzi“.

/** „Snowy Forest“ in German. */
export const TRANSLATION: StoryTranslation = {
  title: "Der Winterwald",
  defaultTurn: "Jetzt du!",
  opening: ["Schau, im Wald hat es geschneit!", "Hier ist der Kopf von einem Schneemann. Aber wo ist sein Bauch?", "Wir bauen ihn! Kommst du mit?"],
  steps: [
    // 👋
    {
      name: "Kiki winken",
      situation: "Hallo! Ich bin Tapsi. Und das ist Flitzi, mein Zauberschlitten!",
      instruction: "Da kommt Kiki! Wir winken – so!",
      turn: "Winkst du Kiki auch?",
      again: "Hallo, Kiki!",
      praise: "Kiki kommt mit!",
    },
    // 🌲
    {
      name: "Unter den verschneiten Ästen ducken",
      situation: "Flitzi gleitet in den Wald. Schau, tiefe Äste!",
      instruction: "Wenn einer kommt, ducken wir uns – so!",
      turn: "Achtung! Duck dich!",
      again: "Und nochmal ducken!",
      praise: "Wir sind durch!",
    },
    // ⚪
    {
      name: "Schneebälle werfen",
      situation: "Oh! Vor den Vogelhäuschen liegt Schnee.",
      instruction: "Einen Schneeball nehmen und werfen – so!",
      turn: "Jetzt du – wirf!",
      again: "Plopp! Ein Vogel schaut raus!",
      praise: "Alle Vögel können raus!",
    },
    // 🪑
    {
      name: "Hinsetzen",
      instruction: "Jetzt saust Flitzi los! Setz dich mit mir hin – so!",
      turn: "Setz dich mit mir hin!",
      praise: "Gut festhalten!",
    },
    // 🎿
    {
      name: "In die Kurven lehnen",
      situation: "Flitzi fährt um die kleinen Bäume.",
      instruction: "Zur Seite lehnen und die Hand ausstrecken – so!",
      turn: "Jetzt du – lehn dich!",
      again: "Wusch! Der Schnee fliegt weg!",
      praise: "Was für eine lustige Fahrt!",
    },
    // 🧍
    {
      name: "Aufstehen",
      instruction: "Hier ist eine Lichtung! Steh mit mir auf – so!",
      turn: "Steh mit mir auf!",
      praise: "Wir stehen!",
    },
    // ⛄
    {
      name: "Die große Schneekugel rollen",
      situation: "Schau, eine Schneekugel! Die kann der Bauch vom Schneemann werden.",
      instruction: "Beide Pfoten drauf und schieben – so!",
      turn: "Jetzt du – schieb!",
      again: "Sie wird immer größer!",
      praise: "Was für ein dicker Bauch!",
    },
    // 🎉
    {
      name: "Hurra!",
      situation: "Hopp! Der Kopf ist oben drauf!",
      instruction: "Arme hoch – Hurra!",
      turn: "Du auch – Hurra!",
      praise: "Hurra für den Schneemann!",
    },
    // 👋
    {
      name: "Zum Abschied winken",
      situation: "Jetzt bringt Flitzi uns nach Hause.",
      instruction: "Wir winken Tschüss – so!",
      turn: "Winkst du mit?",
      again: "Tschüss, Schneemann! Tschüss, Kiki!",
      praise: "Danke fürs Helfen! Bis bald!",
    },
  ],
};
