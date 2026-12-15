import type { StoryTranslation } from "../story";

// What Tapsi says in „Snowy Forest“ in Hindi: the English lines of lines.ts, step by step (translated with the story,
// 14 December 2026). Tapsi speaks as "we" (चलो …) and gives the child requests (फेंको), because "I do" and "you did"
// would differ for a boy and a girl. Zippy, the magic sled, is ज़िप्पी (feminine, like स्लेज).

/** „Snowy Forest“ in Hindi. */
export const TRANSLATION: StoryTranslation = {
  title: "बर्फ़ीला जंगल",
  defaultTurn: "अब तुम्हारी बारी!",
  opening: ["देखो, जंगल में बर्फ़ गिरी है!", "ये रहा स्नोमैन का सिर। पर उसका पेट कहाँ है?", "चलो, उसे बनाएँ! साथ चलें?"],
  steps: [
    // 👋
    {
      name: "कीकी को हाथ हिलाना",
      situation: "नमस्ते! मैं टैप्सी हूँ। और ये है ज़िप्पी, मेरी जादुई स्लेज!",
      instruction: "देखो, कीकी आ रहा है! चलो, हाथ हिलाएँ – ऐसे!",
      turn: "तुम भी कीकी को हाथ हिलाओ!",
      again: "हेलो, कीकी!",
      praise: "कीकी भी साथ चल रहा है!",
    },
    // 🌲
    {
      name: "बर्फ़ से ढकी डालियों के नीचे झुकना",
      situation: "ज़िप्पी जंगल में फिसल रही है। देखो, नीची डालियाँ!",
      instruction: "जब डाली आए, हम झुक जाएँ – ऐसे!",
      turn: "ध्यान से! झुक जाओ!",
      again: "फिर से झुको!",
      praise: "हम निकल गए!",
    },
    // ⚪
    {
      name: "बर्फ़ के गोले फेंकना",
      situation: "अरे! चिड़ियों के घरों के आगे बर्फ़ जमी है।",
      instruction: "बर्फ़ का गोला लो और फेंको – ऐसे!",
      turn: "अब तुम – फेंको!",
      again: "पॉप! एक चिड़िया झाँक रही है!",
      praise: "सारी चिड़ियाँ बाहर आ सकती हैं!",
    },
    // 🪑
    {
      name: "बैठना",
      instruction: "अब ज़िप्पी तेज़ दौड़ेगी! मेरे साथ बैठो – ऐसे!",
      turn: "मेरे साथ बैठो!",
      praise: "कसकर पकड़ो!",
    },
    // 🎿
    {
      name: "मोड़ों पर झुकना",
      situation: "ज़िप्पी छोटे पेड़ों के चारों ओर घूम रही है।",
      instruction: "एक तरफ़ झुको और हाथ बढ़ाओ – ऐसे!",
      turn: "अब तुम – झुको!",
      again: "सर्र! बर्फ़ उड़ गई!",
      praise: "कितनी मज़ेदार सवारी!",
    },
    // 🧍
    {
      name: "खड़े होना",
      instruction: "ये रहा खुला मैदान! मेरे साथ खड़े हो जाओ – ऐसे!",
      turn: "मेरे साथ खड़े हो जाओ!",
      praise: "हम खड़े हो गए!",
    },
    // ⛄
    {
      name: "बड़ा बर्फ़ का गोला लुढ़काना",
      situation: "देखो, बर्फ़ का गोला! ये स्नोमैन का पेट बन सकता है।",
      instruction: "दोनों पंजे इस पर रखो, और धकेलो – ऐसे!",
      turn: "अब तुम – धकेलो!",
      again: "ये बड़ा और बड़ा हो रहा है!",
      praise: "कितना बड़ा पेट!",
    },
    // 🎉
    {
      name: "हुर्रे!",
      situation: "हॉप! सिर ऊपर लग गया!",
      instruction: "हाथ ऊपर – हुर्रे!",
      turn: "तुम भी – हुर्रे!",
      praise: "स्नोमैन – हुर्रे!",
    },
    // 👋
    {
      name: "अलविदा कहना",
      situation: "अब ज़िप्पी हमें घर ले जा रही है।",
      instruction: "चलो, टाटा करें – ऐसे!",
      turn: "तुम भी टाटा करो!",
      again: "टाटा, स्नोमैन! टाटा, कीकी!",
      praise: "मदद के लिए शुक्रिया! फिर मिलेंगे!",
    },
  ],
};
