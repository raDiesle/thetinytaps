// Every line the games say (in German, or in another language for recordedLines.ts), gathered from their own data:
// the list of what still has to be recorded with ElevenLabs, now that the browser's voice no longer speaks (root
// CLAUDE.md). Shown on /management/ (VoiceList, loaded only there, since it pulls in the
// data of every game). Read from the data itself, so it stays true when lines change; the
// few lines written inline in a component are copied here, and voiceLines.test.ts checks
// that they are still in that file.

import type { StoryChapter, StoryTranslation } from "@/components/ChapterBook";
import { AGAIN_ONLY, AGAIN_OR_NEXT } from "@/components/GameEnd";
import { languageFor } from "@/content/languages";
import type { TargetLanguageId } from "@/content/targetLanguages";
import { byLanguage, type TextsLanguageId } from "@/content/texts";
import { ANIMALS, ANIMAL_TEXTS, GIFT_TEXTS, giverOf, GIVERS } from "@/games/animals/content";
import { GIFTS } from "@/games/animals/gifts";
import { GROW_TEXTS, GROWTHS } from "@/games/animals/growth";
import { HOMES } from "@/games/animals/homes";
import { KIND_ORDER } from "@/games/animals/levels";
import { KIND_QUESTIONS } from "@/games/animals/RoundTopic";
import { SOUND_ANIMALS, SOUND_TEXTS } from "@/games/animals/sounds";
import { PAIRS, TOGETHER_TEXTS } from "@/games/together/pairs";
import { STORIES, texts as elevatorTexts } from "@/games/elevator/content";
import { FILMS } from "@/games/elevator/film/films";
import type { Film } from "@/games/elevator/film/types";
import { TRAIL_LEVELS } from "@/games/elevator/trail/levels";
import type { Station, Way } from "@/games/elevator/trail/types";
import { FEELINGS } from "@/games/feelings/bear";
import { DAYS } from "@/games/feelings/days";
import { SITUATIONS } from "@/games/feelings/kita";
import { ALLTAG_SITUATIONS } from "@/games/feelings/alltag";
import { SELF_SITUATIONS } from "@/games/feelings/selbst";
import { comfortsIn, dayIn, feelingIn, situationIn } from "@/games/feelings/localized";
import { MOOD_SAID } from "@/games/feelings/mood";
import { NEEDS_SAID } from "@/games/feelings/needs";
import { PRAISE as FEELINGS_PRAISE } from "@/games/feelings/shared";
import type { Beat } from "@/games/feelings/story";
import { buildBath } from "@/games/marbles/bath";
import { buildBuilding } from "@/games/marbles/building";
import { buildCircus } from "@/games/marbles/circus";
import { COUNT_LINES as MARBLE_COUNTS } from "@/games/marbles/colors";
import { LEVEL_TEXTS as MARBLE_LEVELS } from "@/games/marbles/content";
import { buildFarm } from "@/games/marbles/farm";
import { buildGarden } from "@/games/marbles/garden";
import { buildKitchen } from "@/games/marbles/kitchen";
import { buildLight } from "@/games/marbles/light";
import { buildMachine } from "@/games/marbles/machine";
import { buildNight } from "@/games/marbles/night";
import { buildSpace } from "@/games/marbles/space";
import { buildTidy } from "@/games/marbles/tidy";
import { buildCarWash } from "@/games/marbles/carwash";
import { buildWater } from "@/games/marbles/water";
import { NOTHING_STEPS as POTTY_NOTHING_STEPS, POTTY_TEXTS, STEPS as POTTY_STEPS, TAPSI, WAIT_SCENES } from "@/games/potty/content";
import { ACTIVITIES, REWARDS, TASKS } from "@/games/rewards/catalog";
import { REWARD_LINES } from "@/games/rewards/lines";
import { SCENES } from "@/games/scenes";
import { SURPRISES } from "@/games/scenes/hideout";
import { SCENE_PHRASES } from "@/games/scenes/phrases";
import { ROADS } from "@/games/scenes/roads";
import { ITEMS as SHADOW_ITEMS, PEEK_ITEMS, SHADOW_TEXTS } from "@/games/shadows/content";
import { SOCK_TEXTS } from "@/games/socks/content";
import { DAYTIME } from "@/games/teeth/daytime";
import { STEPS as TEETH_STEPS } from "@/games/teeth/steps";
import { KITA_STORY } from "@/games/kitastory/kitaStory";
import { SENTENCES as ENCOURAGING_SENTENCES } from "@/games/encourage/content";
import { HAIR_STORY } from "@/games/hairstory/hairStory";
import { NIGHT_MILK } from "@/games/nightmilk/nightMilk";
import { GOODBYE_MILK } from "@/games/milkgoodbye/goodbyeMilk";
import { TREE_STORY } from "@/games/pacifiertree/pacifierTree";
import { SHOWER_STORY } from "@/games/hairshower/hairShower";
import { CHILDMINDER_STORY } from "@/games/childminder/childminder";
import { BOTTLE_STORY } from "@/games/bottlestory/bottleStory";
import { BED_STORY } from "@/games/bedstory/bedStory";
import { LAST_LIGHT_STORY } from "@/games/lastlight/lastLight";
import { NIGHT_WATCH_STORY } from "@/games/nightwatch/nightWatch";
import { SLEEPY_HOUSE_STORY } from "@/games/sleepyhouse/sleepyHouse";
import { SNOW_BLANKET_STORY } from "@/games/snowblanket/snowBlanket";
import { OWN_BED_STORY } from "@/games/ownbed/ownBed";
import { EVERYDAY_STORIES } from "@/games/everyday/stories";
import { MILK_CHAIN } from "@/games/milkchain/milkChain";
import { PACIFIER_STORY } from "@/games/pacifierstory/pacifierStory";
import { DONE_SAY, LION_CALLS, TIDY_SAY } from "@/games/teeth/lines";
import { PRELUDE } from "@/games/teeth/TeethPlay";
import { PICTURE_LINES, SOON_LINE, TURN_LINES } from "@/games/timer/voice";
import { caseLetters, SMALL_PROMPT } from "@/games/letters/CasePlay";
import { NUMBER_FIND_PROMPT } from "@/games/letters/numberFind";
import { STOMP_INVITE } from "@/games/letters/MovePlay";
import { TWO_DIGIT_NUMBERS, TWO_DIGIT_WORDS } from "@/games/letters/twoDigits";
import { HUNDRED } from "@/games/tower/names";
import { type Localized, pick, type Texts } from "@/lib/language";
import { voiceId } from "@/lib/voiceName";
import goodNightFiles from "../components/stimme/*.mp3?glob";
import kitaFiles from "../games/kitastory/stimme/*.mp3?glob";
import hairFiles from "../games/hairstory/stimme/*.mp3?glob";
import hairEnglishFiles from "../games/hairstory/stimme/en/*.mp3?glob";
import nightMilkFiles from "../games/nightmilk/stimme/*.mp3?glob";
import nightMilkEnglishFiles from "../games/nightmilk/stimme/en/*.mp3?glob";
import goodbyeMilkFiles from "../games/milkgoodbye/stimme/*.mp3?glob";
import goodbyeMilkEnglishFiles from "../games/milkgoodbye/stimme/en/*.mp3?glob";
import pacifierTreeFiles from "../games/pacifiertree/stimme/*.mp3?glob";
import pacifierTreeEnglishFiles from "../games/pacifiertree/stimme/en/*.mp3?glob";
import hairShowerFiles from "../games/hairshower/stimme/*.mp3?glob";
import hairShowerEnglishFiles from "../games/hairshower/stimme/en/*.mp3?glob";
import childminderFiles from "../games/childminder/stimme/*.mp3?glob";
import childminderEnglishFiles from "../games/childminder/stimme/en/*.mp3?glob";
import bottleFiles from "../games/bottlestory/stimme/*.mp3?glob";
import bottleEnglishFiles from "../games/bottlestory/stimme/en/*.mp3?glob";
import bedFiles from "../games/bedstory/stimme/*.mp3?glob";
import bedEnglishFiles from "../games/bedstory/stimme/en/*.mp3?glob";
import ownBedFiles from "../games/ownbed/stimme/*.mp3?glob";
import ownBedEnglishFiles from "../games/ownbed/stimme/en/*.mp3?glob";
import lastLightFiles from "../games/lastlight/stimme/*.mp3?glob";
import lastLightEnglishFiles from "../games/lastlight/stimme/en/*.mp3?glob";
import sleepyHouseFiles from "../games/sleepyhouse/stimme/*.mp3?glob";
import sleepyHouseEnglishFiles from "../games/sleepyhouse/stimme/en/*.mp3?glob";
import nightWatchFiles from "../games/nightwatch/stimme/*.mp3?glob";
import nightWatchEnglishFiles from "../games/nightwatch/stimme/en/*.mp3?glob";
import snowBlanketFiles from "../games/snowblanket/stimme/*.mp3?glob";
import snowBlanketEnglishFiles from "../games/snowblanket/stimme/en/*.mp3?glob";
import everydayFiles from "../games/everyday/stimme/*.mp3?glob";
import everydayEnglishFiles from "../games/everyday/stimme/en/*.mp3?glob";
import milkChainFiles from "../games/milkchain/stimme/*.mp3?glob";
import pacifierFiles from "../games/pacifierstory/stimme/*.mp3?glob";
import animalsFiles from "../games/animals/stimme/*.mp3?glob";
import elevatorFiles from "../games/elevator/stimme/*.mp3?glob";
import elevatorEnglishFiles from "../games/elevator/stimme/en/*.mp3?glob";
import timerFiles from "../games/timer/stimme/*.mp3?glob";
import encourageFiles from "../games/encourage/stimme/*.mp3?glob";
import encourageEnglishFiles from "../games/encourage/stimme/en/*.mp3?glob";
import feelingsFiles from "../games/feelings/stimme/*.mp3?glob";
import lettersFiles from "../games/letters/stimme/*.mp3?glob";
import marblesFiles from "../games/marbles/stimme/*.mp3?glob";
import pottyFiles from "../games/potty/stimme/*.mp3?glob";
import shadowsFiles from "../games/shadows/stimme/*.mp3?glob";
import socksFiles from "../games/socks/stimme/*.mp3?glob";
import teethFiles from "../games/teeth/stimme/*.mp3?glob";
import togetherFiles from "../games/together/stimme/*.mp3?glob";

/** Lines of one kind in a game, each once. */
export interface VoiceGroup {
  /** What they are, for the grown-up: „Satz beim Antippen eines Dings“. */
  label: string;
  lines: string[];
  /**
   * Set when the game builds these sentences at play time from parts (a name put into „Wo ist …?“):
   * how. The list holds every whole sentence that can come out.
   */
  built?: string;
  /** What else to know before recording them. */
  note?: string;
}

/** One game and everything it says. */
export interface VoiceGame {
  /** The game's route, as in `CATEGORIES` (src/content/games.ts). */
  href: string;
  groups: VoiceGroup[];
  /**
   * Set when the game's lines are parked (user decision): why, for the management page. A parked game is never
   * recorded – not in RECORDED_GAMES, so `bun run voice make` passes it by – until the user orders exactly its
   * recording, and its lines count neither as open nor in the credits still needed.
   */
  parked?: string;
}

/** A line copied from a component, where it is written inline: voiceLines.test.ts checks it is still there. */
export interface InlineLine {
  text: string;
  /** Its translations, written there too, where the component says it in other languages. */
  translations?: Omit<Localized, "de">;
  /** The file it is written in, from the repository root. */
  file: string;
}

/** Each text once, in the order first said, without empty ones. */
const once = (texts: (string | undefined)[]) => [...new Set(texts.filter((t): t is string => !!t?.trim()).map((t) => t.trim()))];

/** A feelings beat is said as its narration and its line together. */
const beat = (b: Beat) => [b.narration, b.line].filter(Boolean).join(" ");

/** Lines written inline in components, by game route. */
export const INLINE_LINES: Record<string, InlineLine[]> = {
  "/kettenreaktion/": [
    {
      text: "Der Korb ist voll!",
      translations: { en: "The basket is full!", zh: "篮子满啦！", hi: "टोकरी भर गई!", es: "¡La cesta está llena!", ar: "السلة ممتلئة!", ru: "Корзина полна!" },
      file: "src/games/marbles/trackParts.tsx",
    },
    {
      text: "Bumm! Alles umgefallen!",
      translations: {
        en: "Boom! Everything fell over!",
        zh: "砰！全倒啦！",
        hi: "धड़ाम! सब गिर गया!",
        es: "¡Bum! ¡Todo se cayó!",
        ar: "بوم! سقط كل شيء!",
        ru: "Бум! Всё упало!",
      },
      file: "src/games/marbles/ToppleLevel.tsx",
    },
    {
      text: "Hatschi!",
      translations: { en: "Achoo!", zh: "阿嚏！", hi: "आछू!", es: "¡Achís!", ar: "أتشو!", ru: "Апчхи!" },
      file: "src/games/marbles/SneezeLevel.tsx",
    },
    {
      text: "Der Schneemann ist fertig!",
      translations: {
        en: "The snowman is ready!",
        zh: "雪人堆好啦！",
        hi: "स्नोमैन तैयार है!",
        es: "¡El muñeco de nieve está listo!",
        ar: "رجل الثلج جاهز!",
        ru: "Снеговик готов!",
      },
      file: "src/games/marbles/snowTrack.tsx",
    },
    {
      text: "Alle sind im Becken!",
      translations: {
        en: "Everyone is in the pool!",
        zh: "大家都到水池里啦！",
        hi: "सब पानी में पहुँच गए!",
        es: "¡Todos están en la piscina!",
        ar: "الجميع في المسبح!",
        ru: "Все в бассейне!",
      },
      file: "src/games/marbles/slideTrack.tsx",
    },
    {
      text: "Voll! Der Kran hebt alles hoch!",
      translations: {
        en: "Full! The crane lifts everything up!",
        zh: "满啦！吊车把东西全吊起来啦！",
        hi: "भर गया! क्रेन सब कुछ ऊपर उठाती है!",
        es: "¡Lleno! ¡La grúa lo levanta todo!",
        ar: "امتلأ! الرافعة ترفع كل شيء!",
        ru: "Полный! Кран поднимает всё наверх!",
      },
      file: "src/games/marbles/siteTrack.tsx",
    },
    {
      text: "Alle sind auf dem Mond! Sternschnuppen!",
      translations: {
        en: "Everyone is on the moon! Shooting stars!",
        zh: "大家都到月亮上啦！流星来啦！",
        hi: "सब चाँद पर पहुँच गए! टूटते तारे!",
        es: "¡Todos están en la luna! ¡Estrellas fugaces!",
        ar: "الجميع على القمر! شهب!",
        ru: "Все на луне! Падающие звёзды!",
      },
      file: "src/games/marbles/spaceTrack.tsx",
    },
    {
      text: "Die Röhre ist voll!",
      translations: { en: "The tube is full!", zh: "管子满啦！", hi: "नली भर गई!", es: "¡El tubo está lleno!", ar: "امتلأ الأنبوب!", ru: "Трубка полная!" },
      file: "src/games/marbles/colors.ts",
    },
  ],
};

/** The lines written inline in a game's components, in `language` (German where they have no translation). */
const inline = (href: string, language: TargetLanguageId = "de") =>
  INLINE_LINES[href].map((l) => (language === "de" ? l.text : (l.translations?.[language] ?? l.text)));

function scenes(): VoiceGroup[] {
  const words = SCENE_PHRASES.de;
  const items = SCENES.flatMap((s) => s.items);
  const traits = Object.values(words.traits);
  const places = (id: string) => words.places[id];
  return [
    { label: "Sätze beim Antippen eines Dings (Entdecken, Ausmalen)", lines: once(items.flatMap((i) => i.sentences)) },
    { label: "Kettenreaktionen", lines: once(SCENES.flatMap((s) => s.chains ?? []).flatMap((c) => c.steps.map((st) => st.sentence))) },
    { label: "Suchen: Frage", lines: once(items.map(words.whereIs)), built: "„Wo ist …?“ mit dem Namen jedes Dings" },
    { label: "Suchen: gefunden", lines: once(items.map(words.hereIs)), built: "„Das ist …!“ mit dem Namen, davor ein Lob" },
    { label: "Lob", lines: once(words.praise) },
    { label: "Fragen: Frage", lines: once(traits.flatMap((t) => [t.question, t.part])) },
    {
      label: "Fragen: richtig",
      lines: once(SCENES.flatMap((s) => s.items).flatMap((i) => (i.traits ?? []).map((t) => words.traits[t].praise(i)))),
      built: "„… ist rot!“ mit dem Namen jedes Dings, das die Eigenschaft hat",
    },
    { label: "Überraschung im Versteck", lines: once(SURPRISES.map((s) => words.peekaboo(s.found.de))), built: "„Guck-guck!“ und wer drin ist" },
    {
      label: "Fahrzeuge zwischen den Bildern",
      lines: once(
        ROADS.flatMap((road) => {
          const item = SCENES.find((s) => s.id === road.from)?.items.find((i) => i.id === road.item);
          if (!item) return [];
          return [words.drivesTo(item, places(road.to)), words.comesFrom(item, places(road.from)), words.backHome(item, places(road.from))];
        }),
      ),
      built: "Name des Fahrzeugs und Ort",
    },
    { label: "Am Ende", lines: once([words.allColoured, words.allFound, words.goodNight]) },
  ];
}

function letters(language: TargetLanguageId): VoiceGroup[] {
  const de = languageFor(language).pack;
  const words = de.letters.flatMap((l) => l.words.map((w) => ({ l, w })));
  return [
    { label: "Buchstabe mit Wort", lines: once(words.map(({ l, w }) => de.letterSentence(l, w))), built: "Buchstabe, „wie“ und ein Wort dazu" },
    { label: "Buchstabe allein", lines: once(de.letters.map((l) => `${l.spoken}!`)) },
    {
      label: "Wort allein",
      lines: once([...words.map(({ w }) => w.word), ...de.colors.map((c) => c.word), ...de.actions.map((a) => a.word)].map((w) => `${w}!`)),
    },
    { label: "Suchen: Frage", lines: once(de.letters.map(de.findPrompt)), built: "„Wo ist das …?“ mit dem Buchstaben" },
    ...(NUMBER_FIND_PROMPT[language]
      ? [
          {
            label: "Wo ist die 3?: Frage",
            lines: [NUMBER_FIND_PROMPT[language]!],
            note: "Zählen, „Wo ist die 3?“ (L-17): nennt keine Zahl, das Kind zählt selbst.",
          },
        ]
      : []),
    { label: "Mitmachen", lines: once(de.actions.map(de.joinIn)) },
    {
      label: "Mitmachen mit Zahlen",
      lines: [pick(STOMP_INVITE, language)],
      note: "„Hüpf mit!“ und „Klatsch mit!“ kommen von den Tu-Wörtern; das Stampfen hat keins.",
    },
    ...(SMALL_PROMPT[language]
      ? [
          {
            label: "Wo ist das kleine …?",
            lines: once(caseLetters(de).map((l) => SMALL_PROMPT[language]!(l.spoken))),
            built: "„Wo ist das kleine …?“ mit dem Buchstaben",
          },
        ]
      : []),
    { label: "Lob", lines: once(de.praise) },
    { label: "Zahlwörter beim Zählen", lines: once(de.numberWords.map((n) => `${n}!`)) },
    {
      label: "Zahl mit Dingen",
      lines: once([de.zero.sentence, ...de.countables.flatMap((c) => de.numberWords.slice(1).map((_, i) => de.countSentence(i + 1, c)))]),
      built: "Zahl und Ding: „drei Äpfel!“",
    },
    ...(TWO_DIGIT_WORDS[language]
      ? [{ label: "Zweistellige Zahlen", lines: once(TWO_DIGIT_NUMBERS.map(TWO_DIGIT_WORDS[language]!)), built: "die Zahlwörter 10–99" }]
      : []),
    ...(HUNDRED[language] ? [{ label: "Zähl-Turm: hundert", lines: [HUNDRED[language]!] }] : []),
  ];
}

function shadows(language: TargetLanguageId): VoiceGroup[] {
  const texts = pick(SHADOW_TEXTS, language);
  return [
    { label: "Wer sucht seinen Schatten", lines: once(SHADOW_ITEMS.map(texts.search)), built: "Satz mit dem Namen jedes Bilds" },
    { label: "Schatten gefunden", lines: once(SHADOW_ITEMS.map(texts.found)), built: "Satz mit dem Namen jedes Bilds" },
    { label: "Falscher Schatten: wer das ist", lines: once(SHADOW_ITEMS.map(texts.thatIs)), built: "„Das ist …“ mit dem Namen" },
  ];
}

function animals(language: TargetLanguageId): VoiceGroup[] {
  const texts = pick(ANIMAL_TEXTS, language);
  const gifts = pick(GIFT_TEXTS, language);
  const grow = pick(GROW_TEXTS, language);
  const peek = pick(SHADOW_TEXTS, language);
  const sound = pick(SOUND_TEXTS, language);
  const fed = ANIMALS.filter((a) => a.food);
  const housed = ANIMALS.filter((a) => a.home);
  const residents = Object.keys(HOMES).flatMap((id) => ANIMALS.find((a) => a.home === id) ?? []);
  return [
    {
      label: "Art der Runde",
      lines: once(KIND_ORDER.map((kind) => pick(KIND_QUESTIONS[kind], language))),
      note: "Einmal, wenn die Art der Runde wechselt (Z-24).",
    },
    { label: "Füttern: Hunger", lines: once(fed.map(texts.hungry)), built: "Satz mit dem Tier" },
    { label: "Füttern: Frage", lines: once(fed.map(texts.whatEats)), built: "Satz mit dem Tier", note: "Gleich nach „… hat Hunger!“ (Z-24)." },
    { label: "Füttern: richtig", lines: once(fed.map((a) => texts.yummy(a, a.food!))), built: "Satz mit Tier und Futter" },
    { label: "Füttern: falsch", lines: once(fed.map(texts.yuck)), built: "Satz mit dem Tier" },
    { label: "Was gibt uns das Tier?: Frage", lines: once(GIVERS.map(gifts.whatGives)), built: "Satz mit dem Tier" },
    { label: "Was gibt uns das Tier?: richtig", lines: once(GIVERS.map((a) => gifts.gives(a, GIFTS[a.gives!]))), built: "Satz mit Tier und Gabe" },
    {
      label: "Was gibt uns das Tier?: falsch, von wem es kommt",
      lines: once(Object.values(GIFTS).map((g) => gifts.comesFrom(g, giverOf(g)))),
      built: "Satz mit der Gabe und dem Tier, von dem sie kommt",
    },
    { label: "Was wird aus mir?: Frage", lines: once(GROWTHS.map(grow.whatBecomes)), built: "Satz mit dem Kleinen" },
    { label: "Was wird aus mir?: richtig", lines: once(GROWTHS.map(grow.becomes)), built: "Satz mit dem Kleinen und was daraus wird" },
    {
      label: "Was wird aus mir?: falsch, woraus es kommt",
      lines: once(GROWTHS.map(grow.comesFrom)),
      built: "Satz mit dem Großen und woraus es kommt",
    },
    { label: "Zuhause: Frage", lines: once(housed.map(texts.whereLives)), built: "Satz mit dem Tier" },
    { label: "Zuhause: richtig", lines: once(housed.map((a) => texts.movedIn(a, HOMES[a.home!]))), built: "Satz mit Tier und Zuhause" },
    { label: "Zuhause: falsch, wer da wohnt", lines: once(residents.map(texts.livesHere)), built: "Satz mit dem Tier, das dort wohnt" },
    {
      label: "Wer macht das Geräusch?",
      lines: once([sound.listen, ...SOUND_ANIMALS.map(sound.there), ...SOUND_ANIMALS.map(sound.thatIs)]),
      built: "Satz mit dem Tier",
      note: "Z-15: ein Tier ruft hinter dem Vorhang; „Da ist ja …“ und „Das ist …“ wie bei „Wer schaut da raus?“.",
    },
    {
      label: "Wer schaut da raus?",
      lines: once([peek.peek, ...PEEK_ITEMS.map(peek.there), ...PEEK_ITEMS.map(peek.thatIs)]),
    },
  ];
}

/** The chapter books' translations, filled as the languages' texts load. */
const MILK_CHAIN_TEXTS = byLanguage((texts) => texts.milkChain);
const PACIFIER_TEXTS = byLanguage((texts) => texts.pacifierStory);
const KITA_TEXTS = byLanguage((texts) => texts.kitaStory);
const HAIR_TEXTS = byLanguage((texts) => texts.hairStory);
const NIGHT_MILK_TEXTS = byLanguage((texts) => texts.nightMilk);
const GOODBYE_MILK_TEXTS = byLanguage((texts) => texts.goodbyeMilk);
const PACIFIER_TREE_TEXTS = byLanguage((texts) => texts.pacifierTree);
const HAIR_SHOWER_TEXTS = byLanguage((texts) => texts.hairShower);
const CHILDMINDER_TEXTS = byLanguage((texts) => texts.childminder);
const BOTTLE_TEXTS = byLanguage((texts) => texts.bottleStory);
const BED_TEXTS = byLanguage((texts) => texts.bedStory);
const OWN_BED_TEXTS = byLanguage((texts) => texts.ownBed);
const LAST_LIGHT_TEXTS = byLanguage((texts) => texts.lastLight);
const SLEEPY_HOUSE_TEXTS = byLanguage((texts) => texts.sleepyHouse);
const NIGHT_WATCH_TEXTS = byLanguage((texts) => texts.nightWatch);
const SNOW_BLANKET_TEXTS = byLanguage((texts) => texts.snowBlanket);
const EVERYDAY_TEXTS = byLanguage((texts) => texts.everydayStories);

/** Every everyday story's lines, one group per section, its sections named with the story (`src/games/everyday`). */
function everydayStories(language: TargetLanguageId): VoiceGroup[] {
  return EVERYDAY_STORIES.flatMap((story) => {
    const translations = Object.fromEntries(Object.entries(EVERYDAY_TEXTS).flatMap(([l, stories]) => (stories?.[story.id] ? [[l, stories[story.id]]] : [])));
    return chapterBook(story.chapters, language, translations, "en").map((group) => ({ ...group, label: `${story.id}: ${group.label}` }));
  });
}

/**
 * A chapter book read aloud (`ChapterBook`'s `voice`): each page's sentence, in `language` where it is translated, else
 * in the book's first language, German or English (which recordedLines.ts leaves out there).
 */
function chapterBook(
  chapters: StoryChapter[],
  language: TargetLanguageId,
  translations: Partial<Record<TextsLanguageId, StoryTranslation>> = {},
  first: "de" | "en" = "de",
): VoiceGroup[] {
  const translation = language === first ? undefined : translations[language as TextsLanguageId];
  return chapters.map((chapter) => ({
    label: `Kapitel „${chapter.title}“`,
    lines: once(chapter.pages.map((page) => translation?.pages[page.id] ?? page.text)),
  }));
}

function timer(language: TargetLanguageId): VoiceGroup[] {
  // A new picture's lines come English first and are left out of a language they are not translated into yet (Tidy Up).
  const said = (lines: Texts[]) => once(lines.filter((line) => line[language] !== undefined).map((line) => pick(line, language)));
  const pictures = Object.values(PICTURE_LINES);
  return [
    { label: "Am Anfang eines Bildes", lines: said(pictures.map((p) => p.start)) },
    { label: "Kurz vor dem Ende", lines: said([SOON_LINE]), note: "Zur Glocke, eine Minute vor dem Ende oder im letzten Fünftel einer kurzen Zeit (H-49)." },
    { label: "Am Ende eines Bildes", lines: said(pictures.map((p) => p.end)) },
    {
      label: "Abwechseln, Kugelbahn und Rennstrecke",
      lines: said(TURN_LINES),
      note: "„Wer fängt an?“, während die Lampen auslosen, dann wer anfängt; „Tauschen! …“ bei jedem Wechsel, auf der Kugelbahn auch zum Hasen- und Froschkind.",
    },
  ];
}

function together(language: TargetLanguageId): VoiceGroup[] {
  const texts = pick(TOGETHER_TEXTS, language);
  return [
    // Z-25: the question is the pair's wish, what the one above wants to do, never naming the partner.
    { label: "Was jemand vorhat", lines: once(PAIRS.map(texts.question)), built: "„Die Blume hat Durst.“ – ein Satz je Paar, ohne das Gegenstück zu nennen" },
    { label: "Richtig", lines: once(PAIRS.map(texts.right)), built: "Satz mit beiden" },
    { label: "Falsch: wozu es gehört", lines: once(PAIRS.map(texts.belongs)), built: "Satz mit dem Gewählten und wozu es gehört" },
  ];
}

function feelings(language: TargetLanguageId): VoiceGroup[] {
  const comforts = comfortsIn(language);
  const feelings = FEELINGS.map((f) => feelingIn(f, language));
  const situations = SITUATIONS.map((s) => situationIn(s, language));
  const selfSituations = SELF_SITUATIONS.map((s) => situationIn(s, language));
  const everyday = ALLTAG_SITUATIONS.map((s) => situationIn(s, language));
  const days = DAYS.map((d) => dayIn(d, language));
  return [
    // „Wie geht's dir?“ and „Was brauche ich?“ are games of their own in the book, but share this game's recordings
    // (stimme/).
    { label: "Wie geht's dir?", lines: once(MOOD_SAID.map((line) => pick(line, language))) },
    { label: "Was brauche ich?", lines: once(NEEDS_SAID.map((line) => pick(line, language))) },
    { label: "Zu Hause: Fragen", lines: once(feelings.flatMap((f) => f.questions)) },
    { label: "Zu Hause: liebe Dinge", lines: once(feelings.flatMap((f) => f.comforts.map((c) => comforts[c].narration))) },
    { label: "Zu Hause: nicht so gute Ideen", lines: once(feelings.flatMap((f) => f.instead.map((i) => i.answer))) },
    { label: "Zu Hause: Ende", lines: once(feelings.map((f) => `${f.end.narration} ${f.end.line}`)) },
    { label: "Kindergarten: Geschichte", lines: once(situations.flatMap((s) => [...s.intro, ...s.steps.flatMap((st) => st.beats), ...s.outro].map(beat))) },
    { label: "Kindergarten: Fragen", lines: once(situations.flatMap((s) => s.steps.map((st) => st.question))) },
    { label: "Kindergarten: nicht so gute Ideen", lines: once(situations.flatMap((s) => s.steps.map((st) => st.instead.answer))) },
    {
      label: "Mehr Gefühle: Geschichte",
      lines: once(selfSituations.flatMap((s) => [...s.intro, ...s.steps.flatMap((st) => st.beats), ...s.outro].map(beat))),
    },
    { label: "Mehr Gefühle: Fragen", lines: once(selfSituations.flatMap((s) => s.steps.map((st) => st.question))) },
    { label: "Mehr Gefühle: nicht so gute Ideen", lines: once(selfSituations.flatMap((s) => s.steps.map((st) => st.instead.answer))) },
    { label: "Neue Szenen: Geschichte", lines: once(everyday.flatMap((s) => [...s.intro, ...s.steps.flatMap((st) => st.beats), ...s.outro].map(beat))) },
    { label: "Neue Szenen: Fragen", lines: once(everyday.flatMap((s) => s.steps.map((st) => st.question))) },
    { label: "Neue Szenen: nicht so gute Ideen", lines: once(everyday.flatMap((s) => s.steps.map((st) => st.instead.answer))) },
    { label: "Lob", lines: once(pick(FEELINGS_PRAISE, language)) },
    { label: "Tagesgeschichten", lines: once(days.flatMap((d) => [...d.scenes.map((s) => s.before.text), d.end])) },
  ];
}

/** The group of the films written English first: recorded in English, translated only on request. */
export const ENGLISH_FILMS = "Filme (zuerst Englisch)";

function elevator(): VoiceGroup[] {
  const house = STORIES.flatMap((story) => [
    story.need.say,
    ...story.steps.flatMap((step) => [step.ask, step.done, ...(step.tasks ?? []).flatMap((task) => [task.wish?.ask, task.done])]),
  ]);
  const trail: (string | undefined)[] = [];
  const station = (s: Station) => {
    trail.push(s.ask, s.done);
    if (s.kind === "obstacle" && s.befriends) trail.push(s.befriends.say);
    if (s.kind === "obstacle" && s.weather) trail.push(s.weather.end);
  };
  const way = (w: Way) => {
    trail.push(w.say);
    w.stations.forEach(station);
  };
  for (const level of TRAIL_LEVELS) {
    trail.push(level.away.say, level.finale.say);
    for (const s of level.stations) {
      if (s.kind === "fork") {
        trail.push(s.ask);
        s.ways.forEach(way);
      } else station(s);
    }
  }
  return [
    { label: "Aufzug-Geschichten", lines: once(house) },
    { label: "Weg-Abenteuer", lines: once(trail) },
    { label: "Filme", lines: once(FILMS.filter((f) => !f.first).flatMap(filmLines)) },
    { label: ENGLISH_FILMS, lines: once(FILMS.filter((f) => f.first === "en").flatMap(filmLines)) },
    { label: "In allen Geschichten", lines: once(Object.values(elevatorTexts)) },
  ];
}

/** Everything a film says, along every way the child's picks can take it. */
function filmLines(film: Film): (string | undefined)[] {
  const lines: (string | undefined)[] = [film.end];
  const walk = (picks: string[]) => {
    const scenes = film.scenes(picks);
    for (const scene of scenes) lines.push(...scene.beats.flatMap((b) => [b.ask, b.say]));
    // A choice not picked yet (the last scene's): go on along each of its options.
    const choice = scenes.at(-1)?.choice;
    if (!choice || scenes.filter((s) => s.choice).length <= picks.length) return;
    lines.push(choice.ask);
    for (const option of choice.options) {
      lines.push(option.say);
      walk([...picks, option.id]);
    }
  };
  walk([]);
  return lines;
}

function marbles(language: TargetLanguageId): VoiceGroup[] {
  const machines = [
    buildMachine,
    buildKitchen,
    buildGarden,
    buildBuilding,
    buildCircus,
    buildSpace,
    buildLight,
    buildBath,
    buildFarm,
    buildNight,
    buildTidy,
    buildCarWash,
  ];
  const events = [...machines.flatMap((build) => build().events), ...buildWater().stretches.flatMap((s) => s.events)];
  return [
    { label: "Erster Satz jedes Levels", lines: once(Object.values(MARBLE_LEVELS).map((l) => l.intro[language])) },
    { label: "Sätze der Maschinen", lines: once([...events.map((e) => e.say?.[language]), ...inline("/kettenreaktion/", language)]) },
    { label: "Farbenbahn zählt", lines: once(MARBLE_COUNTS.map((l) => l[language])) },
  ];
}

function teeth(): VoiceGroup[] {
  const daytimes = Object.values(DAYTIME);
  return [
    {
      label: "Vor dem Putzen",
      lines: once([...daytimes.map((d) => d.hello), ...Object.values(PRELUDE).map((p) => p.cue?.de), ...LION_CALLS.map((call) => call.de)]),
    },
    { label: "Am Ende", lines: once([DONE_SAY.de, TIDY_SAY.de, ...daytimes.map((d) => d.after)]) },
    { label: "Putzschritte", lines: once(TEETH_STEPS.map((s) => s.cue)), note: "Nur wenn das Lied nicht lädt: sonst singt das Lied die Schritte." },
  ];
}

function potty(language: TargetLanguageId): VoiceGroup[] {
  const texts = pick(POTTY_TEXTS, language);
  const name = pick(TAPSI.name, language);
  const which = ["pipi", "kaka", "both", "unsure"] as const;
  return [
    {
      label: "Schritte",
      // Both stories: the one when nothing came ends on a step of its own (Tapsi playing), which went unrecorded for weeks.
      lines: once([...POTTY_STEPS, ...POTTY_NOTHING_STEPS].flatMap((s) => which.map((w) => texts.steps[s.id](name, w)))),
      built: "Satz mit Tapsis Namen, je nach Pipi oder Kaka",
    },
    { label: "Gedanken beim Warten", lines: once(WAIT_SCENES.map((s) => texts.scenes[s.id])) },
    { label: "Für die Großen", lines: once([texts.finish, texts.askSaid, texts.nothing, texts.star, ...Object.values(texts.said)]) },
  ];
}

function socks(language: TargetLanguageId): VoiceGroup[] {
  const texts = pick(SOCK_TEXTS, language);
  return [{ label: "Alle Sätze", lines: once([texts.start, ...texts.pair, texts.done]) }];
}

function rewards(): VoiceGroup[] {
  return [
    {
      label: "Namen der Aufgaben, Schritte und Belohnungen",
      lines: once([...TASKS, ...ACTIVITIES, ...REWARDS].map((t) => t.label.de)),
      note: "Eigene Namen, die Eltern eintippen, lassen sich nicht vorher aufnehmen.",
    },
    {
      label: "Sätze auf der Tafel und im Tagesplan",
      lines: once([...Object.values(REWARD_LINES).map((line) => line.de), "Noch einmal schlafen", "Noch 2-mal schlafen:", "Noch 3-mal schlafen:"]),
      built: "Ein Satzanfang, danach der Name einer Aufgabe oder Belohnung",
    },
    {
      label: "Countdown: wie oft noch schlafen",
      lines: ["Noch einmal schlafen, dann", "Noch 2-mal schlafen, dann", "Noch 3-mal schlafen, dann", "Noch 4-mal schlafen, dann", "Noch 5-mal schlafen, dann"],
      built: "Wie oft noch schlafen, danach der Name des großen Tages (Geburtstag, Urlaub, Oma und Opa)",
    },
  ];
}

/** The German recordings of the games in src/content/recordedLines.ts, by file name (the hash of the line). */
const RECORDED = new Set(
  [
    goodNightFiles,
    elevatorFiles,
    teethFiles,
    animalsFiles,
    feelingsFiles,
    shadowsFiles,
    togetherFiles,
    marblesFiles,
    pottyFiles,
    socksFiles,
    lettersFiles,
    milkChainFiles,
    pacifierFiles,
    kitaFiles,
    timerFiles,
    hairFiles,
    nightMilkFiles,
    goodbyeMilkFiles,
    pacifierTreeFiles,
    hairShowerFiles,
    childminderFiles,
    bottleFiles,
    bedFiles,
    ownBedFiles,
    lastLightFiles,
    sleepyHouseFiles,
    nightWatchFiles,
    snowBlanketFiles,
    everydayFiles,
    encourageFiles,
    // What is written English first and not yet translated into German stays English in this list, so its English
    // recording (`en-<hash>`) counts too: its hash is the English line's. A German translation's recording lies in the
    // folder itself, beside the others' German ones – reading only the English folder listed every translated and
    // recorded story as still to record (December 2026; voiceLines.test.ts).
    elevatorEnglishFiles,
    hairEnglishFiles,
    nightMilkEnglishFiles,
    goodbyeMilkEnglishFiles,
    pacifierTreeEnglishFiles,
    hairShowerEnglishFiles,
    childminderEnglishFiles,
    bottleEnglishFiles,
    bedEnglishFiles,
    ownBedEnglishFiles,
    lastLightEnglishFiles,
    sleepyHouseEnglishFiles,
    nightWatchEnglishFiles,
    snowBlanketEnglishFiles,
    everydayEnglishFiles,
    encourageEnglishFiles,
  ].flatMap((files) => Object.keys(files).map((file) => file.slice(file.lastIndexOf("/") + 1, -4).replace(/^en-/, ""))),
);

/** The games and groups of `games` with only the lines that have no German recording yet. */
export const stillToRecord = (games: VoiceGame[]): VoiceGame[] =>
  games.flatMap((game) => {
    const groups = game.groups.flatMap((g) => {
      const lines = g.lines.filter((line) => !RECORDED.has(voiceId(line)));
      return lines.length ? [{ ...g, lines }] : [];
    });
    return groups.length ? [{ ...game, groups }] : [];
  });

/**
 * Every game that speaks, with all it says in `language` (German for the list on /management/), recorded or not
 * (stillToRecord leaves out what is). In another language a game says what it has no translation of in German, so
 * those lines come out German here too; recordedLines.ts leaves them out. Lebendige Bilder, Zähne putzen, Kleine
 * Abenteuer, the Belohnungstafel and the lines of all games are listed in German only (the first is
 * parked, recordedLines.ts reads the others' translations itself). Bewegungsabenteuer is not here: its stories list
 * Tapsi's lines themselves.
 */
export function voiceLines(language: TargetLanguageId = "de"): VoiceGame[] {
  return [
    {
      href: "/bilder/",
      groups: scenes(),
      parked:
        "Geparkt (Entscheidung November 2026): Die Bilder antworten mit ihren Geräuschen, die gut passen, und erzählen nichts. Aufgenommen würden höchstens Sätze, die Menschen im Bild selbst sagen („Hallo, hier ist der Kinderarzt!“) – und auch die nur, wenn du es ausdrücklich für Lebendige Bilder sagst.",
    },
    { href: "/buchstaben/", groups: letters(language) },
    { href: "/schatten/", groups: shadows(language) },
    { href: "/tiere/", groups: animals(language) },
    { href: "/zusammen/", groups: together(language) },
    { href: "/gefuehle/", groups: feelings(language) },
    { href: "/kleine-abenteuer/", groups: elevator() },
    { href: "/kettenreaktion/", groups: marbles(language) },
    { href: "/zaehne/", groups: teeth() },
    { href: "/toepfchen/", groups: potty(language) },
    { href: "/socken/", groups: socks(language) },
    { href: "/belohnungstafel/", groups: rewards() },
    { href: "/timer/", groups: timer(language) },
    { href: "/abstillen/", groups: chapterBook(MILK_CHAIN, language, MILK_CHAIN_TEXTS) },
    { href: "/schnullerfee/", groups: chapterBook(PACIFIER_STORY, language, PACIFIER_TEXTS) },
    { href: "/kita/", groups: chapterBook(KITA_STORY, language, KITA_TEXTS) },
    { href: "/haare-waschen/", groups: chapterBook(HAIR_STORY, language, HAIR_TEXTS, "en") },
    { href: "/abstillen/nachts/", groups: chapterBook(NIGHT_MILK, language, NIGHT_MILK_TEXTS, "en") },
    { href: "/abstillen/abschied/", groups: chapterBook(GOODBYE_MILK, language, GOODBYE_MILK_TEXTS, "en") },
    { href: "/schnullerfee/baum/", groups: chapterBook(TREE_STORY, language, PACIFIER_TREE_TEXTS, "en") },
    { href: "/haare-waschen/dusche/", groups: chapterBook(SHOWER_STORY, language, HAIR_SHOWER_TEXTS, "en") },
    { href: "/kita/tagesmutter/", groups: chapterBook(CHILDMINDER_STORY, language, CHILDMINDER_TEXTS, "en") },
    { href: "/flaeschchen/", groups: chapterBook(BOTTLE_STORY, language, BOTTLE_TEXTS, "en") },
    { href: "/grosses-bett/", groups: chapterBook(BED_STORY, language, BED_TEXTS, "en") },
    { href: "/grosses-bett/eigenes-bett/", groups: chapterBook(OWN_BED_STORY, language, OWN_BED_TEXTS, "en") },
    { href: "/letztes-licht/", groups: chapterBook(LAST_LIGHT_STORY, language, LAST_LIGHT_TEXTS, "en") },
    { href: "/das-haus-schlaeft/", groups: chapterBook(SLEEPY_HOUSE_STORY, language, SLEEPY_HOUSE_TEXTS, "en") },
    { href: "/wer-ist-wach/", groups: chapterBook(NIGHT_WATCH_STORY, language, NIGHT_WATCH_TEXTS, "en") },
    { href: "/schnee-deckt-zu/", groups: chapterBook(SNOW_BLANKET_STORY, language, SNOW_BLANKET_TEXTS, "en") },
    { href: "/alltagsgeschichten/", groups: everydayStories(language) },
    {
      href: "/mutmach-saetze/",
      groups: [
        {
          label: "Ein Mutmach-Satz groß gezeigt",
          lines: ENCOURAGING_SENTENCES.map((sentence) => pick(sentence.text, language)),
          note: "Tapsis Stimme liest den Satz, sobald er groß gezeigt wird (P-01); warm und ruhig, wie ein Elternteil ihn sagt.",
        },
      ],
    },
    {
      href: "",
      groups: [
        {
          label: "Wenn die Spielzeit vorbei ist (alle Spiele)",
          lines: ["Gute Nacht! Die Spielzeit ist vorbei."],
          note: "Hier ist die Liste der einzige Ort des Satzes: der Gute-Nacht-Bildschirm (GameShell) spielt bis zur Aufnahme nur das Schlaflied.",
        },
        {
          label: "Am Ende eines Levels (alle Spiele)",
          lines: [AGAIN_OR_NEXT.de, AGAIN_ONLY.de],
          note: "Kurz nachdem „Nochmal“ und „Weiter“ erscheinen (GameEnd, A-24); „Nochmal?“ allein, wo es kein „Weiter“ gibt.",
        },
      ],
    },
  ];
}
