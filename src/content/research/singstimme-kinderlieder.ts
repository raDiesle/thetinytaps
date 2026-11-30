import type { Research } from "./types";

export const singstimmeKinderlieder: Research = {
  id: "singstimme-kinderlieder",
  area: "kinder",
  date: "2026-11-30",
  emoji: "🎤",
  title: "Welche Singstimme passt zu Kinderliedern – angenehm, verständlich, zum Mitsingen?",
  question:
    "Die ersten Takes des deutschen Aufräumlieds klangen sehr hoch und etwas künstlich (Rückmeldung des Nutzers, 30. November 2026). Gibt es eine allgemeine Empfehlung, welche Stimme Kinder am liebsten hören, am besten verstehen und am leichtesten mitsingen – und was heißt das für die Lieder aus Suno?",
  method:
    "Am 30. November 2026 aus Suchtreffern zu bekannter Forschung und Fachliteratur zusammengetragen, nur aus Zusammenfassungen und Auszügen, keine Studie ganz gelesen: Trainor (1996) und Trainor, Clark, Huntley & Adams (1997) zum Singen für Säuglinge (McMaster), Corbeil, Trehub & Peretz (2013, Frontiers) zur fröhlichen Stimme; zur Verständlichkeit hoher Töne Smith & Scott (1980) nach Collister & Huron (2008) und der Überblick in Music & Science (2021); zum Stimmumfang kleiner Kinder Smith (1963) und Rutkowski (1986) nach Music Education Research International, Unterlagen der Universität Bamberg und der Lehrerfortbildung Baden-Württemberg, und Mohrs „Handbuch der Kinderstimmbildung“ (Schott) nur aus einer Lernkarten-Zusammenfassung. Dass Kinder Töne einer Frauen- oder Kinderstimme genauer nachsingen als einer Männerstimme (Green 1990, Journal of Research in Music Education), ist aus der Erinnerung an die bekannte Studie, nicht in dieser Suche nachgelesen. Was Suno betrifft, ist die Beschreibung seines Werkzeugs `audio-create` selbst gelesen.",
  findings: [
    "Am meisten zählt die Wärme, nicht die Tonhöhe: Säuglinge hörten am längsten den Liedern zu, deren Stimme Erwachsene als am liebevollsten einschätzten, und eine fröhliche Stimme hält ihre Aufmerksamkeit mehr als die Frage, ob gesungen oder gesprochen wird (Trainor 1996; Corbeil, Trehub & Peretz 2013). Eltern, die für ihr Kind singen, singen dabei etwas höher und langsamer – aber mit ihrer eigenen, natürlichen Stimme.",
    "Zu hoch schadet der Verständlichkeit: Ab etwa f'' (F5) verstanden Hörer gesungene Vokale nur noch halb so gut (Smith & Scott 1980), weil die Obertöne dann zu weit auseinander liegen, um die Vokale zu tragen. Ein Kinderlied, dessen Worte das Kind verstehen soll, bleibt deutlich darunter.",
    "Kleine Kinder singen am leichtesten in einem kleinen Raum etwa von c' oder d' bis a' (C4/D4–A4; Smith 1963, Rutkowski 1986); mit sechs Jahren reicht die Stimme etwa von f' bis d'', deutsche Liedlisten für die Grundschule setzen d' bis f'' an. Die Melodie soll sich in kleinen Schritten bewegen.",
    "Deutsche Kinderstimmbildung warnt zugleich vor zu tief gesetzten Liedern: Wer immer in der Sprechlage singt, verliert die Höhe (Mohrs „Bruststimmfalle“). Gemeint ist die Lage der Melodie, nicht eine schrille Stimme – d' bis a' ist für Kinder nicht tief.",
    "Eine erwachsene Frauenstimme singt genau in der Lage der Kinder und wird am genauesten nachgesungen; eine Männerstimme singt dieselbe Melodie eine Oktave tiefer, was kleinen Kindern das Treffen der Töne schwerer macht (Green 1990, nicht nachgelesen). Fürs Zuhören allein taugt eine warme Männerstimme genauso.",
    "Für Suno heißt das: eine einzige warme, natürliche erwachsene Stimme in entspannter Mittellage, deutlich ausgesprochen, wie ein Elternteil, der mit dem Kind singt – keine Kinderstimme, kein Chor, kein Auto-Tune. Unsere ersten Takes beschrieben nur „one warm friendly lead voice“ und überließen Suno Geschlecht und Lage; `audio-create` nimmt dafür `vocal_gender` (male, female).",
    "Ist eine Stimme einmal gut, bleibt sie für alle Lieder und Sprachen dieselbe: aus dem ersten guten Lied eine private „Style Persona“ machen (H-157), sonst singt jedes Lied jemand anderes.",
  ],
  topics: [],
  games: [],
  excluded: [
    {
      title: "Eine Kinderstimme singen lassen",
      why: "Kinderstimmen aus Suno klingen schnell künstlich oder quäkig und sind schwerer zu verstehen; der Nutzer fand schon die hohe Erwachsenenstimme unangenehm. Kinder singen mit, wenn ein Erwachsener vorsingt.",
    },
    {
      title: "Ein Chor",
      why: "Mehrere Stimmen verwischen die Worte, und ein Kleinkind soll einer Stimme folgen.",
    },
  ],
  ideas: ["H-119", "H-157"],
  sources: [
    {
      label: "Trainor (1996): Infant preferences for infant-directed versus noninfant-directed playsongs and lullabies",
      url: "https://trainorlab.mcmaster.ca/publications/pdfs/trainor_1996.pdf",
    },
    {
      label: "Trainor, Clark, Huntley & Adams (1997): The acoustic basis of preferences for infant-directed singing",
      url: "https://trainorlab.mcmaster.ca/publications/pdfs/trainor_et_al_1997.pdf",
    },
    {
      label: "Corbeil, Trehub & Peretz (2013): Speech vs. singing – infants choose happier sounds (Frontiers)",
      url: "https://www.frontiersin.org/articles/10.3389/fpsyg.2013.00372/pdf",
    },
    {
      label: "Collister & Huron (2008): Comparison of word intelligibility in spoken and sung phrases",
      url: "https://d-scholarship.pitt.edu/19444/1/EMR000050a%2DCollister%2DHuron.pdf",
    },
    { label: "Music & Science (2021): vowel modification and intelligibility in sopranos", url: "https://doaj.org/article/dfa5d909f8754993ae7d237b90b28648" },
    {
      label: "Music Education Research International: young children's singing range (Smith 1963, Rutkowski 1986)",
      url: "https://usf.edu/arts/music/documents/meri-archives/962-meri-02pp11-20.pdf",
    },
    {
      label: "Lehrerfortbildung Baden-Württemberg: Liedliste, Tonumfang d' bis f''",
      url: "https://www.lehrerfortbildung-bw.de/u_mks/musik/gs/bp2016/fb1/7_liedliste/liste_mit_liedvorschlaegen.pdf",
    },
    { label: "Schott: Handbuch der Kinderstimmbildung", url: "https://www.schott-music.com/en/handbuch-der-kinderstimmbildung-noc39283.html" },
    {
      label: "Music and the Child: Children Singing and Children's Songs",
      url: "https://courses.lumenlearning.com/suny-music-and-the-child/chapter/chapter-5-children-singing-and-childrens-songs/",
    },
  ],
};
