import type { Effort } from "./types";

// Where the app's two mascots, the fox and the bear, could still turn up (D-18), game by game, shown
// on the management page like the language table. Not every game needs them: they are a motif that
// comes back, not a fox in every corner – and only where it belongs to the game (user feedback, November 2026): a figure
// the game shows and that does something in it, or a role the picture already has; never decoration standing by
// (a family watching, pointing, walking through a picture, cheering at the end), which children want to tap and which
// only adds things to look at. Such tasks are kept as "removed", so nobody builds them again. The motif is always a grown-up with a child (Mama, Papa, Oma or
// Opa with the fox or bear child), since grown-up and child look at the book together: the child does the
// thing, the grown-up is beside it. Only a fox or bear in a role (the baker) stands alone. A drawing is code and can be done any time; a picture from
// Gemini waits here until the grown-up asks for them, and then all waiting ones are made in one batch,
// which costs less than one by one. Kept by hand: when a game gets its fox or bear, mark the task here
// in the same commit; a new game or picture adds its row or task. content.test.ts checks the rows
// against the home menu.

/** How a fox or bear gets in: drawn in code (SVG), or a picture made with Gemini (`bun run image`, waits for a batch). */
export type MascotWork = "drawing" | "picture";

/** One change that brings the fox or the bear into a game. */
export interface MascotTask {
  /** What changes, in German for the grown-up: "Bäckerin wird Füchsin oder Bärin". */
  label: string;
  work: MascotWork;
  effort: Effort;
  /** For a picture: how many Gemini pictures it needs (with second frames), so the batch's size shows. */
  pictures?: number;
  /** The idea it belongs to, when it has its own (else D-18). */
  idea?: string;
  /** Already in the app; "partial" when only some of it is; "removed" when it was only decoration and was taken out. */
  state?: "done" | "partial" | "removed";
  /** What is special or still to decide. */
  note?: string;
}

/** One game (or the home page and book) and its mascot tasks. */
export interface MascotStatusRow {
  /** The game's address in the home menu (games.ts), or "/" for the home page, cover and menus. */
  href: string;
  /** What foxes and bears are there already, or why few fit. */
  note?: string;
  tasks: MascotTask[];
}

/** Every game of the home menu once, in menu order, then the home page. */
export const MASCOT_STATUS: MascotStatusRow[] = [
  {
    href: "/timer/",
    note: "Kein Fuchs und kein Bär mehr im Bild (Feedback November 2026: die gezeichneten Kinder sahen komisch aus). Beim Abwechseln liegen dafür zwei Sitzkissen in Fuchs- und Bärenfarbe, mit Fuchs- und Bärenohren auf dem Boden neben der Sanduhr; die Wippe (H-109), auf deren Sitzen sie lagen, ist wieder raus (Wunsch 25. November 2026). „Tennis“, wo Fuchskind und Bärenkind spielten, ist wieder raus (Wunsch 21. November 2026). „Up to the Moon“, wo das Fuchskind die Figur war, die den ganzen Weg ging (Wunsch 23. November 2026), ist seit dem 26. November 2026 ein Hochhaus mit einem Aufzug ohne Figur (Wunsch). Die eine Ausnahme ist die „Rennstrecke“ (24. November 2026, `race.tsx`): Fuchskind und Bärenkind sind die Fahrer, die sich am Steuer des Karts abwechseln – das eine fährt seine Runde, das andere wartet auf seiner Matte an der Ziellinie und hüpft hinein, wenn das erste aussteigt.",
    tasks: [
      {
        label:
          "Fuchskind läuft den Weg bei „Up to the Moon“, mit eigener Haltung für jede Art der Bewegung (26. November 2026 mit dem Bild ersetzt durch den Aufzug)",
        work: "drawing",
        effort: "M",
        idea: "H-127",
        state: "removed",
      },
      {
        label: "Fuchs- oder Bärenkind, wo es im Bild etwas tut (Erntewagen, Gartenschlauch, Kerze, Abwechseln)",
        work: "drawing",
        effort: "S",
        state: "removed",
        note: "Rausgenommen (Feedback November 2026): die SVG-Kinder sahen in den ruhigen Bildern komisch aus.",
      },
      { label: "Sitzkissen in Fuchs- und Bärenfarbe beim Abwechseln", work: "drawing", effort: "S", state: "done" },
      {
        label: "Fuchskind und Bärenkind spielen Tennis (H-71)",
        work: "drawing",
        effort: "S",
        state: "removed",
        note: "Rausgenommen (Wunsch 21. November 2026): schlecht umgesetzt; bessere Ideen fürs Abwechseln sind H-108 bis H-117.",
      },
      {
        label: "Fuchs- oder Bärenfamilie steht in jedem Bild daneben und winkt am Ende",
        work: "drawing",
        effort: "S",
        state: "removed",
        note: "Rausgenommen (Feedback November 2026): nur Deko – Kinder wollten draufdrücken und dachten, sie gehöre zum Spiel.",
      },
    ],
  },
  {
    href: "/zaehne/",
    note: "SVG. Das Gesicht im Spiegel ist das Kind und bleibt; die Stimme ist schon Tapsi.",
    tasks: [
      {
        label: "Tapsi putzt klein in der Ecke mit, Mama, Papa, Oma oder Opa Fuchs putzt nach",
        work: "drawing",
        effort: "M",
        state: "removed",
        note: "Nicht bauen (Feedback November 2026): nur Deko neben dem Spiegel.",
      },
      {
        label: "Tapsi und sein Großer jubeln bei Medaille und Wochenplan",
        work: "drawing",
        effort: "S",
        state: "removed",
        note: "Rausgenommen (Feedback November 2026): nur Deko – Kinder wollten draufdrücken und dachten, sie gehöre zum Spiel.",
      },
    ],
  },
  {
    href: "/haende-waschen/",
    note: "SVG. Die Hände sind die eigenen Hände des Kinds, von oben gesehen; ein Fuchs oder Bär gehört nicht ins Bild (nur, wo er etwas tut).",
    tasks: [
      {
        label: "Fuchs oder Bär neben dem Becken, der mitwäscht oder zuschaut",
        work: "drawing",
        effort: "S",
        state: "removed",
        note: "Nicht bauen: nur Deko neben den Händen, die das Kind selbst sind (Regel November 2026, wie bei Zähne putzen).",
      },
    ],
  },
  {
    href: "/toepfchen/",
    note: "Hier kommt Tapsi her: Gemini-Bilder mit Tapsi, Mama und Papa Fuchs – die Vorlage für alle anderen Füchse (für Bären: buch-baeren.webp).",
    tasks: [{ label: "Tapsi und Familie in allen Bildern", work: "picture", pictures: 126, effort: "L", state: "done" }],
  },
  {
    href: "/abstillen/",
    note: "Gemini-Bilder: Tapsi, Mama und Papa Fuchs durch die ganze Geschichte, gezeichnet nach der Fuchsfamilie (buch-fuechse.webp).",
    tasks: [
      { label: "Tapsi, Mama und Papa Fuchs in allen Bildern", work: "picture", pictures: 51, effort: "M", state: "done" },
      {
        label: "Tapsi, Mama und Papa Fuchs in „The Milk Sleeps at Night“",
        work: "picture",
        pictures: 12,
        effort: "M",
        idea: "H-104",
        note: "In der Bilderliste (nightMilkPictures.ts): Wohnzimmer und Tapsis Zimmer nach Bildern der Milchkette und der Schnullerfee, am Abend, nachts im Mondlicht und am Morgen; Papa nachts im gestreiften Schlafanzug.",
      },
    ],
  },
  {
    href: "/flaeschchen/",
    note: "Gemini-Bilder wie bei „Abstillen“: Tapsi (einmal als Baby), Mama und Papa Fuchs in derselben Wohnung, Küche und demselben Garten; keine Bären, die Familie macht es selbst.",
    tasks: [{ label: "Tapsi, Mama und Papa Fuchs in den Bildern", work: "picture", pictures: 27, effort: "M" }],
  },
  {
    href: "/schnullerfee/",
    note: "Gemini-Bilder wie bei „Abstillen“: Tapsi, Mama und Papa Fuchs in derselben Wohnung; die Schnullerfee ist eine kleine Bärin mit Flügeln, Krone und Sternstab – Fuchs und Bär sind beide da.",
    tasks: [{ label: "Tapsi, Mama, Papa Fuchs und die Bärenfee in den Bildern", work: "picture", pictures: 40, effort: "M", state: "done" }],
  },
  {
    href: "/kita/",
    note: "Gemini-Bilder wie bei „Abstillen“: Tapsi, Mama und Papa Fuchs in derselben Wohnung; in der Kita sind Bären in Rollen – Mia die Erzieherin, Bruno Tapsis Freund und zwei Kinder der Gruppe.",
    tasks: [{ label: "Tapsi, Mama, Papa Fuchs und die Kita-Bären in den Bildern", work: "picture", pictures: 31, effort: "M", state: "done" }],
  },
  {
    href: "/haare-waschen/",
    note: "Gemini-Bilder wie bei „Abstillen“: Tapsi, Mama und Papa Fuchs in derselben Wohnung, dazu ihr Badezimmer; keine Bären, die Familie wäscht selbst.",
    tasks: [{ label: "Tapsi, Mama und Papa Fuchs in den Bildern", work: "picture", pictures: 25, effort: "M", state: "done" }],
  },
  {
    href: "/grosses-bett/",
    note: "Gemini-Bilder wie bei „Abstillen“: Tapsi, Mama und Papa Fuchs in derselben Wohnung, im Bett, das Tapsi in den anderen Büchern hat; dazu Bruno, Tapsis Bärenfreund aus „Kita-Start“, mit Mama und Papa Bär in ihrem Schlafzimmer und in Brunos Zimmer. Die zweite Geschichte „Tapsi's Own Bed“ (H-148) spielt in derselben Wohnung, dazu im Schlafzimmer von Mama und Papa Fuchs. Die Klappgeschichte „Das letzte Licht im Wald“ (Q-03): Tapsi und Papa Fuchs im Abendwald, Mama an der Haustür, Tapsis Zimmer; die Waldtiere bleiben Waldtiere.",
    tasks: [
      { label: "Tapsi, Mama, Papa Fuchs und Brunos Bärenfamilie in den Bildern", work: "picture", pictures: 34, effort: "M", state: "done" },
      { label: "Tapsi, Mama und Papa Fuchs in „Tapsi's Own Bed“", work: "picture", pictures: 21, effort: "M", state: "done" },
      { label: "Tapsi, Mama und Papa Fuchs in „Das letzte Licht im Wald“ (Bilder in der Warteschlange)", work: "picture", pictures: 12, effort: "M" },
    ],
  },
  {
    href: "/alltagsgeschichten/",
    note: "Gemini-Bilder wie bei „Kita-Start“: Bruno, Tapsis Bärenfreund, mit Papa Bär, Mama Bär und Oma Bär, und Tapsi mit Mama und Papa Fuchs in ihrem Zuhause aus „Abstillen“ und „Schnullerfee“ – jede Geschichte mit ihren eigenen Orten, die Kleidung wie in den anderen Büchern.",
    tasks: [
      { label: "Bruno, Papa Bär und Oma Bär in „Klick! Anschnallen“", work: "picture", pictures: 12, effort: "M", state: "done", idea: "U-02" },
      { label: "Tapsi mit Mama und Papa Fuchs in „Tapsi ist krank“", work: "picture", pictures: 11, effort: "M", state: "done", idea: "U-03" },
      { label: "Bruno mit Mama Bär und der Ärztin in „Der kleine Pieks“", work: "picture", pictures: 12, effort: "M", state: "done", idea: "U-04" },
      {
        label: "Tapsi mit Mama Fuchs und der Babysitterin Lena in „Mama kommt wieder“",
        work: "picture",
        pictures: 11,
        effort: "M",
        state: "done",
        idea: "U-05",
      },
      { label: "Tapsi mit Papa Fuchs in „Wer wohnt im Schatten?“", work: "picture", pictures: 10, effort: "M", state: "done", idea: "U-06" },
      { label: "Bruno mit Mama Bär in „Wenn die Wut kommt“", work: "picture", pictures: 11, effort: "M", state: "done", idea: "U-07" },
      { label: "Bruno mit Papa Bär und dem Pfleger Theo in „Bruno im Krankenhaus“", work: "picture", pictures: 12, effort: "M", idea: "U-09" },
      { label: "Bruno mit Mama und Papa Bär in „Wir ziehen um“", work: "picture", pictures: 12, effort: "M", idea: "U-08" },
      { label: "Tapsi mit Papa Fuchs, Bruno und Mama Bär in „Stopp statt hauen“", work: "picture", pictures: 11, effort: "M", idea: "U-11" },
      { label: "Bruno, Tapsi und Oma Bär in „Erst du, dann ich“", work: "picture", pictures: 11, effort: "M", idea: "U-12" },
      { label: "Bruno mit Oma Bär in „Ich zieh mich an!“", work: "picture", pictures: 12, effort: "M", idea: "U-10" },
      { label: "Bruno mit Papa Bär in „Der Probier-Teller“", work: "picture", pictures: 11, effort: "M", idea: "U-13" },
      { label: "Tapsi mit Mama Fuchs in „Bumm macht der Himmel“", work: "picture", pictures: 10, effort: "M", idea: "U-14" },
      { label: "Tapsi mit Mama und Papa Fuchs in „Wir fliegen!“", work: "picture", pictures: 10, effort: "M", idea: "U-15" },
      { label: "Bruno mit Papa Bär in „Platsch! Im Schwimmbad“", work: "picture", pictures: 10, effort: "M", idea: "U-16" },
      { label: "Tapsi mit Mama Fuchs in „Kleine Krallen“", work: "picture", pictures: 8, effort: "M", idea: "U-17" },
      { label: "Tapsi mit Mama Fuchs in „Sonnencreme-Punkte“", work: "picture", pictures: 8, effort: "M", idea: "U-17" },
      { label: "Bruno mit Papa und Mama Bär in „Papa verreist“", work: "picture", pictures: 10, effort: "M", idea: "U-18" },
      { label: "Tapsi mit Mama und Papa Fuchs in „Peng macht der Himmel“", work: "picture", pictures: 10, effort: "M", idea: "U-29" },
      { label: "Tapsi, Bruno, Mama Fuchs und Papa Bär in „Wieder gut“", work: "picture", pictures: 10, effort: "M", idea: "U-22" },
      { label: "Bruno, Tapsi, Papa Fuchs und Mama Bär in „Bruno tröstet“", work: "picture", pictures: 10, effort: "M", idea: "U-23" },
      { label: "Tapsi, Mama Fuchs, die Hundebesitzerin und ihre zwei Hunde in „Der große Hund“", work: "picture", pictures: 10, effort: "M", idea: "U-31" },
      { label: "Bruno, Papa Bär und Onkel Bär in „Onkel Bär kommt zu Besuch“", work: "picture", pictures: 9, effort: "M", idea: "U-36" },
      { label: "Bruno und Mama Bär in „Ich kann das allein – fast!“", work: "picture", pictures: 10, effort: "M", idea: "U-34" },
      { label: "Bruno und Papa Bär in „Noch einmal rutschen“", work: "picture", pictures: 10, effort: "M", idea: "U-30" },
      { label: "Tapsi, Mama und Papa Fuchs und der Bäcker in „Wo ist Hase?“", work: "picture", pictures: 10, effort: "M", idea: "U-40" },
      { label: "Bruno und Papa Bär in „Ein böser Traum“", work: "picture", pictures: 10, effort: "M", idea: "U-32" },
      { label: "Tapsi und Papa Fuchs in „Aua, mein Knie!“", work: "picture", pictures: 11, effort: "M", idea: "U-33" },
      { label: "Tapsi und Mama Fuchs in „Aufwachen dauert“", work: "picture", pictures: 8, effort: "M", idea: "U-35" },
      { label: "Tapsi, Papa Fuchs und Bruno in „Stopp heißt Stopp“", work: "picture", pictures: 9, effort: "M", idea: "U-37" },
      {
        label: "Bruno, Oma Bär, Tapsi, Papa Fuchs und zwei größere Bärenkinder in „Erst mal zuschauen“",
        work: "picture",
        pictures: 9,
        effort: "M",
        idea: "U-41",
      },
      { label: "Bruno, Mama und Oma Bär, Onkel, Tante und zwei Cousins in „So viele Leute!“", work: "picture", pictures: 11, effort: "M", idea: "U-38" },
      { label: "Tapsi, Mama Fuchs, Lina, ihre Mama und Bruno in „Das Geschenk ist für Lina“", work: "picture", pictures: 10, effort: "M", idea: "U-39" },
      { label: "Tapsi, Bruno, Mia und drei Kinder der Kita-Gruppe in „Alle sind verschieden“", work: "picture", pictures: 11, effort: "M", idea: "U-24" },
      { label: "Tapsi, Mama und Papa Fuchs, Lotta, Emil, Mia und Bruno in „Tschüss, Lotta!“", work: "picture", pictures: 10, effort: "M", idea: "U-19" },
      { label: "Bruno, Mama und Papa Bär und das Kaninchen Hoppel in „Abschied von Hoppel“", work: "picture", pictures: 10, effort: "M", idea: "U-20" },
      { label: "Mo und seine Bären-Eltern in „Zwei Zuhause“", work: "picture", pictures: 10, effort: "M", idea: "U-21" },
      { label: "Bruno, Mama, Papa und Oma Bär und Baby Juna in „Ein Geschwisterchen kommt“", work: "picture", pictures: 31, effort: "L", idea: "H-12" },
      { label: "Tapsi, Papa und Mama Fuchs und eine Bärin als Zahnärztin in „Tapsi beim Zahnarzt“", work: "picture", pictures: 30, effort: "L", idea: "H-107" },
      {
        label: "Tapsi, Mama und Papa Fuchs und die Bärin als Kinderärztin in „Tapsi bei der Kinderärztin“",
        work: "picture",
        pictures: 32,
        effort: "L",
        idea: "H-13",
      },
      { label: "Bruno, Mama und Papa Bär in „Tschüss, Windel!“", work: "picture", pictures: 30, effort: "L", idea: "U-42" },
    ],
  },
  {
    href: "/belohnungstafel/",
    note: "Gemini-Bilder mit Tapsi, Mama, Papa und Oma Fuchs; die Ärztin ist ein Bär, Freunde sind Hase und Bär – Fuchs und Bär sind schon beide da.",
    tasks: [{ label: "Tapsi und Familie in den Aufgabenbildern", work: "picture", pictures: 130, effort: "L", state: "done" }],
  },
  {
    href: "/drauflos/",
    note: "Nur Buchstaben, Formen und die Überraschungen von „Frei tippen“ auf leerem Papier – kein Platz für Fuchs oder Bär, und das Spiel will so wenig wie möglich im Bild.",
    tasks: [
      {
        label: "Fuchs oder Bär, der auf der Seite zuschaut oder mitklatscht",
        work: "drawing",
        effort: "S",
        state: "removed",
        note: "Nicht bauen: nur Deko neben dem, was das Kind selbst auslöst (Regel November 2026).",
      },
    ],
  },
  {
    href: "/bilder/",
    note: "Alles SVG. Viele Menschen: Fahrer, Erzieherin, Ärztin, Feuerwehr, Pilotin, Kassiererin, Bäckerin, Förster, Bauer, Mama, Papa, Oma, Opa. Fuchs und Bär gibt es als Tiere im Wald und im Winter, als Fahrer und Erwachsene in Rollen (auch Bauarbeiter, Astronauten, Rettungsschwimmerin) und als Überraschung im Versteck.",
    tasks: [
      {
        label: "Fahrer, Mitfahrer und Pilotinnen werden Füchse oder Bären",
        work: "drawing",
        effort: "S",
        state: "done",
        note: "Rider in scenes/shared.tsx hat einen Fuchs- und einen Bärenkopf (`animal`, mit Mütze klein zwischen den Ohren). 24 der 33 Fahrer und Mitfahrer sind jetzt Füchse oder Bären, einige Menschen bleiben; im Stadtbus sitzt ein Bär mit seinem Kind, im Flughafenbus und im Reisebus Fuchs und Fuchskind (`child`).",
      },
      {
        label: "Fuchs- oder Bärenkind schaut aus den Verstecken, Mama, Papa, Oma oder Opa gleich dahinter",
        work: "drawing",
        effort: "S",
        state: "done",
        note: "Familie Fuchs und Familie Bär sind zwei der Überraschungen in hideout.tsx (neben Katze, Maus, Hase …), also in jeder Szene mit Versteck: das Kind vorn mit den Pfoten am Rand, Mama Fuchs oder Papa Bär größer dahinter. „Da ist ja Familie Fuchs!“ gibt es erst auf Deutsch.",
      },
      {
        label: "Einige Erwachsene werden Füchse oder Bären: Erzieherin, Ärztin, Feuerwehr, Kassiererin, Bäckerin, Tierpfleger, Förster, Bauer …",
        work: "drawing",
        effort: "L",
        state: "done",
        note: "Mit `MascotFace` (scenes/shared.tsx), dem geteilten Kopf an Stelle eines Menschenkopfs: im Supermarkt ist die Bäckerin eine Bärin mit Kochmütze und die Kassiererin eine Füchsin mit Schleife am Ohr, in der Kita liest eine Füchsin mit runder Brille vor, beim Kinderarzt ist die Ärztin eine Bärin mit Brille (wie in der Belohnungstafel), im Wald die Försterin eine Bärin (der wilde Fuchs bleibt ein Fuchs), in der Feuerwache der Feuerwehrmann mit der Pfeife ein Fuchs unter dem Helm (die Feuerwehrfrau bleibt ein Mensch), im Zoo die Tierpflegerin eine Füchsin, auf dem Bauernhof der Bauer ein Bär (ein Fuchs bei den Hühnern wäre der falsche), am Flughafen die Pilotin eine Bärin mit Mütze zwischen den Ohren und der Schaffner am Bahnsteig ein Fuchs mit roter Mütze, auf dem Spielplatz der Eismann ein Fuchs mit Papierhut (6. November 2026). Menschen bleiben mit Absicht: der Einweiser, der Verkäufer auf der Leiter, die Feuerwehrfrau, Mama, Papa, Oma und Opa neben Menschenkindern; die Kinder bleiben Kinder.",
      },
      {
        label: "Weitere Rollen werden Füchse oder Bären: Bauarbeiter und Baggerfahrer, Astronauten, Rettungsschwimmerin, Tee-Arbeiter, U-Boot-Kapitän",
        work: "drawing",
        effort: "M",
        state: "done",
        note: "Nur wo das Bild die Rolle schon hat, ein Mensch wird Fuchs oder Bär (18. November 2026): auf der Baustelle der Bauarbeiter mit Helm ein Bär, die Fahrer von Bagger und Kipplaster Bären, von Betonmischer und Walze Füchse (`Driver animal`, auch in der Winter-Baustelle; der Gabelstapler und der Mann am Presslufthammer bleiben Menschen); im Weltall die Astronautin auf dem Mond eine Bärin, der schwebende Astronaut, der Fahrer des Mondbaggers ein Fuchs und der Buggyfahrer ein Bär (`Helmet animal`; die zwei in der Station bleiben Menschen); am Strand die Rettungsschwimmerin auf dem Turm eine Füchsin mit roter Mütze; in der Winter-Baustelle der Tee-Arbeiter am Feuer ein Bär mit Pudelmütze (Bär, weil dort der wilde Winterfuchs läuft); unter Wasser der Kapitän im U-Boot-Fenster ein Bär. Der Bauer mit der Schubkarre auf dem Hof, die Köchin der Pommesbude und die Leute am Flughafen bleiben Menschen.",
      },
      {
        label: "Ein Fuchs- oder Bärenkind mit Mama, Papa, Oma oder Opa in jeder Szene (Hand in Hand, auf den Schultern, auf der Bank daneben)",
        work: "drawing",
        effort: "M",
        state: "removed",
        note: "`WalkingFamily` (scenes/family.tsx): Großer und Kind Hand in Hand, flach wie die Menschen der Bilder, mit dem geteilten Kopf; ein Ding des Hintergrunds, das beim Antippen hüpft, ohne Worte (so verliert kein Bild seine Übersetzungen). In der Stadt Papa Bär auf dem Gehweg, am Strand Mama Fuchs in Badesachen, auf dem Spielplatz Opa Bär hinten bei der Bank, im Herbst Mama Fuchs auf dem Sandweg, im Winter Papa Bär auf dem Eis (Bären, weil dort der wilde Fuchs läuft), zu Ostern Mama Fuchs gleich hinter dem Gartentor, und in der Kita kommt Papa Bär draußen im Garten hinter dem Zaun zum Abholen (im Fenster, 6. November 2026). Rausgenommen (Feedback November 2026): nur Deko – Kinder wollten draufdrücken und dachten, sie gehöre zum Spiel; ein Ding mehr im Wimmelbild.",
      },
    ],
  },
  {
    href: "/kettenreaktion/",
    note: "SVG. Aus dem Tunnel schauen 🦊 und 🐻 auf der Kugelbahn und der Baustellenbahn, 🦊 und 🐻‍❄️ auf der Schneebahn; Bagger, Walze und Kran fahren ein Fuchs und zwei Bären, die Zirkuspuppe ist ein Fuchs im Clownskostüm, auf dem Einrad im Zirkus fährt ein Bär im Artistenanzug und aus dem Raketenfenster winkt ein Bär im Raumanzug. Die Spielsachen der Kinderzimmer (der Teddy am Steuer des Spielzeugautos, der Gute-Nacht-Teddy) bleiben Spielsachen.",
    tasks: [
      {
        label: "🦊 statt 👷 auf der Baustellenbahn, 🦊 bei den Gucker-Tieren jeder Bahn",
        work: "drawing",
        effort: "S",
        state: "partial",
        note: "Kugelbahn, Baustellen- und Schneebahn haben Fuchs und Bär; Weltraum (Außerirdische) und Wasserrutsche (Wassertiere) bleiben bei ihren Tieren.",
      },
      {
        label: "Fahrer der Baumaschinen werden Füchse oder Bären",
        work: "drawing",
        effort: "S",
        state: "done",
        note: "CabDriver in scenery.tsx, auch für weitere Fahrzeuge.",
      },
      { label: "Die Clownpuppe im Zirkus wird eine Fuchs- oder Bärenpuppe", work: "drawing", effort: "S", state: "done" },
      {
        label: "Der Teddy auf dem Einrad im Zirkus wird ein Bär im Artistenanzug",
        work: "drawing",
        effort: "S",
        state: "done",
        note: "18. November 2026: der geteilte Bärenkopf statt eines Teddykopfs aus Kreisen, im lila Anzug mit Goldgürtel; er fängt die Murmel und fährt über das Seil – er tut im Bild, was der Teddy tat.",
      },
      {
        label: "Der Teddy-Astronaut im Raketenfenster wird ein Bär im Raumanzug",
        work: "drawing",
        effort: "S",
        state: "done",
        note: "18. November 2026: der geteilte Bärenkopf im weißen Raumanzug; er winkt beim Countdown mit dem Handschuh und fliegt mit der Rakete zum Mond.",
      },
    ],
  },
  {
    href: "/kleine-abenteuer/",
    note: "SVG. Das Kind (Junge / Mädchen) bleibt, bis D-19 entschieden ist.",
    tasks: [
      {
        label: "Müll-Film: Fahrer des Müllautos",
        work: "drawing",
        effort: "S",
        state: "done",
        note: "Neu (19. November 2026): der Fahrer des Müllautos ist ein Bär. Das Kind und sein Elternteil bleiben Menschen.",
      },
      {
        label: "Haus-Film: Baggerfahrer, Betonmischer-Fahrer, Maurerin und Kranführerin",
        work: "drawing",
        effort: "S",
        state: "done",
        note: "Neu (18. November 2026): der Baggerfahrer ist ein Fuchs, der Fahrer des Betonmischers ein Bär, die Maurerin eine Bärin, die Kranführerin eine Füchsin – alle in Rollen, mit Warnweste und Bauhelm. Das Kind und sein Elternteil bleiben Menschen.",
      },
      {
        label: "Korn-Film: Bauer, Bäuerin, Müllerin und Bäcker",
        work: "drawing",
        effort: "S",
        state: "done",
        note: "Neu (18. November 2026): der Bauer ist ein Fuchs mit Latzhose und Strohhut, die Bäuerin eine Füchsin, die Müllerin eine Bärin, der Bäcker der Bär aus „Beim Bäcker“ – alle in Rollen, mit Kleidung. Das Kind des Spiels bleibt ein Mensch.",
      },
      {
        label: "Krankenwagen-Film: Bärenkind, Fuchs-Mama oder -Papa, Sanitäterin und Fahrer",
        work: "drawing",
        effort: "S",
        state: "done",
        note: "Neu (16. November 2026): das gestürzte Kind ist ein Bärenkind, sein Elternteil ein Fuchs, die Sanitäterin ein Fuchs, der Fahrer ein Bär – alle in Rollen, mit Kleidung. Das Kind des Spiels bleibt ein Mensch und kommt in diesem Film nicht vor.",
      },
      {
        label: "Feuerwehr, Nachbarin, Bewohner und Fahrer im Feuerwehr-Film werden Füchse oder Bären",
        work: "drawing",
        effort: "M",
        state: "done",
        note: "`animal` im Look (kid.tsx) gibt einem Großen den geteilten Kopf und Pfoten: die Crew ist ein Fuchs und eine Bärin, die Nachbarin mit der Katze eine Füchsin, der Bewohner ein Bär. Der Fahrer im Graben bleibt ein Mensch – Menschen dürfen bleiben.",
      },
      {
        label: "Mama oder Papa, die Briefträgerin und Oma im Brief-Film werden Füchse oder Bären",
        work: "drawing",
        effort: "S",
        state: "partial",
        note: "Die Briefträgerin ist eine Bärin. Mama oder Papa und Oma sind die Familie des Kindes, das ein Mensch bleibt: sie warten auf D-19 (ein Menschenkind mit Fuchs-Mama passt nicht).",
      },
      {
        label: "Der Bäcker im Bäcker-Film ist ein Fuchs oder Bär",
        work: "drawing",
        effort: "S",
        state: "done",
        note: "Der Bäcker ist ein Bär mit weißer Jacke und Bäckermütze. Mama oder Papa und der Bruder sind die Familie des Kindes und warten auf D-19.",
      },
      {
        label: "Papa im Garten-Film wird ein Fuchs oder Bär",
        work: "drawing",
        effort: "S",
        idea: "D-19",
        note: "Im Garten sind nur das Kind und Papa, seine Familie: der Film hat keine Rolle für einen Fuchs oder Bären, Papa wartet auf D-19.",
      },
      {
        label: "Ein Fuchs- oder Bärenkind mit Mama, Papa, Oma oder Opa geht ein Stück mit auf den Wegen",
        work: "drawing",
        effort: "M",
        state: "removed",
        note: "Nicht bauen (Feedback November 2026): nur Deko neben dem Weg des Kindes.",
      },
      { label: "Das Kind als Fuchs- oder Bärenkind", work: "drawing", effort: "M", idea: "D-19", note: "Erst entscheiden." },
    ],
  },
  {
    href: "/abenteuer/",
    note: "Tapsi ist schon der Held in 3D und spricht. Der leuchtende Tänzer steht für das Kind und bleibt.",
    tasks: [
      { label: "Tapsi zeigt die Bewegungen", work: "drawing", effort: "S", state: "done" },
      { label: "Mama, Papa, Oma oder Opa Fuchs macht bei Bewegungen zu zweit mit Tapsi vor", work: "drawing", effort: "M", idea: "M-05" },
    ],
  },
  {
    href: "/du-waehlst/",
    note: "Nur ein Menü (8. Dezember 2026): seine drei Karten zeigen die Bilder ihrer Spiele.",
    tasks: [{ label: "Die drei Karten zeigen den kleinen Bären aus ihren Spielen", work: "drawing", effort: "S", state: "done" }],
  },
  {
    href: "/gefuehle/",
    note: "Gemini-Bilder mit Tierkindern (Bär, Fuchs, Hase, Igel). Im Kita-Teil ist der Fuchs der, der schubst, tritt, wegnimmt und umwirft.",
    tasks: [
      {
        label: "Der Fuchs ist nicht mehr der Störenfried",
        work: "picture",
        pictures: 56,
        effort: "L",
        note: "Entschieden (5. November 2026): ein Waschbär übernimmt Schubsen, Treten, Wegnehmen, Umwerfen; Fuchs und Bär, die Maskottchen, helfen und trösten. Neue Geschichten nehmen gleich den Waschbären. Die vorhandenen rund 56 Bilder und die Sätze in kita.ts (mit Übersetzungen und Aufnahmen) bleiben vorerst beim Fuchs, weil neue Bilder Geld kosten – erst neu machen, wenn der Große es sagt.",
      },
      {
        label: "Mama, Papa, Oma oder Opa Fuchs bzw. Bär tröstet oder hilft dem Kind in den Geschichten",
        work: "picture",
        pictures: 8,
        effort: "M",
        state: "done",
        note: "Kam mit den Geschichten selbst, ohne eigene Bilder: der große Bär (Mama oder Papa des kleinen Bären) drückt ihn beim Abschied, kuschelt ihn mit dem Baby, hilft bei der Jacke, wartet am Spielplatztor und an der Kasse, spielt im Schnee und nimmt ihn in den Arm, als Oma Bär wegfährt; Füchsinnen helfen als Ärztin, Kassiererin und Besuch (gesehen am 5. November 2026).",
      },
    ],
  },
  {
    href: "/wie-gehts-dir/",
    note: "Immer derselbe kleine Bär, allein, in T-Shirt und Hose (6. November 2026): auf jeder Gefühlskarte in einem Moment, der das Gefühl bringt, und auf drei Bildern daraus, die zeigen, wie stark es ist (ein bisschen, schon ziemlich, ganz doll).",
    tasks: [
      {
        label: "Fuchs- oder Bärenkind mit Mama oder Papa zeigt, wie es ihm geht (statt Wetter), und wird in den Arm genommen",
        work: "picture",
        pictures: 16,
        effort: "M",
        idea: "C-30",
        state: "done",
        note: "Gebaut, die 16 Bilder (gesicht-…) gemacht am 4. November 2026; seit dem 6. November 2026 ersetzt durch die Karten des kleinen Bären allein (die Bilder bleiben für später).",
      },
      {
        label: "Der kleine Bär allein in T-Shirt und Hose, nah und groß, in einem Moment jedes Gefühls (Geburtstagskuchen, Turm, offene Tür …)",
        work: "picture",
        pictures: 8,
        effort: "M",
        idea: "C-30",
        state: "done",
        note: "Wunsch vom 6. November 2026, gemacht am selben Tag (gefuehl-…).",
      },
      {
        label: "Der kleine Bär (MascotHead in T-Shirt und Hose) zeigt mit dem Regler, wie stark das Gefühl ist",
        work: "drawing",
        effort: "S",
        idea: "C-36",
        state: "done",
        note: "Seit dem 6. November 2026 ersetzt durch die drei Bilder des nächsten Punkts (Wunsch).",
      },
      {
        label: "Jedes Gefühl ein bisschen und ganz doll, aus seiner Karte gezeichnet – deutlich schwächer und deutlich stärker",
        work: "picture",
        pictures: 16,
        effort: "M",
        idea: "C-36",
        state: "done",
        note: "Wunsch vom 6. November 2026, gemacht am selben Tag (gefuehl-…-wenig, gefuehl-…-doll).",
      },
      {
        label: "Der kleine Bär in T-Shirt und Hose tut, was er braucht (kuscheln, allein sein, toben, trinken, essen, ausruhen, Lied)",
        work: "picture",
        pictures: 7,
        effort: "M",
        idea: "C-31",
        state: "done",
        note: "Wunsch vom 6. November 2026, gemacht am selben Tag (brauche-…); die alten hilft-… Bilder bleiben für später.",
      },
      { label: "Bärenkind pustet mit (MascotHead)", work: "drawing", effort: "S", idea: "C-31", state: "done" },
    ],
  },
  {
    href: "/was-ist-passiert/",
    note: "Der kleine Bär aus „Alltagssituationen“ zeigt in jeder Szene sein Gefühl, auf Bildern von Gemini (10. November 2026); Papa, Mama und Oma Bär kommen nur, wo sie etwas tun (kitzeln, Kuchen bringen, zu Besuch kommen).",
    tasks: [
      {
        label: "Der kleine Bär zeigt das Gefühl, Papa, Mama oder Oma Bär tun im Bild, was passiert ist",
        work: "drawing",
        effort: "S",
        idea: "J-03",
        state: "done",
      },
    ],
  },
  {
    href: "/zum-ausdrucken/",
    note: "35 kleine Gemini-Bilder für die Karten (P-02, P-04, P-13, P-14, P-15): die Fuchs- und die Bärenfamilie im Alltag wie beim Mutmach-Poster, und für Streit, Trösten und Abwechseln das Fuchskind mit dem kleinen Bären – in der Bilderwarteschlange (ausdrucken-…), vier auf einem Bogen Lite. Alles andere nimmt die schon gemalten Bilder aus „Mutmach-Sätze“, „Gefühle“ und „Kita-Start“; die Ausmal-Gesichter und der kleine Bär zum Ausmalen sind MascotHead in SVG.",
    tasks: [
      { label: "Fuchs- und Bärenfamilie, je ein Moment zu einem Satz oder Schritt", work: "picture", pictures: 35, effort: "M", idea: "P-02" },
      { label: "Ausmal-Gesichter und der kleine Bär (MascotHead, nur Linien)", work: "drawing", effort: "S", idea: "P-17", state: "done" },
    ],
  },
  {
    href: "/mutmach-saetze/",
    note: "Zehn kleine Gemini-Bilder, eins je Mutmach-Satz (P-01): die Fuchs- und die Bärenfamilie im Alltag, das Kind tut etwas und Mama, Papa oder Oma ist dabei – in der Bilderwarteschlange (mutmach-…), vier auf einem Bogen Lite.",
    tasks: [{ label: "Fuchs- und Bärenfamilie, je ein Moment zu einem Satz", work: "picture", pictures: 10, effort: "S", idea: "P-01" }],
  },
  {
    href: "/tiere/",
    note: "Emoji; der Fuchs mit seinem Bau ist schon dabei.",
    tasks: [{ label: "Fuchs und Fuchsbau", work: "drawing", effort: "S", state: "done" }],
  },
  {
    href: "/zusammen/",
    note: "SVG. Alle Helfer (rund 120, von der Feuerwehr bis zum Zwerg) sind Fuchs- und Bär-Große in ihrer Rolle und Kleidung, abwechselnd Fuchs und Bär; beim Arzt, beim Friseur und beim Postboten ist ein Fuchs- oder Bärenkind dabei, und hinter der Tür warten ein Bär und sein Kind.",
    tasks: [{ label: "Helfer als Fuchs und Bär, Kinder als Kunden", work: "drawing", effort: "M", state: "done" }],
  },
  {
    href: "/schatten/",
    note: "Emoji, Verstecke als SVG.",
    tasks: [
      {
        label: "🦊 und 🐻 bei den Tieren",
        work: "drawing",
        effort: "S",
        note: "Offen: 🦊 und 🐻 sind als Emoji nur Köpfe, Schatten finden nimmt aber ganze Körper (ein Kopf ist ein runder Fleck). Bräuchte eine eigene Zeichnung statt Emoji.",
      },
      {
        label: "Fuchs- oder Bärenkind schaut bei „Wer schaut da raus?“ aus dem Busch, sein Großer winkt daneben",
        work: "drawing",
        effort: "S",
        state: "removed",
        note: "Großer und Kind standen neben dem Busch und zeigten darauf (6. November 2026). Rausgenommen (Feedback November 2026): nur Deko – Kinder wollten draufdrücken und dachten, sie gehöre zum Spiel.",
      },
    ],
  },
  {
    href: "/socken/",
    note: "SVG: Waschmaschine, Socken, Handschuhe, Gummistiefel, Hausschuhe, Klammern, Korb.",
    tasks: [
      { label: "Hausschuhe mit Bärenkopf in der neuen Wäsche (Z-10)", work: "drawing", effort: "S", state: "done" },
      {
        label: "Socken mit Fuchs- und Bärenmuster",
        work: "drawing",
        effort: "S",
        state: "done",
        note: "Zwei neue Muster mit Gesichtern (Augen und Nase), damit kein Fuchskopf wie ein Herz aussieht; in einer Wäsche nur Füchse oder Bären, nie beide.",
      },
      {
        label: "Tapsi schaut aus dem Wäschekorb, Mama, Papa, Oma oder Opa Fuchs hängt lachend Wäsche auf",
        work: "drawing",
        effort: "M",
        state: "removed",
        note: "Tapsi und Mama Fuchs standen neben der großen Waschmaschine. Rausgenommen (Feedback November 2026): nur Deko – Kinder wollten draufdrücken und dachten, sie gehöre zum Spiel.",
      },
    ],
  },
  {
    href: "/buchstaben/",
    note: "Emoji-Wörter zum Lernen (Mama, Oma, Junge …) bleiben Menschen. „Fuchs 🦊“ gibt es beim F.",
    tasks: [
      {
        label: "Tapsi mit Mama, Papa, Oma oder Opa Fuchs auf Start und Ende",
        work: "drawing",
        effort: "S",
        state: "removed",
        note: "Nicht bauen (Feedback November 2026): nur Deko. „Fuchs 🦊“ beim F bleibt, das ist ein Wort des Spiels.",
      },
    ],
  },
  {
    href: "/zaehlen/",
    note: "Teilt die Dinge zum Zählen mit „Frei tippen“.",
    tasks: [
      {
        label: "Fuchs- oder Bärenkind zählt mit seinem Großen die Dinge mit",
        work: "drawing",
        effort: "S",
        state: "removed",
        note: "Großer und Kind standen unten links und zeigten auf die Dinge. Rausgenommen (Feedback November 2026): nur Deko – Kinder wollten draufdrücken und dachten, sie gehöre zum Spiel.",
      },
    ],
  },
  {
    href: "/zaehlturm/",
    note: "L-18: ohne Figur – der Kran legt die Klötze, die Stimme zählt.",
    tasks: [
      {
        label: "Fuchs- oder Bärenkind baut das Haus mit",
        work: "drawing",
        effort: "S",
        state: "removed",
        note: "Das Kind hüpfte auf jeden neuen Klotz, sprang auf den Balken jedes vollen Stockwerks und winkte vom Dach. Rausgenommen (Feedback 12. Dezember 2026): sah komisch aus und passte nicht ins Spiel.",
      },
    ],
  },
  {
    href: "/mitmachen/",
    note: "L-15: das Fuchs- oder Bärenkind hüpft, klatscht und stampft die Zahl – es ist das Spiel. Seit November 2026 Bilder von Gemini (`letters/bilder/`): je Kind Stehen, Hüpfen, Klatschen, Stampfen, dazu die Zeichen der Bewegungen in zwei Bildern.",
    tasks: [
      { label: "Fuchs- oder Bärenkind macht die Zahl vor", work: "drawing", effort: "S", state: "done" },
      {
        label: "Sein Großer steht still daneben",
        work: "drawing",
        effort: "S",
        state: "removed",
        note: "Rausgenommen (Feedback November 2026): nur Deko – Kinder wollten draufdrücken und dachten, sie gehöre zum Spiel.",
      },
    ],
  },
  {
    href: "/woerter/",
    note: "Teilt die Bildwörter mit „Frei tippen“.",
    tasks: [
      {
        label: "Fuchs- oder Bärenkind tippt, sein Großer zeigt auf das Bild",
        work: "drawing",
        effort: "S",
        state: "removed",
        note: "Großer und Kind standen unten links, der Große zeigte auf das Bild. Rausgenommen (Feedback November 2026): nur Deko – Kinder wollten draufdrücken und dachten, sie gehöre zum Spiel.",
      },
    ],
  },
  {
    href: "/gross-klein/",
    note: "L-23: keine Fuchs- oder Bärenfigur – der große und der kleine Buchstabe sind selbst Groß und Kind, mit Augen, und halten sich an der Hand.",
    tasks: [
      {
        label: "Fuchs- oder Bärenfamilie neben den Buchstaben",
        work: "drawing",
        effort: "S",
        state: "removed",
        note: "Nicht bauen: nur Deko (Feedback November 2026) – die Buchstaben selbst sind Groß und Kind.",
      },
    ],
  },
  {
    href: "/",
    note: "Cover und Familien neben dem Bücherregal sind Gemini-Bilder (components/bilder) mit Fuchs- und Bärenfamilie – so bleibt es; im Titel „Little Steps to Grow“ ist das o von „Both“ ein Gemini-Bild: Papa Fuchs sitzt auf dem Buchstaben, sein Kind auf dem Schoß, und liest ihm vor; eine große und eine kleine Fußspur führen unter dem Namen zu ihnen.",
    tasks: [
      { label: "Titel „Little Steps to Grow“ auf Startseite, Cover, Manifest, Suchmaschinen", work: "drawing", effort: "S", idea: "D-16", state: "done" },
      { label: "Startseite als Wald mit Fuchsbau und Bärenhöhle, Fuchs oder Bär mit seinem Kind in jeder Welt", work: "drawing", effort: "M", idea: "D-17" },
      {
        label: "Fuchs- oder Bärenkind und sein Großer klatschen am Ende jedes Spiels (GameEnd)",
        work: "drawing",
        effort: "S",
        idea: "D-12",
        state: "removed",
        note: "Stand neben „Nochmal“ und „Weiter“, das Kind sprang zweimal. Rausgenommen (Feedback November 2026): nur Deko – Kinder wollten draufdrücken und dachten, sie gehöre zum Spiel.",
      },
      {
        label: "Alle gezeichneten Füchse und Bären bekommen einen schöneren, detaillierten Kopf und Körper im Stil der Gemini-Familienbilder",
        work: "drawing",
        effort: "M",
        state: "done",
        note: "Ein Kopf für alle (`MascotHead` in components/Mascot.tsx): Fellbüschel an den Wangen, Flausch in den Ohren, Schattenseite, Brauen, Augen mit brauner Iris und zwei Lichtern etwas unter der Kopfmitte (beim Kind größer und tiefer), weiches Licht im Stirnfell statt Glanzfleck, glänzende Nase, runder lachender Mund; der Körper rundlich mit dicken Armen, runden Pfoten mit Zehen, beim Fuchs dunkle Unterarme wie bei echten Füchsen, und ein weicher Schatten unter den Füßen (November 2026 knuddeliger gemacht). Ihn nutzen Timer, Mitmachen, Fahrer in Lebendige Bilder, Schnullerfee, Sticker im Regal, die Helfer in „Was gehört zusammen?“, Baustelle und Zirkus in Kettenreaktion. Ein neuer Fuchs oder Bär nimmt ihn auch.",
      },
      {
        label: "Oma und Opa Fuchs, Oma und Opa Bär mit dem Kind neben den Karten (BookFamily)",
        work: "picture",
        pictures: 4,
        effort: "S",
        idea: "D-21",
        state: "done",
        note: "Unten auf den Menüseiten lesen von Besuch zu Besuch abwechselnd die Eltern, Oma oder Opa mit dem Kind (READERS in BookFamily.tsx), links Füchse, rechts Bären – nie dieselben Großen auf beiden Seiten.",
      },
    ],
  },
];

/** The Gemini pictures still to make, for the batch: the sum over every task that is a picture and not done. */
export function waitingMascotPictures(rows: MascotStatusRow[] = MASCOT_STATUS): number {
  return rows
    .flatMap((row) => row.tasks)
    .reduce((sum, task) => sum + (task.work === "picture" && task.state !== "done" && task.state !== "removed" ? (task.pictures ?? 1) : 0), 0);
}
