import type { Research } from "./types";

export const gesichterPruefung: Research = {
  id: "gesichter-pruefung",
  area: "spiele",
  date: "2026-12-21",
  emoji: "🙂",
  title: "Böse Augenbrauen: alle Bilder der Geschichten auf Gesichter geprüft, die nicht zu ihrer Seite passen",
  question:
    "Schaut in den gemalten Geschichten ein Kind (oder ein Erwachsener) böse, mürrisch oder verschlagen, wo die Seite freundlich ist – meist durch Augenbrauen, die zur Nase hin abfallen? Und lässt sich das von Hand ausbessern, statt das Bild neu zu erzeugen?",
  method:
    "Am 21. Dezember 2026 alle 811 Bilder der vorgelesenen Geschichten (Abstillen, Flasche, Nachts abstillen, Schnullerfee, Schnullerbaum, Kita, Tagesmutter, Haare waschen und Duschen, Schlafen, Eigenes Bett, Alltagsgeschichten, „Letztes Licht“) auf 203 Kontaktbögen zu je vier Bildern gelegt; fünf Hilfsagenten sahen je einen Teil durch und nannten Verdächtige, die dann in voller Größe angesehen und gegen den Satz der Seite gehalten wurden. Ausgebessert wurde jedes Gesicht von Hand: ein SVG über dem Bild malt Fell in der Farbe daneben über die alten Brauen (und wo nötig Augen oder Mund) und zeichnet weiche, gebogene Brauen, runde Augen oder ein kleines Lächeln im Strich des Bildes neu; gespeichert als WebP in Qualität 80 wie alle Bilder. Jedes Ergebnis wurde vorher und nachher nebeneinander und als ganzes Bild angesehen. Gefühles Bilder und die übrigen gemalten Bilder waren nicht Teil der Prüfung (A-80).",
  findings: [
    "16 Gesichter passten nicht zu ihrer Seite, alle 16 ließen sich von Hand ausbessern – kein Bild musste neu erzeugt werden, nichts kam in die Bilder-Warteschlange.",
    "Das Kind: dusche-trocknen (Fuchskind im Handtuch, verschlagenes Grinsen → fröhlich geschlossene Augen), kette-becher (selbstgefällig → zufrieden), baum-wann (mürrisch → neugierig mit kleinem Lächeln), pieks-teddy und pieks-teddyimpfen (finster → runde Augen, hoffnungsvoll), anschnallen-klettern, anschnallen-teddy, anschnallen-wahl (zornige Brauen im Auto → freundlich), anziehen-hose (frech → fröhlich), krallen-feile (verkniffen → vergnügt).",
    "Erwachsene: der Bär Bruno in kita-schlafen, kita-mittag und kita-stuhl (mürrisch → freundlich), Mama in wut-werfen (strenge Brauen → ruhig; das Kind bleibt dort wütend, das ist die Seite), Papa Bär in krankenhaus-erzaehlen und traum-erzaehlen.",
    "Bewusst gelassen: Seiten, deren Satz Wut, Weinen oder Frust erzählt (allein-puzzle, die Wut- und Trotzseiten, fee-pusten, krank-hase) – dort ist das Gesicht richtig.",
    "Folgen: das Teilbild alltagsgeschichten-pieks-2 (aus pieks-teddyimpfen) wurde neu gemacht; keine Menü-Vorschau zeigt eines der Bilder. kita-stuhl ist die Vorlage (`--ref`) für Bruno in neuen Bildern – er wird dort jetzt freundlich gemalt. Die Dateien sind etwa 10 % größer als vorher.",
    "Als Regel in /bild-erzeugen: ein böses Gesicht wird zuerst von Hand mit einem SVG ausgebessert, erst wenn das nicht gelingt neu erzeugt; ein Teil- oder Vorschaubild daraus wird neu gemacht.",
  ],
  topics: [],
  games: [],
  excluded: [
    {
      title: "Die 16 Bilder neu erzeugen",
      why: "Kostet je Bild, und ein neues Bild ändert mehr als das Gesicht (Kleidung, Raum, Haltung), was in einer Geschichte gleich bleiben muss.",
    },
  ],
  ideas: ["A-80"],
  sources: [],
};
