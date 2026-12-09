import { expect, test } from "bun:test";
import { TENS_ROW, TWO_DIGIT_NUMBERS, TWO_DIGIT_WORDS, tensRows } from "./twoDigits";

test("a two-digit number stands in its full tens and the rest", () => {
  expect(tensRows(23)).toEqual([10, 10, 3]);
  expect(tensRows(10)).toEqual([10]);
  expect(tensRows(99)).toEqual([10, 10, 10, 10, 10, 10, 10, 10, 10, 9]);
  for (const n of TWO_DIGIT_NUMBERS) {
    const rows = tensRows(n);
    expect(rows.reduce((a, b) => a + b, 0)).toBe(n);
    expect(Math.max(...rows)).toBeLessThanOrEqual(TENS_ROW);
  }
});

test("every two-digit number has its own English word", () => {
  expect(TWO_DIGIT_WORDS.en(13)).toBe("thirteen!");
  expect(TWO_DIGIT_WORDS.en(40)).toBe("forty!");
  expect(TWO_DIGIT_WORDS.en(87)).toBe("eighty-seven!");
  const words = TWO_DIGIT_NUMBERS.map(TWO_DIGIT_WORDS.en);
  expect(new Set(words).size).toBe(TWO_DIGIT_NUMBERS.length);
  for (const word of words) expect(word).toMatch(/^[a-z]+(-[a-z]+)?!$/);
});

test("every app language has its own word for each two-digit number", () => {
  expect(TWO_DIGIT_WORDS.de?.(13)).toBe("dreizehn!");
  expect(TWO_DIGIT_WORDS.de?.(21)).toBe("einundzwanzig!");
  expect(TWO_DIGIT_WORDS.de?.(37)).toBe("siebenunddreißig!");
  expect(TWO_DIGIT_WORDS.zh?.(10)).toBe("十！");
  expect(TWO_DIGIT_WORDS.zh?.(45)).toBe("四十五！");
  expect(TWO_DIGIT_WORDS.es?.(21)).toBe("¡veintiuno!");
  expect(TWO_DIGIT_WORDS.es?.(37)).toBe("¡treinta y siete!");
  expect(TWO_DIGIT_WORDS.ru?.(40)).toBe("сорок!");
  expect(TWO_DIGIT_WORDS.ru?.(91)).toBe("девяносто один!");
  expect(TWO_DIGIT_WORDS.ar?.(12)).toBe("اثنا عشر!");
  expect(TWO_DIGIT_WORDS.ar?.(23)).toBe("ثلاثة وعشرون!");
  expect(TWO_DIGIT_WORDS.hi?.(10)).toBe("दस!");
  expect(TWO_DIGIT_WORDS.hi?.(99)).toBe("निन्यानवे!");
  for (const language of ["de", "zh", "hi", "es", "ar", "ru"] as const) {
    const say = TWO_DIGIT_WORDS[language];
    if (!say) throw new Error(`${language} has no two-digit words`);
    const words = TWO_DIGIT_NUMBERS.map(say);
    expect(new Set(words).size).toBe(TWO_DIGIT_NUMBERS.length);
    for (const word of words) expect(word).not.toContain("undefined");
    // Chinese, Hindi, Arabic and Russian are said in their own script; only German and Spanish are written in Latin letters.
    if (language !== "de" && language !== "es") for (const word of words) expect(word).not.toMatch(/[a-z]/i);
  }
});
