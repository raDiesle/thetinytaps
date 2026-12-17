import type { Research } from "./types";

export const tagesplanKarten: Research = {
  id: "tagesplan-karten",
  area: "kinder",
  date: "2026-12-17",
  emoji: "🃏",
  title: "Tagesplan-Karten – welche Bilder andere Pläne zeigen",
  question:
    "Welche Stationen und Handgriffe zeigen Tagespläne in Bildern (Visual Schedules) und Kita-Tagesabläufe, die der Tagesplan mit seinen 22 Karten und 19 Aufgaben noch nicht hatte?",
  method:
    "Am 17. Dezember 2026 gelesen: den Tagesablauf eines Kindergartens bei kita.de, die Handreichung „Visual Supports for Routines“ des Early Care and Education Projects der University of Arkansas, die Beispielpläne von Understood.org, eine Anleitung für einen Wochenplan mit Bildkarten bei familie.de, die Druckvorlagen von Teaching Mama und ISSUP. Die Kartennamen der Vorlagen gezählt und mit dem Katalog verglichen; METACOM-Symbole nur aus Beschreibungen bekannt.",
  findings: [
    "Ein Kita-Tag hat feste Stationen, die Eltern auch zu Hause ankündigen: Bringen, Morgenkreis, Frühstück, Freispiel, Angebote (Vorlesen, Gestalten, Singen, Backen), Bewegung, Garten, Mittagessen, Zähneputzen, Wickeln, Mittagsschlaf oder Ruhe, Snack, Abholen.",
    "Die Vorlagen für Kleinkinder zeigen den Weg dorthin (Auto, Bus, Laufrad, zu Fuß) und Termine, die Kinder aufregen: Arzt, Zahnarzt, Friseur, Bücherei, Zoo, die Tagesmutter.",
    "Routinen laufen in beide Richtungen: Pläne zeigen Anziehen und Ausziehen, Schuhe und Jacke an und aus, Hausschuhe, Mütze und Handschuhe, Gummistiefel, Schlafanzug – und Pflege: Toilette, Wickeln, Gesicht waschen, Haare kämmen, Wasser trinken.",
    "Kleine Pflichten nach dem Essen und am Abend: Teller abräumen, Wäsche in den Korb, Haustier füttern.",
    "Spiele drinnen und draußen, die als eigene Karte stehen: Puzzle, Kneten, Basteln, Tanzen, Sandkasten, Pfützen, Schnee, Kochen helfen, Kuscheln, Ausruhen.",
    "Alle Vorlagen zeigen ein Kind mit freundlichem Gesicht: eine Karte soll Lust machen, nie an Mühe erinnern – darum fragt jedes Bild des Tagesplans ausdrücklich nach einem fröhlichen Gesicht, auch bei Nase putzen oder Zahnarzt.",
    "Umgesetzt am selben Tag: 25 neue Tagesplan-Karten und 15 neue Aufgaben (vier davon hatten schon Bilder), jede mit Tapsi und einem Ausmalbild.",
  ],
  topics: [],
  games: [
    {
      href: "/tagesplan/",
      searches: ["tagesablauf kita bildkarten", "visual schedule toddler printable", "routinekarten anziehen ausziehen"],
      title: "Tagesplan für Kinder – Tag und Woche in Bildern",
    },
  ],
  excluded: [
    {
      title: "Uhrzeiten und Wörter auf den Karten",
      why: "Kleinkinder lesen weder Uhr noch Wort; die Karte ist ihr Bild, die Worte stehen nur klein für Erwachsene darunter.",
    },
  ],
  ideas: [],
  sources: [
    { label: "kita.de – Tagesablauf im Kindergarten", url: "https://www.kita.de/wissen/tagesablauf-kindergarten/" },
    {
      label: "University of Arkansas ECEP – Visual Supports for Routines",
      url: "https://ecep.uark.edu/_resources/pdf_other/gbm/15_l2_visual_supports_for_routines.pdf",
    },
    { label: "Understood.org – Sample picture schedules", url: "https://www.understood.org/articles/download-sample-picture-schedules-and-visual-planners" },
    {
      label: "familie.de – Wochenplan mit Bildkarten",
      url: "https://www.familie.de/diy/wochenplan-fuer-kinder-basteln-mit-bildkarten-den-tagesablauf-strukturieren--01H11ZR9BRDP5SKR6PQ2F0MM85",
    },
    { label: "Teaching Mama – Visual schedule for toddlers", url: "https://teachingmama.org/visual-schedule-for-toddlers/" },
    { label: "ISSUP – Printable visual daily schedule", url: "https://www.issup.net/files/2020-05/FREE-Printable-Visual-Daily-Schedule.pdf" },
  ],
};
