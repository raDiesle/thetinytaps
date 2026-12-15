import type { StoryTranslation } from "../story";

// What Tapsi says in „Snowy Forest“ in Mandarin Chinese (simplified characters): the English lines of lines.ts, step
// by step (translated with the story, 14 December 2026). Tapsi is 塔普西, Kiki 琪琪 and Zippy, the magic sled, 嗖嗖.

/** „Snowy Forest“ in Chinese. */
export const TRANSLATION: StoryTranslation = {
  title: "下雪的森林",
  defaultTurn: "轮到你啦！",
  opening: ["看，森林里下雪啦！", "这是雪人的头。可是他的肚子在哪儿呢？", "我们来堆吧！你跟我一起去吗？"],
  steps: [
    // 👋
    {
      name: "向琪琪挥手",
      situation: "你好！我是塔普西。这是嗖嗖，我的魔法雪橇！",
      instruction: "琪琪来啦！我们挥挥手——像这样！",
      turn: "你也跟琪琪挥挥手吧？",
      again: "你好，琪琪！",
      praise: "琪琪跟我们一起去！",
    },
    // 🌲
    {
      name: "在积雪的树枝下弯腰",
      situation: "嗖嗖滑进森林。看，低低的树枝！",
      instruction: "树枝来了，我们就蹲下——像这样！",
      turn: "小心！快蹲下！",
      again: "再蹲一次！",
      praise: "我们穿过来啦！",
    },
    // ⚪
    {
      name: "扔雪球",
      situation: "哎呀！小鸟的房子被雪堵住了。",
      instruction: "拿个雪球扔过去——像这样！",
      turn: "轮到你——扔！",
      again: "噗！一只小鸟探出头来！",
      praise: "小鸟们都能出来啦！",
    },
    // 🪑
    {
      name: "坐下",
      instruction: "现在嗖嗖要滑得飞快啦！跟我一起坐下——像这样！",
      turn: "跟我一起坐下！",
      praise: "抓紧啦！",
    },
    // 🎿
    {
      name: "转弯时侧身",
      situation: "嗖嗖绕着小树滑。",
      instruction: "身体歪向一边，伸出手——像这样！",
      turn: "轮到你——歪一歪！",
      again: "呼！雪飞走啦！",
      praise: "滑得真开心！",
    },
    // 🧍
    {
      name: "站起来",
      instruction: "这里有块空地！跟我一起站起来——像这样！",
      turn: "跟我一起站起来！",
      praise: "我们站起来啦！",
    },
    // ⛄
    {
      name: "推大雪球",
      situation: "看，一个雪球！它可以做雪人的肚子。",
      instruction: "两只爪子放上去，推——像这样！",
      turn: "轮到你——推！",
      again: "越来越大啦！",
      praise: "好大的肚子！",
    },
    // 🎉
    {
      name: "好耶！",
      situation: "嘿！头放上去啦！",
      instruction: "举起手——好耶！",
      turn: "你也来——好耶！",
      praise: "雪人，好耶！",
    },
    // 👋
    {
      name: "挥手告别",
      situation: "现在嗖嗖送我们回家。",
      instruction: "我们挥手说再见——像这样！",
      turn: "你也挥挥手吧？",
      again: "再见，雪人！再见，琪琪！",
      praise: "谢谢你来帮忙！下次见！",
    },
  ],
};
