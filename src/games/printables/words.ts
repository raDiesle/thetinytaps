import { byLanguage } from "@/content/texts";
import { type EnglishFirst, useAppLanguage } from "@/lib/language";

// Every text of „Zum Ausdrucken“ (ideas P-02 to P-17), written English first. The other six app languages live in
// `printables.<lang>.ts` beside this file, loaded with the game's page as the part „printables“ (`texts-<lang>-printables.ts`),
// never with the code: about two hundred lines in seven languages would be every visitor's download. Their type is
// `PrintablesWords`, so a key missing in a language fails the typecheck.
//
// The rules of the research „mutmach-saetze“ hold for every sentence: what a grown-up says to a small child, short and
// plain, never praise of a fixed trait („so clever“), never a comparison, never love on a condition, and nothing that
// changes for boy or girl – nor for the grown-up saying it: I-, we- or impersonal sentences, no past tense, no
// adjective about the child (in Arabic no second-person verb, in Hindi the subjunctive or a dative instead of a
// gendered verb). „Mein Körper gehört mir“ and „Du bist gut, so wie du bist“ stand as sentences only, never as a title.

/** The texts in English, by key. */
export const EN = {
  // The sheets' names on their cards, and the sorts over them.
  sheetCards: "Encouragement Cards",
  sheetSelf: "My Own Words",
  sheetWhy: "Why These Words",
  sheetFeelings: "Feelings Poster & Wheel",
  sheetColour: "Feelings to Colour In",
  sheetCalm: "Calm-Down Cards",
  sheetComfort: "How Can I Comfort?",
  sheetMakeUp: "Making Up Again",
  sheetWait: "I'm Next!",
  sheetKita: "My Day Until Pick-Up",
  kindWords: "Kind words",
  kindFeelings: "Feelings",
  kindTogether: "With others",

  // P-02: the cards' sentences that are not on the poster, and for every card when it fits.
  loveAngry: "I love you, even when you're angry.",
  with: "I love being with you.",
  matter: "You matter to me.",
  asYouAre: "You're good just as you are.",
  onlyOne: "There's only one of you.",
  ideas: "Your ideas count.",
  scared: "Being scared is okay too.",
  comeGo: "Feelings come and go.",
  comfortYou: "I'll comfort you.",
  practice: "Practice helps.",
  notYet: "Not yet – maybe soon.",
  steps: "Step by step.",
  time: "You can take your time.",
  rebuild: "It fell down? Let's build it again.",
  again: "Trying again is good.",
  watch: "First watch, then try.",
  ready: "You decide when you're ready.",
  hand: "I'll hold your hand.",
  sayNo: "Saying no is okay.",
  stop: "Stop means stop.",
  tell: "You can tell me anything.",
  together: "Together we can do it.",
  back: "I'll come back.",
  makeUp: "After a quarrel, we make up.",
  belong: "You belong with us.",
  night: "Good night – I'm close by.",
  whenLove: "Any time, just like that",
  whenGlad: "In the morning, or when you meet again",
  whenLoveAngry: "After a meltdown, once it's calm again",
  whenWith: "While playing together",
  whenMatter: "On a busy day, or when a baby comes",
  whenAsYouAre: "When your child feels less than others",
  whenOnlyOne: "When your child wants to be like someone else",
  whenIdeas: "When your child suggests something",
  whenCry: "When tears come",
  whenAngry: "When anger gets big",
  whenScared: "Before something new or loud",
  whenComeGo: "When a feeling seems to last forever",
  whenComfortYou: "After a fall or a bump",
  whenTry: "When your child tries something new",
  whenPractice: "When something doesn't work yet",
  whenNotYet: "When your child says “I can't”",
  whenSteps: "Before something big, like a long walk",
  whenTime: "When the morning gets rushed",
  whenMistakes: "When something goes wrong",
  whenRebuild: "When a tower or a puzzle falls apart",
  whenAgain: "After a try that didn't work",
  whenCourage: "At the pool, the doctor's, anything new",
  whenWatch: "When your child holds back and looks",
  whenReady: "When your child isn't ready yet",
  whenHand: "On the way to something scary",
  whenBody: "When a game gets too wild",
  whenSayNo: "When someone wants a hug or a kiss",
  whenStop: "During tickling and rough play",
  whenHelp: "When your child gets stuck",
  whenTell: "At bedtime, when the day is told",
  whenTogether: "With a big job, like tidying up",
  whenTeam: "When you do a job together",
  whenBack: "Saying goodbye at daycare",
  whenMakeUp: "After a quarrel, once you're both calm",
  whenBelong: "When someone new joins the family",
  whenNight: "At bedtime, when the light goes out",
  jarTitle: "Encouragement Jar",
  jarHow: "Each morning, pick one card – a grown-up reads it out.",
  cardsHow: "Cut out the cards and put them in a jar. The small line on each card says when it fits.",

  // P-04: sentences an older child says after the grown-up.
  selfHelp: "I can ask for help.",
  selfAgain: "I'll try again.",
  selfAngry: "I can be angry – but no hitting.",
  selfBody: "My body belongs to me.",
  selfNo: "I can say no.",
  selfBreak: "I can take a break.",
  selfWait: "I can wait – then it's my turn.",
  selfNeed: "I can say what I need.",
  whenSelfHelp: "When your child is stuck",
  whenSelfAgain: "After something didn't work",
  whenSelfAngry: "When anger comes",
  whenSelfBody: "When a game gets too wild",
  whenSelfNo: "When something feels wrong",
  whenSelfBreak: "When it all gets too much",
  whenSelfWait: "When someone else has the toy",
  whenSelfNeed: "When your child is upset and can't say why",
  selfHow: "For children from about four: say the sentence first, and your child says it after you – never make them.",

  // P-11 and P-17: the feelings, how one notices them, the poster, the wheel and the pages to colour in.
  happy: "Happy",
  sad: "Sad",
  angry: "Angry",
  afraid: "Scared",
  tired: "Tired",
  excited: "Excited",
  calm: "Calm",
  proud: "Proud",
  noticeHappy: "a big smile, a bouncy body",
  noticeSad: "tears, a heavy body, wanting a hug",
  noticeAngry: "a hot tummy, tight fists",
  noticeAfraid: "a racing heart, wanting to hide",
  noticeTired: "heavy eyes, yawning",
  noticeExcited: "a fluttery tummy, can't sit still",
  noticeCalm: "slow breathing, soft hands",
  noticeProud: "standing tall, wanting to show",
  feelingsTitle: "How do I feel?",
  feelingsParents: "Name the feeling and stay with it: “You're sad. I'm here.”",
  wheelTitle: "My feelings wheel",
  wheelHow: "Cut out the wheel and the pointer, fix the pointer in the middle with a paper fastener, and the child turns it to today's feeling.",
  colourTitle: "How do I feel today?",
  colourParents: "The child colours in the face that fits today. Ask while colouring – don't explain.",
  whereTitle: "Where do you feel it?",
  whereParents: "Ask, don't explain: “Where is your anger? What colour is it?”",

  // P-12: what helps when a feeling gets too big, and the cosy corner's sign.
  calmBreathe: "Breathe in slowly, blow out long.",
  calmHug: "Ask for a hug.",
  calmDrink: "Drink a glass of water.",
  calmRest: "Snuggle under a blanket.",
  calmCorner: "Go to the cosy corner.",
  calmSong: "Sing a quiet song.",
  calmAir: "Go outside for fresh air.",
  calmMove: "Jump and stamp it out.",
  calmCount: "Count to three on your fingers.",
  calmJar: "Shake the glitter jar and watch it settle.",
  whenCalmBreathe: "When anger or fear gets big",
  whenCalmHug: "When it's all too much",
  whenCalmDrink: "After crying hard",
  whenCalmRest: "When tired and grumpy",
  whenCalmCorner: "When your child wants quiet – never as a punishment",
  whenCalmSong: "Before sleep, or when sad",
  whenCalmAir: "When the room feels too full",
  whenCalmMove: "When anger needs to get out",
  whenCalmCount: "When a big feeling comes fast",
  whenCalmJar: "When everything whirls inside",
  calmHow: "Practise calming down together first – later your child can do it alone.",
  cornerTitle: "Cosy Corner",
  cornerLine: "Come in whenever you like – alone or together.",

  // P-14: comforting another child.
  comfortAsk: "Go over and ask: “Are you okay?”",
  comfortTeddy: "Bring your teddy.",
  comfortSit: "Sit down next to your friend.",
  comfortStroke: "Stroke their back – if they like it.",
  comfortHug: "Give a hug – if they want one.",
  comfortGrownUp: "Get a grown-up.",
  comfortHow: "Show how others feel (“Lina is sad, her dad just left.”) and praise the doing: “You brought her your bear.”",

  // P-13: making up after a quarrel.
  makeUpStop: "Stop. First, calm down.",
  makeUpSay: "Say what's wrong: “I wanted the spade too.”",
  makeUpSolve: "Find a way together: take turns, or get another spade.",
  makeUpGood: "Make it good again: a hug if both like, or build together.",
  makeUpHow: "No “Say sorry!” on command: help your child find their own way to make it good again.",

  // P-15: the waiting card and „first you, then me“.
  waitCard: "I'm next!",
  waitHow: "Put the card by the toy: whoever has it goes next. Nobody has to grab or hold on tight.",
  turnTitle: "First you, then me",
  turnPlay: "You play.",
  turnGive: "You pass it on.",
  turnMine: "Now it's my turn.",
  waitParents: "For older children, the app's timer helps with taking turns.",

  // P-16: the day at daycare until pick-up, the goodbye and the heart for the bag.
  kitaArrive: "Arrive",
  kitaWave: "Wave goodbye",
  kitaPlay: "Play",
  kitaEat: "Eat",
  kitaSleep: "Rest",
  kitaOutside: "Play outside",
  kitaPickUp: "Pick-up!",
  kitaHow: "Cut out the strip: your child can point to how far the day has come. The last picture is always pick-up.",
  ritualTitle: "Our goodbye",
  ritualLine: "Hug twice, wave once at the window.",
  heartTitle: "Thinking of you",
  heartHow: "Colour in the heart – a grown-up slips it into the bag in the morning.",

  // P-05: the page for grown-ups.
  whyP1:
    "We say these sentences to our own children, and we chose each one with care. They come from what researchers and family counsellors have found about how small children grow strong – not from what sounds nicest on a poster.",
  whyP2:
    "That's why it says “Trying is great” here and never “You're so clever”. Praise for a fixed trait makes children careful: they stop trying what might fail. Praise for the trying, the effort and the next step helps them believe they can grow.",
  whyP3:
    "Every feeling is allowed – only the hitting isn't. A child who hears “It's okay to be angry” learns to name the feeling and let it pass, with us beside them.",
  whyP4:
    "The sentences come from the grown-up. Little ones take on the voice of the people who love them, and only later talk themselves into courage. So the “I” sentences are for children from about four, and always concrete: “I'll try again”, never “I'm the best”.",
  whyP5:
    "No sentence compares, none asks a child to be good first, and none is different for boys or girls. Print what fits your family and leave out what doesn't.",
  whySources: "What we read",
} as const;

/** A key of the game's texts. */
export type WordKey = keyof typeof EN;

/** The game's texts in one other language, every key translated. */
export type PrintablesWords = Record<WordKey, string>;

/** The other languages' texts, filled as the part „printables“ loads with the page. */
const WORDS = byLanguage((texts) => texts.printables);

/** A text of this game: a key of `EN`, or a text already in every language (the poster's ten sentences). */
export type Words = WordKey | EnglishFirst;

/** The game's texts in the app language: English where a language's part is not loaded (offline, never kept). */
export function useWords(): (words: Words) => string {
  const { id } = useAppLanguage();
  return (words) => (typeof words === "string" ? (WORDS[id]?.[words] ?? EN[words]) : (words[id] ?? words.en));
}
