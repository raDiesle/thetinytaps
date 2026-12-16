import { TEXT_CHECK_RECORDINGS } from "./textpruefung-aufnahmen";
import type { Research } from "./types";

export const textpruefung: Research = {
  id: "textpruefung",
  area: "spiele",
  date: "2026-12-16",
  emoji: "📝",
  title: "Alle Texte der App in sieben Sprachen Korrektur gelesen",
  question:
    "Klingen die Texte der App – Menüs, Spiele, Geschichten und Suchtexte – in Deutsch, Englisch, Chinesisch, Hindi, Spanisch, Arabisch und Russisch so, wie Eltern in dieser Sprache reden, und stimmt, was sie sagen?",
  method:
    "Ein Durchgang am 16. Dezember 2026 mit einem Hilfsagenten je Sprache: alle Texte der App aus dem Code gezogen (je Sprache rund 11 000 Textstücke, jedes neben der Sprache, in der es zuerst geschrieben wurde) und jedes gelesen wie von Eltern mit dieser Muttersprache: falscher Sinn, wörtlich übersetzt, falsche Anrede, Grammatik, Namen, uneinheitliche Spielnamen. Ein achter Agent hat die Suchtexte gegen den Code geprüft: Gibt es auf der Seite, was der Text verspricht? Schwere: 1 = falsch oder irreführend, 2 = ein Fehler, den Eltern hören, 3 = nur steif. Texte ohne Aufnahme wurden gleich verbessert; eine Zeile mit Aufnahme blieb Wort für Wort stehen (nach der Änderung nachgezählt: alle 35 727 Aufnahmen finden ihren Text noch) und steht unten. Nicht gelesen: die „Geschichten aus dem Alltag“, die zugleich neu geschrieben wurden, und die Verwaltungsseiten. Grenze: Gelesen hat eine KI, kein Mensch mit dieser Muttersprache, und niemand hat die Aufnahmen angehört.",
  findings: [
    "Insgesamt sind die Übersetzungen gut: 1 504 Texte wurden verbessert, rund zwei von hundert, und nur etwa jede zwanzigste Änderung betraf etwas wirklich Falsches. Dazu kommen gut 300 Texte, die auf eine neue Aufnahme warten (Liste unten, Idee A-74), die meisten davon nur steif.",
    "Was in fast jeder Sprache vorkam: deutsche Bildunterschriften wie „Womit geht das?“ Wort für Wort übersetzt (eine Frage wie vom Amt), Fürwörter mit dem Geschlecht des deutschen oder englischen Worts, derselbe Spielname in Menü und Suchtext verschieden, und Tapsi als Junge, obwohl Tapsi keins von beiden ist. Daraus sind Regeln je Sprache geworden: src/content/texts/TRANSLATION-RULES.md, was eine Maschine sehen kann prüft wording.test.ts.",
    "Deutsch (85 verbessert): wenige, meist kleine Fehler. „Bär ist langweilig“ hieß, der Bär langweile andere – jetzt „dem Bären ist langweilig“; „das Kind tippt ab“ meint eine Schreibmaschine – jetzt „hakt ab“; dazu „Tipp“ für einen Fingertipp, falsche Fälle und Getrenntschreibungen.",
    "Englisch (361): der Sinn stimmt, aber britische und amerikanische Wörter standen durcheinander (cot und crib, nappy und diaper), und manches war deutsch gedacht: „Throw out the cuddly toy“ heißt wegwerfen, gemeint ist aus dem Bett werfen. Die Robbe rief „Ow, ow!“ (Aua) statt „Arf, arf!“.",
    "Chinesisch (137): sehr gut. Steif waren Gefühle („这很难“ statt „这真不容易“) und überflüssige Fürwörter; bei einer Aufnahme klingt „锅开着呢“ nach einem kochenden statt einem offenen Topf, bei einer anderen ist das Abschiedsfest das Wort für eine Trauerfeier.",
    "Hindi (203): gut, aber einzelne falsche Dinge: die Gießkanne hieß „झारा“ (Schaumlöffel), der Biber „ऊदबिलाव“ (Otter), und eine Frage hieß „Wen wird er ärgern?“ statt „Was wird er spielen?“. Einzahl und höfliche Mehrzahl gingen durcheinander, Anführungszeichen waren teils deutsche.",
    "Spanisch (149): sehr gut. Ein Satz sagte das Gegenteil („Decir que no está bien“ kann heißen: Nein sagen, dass es nicht gut ist) – jetzt „Está bien decir que no.“; Wörter, die nur ein Land kennt, wurden durch überall verstandene ersetzt.",
    "Arabisch (435, davon 219 nur die fehlende Endung ً bei Wörtern wie „شكرًا“): 47-mal stand das steife „بماذا يتم ذلك؟“ unter einem Bild, der Bauarbeiter „eröffnete“ die Straße statt sie aufzugraben, und eine Aufnahme ruft den Hund mit „يا كلب“ – auf Arabisch ein Schimpfwort. Die wichtigste neue Aufnahme der Liste.",
    "Russisch (134): sehr gut. Am häufigsten war Tapsi ein Junge (сам, большой, он), auch in fünfzehn Aufnahmen; außerdem sagt „подуй глубоко“ (puste tief), was es nicht gibt – man atmet tief ein und pustet dann.",
    "Suchtexte gegen die Wirklichkeit: 16 Stellen versprachen etwas, das es so nicht gibt, oder verschwiegen etwas. Verbessert in allen Sprachen: Pokale stehen auf Brettern, nicht auf Sockeln; die Ruhe-, Trost- und Wiedergutmachen-Blätter unter „Sprüche & Karten“ stehen erst im Text, wenn ihre drei Bilder gemacht sind; die Feuerwehr-Rettung von Tapsi fehlte; der Timer hat keinen Zug mehr; das Töpfchen-Lied und die vorlesende Stimme der Geschichten waren nirgends erwähnt.",
    "Im Code gefunden: Auf Arabisch standen die Zahlen 1 und 2 falsch vor Stunden und Minuten („2 دقيقة“ statt „دقيقتان“), im Timer und im Countdown des Zeitplans. Verbessert und mit einem Test versehen.",
    "Offen, weil es Geschmack oder eine Entscheidung ist: Kindergarten oder Kita (Deutsch), kindergarten oder daycare (Englisch in Gefühle, 20 Aufnahmen – nur alle oder keine), 托儿所 oder 幼儿园 (Chinesisch), الروضة oder الحضانة (Arabisch), die arabische Zeile „البكاء لا بأس به“, die auch im Mutmach-Lied gesungen wird, „el zorrito Tapsi“ (rund 40-mal männlich, aber Spanisch hat keine andere kurze Form), und im Hindi ein Bär mit weiblichen Verben.",
  ],
  topics: [],
  games: [],
  excluded: [
    {
      title: "Aufgenommene Zeilen gleich mit verbessern",
      why: "Text und Stimme gingen auseinander, und jede neue Aufnahme kostet Credits. Sie warten auf die Entscheidung des Nutzers (A-74).",
    },
    {
      title: "Die „Geschichten aus dem Alltag“",
      why: "Sie wurden am selben Tag in einer anderen Sitzung länger geschrieben; was dort beim Vergleichen auffiel, ging als Notiz an diese Sitzung.",
    },
  ],
  ideas: ["A-74"],
  sources: [],
  recordings: TEXT_CHECK_RECORDINGS,
};
