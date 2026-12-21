import type { PageSeo, SeoTranslation } from "./seo";

// The search engine texts in German, for the pages under /de/ (see seo.ts), by German address. Written German first
// (the older texts were) and the base the other languages' seo.<id>.ts were translated from. Since English has the
// plain addresses (ROOT_LANGUAGE) German is a translation like the others: imported only by texts-de.ts, seoPages.ts
// (the build's and the tests' list of pages) and the tests, never by the start's code – kept there, they were 200 KB of
// the service worker's start that every first visit downloaded, for the few who read German (December 2026). Only
// types come from seo.ts, so the German chunk shares no code with the start. No `@/` imports here: the build reads it.

/** What every page says about the whole site, after its own text. */
export const SITE_PROMISE =
  "Kostenlos, ohne Werbung, ohne Anmeldung, funktioniert offline, in sieben Sprachen. Mit Touch oder Tastatur, am besten zusammen mit einem Erwachsenen.";

const scene = (id: string, title: string, things: string, more: string): PageSeo => ({
  path: `/bilder/${id}/`,
  title: `Wimmelbild ${title} für Kleinkinder`,
  description: `Wimmelbild ${title} zum Antippen: ${things} bewegen sich und machen Geräusche. Für Kleinkinder, kostenlos und ohne Werbung.`,
  text: `Ein lebendiges Wimmelbild: ${things} – jedes Antippen bringt etwas zum Leben, mit Geräusch und Bewegung. ${more} Neben dem freien Entdecken lässt sich das Bild ausmalen, absuchen, mit Fragen erkunden, beim Geräusch-Rätsel am Klang erraten und mit der Taschenlampe im Dunkeln entdecken – oder man malt Straßen, auf denen Auto, Traktor oder Dampflok durchs Bild fahren.`,
});

/** The texts of every page: home, categories, games, scenes – also of games still being built, ready for when they are out. */
export const SEO_TEXTS: PageSeo[] = [
  {
    path: "/",
    title: "Kleinkind-Spiele & Alltagshelfer – kostenlos",
    description:
      "Lernspiele & Alltagshelfer für Kleinkinder: Wimmelbilder, Gefühle, Buchstaben, Timer, Zähneputzen, Töpfchen, Belohnungstafel, Abstillen, Haarewaschen.",
    text: "Little Steps to Grow ist ein Regal voller Bilderbücher zum Spielen, für Groß und Klein zusammen: Jedes Antippen und jede Taste macht sofort etwas, es gibt kein Falsch und nichts zu lesen. In den Büchern warten Wimmelbilder, Bewegungsabenteuer, Kettenreaktionen und kleine Abenteuer, Gefühle, Buchstaben und Zahlen, Zuordnen und Erkennen. Und weil der Tag mit einem kleinen Kind seine eigenen kleinen Hürden hat, stehen gleich daneben unsere Alltagshelfer: ein Timer, der die Zeit in Bildern zeigt, Zähneputzen mit Lied, das Töpfchen-Spiel, eine Belohnungstafel, ein Tagesplan in Bildern und ein Countdown „Wie oft noch schlafen?“ – am Tablet oder zum Ausdrucken – und Vorlesegeschichten in Kapiteln fürs Abstillen, vom Fläschchen zum Becher, für den Abschied vom Schnuller mit der Schnullerfee, für den Start in der Kita, fürs Haarewaschen und für den Umzug ins große Bett, eine ruhige Gutenachtgeschichte mit Klappen, dazu kurze Alltagsgeschichten über einen Pieks beim Arzt, Angst im Dunkeln, Wut oder den Kindersitz. Wer ein Spiel oder eine Geschichte zu Ende spielt, bekommt dafür einen eigenen kleinen Pokal, und alle Pokale stehen auf Brettern in einem kleinen Pokalzimmer gleich neben dem Regal. Und für die Allerkleinsten, die einfach drauflostippen wollen, steht ein buntes Plakat vom Tippzauber im Regal: Jede Taste und jedes Antippen bringt sofort etwas Buntes mit Ton.",
  },
  {
    path: "/spiele/lebendige-welten/",
    title: "Wimmelbilder und Geschichten für Kleinkinder",
    description:
      "Lebendige Wimmelbilder, Bewegungsspiele, Kettenreaktionen und kleine Abenteuer, die auf jedes Antippen antworten. Für Kleinkinder, ohne Werbung.",
    text: "Bilder und Geschichten, die auf jedes Antippen antworten: über zwanzig Lebendige Bilder, Bewegungsabenteuer zum Mitmachen mit dem Fuchs Tapsi, zweiundzwanzig Kettenreaktionen und Kugelbahnen, und Kleine Abenteuer mit dem Aufzug, auf Wegen und in kleinen Filmen – mit der Feuerwehr, beim Bäcker, mit einem Brief für Oma oder im eigenen Garten. Vier Spiele stehen in diesem Buch, mal ruhig, mal lebhaft. In den Wimmelbildern, von der Baustelle bis zum Weltall, tippt das Kind an, was es entdeckt, malt aus, sucht oder leuchtet mit der Taschenlampe durchs Dunkle. Bei der Kettenreaktion genügt ein Tippen, und Kugeln rollen über Holz, Schnee und Wasser, oder eine Maschine in der Küche, im Garten oder im Zirkus stößt ein Ding nach dem anderen an. Die kleinen Abenteuer dauern nur ein paar Minuten, und unterwegs entscheidet das Kind mit. Und wenn die Beine zappeln, geht es mit Tapsi auf die Schatzinsel, auf die Wolkenreise oder zur Feuerwehr – hüpfen, ducken und strecken vor dem Bildschirm. Wer eine Bahn oder eine Geschichte zu Ende spielt, bekommt dafür einen kleinen Pokal.",
  },
  {
    path: "/spiele/gefuehle/",
    title: "Gefühle-Spiele für Kleinkinder",
    description:
      "Alltagssituationen mit dem kleinen Bären, Wie geht's dir? und Was ist passiert? – das Kind zeigt sein Gefühl, wie doll es ist, was hilft und warum.",
    text: "Ein Bilderbuch über Gefühle, darin „Du wählst“ mit drei Spielen, in denen das Kind die Antwort wählt: In den Alltagssituationen („Wie verhalten?“) erlebt der kleine Bär Tag für Tag, was Kinder kennen – Wut, Traurigkeit, Angst und Freude –, und das Kind wählt, was ihm hilft. Bei „Wie geht's dir?“ zeigt das Kind sein eigenes Gefühl und wie doll es ist, und bei „Was brauche ich?“, was ihm jetzt guttut. Bei „Was ist passiert?“ weint, lacht oder erschrickt der kleine Bär, und das Kind tippt unter zwei Bildern an, was passiert ist. Dazu „Sprüche & Karten“: „Mutmach-Sätze“ als Lied und Poster, Karten, Gefühlsposter und Ausmalbilder zum Ausdrucken. Und eine Zeile führt direkt ins Buch „Geschichten aus dem Alltag“: kurze Bildergeschichten zum Vorlesen über Alltagsnöte und die Gefühle, die dazugehören.",
  },
  {
    path: "/spiele/buchstaben-zahlen/",
    title: "Buchstaben und Zahlen lernen – Tastatur-Spiele",
    description:
      "Frei tippen, Zählen, Mitmachen und Wörter tippen: Jede Taste zeigt ihren Buchstaben mit Bild und Stimme, Zahlen kommen zum Zählen und Hüpfen.",
    text: "Sechs Spiele auf der Tastatur oder dem Bildschirm: Frei tippen mit Buchstabe, Bild und Wort, Zählen mit Zahlen und Dingen, der Zähl-Turm, an dem ein Haus Klotz für Klotz wächst, Zehnerreihe auf Zehnerreihe, bis hundert, Mitmachen, bei dem ein Fuchs- oder Bärenkind jede Zahl hüpft, klatscht oder stampft, Wörter tippen mit ersten Wörtern, Farben, Tu-Wörtern und „Wo ist das B?“ und „Wo ist das kleine b?“, bei dem ein großer Buchstabe unter drei kleinen sein Kind sucht.",
  },
  {
    path: "/spiele/zuordnen/",
    title: "Zuordnen lernen – Spiele für Kleinkinder",
    description:
      "Was gehört zum Tier, was gehört zusammen, welcher Schatten passt, welche Socken sind gleich? Erste Zuordnungsspiele für Kleinkinder, ohne Werbung.",
    text: "Vier erste Zuordnungsspiele: Bei „Was gehört zum Tier?“ bekommt das Tier sein Futter und sein Zuhause, bei „Was gehört zusammen?“ finden Zahnbürste und Zahnpasta oder die Feuerwehr und ihr Schlauch zueinander, bei „Erkennen“ sucht das Kind Schatten und Tiere im Busch, und bei „Socken-Paare“ hängen gleiche Socken an die Leine. Antippen oder hinziehen, ohne Fehler – und jedes Spiel wird von selbst leichter oder schwerer.",
  },
  {
    path: "/bilder/",
    title: "Lebendige Wimmelbilder zum Antippen für Kinder",
    description: "Über 20 Wimmelbilder für Kleinkinder: Baustelle, Bauernhof, Zoo, Feuerwache und mehr. Alles bewegt sich und macht Geräusche – ohne Werbung.",
    text: "Wimmelbilder, die lebendig werden: Bagger baggern, Kühe muhen, das Feuerwehrauto fährt los. Über zwanzig Bilder für Kleinkinder liegen in diesem Buch – Baustelle, Bauernhof, Zoo und Feuerwache, Vertrautes wie Küche, Badezimmer, Supermarkt, Kita und Kinderarzt, Fernes wie Weltall, Unterwasser und Dinotal, dazu Winter, Herbst, Ostern und ein Gute-Nacht-Bild für den Abend. Über den Bildern wählen wir, wie gespielt wird. Beim „Freien Entdecken“ antwortet alles, was das Kind antippt, mit Bewegung und Geräusch, hinter mancher Tür schaut eine Überraschung hervor, und ist alles entdeckt, wird das Licht abendlich warm und alles Gefundene verbeugt sich nacheinander. Beim „Ausmalen“ bekommt das graue Bild Tupfer für Tupfer seine Farben zurück, bei „Suchen“ zeigt eine Blase, was gefunden werden will, und bei „Fragen“ geht es darum, was rot ist, was fliegen kann oder Räder hat. Bei „Geräusche“ ist nur ein Geräusch zu hören – ein Hund bellt, ein Bagger brummt –, und das Kind sucht, wer das war. Mit der „Taschenlampe“ leuchtet das Kind durch das dunkle Bild, und bei „Straßen“ malt es mit dem Finger einen Weg, auf dem Auto, Traktor oder Dampflok losfahren. Ab und zu fährt ein Fahrzeug sogar hinüber ins nächste Bild.",
  },
  {
    path: "/abenteuer/",
    title: "Bewegungsspiele für Kleinkinder drinnen",
    description: "Bewegungsabenteuer zum Mitmachen: Der Fuchs Tapsi zeigt Hüpfen, Strecken und Ducken, das Kind macht vor dem Bildschirm mit. Ohne Werbung.",
    text: "Bewegungsgeschichten für drinnen, auf der Schatzinsel, auf einer Reise mit der kleinen Wolke oder bei der Feuerwehr: Tapsi springt, duckt sich und streckt sich, das Kind macht mit, und die Welt antwortet. Ohne Lesen, Tapsi sagt alles. Die Schatzinsel gibt es in drei Längen, kurz, normal und lang, von dreieinhalb bis siebeneinhalb Minuten: Unter jeder Geschichte steht auf einem kleinen Zettel, wie viele Bewegungsstationen sie hat und wie viele Minuten sie ungefähr dauert, und ein Tippen darauf startet sie. In der langen winkt der Fuchs seinem Papagei, wirft die Angel aus, paddelt auf einer Schildkröte zum Strand, stampft, hüpft, trommelt, dreht an einer Kurbel und zieht am Seil, bis der Schlüssel die Schatztruhe öffnet und die Goldmünzen durch die Luft fliegen, und zum Schluss rudert er mit einem Paddel von der Insel weg; in den kürzeren steht die Truhe schon nach den Kokosnüssen der Affen mitten im Weg, und Tapsi wirft das Gold gleich hoch. Auf der Wolkenreise, etwa drei Minuten, flattert er mit den Armen, damit die Wolke steigt, duckt sich unter kleinen Flugzeugen, tippt Luftballons an, lehnt sich in die Kurven, schiebt die Regenwolke weg und malt mit großen Armbögen einen Regenbogen. Bei der Feuerwehr, knapp drei Minuten, läutet er die Glocke, duckt sich unter Wäscheleinen, pumpt Wasser, spritzt mit dem Schlauch und fängt die Kätzchen vom Dach auf. Jede Bewegung macht Tapsi erst vor, eine dunkle Tanzfigur zeigt sie mit, und dann ist das Kind dran – eine Kamera braucht es dafür nicht. Ein Tippen aufs Bild macht Pause, und klein in der Ecke sehen wir Große, wie lange die Geschichte noch dauert.",
  },
  {
    path: "/du-waehlst/",
    title: "Du wählst – Gefühle-Spiele für Kleinkinder",
    description:
      "Wie verhalten, was ist passiert, wie geht's dir? Drei Gefühle-Spiele mit dem kleinen Bären, in denen das Kind die Antwort wählt. Ohne Werbung.",
    text: "Drei Spiele aus dem Buch „Gefühle“, in denen das Kind die Antwort wählt, jedes mit dem kleinen Bären. Bei „Wie verhalten?“ erlebt der Bär Alltagssituationen vom Morgen bis zum Abend – er ist wütend, traurig, hat Angst oder freut sich –, und das Kind wählt zwischen zwei Ideen, was ihm hilft. Bei „Was ist passiert?“ weint, lacht oder erschrickt der kleine Bär, und das Kind tippt unter zwei Bildern an, was kurz davor passiert ist. Bei „Wie geht's dir?“ zeigt das Kind sein eigenes Gefühl, wie doll es gerade ist und was ihm jetzt guttut. Jede Karte zeigt ein Bild aus ihrem Spiel, und ein Tippen schlägt es auf. Ein Anfang, um mit Kleinkindern über Gefühle zu sprechen.",
  },
  {
    path: "/gefuehle/",
    title: "Gefühle erklärt – Alltagssituationen für Kleinkinder",
    description:
      "Wütend, traurig, ängstlich, fröhlich: Der kleine Bär erlebt Alltagssituationen zu Hause und in der Kita, und das Kind wählt, was hilft. Ohne Werbung.",
    text: "Kleine Geschichten vom Bären, erzählt als Tage vom Morgen bis zum Abend: Er ist wütend, traurig, hat Angst oder freut sich, und das Kind wählt zwischen zwei Ideen, was hilft. Die Szenen gibt es auch nach Gefühlen geordnet. Unter den Bildern steht der ganze Text: Wer die Geschichte lieber selbst erzählt oder vorliest, schaltet die Stimme mit einem Tippen aus. Für Gespräche über Gefühle mit Kleinkindern.",
  },
  {
    path: "/wie-gehts-dir/",
    title: "Wie geht's dir? Gefühle zeigen für Kleinkinder",
    description: "Fröhlich, stolz, müde oder wütend: Das Kind tippt auf das Bild, das zu seinem Gefühl passt, und zeigt, wie doll es gerade ist. Ohne Werbung.",
    text: "Acht Gefühle in zwei Gruppen, die angenehmen und die unangenehmen, jedes mit dem kleinen Bären in einem Moment, den Kinder kennen. Das Kind tippt auf sein Gefühl, dann zeigen drei Bilder dasselbe Gefühl ein bisschen, schon ziemlich und ganz doll, und das Kind wählt, wie doll es gerade ist. Auf der Startseite steht auch „Was brauche ich?“: Dort zeigt das Kind mit einem Bild, was ihm jetzt guttut – in den Arm nehmen, allein sein, toben, trinken, essen, ausruhen, aufs Töpfchen, warm anziehen, ein Pflaster oder frische Luft. Ein Anfang für Gespräche über Gefühle.",
  },
  {
    path: "/was-ist-passiert/",
    title: "Was ist passiert? Gefühle verstehen für Kleinkinder",
    description: "Der kleine Bär weint, lacht oder erschrickt, und das Kind tippt an, was passiert ist: Der Luftballon fliegt weg, Oma kommt. Ohne Werbung.",
    text: "Dreißig kleine Szenen mit dem kleinen Bären: Er ist traurig, wütend, hat Angst, freut sich, ist stolz oder findet etwas eklig. Zwei Bilder zeigen, was kurz davor passiert sein könnte – sein Eis fällt herunter, der Waschbär nimmt ihm die Schaufel weg, Papa kitzelt ihn –, und das Kind tippt das Bild an, das passt. Darunter lesen Erwachsene, was sie das Kind fragen können und warum der Bär sich so fühlt. So sieht das Kind, dass Gefühle einen Grund haben – ein Anfang, um mit Kleinkindern über das Warum zu sprechen.",
  },
  {
    path: "/mutmach-saetze/",
    title: "Mutmach-Sätze für Kinder – Poster zum Ausdrucken",
    description:
      "Zehn liebevolle Sätze, die Kinder stärken, mit Bildern der Fuchs- und Bärenfamilie und einem Lied – als Poster für die Wand zum Ausdrucken, in A4 oder A3.",
    text: "Zehn kurze Sätze, die ein Kind im Alltag immer wieder hören darf: „Ich hab dich lieb – so wie du bist.“, „Weinen ist okay. Ich bin bei dir.“, „Wütend sein ist okay. Hauen nicht.“, „Fehler sind okay. Wir lernen dabei.“ oder „Wir sind ein Team.“ Zu jedem Satz gehört ein kleines gemaltes Bild der Fuchs- und der Bärenfamilie, in dem genau das passiert – ein Kind traut sich mit Papas Hand ins Wasser, ein Turm fällt um und wird neu gebaut. Ganz oben auf „Sprüche & Karten“ öffnen drei Karten sie. „Als Lied“ singt sofort das Mutmach-Lied „Komm in den Arm“, und die Bilder wechseln mit seinen Strophen: der umgefallene Turm, der Zeh im kalten Wasser, die Tränen – dazwischen der Kehrvers „Ich hab dich lieb, so wie du bist“ zum Mitsingen; danach tippt das Kind ein Bild an, sieht es groß und hört den Satz. „Zum Vorlesen“ zeigt die Bilder eins nach dem anderen zum gemeinsamen Vorlesen; ein Schalter unten rechts wechselt jederzeit zwischen Lied und Vorlesen, und eine Leiste am Rand zeigt wie bei „Zähne putzen“, wie viele Bilder oder wie viel vom Lied noch kommen. „Als Poster“ zeigt das Blatt für die Wand genau so, wie es gedruckt wird, darüber A4 oder A3 und das Druckzeichen – einmal tippen, und es kommt aus dem Drucker.",
  },
  {
    path: "/zum-ausdrucken/",
    title: "Sprüche & Karten: Mutmach-Karten und Gefühle-Poster",
    description: "Mutmach-Karten, ein Gefühle-Poster und -Rad, Ausmalbilder und der Kita-Tag als Bilderstreifen – mit Fuchs und Bär, A4 zum Ausdrucken.",
    text: "Ganz oben stehen die zehn Mutmach-Sätze wie „Ich hab dich lieb – so wie du bist.“: als Lied, zu dem die Bilder mitblättern, oder als Poster für die Wand. Darunter Blätter für zu Hause und die Kita, jedes mit Bildern der Fuchs- und der Bärenfamilie. Sechsunddreißig Mutmach-Karten zum Ausschneiden, nach Themen gefärbt, jede mit einer kleinen Zeile, wann der Satz passt – dazu ein Etikett für das Mutmach-Glas, aus dem jeden Morgen eine Karte gezogen wird. Ich-Sätze wie „Ich kann um Hilfe bitten.“, ein Gefühle-Poster mit acht Gefühlen und woran man sie merkt, ein Gefühlsrad zum Drehen, Gesichter zum Ausmalen und der kleine Bär, um zu zeigen, wo im Körper ein Gefühl sitzt. Ruhe-Karten mit Pusten, Kuscheln, Toben, Zählen bis drei oder dem Glitzerglas und ein Schild für die Kuschelecke, Bildkarten, wie man einen Freund tröstet, die vier Schritte, sich nach einem Streit wieder zu vertragen, und eine Karte „Ich bin als Nächstes dran!“ fürs Abwechseln. Dazu ein Kita-Tag als Bilderstreifen, mit Abschiedsritual und einem Herz für die Tasche. Eine Seite für Eltern erklärt, warum diese Sätze so gewählt sind. Auf dem Bildschirm stehen alle Blätter untereinander, genau so, wie sie gedruckt werden, und jedes druckt mit einem Tippen.",
  },
  {
    path: "/alltagsgeschichten/",
    title: "Alltagsgeschichten – Impfen, Dunkelheit, Wut und mehr",
    description:
      "Kurze Bildergeschichten zum Vorlesen für Alltagsnöte: ein Pieks beim Arzt, Angst im Dunkeln, Wut, ein Umzug, das Krankenhaus, Gewitter und vieles mehr.",
    text: "Kurze Geschichten mit Bildern über kleine Nöte im Alltag, Seite für Seite, der Text unter jedem Bild zum gemeinsamen Vorlesen. In jeder macht ein Fuchs- oder Bärenkind selbst einen kleinen Schritt, und ein Erwachsener hilft daneben. Der kleine Bär Bruno wird geimpft: Mama Bär sagt ihm ehrlich, dass es kurz piekst, im Wartezimmer üben sie das Pusten wie bei einer Kerze, Bruno ruft „Aua!“ und weint auf ihrem Schoß, sucht sich sein Pflaster mit Sternen selbst aus und impft zu Hause seinen Teddy. Der kleine Fuchs Tapsi ist krank: Mama sagt, was als Nächstes kommt, und wo es eine Wahl gibt, wählt Tapsi – Löffel oder kleine Spritze, roter oder blauer Becher – und gibt dem Kuschelhasen auch Spiel-Tropfen. Bevor Mama am Abend ausgeht, kommt Lena, die Babysitterin, erst einmal zum Spielen. Mama sagt, dass Tapsi traurig ist, verabschiedet sich so wie immer – ein Kuss auf die Nase, eine Umarmung, Winken am Fenster –, verspricht, heimzukommen, wenn Tapsi schläft, und am Morgen ist sie da. Nachts erschreckt ein großer Schatten an der Wand Tapsi: Papa kommt sofort, nimmt den Schreck ernst und gibt Tapsi die Taschenlampe – es ist nur der Bademantel –, und dann machen die beiden Schattentiere. Als Brunos Turm umfällt, ist er so wütend, dass er stampft und schreit. Mama setzt sich neben ihn und sagt nur „Du bist wütend“, hält seine Pfote, als er einen Klotz werfen will, lässt ihn auf einem Kissen stampfen, sie pusten die Wut zusammen weg und bauen den Turm neu. Und am Auto wird Bruno ganz steif vor dem Kindersitz: Papa Bär sagt, was Bruno fühlt, und lässt ihn wählen, wie er einsteigt – ob angeschnallt wird, ist dabei nie die Frage. Geschichten, die Eltern zeigen, wie ein Pieks, Medizin, ein Abschied, Angst im Dunkeln, ein Wutanfall und ein „Nein!“ am Kindersitz ohne Streit gelingen können. Weitere Geschichten gehen genauso Schritt für Schritt durch einen Umzug, eine Operation im Krankenhaus, ein aufgeschürftes Knie, einen bösen Traum, ein Gewitter und das Knallen an Silvester, den ersten Flug, das Schwimmbad, einen großen Hund, Onkel Bärs Besuch mit tiefer Stimme, Omas volles Geburtstagsfest, ein Geschenk, das man schwer hergibt, Abwechseln an der Schaukel, nicht hauen, Stopp heißt Stopp, Wiedergutmachen nach einem Streit, einen Freund trösten, sich allein anziehen, etwas Neues probieren, Krallen schneiden, Papa, der verreist, schlechte Laune nach dem Mittagsschlaf, den verschwundenen Kuschelhasen, den Abschied vom Spielplatz, erst einmal zuschauen, den Abschied von der Tagesmutter vor der Kita und eine Kita-Gruppe, in der alle verschieden sind. Zwei längere Geschichten mit rund dreißig Seiten, für einen Teil an jedem Abend, begleiten eine große Veränderung: Bruno wird großer Bruder – Mama Bärs wachsender Bauch, eine Nacht mit Oma, die kleine Juna, die viel weint, seine eigene Wut und ihr erstes Lächeln für ihn –, und Tapsi geht zum ersten Mal zur Zahnärztin, nachdem Tapsi zu Hause mit Papa und dem Kuschelhasen geübt hat: Eine erhobene Pfote heißt kurze Pause, das Holzkrokodil im Wartezimmer zeigt seine Zähne, und der große Stuhl fährt nach oben. Jede Karte zeigt, wie viele Seiten ihre Geschichte hat, und unter jedem Bild steht, auf welcher Seite man gerade ist und wie viele noch kommen. Nach der letzten Seite sagen ein paar Worte für Eltern, was in der Geschichte steckt und was hilft, mit den Quellen, aus denen sie stammen.",
  },
  {
    path: "/alltagsgeschichten/krank/",
    title: "Tapsi ist krank – Geschichte zu Fieber und Medizin",
    description: "Bildergeschichte zum Vorlesen: Tapsi hat Fieber, wählt für die Medizin Löffel oder kleine Spritze und zählt bei den Nasentropfen selbst mit.",
    text: "Tapsi ist heiß und müde und will nur mit dem Kuschelhasen auf dem Sofa liegen. Mama fühlt Tapsis Stirn und sagt ruhig, was jetzt kommt: Das Thermometer kommt unter den Arm, Tapsi drückt den Hasen und hält still, und zusammen zählen sie, bis es piept. Fieber – der Körper kämpft gegen die Erkältung. Die Medizin muss sein, aber wo es eine Wahl gibt, wählt Tapsi: den Löffel oder die kleine Spritze, danach den roten oder den blauen Becher für einen großen Schluck Wasser. Bei den Nasentropfen zählt Tapsi selbst „eins, zwei, drei“, und gleich darauf bekommt auch der Hase Spiel-Tropfen. Am Abend liest Papa im Bett vor, Tapsi kuschelt sich ein und ruht sich aus, und am nächsten Morgen wacht Tapsi kühl und hungrig auf und will spielen. Wer ein Kleinkind hat, das sich gegen Fiebermessen, Medizin oder Nasentropfen wehrt, findet hier, was oft hilft: ehrlich und kurz sagen, was kommt, eine kleine Wahl lassen, wo es eine gibt, mit dem Kuscheltier vorspielen – und nie mit der Medizin drohen. Elf Seiten in fünf kurzen Abschnitten, mit einem Satz unter jedem Bild zum gemeinsamen Vorlesen.",
  },
  {
    path: "/alltagsgeschichten/pieks/",
    title: "Der kleine Pieks – Kleinkind aufs Impfen vorbereiten",
    description:
      "Bruno, der kleine Bär, wird geimpft: Mama sagt ehrlich, dass es kurz piekst, sie üben Pusten wie bei einer Kerze, und Teddy bekommt danach auch ein Pflaster.",
    text: "Heute wird Bruno, der kleine Bär, geimpft, und Mama Bär sagt es ihm ehrlich: „Es piekst kurz. Ich halte dich.“ Bruno nimmt Teddy mit, damit er ihn festhalten kann. Im Wartezimmer sitzt er auf Mamas Schoß und schaut die Fische an, und Mama zeigt ihm, wie man pustet, so wie bei einer Kerze. Die Ärztin, selbst eine Bärin, sagt Hallo und erklärt, was sie macht: erst über den Arm wischen, dann kommt ein kleiner Pieks. Bruno sitzt auf Mamas Schoß, drückt Teddy und pustet kräftig. Pieks – „Aua!“, und Bruno weint. Mama hält ihn und sagt: „Das hat wehgetan. Ich bin da.“ Dann ist es vorbei, langsam hören die Tränen auf, und Bruno sucht sich sein Pflaster mit den gelben Sternen selbst aus. „Es hat gepiekst. Und ich hab gepustet!“ Zu Hause ist Bruno der Arzt und impft Teddy, der auch ein Pflaster bekommt. Die Geschichte zeigt, was Kindern vor einer Spritze oft hilft: ehrlich sagen, dass es kurz wehtut, statt „das tut nicht weh“, auf dem Schoß festhalten, ein Kuscheltier und das Pusten – und Weinen darf sein. Eine Nadel ist auf keinem Bild zu sehen, und die Geschichte passt genauso, wenn Blut abgenommen wird.",
  },
  {
    path: "/alltagsgeschichten/wiederkommen/",
    title: "Mama kommt wieder – wenn das Kind beim Abschied weint",
    description:
      "Tapsi lernt Lena, die Babysitterin, erst beim Spielen kennen. Abends verabschiedet sich Mama wie immer, und am Morgen weckt sie Tapsi, wie versprochen.",
    text: "Bevor Mama am Abend ausgeht, kommt Lena, die Babysitterin, erst einmal zum Spielen, und Mama bleibt dabei. Tapsi zeigt Lena die Bauklötze, und zusammen bauen sie einen Turm. Am Abend zieht Mama ihren Mantel an, Tapsi lässt die Ohren hängen und ruft: „Geh nicht!“ Mama kniet sich hin und sagt, was Tapsi fühlt: „Du bist traurig, dass ich gehe. Das ist in Ordnung.“ Dann kommt ihr Abschied, so wie immer: ein Kuss auf die Nase und eine große Umarmung. Mama legt Tapsi ihr rotes Halstuch um und verspricht: „Wenn du schläfst, komme ich nach Hause. Und am Morgen bin ich da.“ Tapsi winkt am Fenster. Das Halstuch riecht nach Mama, Tapsi isst mit Lena Brot und Gurke, hört im Bett eine Geschichte und schläft mit dem Halstuch ein. Am Morgen weckt Mama Tapsi – sie ist wiedergekommen, so wie sie es gesagt hat. Für Eltern, deren Kind weint, wenn sie gehen: nie heimlich verschwinden, die Babysitterin erst gemeinsam kennenlernen, ein kurzer Abschied, der immer gleich ist, die Rückkehr so sagen, wie ein Kind die Zeit versteht, und das Versprechen halten.",
  },
  {
    path: "/alltagsgeschichten/schatten/",
    title: "Wer wohnt im Schatten? – Kinder mit Angst im Dunkeln",
    description:
      "Nachts erschreckt ein großer Schatten an der Wand Tapsi. Papa nimmt die Angst ernst, mit der Taschenlampe schauen beide nach und machen dann Schattentiere.",
    text: "Papa sagt Gute Nacht und macht das große Licht aus, nur das kleine Nachtlicht leuchtet noch. Da sieht Tapsi einen großen dunklen Schatten an der Wand und ruft nach Papa. Papa kommt sofort, setzt sich aufs Bett und nimmt den Schreck ernst: „Du hast dich erschreckt. Zeig mal.“ Er lacht nicht und sagt nicht, dass da nichts ist, sondern schaut selbst an die Wand: „Komm, wir finden zusammen heraus, was das ist.“ Dann gibt er Tapsi die Taschenlampe, Tapsi schaltet sie ein – klick! – und leuchtet an die Wand: Es ist nur der Bademantel am Haken. Jetzt macht Tapsi selbst Schatten, einen Hasen mit langen Ohren und einen Vogel, der fliegt, und Papa einen großen Bären, über den Tapsi lacht. Schatten sind nur Licht und Dunkel. Das Nachtlicht bleibt an, der Kuschelhase hält neben dem Kissen Wache, Papa streichelt Tapsis Kopf, und Tapsi schläft ein. Angst im Dunkeln ist bei Kleinkindern häufig; die Geschichte zeigt, wie man sie ernst nimmt, dem Kind selbst das Licht in die Hand gibt und gemeinsam nachschaut, statt die Angst wegzureden.",
  },
  {
    path: "/alltagsgeschichten/wut/",
    title: "Wenn die Wut kommt – Bildergeschichte zum Wutanfall",
    description:
      "Brunos Turm fällt um, und er stampft und schreit vor Wut. Mama setzt sich daneben, benennt die Wut, hält die Grenze, und zusammen bauen sie den Turm neu.",
    text: "Bruno baut einen hohen Turm, Klotz auf Klotz, höher und höher – und krach, der Turm fällt um. Bruno ist so wütend, dass er mit den Füßen stampft und „Nein! Nein! Nein!“ ruft. Mama Bär schimpft nicht und redet nicht auf ihn ein: Sie setzt sich neben ihn auf den Boden und sagt nur: „Du bist wütend.“ Als Bruno einen Klotz werfen will, hält sie seine Pfote: „Nicht werfen. Stampfen darfst du.“ Also stampft Bruno auf das große Kissen, stampf, stampf, stampf. Dann pustet Mama langsam aus, Bruno pustet mit, und die Wut fliegt davon. Nach und nach wird Bruno leiser, seine Pfoten fühlen sich wieder weich an, er klettert auf Mamas Schoß, und sie kuscheln ganz lange. Zum Schluss bauen sie den Turm zusammen neu. Eine Geschichte vom Anfang der Wut bis zum Wiedergutsein, für Eltern, deren Kind schreit, wenn etwas nicht klappt oder es seinen Willen nicht bekommt: Ein Wutanfall ist Überforderung, kein Ungehorsam – daneben bleiben, das Gefühl benennen, die Grenze halten und etwas zeigen, das erlaubt ist, erst beruhigen und dann gemeinsam neu anfangen.",
  },
  {
    path: "/alltagsgeschichten/anschnallen/",
    title: "Klick! Anschnallen – Kind will nicht in den Autositz",
    description:
      "Bruno will nicht in den Kindersitz und macht sich steif. Papa Bär benennt sein Gefühl, lässt ihn wählen, wie er einsteigt, und Bruno macht selbst Klick.",
    text: "Heute fahren Bruno und Papa Bär zu Oma, und Bruno packt Teddy in den kleinen Rucksack. Papa sagt vorher Bescheid: „Noch ein Turm, dann gehen wir zum Auto.“ Am Auto macht sich Bruno trotzdem ganz steif: „Nein! Ich will spielen!“ Papa kniet sich hin und sagt, was er sieht: „Du willst lieber spielen. Das ist schwer.“ Dann fragt er, ob Bruno selbst einsteigen oder hineingehoben werden will. „Selbst!“ Bruno klettert in den Kindersitz, drückt das Schloss zusammen – klick! –, Papa zieht die Gurte fest und prüft sie, und Teddy bekommt einen Spielgurt. Unterwegs singen sie und zählen rote Autos; bei Oma macht Papa das Schloss auf, Bruno läuft in ihre Arme und erzählt stolz, dass er ganz allein eingestiegen ist. Für Eltern, deren Kleinkind sich gegen den Autositz wehrt: den Wechsel ankündigen und Zeit einplanen, das Gefühl benennen statt zu streiten, eine Wahl lassen, wo es eine gibt – und freundlich und fest bleiben, denn angeschnallt wird immer. Bei Bruno ist das nie die Frage, nur wie er hineinkommt.",
  },
  {
    path: "/alltagsgeschichten/geschwister/",
    title: "Ein Geschwisterchen kommt – Bilderbuch zum neuen Baby",
    description:
      "Lange Bildergeschichte zum Vorlesen: Mamas Bauch wird rund, Oma bleibt bei Bruno, Juna kommt zur Welt, und Bruno lernt zu sagen: „Jetzt ich!“",
    text: "In Mama Bärs Bauch wächst ein Baby, und für Bruno wird bald alles anders. Diese lange Bildergeschichte mit 31 Seiten geht mit einer Familie durch die ganze Zeit, Abschnitt für Abschnitt: die Neuigkeit auf dem Sofa, erst fallen die Blätter und dann kommt der Schnee, während Mamas Bauch runder wird, der erste Tritt unter Brunos Pfote, das Foto von Bruno als winzigem Baby. Er hilft Papa beim Bettchen und findet seinen alten gelben Strampler, und als er fragt, ob das Baby mit ihm Ball spielt, bekommt er eine ehrliche Antwort: noch nicht, zuerst trinkt es, schläft und weint. Dann geht es los. Oma bleibt bei Bruno, sie backen Brötchen, und beim Einschlafen fehlt ihm Mama. Im Krankenhaus nimmt sie zuallererst ihn in den Arm, und die kleine Juna hält seinen Finger ganz fest. Zu Hause kommen die schweren Wochen: warten, selbst wieder ein Baby sein wollen, und einmal ruft Bruno, sie sollen das Baby wieder wegbringen. Papa lässt ihn wütend sein, passt auf Juna auf und gibt ihm Worte für das, was er braucht: „Jetzt ich!“ Am Ende ist es Brunos Summen, das Juna beruhigt, und ihr allererstes Lächeln gilt ihm. Ihr könnt die Geschichte Abschnitt für Abschnitt lesen, während der Bauch wächst, zu den Seiten zurückblättern, nach denen euer Kind fragt, und sie wieder hervorholen, wenn das Baby da ist. Niemand muss darin der Große sein: Bruno darf groß und klein sein.",
  },
  {
    path: "/alltagsgeschichten/zahnarzt/",
    title: "Tapsi beim Zahnarzt – der erste Zahnarztbesuch",
    description:
      "Lange Bildergeschichte zum ersten Zahnarztbesuch mit Kleinkind: mit dem Hasen üben, der Stuhl fährt hoch, der winzige Spiegel und ein Mund wie ein Krokodil.",
    text: "Morgen geht das Fuchskind Tapsi mit Papa zur Zahnärztin. Diese lange Bildergeschichte mit 30 Seiten zeigt den Besuch Schritt für Schritt, damit ein Kind den echten schon kennt. Am Abend putzt und zählt Papa Tapsis Zähne und erzählt, was die Zahnärztin macht: Sie schaut mit einem winzigen Spiegel in den Mund und zählt. Dann spielen sie es auf dem Sofa durch. Der Hase hat gar keine Zähne, Mama macht den Mund weit auf, und Tapsi lernt ein Zeichen: Wer die Pfote hebt, bekommt sofort eine Pause. Im Wartezimmer sitzt ein großes Krokodil aus Holz mit weit offenem Maul. Tapsi versteckt sich hinter Papas Bein, und die Zahnärztin wartet einfach. Zuerst fährt der Hase auf dem großen Stuhl hoch und runter, dann werden Papas Zähne angeschaut, und dann sitzt Tapsi auf Papas Schoß. Der Spiegel ist ein bisschen kalt, der Mund bleibt erst einmal fest zu, und das ist in Ordnung – bis Tapsi an das Krokodil denkt. Die Zahnärztin zählt bis zwanzig, hört auf, als Tapsi die Pfote hebt, und pinselt etwas Klebriges auf die Zähne, das sie stark macht. Am Abend putzt Tapsi mit einer neuen gelben Zahnbürste. Spielt es zu Hause mit einem Kuscheltier und einem Teelöffel nach, wechselt euch als Zahnärztin ab und macht das Zeichen für die Pause aus – und erzählt in der Praxis davon, wenn ihr dort seid.",
  },
  {
    path: "/alltagsgeschichten/kinderarzt/",
    title: "Tapsi bei der Kinderärztin – Vorsorge mit Kleinkind",
    description:
      "Lange Bildergeschichte zur Vorsorge bei der Kinderärztin: die Waage, die Giraffe an der Wand, das kalte Stethoskop, die Ohren und ein Löwen-Aaah.",
    text: "Das Fuchskind Tapsi ist aus der Hose herausgewachsen, und morgen gehen Mama und Tapsi zur Vorsorge bei der Kinderärztin. Diese lange Bildergeschichte mit 32 Seiten zeigt den Besuch Schritt für Schritt, damit ein Kind ihn schon vor dem echten kennt. Zu Hause öffnet Papa einen Spiel-Arztkoffer, und sie spielen alles durch: Papas Herz trommelt, die kleine Lampe kitzelt im Ohr, und Tapsi brüllt wie ein Löwe. Dabei hat Tapsi auch eine eigene Idee: Erst der Hase! Im Wartezimmer zählen Mama und Tapsi die Fische, bis die Ärztin ruft. In Unterhemd und Unterhose steht Tapsi still auf der Waage und ganz gerade an der gemalten Giraffe, das Stethoskop ist kalt, zuerst wird der Hase abgehört, und dann hört Tapsi das ganz eigene Herz. Als die Ärztin die kleine Lampe für die Ohren nimmt, ist alles zu viel: Tapsi weint in Mamas Armen, und die Ärztin legt die Lampe weg und wartet. Auf Mamas Schoß hält Tapsi den Hasen hin – erst der Hase –, das Ohrenschauen fühlt sich kurz komisch an und ist dann vorbei, und ein Löwen-Aaah macht den Mund weit auf. Der kleine Gummihammer lässt ein Bein ganz von allein hochhüpfen, Tapsi baut einen Turm aus vier Klötzen, und am Ende gibt es einen Löwen-Aufkleber. Zu Hause spielt Tapsi Doktor. Spielt es mit einem Kuscheltier und einem Spiel-Arztkoffer nach, lasst das Kuscheltier zuerst dran sein und macht eine kleine Pause aus, wenn es zu viel wird.",
  },
  {
    path: "/alltagsgeschichten/windel/",
    title: "Tschüss, Windel! – Bildergeschichte zum Trockenwerden",
    description:
      "Lange Bildergeschichte zum Vorlesen übers Trockenwerden: ein grünes Töpfchen, die Raketenunterhose, Pfützen, eine Pause und der Bauch, der Bescheid sagt.",
    text: "Das Bärenkind Bruno merkt, dass seine Windel nass ist, und Papa zeigt ihm, wohin das Pipi geht: ins Klo, wusch, tschüss! Diese lange Bildergeschichte mit 30 Seiten erzählt das Trockenwerden so, wie viele Familien es erleben, mit allem Auf und Ab. Mama bringt ein grünes Töpfchen, und Bruno trägt es zuerst als Hut. Erst probiert Teddy es aus, dann Bruno, und am Anfang kommt nichts – das ist in Ordnung. Bruno sucht sich eine Unterhose mit kleinen Raketen aus, rennt herum und fühlt sich ganz leicht, und dann ist da eine Pfütze, die sie zusammen aufwischen. Dann kommen zu viele Pfützen: Bruno schreit, stampft und weint, und Papa sagt, dass Lernen Zeit braucht. Die Windel kommt für eine Weile wieder dran, die Blätter fallen, und das Töpfchen wartet in seiner Ecke. Eines Morgens will Bruno es noch einmal probieren. Er hört auf zu spielen, legt eine Pfote auf den Bauch und horcht – und rennt gerade noch rechtzeitig zum Töpfchen. Er kippt es selbst ins Klo, wäscht sich die Pfoten und klettert an manchen Tagen aufs große Klo. Auf dem Spielplatz hat Papa ein Reisetöpfchen dabei, eine Pfütze zu Hause wird jetzt einfach aufgewischt, und nachts trägt Bruno noch eine Windel. Lest die Geschichte zusammen, während euer Kind sich bereit macht, und ohne Eile: Auch eine Pause gehört zum Lernen.",
  },
  {
    path: "/alltagsgeschichten/krankenhaus/",
    title: "Bruno im Krankenhaus – Kind auf eine OP vorbereiten",
    description:
      "Bildergeschichte zum Vorlesen: Bruno kommt für eine kleine Ohren-OP ins Krankenhaus, pustet in die Narkosemaske, und Papa bleibt die ganze Zeit bei ihm.",
    text: "Der kleine Bär Bruno muss ins Krankenhaus, weil sein Ohr immer wieder wehtut und die Ärzte es in einer kleinen Operation gesund machen. Papa Bär erzählt es ihm vorher ehrlich und einfach und verspricht, die ganze Zeit bei ihm zu bleiben. Bruno packt seinen Rucksack selbst, und der Teddy kommt mit. Im Krankenhaus bekommt er ein weiches Armband und ein eigenes Bett, und Papa schläft gleich daneben. Vor der Operation zeigt Pfleger Theo ihm die Maske, und Bruno darf sie selbst halten und hineinpusten – sie riecht ein bisschen komisch. Papa hält seine Pfote, bis er einschläft, wartet mit dem Teddy und ist da, als Bruno aufwacht. Das Ohr tut noch ein bisschen weh, es gibt ein Eis, und zu Hause wickelt Bruno seinem Teddy selbst einen Verband ums Ohr. Die Geschichte bleibt ehrlich, ohne „das tut gar nicht weh“, und gibt dem Kind einen kleinen Schritt, den es selbst gehen kann. Am meisten hilft es, sie in den Tagen davor mehrmals zusammen anzuschauen, dabei zu fragen, was Bruno jetzt macht, und das Krankenhaus als einen Ort zu zeigen, an dem man gesund wird – nie als Strafe. Und wer kann, fragt im Krankenhaus, ob ein Elternteil als Begleitperson mit aufgenommen wird.",
  },
  {
    path: "/alltagsgeschichten/umzug/",
    title: "Wir ziehen um – Bilderbuch zum Umzug mit Kleinkind",
    description:
      "Vorlesegeschichte zum Umzug: Der kleine Bär Bruno packt seine eigene Kiste, sagt dem alten Zuhause Tschüss und findet im neuen Zimmer sein Bett wieder.",
    text: "Bei der Bärenfamilie stehen überall Kisten, denn sie ziehen um, und der kleine Bruno ist von Anfang an dabei. Papa Bär erklärt ihm, dass alle Sachen mitkommen, und Bruno bekommt eine Kiste ganz für sich: Er packt seinen Ball und sein Bilderbuch selbst ein und legt den Teddy zuletzt ganz oben drauf, damit er im neuen Zuhause als Erster wieder herauskommt. Beim Abschied ist Bruno traurig, und Mama sagt ehrlich, dass Abschied traurig ist und sie selbst auch ein bisschen traurig ist. Bruno winkt jedem Zimmer zu und schaut zu, wie seine Kiste und sein eigenes Bett in den großen Umzugswagen kommen. Das neue Zimmer ist leer und fremd, Papa sagt, dass sich alles Neue erst einmal so anfühlt, und Bruno packt zuerst seine eigene Kiste aus. Am Abend steht dasselbe Bett da, Mama singt dasselbe Abendlied wie immer, und am nächsten Tag entdecken sie zusammen einen Spielplatz in der neuen Straße. Ein Umzug ist für kleine Kinder ein großer Schritt. Es hilft ihnen, mitpacken zu dürfen, sich von den Räumen zu verabschieden und abends vieles so vorzufinden wie immer: dasselbe Kuscheltier, dasselbe Bett, dasselbe Lied. Lesen Sie die Geschichte vor dem Umzug ruhig ein paar Mal gemeinsam und fragen Sie, was Bruno gerade tut – dann erkennt Ihr Kind am großen Tag vieles wieder.",
  },
  {
    path: "/alltagsgeschichten/hauen/",
    title: "Stopp statt hauen – wenn das Kind andere Kinder haut",
    description: "Vorlesegeschichte mit Bildern: Tapsi haut im Sandkasten, Papa hält ruhig die Pfote, und Tapsi lernt, laut „Stopp! Meins!“ zu sagen.",
    text: "Auf dem Spielplatz baggert der kleine Fuchs Tapsi mit dem gelben Spielzeugbagger im Sand, bis Bruno, der kleine Bär, ihn sich schnappt. Tapsi wird so wütend, dass die Pfote schneller ist als jedes Wort: Tapsi haut, und Bruno weint. Papa schimpft nicht und haut auch nicht zurück. Er kniet sich hin, hält Tapsis Pfote ruhig fest und sagt nur: „Du warst wütend. Hauen tut weh.“ Als Tapsi Bruno weinen sieht, wird Tapsi selbst traurig und hilft, es wieder gut zu machen: pustet sanft auf Brunos Arm und hält Papas kühle Trinkflasche daran, ganz ohne erzwungenes „Entschuldigung“. Dann zeigt Papa, was statt der Pfote hilft – die Pfote ausstrecken und laut „Stopp! Meins!“ rufen. Als Bruno wieder nach dem Bagger greift, probiert Tapsi es aus, und Bruno hält an. Am Ende baggern die beiden zusammen einen Sandberg. Hauen und Beißen kommen bei Kleinkindern oft vor, weil die Worte noch fehlen. Die Geschichte zeigt, wie man ruhig die Hand hält, das Gefühl beim Namen nennt und Worte anbietet, und dass Wiedergutmachen einem Kind mehr hilft als Schimpfen und Scham.",
  },
  {
    path: "/alltagsgeschichten/abwechseln/",
    title: "Erst du, dann ich – wenn das Kind nicht teilen will",
    description: "Bilderbuch zum Vorlesen: Bruno und Tapsi wollen auf dieselbe Schaukel. Mit Oma zählen sie bis zehn und wechseln sich ab, ohne Wegnehmen.",
    text: "Auf dem Spielplatz gibt es nur eine Schaukel – und darauf sitzt schon Tapsi. Der kleine Bär Bruno will aber jetzt schaukeln, sofort, und die Tränen kommen. Oma kniet sich zu ihm, sagt, was sie sieht: „Du willst so gern schaukeln. Warten ist schwer.“ Dann schlägt sie etwas vor, das Bruno selbst in der Hand hat: Tapsi schaukelt, bis sie zusammen bis zehn gezählt haben, und dann ist Bruno dran. Bruno zählt an seinen Pfoten mit, schaukelt hoch hinauf, zählt danach selbst für Tapsi und gibt die Schaukel von sich aus zurück. Am Ende lachen beide. Wir haben diese Geschichte geschrieben, weil Teilen für kleine Kinder wirklich schwer ist: Was man gerade hat, herzugeben, fühlt sich an wie verlieren. Abwechseln gelingt viel eher, wenn klar ist, wann man selbst wieder dran ist, und das Zählen macht das Warten greifbar. Uns hilft es, keinem Kind etwas wegzunehmen, nur damit „geteilt“ wird, sondern das Gefühl beim Namen zu nennen und eine Reihenfolge zu finden, die für beide gilt. Am schönsten wirkt die Geschichte, wenn man sie ein paarmal zusammen liest und beim nächsten Mal auf dem Spielplatz einfach gemeinsam bis zehn zählt.",
  },
  {
    path: "/alltagsgeschichten/anziehen/",
    title: "Ich zieh mich an! – Anziehen und Wickeln ohne Streit",
    description:
      "Bildergeschichte zum Vorlesen: Bruno will lieber spielen, hält beim Wickeln die Windel selbst, wählt seinen Pulli und zieht die Socken selbst an.",
    text: "Bruno hat bei Oma Bär übernachtet, und über Nacht ist Schnee gefallen. Doch am Morgen will er lieber spielen als sich anziehen – das kennen viele Eltern nur zu gut. Oma schimpft nicht, sie sagt ihm einfach, was zuerst kommt und was danach: erst anziehen, dann raus in den Schnee. Beim Wickeln bekommt Bruno eine Aufgabe und hält die frische Windel selbst, bis Oma sie braucht. Dann steigt er in seine Latzhose, ein Bein, zwei Beine, und darf zwischen zwei Pullis wählen, dem grünen und dem orangen. Wenn der Kopf durch den Pulli muss, spielen die beiden Verstecken – wo ist Bruno? Da! Die Socken zieht er selbst an, Oma hilft nur ein wenig an der Ferse, und bei den Stiefeln entscheidet Bruno, welcher Fuß zuerst dran ist. Ein Blick in den Spiegel, die Mütze auf, und hinaus in den Schnee. Die Geschichte zeigt, was beim Anziehen und Wickeln oft hilft: zwei Dinge zur Wahl, nicht mehr, eine kleine Aufgabe für die Hände, ein Spiel aus dem, was schwerfällt, und Zeit, denn Selbermachen dauert. Am schönsten liest man sie mehrmals gemeinsam und fragt dabei, was Bruno jetzt macht.",
  },
  {
    path: "/alltagsgeschichten/probieren/",
    title: "Der Probier-Teller – wenn Kinder nichts Neues essen wollen",
    description:
      "Vorlesegeschichte mit Bildern: Bruno sagt „Bäh!“ zum Brokkoli, schaut, schnuppert und leckt daran – ganz ohne Druck, und Tage später beißt er ab.",
    text: "Heute liegt etwas Neues auf Brunos Teller: ein kleiner grüner Baum, Brokkoli. Bruno verzieht das Gesicht und sagt „Bäh!“, und Papa Bär antwortet nur: „Du musst ihn nicht essen.“ Also findet Bruno auf seine eigene Weise heraus, was das ist. Er schaut ihn ganz genau an, schnuppert daran, tippt mit einem Finger auf die hubbelige Krone und leckt schließlich ganz schnell einmal daran, bevor der Brokkoli wieder auf seinem kleinen Probier-Teller neben dem Essen liegt. Papa isst seinen eigenen Brokkoli mit Genuss, ohne ein Wort der Überredung. Ein paar Tage später gibt es wieder Brokkoli, und diesmal beißt Bruno ein winziges Stück ab und kaut und kaut. Als Papa fragt, ob er noch mehr möchte, sagt Bruno, dass es reicht – und das ist in Ordnung. Wir haben diese Geschichte geschrieben, weil so viele kleine Kinder alles Neue auf dem Teller ablehnen und Druck, Belohnungen oder Strafen es meist nur schwerer machen. Was hilft, ist, einem neuen Essen immer wieder zu begegnen, ohne es essen zu müssen: es sehen, riechen, anfassen, vielleicht einmal daran lecken. Wir Großen entscheiden, was auf den Tisch kommt, das Kind entscheidet, wie viel es davon isst. Ein kleiner Extrateller, auf den Probiertes zurück darf, macht das Probieren leichter. Lesen Sie die Geschichte ein paarmal zusammen und fragen Sie, was Bruno gerade mit dem Brokkoli macht – und beim nächsten Essen darf Ihr Kind einfach schauen und schnuppern.",
  },
  {
    path: "/alltagsgeschichten/gewitter/",
    title: "Bumm macht der Himmel – wenn das Kind Angst vor Gewitter hat",
    description:
      "Vorlesegeschichte: Tapsi erschrickt vor dem Donner, Mama sagt, es ist laut, aber sicher, zusammen zählen sie das Gewitter weg und bauen eine Deckenhöhle.",
    text: "Der kleine Fuchs Tapsi spielt auf dem Teppich, als der Himmel draußen dunkel und grau wird. Ein heller Blitz, dann ein lautes BUMM – Tapsi erschrickt und rennt zu Mama. Mama nimmt die Angst ernst und sagt es einfach und ehrlich: „Das ist sehr laut. Aber hier drinnen sind wir sicher.“ Auf Mamas Schoß hält Tapsi sich beide Ohren zu, und Mama erklärt, dass Donner das Geräusch ist, das der Blitz macht, und dass er nicht ins Haus kommen kann. Dann zählen die beiden zusammen, wie lange es vom Blitz bis zum Donner dauert, und als sie beim nächsten Mal bis sieben kommen, sagt Mama, dass das Gewitter weiterzieht. Mit der großen Decke bauen sie eine Höhle vom Sessel bis zum Sofa, kuscheln darin mit dem Kuschelhasen und hören dem Regen zu. Als der Donner leiser wird, schaut Tapsi hinaus – und über dem Garten steht ein Regenbogen. Viele kleine Kinder erschrecken vor lauten Geräuschen wie Donner, und sie brauchen uns, damit wir diese Angst ernst nehmen, statt sie wegzureden. Einfache, ehrliche Worte, ein warmer Schoß und etwas, das sie selbst tun können – die Ohren zuhalten, zählen, eine Höhle bauen – tragen sie hindurch. Lesen Sie die Geschichte an einem ruhigen Tag zusammen, dann weiß Ihr Kind beim nächsten Gewitter schon, was es tun kann.",
  },
  {
    path: "/alltagsgeschichten/fliegen/",
    title: "Wir fliegen! – Kleinkind auf den ersten Flug vorbereiten",
    description:
      "Vorlesegeschichte zum ersten Flug: Tapsi packt den eigenen Rucksack, wartet an der Kontrolle auf den Hasen, trinkt beim Start und sieht das Meer.",
    text: "Die Fuchsfamilie fliegt in den Urlaub, und der kleine Fuchs Tapsi packt ganz allein einen Rucksack: den Kuschelhasen, ein Buch und etwas zum Knabbern. Der Flughafen ist riesig und laut, darum hält Tapsi Papas Pfote ganz fest. An der Sicherheitskontrolle fahren Rucksack und Hase in einen kleinen Tunnel, und Tapsi wartet am anderen Ende, bis sie wieder herauskommen – und drückt den Hasen. Im Flugzeug sitzt Tapsi am Fenster und macht den Gurt zu, klick. Als das Flugzeug in den Himmel steigt, fühlen sich die Ohren komisch an und machen plopp, also gibt Mama Tapsi etwas zu trinken, und nach ein paar Schlucken und einem großen Gähnen geht es den Ohren besser. Aus dem Fenster sehen die Wolken aus wie weiche weiße Kissen. Am Abend ist das Urlaubsbett neu, aber der Hase ist da, und Mama singt dasselbe Gutenachtlied wie zu Hause; am Morgen geht es ans Meer. Ein erster Flug steckt für ein kleines Kind voller neuer Dinge: Gedränge, Lärm, Warten, ein fremdes Bett. Es hilft, die Schritte vorher zu erzählen, das Kind etwas Eigenes tragen zu lassen, beim Start und bei der Landung etwas zu trinken oder zu knabbern anzubieten und das Abendritual auch im Urlaub beizubehalten. Lesen Sie die Geschichte in den Tagen vor der Reise ein paarmal zusammen und fragen Sie, was Tapsi gerade macht – am Flughafen erkennt Ihr Kind dann vieles wieder.",
  },
  {
    path: "/alltagsgeschichten/schwimmbad/",
    title: "Platsch! Im Schwimmbad – wenn das Kind Angst vor Wasser hat",
    description:
      "Bildergeschichte zum Vorlesen: Bruno klammert sich an Papa, plantscht am Beckenrand, entscheidet selbst, ins Wasser zu gehen, und pustet Blubberblasen.",
    text: "Das Schwimmbad ist groß, und alles hallt, darum hält sich der kleine Bär Bruno ganz fest an Papa. Papa drängt ihn nicht. Bruno setzt sich an den Beckenrand und plantscht mit den Füßen, dann schöpft er Wasser und gießt es sich über die Pfote – es ist warm! Papa steht im Wasser und fragt: „Willst du reinkommen? Du entscheidest.“ Bruno nickt, und Papa trägt ihn langsam hinein und hält ihn nah bei sich. Bruno pustet ins Wasser, blubb, blubb, blubb, und als ihm ein Spritzer ins Gesicht fliegt, blinzelt er und wischt ihn selbst weg. „Nochmal!“, ruft er, strampelt mit den Beinen und lacht, während Papa ihn festhält. Danach stehen die beiden zusammen unter der warmen Dusche, und in ein großes Handtuch gewickelt sagt Bruno, dass er beim nächsten Mal wieder plantschen will. Viele kleine Kinder finden ein Schwimmbad am Anfang laut und unheimlich. Es hilft, sie das Tempo selbst bestimmen zu lassen, Schritt für Schritt: der Rand, die Füße, die Pfoten, dann gehalten im Wasser. Ziehen Sie ein Kind nie gegen seinen Willen ins Wasser oder darunter, und lassen Sie Wasser im Gesicht etwas sein, das es selbst wegwischen kann. Lesen Sie die Geschichte vor dem nächsten Schwimmbadbesuch zusammen und fragen Sie, was Bruno gerade macht – und fangen Sie dort einfach am Rand an.",
  },
  {
    path: "/alltagsgeschichten/krallen/",
    title: "Kleine Krallen – wenn das Kind nicht Nägel schneiden will",
    description:
      "Vorlesegeschichte: Tapsi versteckt die Pfoten vor der Schere, der Hase ist zuerst dran, Tapsi zählt jede Kralle und reicht am nächsten Abend die andere Pfote.",
    text: "Nach dem Baden sind die Krallen des kleinen Fuchses Tapsi weich – und lang, sie bleiben überall hängen. Doch Tapsi versteckt beide Pfoten: „Keine Schere!“ Mama besteht nicht darauf, sie sagt nur, dass sie es ganz langsam machen. Zuerst ist der Kuschelhase dran, und Mama tut nur so, als würde sie seine Krallen schneiden. Dann streckt Tapsi eine Pfote hin, und bei jedem Schnipp zählt Tapsi laut mit: eins, zwei … Danach feilt Tapsi die Krallen ganz allein mit der kleinen Feile glatt. Heute eine Pfote, morgen die andere – und Tapsi streichelt den Hasen mit weichen Pfoten. Am nächsten Abend streckt Tapsi die andere Pfote von selbst hin und zählt wieder von vorn. Nägel schneiden ist eine Kleinigkeit und doch in vielen Familien jedes Wochenende ein kleiner Kampf. Es hilft, die Nägel nach dem Baden zu schneiden, wenn sie weich sind, ein Kuscheltier zuerst dranzunehmen, dem Kind eine Aufgabe zu geben wie Zählen oder Feilen und aufzuhören, wenn für heute ein oder zwei Nägel genug sind. Lesen Sie die Geschichte zusammen und fragen Sie, was Tapsi gerade macht – beim nächsten Mal kann Ihr Kind mitzählen.",
  },
  {
    path: "/alltagsgeschichten/sonnencreme/",
    title: "Sonnencreme-Punkte – wenn das Kind keine Sonnencreme mag",
    description:
      "Kurze Vorlesegeschichte: Tapsi findet Sonnencreme kalt und klebrig, tupft die Punkte selbst auf, spielt im Schatten vom Baum und cremt später ganz allein nach.",
    text: "Die Sonne scheint, und der kleine Fuchs Tapsi will sofort raus in den Garten. Doch als Mama die Sonnencreme aufmacht, dreht Tapsi sich weg: „Nein! Die ist kalt und klebt!“ Mama besteht nicht darauf. Sie hält Tapsi die Tube hin und fragt, ob Tapsi die Punkte selbst machen will. Tapsi tupft weiße Sonnencreme-Punkte auf Nase und Wangen – tupf, tupf, tupf –, und Mama verreibt sie. Das kitzelt, und Tapsi kichert. Dann kommt der gelbe Sonnenhut auf, und Tapsi rennt hinaus über die Wiese. Wenn die Sonne am heißesten ist, rollen Tapsi und Mama sich im Schatten des runden Baums einen Ball zu, und als es später noch einmal Sonnencreme gibt, macht Tapsi die Punkte ganz allein. Eincremen ist eine Kleinigkeit und doch in vielen Familien an jedem Sommertag ein kleiner Kampf. Kinder, die selbst tupfen dürfen, halten für den Rest oft gern still. Lesen Sie die Geschichte zusammen und fragen Sie, was Tapsi gerade macht – beim nächsten Mal kann Ihr Kind die Punkte selbst tupfen.",
  },
  {
    path: "/alltagsgeschichten/verreisen/",
    title: "Papa verreist – Geschichte, wenn ein Elternteil weg ist",
    description:
      "Vorlesegeschichte: Bruno legt Papa einen Kiesel in den Koffer, streicht jeden Morgen einen Mond durch und drückt Papa nach dreimal Schlafen wieder.",
    text: "Papa Bär packt seinen Koffer, denn er muss für die Arbeit wegfahren. Der kleine Bruno legt seinen Kieselstein obenauf zu den Hemden, damit Papa an ihn denkt. Papa sagt Bruno ganz klar, wie lange er weg ist – dreimal schlafen –, und zusammen malen sie drei gelbe Monde auf ein Blatt und kleben es an die Wand. An der Tür drückt Papa Bruno ganz fest und verabschiedet sich; er schleicht sich nicht davon. Dann ist Bruno traurig, und Mama Bär hält ihn und sagt: „Du vermisst Papa. Ich vermisse ihn auch.“ Jeden Morgen streicht Bruno mit einem roten Stift einen Mond durch, und am Abend ruft Papa an und hält auf dem Bildschirm den kleinen Kieselstein hoch. Als der letzte Mond durchgestrichen ist, geht die Tür auf, Papa ist wieder da, und Bruno springt in seine Arme; Papa gibt den Kieselstein zurück und sagt, dass er jeden Tag an Bruno gedacht hat. Wenn ein Elternteil verreist, können kleine Kinder Tage und Wochen noch nicht verstehen, aber Nächte zählen können sie. Es hilft, sich offen zu verabschieden, statt heimlich zu gehen, dem Kind etwas zum Festhalten oder zum Tun zu geben – einen Kalender zum Durchstreichen, ein kleines Andenken – und die Rituale des Alltags so zu lassen, wie sie sind. Lesen Sie die Geschichte vor der Reise zusammen und fragen Sie, was Bruno gerade macht – und solange Mama oder Papa weg ist, kann Ihr Kind seine eigenen Monde durchstreichen.",
  },
  {
    path: "/alltagsgeschichten/lotta/",
    title: "Tschüss, Lotta! – von der Tagesmutter in die Kita",
    description:
      "Vorlesegeschichte: Tapsi wechselt von der Tagesmutter Lotta in die Kita – mit einem Bild zum Abschied, einem Foto am Haken und einem Besuch bei Lotta.",
    text: "Beim Abholen erzählt Mama dem kleinen Fuchs Tapsi: Bald geht Tapsi in die Kita. Tapsi ist traurig – „Aber ich will bei Lotta bleiben!“ –, und die Tagesmutter Lotta sagt ehrlich: „Ich werde dich auch vermissen.“ Mit Mama schaut Tapsi sich die Kita an, und die Erzieherin Mia zeigt Tapsi einen Haken mit einem gelben Stern. Am letzten Tag bei Lotta malt Tapsi ein Bild für sie, Lotta schenkt Tapsi ein Foto von Lotta, Emil und Tapsi, und zum Abschied drücken sie sich ganz lange. In der Kita hängt das Foto gleich neben Tapsis Haken. Bruno fragt, ob Tapsi mit ihm baut, und bald steht ein Turm auf dem Teppich. Manchmal vermisst Tapsi Lotta trotzdem; dann schaut Tapsi das Foto an, und Mia ist ganz nah. Am Samstag besuchen Tapsi und Papa Lotta – und Tapsis Bild hängt an ihrer Wand. Der Wechsel von der Tagesmutter in die Kita ist für kleine Kinder ein echter Abschied von einem vertrauten Menschen. Es hilft, ihn früh anzukündigen, die Traurigkeit gelten zu lassen, den letzten Tag bewusst zu gestalten und etwas Vertrautes mitzunehmen – ein Foto, ein Bild. Auch die neue Eingewöhnung braucht Zeit. Lesen Sie die Geschichte in den Wochen vor dem Wechsel zusammen.",
  },
  {
    path: "/alltagsgeschichten/silvester/",
    title: "Peng macht der Himmel – Kleinkind hat Angst vor Feuerwerk",
    description:
      "Vorlesegeschichte zu Silvester: Tapsi erschrickt vor dem Knallen, setzt den Gehörschutz auf, schaut die Lichter aus dem stillen Zimmer an und schläft ein.",
    text: "An Silvester erzählt Mama dem kleinen Fuchs Tapsi, was passieren wird: Später wird es draußen laut. Dann kommt der erste Knall, Tapsi zuckt zusammen und rennt zu Mama. Mama nimmt den Schreck ernst und sagt es ganz einfach: „Das ist sehr laut. Aber hier drinnen sind wir sicher. Das ist Feuerwerk: bunte Lichter.“ Papa bringt einen weichen Gehörschutz, und Tapsi setzt ihn ganz allein auf. Tapsi sucht sich einen ruhigen Ort aus – das Schlafzimmer, mit dem Kuschelhasen und dem Nachtlicht – und schaut vom Fenster aus die Lichter weit weg über den Dächern an: rot, grün und gold, und sie fallen wie Sterne. Bald hat Tapsi keine Angst mehr, gähnt ganz groß und hört Mama sagen, dass niemand bis Mitternacht warten muss. Tapsi schläft mit dem Hasen ein, und am Morgen wünschen Mama und Papa Tapsi ein frohes neues Jahr. Das Knallen an Silvester macht vielen kleinen Kindern Angst, und ihre Ohren sind empfindlich. Es hilft, vorher zu erzählen, was kommt, ein ruhiges Zimmer abseits der Straße einzuplanen, einen Gehörschutz für Kinder bereitzulegen und das Kind schlafen zu lassen wie immer – kein Kind muss bis Mitternacht aufbleiben. Lesen Sie die Geschichte in den Tagen vor Silvester zusammen und fragen Sie, was Tapsi gerade macht – in der Nacht selbst weiß Ihr Kind dann schon, was hilft.",
  },
  {
    path: "/alltagsgeschichten/wiedergut/",
    title: "Wieder gut – Geschichte über Streit und Versöhnung",
    description:
      "Vorlesegeschichte: Tapsi und Bruno streiten um eine Schaufel, die Sandburg fällt um, beide werden ruhig, sagen, was sie wollten, und bauen eine größere Burg.",
    text: "Der Fuchs Tapsi und der Bär Bruno bauen auf dem Spielplatz zusammen eine Sandburg, und sie wird immer größer. Dann wollen beide gleichzeitig die rote Schaufel: „Meine!“ – „Nein, meine!“ Bruno schubst, Tapsi purzelt mitten in die Burg, und jetzt ist die Burg kaputt, und beide weinen. Niemand fragt, wer angefangen hat. Erst machen alle eine kleine Pause: Tapsi sitzt bei Mama auf dem Schoß, Bruno bei Papa Bär, und sie atmen tief ein und langsam aus, bis es ruhiger wird. Dann sagt Tapsi: „Ich wollte auch graben.“ Und Bruno nickt: „Ich auch.“ Bruno holt seinen Eimer, und jetzt gräbt Tapsi, und Bruno füllt; zusammen bauen sie die Burg noch einmal, noch größer als vorher, und Bruno bringt eine kleine Muschel für die Spitze. Streit zwischen kleinen Kindern gehört zu jedem Tag, und das Versöhnen lernen sie Schritt für Schritt, mit unserer Hilfe. Es hilft, keinen Schuldigen zu suchen, erst beide Kinder zu beruhigen und dann jedes sagen zu lassen, was es wollte. Die Versöhnung kommt dann von den Kindern selbst – ein geholter Eimer, eine Muschel, eine neue Idee – und braucht nie ein „Sag Entschuldigung!“ auf Befehl. Lesen Sie die Geschichte zusammen und fragen Sie, was Tapsi und Bruno gerade machen – nach dem nächsten Streit erinnert sich Ihr Kind vielleicht an die Muschel auf der Burg.",
  },
  {
    path: "/alltagsgeschichten/troesten/",
    title: "Bruno tröstet – Geschichte über Mitgefühl für Kleinkinder",
    description:
      "Vorlesegeschichte: Tapsi fällt an der Rutsche hin und weint, Bruno fragt „Tut es weh?“, bringt seinen Teddy und streichelt Tapsi, bis beide wieder lachen.",
    text: "Der Bär Bruno und der Fuchs Tapsi sind auf dem Spielplatz, und Tapsi saust die Rutsche hinunter – bis Tapsi unten hinpurzelt, sich das Knie aufschürft und weint. Bruno bleibt stehen und schaut. Was kann er tun? Er geht hin und fragt: „Tut es weh?“ Tapsi nickt. Bruno hält seinen Teddy hin – „Hier. Teddy hilft.“ –, setzt sich neben Tapsi und streichelt Tapsi sanft über den Rücken. Papa Fuchs bringt ein Pflaster mit Sternen, Tapsi schnieft und sagt, dass es schon besser ist, gibt den Teddy zurück, und bald lachen beide wieder. Am Abend erzählt Bruno Mama Bär, was passiert ist, und Mama freut sich: „Du hast gesehen, dass Tapsi traurig war, und du hast geholfen.“ Schon sehr früh beginnen kleine Kinder, mit anderen mitzufühlen, und sie brauchen uns, damit wir benennen, was der andere fühlt, und ihnen zeigen, was sie tun können – fragen, etwas bringen, sich dazusetzen. Es hilft, die Tat zu loben statt das Kind: kein allgemeines Lob, sondern Worte für das, was es gesehen und getan hat. Lesen Sie die Geschichte zusammen und fragen Sie, was Bruno gerade macht – und wenn das nächste Mal jemand weint, kennt Ihr Kind vielleicht einen eigenen Schritt.",
  },
  {
    path: "/alltagsgeschichten/hund/",
    title: "Der große Hund – Kleinkind hat Angst vor Hunden",
    description:
      "Vorlesegeschichte: Tapsi versteckt sich vor einem großen Hund, darf Angst haben und Nein sagen, und streichelt später ganz allein einen kleinen Hund.",
    text: "Der kleine Fuchs Tapsi geht mit Mama im Park spazieren, da kommt ein großer Hund. Schnell versteckt sich Tapsi hinter Mamas Beinen. Mama nimmt Tapsi auf den Arm und sagt: „Er ist groß. Du darfst Angst haben.“ Von weitem schauen die beiden zu, wie der Hund einen Stock holt. Die Frau mit dem Hund fragt, ob Tapsi Hallo sagen möchte, und Tapsi sagt: „Nein.“ Das ist in Ordnung – sie geht weiter, und Tapsi winkt von weitem. An einem anderen Tag kommt dieselbe Frau mit ihrem kleinen Hund, der ganz still sitzt. Diesmal fragt Tapsi ganz allein: „Darf ich ihn streicheln?“ Tapsi hält erst die Pfote hin, der Hund schnuppert, und dann streichelt Tapsi ihm sanft über den warmen Rücken. Angst vor Hunden ist bei kleinen Kindern häufig, und sie verschwindet nicht durch Überreden. Es hilft, die Angst ernst zu nehmen, dem Kind Abstand und ein Nein zu erlauben, erst aus der Ferne zuzuschauen und vor jedem Streicheln zu fragen – den Halter und den Hund. Lesen Sie die Geschichte zusammen und fragen Sie, was Tapsi gerade macht: So lernt Ihr Kind Schritte, die es beim nächsten Hund selbst gehen kann.",
  },
  {
    path: "/alltagsgeschichten/besuch/",
    title: "Onkel Bär kommt zu Besuch – Kleinkind fremdelt",
    description:
      "Vorlesegeschichte: Bruno versteckt sich vor dem Onkel mit Bart, darf erst nur schauen, baut mit ihm einen Turm und sucht sich selbst aus, wie er Tschüss sagt.",
    text: "Es klingelt, und Onkel Bär kommt zu Besuch – mit großem Bart und tiefer Stimme. Der kleine Bär Bruno versteckt sich hinter Papa, denn er kennt den Onkel noch nicht so gut. Papa sagt: „Du darfst erst mal nur schauen.“ Niemand muss umarmen. Der Onkel setzt sich auf den Boden und baut ganz ruhig einen Turm aus Klötzen. Bruno schaut zu, kommt ein kleines Stück näher und hält ihm schließlich einen Klotz hin. Zusammen bauen sie den Turm höher und höher, bis er umfällt, und beide lachen. Zum Abschied fragt der Onkel: „Winken, abklatschen oder umarmen – du suchst aus!“ Bruno winkt, und der Onkel winkt zurück. Fremdeln ist bei kleinen Kindern ganz normal, auch bei Verwandten, die sie selten sehen. Es hilft, dem Kind Zeit zu lassen, Besuch zu bitten, sich auf Augenhöhe in die Nähe zu setzen und mit etwas zu spielen, und weder Umarmung noch Küsschen zu verlangen: Das Kind darf selbst entscheiden, wer es berührt. Lesen Sie die Geschichte vor dem nächsten Familienbesuch zusammen und fragen Sie, wie Bruno Tschüss sagen möchte.",
  },
  {
    path: "/alltagsgeschichten/allein/",
    title: "Ich kann das allein – fast! Geschichte über Frust",
    description:
      "Vorlesegeschichte: Bruno will die Jacke allein zumachen, der Reißverschluss klemmt, die Wut kommt – dann probiert er es noch mal und bittet später um Hilfe.",
    text: "Der kleine Bär Bruno will seine Jacke ganz allein zumachen, aber der Reißverschluss klemmt. Bruno zieht und zieht, ihm wird heiß, er wird wütend und wirft die Jacke auf den Boden. Mama Bär schimpft nicht, sie setzt sich neben ihn und wartet, bis Bruno durchatmet. Dann fragt sie: „Das ist schwer. Soll ich ein bisschen helfen, oder probierst du es noch mal?“ Bruno will es noch mal probieren. Mama hält den Reißverschluss unten fest, und Bruno zieht ihn ganz allein hoch – zipp, geschafft! Mama lobt nicht ihn, sondern was er getan hat: „Du hast es immer wieder probiert.“ Später passt beim Puzzle ein Teil nicht, und diesmal fragt Bruno selbst: „Hilfst du mir?“ Zusammen finden sie den Platz. Kleine Kinder wollen vieles allein können, und der Frust, wenn es nicht klappt, gehört dazu. Es hilft, ruhig zu bleiben, das Gefühl zu benennen, nur so viel zu helfen wie nötig und das Kind wählen zu lassen. So lernt es beides: dranbleiben und um Hilfe bitten. Lesen Sie die Geschichte zusammen und fragen Sie, was Bruno gerade fühlt.",
  },
  {
    path: "/alltagsgeschichten/nachhause/",
    title: "Noch einmal rutschen – Kleinkind will nicht nach Hause",
    description:
      "Vorlesegeschichte: Bruno will vom Spielplatz nicht nach Hause, zählt mit Papa die letzten zwei Rutschen, winkt der Rutsche und schleicht wie ein Fuchs heim.",
    text: "Der kleine Bär Bruno rutscht auf dem Spielplatz die rote Rutsche hinunter, immer wieder. Papa Bär sagt vorher Bescheid: „Bald gehen wir nach Hause. Noch zweimal rutschen, dann ist es Zeit.“ Bruno stampft mit dem Fuß: „Nein! Ich will hierbleiben!“ Papa kniet sich hin und sagt, was Bruno fühlt: „Du rutschst so gern. Aufhören ist schwer.“ Dann rutscht Bruno noch zweimal und zählt selbst: „Eins!“ – „Zwei! Das war das letzte Mal.“ Er winkt der Rutsche: „Tschüss, Rutsche! Bis bald!“ Auf dem Heimweg darf Bruno den Eimer tragen und aussuchen, ob er wie ein Hase hüpft oder wie ein Fuchs schleicht – und schleicht ganz leise nach Hause, Papa schleicht mit. Zu Hause wartet das Bilderbuch. Gehen ist für kleine Kinder schwer, weil sie ganz im Spiel sind. Es hilft, vorher anzukündigen, wie oft es noch geht, das Kind selbst zählen zu lassen, das Nein auszuhalten, sich zu verabschieden und dem Heimweg ein kleines Spiel und eine Aufgabe zu geben. Lesen Sie die Geschichte zusammen – am Spielplatz können Sie dann sagen: „Wie Bruno: noch zweimal.“",
  },
  {
    path: "/alltagsgeschichten/hase/",
    title: "Wo ist Hase? – Kuscheltier verloren, was tun?",
    description:
      "Vorlesegeschichte: Tapsis Kuschelhase ist weg, alle suchen, Tapsi schläft mit Mamas Halstuch ein, und am Morgen sitzt der Hase in der Bäckerei im Regal.",
    text: "Es ist Schlafenszeit, und der kleine Fuchs Tapsi sucht überall – der Kuschelhase ist weg. Tapsi weint: „Ich will meinen Hasen!“ Mama hält Tapsi fest und sagt: „Du vermisst deinen Hasen. Wir suchen zusammen.“ Sie schauen unter dem Bett und auf dem Fensterbrett nach, Papa unter dem Sofa, Tapsi hinter dem Sessel – kein Hase. Da gibt Mama Tapsi ihr weiches Halstuch: „Es riecht nach mir.“ Tapsi hält es ganz fest und schläft ein. Am Morgen gehen sie zur Bäckerei, wo sie gestern waren, und da sitzt der Hase im Regal und wartet. Tapsi drückt ihn ganz fest, und der Bäcker lächelt. Für ein kleines Kind ist ein verlorenes Kuscheltier ein echter Kummer, kein kleiner. Es hilft, die Traurigkeit ernst zu nehmen, gemeinsam zu suchen, für die Nacht etwas Tröstendes anzubieten, das nach Mama oder Papa riecht, und am nächsten Tag zu überlegen, wo man überall war. Lesen Sie die Geschichte zusammen und fragen Sie, wo Tapsi gerade sucht – und wenn es Ihrem Kind einmal passiert, weiß es: Wir suchen zusammen.",
  },
  {
    path: "/alltagsgeschichten/traum/",
    title: "Ein böser Traum – wenn Kleinkinder nachts weinen",
    description:
      "Vorlesegeschichte: Bruno wacht nachts aus einem bösen Traum auf, Papa tröstet ihn, sie atmen zusammen, und am Morgen bekommt das Traumding einen Hut.",
    text: "Mitten in der Nacht wacht der kleine Bär Bruno auf und weint: Im Traum war etwas Großes hinter ihm. Papa Bär kommt sofort, macht das kleine Nachtlicht an und hält ihn ganz fest: „Das war ein Traum. Ich bin da. Du bist in deinem Bett.“ Bruno erzählt von dem großen Ding, und Papa hört einfach zu: „Das war unheimlich.“ Zusammen atmen sie langsam ein und aus, bis die Tränen aufhören. Bruno dreht sein Kissen um, denn auf der anderen Seite sind die schönen Träume, Teddy legt sich neben ihn, das Nachtlicht bleibt an, und Papa summt das Schlaflied, bis Bruno wieder einschläft. Am Morgen malt Bruno das große Ding aus seinem Traum und malt ihm einen lustigen Hut – jetzt ist es nur noch ein Quatsch-Ding. Böse Träume haben viele kleine Kinder. Es hilft, schnell da zu sein, erst einmal zu trösten und zu beruhigen, ohne auszufragen, das Kind so viel erzählen zu lassen, wie es möchte, und am hellen Tag darüber zu sprechen oder es zu malen. Lesen Sie die Geschichte zusammen und fragen Sie, was Bruno hilft – Ihr Kind findet nach und nach seine eigenen Wege zurück in den Schlaf.",
  },
  {
    path: "/alltagsgeschichten/knie/",
    title: "Aua, mein Knie! – Kleinkind hingefallen, was hilft?",
    description:
      "Vorlesegeschichte: Tapsi fällt im Park hin und schürft sich das Knie auf, Papa tröstet zuerst, sagt ehrlich, dass Wasser brennt, und Tapsi wählt ein Pflaster.",
    text: "Der kleine Fuchs Tapsi rennt im Park den Weg entlang, schneller und schneller – und stolpert. Das Knie ist rot und brennt, ein bisschen Blut ist da, und Tapsi erschrickt und weint. Papa kniet sich hin: „Du bist hingefallen. Das tut weh.“ Er hält Tapsi fest, einfach so lange, bis das Weinen leiser wird. Zu Hause sagt Papa vorher ehrlich: „Das Wasser brennt kurz.“ Das tut es – und dann hört es auf. Tapsi sucht sich aus der Dose ein Pflaster aus, das mit den gelben Sternen, klebt es aufs Knie und gibt dem Hasen auch einen Klebestern. Ein paar Tage später ist unter dem Pflaster eine kleine Kruste, und Tapsi und Papa ziehen es zusammen ab, ganz langsam, und zählen bis drei. Dann rennt Tapsi wieder, um die Ecken ein bisschen langsamer. Hinfallen und Schürfwunden gehören zu jeder Kindheit. Es hilft, zuerst zu trösten und dann die Wunde zu versorgen, vorher ehrlich zu sagen, was brennen wird, und das Kind einen Teil selbst machen zu lassen, etwa das Pflaster aussuchen. Lesen Sie die Geschichte zusammen und fragen Sie, was Tapsi gerade macht.",
  },
  {
    path: "/alltagsgeschichten/aufwachen/",
    title: "Aufwachen dauert – Kleinkind nach dem Schlaf grummelig",
    description:
      "Vorlesegeschichte: Tapsi wacht grummelig aus dem Mittagsschlaf auf, Mama drängt nicht und wartet, Tapsi kuschelt sich an, isst Apfelschnitze und will spielen.",
    text: "Nach dem Mittagsschlaf wacht der kleine Fuchs Tapsi auf – und nichts passt: nicht diese Socke, nicht der Becher, geh weg, Mama! Mama hat es nicht eilig und fragt nichts. Sie setzt sich still neben Tapsi und wartet. Langsam krabbelt Tapsi auf ihren Schoß und kuschelt sich an. Mama zieht die Vorhänge ein bisschen auf, und sanftes Licht kommt herein. Im Wohnzimmer gibt es Apfelschnitze und Wasser, und Tapsi mampft auf Mamas Schoß. Dann schaut Tapsi hoch und lächelt: „Mama, jetzt bin ich wach!“ – und will auf dem Teppich spielen. Viele kleine Kinder brauchen nach dem Schlafen lange, bis sie wieder ankommen, und oft spielen Hunger und Durst mit. Ruhe, Nähe und ein kleiner Snack helfen dann mehr als Fragen oder Eile. Lesen Sie die Geschichte an einem guten Tag zusammen – und an einem grummeligen Nachmittag können Sie sagen: „Wie bei Tapsi. Ich warte mit dir.“",
  },
  {
    path: "/alltagsgeschichten/stopp/",
    title: "Stopp heißt Stopp – Geschichte über das Nein beim Toben",
    description:
      "Vorlesegeschichte: Beim Kitzeln wird es Tapsi zu viel, Tapsi ruft „Stopp!“, und Papa hört sofort auf – später hört Tapsi auch auf, als Bruno Stopp sagt.",
    text: "Der kleine Fuchs Tapsi und Papa toben auf dem Sofa. Papa kitzelt, und Tapsi lacht und lacht – bis es zu viel wird und Tapsi ruft: „Stopp!“ Papa hört sofort auf und hebt die Hände: „Du hast Stopp gesagt. Ich höre auf.“ Tapsi holt Luft, und Papa wartet, die Hände im Schoß. Dann bestimmt Tapsi: „Noch mal – aber nur an den Füßen!“ Und Papa kitzelt nur die Füße, ganz sanft. Später kommt der kleine Bär Bruno zum Spielen, und jetzt kitzelt Tapsi Bruno. Bruno ruft: „Stopp!“ – und Tapsi hört sofort auf, die Pfoten hoch. „Danke“, sagt Bruno, und dann bauen die beiden lieber zusammen einen Turm. Kinder lernen, dass ihr Nein zählt, wenn Erwachsene es ernst nehmen, auch beim Spielen und auch mitten im Lachen. Und sie lernen, das Nein der anderen zu hören. Lesen Sie die Geschichte zusammen, und beim nächsten Kitzeln können Sie miteinander ausmachen: Stopp heißt Stopp.",
  },
  {
    path: "/alltagsgeschichten/zuschauen/",
    title: "Erst mal zuschauen – Geschichte für zurückhaltende Kinder",
    description:
      "Vorlesegeschichte: Bruno bleibt am Rand des lauten Spielplatzes, schaut von Omas Schoß aus zu, buddelt neben Tapsi und backt bald mit Tapsi Sandkuchen.",
    text: "Der kleine Bär Bruno kommt mit Oma Bär auf den Spielplatz. Da ist es voll und laut, und Bruno hält Omas Pfote ganz fest und bleibt am Rand. Oma drängelt nicht: „Wir schauen erst mal nur zu.“ Von ihrem Schoß aus schaut Bruno den großen Kindern beim Rutschen und Schaukeln zu. Dann geht er zum Sandkasten, wo der kleine Fuchs Tapsi buddelt, und buddelt für sich, direkt neben Tapsi – jedes Kind spielt allein. Dann schiebt Tapsi den Bagger zu Bruno hinüber, Bruno füllt die Schaufel mit Sand, und bald backen die beiden zusammen Sandkuchen. Auf dem Heimweg sagt Bruno: „Morgen spiele ich wieder mit Tapsi!“ Kleine Kinder spielen oft erst nebeneinander und erst später miteinander, und Zuschauen ist ein guter Anfang, kein Problem. Es hilft, dem Kind Zeit zu lassen, in der Nähe zu bleiben und es vor anderen nicht schüchtern zu nennen. Lesen Sie die Geschichte zusammen und fragen Sie, was Bruno als Erstes macht.",
  },
  {
    path: "/alltagsgeschichten/fest/",
    title: "So viele Leute! – Kleinkind beim Familienfest überfordert",
    description:
      "Vorlesegeschichte: Auf Omas Geburtstag wird es Bruno zu laut, Mama sucht mit ihm ein ruhiges Zimmer, dann schaut er von Omas Schoß zu und fährt früher heim.",
    text: "Oma Bär hat Geburtstag, und der kleine Bär Bruno bringt ihr mit Mama einen Blumenstrauß. Drinnen sind alle da: Tanten, Onkel, Cousins – es ist laut, warm und eng. Alle reden durcheinander, und das ist Bruno zu viel. Er klammert sich an Mamas Bein. Mama kniet sich hin: „Hier ist es sehr laut. Komm, wir suchen ein ruhiges Zimmer.“ In Omas kleinem Zimmer ist es still; Bruno trinkt etwas Wasser, kuschelt mit seinem Teddy und schaut mit Mama ein Buch an, bis er wieder ruhig ist. Dann will er zurück – an Mamas Pfote. Er sitzt auf Omas Schoß und schaut den anderen zu, und Oma lässt ihn beim Auspusten der Kerzen helfen. Als Bruno müde wird, sagt Mama: „Wir fahren heute früher heim. Das ist in Ordnung.“ Im Auto schläft er mit seinem Teddy ein. Viele Menschen, Lärm und ein langer Nachmittag überfordern kleine Kinder leicht, und das Zuviel zeigt sich oft nicht als Wut, sondern als Anklammern und Rückzug. Es hilft, einen ruhigen Ort und Pausen einzuplanen, das Kuscheltier mitzunehmen, Essen und Schlaf so gut es geht wie sonst zu halten und sich zu erlauben, früher zu gehen. Lesen Sie die Geschichte vor dem nächsten großen Familientag zusammen und fragen Sie, was Bruno hilft.",
  },
  {
    path: "/alltagsgeschichten/geschenk/",
    title: "Das Geschenk ist für Lina – wenn Schenken schwerfällt",
    description:
      "Vorlesegeschichte: Tapsi hätte Linas Geburtstagsgeschenk gern selbst, Mama sagt, wie schwer das ist, und Tapsi schenkt es trotzdem – und sieht Linas Freude.",
    text: "Morgen hat Lina Geburtstag, und ihr Geschenk ist ein kleiner roter Ball – der kleine Fuchs Tapsi mag ihn sehr. Tapsi hilft beim Einpacken: Papier drum herum und eine Schleife obendrauf. Doch an Linas Tür bleibt Tapsi stehen und hält das Geschenk ganz fest. Mama kniet sich hin: „Du hättest den Ball gern selbst. Das ist schwer.“ Dann macht Lina die Tür auf, und Tapsi holt tief Luft und gibt ihr das Geschenk. Lina reißt das Papier ab, drückt den roten Ball an sich und strahlt – und Tapsi sieht ihr frohes Gesicht und lächelt auch. Es gibt Kuchen für jedes Kind, auch für Tapsi, und beim Abschied schenkt Lina jedem Kind eine kleine Tüte. Zu Hause pustet Tapsi Seifenblasen daraus und sagt: „Lina hat sich so gefreut!“ Schenken fällt kleinen Kindern schwer, weil das Gefühl für „meins“ gerade erst wächst. Es hilft, das Gefühl zu benennen, statt es wegzureden, das Kind beim Aussuchen und Einpacken mitmachen zu lassen und auf die Freude des anderen Kindes zu zeigen, statt zu loben. Lesen Sie die Geschichte vor dem nächsten Kindergeburtstag zusammen und fragen Sie, was Tapsi an der Tür fühlt.",
  },
  {
    path: "/alltagsgeschichten/verschieden/",
    title: "Alle sind verschieden – Kindergeschichte über Vielfalt",
    description:
      "Vorlesegeschichte: In Tapsis Kita-Gruppe ist eins groß, eins klein, eins trägt eine Brille, eins fährt Rollstuhl – und im Garten braucht man alle.",
    text: "In Tapsis Kita-Gruppe ist jedes Kind anders. Ben ist ganz groß, und Bruno ist ganz klein. Mo trägt eine Brille, Ella fährt im Rollstuhl – richtig schnell –, und Ben spricht zwei Sprachen, eine zu Hause und eine in der Kita. Tapsi ist der einzige kleine Fuchs. Ella fragt: „Tapsi, warum ist dein Schwanz so buschig?“ – „Füchse haben so einen Schwanz!“ Und Tapsi fragt: „Warum hast du Räder?“ – „Meine Beine können nicht laufen. Meine Räder bringen mich überallhin!“ Draußen ist der Ball weg: Mo entdeckt ihn oben im Baum, der große Ben holt ihn herunter, und als er in den Tunnel rollt, krabbelt der kleine Bruno hinein und holt ihn. Dann spielen sie Zug, und Ella ist die Lok, alle halten sich hinter ihr fest. Zum Schluss sitzen alle im Kreis und singen. Kleine Kinder bemerken Unterschiede früh und wollen danach fragen. Es hilft, ruhig und neugierig zu antworten, ohne zu werten, und zu zeigen, dass jedes Kind etwas gut kann. Die Geschichte belehrt nicht; sie zeigt, wie schön es zusammen ist. Lesen Sie sie mit Ihrem Kind und sprechen Sie darüber, was jedes Kind in der Gruppe kann.",
  },
  {
    path: "/alltagsgeschichten/hoppel/",
    title: "Abschied von Hoppel – wenn ein Haustier stirbt",
    description:
      "Vorlesegeschichte: Brunos altes Kaninchen stirbt. Mama sagt es in klaren Worten, sie weinen zusammen, begraben Hoppel und erinnern sich an ihn.",
    text: "Hoppel, das Kaninchen des kleinen Bären Bruno, ist sehr alt; er schläft viel und hoppelt nur noch langsam. Eines Morgens liegt er ganz still in seinem Stall. Mama nimmt Bruno in den Arm und sagt es in klaren Worten: „Hoppel ist gestorben. Sein Körper funktioniert nicht mehr.“ Bruno fragt, ob es ihm wehtut, und Mama antwortet: „Nein. Hoppel spürt jetzt nichts mehr.“ Bruno weint, Mama ist auch traurig, und sie weinen zusammen. Papa legt Hoppel auf weiches Stroh in eine Kiste, Bruno legt ein Löwenzahnblatt dazu, und unter dem Apfelbaum begraben sie ihn. „Kommt Hoppel wieder?“ – „Nein. Aber wir können immer an ihn denken.“ Am Abend schauen sie Fotos an, und nach einiger Zeit lächelt Bruno manchmal, wenn er an Hoppel denkt. Kleine Kinder verstehen noch nicht, dass der Tod endgültig ist, und fragen oft wieder und wieder. Es hilft, klare Worte wie „gestorben“ zu sagen statt „eingeschlafen“ oder „weggegangen“, die Angst vor dem Schlafen oder Weggehen machen können, jede Frage geduldig neu zu beantworten, die eigene Trauer zu zeigen und das Kind beim Abschied mitmachen zu lassen. Diese Geschichte steht nicht zwischen den anderen im Buch: Sie ist für Eltern, die sie suchen, wenn ein Tier gestorben ist.",
  },
  {
    path: "/alltagsgeschichten/zweizuhause/",
    title: "Zwei Zuhause – Kleinkind die Trennung der Eltern erklären",
    description:
      "Vorlesegeschichte: Mo hat zwei Zuhause, die rote Tür bei Mama und die blaue bei Papa. Beide haben Mo lieb, und das Gute-Nacht-Lied ist in beiden gleich.",
    text: "Der kleine Bär Mo hat jetzt zwei Zuhause: Bei Mama ist die Haustür rot, bei Papa blau. Mama und Papa wohnen nicht mehr zusammen – aber beide haben Mo lieb, immer. Ein Wochenbild am Kühlschrank zeigt, welche Tage rot und welche blau sind. Heute ist ein blauer Tag: Mo packt die Tasche, und der gestrickte Elefant kommt immer mit. Papa holt Mo an der roten Tür ab, und Mama drückt Mo: „Bis Sonntag!“ Bei Papa vermisst Mo Mama ein bisschen, und das ist in Ordnung. Papa fragt: „Wollen wir Mama anrufen?“, und Mo sagt Mama gute Nacht. Abends singt Papa dasselbe Gute-Nacht-Lied wie Mama, und Mo schläft mit dem Elefanten ein. Für kleine Kinder zählt nach einer Trennung vor allem, dass beide Eltern bleiben und der Alltag verlässlich ist. Es hilft, in einfachen Worten zu sagen, dass Mama und Papa nicht mehr zusammenwohnen, dass das nicht an dem Kind liegt und beide es lieb haben, den Wechsel sichtbar zu machen, ein Kuscheltier mitwandern zu lassen und die Rituale in beiden Zuhause gleich zu halten. Diese Geschichte steht nicht zwischen den anderen im Buch: Sie ist für Eltern, die sie suchen.",
  },
  {
    path: "/kettenreaktion/",
    title: "Kettenreaktion-Maschinen und Kugelbahn für Kinder",
    description:
      "Ein Tippen, und eine Minute lang stößt ein Ding das nächste an: Kugelbahnen und Kettenreaktionen zum Staunen, mit Pause jederzeit. Ohne Werbung.",
    text: "Zweiundzwanzig Bahnen und Maschinen, jede etwa eine Minute lang: Kugeln rollen über Holz, Schnee, Wasserrutschen und Förderbänder, kreiseln einen Wendelturm hinunter, fliegen über eine Sprungschanze, fahren mit dem Sessellift hinauf oder drehen sich im Strudel, und Alltagsdinge fallen um wie Dominosteine. In den Maschinen stößt ein Ding das nächste an: In der Küche knallt ein Korken aus der Flasche, im Badezimmer läuft die Waschmaschine davon, im Garten fährt ein Mähroboter los, im Zirkus klingelt der Hau-den-Lukas, beim Raketenstart hüpft ein Weltraum-Känguru zum Funkmast, und in der Waschanlage fährt ein schmutziges kleines Auto durch bunten Schaum und eine große Bürste, bis es glänzt. Auf der Farbenbahn sucht das Kind für jede Kugel Rot, Gelb oder Blau aus, und unten fällt sie in die Röhre ihrer Farbe und wird mitgezählt. Auf allen Kugelbahnen spielt jede Kugel auf dem Xylophon die nächste Zeile von „Alle meine Entchen“, und viele Kugeln hintereinander spielen das ganze Lied. Ein Tippen startet die Kettenreaktion, und die Maschinen laufen dann von selbst bis zum Ende: Das Kind darf mitmachen, muss aber nie wieder tippen. Auf den Kugelbahnen und dem Nagelbrett lässt jedes Tippen genau eine Kugel los, und wer eine rollende Kugel antippt, sieht sie mit einer Drehung hüpfen und für einen Moment schneller davonsausen – so lenkt das Kind die Fahrt ein bisschen mit. Keine Kugelbahn gleicht der anderen: Auf der hölzernen rollt die Kugel durch eine Kuckucksuhr, auf der Farbenbahn malt ein großer Pinsel einen bunten Strich an die Wand, im Schnee pustet ein Wal sie aus der Kristallhöhle, im Weltraum lässt ein Ufo sie in seinem Lichtstrahl hinabschweben, auf der Wasserrutsche springt ein Delfin mit ihr durch den Reifen, und auf der Baustelle kippt ein Laster sie von der Ladefläche. Tippt das Kind auf eines der Teile, steht dort das nächste, und es baut sich seine eigene Bahn. Auf der hölzernen Kugelbahn fährt manchmal ein Marienkäfer, eine Maus oder ein Küken in einer durchsichtigen Kugel mit: Es jubelt in den Kurven, hält sich auf der Wippe die Augen zu, steht im Wasserrad kurz kopf und klettert unten aus dem Korb und winkt. Damit es spannend bleibt, findet jede Kugel die Bahn ein wenig verändert vor: Vor jeder neuen Kugel baut sich ein Teil von selbst um – statt der Glocke hängt dort ein Trampolin, statt des Iglus wartet ein Seehund –, und unterwegs warten kleine Überraschungen: Eine Wand federt die Kugel hoch in die Luft, oder sie saust plötzlich schneller davon. Auch auf dem Nagelbrett erlebt jede Kugel etwas anderes: Eine Reihe Nägel federt sie wieder hoch, eine kleine Wolke pustet sie zur Seite, ein Pilz springt unter ihr auf, sie schwebt in einer Seifenblase hinab, oder das Tier unten stupst sie mit dem Kopf zurück. Mit dem Pausenknopf hält alles jederzeit an, und von dort geht es auch gleich zur nächsten Bahn. In den Maschinen lässt ein Rückspulknopf die ganze Kette rückwärts laufen, solange man ihn gedrückt hält – der Korken fliegt zurück in die Flasche, der Salat zurück in die Schleuder –, und sobald man loslässt, läuft alles wieder vorwärts. Am Ende zeigt ein Bild die nächste Bahn und ein runder Pfeil das Nochmal – so muss niemand lesen können, um weiterzuspielen.",
  },
  {
    path: "/kleine-abenteuer/",
    title: "Kleine Abenteuer – Bildergeschichten für Kleinkinder",
    description:
      "Kurze Bilder-Abenteuer für Kleinkinder: Aufzug fahren, Wege entlanglaufen und kleine Filme wie beim Bäcker. Jedes Tippen bringt die Geschichte weiter.",
    text: "Abenteuer von wenigen Minuten: mit dem Aufzug fahren und auf jedem Stockwerk etwas entdecken, einen Weg entlanglaufen – dem Ball, dem Drachen oder der kleinen Lok hinterher – und am Ende feiern, oder einen kleinen Film erleben: mit der Feuerwehr ausrücken, mit dem Krankenwagen zu einem gestürzten Bärenkind fahren und ein Pflaster aufkleben, einen Brief zu Oma bringen, mit dem Traktor Korn säen und es über die Mühle bis zum Bäcker begleiten, mit Bagger und Kran ein Haus bauen und einziehen, mit dem Müllauto die Tonne leeren und Glas, Papier und Plastik zum Wertstoffhof bringen, beim Bäcker Brötchen, eine Brezel oder einen Kuchen backen oder im Garten eine Sonnenblume, Karotten oder Erdbeeren säen, gießen und wachsen sehen. Unterwegs entscheidet das Kind mit, und ein Tier, dem es geholfen hat, kommt mit und hilft dann selbst – der Hund buddelt den Ball aus dem Sand, das Eichhörnchen klettert nach einem Apfel. Und manchmal fängt es mitten auf dem Weg an zu regnen: Dann hilft der Regenschirm aus dem Rucksack, bis ein Regenbogen kommt.",
  },
  {
    path: "/tiere/",
    title: "Tiere füttern – Tierspiel für Kleinkinder",
    description:
      "Was gehört zum Tier? Was frisst es, was gibt es uns, wo wohnt es, und was wird aus der Raupe? Mit Tiergeräuschen, für Kleinkinder, ohne Werbung.",
    text: "Der Hase will eine Möhre, der Elefant Erdnüsse, die Kuh gibt uns Milch, der Biber sucht seine Burg, aus der Raupe wird ein Schmetterling und aus dem Samen eine Sonnenblume: Futter, Milch, Ei oder Zuhause antippen, und das Tier freut sich und macht sein Geräusch. Viele Tiere vom Bauernhof, aus Wald, Zoo und Meer. Und hinter einem kleinen Vorhang muht, bellt oder brüllt es: Wer war das? Das Spiel wird von selbst leichter oder schwerer.",
  },
  {
    path: "/zusammen/",
    title: "Was gehört zusammen? – Zuordnen für Kleinkinder",
    description:
      "Zahnbürste und Zahnpasta, Schlüssel und Tür, die Feuerwehr und ihr Schlauch: Kleinkinder finden, was zusammengehört, und sehen es gleich wirken. Ohne Werbung.",
    text: "Oben liegt die Zahnbürste, unten Zahnpasta, Schlüssel und Deckel: Das Kind tippt an, was dazugehört, und die beiden legen los – die Zahnpasta drückt einen Klecks auf die Bürste, der Schlüssel dreht sich und die Tür geht auf. Dazwischen brauchen Helfer als Fuchs und Bär ihr Werkzeug: Die Feuerwehr löscht mit dem Schlauch, die Ärztin hört mit dem Hörrohr, die Friseurin schneidet mit der Schere. Fast 200 Paare in zwanzig Themen, vom Bad über die Kita bis zum Bauernhof. Das Spiel wird von selbst leichter oder schwerer.",
  },
  {
    path: "/schatten/",
    title: "Erkennen – Schatten und Tiere für Kinder",
    description: "Welcher Schatten gehört zur Giraffe? Wer schaut da aus dem Busch? Erstes Erkennen für Kleinkinder, ohne Werbung.",
    text: "Ein Bild sucht seinen Schatten unter zwei bis sechs – Tiere, Fahrzeuge, Essen und Dinge; danach schaut ein Tier aus dem Busch oder dem Teich, und das Kind tippt, wer es ist. Antippen oder hinziehen; ein falscher Schatten zeigt kurz, wer er ist. Erst wenige ganz verschiedene Bilder, dann mehr und ähnlichere, sobald das Kind sicher wird, später gedrehte und gespiegelte Schatten und welche unter Papierklappen zum Merken.",
  },
  {
    path: "/socken/",
    title: "Socken-Paare finden – Spiel für Kleinkinder",
    description: "Die Waschmaschine ist fertig: Socken-Paare finden und an die Wäscheleine hängen. Erstes Paare-Suchen für Kleinkinder, ohne Werbung.",
    text: "Die Socken purzeln aus der Waschmaschine. Gleiche Socken klingen gleich; ein Paar hüpft an die Wäscheleine. Erst wenige Paare in bunten Farben, dann mehr, mit Mustern und unter Wäschekörben wie bei Memory – sobald das Kind sicher wird. Danach kommen Fäustlinge, Gummistiefel und Bärenhausschuhe, je ein linker und ein rechter. Das Spiel fängt von selbst an: Die volle Maschine wäscht, die Tür geht auf, die Leine senkt sich, und die Socken liegen auf dem Boden. Tippt das Kind eine an, hebt sie sich und spielt ihren Ton, und findet es die zweite dazu, hängen beide mit Klammern an der Leine. Eine andere Socke ist nie falsch, dann hebt sich einfach die neue. Hängen alle Paare, hüpfen sie einmal vor Freude, die Leine wird aus dem Bild gezogen, und schon purzelt die nächste Wäsche heraus, so lange das Kind mag. Schwerer wird es nur in dem, was es zu sehen und zu merken gibt, nie durch eine Uhr: Aus zwei Paaren werden bis zu sechs, und später verrät nur noch das Muster, welche Socken zusammengehören.",
  },
  {
    path: "/drauflos/",
    title: "Tippzauber – Antipp-Spiel für Bildschirm und Tastatur",
    description:
      "Jede Taste, jedes Tippen und jeder Klick bringt sofort etwas Buntes mit Ton: Buchstaben, Zahlen, Formen, Feuerwerk. Für Kleinkinder, ohne Werbung.",
    text: "Ein Spiel für die Kleinsten, die einfach auf die Tastatur hauen, mit der Maus klicken oder auf den Bildschirm patschen wollen: Was auch immer die kleine Hand trifft, sofort passiert etwas Buntes mit einem Ton, und nichts kann kaputtgehen. Es steht nicht in einem Buch, sondern als Plakat aus dem Spiel neben den Bilderbüchern im Regal und beginnt gleich nach dem Antippen. Drückt das Kind einen Buchstaben, springt er groß und bunt auf die Seite, mit einem hellen Ton, und die Stimme sagt ihn; eine Zahl kommt mit genauso vielen bunten Formen rundherum, drei Sterne um die Drei. Jede andere Taste und jedes Tippen oder Klicken öffnet genau dort eine Überraschung: ein Feuerwerk, ein Geschenk, ein Ei, aus dem ein Tier schlüpft, ein Luftballon, der platzt, Seifenblasen, ein Schmetterling, ein Frosch, der hochspringt und quakt, ein Springteufel aus seiner Kiste, ein Fisch, der aus einer Pfütze hüpft, eine kleine Regenwolke – oder eine bunte Form wie ein Stern, ein Herz, ein Mond oder eine Blume, die mit einem Plopp erscheint. Am häufigsten kommt Feuerwerk, in vielen Arten – eine Rakete, die zu einem lachenden Gesicht zerplatzt, ein sich drehendes Feuerrad, ein Sternenknall, der zu Glitzer knistert –, und jeder Buchstabe und jede Zahl springt mit einem kleinen Funkenkranz aufs Blatt. Bewegt sich die Maus, zieht sie eine kurze Glitzerspur hinter sich her. Es gibt nichts zu finden und nichts falsch zu machen, keine Punkte und kein Ende. Wer schnell nacheinander drückt, sieht mehreres zugleich, jedes mit Platz neben dem anderen – und doch kommen nie zu viele Dinge auf einmal, und dieselbe Taste kommt erst nach einer kleinen Pause wieder. Am besten sitzt das Kind dabei auf dem Schoß eines Großen, der mitstaunt.",
  },
  {
    path: "/buchstaben/",
    title: "Frei tippen – Buchstaben lernen mit der Tastatur",
    description:
      "Das Kind haut auf irgendeine Taste, und sie zeigt ihren Buchstaben mit Bild und Stimme: B wie Bär. Ein Tastatur-Spiel für Babys und Kleinkinder, ohne Werbung.",
    text: "Ein Tastatur-Spiel für Babys und Kleinkinder, die am Computer oder Laptop einfach draufloshauen wollen – am besten auf dem Schoß eines Großen: Welche Taste die kleine Hand auch trifft, es passiert etwas, und nichts ist falsch. Freies Tippen auf der Tastatur oder dem Bildschirm: Jeder Buchstabe kommt mit Bild und Wort, jede Zahl mit Dingen zum Zählen. Auf Wunsch große und kleine Buchstaben, Nachspuren mit dem Finger und Bilder zu einem Thema. Das Spiel beginnt sofort und kennt kein Falsch: Drückt das Kind das B, erscheint der Buchstabe groß auf einer Karte, daneben ein Bär mit seinem Wort, und die Stimme sagt „B wie Bär!“. Drückt es die Drei, liegen neben der Ziffer drei Dinge, zum Beispiel drei Äpfel. Jede andere Taste und jedes Tippen neben die Karte öffnet eine Überraschung: Feuerwerk in vielen Arten, eine Wunderkerze, die ein Herz malt, eine Sternschnuppe, eine Schneeflocke, einen Farbklecks, ein Windrad, einen hüpfenden Ball, ein Geschenk, ein Ei, aus dem ein Tier schlüpft, einen Luftballon, eine Blume, Seifenblasen, einen Schmetterling, einen Frosch, einen Springteufel, einen springenden Fisch oder eine Regenwolke – jedes Mal etwas anderes. Am Tablet stehen die Tasten als große Felder auf dem Bildschirm. Alles Weitere wartet hinter dem Zahnrad oben rechts, das wir Großen gedrückt halten, während das Spiel weiterläuft: ob die Dinge einer Zahl gleich dastehen oder vorgezählt werden, ob der Buchstabe aus Punkten zum Nachspuren erscheint und Sterne dem Finger folgen, und ob die Bilder bunt gemischt kommen oder aus einem Thema wie Tiere, Fahrzeuge, Essen oder Familie. Wer schon weiter ist, schaltet dort auch zweistellige Zahlen ein: Dann machen zwei Tasten eine Zahl, die Zwei und dann die Drei die 23, mit den Dingen in Zehnerreihen. Für den Abend gibt es dort auch eine dunkle Seite mit hellen Buchstaben auf Nachtfarben.",
  },
  {
    path: "/zaehlen/",
    title: "Zählen lernen – Zahlen-Spiel für Kleinkinder",
    description:
      "Jede Taste bringt eine Zahl mit so vielen Dingen zum Zählen: alles auf einmal, vorgezählt, Schritt für Schritt oder selbst gezählt. Ohne Werbung.",
    text: "Ein Zahlen-Spiel auf der Tastatur oder dem Bildschirm: Jede Ziffer zeigt sich mit so vielen Dingen, jede andere Taste bringt eine Zahl von 1 bis 9. Die Dinge kommen alle auf einmal, werden vorgezählt, kommen Schritt für Schritt, oder das Kind tippt jedes an und zählt selbst. Drückt es die Vier, liegen zum Beispiel vier Äpfel neben der großen Ziffer, und die Stimme sagt, wie viele es sind. Wie die Dinge kommen, wählen wir Großen hinter dem Zahnrad oben rechts, das wir gedrückt halten: Bei „Alles sofort“ sind sie gleich da, bei „Vorzählen“ erscheint eins nach dem anderen und wird laut mitgezählt, bei „Schritt für Schritt“ bringt jeder Tastendruck das nächste, und bei „Selbst zählen“ tippt das Kind jedes Ding an, bis am Ende die Ziffer dasteht. Wer mag, lässt die Ziffer erst kommen, wenn dieselbe Zahl gleich noch einmal gedrückt wird, damit zuerst die Menge zählt, oder lässt sie aus Punkten erscheinen, zum Nachspuren mit dem Finger. Für Größere gibt es zweistellige Zahlen: Dann machen zwei Tasten eine Zahl, die Zwei und dann die Drei die 23, und die Dinge liegen in Zehnerreihen, damit man die Zehner sieht. Am Tablet liegen die Zifferntasten groß auf dem Bildschirm. Oder umgekehrt, als „Wo ist die 3?“: Drei Äpfel erscheinen, und das Kind sucht selbst die Taste mit der passenden Zahl – erst bis drei, dann bis fünf und bis neun, sobald es sie sicher findet.",
  },
  {
    path: "/zaehlturm/",
    title: "Zähl-Turm – bis hundert zählen, Zehner für Zehner",
    description:
      "Ein Kran bringt Klotz für Klotz, zehn in jeder Reihe: Stockwerk um Stockwerk wächst ein Haus bis zur Hundert, und die Stimme zählt mit. Ohne Werbung.",
    text: "Ein Zahlen-Spiel zum Bauen, in einem Zug von 1 bis 100: Am Haken eines Krans schwebt ein großer Holzklotz mit einem Fragezeichen: Welche Zahl kommt jetzt? Tippt das Kind auf den Bildschirm oder drückt irgendeine Taste, senkt der Haken ihn an seinen Platz, erst dort zeigt er seine Zahl, und die Stimme zählt. Die Klötze liegen in Zehnerreihen über die ganze Breite des Bildschirms, von links nach rechts. Ist eine Reihe voll, gleitet ein bunter Holzbalken obendrauf, und das Bild rollt nach oben wie in einem Jump-and-Run-Spiel: Darauf entstehen die nächsten zehn, 11 bis 20, 21 bis 30 und so weiter. So sieht man die Zehner ganz von selbst, denn jedes Stockwerk des Hauses ist ein Zehner. Jedes Stockwerk sieht anders aus, mit eigenen Farben und Mustern aus Ziegeln, Steinen, Brettern, Baumstämmen, Punkten, Streifen oder Glas, und kein Klotz sieht aus wie ein anderer: Jeder trägt rund um seine Zahl etwas Eigenes – Katzen- oder Hasenohren, Kopfhörer, eine Krone, Räder, Stacheln wie ein Igel, Blumen, Flügel, eine Fliege, eine Geburtstagskerze oder Wasser, in dem die Zahl schwimmt –, oft mit einem eigenen kleinen Klang. Die Zahl selbst steht auf jedem Klotz gleich groß und klar. Zwei Knöpfe oben rechts in der Ecke, jeder eine Reihe Klötze mit einem Plus oder Minus, lassen uns Große eine Reihe dazulegen – den Rest eines Zehners auf einmal, damit es gleich bei 11, 21 oder 31 weitergeht – oder wieder eine wegnehmen, und mit einem Schieber am rechten Rand schaut man sich die fertigen Stockwerke an. Während das Haus wächst, wird es am Himmel Abend und dann Nacht, und ganz oben steht der Mond. Bei 100 kommt das Dach darauf, aus dem Schornstein steigt Rauch, eine Fahne geht hoch, das Bild zoomt hinaus auf das ganze Haus aus hundert Klötzen, und es gibt einen Pokal. „Nochmal“ baut es wieder von 1 an. Wo das Kind aufgehört hat, bleibt für den nächsten Besuch gespeichert. Es gibt kein Falsch und keine Eile.",
  },
  {
    path: "/mitmachen/",
    title: "Zahlen zum Mitmachen – hüpfen, klatschen, stampfen",
    description: "Bei jeder Zahl hüpft, klatscht oder stampft ein Fuchs- oder Bärenkind genau so oft und zählt laut mit – das Kind macht mit. Ohne Werbung.",
    text: "Ein Zahlen-Spiel zum Mitbewegen: Jede Ziffer auf der Tastatur oder dem Bildschirm bringt ihre Zahl, jede andere Taste irgendeine von 1 bis 9. Ein Fuchs- oder Bärenkind lädt ein – „Hüpf mit!“ – und hüpft, klatscht oder stampft so oft, wie die Zahl sagt, und unter der Ziffer füllt sich für jedes Mal ein Zeichen. Jedes Mal wird laut mitgezählt und kurz gewartet, damit das Kind mitmachen kann. So wird die Zahl zur Menge im eigenen Körper.",
  },
  {
    path: "/woerter/",
    title: "Wörter tippen – erste Wörter für Kleinkinder",
    description:
      "Erste Wörter Buchstabe für Buchstabe tippen: Bär, Ball, Farben und Tu-Wörter. Oder „Wo ist das B?“ – die Taste zum Buchstaben finden. Ohne Werbung.",
    text: "Ein Bild und sein Wort: Das Kind tippt es Buchstabe für Buchstabe auf der Tastatur oder dem Bildschirm. Bildwörter, Farben, Tu-Wörter oder alles gemischt, in drei Längen. Oder nur der erste Buchstabe: „Wo ist das B?“ – die Taste dazu finden. Der Buchstabe, der dran ist, wartet unter dem Bild. Auf dem Tablet stehen statt der ganzen Tastatur ein paar große Tasten daneben: die richtige und zwei bis fünf andere, umso mehr, je sicherer das Kind sie findet, und nach ein paar Versuchen wird die richtige markiert. Jede richtige Taste setzt ihren Buchstaben ins Wort und nennt seinen Namen; eine andere Taste ist kein Fehler, und nach ein paar Versuchen sagt die Stimme den gesuchten Buchstaben noch einmal. Ist das Wort fertig, wird es gesagt und gelobt: Bei einem Farbwort nimmt der Bildschirm seine Farbe an, und ein Tu-Wort wie „Hüpf“ macht das Bild vor und lädt zum Mitmachen ein. Hinter dem Zahnrad, das wir Großen gedrückt halten, wählen wir die Art der Wörter, ihre Länge von höchstens drei, vier oder sieben Buchstaben und ob große, kleine oder beide Buchstaben zu sehen sind.",
  },
  {
    path: "/gross-klein/",
    title: "Wo ist das kleine b? – große und kleine Buchstaben",
    description: "Ein großer Buchstabe sucht sein Kind: Von drei kleinen Buchstaben gehört einer dazu und läuft zu ihm hinüber.",
    text: "Ein Buchstaben-Spiel über große und kleine Buchstaben: Ein großer Buchstabe sucht sein Kind. Unten stehen drei kleine Buchstaben, nur einer gehört zu ihm. Angetippt läuft er zum großen hinüber und stellt sich neben ihn; ein falscher schüttelt den Kopf. Erst sehen die drei ganz verschieden aus, später ähnlich, wie b, d und p. Das Spiel beginnt sofort, und einzustellen gibt es nichts: Tippt das Kind den passenden Buchstaben an oder drückt seine Taste, hüpft er in kleinen Sprüngen hinüber, und die Stimme nennt seinen Namen. Findet das Kind dreimal hintereinander gleich den richtigen, werden die drei einander ähnlicher, und nach einem Griff daneben sind sie wieder deutlich verschieden – so bleibt es weder zu leicht noch zu schwer. Die Buchstaben sind schlicht gezeichnet, ohne Augen und Gesichter, damit der Blick auf ihrer Form bleibt. Nebenbei merkt das Kind, dass das große A und das kleine a zusammengehören.",
  },
  {
    path: "/haende-waschen/",
    title: "Hände waschen für Kinder – Schritt für Schritt",
    description: "Händewaschen mit Kind: Ärmel hoch, Seife, eine Hand seift die andere ein, Wasser fühlen, abspülen, ins Handtuch – und ab zum Essen.",
    text: "Eine Anleitung zum Händewaschen, etwa eine Minute lang, die ganz von selbst im Takt läuft, während das Kind am echten Waschbecken mitwäscht. Sie beginnt im Wohnzimmer, wo Mama ruft, dass es gleich Essen gibt; dann geht es ins Bad und auf den Tritt am Waschbecken, alles mit den Augen des Kinds gesehen. Am Becken zeigt das Bild die eigenen Hände von oben: Die Ärmel werden hochgekrempelt, der Spender gibt Seife in eine Handfläche, und eine Hand seift die andere ein – Handfläche reibt an Handfläche, jede Hand reibt den Rücken der anderen, die Finger greifen ineinander. Mit jedem Reiben verblasst der Schmutz ein wenig, und zusammen dauert das Reiben gut zwanzig Sekunden, so lange, wie Händewaschen dauern soll. Dann geht das Wasser an, und die Finger fühlen, ob es zu kalt oder schon warm ist, bevor die Hände unter den Strahl kommen und der Schaum abgespült wird. Das Wasser geht aus, die Hände schlüpfen ins Handtuch, das sich um sie legt, und dann geht es ab zum Essen. Morgens trägt das Kind sein T-Shirt, abends den Schlafanzug. Über die Leiste unten halten Große an oder springen zu jedem Schritt.",
  },
  {
    path: "/zaehne/",
    title: "Zähneputzen für Kinder – Zahnputzlied mit Timer",
    description:
      "Zähneputzen mit Lied: brüllen wie ein Löwe, dann Schritt für Schritt putzen, bis die Zuckermonster verschwinden. Zahnputz-Timer für Kleinkinder.",
    text: "Ein Zahnputz-Begleiter, so lang wie sein Lied, etwa zwei Minuten: Erst zeigt eine kleine Geschichte, wo die Zuckermonster herkommen – aus einem Apfel und einem Lolli, denn auch ganz normales Essen lässt Zucker an den Zähnen –, dann führen sieben Schritte nach KAI (Kauflächen, außen, innen) durchs Putzen, und die Monster verschwinden. Gleich nach der Zahnpasta erscheint ein Löwe und neben ihm das Kind im Löwenkostüm: Die Stimme sagt, dass wir vor dem Putzen dreimal wie ein Löwe brüllen, ruft vor jedem Mal „Mund weit auf – und brüllen!“, und beide brüllen zusammen, jedes Mal lauter und etwas länger – Kinder brüllen gern mit, und so ist der Mund schon weit offen, bevor die Bürste kommt. Ein Lautstärkemesser neben dem Löwen steigt bei jedem Brüllen höher, und beim letzten platzt er mit einem lustigen Knall. Dabei bildet sich nach und nach weißer Zahnpastaschaum am Zahnfleisch der schon geputzten Zähne, zwischen Lippen und Zähnen, wie beim echten Putzen – so ist der Schaum im eigenen Mund nichts Fremdes mehr. Nach dem Lied wird der Schaum ins Waschbecken gespuckt, ohne mit Wasser nachzuspülen, damit das Fluorid an den Zähnen bleibt. Morgens geht die Sonne auf, abends der Mond, und eine Wochentafel sammelt die Sterne. Das Zahnputzlied singt in der Sprache der App – auf Deutsch, Englisch, Spanisch, Russisch, Chinesisch, Hindi oder Arabisch. Über ⚙️ an der Leiste wählen Große, ob die Geschichte, das Holen der Zahnbürste, das Ausspucken und das Wegräumen jedes Mal dabei sind – das Putzen mit dem Lied bleibt immer.",
  },
  {
    path: "/toepfchen/",
    title: "Töpfchentraining spielerisch – das Töpfchen-Spiel",
    description:
      "Tapsi muss Pipi oder Kaka: Mama und Papa rufen, Hose runter, sitzen, abziehen, Hände waschen – ein Tippen pro Schritt. Ein Stern, wenn es wirklich klappt.",
    text: "Ein Töpfchen-Spiel für Kleinkinder in bewegten Bildern: Tapsi der Fuchs isst und trinkt, merkt, dass er muss, ruft Mama und Papa und geht Schritt für Schritt aufs Töpfchen. Beim Sitzen klatschen Mama und Papa leise, ein Töpfchen-Lied läuft, und Tapsi denkt an einen Wal, der Wasser spritzt, oder an ein Huhn, das ein Ei legt – bis ein grüner Haken „fertig“ sagt: Der Erwachsene tippt an, ob Pipi, Kaka oder beides kam. Am Ende feiert eine Wochentafel echte Erfolge mit einem Stern.",
  },
  {
    path: "/belohnungstafel/",
    title: "Belohnungstafel für Kinder – gestalten und drucken",
    description:
      "Belohnungstafel für Kleinkinder gestalten: Tag, Woche, Monat oder Sterne sammeln, mit Bildern oder eigenen Fotos. Auf A4 zum Ausmalen oder als Fotoposter.",
    text: "Eine Belohnungstafel für Kleinkinder, frei einstellbar: Wochentafel mit Aufgaben und Tagen, Monatstafel als Kalender, Tagestafel für Morgen oder Abend, oder Sterne sammeln, für jede Aufgabe auf einem eigenen Weg zu ihrer Belohnung. Aufgaben als Bilder (Zähne putzen, Töpfchen, Anziehen, im eigenen Bett schlafen …), der Name des Kindes und eine Belohnung, am liebsten Zeit zusammen. Ein Assistent führt Schritt für Schritt zur eigenen Tafel und zeigt jede Wahl als Bild. Am Tablet tippt das Kind ein Feld an, und der Stern springt hinein; zum Ausdrucken als A4 quer oder hochkant, mit Feldern zum Ausmalen und Sternen zum Ausschneiden. Gedruckt wird in Farbe oder schwarz-weiß, und schwarz-weiß ist mehr als ein grauer Ausdruck: Jedes Bild der Tafel ist dafür noch einmal als Ausmalbild gezeichnet, mit klaren, dicken Linien. Das spart Tinte, und das Kind malt seine Tafel selbst bunt. Wer mag, legt ein Foto des Kindes mit auf die Tafel, oben links neben die Überschrift – es bleibt nur auf diesem Gerät und wird nie gesendet. Keine Strafen, nichts wird weggenommen. Oder die ganze Tafel als Fotoposter: ein Bild in 20 × 30, 30 × 40, 30 × 45, 40 × 60 oder 50 × 70 cm, das jede Drogerie auf Fotopapier belichtet – fest und abwischbar, hinter einem Bilderrahmen mit Glas hakt man mit einem Whiteboard-Stift ab, und auf 40 × 60 cm passen Tagesplan und Tafel übereinander. Auf derselben Seite: ein Tagesplan in Bildern und der Countdown „Wie oft noch schlafen?“. Und statt eines Bildes kann eine Aufgabe ein eigenes Foto bekommen – vom eigenen Töpfchen, der Zahnbürste oder der Kita-Tür, das erkennt ein kleines Kind am besten; auch das bleibt nur auf diesem Gerät. Eigene Fotos werden direkt im Browser zugeschnitten, bekommen einen schönen Rahmen, ein paar Worte und auf Wunsch einen kleinen Sticker, und zu jeder Karte steht ein Vorschlag, was man am besten fotografiert – zum Essen etwa den gedeckten Esstisch mit dem eigenen Teller. Die Originale bleiben unter „Meine Fotos“ auf diesem Gerät für die nächste Tafel bereit, ohne Server. Das Fotoposter gibt es hoch oder quer. Unter „Stil“ bekommt die Tafel auf Wunsch einen gemalten Hintergrund, kleine Bilder ringsum am Rand und in der Mitte Platz für die Karten: Sonnenhimmel, Blumenwiese, Meer, Ballons, Wald, Beerengarten oder Sternennacht, oder ein gezeichneter Rand aus Ranken, Wimpeln, Wolken oder für Ostern, Geburtstag, Herbst und Advent – auf dem Bildschirm, auf A4 und auf dem Fotoposter. Dazu Motive, die Kinder lieben: Pferde, Feuerwehr, Dinosaurier, Baustelle, Eisenbahn, Weltraum, Bauernhof, Unterwasserwelt, Einhörner, Piraten, Dschungel, Hund und Katze, Autos, Flugzeuge, Fußball und Pinguine. Danach kommt eine Frage nach der anderen: drucken oder am Bildschirm nutzen? Fest auf einem Bild oder mit Karten zum Austauschen? Wo gedruckt wird – zu Hause auf Papier oder als Fotoposter bei einem Fotoservice nach eigener Wahl, die Seite gibt keinen vor. Am Ende stehen Ideen, wie die Tafel benutzt wird: Aufkleber, die sich wieder ablösen lassen, oder ein abwischbarer Stift, und Klettpunkte für Karten zum Austauschen. Jede Wahl zeigt ein Bild und was dafür und dagegen spricht, und erst am Ende die Vorschau, wie der Druck aussieht. Das Belohnungsfeld hebt sich von den Aufgaben ab, damit das Kind sieht, wofür es sammelt: als Geschenk mit Schleife, im Goldrahmen, als Rosette oder mit Sonnenstrahlen. Die Belohnung bekommt auf Wunsch ein eigenes Foto und eigene Worte, und eine Tafel ohne Belohnung zeigt im Feld Tapsi, der vor Freude im Konfetti in die Luft springt – auch auf dem Ausdruck. Fünf Farbschemas – Sonne, Meer, Wiese, Beere und Nacht – geben Papier, Tageszeiten, Wochenende und Belohnung Farben, die zueinander passen, und das Geschenk der Belohnung leuchtet in einer eigenen Farbe mit passendem Muster.",
  },
  {
    path: "/timer/",
    title: "Visueller Timer für Kinder – Zeitscheibe und Sanduhr",
    description:
      "Ein Timer ohne Zahlen für Kleinkinder: Die rote Scheibe schrumpft, Sand rinnt, Kerzen brennen, bis zu vier Kinder wechseln sich ab. 10 Sekunden bis 3 Stunden.",
    text: "Ein visueller Timer für Kinder, die noch keine Uhr lesen – einer unserer Alltagshelfer. Ein Erwachsener stellt 10 oder 30 Sekunden oder 1 bis 10 Minuten ein, jede andere Zeit bis zu drei Stunden oder eine Uhrzeit, bis zu der es dauert, und das Kind sieht die Zeit vergehen: Die rote Scheibe, wie Kinder sie aus der Kita kennen, wird kleiner, Sand rinnt durch eine große Sanduhr, sechs Kerzen brennen nacheinander herunter, und jede zündet über eine Zündschnur die nächste an, ein Apfelbaum wächst, blüht und trägt Äpfel, eine Pizza wird Stück für Stück gegessen, ein Kinderwecker zählt herunter, ein Spielzeugkran räumt die Spielsachen eins nach dem anderen in die Kiste, der Strahl eines schwebenden Kristalls trägt wie in einem Bauspiel einen Klotz nach dem anderen aus einem Durcheinander langsam an seinen Platz in einem Klötzchenhaus, bis drinnen das Licht angeht, eine Spitzhacke gräbt Klotz für Klotz einen Tunnel durch einen Klötzchenberg, bis die Schatzkiste am Ende aufgeht, ein großer gläserner Aufzug fährt an einem Hochhaus Stockwerk für Stockwerk nach oben, während rote Leuchtziffern wie in einem echten Aufzug langsam die Stockwerke hochzählen, bis zu hundert, und ganz oben geht die Tür auf, bunte Murmeln hüpfen wie auf einem Nagelbrett von Nagel zu Nagel und füllen Reihe für Reihe ein großes Glas, eine Raupe frisst ihr Blatt, eine Blume wächst und blüht, oder die Sonne geht auf. Tippt das Kind aufs Bild, leuchtet kurz auf, was noch bleibt, und klein in der Ecke steht für uns Große die restliche Zeit, und ist sie um, blinkt dort rot 0:00. Eine Leiste ganz unten füllt sich dazu bis zu einem kleinen Fähnchen, und in den letzten Sekunden sammelt sich ein warmes Licht vom Rand her, während leise, steigende Töne bis zum Ende zählen. Zum Abwechseln unter Geschwistern steht die Sanduhr zwischen den Kissen von zwei bis vier Kindern: Die Lampe über dem Kissen, wer dran ist, geht an, das Kissen plustert sich auf und stellt seine Ohren hoch, bis der Sand durch ist, dann ist das nächste Kind dran, und die Sanduhr dreht sich von selbst um. In jedem Bild zum Abwechseln können Sie hinter dem Zahnrad einstellen, wie viele Kinder mitspielen, und jedem Kind einen Namen geben oder ein Foto auswählen, das dann auf seinem Platz steht und nur auf Ihrem Gerät bleibt. Oder zwei bis vier Kinder wechseln sich an einer Kugelbahn ab: Die ganze Runde lang rollt eine Murmel die Zickzack-Bahn hinunter in einen Korb unten, dann dreht eine Kurbel das Brett um, der Korb kommt nach oben, und die Murmel rollt für das nächste Kind wieder hinunter; dessen Becher leuchtet im warmen Licht, die anderen warten im Schatten. Bei jedem Abwechseln steht in der Ecke neben der restlichen Zeit auch, wie lange eine Runde dauert. Oder zwei bis vier Kinder fahren abwechselnd ein Kart über eine Rennstrecke in Form einer Acht, mit Brücke, Tribünen und Startampel: Wer dran ist, fährt eine ganze Runde, so lange wie eingestellt, die gefahrene Strecke färbt sich in seiner Farbe, und an der Ziellinie steigt das Kind aus, und das nächste hüpft hinein. Ist die Zeit um, färbt sich das ganze Bild golden und ein leuchtender Rahmen kommt ringsum, so dass man es auch von weitem sieht, und es klingen ein Jubel und eine fröhliche Melodie. Ein Knopf am Anfang der Leiste oder ein Tippen aufs Bild hält den Timer an, etwa wenn es an der Tür klingelt, und von dort läuft er weiter oder beginnt von vorn. Im Menü stehen die Bilder nach Aufräumen, Klassisch, Natur und Spielen sortiert, und die Bilder zum Abwechseln ganz rechts in einer eigenen Spalte. Ganz vorn steht das Aufräumlied: Fünf Minuten lang flott oder zehn Minuten lang ruhiger singt ein Lied die Minuten herunter, während in einem gemalten Kinderzimmer die Spielsachen Platz für Platz in Spielzeugkiste, Ballkorb, Puppenbett, Garage und Regal hüpfen – es dauert immer so lange wie das Lied, egal welche Zeit eingestellt ist. Für „noch fünf Minuten spielen“, das Warten aufs Essen oder fürs Aufräumen; der Bildschirm bleibt dabei an, und der Timer läuft auch, wenn die Spielzeit vorbei ist.",
  },
  {
    path: "/tagesplan/",
    title: "Tagesplan für Kinder – Tag und Woche in Bildern",
    description:
      "Tagesablauf, Morgen- und Abendroutine oder Wochenplan für Kleinkinder in Bildern oder eigenen Fotos – das Kind hakt ab, was geschafft ist. Zum Drucken.",
    text: "Ein Tagesplan in Bildern (Strukturtafel) für Kleinkinder: die Schritte des Tages als große Bildkarten – was jetzt dran ist, leuchtet, das Kind hakt es ab, wenn es geschafft ist, und die nächste Karte leuchtet. Pläne für die Morgenroutine, die Abendroutine, einen Tagesablauf mit Kita und eine Erst-dann-Tafel entstehen direkt auf dem Blatt, erst der Zeitraum, dann die Tageszeiten; ein Wochenplan zeigt, was an welchem Tag ist, mit Monden für jedes Mal Schlafen bis dahin. Dazu Karten mit Worten für uns Eltern – Mutmach-Sätze am Morgen, Erzählen nach der Kita, Gute-Nacht-Sätze –, und ein kleines ▶ auf der Zahnputz-Karte startet das Zähneputzen mit Lied. Ein Assistent führt in Bildern zum eigenen Plan, und zum Ausdrucken gibt es A4 mit allen Bildern als Karten zum Ausschneiden für eine Klett-Tafel – in Farbe oder schwarz-weiß, wo jede Karte als Ausmalbild mit klaren Linien gezeichnet ist, damit das Kind seinen Plan selbst ausmalt. Auch ein Foto des Kindes kann mit auf den Plan, oben links neben die Überschrift – es bleibt nur auf diesem Gerät und wird nie gesendet. Oder der ganze Plan fest auf einem Bild, nichts zu schneiden: als Fotoposter in 20 × 30, 30 × 40, 30 × 45, 40 × 60 oder 50 × 70 cm, ein ganzer Tag in einer Reihe auch als Panorama 30 × 90 cm; eine Wäscheklammer am Rand zeigt, was jetzt dran ist. Auf derselben Seite: eine Belohnungstafel zum Sterne sammeln und der Countdown „Wie oft noch schlafen?“. Und statt eines Bildes kann eine Karte ein eigenes Foto bekommen – vom eigenen Töpfchen, der Zahnbürste oder der Kita-Tür, das erkennt ein kleines Kind am besten; auch das bleibt nur auf diesem Gerät. Eigene Fotos werden direkt im Browser zugeschnitten, bekommen einen schönen Rahmen, ein paar Worte und auf Wunsch einen kleinen Sticker, und zu jeder Karte steht ein Vorschlag, was man am besten fotografiert – zum Essen etwa den gedeckten Esstisch mit dem eigenen Teller. Die Originale bleiben unter „Meine Fotos“ auf diesem Gerät für den nächsten Plan bereit, ohne Server. Das Fotoposter gibt es hoch oder quer. Unter „Stil“ bekommt der Plan auf Wunsch einen gemalten Hintergrund, kleine Bilder ringsum am Rand und in der Mitte Platz für die Karten: Sonnenhimmel, Blumenwiese, Meer, Ballons, Wald, Beerengarten oder Sternennacht, oder ein gezeichneter Rand aus Ranken, Wimpeln, Wolken oder für Ostern, Geburtstag, Herbst und Advent – auf dem Bildschirm, auf A4 und auf dem Fotoposter. Dazu Motive, die Kinder lieben: Pferde, Feuerwehr, Dinosaurier, Baustelle, Eisenbahn, Weltraum, Bauernhof, Unterwasserwelt, Einhörner, Piraten, Dschungel, Hund und Katze, Autos, Flugzeuge, Fußball und Pinguine. Danach kommt eine Frage nach der anderen: drucken oder am Bildschirm nutzen? Fest auf einem Bild oder mit Karten zum Austauschen? Wo gedruckt wird – zu Hause auf Papier oder als Fotoposter bei einem Fotoservice nach eigener Wahl, die Seite gibt keinen vor. Am Ende stehen Ideen, wie der Plan benutzt wird: Aufkleber, die sich wieder ablösen lassen, oder ein abwischbarer Stift, ein Pfeil für das, was gerade dran ist, und Klettpunkte für Karten zum Austauschen. Jede Wahl zeigt ein Bild und was dafür und dagegen spricht, und erst am Ende die Vorschau, wie der Druck aussieht. Beim Gestalten lässt sich jede Karte einfach an eine andere Stelle ziehen, auch in eine andere Tageszeit oder auf einen anderen Wochentag. Statt des Pfeils können auch Kreise unter jede Karte, so viele, wie das Blatt Tage hängen soll: Hat das Kind einen Schritt geschafft, klebt es einen Aufkleber hinein oder kreuzt ihn mit dem Stift an – wie eine Belohnungstafel, nur ohne Belohnung. Vor jeder Tageszeit steht ein Zeichen – ein Bild, oder eine Uhr, auf der die Stunden von Morgen, Mittag oder Abend farbig markiert sind, für Kinder, die die Uhr gerade kennenlernen. Über achtzig Bildkarten mit Tapsi, dem kleinen Fuchs, stehen zur Wahl, jede mit fröhlichem Gesicht: Anziehen und Ausziehen, Schuhe und Jacke an und aus, Hausschuhe, Mütze und Handschuhe, Gummistiefel, Wickeln, Toilette, Gesicht waschen, Geschirr abräumen – und Stationen des Tages wie Morgenkreis, Snack, Abholen, Tagesmutter, Auto und Bus, Sandkasten, Pfützen, Schlitten, Puzzeln, Kneten, Basteln, Singen, Kochen helfen, Ausruhen, Zoo, Bücherei, Zahnarzt und Friseur. Statt Sonne und Mond gibt es gemalte Zeichen für Morgen, Mittag und Abend: das Licht im Fenster, ein Haus auf dem Hügel bei Tag und bei Nacht, die Tiere, die dann wach sind, oder Hahn, Teller und Bett.",
  },
  {
    path: "/wie-lange-warten/",
    title: "Countdown für Kinder – Wie oft noch schlafen?",
    description:
      "Bis zum Geburtstag, bis Weihnachten oder bis Oma kommt: ein Feld mit dem schlafenden Fuchs- oder Bärenkind für jede Nacht – jeden Morgen kommt ein Stern hinein.",
    text: "Kleine Kinder verstehen „in fünf Tagen“ noch nicht, aber „noch fünfmal schlafen“ schon – und darum zählt dieser Countdown in Nächten. Wartet man nur ein paar Stunden – bis Papa nach Hause kommt –, zählt er Stunden, für jede eine Uhr; bis zum Zoo in sechs Tagen ist es eine Woche voller Nächte; und bis Weihnachten am 24. liegen die Nächte als Monatskalender da. Für jede Nacht bis zum großen Tag steht ein Feld mit einem Bild darin – das Fuchs- oder Bärenkind schläft in seinem Bett – und darunter ein Kreis wie auf der Belohnungstafel. Daneben wartet das Bild vom Tag selbst: Geburtstag, Urlaub, Oma und Opa, der erste Kita-Tag. Jeden Morgen leuchtet das Feld der vergangenen Nacht, das Kind tippt es an, der Hahn kräht, und ein Stern landet im Kreis. So werden die Sterne mehr und die Nächte bis zum großen Tag weniger, bis das Bild groß dasteht. Wir stellen den Tag und das Bild ein, tippen auf ＋ für eine Nacht mehr und auf den Papierkorb für eine weniger, und wer mag, druckt die Nächte aus – in Farbe oder zum Ausmalen – und klebt jeden Morgen einen Sticker in den Kreis. Auch als Fotoposter, quadratisch 30 × 30 cm: einmal bestellt, hängt es fest an der Tür, und die Sterne kommen als Sticker darauf. Die Woche beginnt an dem Tag, den wir wählen, und zählt so viele Nächte, wie es braucht – auch zwei Wochen ab Mittwoch –, jede Nacht auf Wunsch mit ihrem Wochentag; der Monat zeigt jeden Tag als Kalender in Wochenzeilen, ab heute oder einem Tag unserer Wahl, einen Monat lang oder über mehrere Monate. Im selben Regalfach: die Belohnungstafel und der Tagesplan in Bildern.",
  },
  {
    path: "/schnullerfee/",
    title: "Schnullerfee – Schnuller abgewöhnen mit Geschichte",
    description:
      "Eine Vorlesegeschichte in Kapiteln: Tapsi der Fuchs sammelt seine drei Schnuller ein, und nachts tauscht die Schnullerfee sie gegen ein Geschenk.",
    text: "Eine Geschichte zum Vorlesen, Kapitel für Kapitel, wenn der Schnuller gehen soll. Tapsi der Fuchs hat drei Schnuller, einen roten, einen blauen und einen gelben, und mit Schnuller im Mund versteht Mama nur „Mmm-mmm“. Mama und Papa erzählen von der Schnullerfee, die die Schnuller zu den kleinen Babys bringt. Erst wohnt der Schnuller nur noch im Bett und darf nur zum Einschlafen in den Mund. Dann sagt Tapsi selbst, dass die Fee kommen darf, Papa klebt drei Sterne ans Fenster, und jeden Morgen nimmt Tapsi einen ab. Am großen Tag sucht Tapsi alle Schnuller zusammen, legt sie in eine Schachtel, gibt jedem einen Abschiedskuss und stellt sie mit einem gemalten Bild aufs Fensterbrett. Die erste Nacht ist schwer, Tapsi weint, und Mama und Papa bleiben da, trösten und singen. Nachts fliegt die Schnullerfee herein, nimmt die Schachtel und legt ein Geschenk hin: einen Kuschelhasen, der jetzt beim Einschlafen hilft. Tapsi darf den Schnuller vermissen und traurig sein, und Mama und Papa haben Tapsi lieb, mit Schnuller und ohne. Das Buch beginnt mit einer Wahl: diese Geschichte ganz oder als Kurzfassung oder eine zweite Geschichte ohne Fee, in der Tapsi die Schnuller an den Schnullerbaum im Park hängt, auch sie ganz oder kurz; bei jeder steht, wie viele Bilder sie hat und wie lange sie ungefähr dauert, und gelesen wird immer von vorn; eine freundliche Stimme liest jede Seite vor, und wer lieber selbst vorliest, schaltet sie aus und nimmt den Satz unter dem Bild; jedes Tippen blättert weiter.",
  },
  {
    path: "/schnullerfee/kurz/",
    title: "Schnullerfee kurz erzählt – die Kurzfassung",
    description:
      "Die Kurzfassung der Schnullerfee-Geschichte zum Vorlesen: dieselben Bilder von Tapsi dem Fuchs, nur das Wichtigste – in wenigen Minuten gelesen.",
    text: "Die Kurzfassung von „Tapsi und die Schnullerfee“, für Abende, an denen die ganze Geschichte zu lang ist, oder für ein Kind, das sie schon kennt. Sie erzählt dieselbe Geschichte mit denselben Bildern, nur das Wichtigste: Tapsi der Fuchs wurde als Baby mit dem Schnuller getröstet, schlief damit ein und ist jetzt groß. Mama und Papa erzählen von der Schnullerfee, die die Schnuller zu den kleinen Babys bringt und dafür ein Geschenk dalässt, und Tapsi sagt selbst, dass sie kommen darf. Die drei Schnuller kommen in eine Schachtel, jeder bekommt einen Abschiedskuss, und die Schachtel steht mit einem gemalten Bild auf dem Fensterbrett. Die erste Nacht ist schwer, Tapsi weint, und Mama bleibt da. Nachts holt die Fee die Schachtel, am Morgen liegt ein Kuschelhase da, und jeden Abend geht das Einschlafen ein bisschen leichter. Mama und Papa haben Tapsi lieb, mit Schnuller und ohne. Unter jedem Bild steht ein kurzer Satz zum Vorlesen, jedes Tippen blättert weiter, und im Buch „Schnuller stoppen“ steht sie neben der ganzen Geschichte, jede mit der Zahl ihrer Bilder und ihrer ungefähren Dauer.",
  },
  {
    path: "/schnullerfee/baum/",
    title: "Schnullerbaum – Schnuller abgewöhnen ohne Fee",
    description: "Eine Vorlesegeschichte ohne Fee: Tapsi der Fuchs bindet seine drei Schnuller an den Schnullerbaum im Park und sagt Tschüss – ganz oder kurz.",
    text: "Eine Geschichte zum Vorlesen, Kapitel für Kapitel, für Familien, die den Schnuller ohne Fee verabschieden möchten. Tapsi der Fuchs hat drei Schnuller, einen roten, einen blauen und einen gelben. Papa zeigt Tapsi ein Buch mit dem Schnullerbaum, an den Kinder ihre Schnuller hängen, um Tschüss zu sagen. Tapsi will die Schnuller erst nicht hergeben und darf traurig sein. Am Tag bleiben die Schnuller nun im Bett, und Tapsi sucht selbst aus, wann es zum Baum geht, und für jeden Schnuller ein Band. Im Park hebt Papa Tapsi hoch, Tapsi bindet die Schnuller an einen Ast und winkt ihnen zu. In der ersten Nacht weint Tapsi, Mama hält Tapsi, Papa singt, und am Morgen ist Tapsi stolz. Beim Spaziergang besucht Tapsi die Schnuller im Baum. Kürzer als die Geschichte von der Schnullerfee, und auch als Kurzfassung in wenigen Minuten gelesen.",
  },
  {
    path: "/schnullerfee/baum/kurz/",
    title: "Schnullerbaum kurz erzählt – die Kurzfassung",
    description:
      "Die Kurzfassung der Schnullerbaum-Geschichte zum Vorlesen: dieselben Bilder von Tapsi dem Fuchs, nur das Wichtigste – in drei Minuten gelesen.",
    text: "Die Kurzfassung von „Tapsi und der Schnullerbaum“, für Abende, an denen es schnell gehen soll, oder für ein Kind, das die Geschichte schon kennt. Mit denselben Bildern erzählt sie das Wichtigste: Tapsi der Fuchs hat drei Schnuller, Papa zeigt im Buch den Schnullerbaum, und Tapsi sucht selbst aus, wann es dorthin geht. Im Park bindet Tapsi die Schnuller an einen Ast und sagt Tschüss. In der ersten Nacht weint Tapsi und wird gehalten, am Morgen ist Tapsi stolz, und Mama und Papa haben Tapsi lieb, mit Schnuller und ohne.",
  },
  {
    path: "/kita/",
    title: "Kita-Eingewöhnung und Abschied – eine Geschichte",
    description:
      "Eine Vorlesegeschichte in Kapiteln für die Kita-Eingewöhnung und den Abschied am Morgen: Tapsi der Fuchs kommt in die Kita, und Mama kommt immer wieder.",
    text: "Eine Geschichte zum Vorlesen, Kapitel für Kapitel, wenn die Kita beginnt oder der Abschied am Morgen schwerfällt. Mama und Papa erzählen Tapsi dem Fuchs von der Kita, Papa und Tapsi schauen sie sich von außen an, und zusammen packen sie den Rucksack mit Hausschuhen und dem Kuschelhasen. In den ersten Tagen bleibt Mama mit in der Kita, auf einem kleinen Stuhl, während Tapsi Mia kennenlernt, die Erzieherin, und mit Bruno spielt. Dann geht Mama zum ersten Mal kurz hinaus und sagt vorher, dass sie wiederkommt; Tapsi weint, Mia tröstet, und Mama ist bald wieder da. Mia hilft beim Frühstück und pustet aufs Knie, und jeden Tag bleibt Mama etwas länger weg. Ein Kapitel ist das Abschiedsritual, das man jeden Morgen lesen kann: Jacke an den Haken mit dem Stern, einmal fest drücken, ein Kuss auf die Nase, „Ich hole dich nach dem Mittagsschlaf ab“ und Winken am Fenster – Mama schleicht sich nie weg. Dann Tapsis Tag mit Morgenkreis, Turmbauen, Sandkasten, Mittagessen und Mittagsschlaf, und genau danach steht Mama in der Tür. Das Buch beginnt mit einer Wahl: diese Geschichte ganz oder als Kurzfassung oder eine zweite Geschichte über die Eingewöhnung bei einer Tagesmutter, bei Lotta in ihrer Wohnung, auch sie ganz oder kurz; bei jeder steht, wie viele Bilder sie hat und wie lange sie ungefähr dauert, und gelesen wird immer von vorn; eine freundliche Stimme liest jede Seite vor, und wer lieber selbst vorliest, schaltet sie aus und nimmt den Satz unter dem Bild; jedes Tippen blättert weiter. Nach dem Berliner Eingewöhnungsmodell.",
  },
  {
    path: "/kita/kurz/",
    title: "Kita-Eingewöhnung kurz erzählt – die Kurzfassung",
    description:
      "Die Kurzfassung der Kita-Geschichte zum Vorlesen: dieselben Bilder von Tapsi dem Fuchs, nur das Wichtigste – gut für jeden Morgen vor der Kita.",
    text: "Die Kurzfassung von „Tapsi geht in die Kita“, für Morgen und Abende, an denen die ganze Geschichte zu lang ist, oder für ein Kind, das sie schon kennt. Sie erzählt dieselbe Geschichte mit denselben Bildern, nur das Wichtigste: Mama und Papa erzählen Tapsi dem Fuchs von der Kita, und zusammen packen sie den Rucksack mit dem Kuschelhasen. Am ersten Tag bleibt Mama auf einem kleinen Stuhl dabei, während Tapsi Mia kennenlernt, die Erzieherin. Dann geht Mama kurz hinaus und sagt vorher, dass sie wiederkommt; Tapsi weint, Mia tröstet, und Mama ist wieder da, genau wie sie gesagt hat. Jeden Tag bleibt Mama etwas länger weg, und jeden Morgen ist der Abschied gleich: derselbe Weg, ein Kuss auf die Nase, „Ich hole dich nach dem Mittagsschlaf ab“, Mias Hand und Winken am Fenster – Mama schleicht sich nie weg. Nach dem Mittagsschlaf steht Mama in der Tür, wie sie gesagt hat. Unter jedem Bild steht ein kurzer Satz zum Vorlesen, jedes Tippen blättert weiter, und im Buch „Kita-Start“ steht sie neben der ganzen Geschichte, jede mit der Zahl ihrer Bilder und ihrer ungefähren Dauer.",
  },
  {
    path: "/kita/tagesmutter/",
    title: "Eingewöhnung bei der Tagesmutter – eine Geschichte",
    description:
      "Eine Vorlesegeschichte für die Eingewöhnung in der Kindertagespflege: Tapsi der Fuchs geht zu Lotta, der Tagesmutter, und Mama kommt immer wieder.",
    text: "Eine Geschichte zum Vorlesen, Kapitel für Kapitel, wenn das Kind zu einer Tagesmutter kommt oder der Abschied am Morgen schwerfällt. Mama und Papa erzählen Tapsi dem Fuchs von Lotta, die in ihrer Wohnung auf ein paar Kinder aufpasst, Papa und Tapsi besuchen sie, und zusammen packen sie den Rucksack mit Hausschuhen, Wechselsachen und dem Kuschelhasen. Am ersten Tag sitzt Mama auf Lottas Sofa, Tapsi auf ihrem Schoß, und dann klettert Tapsi hinunter und spielt mit Emil Eisenbahn. Ein paar Tage später sagt Mama: „Ich gehe kurz hinaus, dann komme ich wieder.“ Tapsi weint, Lotta nimmt Tapsi in den Arm, und Mama ist wieder da, wie sie gesagt hat. Lotta hilft beim Apfel am großen Küchentisch und bleibt nah, wenn Tapsi traurig ist, und Mama bleibt jeden Tag etwas länger weg. Ein Kapitel ist das Abschiedsritual für jeden Morgen: derselbe Weg zu Lottas Tür, die Jacke an den Haken mit dem Marienkäfer, einmal fest drücken, ein Kuss auf die Nase, „Ich hole dich nach dem Mittagsschlaf ab“, Lottas Hand und Winken am Küchenfenster – Mama schleicht sich nie weg. Dann Tapsis Tag: mit dem Bollerwagen zum Spielplatz, Sandkasten, Nudeln am Küchentisch und Mittagsschlaf in einem kleinen Bett bei Lotta, und genau danach steht Mama da. Im Buch „Kita-Start“ steht sie neben der Geschichte von der Kita, ganz und als Kurzfassung, jede mit der Zahl ihrer Bilder und ihrer ungefähren Dauer.",
  },
  {
    path: "/kita/tagesmutter/kurz/",
    title: "Eingewöhnung bei der Tagesmutter – die Kurzfassung",
    description:
      "Die Kurzfassung der Tagesmutter-Geschichte zum Vorlesen: dieselben Bilder von Tapsi dem Fuchs bei Lotta, nur das Wichtigste – gut für jeden Morgen.",
    text: "Die Kurzfassung von „Tapsi geht zu Lotta“, für Morgen und Abende, an denen die ganze Geschichte zu lang ist, oder für ein Kind, das sie schon kennt. Mit denselben Bildern erzählt sie das Wichtigste: Mama und Papa erzählen Tapsi dem Fuchs von Lotta, der Tagesmutter, die in ihrer Wohnung auf ein paar Kinder aufpasst. Am ersten Tag kommt Mama mit und sitzt auf Lottas Sofa. Ein paar Tage später geht Mama kurz hinaus und sagt vorher, dass sie wiederkommt; Tapsi weint, Lotta tröstet, und Mama ist wieder da. Bald hilft Lotta am großen Küchentisch, und jeden Morgen ist der Abschied gleich: ein Kuss auf die Nase, „Ich hole dich nach dem Mittagsschlaf ab“ und Winken am Küchenfenster. Nach dem Mittagsschlaf bei Lotta steht Mama da, wie sie gesagt hat, und Mama und Papa haben Tapsi lieb, zu Hause und bei Lotta. Unter jedem Bild steht ein kurzer Satz zum Vorlesen, und jedes Tippen blättert weiter.",
  },
  {
    path: "/haare-waschen/",
    title: "Haare waschen ohne Tränen – eine Geschichte",
    description:
      "Eine Vorlesegeschichte in Kapiteln fürs Haarewaschen: Tapsi der Fuchs hält den Waschlappen selbst, sagt „Jetzt!“ und bekommt eine Schaumkrone.",
    text: "Eine Geschichte zum Vorlesen, Kapitel für Kapitel, wenn Haarewaschen Tränen bringt oder Angst macht. Tapsi der Fuchs hat Brei und Sand in den Haaren, und Mama sagt vorher, was heute kommt: erst Wasser, dann Schaum, dann wieder Wasser, und danach das warme Handtuch – nicht jeden Abend, nur heute. Tapsi mag kein Wasser in den Augen, und Mama hört zu. Zuerst wäscht Tapsi dem Kuschelhasen die Haare, mit leerem Becher, und dann Mama mit echtem Wasser. Tapsi sucht den roten Becher und das Apfel-Shampoo aus, fühlt, ob das Wasser warm ist, und hält den Waschlappen selbst vor die Augen. In der Wanne geht der Kopf in den Nacken, die Augen schauen hoch zur Sonne an der Decke, Mama formt eine Schaumkrone für den Handspiegel, und wenn Tapsi „Jetzt!“ sagt, zählt Mama bis drei und spült hinten herunter. Einmal läuft doch ein Tropfen ins Auge: Mama hört sofort auf, trocknet das Gesicht und tröstet, und Tapsi entscheidet, wie es weitergeht. Dann das warme Handtuch, Papa rubbelt die Haare trocken und sagt, was Tapsi selbst geschafft hat. Das Buch beginnt mit einer Wahl: diese Geschichte ganz oder als Kurzfassung oder eine zweite Geschichte unter der Dusche, in der Tapsi auf der Matte sitzt und das Wasser warm und von unten kommt, auch sie ganz oder kurz; bei jeder steht, wie viele Bilder sie hat und wie lange sie ungefähr dauert, und gelesen wird immer von vorn; eine freundliche Stimme liest jede Seite vor, und wer lieber selbst vorliest, schaltet sie aus und nimmt den Satz unter dem Bild; jedes Tippen blättert weiter.",
  },
  {
    path: "/haare-waschen/kurz/",
    title: "Haare waschen ohne Tränen – die Kurzfassung",
    description:
      "Die Kurzfassung der Haarewasch-Geschichte zum Vorlesen: dieselben Bilder von Tapsi dem Fuchs, nur das Wichtigste – kurz vor dem Baden gelesen.",
    text: "Die Kurzfassung von „Tapsi und die Schaumkrone“, für Abende, an denen die ganze Geschichte vor dem Baden zu lang ist, oder für ein Kind, das sie schon kennt. Sie erzählt dieselbe Geschichte mit denselben Bildern, nur das Wichtigste: Tapsi der Fuchs hat Brei und Sand in den Haaren, und Mama sagt vorher, dass heute Haarewaschen ist. Tapsi mag kein Wasser in den Augen, und Mama hört zu. Erst wäscht Tapsi dem Kuschelhasen die Haare, dann gießt Mama in der Wanne langsam warmes Wasser hinten herunter, Tapsi reibt den Schaum selbst ein und sieht im Spiegel eine Schaumkrone. Mit dem Waschlappen vor den Augen sagt Tapsi „Jetzt!“, Mama zählt bis drei und spült, und die Augen bleiben trocken. Läuft doch einmal ein Tropfen ins Auge, hört Mama sofort auf und tröstet. Dann kommt das warme Handtuch, und Mama und Papa haben Tapsi lieb, mit klebrigen Haaren und mit sauberen. Unter jedem Bild steht ein kurzer Satz zum Vorlesen, jedes Tippen blättert weiter, und im Buch „Haare waschen“ steht sie neben der ganzen Geschichte, jede mit der Zahl ihrer Bilder und ihrer ungefähren Dauer.",
  },
  {
    path: "/haare-waschen/dusche/",
    title: "Haare waschen unter der Dusche – eine Geschichte",
    description:
      "Eine Vorlesegeschichte fürs Haarewaschen ohne Badewanne: Tapsi der Fuchs sitzt in der Dusche, der Regen kommt tief von unten, die Augen bleiben trocken.",
    text: "Eine Geschichte zum Vorlesen, Kapitel für Kapitel, für Familien mit Dusche und ohne Badewanne, wenn Haarewaschen Tränen bringt oder Angst macht. Tapsi der Fuchs hat Sand in den Haaren, und Papa sagt vorher, was kommt: heute Abend unter der Dusche, erst die Füße, dann die Haare. Tapsi findet die Dusche laut und mag keinen Regen in den Augen, und Papa hört zu: Der Regen wird sanft und kommt tief unten, und Tapsi sagt, wann. Zuerst spielt Tapsi mit dem Kuschelhasen und einer leeren Gießkanne Duschen und lässt es dann auf Papas Füße regnen. In der Dusche sitzt Tapsi auf einer weichen Matte am Boden, Papa kniet direkt daneben, und der warme Regen kommt zuerst auf die Zehen, dann hält Tapsi die Brause selbst. Kopf nach hinten, die Augen schauen hoch zum Fisch auf den Fliesen, Tapsi reibt den Schaum zu Igelstacheln, hält den Waschlappen vor die Augen und sagt „Jetzt!“, und Papa spült von hinten, nie von oben. Spritzt doch einmal Wasser ins Gesicht, dreht Papa sofort ab, tröstet, und Tapsi wählt: weiter mit der Dusche oder mit dem Becher. Dann das warme Handtuch. Im Buch „Haare waschen“ steht sie neben der Geschichte in der Badewanne, ganz und als Kurzfassung, jede mit der Zahl ihrer Bilder und ihrer ungefähren Dauer.",
  },
  {
    path: "/haare-waschen/dusche/kurz/",
    title: "Haare waschen unter der Dusche – die Kurzfassung",
    description:
      "Die Kurzfassung der Dusch-Geschichte zum Vorlesen: dieselben Bilder von Tapsi dem Fuchs unter der Dusche, nur das Wichtigste – kurz vorher gelesen.",
    text: "Die Kurzfassung von „Tapsi und der warme Regen“, für Abende, an denen die ganze Geschichte vor dem Duschen zu lang ist, oder für ein Kind, das sie schon kennt. Mit denselben Bildern erzählt sie das Wichtigste: Tapsi der Fuchs hat Sand in den Haaren, Papa sagt vorher, dass heute unter der Dusche Haare gewaschen werden, und hört zu, als Tapsi sagt, dass die Dusche laut ist. In der Dusche kommt der warme Regen tief unten zuerst auf die Zehen, Tapsi legt den Kopf zurück und schaut zum Fisch auf den Fliesen, wird mit dem Schaum zum kleinen Igel, sagt mit dem Waschlappen vor den Augen „Jetzt!“, und Papa spült von hinten. Spritzt doch Wasser ins Gesicht, dreht Papa sofort ab und tröstet. Mama und Papa haben Tapsi lieb, mit Sand in den Haaren und mit sauberen. Unter jedem Bild steht ein kurzer Satz zum Vorlesen, und jedes Tippen blättert weiter.",
  },
  {
    path: "/flaeschchen/",
    title: "Fläschchen abgewöhnen – „Tschüss, Fläschchen!“",
    description:
      "Eine Vorlesegeschichte in Kapiteln vom Fläschchen zum Becher: Tapsi der Fuchs sucht sich einen Becher aus, und die Flasche sagt nach und nach Tschüss.",
    text: "Eine Geschichte zum Vorlesen, Kapitel für Kapitel, wenn das Fläschchen gehen soll – für jedes Kind, das aus der Flasche trinkt, ob gestillt oder nicht. Als Baby hat Tapsi der Fuchs in Papas Arm aus der Flasche getrunken, jetzt ist Tapsi groß, und Mama erzählt, dass die Flasche nach und nach Tschüss sagt, nicht alles auf einmal. Tapsi sucht sich einen grünen Becher ohne Deckel aus, übt mit Wasser, kleckert – das ist in Ordnung – und gibt auch dem Kuschelhasen einen Schluck. Zuerst geht die Flasche am Tag: Sie ruht im Schrank, die Milch kommt zum Mittagessen im Becher, und wenn Tapsi doch nach ihr fragt, gibt es eine Umarmung und Spielen im Garten. Dann kommt die Milch am Morgen im Becher, und das Kuscheln auf dem Sofa bleibt. Zuletzt geht die Abendflasche: Milch am Tisch, Zähne putzen, und im Bett ein Buch, ein Lied und der Hase – Tapsi darf traurig sein, und Mama hält Tapsi fest. Nachts gibt es Wasser im Becher und Papas leises Summen. Am Ende waschen Tapsi und Papa die Flasche ein letztes Mal, und Tapsi legt sie in eine Kiste: zur Erinnerung, oder eines Tages für ein Baby. Das Buch beginnt mit der Wahl zwischen der ganzen Geschichte und einer Kurzfassung, bei jeder steht, wie viele Bilder sie hat und wie lange sie ungefähr dauert, und gelesen wird immer von vorn; eine freundliche Stimme liest jede Seite vor, und wer lieber selbst vorliest, schaltet sie aus und nimmt den Satz unter dem Bild; jedes Tippen blättert weiter.",
  },
  {
    path: "/flaeschchen/kurz/",
    title: "Fläschchen abgewöhnen – die Kurzfassung",
    description:
      "Die Kurzfassung der Fläschchen-Geschichte zum Vorlesen: dieselben Bilder von Tapsi dem Fuchs, vom Fläschchen zum Becher – in wenigen Minuten gelesen.",
    text: "Die Kurzfassung von „Tschüss, Fläschchen!“, für Abende, an denen die ganze Geschichte zu lang ist, oder für ein Kind, das sie schon kennt. Sie erzählt dieselbe Geschichte mit denselben Bildern, nur das Wichtigste: Als Baby hat Tapsi der Fuchs in Papas Arm aus der Flasche getrunken, jetzt ist Tapsi groß, und Mama erzählt, dass die Flasche nach und nach Tschüss sagt. Tapsi trinkt den ersten Schluck aus dem grünen Becher. Zuerst ruht die Flasche am Tag im Schrank, und die Milch kommt zum Mittagessen im Becher, dann auch am Morgen. Zuletzt geht die Abendflasche: Milch am Tisch, und im Bett gibt es keine Flasche mehr, sondern den Hasen, ein Buch und Mamas Lied. Tapsi vermisst sie und weint, und Mama hält Tapsi fest; nachts bringt Papa Wasser im Becher. Am Ende legt Tapsi die Flasche in eine Kiste und sagt danke und Tschüss, und Mama und Papa haben Tapsi lieb. Unter jedem Bild steht ein kurzer Satz zum Vorlesen, jedes Tippen blättert weiter, und im Buch „Fläschchen stoppen“ steht sie neben der ganzen Geschichte, jede mit der Zahl ihrer Bilder und ihrer ungefähren Dauer.",
  },
  {
    path: "/grosses-bett/",
    title: "Im großen Bett schlafen – eine Geschichte",
    description:
      "Vorlesegeschichten mit Tapsi dem Fuchs: vom Gitterbett ins große Bett, aus dem Elternbett ins eigene und eine Klappgeschichte zum Einschlafen.",
    text: "Eine Geschichte zum Vorlesen, Kapitel für Kapitel, wenn das Gitterbett zu klein wird und ein großes Bett kommt. Tapsi der Fuchs stößt beim Strecken mit den Füßen ans Ende und klettert über die Stäbe, und Papa ist gleich da. Mama schaut mit Tapsi ein Bilderbuch an und erzählt, dass das große Bett genau dort stehen wird, wo jetzt das Gitterbett steht, und dass der Kuschelhase, die kleine gelbe Decke und ihr Lied mitkommen. Tapsi sucht die blaue Bettwäsche aus, sagt dem Gitterbett Tschüss und danke, reicht Papa beim Aufbauen die Bretter und macht mit Mama das Bett. Ein kleines Gitter hält Tapsi im Bett, ein Nachtlicht in Mondform leuchtet, und das erste Schlafen im großen Bett ist ein Mittagsschlaf. Am Abend ist alles wie immer – Schlafanzug, Zähne, Geschichte, Lied –, und Papa verspricht nachzuschauen und kommt auch. Steht Tapsi nachts auf, bringt Papa Tapsi ruhig zurück, so oft es nötig ist. Mama sitzt beim Einschlafen auf einem Stühlchen am Bett und rückt jeden Abend ein Stück weiter zur Tür, und am Morgen freuen sich alle mit Tapsi. Danach zieht Tapsis Bärenfreund Bruno aus dem Bett der Eltern in sein eigenes, und nach einem bösen Traum kommt Mama sofort, hört zu und bleibt. Ohne Schimpfen, ohne Schreienlassen, ohne Stickerplan. Das Buch „Schlaf gut“ beginnt mit einer Wahl: diese Geschichte oder eine zweite für Familien, deren Kind aus dem Elternbett ins eigene Bett zieht – mit dem Kissen, das nach Zuhause riecht, offener Tür, Papa, der jeden Abend ein Stück weiter weg sitzt, und Morgenkuscheln im großen Bett. Die dritte, „Das letzte Licht im Wald“, ist eine ruhige Klappgeschichte zum Einschlafen: Tapsi und Papa gehen mit der Laterne durch den Abendwald nach Hause, hinter jeder kleinen Tür und jedem Blatt gähnt ein Tier, und mit einem Tippen geht sein Licht aus. Bei jeder steht, wie viele Bilder sie hat und wie lange sie ungefähr dauert, und gelesen wird immer von vorn; eine freundliche Stimme liest jede Seite vor, und wer lieber selbst vorliest, schaltet sie aus und nimmt den Satz unter dem Bild; jedes Tippen blättert weiter.",
  },
  {
    path: "/grosses-bett/eigenes-bett/",
    title: "Im eigenen Bett schlafen – eine Geschichte",
    description:
      "Eine Vorlesegeschichte in Kapiteln aus dem Elternbett: Tapsi der Fuchs zieht ins eigene Bett, mit Hase, Mondlicht und Morgenkuscheln im großen Bett.",
    text: "Eine Geschichte zum Vorlesen, Kapitel für Kapitel, für Familien, die möchten, dass ihr Kind im eigenen Bett schläft statt im Elternbett. Tapsi der Fuchs schläft zwischen Mama und Papa im großen Bett, dreht sich nachts und strampelt, und Papa liegt ganz am Rand. Mama erzählt Tapsi vorher, dass Tapsi bald im eigenen Bett schläft, im eigenen Zimmer, und als Tapsi sagt „Aber ich will bei euch schlafen!“, hört sie zu und nimmt Tapsi in den Arm: Wir sind immer ganz nah. Papa verspricht, dass es jeden Morgen Kuscheln im großen Bett gibt. Tapsi trägt das Kissen, das nach Zuhause riecht, ins neue Bett, der Kuschelhase sitzt darauf, ein Nachtlicht in Mondform leuchtet, und die Tür bleibt offen. Zuerst gibt es dort nur den Mittagsschlaf, und Mama liegt auf dem Teppich daneben. Am Abend ist alles wie immer – Schlafanzug, Zähne, Geschichte, Lied –, Papa liegt neben dem Bett und hält Tapsis Pfote und sitzt dann jeden Abend ein Stückchen weiter weg, bis er an der Tür summt. Kommt Tapsi nachts herüber, nimmt Mama Tapsi in den Arm und bringt Tapsi ruhig zurück, so oft es nötig ist, und bleibt, bis Tapsi schläft. Am Morgen klettert Tapsi stolz zum Kuscheln ins große Bett. Ohne Schimpfen, ohne Schreienlassen, ohne Stickerplan. Im Buch „Schlaf gut“ steht sie neben der Geschichte vom Gitterbett ins große Bett, jede mit der Zahl ihrer Bilder und ihrer ungefähren Dauer; unter jedem Bild steht der Satz zum Vorlesen, und jedes Tippen blättert weiter.",
  },
  {
    path: "/letztes-licht/",
    title: "Das letzte Licht im Wald – Gutenachtgeschichte mit Klappen",
    description:
      "Tapsi der Fuchs und Papa gehen mit der Laterne nach Hause. Hinter jeder Tür und jedem Blatt gähnt ein Tier, und ein Tippen macht sein Licht aus.",
    text: "Eine ruhige Gutenachtgeschichte, gebaut wie ein Klappbuch. Die Sonne ist weg, und Tapsi der Fuchs und Papa gehen mit der Laterne durch den Wald nach Hause. Überall sind noch kleine Lichter an. Einmal auf die runde Tür in der Eiche tippen, und sie geht auf: Das Eichhörnchen gähnt. Noch einmal, die Tür geht zu und das Licht aus. Der Schmetterling hängt unter seinem Blatt, die Hummel liegt in einer Blüte, die sich schließt, das Rehkitz ruht im hohen Gras, die Schnecke macht ihre Haustür zu, die Enten stecken den Schnabel ins Gefieder, kleine Vögel kuscheln sich in eine Reihe, und der Specht hat eine Baumhöhle für sich allein. Nur der Igel steht gerade erst auf. „Schlaf gut. Bis morgen“ kehrt auf jeder dieser Seiten wieder, während der Wald und das Papier des Buchs dunkler werden und der Himmel voller Sterne ist. Zu Hause wartet Mama, Papa zieht die Decke hoch, und das allerletzte Licht ist Tapsis eigenes Fenster, das Ihr Kind ausmacht. Jede Klappe geht auf und zu, so oft man mag, umgeblättert wird nur mit dem Pfeil, und auf den letzten Seiten gibt es nichts mehr anzutippen. Die Tiere schlafen so, wie sie es wirklich tun. Nach der letzten Seite stehen ein paar Worte für Eltern: vor dem Zähneputzen lesen, danach das Gerät weglegen.",
  },
  {
    path: "/abstillen/",
    title: "Abstillen mit Geschichte – Tapsis Milchkette",
    description:
      "Eine Vorlesegeschichte in Kapiteln zum sanften Abstillen: erst die Milch am Tag, dann am Abend, in der Nacht und zuletzt am Morgen – mit Tapsi dem Fuchs.",
    text: "Eine längere Geschichte zum Vorlesen, Kapitel für Kapitel, wenn das Stillen langsam zu Ende gehen soll. Tapsi der Fuchs hat als Baby an Mamas Brust getrunken und ist jetzt groß. Mama erzählt, warum die Milch nun gehen darf: Ihre Brust hat so lange Milch gemacht und möchte ausruhen. Über Tapsis Bett hängt eine Kette mit einem Milchtropfen für jede Stillzeit, und Kapitel für Kapitel geht einer: zuerst die Milch am Tag, wenn Spielen, Essen und der Becher helfen, dann die am Abend, wenn Tapsi mit Buch und Lied einschläft, dann die in der Nacht, wenn Papa tröstet, und zuletzt die am Morgen, mit einem Abschied. Tapsi darf wütend und traurig sein, Mama und Papa bleiben ganz nah. Eine freundliche Stimme liest jede Seite vor, und wer lieber selbst vorliest, schaltet sie aus und nimmt den Satz unter dem Bild. Das Buch „Abstillen“ beginnt mit einer Wahl: diese lange Geschichte als Ganzes oder in einer Kurzfassung mit den wichtigsten Bildern, eine Geschichte für Familien, die nur nachts abstillen, oder eine kurze mit Abschiedsfest für Familien, die an einem festen Tag abstillen. Bei jeder steht, wie viele Bilder sie hat und wie viele Minuten sie ungefähr dauert, und ein Tippen auf „Lesen“ schlägt sie auf. Jedes Tippen blättert eine Seite weiter. Für sanftes Abstillen von Kleinkindern, ohne Druck und ohne Schimpfen.",
  },
  {
    path: "/abstillen/nachts/",
    title: "Nachts abstillen: Die Milch schläft",
    description:
      "Eine Vorlesegeschichte in Kapiteln fürs nächtliche Abstillen: Wenn der Mond scheint, schläft die Milch – nachts tröstet Papa, am Tag trinkt Tapsi weiter.",
    text: "Eine kurze Geschichte zum Vorlesen, Kapitel für Kapitel, für Familien, die nachts abstillen und am Tag weiter stillen. Tapsi der Fuchs trinkt an Mamas Brust, am Tag und auch in der Nacht. Mama erzählt mit einem kleinen Bilderbuch von Mond und Sonne: Wenn der Mond scheint, schläft die Milch, und wenn die Sonne aufgeht, wacht sie wieder auf. Am Tag gibt es Milch und Kuscheln, so viel Tapsi mag, und Papa verspricht, nachts zu kommen. Am Abend trinkt Tapsi noch einmal, winkt dem Mond „Gute Nacht, Milch!“ zu, und Papa liest vor. Wacht Tapsi nachts auf, ist Papa sofort da: Tapsi darf wütend sein und weinen, Papa hält Tapsi fest, gibt einen Schluck Wasser aus dem blauen Becher, trägt Tapsi hin und her und summt, bis Tapsi in seinem Arm einschläft. Am Morgen ist die Milch wieder wach. Nacht für Nacht kommt Papa wieder, und ein paar Nächte später sieht Tapsi den Mond, nimmt den Teddy in den Arm und schläft weiter. Unter jedem Bild steht der Satz zum Vorlesen, das Buch „Abstillen“ beginnt mit der Wahl zwischen ihr, der langen Geschichte, ganz oder kurz, und einer mit Abschiedsfest, jede mit der Zahl ihrer Bilder und ihrer ungefähren Dauer, und jedes Tippen blättert weiter. Ohne Druck, ohne Schimpfen und ohne Uhrzeit – jede Familie hat ihre eigene Nacht.",
  },
  {
    path: "/abstillen/kurz/",
    title: "Abstillen kurz erzählt – Tapsis Milchkette als Kurzfassung",
    description: "Die Kurzfassung der Abstillgeschichte zum Vorlesen: dieselben Bilder von Tapsi dem Fuchs, nur das Wichtigste – in wenigen Minuten gelesen.",
    text: "Die Kurzfassung von „Tapsis Milchkette“, für Abende, an denen die lange Geschichte zu lang ist, oder für ein Kind, das sie schon kennt. Sie erzählt dieselbe Geschichte mit denselben Bildern, nur das Wichtigste: Tapsi der Fuchs hat als Baby an Mamas Brust getrunken und ist jetzt groß, Mama erzählt, dass die Milch gehen darf, und über Tapsis Bett hängt eine Kette mit einem Milchtropfen für jede Stillzeit. Erst geht die Milch am Tag, dann die am Abend, wenn Tapsi mit einem Buch einschläft, dann die in der Nacht, wenn Papa tröstet und summt, und an einem Morgen trinkt Tapsi ein letztes Mal und sagt der Milch danke und Tschüss. Tapsi darf traurig und wütend sein, Mama und Papa halten Tapsi fest, und lieb haben sie Tapsi wie immer. Unter jedem Bild steht ein kurzer Satz zum Vorlesen, jedes Tippen blättert weiter, und in wenigen Minuten ist sie gelesen. Im Buch „Abstillen“ steht sie neben der ganzen Geschichte, und bei jeder steht, wie viele Bilder sie hat und wie lange sie ungefähr dauert.",
  },
  {
    path: "/abstillen/abschied/",
    title: "Abstillen mit Abschiedsfest – Noch dreimal schlafen",
    description:
      "Eine kurze Vorlesegeschichte zum Abstillen an einem festen Tag: Drei Papierherzen zählen die Nächte, dann sagt Tapsi der Milch danke und feiert.",
    text: "Eine kurze Geschichte zum Vorlesen, in vier Kapiteln, für Familien, die an einem festen Tag ganz abstillen möchten statt eine Stillzeit nach der anderen über Wochen. Tapsi der Fuchs ist groß und trinkt noch an Mamas Brust. Mama erzählt: Ihre Brust hat so lange Milch gemacht, und noch dreimal schlafen, dann sagen sie der Milch Tschüss. Tapsi will das nicht, und Mama nimmt Tapsi in den Arm: Traurigsein darf sein. Auf Tapsis Regal stehen drei rote Papierherzen, jeden Morgen nimmt Tapsi eines weg, und bis dahin gibt es noch Milch und langes Kuscheln. Mit Papa backt Tapsi einen Kuchen für das Abschiedsfest. Als das letzte Herz weg ist, trinkt Tapsi ein letztes Mal, ganz langsam, winkt „Danke, Mama-Brust! Tschüss, Milch!“, und dann gibt es Kuchen für alle und einen neuen Becher nur für Tapsi. Am Abend will Tapsi doch Milch, ist wütend und weint, und Mama und Papa halten Tapsi fest, bis keine Tränen mehr kommen. Jeden Tag wird es ein bisschen leichter: Die Milch ist weg, aber Kuscheln bleibt. Unter jedem Bild steht der Satz zum Vorlesen, und jedes Tippen blättert weiter. Ohne Druck und ohne Schimpfen.",
  },
  scene(
    "baustelle",
    "Baustelle",
    "Bagger, Kran und Betonmischer",
    "Der Bagger gräbt, der Kran hebt die Steine hoch, die Walze macht die Straße glatt, und im Bauwagen gibt es Kakao. Zwischen den Maschinen schauen Igel, Maulwurf und Schnecke vorbei, und der Kipper fährt auf Wunsch hinüber in die Stadt.",
  ),
  scene(
    "stadt",
    "Stadt",
    "Bus, Ampel und Polizeiauto",
    "Die Ampel springt von Rot auf Grün, Bus, Polizeiauto und Müllauto fahren durch die Straßen, und zwischen Bäckerei, Kirche und Brunnen sind Oma, Enten und Tauben unterwegs. Auf Wunsch fährt das Feuerwehrauto hinüber zur Feuerwache und der Bus in den Zoo.",
  ),
  scene(
    "bauernhof",
    "Bauernhof",
    "Kuh, Schwein und Traktor",
    "Kuh, Schwein, Pferd, Schaf und Ziege machen ihre Geräusche, der Hahn kräht, und Traktor und Mähdrescher sind auf dem Feld. Rund um den Bauern laufen Gans, Huhn, Küken und Ferkel, und der Traktor fährt auf Wunsch hinüber in den Wald.",
  ),
  scene(
    "hof",
    "Hof am Teich",
    "Ente, Huhn und Windmühle",
    "Am Teich quakt der Frosch und schwimmt die Ente, am Hühnerstall kräht der Hahn, und die Windmühle dreht sich. Lamm, Ferkel, Küken und die Bienen am Bienenstock wollen entdeckt werden, und neben der Vogelscheuche liegt ein Kürbis.",
  ),
  scene(
    "zoo",
    "Zoo",
    "Löwe, Giraffe, Elefant und Affe",
    "Der Löwe mit seinem Jungen, der Elefant mit seinem Kleinen, Giraffe, Zebra und die Pinguine mit ihrem Küken warten darauf, angetippt zu werden. Dazu Panda, Koala, Känguru, Nashorn, Flusspferd, Flamingo, Robbe und eine kleine Bahn – und manchmal kommt der Bus aus der Stadt zu Besuch.",
  ),
  scene(
    "unterwasser",
    "Unterwasser",
    "Wal, Delfin, Krake und Schildkröte",
    "Unter dem Meer schwimmen Wal, Delfin, Hai, Rochen, Krake, Seepferdchen und Clownfisch, und eine Meerjungfrau, ein Taucher und ein U-Boot sind unterwegs. Auf dem Grund liegen eine Schatztruhe, eine Flaschenpost und ein Anker, oben leuchtet der Leuchtturm.",
  ),
  scene(
    "badezimmer",
    "Badezimmer",
    "Badewanne, Dusche und Zahnbürste",
    "In der Badewanne wächst ein Berg aus Schaum, die Quietscheente schwimmt, die Toilette spült, und Zahnbürste und Zahnpasta stehen bereit. Dazu Waschmaschine, Föhn, Töpfchen, Hausschuhe und Badetiere wie Krokodil, Wal und Frosch – ein Bild, das zum eigenen Bad am Abend passt.",
  ),
  scene(
    "wald",
    "Wald",
    "Fuchs, Reh, Igel und Eule",
    "Auf der Lichtung am Bach leben Fuchs, Reh mit Kitz, Hirsch, Dachs, Biber und Wildschwein mit Frischlingen, der Specht klopft, und die Eule ruft. Über die Brücke geht es zum Wegweiser, im Wald wachsen Fliegenpilz und Farn, und manchmal kommt der Traktor vom Bauernhof vorbei.",
  ),
  scene(
    "feuerwache",
    "Feuerwache",
    "Feuerwehrauto, Sirene und Helme",
    "Die Sirene heult, und das Feuerwehrauto rückt aus – mit Feuerwehrfrau, Feuerwehrmann und Feuerwehrhund. Rund um die Wache gibt es Rutschstange, Schlauchturm, Hydrant, Krankenwagen und eine Übungspuppe zu entdecken, und das Feuerwehrauto aus der Stadt kommt auf Wunsch zu Besuch.",
  ),
  scene(
    "weltall",
    "Weltall",
    "Rakete, Astronaut und Mondauto",
    "Auf dem Mond warten Mondauto, Mondbagger, Landefähre und ein Roboterhund, darüber ziehen Erde, Mars und Saturn, eine Sternschnuppe und ein Komet. Ein Astronaut, die Raumstation und ein kleines Alien mit seinem Baby wollen entdeckt werden – und im Gewächshaus wächst eine Weltraumblume.",
  ),
  scene(
    "spielplatz",
    "Spielplatz",
    "Rutsche, Schaukel und Eiswagen",
    "Schaukel, Rutsche, Wippe und Kletterturm kommen in Bewegung, im Sandkasten stehen Sandburg, Eimer, Förmchen und ein kleiner Bagger, und der Eiswagen ist da. Opa, Mama mit dem Kinderwagen, ein Drachen und ein Luftballon sind auch dabei – ein Bild wie der Spielplatz um die Ecke.",
  ),
  scene(
    "kueche",
    "Küche",
    "Toaster, Wasserkocher und Kühlschrank",
    "Der Topf blubbert, der Toast springt hoch, der Wasserkocher kocht, und im Ofen geht der Kuchen auf. Mama, Papa und das Baby sind in der Küche, Katze und Hund auch, und Küchenwecker, Nudelholz, Waage und Mixer warten darauf, ausprobiert zu werden.",
  ),
  scene(
    "supermarkt",
    "Supermarkt",
    "Einkaufswagen, Kasse und Bäckerin",
    "Die Kasse piept, der Einkaufswagen rollt, und das Obst wird auf der Waage gewogen. An der Brottheke steht die Bäckerin, im Kühlregal gibt es Milch und Käse, und Kaugummiautomat, Pfandautomat und der Turm aus Dosen warten aufs Antippen – fast wie beim Einkaufen zusammen.",
  ),
  scene(
    "flughafen",
    "Flughafen und Bahnhof",
    "Flugzeug, Zug und Gepäckband",
    "Auf dem Vorfeld winkt der Einweiser das Flugzeug heran, das Gepäck fährt übers Band, und Tankwagen, Follow-me-Auto, Bus und Taxi sind unterwegs. Am Bahnhof daneben steht der Zug mit Speisewagen, die Bahnhofsuhr tickt, und der Schaffner, die Reisenden und die Pilotin warten auf ihre Reise.",
  ),
  scene(
    "winterbaustelle",
    "Winter-Baustelle",
    "Schneepflug, Bagger, Bauwagen",
    "Die Baustelle im Schnee: Bagger, Kran, Kipper und Gabelstapler arbeiten weiter, während Kinder einen Schneemann bauen und Schlitten fahren. Am Feuerfass ist es warm, am Futterhaus sitzen Blaumeise und Rotkehlchen, und auch ein Iglu und die Fußspuren im Schnee wollen entdeckt werden.",
  ),
  scene(
    "kita",
    "Kita",
    "Garderobe, Puppenwagen und Geburtstagszug",
    "Ein Tag in der Kita: Jacken an die Haken, spielen in der Bauecke, ein Bilderbuch lesen, Mittagessen mit Nudeln und Pudding und danach Mittagsschlaf. Der Geburtstagszug, der Hamster, Trommel, Xylophon und Spieluhr wollen angetippt werden – schön zum Erzählen vor dem ersten Kita-Tag.",
  ),
  scene(
    "kinderarzt",
    "Kinderarzt",
    "Stethoskop, Waage und Pflaster",
    "Beim Kinderarzt wird gemessen und gewogen, mit dem Stethoskop abgehört und mit der Ohrenlampe ins Ohr geschaut, und am Ende gibt es einen Sticker. Im Wartezimmer warten Papa, Kinderwagen, Kugelbahn, Schaukelpferd und ein Aquarium – so wird der nächste echte Besuch ein bisschen vertrauter.",
  ),
  scene(
    "strand",
    "Strand",
    "Sandburg, Leuchtturm, Möwe und Segelboot",
    "Die Wellen rollen, die Möwe ruft, und die Sandburg wächst mit Eimer und Schaufel. Draußen fahren Boot und Schiff, ein Delfin springt, am Strand liegen Krebs, Seestern und Muschel, und es gibt Pommes, Sonnencreme, eine Strandmuschel und den Turm der Rettungsschwimmer.",
  ),
  scene(
    "dinotal",
    "Dinotal",
    "T-Rex, Brachiosaurus und Vulkan",
    "Der T-Rex muss niesen, der Brachiosaurus reckt seinen langen Hals, und im Nest liegen Dino-Eier. Dazu ein Triceratops-Kind, ein Ankylosaurus, ein Flugsaurier-Baby, ein Plesiosaurus im Wasser, eine Höhle, ein Stück Bernstein und riesige Farne – eine Urzeit zum Antippen.",
  ),
  scene(
    "gutenacht",
    "Gute Nacht",
    "Mond, Sterne, Teddy und Spieluhr",
    "Das Bild für den Abend: Alles, was angetippt wird, schläft ein – der Teddy, das Schaukelpferd, der Goldfisch, der Roboter und die Spielsachen –, und wenn alle schlafen, wird das Zimmer dunkel. Mond, Sterne, Glühwürmchen, Spieluhr und Gutenachtbuch machen es leise und gemütlich.",
  ),
  scene(
    "winter",
    "Winter",
    "Schneemann, Schlitten und Eichhörnchen",
    "Im Schnee bauen Kinder einen Schneemann und machen einen Schneeengel, eine Schlittschuhläuferin dreht Runden auf dem Eis, und der Pferdeschlitten fährt vorbei. Bei der Blockhütte warten Opa, Mama mit heißem Kakao, Reh, Hase und Eichhörnchen, und am Vogelhaus sitzen Blaumeise und Rotkehlchen.",
  ),
  scene(
    "herbst",
    "Herbst",
    "Igel, Kastanien, Drachen und Traktor",
    "Der Wind wirbelt die bunten Blätter, der Drachen steigt, und die Wildgänse ziehen über das Bild. Oma, Opa, ein Junge und der Bauer sind draußen, und zwischen Kastanien, Pilzen, Pfütze und Apfelkorb wohnen Igel, Eichhörnchen, Amsel und Regenwurm – sogar ein Kastanienmännchen ist dabei.",
  ),
  scene(
    "ostern",
    "Ostern",
    "Osterhase, Lämmchen und Kirschbaum",
    "Im Garten hat der Osterhase bunte Eier versteckt – ein rotes, ein gelbes, ein grünes und ein blaues wollen gefunden werden. Am Maltisch werden Eier bemalt, Lamm, Küken und Henne sind da, und zwischen Tulpen, Narzissen und Löwenzahn summt die Hummel.",
  ),
];

/**
 * Another address of a published game whose content players can't see yet – a story of a book whose pictures are still
 * in the queue: its texts wait here like an unfinished game's, out of the search pages and `noindex` until it shows.


/** The German texts of every page, as the other languages have theirs. */
export const SEO_DE: SeoTranslation = {
  locale: "de_DE",
  promise: SITE_PROMISE,
  imageAlt: "Eine Fuchs- und eine Bärenfamilie lesen auf einer Picknickdecke zusammen ein Bilderbuch.",
  pages: Object.fromEntries(SEO_TEXTS.map(({ path, ...text }) => [path, text])),
};
