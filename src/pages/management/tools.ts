import { ALL_TROPHIES, MUSEUM_PATH } from "@/lib/museum";

/** A page for grown-ups reached from the contents of /management/: where it is, what it is for, and the ideas it came from. */
export interface ToolPage {
  to: string;
  emoji: string;
  label: string;
  about: string;
  ideas?: string[];
}

/**
 * Every page of its own that /management/ leads to, by kind. A new page under `/management/` gets its line here
 * (`tools.test.ts` checks it against the routes in `App.tsx`): what is not listed here is not found.
 */
export const TOOL_GROUPS: { title: string; pages: ToolPage[] }[] = [
  {
    title: "📚 Nachschlagen",
    pages: [
      { to: "/management/recherchen/", emoji: "🔍", label: "Recherchen", about: "alles, was nachgeschaut wurde, nach Thema geordnet, mit Quellen" },
      { to: "/management/bilder/", emoji: "🖼️", label: "Alle Bilder", about: "jedes Bild der App auf einer Seite, nach Spiel und Geschichte" },
      {
        to: "/management/lieder/",
        emoji: "🎶",
        label: "Lieder für Suno",
        about: "Liedtexte für den Timer zum Lesen und Einfügen in Suno: das Aufräumlied, 5 Minuten schnell und 10 Minuten ruhig",
        ideas: ["H-119"],
      },
      {
        to: `${MUSEUM_PATH}?${ALL_TROPHIES}`,
        emoji: "🏆",
        label: "Alle Pokale",
        about: "das Pokalzimmer mit jedem Pokal, zum Testen – nichts wird gespeichert",
      },
    ],
  },
  {
    title: "🎬 Videos für YouTube",
    pages: [
      {
        to: "/management/video-intro/",
        emoji: "📖",
        label: "Intro",
        about: "ein großes Buch mit der Adresse und dem Videonamen, schlägt auf ins Video, 6 s",
        ideas: ["Y-01"],
      },
      { to: "/management/video-outro/", emoji: "📚", label: "Abspann", about: "das Buch geht zurück, Adresse und QR-Code, 12 s", ideas: ["Y-04", "Y-05"] },
      {
        to: "/management/video-aufraeumlied/",
        emoji: "🧺",
        label: "Aufräumlied 5 Minuten",
        about: "das erste ganze Video: Intro, das Zimmer zum deutschen Lied, Pinnwand – mit Untertiteln, Kapiteln und Vorschaubild",
        ideas: ["Y-09", "Y-36"],
      },
      {
        to: "/management/video-aufraeumlied-10/",
        emoji: "🏗️",
        label: "Aufräumlied 10 Minuten",
        about:
          "Intro, der Spielzeugkran hebt zum ruhigen Lied alle zwanzig Spielsachen in die Kiste, Pinnwand – in jeder Sprache, mit Untertiteln, Kapiteln und Vorschaubild",
        ideas: ["Y-09", "Y-36"],
      },
      {
        to: "/management/video-mutmachlied/",
        emoji: "💛",
        label: "Mutmach-Lied",
        about:
          "Intro, die Bilder des Posters „Mutmach-Sätze“ langsam zum Lied „Komm in den Arm“, Pinnwand – in jeder Sprache, deren Lied da ist, mit Untertiteln, Kapiteln und Vorschaubild",
        ideas: ["P-10"],
      },
      { to: "/management/video-zaehne/", emoji: "🪥", label: "Zähne putzen", about: "das ganze Zähneputzen zum Mitputzen aufnehmen", ideas: ["Y-06"] },
      {
        to: "/management/video-haende/",
        emoji: "🧼",
        label: "Hände waschen",
        about: "das ganze Händewaschen zum Mitwaschen aufnehmen – noch mit Platzhalter-Melodie statt Lied",
        ideas: ["H-136", "Y-36"],
      },
      {
        to: "/management/video-toepfchen/",
        emoji: "🚽",
        label: "Aufs Töpfchen",
        about:
          "die Töpfchen-Geschichte ohne Tippen aufnehmen – oder Bild für Bild gerendert (bun run video toepfchen), mit Intro, Pinnwand, Untertiteln, Kapiteln und Vorschaubild",
        ideas: ["Y-21", "Y-22", "Y-39"],
      },
      {
        to: "/management/video-toepfchen-eltern/",
        emoji: "👪",
        label: "Aufs Töpfchen für Eltern",
        about: "das Spiel auf einem Tablet, eine Hand tippt es durch",
        ideas: ["Y-29"],
      },
      {
        to: "/management/video-schnullerfee/",
        emoji: "🧚",
        label: "Schnullerfee vorgelesen",
        about:
          "die ganze Geschichte „Tapsi und die Schnullerfee“: Intro, Seite für Seite mit Kamerafahrt, Tapsis Stimme und Umblättern, Pinnwand – in jeder Sprache, mit Untertiteln, Kapiteln und Vorschaubild",
        ideas: ["Y-08"],
      },
      {
        to: "/management/video-kita/",
        emoji: "🏫",
        label: "Kita-Start vorgelesen",
        about:
          "die ganze Geschichte „Tapsi geht in die Kita“: Intro, Seite für Seite mit Kamerafahrt, Tapsis Stimme und Umblättern, Pinnwand – in jeder Sprache, mit Untertiteln, Kapiteln und Vorschaubild",
        ideas: ["Y-42"],
      },
      {
        to: "/management/video-schatzinsel/",
        emoji: "🏝️",
        label: "Die Schatzinsel zum Mitmachen",
        about:
          "die lange Version aus den Bewegungsabenteuern: Intro, alle 24 Stationen mit Tapsi und der Kinderfigur, Pinnwand – in jeder Sprache, mit Untertiteln, Kapiteln und Vorschaubild",
        ideas: ["Y-43"],
      },
    ],
  },
];
