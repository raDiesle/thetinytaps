import type { StoryTranslation } from "../story";

// What Tapsi says in „Snowy Forest“ in Modern Standard Arabic: the English lines of lines.ts, step by step (translated
// with the story, 14 December 2026). Tapsi mostly says "let's" (هيّا ن…) and "your turn" (دورك), because commands to
// the child would differ for a boy and a girl ("حذارِ" instead of "انتبه"). Zippy, the magic sled, is زيبي (feminine,
// like زلاجة).

/** „Snowy Forest“ in Arabic. */
export const TRANSLATION: StoryTranslation = {
  title: "غابة الثلج",
  defaultTurn: "دورك الآن!",
  opening: ["واو! الثلج يغطي الغابة!", "هذا رأس رجل الثلج. لكن أين بطنه؟", "هيّا نبنيه! هل نذهب معًا؟"],
  steps: [
    // 👋
    {
      name: "التلويح لكيكي",
      situation: "مرحبًا! أنا تابسي. وهذه زيبي، زلاجتي السحرية!",
      instruction: "ها هو كيكي قادم! نلوّح بأيدينا – هكذا!",
      turn: "هيّا نلوّح لكيكي معًا!",
      again: "مرحبًا، كيكي!",
      praise: "كيكي يأتي معنا!",
    },
    // 🌲
    {
      name: "الانحناء تحت الأغصان المثلجة",
      situation: "زيبي تنزلق إلى الغابة. ها هي أغصان منخفضة!",
      instruction: "عندما يأتي غصن، ننحني – هكذا!",
      turn: "حذارِ! هيّا ننحني!",
      again: "وننحني مرة أخرى!",
      praise: "مررنا بسلام!",
    },
    // ⚪
    {
      name: "رمي كرات الثلج",
      situation: "أوه! الثلج يسدّ بيوت العصافير.",
      instruction: "نأخذ كرة ثلج ونرميها – هكذا!",
      turn: "دورك الآن – هيّا نرمي!",
      again: "بُوب! عصفور يطلّ!",
      praise: "كل العصافير تستطيع الخروج!",
    },
    // 🪑
    {
      name: "الجلوس",
      instruction: "الآن تنطلق زيبي بسرعة! هيّا نجلس معًا – هكذا!",
      turn: "هيّا نجلس معًا!",
      praise: "نتمسّك جيدًا!",
    },
    // 🎿
    {
      name: "الميل في المنعطفات",
      situation: "زيبي تدور حول الأشجار الصغيرة.",
      instruction: "نميل إلى الجانب ونمدّ يدنا – هكذا!",
      turn: "دورك الآن – هيّا نميل!",
      again: "ووووش! الثلج يطير!",
      praise: "يا لها من رحلة ممتعة!",
    },
    // 🧍
    {
      name: "الوقوف",
      instruction: "ها هي ساحة في الغابة! هيّا نقف معًا – هكذا!",
      turn: "هيّا نقف معًا!",
      praise: "وقفنا!",
    },
    // ⛄
    {
      name: "دحرجة كرة الثلج الكبيرة",
      situation: "ها هي كرة ثلج! يمكن أن تكون بطن رجل الثلج.",
      instruction: "نضع كفّينا عليها وندفع – هكذا!",
      turn: "دورك الآن – هيّا ندفع!",
      again: "إنها تكبر وتكبر!",
      praise: "يا له من بطن كبير!",
    },
    // 🎉
    {
      name: "مرحى!",
      situation: "هوب! الرأس في الأعلى!",
      instruction: "الأيدي إلى الأعلى – مرحى!",
      turn: "هيّا معًا – مرحى!",
      praise: "مرحى لرجل الثلج!",
    },
    // 👋
    {
      name: "التلويح للوداع",
      situation: "الآن تأخذنا زيبي إلى البيت.",
      instruction: "نلوّح مودّعين – هكذا!",
      turn: "هيّا نلوّح معًا!",
      again: "مع السلامة يا رجل الثلج! مع السلامة يا كيكي!",
      praise: "شكرًا على المساعدة! إلى اللقاء قريبًا!",
    },
  ],
};
