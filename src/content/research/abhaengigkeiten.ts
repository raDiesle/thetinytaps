import type { Research } from "./types";

export const abhaengigkeiten: Research = {
  id: "abhaengigkeiten",
  area: "technik",
  date: "2026-12-21",
  emoji: "📦",
  title: "Welche fremden Pakete nutzt die App, wozu, und sollten wir sie durch eigenen Code ersetzen?",
  question:
    "Alle Pakete von anderen auf den neuesten Stand bringen, die die Drei-Tage-Regel erlaubt; für jedes festhalten, wofür es gebraucht wird und ob eigener Code es ersetzen könnte und sollte; und Buns Einstellungen fürs Installieren so sicher machen, wie es geht (keine Skripte vor oder nach einem anderen, nichts, was ein Paket beim Installieren ausführt), festgehalten im Repository.",
  method:
    "Am 21. Dezember 2026 mit `bun outdated` und `bun info <paket> time` die Versionen und ihre Erscheinungsdaten gelesen, mit `git grep` gezählt, wo jedes Paket importiert wird, und die Größe der gebauten Teile mit `bun run build --dry` gemessen. Gelesen: Buns Seiten zu Lifecycle-Skripten, `bunfig.toml` und `bun install` sowie die Seite „Upgrading from v7“ von React Router und dessen Changelog (die Einträge zu 8.5.x wörtlich, den Abschnitt zu 8.0.0 nur als Zusammenfassung). Danach alles aktualisiert und mit `bun run verify` (4 939 Tests), einem Build und im Dev-Server geprüft: Startseite, ein Buch, Bewegungsabenteuer „Feuerwehr-Einsatz“ in 3D, dessen Adresse und der Weg zurück mit ✕, ohne Fehler in der Konsole. Der Ausdruck der Belohnungstafel als Bild wurde nach dem Nachtrag mit html-to-image 2.0.1 in Chrome geprüft, nicht in Safari (A-85).",
  findings: [
    "Aktualisiert: react-router 7.18.4 → 8.5.5, three 0.186.1 → 0.187.0, @fontsource-variable/fredoka 5.3.0 → 5.3.1, @biomejs/biome 2.6.2 → 2.6.11, typescript 7.0.2 → 7.1.2, sharp 0.35.5 → 0.35.6 und die Typen (@types/bun 1.4.5, @types/node 26.6.12, @types/react 19.3.4, @types/three 0.187.0); Bun für den Deploy 1.4.3 → 1.4.5. React und react-dom 19.3.1, uqr 0.1.3 und html-to-image 1.11.13 waren schon die neuesten erlaubten.",
    "Zurückgehalten von der Drei-Tage-Regel (`minimumReleaseAge`): html-to-image 2.0.0 (erschienen am 21. Dezember 2026, A-81) und Bun 1.5.0 (18. Dezember 2026, A-82). Genau dafür ist die Regel da: eine gekaperte Version fällt meist in diesen Tagen auf.",
    "React Router 8 verlangt React ab 19.2.7 (wir haben 19.3.1) und gibt es nur noch als ES-Modul, was Bun gleich ist; die Änderungen von 8.0 betreffen den Framework- und Daten-Modus. Die App nutzt nur den deklarativen Teil (BrowserRouter mit `basename` für /de/ …, Routes, Link, useNavigate, useLocation), der lief ohne eine Zeile Änderung.",
    "Biome 2.6.11 formatiert jetzt auch Markdown und hätte alle 38 `CLAUDE.md` umgebrochen, was jede parallele Sitzung in Konflikte gebracht hätte: die Formatierung von Markdown ist in `biome.json` aus. Die neue Regel `noTemplateCurlyInString` ist aus, weil die Tests absichtlich Quelltext mit `${…}` suchen und Recherchen Platzhalter zitieren. Die übrigen neuen Hinweise (überflüssige Fragmente, Stringverkettung, ein Spread in `reduce`) sind behoben.",
    "react und react-dom (19.3.1): die Grundlage jeder Seite und jedes Spiels. Ersetzen: nein.",
    "react-router (8.5.5): Adressen, Zurück-Taste, Sprachpräfix (`routerBase`), in 52 Dateien. Ein eigener Router mit der History-API wäre machbar (Pfade mit Parametern, `basename`, Link, Zustand, POP erkennen, MemoryRouter für Tests und Vorschauen), spart aber nur wenige Kilobyte und bringt die heiklen Fälle der Zurück-Taste zurück, die React Router schon richtig macht. Ersetzen: nein.",
    "three (0.187.0): die 3D-Welten von Bewegungsabenteuer (39 Dateien, nur dort). Das Paket wird erst mit diesem Spiel geladen (rund 180 KB gzip, gemessen im Build). Eine eigene 3D-Engine wäre ein Projekt für sich. Ersetzen: nein.",
    "html-to-image (1.11.13): macht aus dem Ausdruck der Belohnungstafel ein JPG, erst beim Tippen geladen. Ersetzbar wäre es durch eigenen Code, der das DOM samt berechneter Stile und Schriften in ein SVG mit foreignObject legt und auf ein Canvas malt – genau das tut die Bibliothek, mit vielen Sonderfällen für Safari. Ersetzen: nein, solange sie gepflegt wird (2.0 kam heute, A-81).",
    "uqr (0.1.3): der QR-Code im Abspann der YouTube-Videos, nur im Video-Werkzeug. Klein, ohne eigene Abhängigkeiten. Ein eigener QR-Kodierer (mit Reed-Solomon-Fehlerkorrektur) wären einige hundert Zeilen ohne Nutzen. Ersetzen: nein.",
    "@fontsource-variable/fredoka (5.3.1): liefert nur die zwei Schriftdateien, die `font.css` aus `node_modules` lädt (29 und 5 KB). Ersetzen: ja, leicht und sinnvoll – die Dateien mit ihrer Lizenz (SIL OFL 1.1) ins Repository legen und das Paket entfernen (A-83).",
    "Nur für Werkzeuge und Tests: @biomejs/biome (Lint und Formatierung), typescript (Typprüfung, auch der Skripte, bevor ein bezahlter Aufruf losgeht), sharp (Bilder zuschneiden und als WebP/JPG speichern für Vorschauen, Teilen-Bilder, Videos und Tests) und die Typen @types/bun, @types/node, @types/react, @types/react-dom, @types/three. Keins davon kommt auf die Seite. Ersetzen: nein.",
    "Buns Sicherheit beim Installieren stand schon gut (nur die öffentliche npm-Registry, Versionen ab drei Tagen, keine Install-Skripte, nichts nebenbei geladen, exakte Versionen, isolierte Pakete, keine Telemetrie). Neu: `trustedDependencies: []` in `package.json` schaltet auch Buns eingebaute Liste beliebter Pakete ab, die Install-Skripte ausführen dürfen (laut Buns Seite ersetzt eine leere Liste die eingebaute, statt sie zu ergänzen); `saveTextLockfile` hält die Sperrdatei lesbar. `packageSafety.test.ts` prüft jetzt außerdem, dass `package.json` keine Lifecycle-Skripte hat und kein `pre…`/`post…`-Skript, das Bun bei `bun run <name>` ungefragt davor oder danach ausführt, und dass der Deploy mit `--frozen-lockfile` und ohne `--no-verify` oder `--trust` installiert.",
    "Nachtrag am selben Tag, auf ausdrücklichen Wunsch: Bun 1.5.0 und html-to-image 2.0.1 (am Morgen erschienen) als Ausnahme vor Ablauf der drei Tage installiert, nur für diesen einen Befehl (`--minimum-release-age=0`); `bunfig.toml` blieb bei drei Tagen. `bun install --frozen-lockfile` prüft das Alter einer Version, die schon in der Sperrdatei steht, nicht noch einmal, also läuft der Deploy damit. Die Schrift Fredoka liegt jetzt im Repository, das Paket ist entfernt (A-81, A-82, A-83 umgesetzt).",
    "Bewusst nicht eingestellt: `frozenLockfile` in `bunfig.toml` (dann ginge `bun add` auf dem Mac nicht mehr; der Deploy installiert schon so) und Buns Security Scanner (`[install.security]`), der die Paketliste an einen fremden Dienst schickt. Offen: die GitHub Actions des Deploys auf feste Commits legen (A-84).",
  ],
  topics: [],
  games: [],
  excluded: [
    { title: "Einen eigenen Router schreiben", why: "Wenige Kilobyte Gewinn gegen die heiklen Fälle der Zurück-Taste, die React Router schon richtig macht." },
    {
      title: "html-to-image durch eigenen Code ersetzen",
      why: "Gleicher Weg (SVG mit foreignObject), aber alle Sonderfälle für Safari müssten wir selbst pflegen.",
    },
    { title: "Einen eigenen QR-Kodierer schreiben", why: "uqr ist klein, ohne Abhängigkeiten und nur im Video-Werkzeug." },
    {
      title: "Buns Security Scanner",
      why: "Schickt die Liste unserer Pakete an einen fremden Dienst; die Drei-Tage-Regel und keine Install-Skripte decken das Wichtigste ab.",
    },
  ],
  ideas: ["A-81", "A-82", "A-83", "A-84", "A-85"],
  sources: [
    { label: "Bun: Lifecycle-Skripte und trustedDependencies", url: "https://bun.com/docs/install/lifecycle" },
    { label: "Bun: bunfig.toml", url: "https://bun.com/docs/runtime/bunfig" },
    { label: "Bun: bun run (pre- und post-Skripte)", url: "https://bun.com/docs/cli/run" },
    { label: "React Router: Upgrading from v7", url: "https://reactrouter.com/upgrading/v7" },
    { label: "React Router: Changelog", url: "https://reactrouter.com/changelog" },
  ],
};
