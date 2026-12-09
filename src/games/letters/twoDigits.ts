import type { EnglishFirst } from "@/lib/language";

// Two-digit numbers (user request, November 2026): with „Zweistellige Zahlen“ on, Frei tippen and Zählen take two keys
// for one number – 2, then 3 is 23 – and show it as rows of ten things, so a child sees the tens it is made of.

/** The smallest and largest number two keys make (a leading 0 makes a one-digit number, shown as such). */
export const TWO_DIGIT_MIN = 10;
export const TWO_DIGIT_MAX = 99;

/** Things in a full row of a two-digit number: ten, in two groups of five, as on a counting frame. */
export const TENS_ROW = 10;

/** The rows a two-digit number's things stand in: its full tens, then the rest. */
export function tensRows(n: number): number[] {
  const rows = Array.from({ length: Math.floor(n / TENS_ROW) }, () => TENS_ROW);
  return n % TENS_ROW > 0 ? [...rows, n % TENS_ROW] : rows;
}

const ONES = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];
const TEENS = ["ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];

const DE_ONES = ["", "ein", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun"];
const DE_TEENS = ["zehn", "elf", "zwölf", "dreizehn", "vierzehn", "fünfzehn", "sechzehn", "siebzehn", "achtzehn", "neunzehn"];
const DE_TENS = ["", "", "zwanzig", "dreißig", "vierzig", "fünfzig", "sechzig", "siebzig", "achtzig", "neunzig"];

const ZH_DIGITS = ["", "一", "二", "三", "四", "五", "六", "七", "八", "九"];

const ES_TEENS = ["diez", "once", "doce", "trece", "catorce", "quince", "dieciséis", "diecisiete", "dieciocho", "diecinueve"];
const ES_TWENTIES = ["veinte", "veintiuno", "veintidós", "veintitrés", "veinticuatro", "veinticinco", "veintiséis", "veintisiete", "veintiocho", "veintinueve"];
const ES_TENS = ["", "", "", "treinta", "cuarenta", "cincuenta", "sesenta", "setenta", "ochenta", "noventa"];
const ES_ONES = ["", "uno", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve"];

const RU_ONES = ["", "один", "два", "три", "четыре", "пять", "шесть", "семь", "восемь", "девять"];
const RU_TEENS = [
  "десять",
  "одиннадцать",
  "двенадцать",
  "тринадцать",
  "четырнадцать",
  "пятнадцать",
  "шестнадцать",
  "семнадцать",
  "восемнадцать",
  "девятнадцать",
];
const RU_TENS = ["", "", "двадцать", "тридцать", "сорок", "пятьдесят", "шестьдесят", "семьдесят", "восемьдесят", "девяносто"];

const AR_ONES = ["", "واحد", "اثنان", "ثلاثة", "أربعة", "خمسة", "ستة", "سبعة", "ثمانية", "تسعة"];
const AR_TEENS = ["عشرة", "أحد عشر", "اثنا عشر", "ثلاثة عشر", "أربعة عشر", "خمسة عشر", "ستة عشر", "سبعة عشر", "ثمانية عشر", "تسعة عشر"];
const AR_TENS = ["", "", "عشرون", "ثلاثون", "أربعون", "خمسون", "ستون", "سبعون", "ثمانون", "تسعون"];

/** Hindi has a word of its own for every number up to a hundred, 10 to 99 here in order. */
const HI_WORDS = [
  "दस",
  "ग्यारह",
  "बारह",
  "तेरह",
  "चौदह",
  "पंद्रह",
  "सोलह",
  "सत्रह",
  "अठारह",
  "उन्नीस",
  "बीस",
  "इक्कीस",
  "बाईस",
  "तेईस",
  "चौबीस",
  "पच्चीस",
  "छब्बीस",
  "सत्ताईस",
  "अट्ठाईस",
  "उनतीस",
  "तीस",
  "इकतीस",
  "बत्तीस",
  "तैंतीस",
  "चौंतीस",
  "पैंतीस",
  "छत्तीस",
  "सैंतीस",
  "अड़तीस",
  "उनतालीस",
  "चालीस",
  "इकतालीस",
  "बयालीस",
  "तैंतालीस",
  "चवालीस",
  "पैंतालीस",
  "छियालीस",
  "सैंतालीस",
  "अड़तालीस",
  "उनचास",
  "पचास",
  "इक्यावन",
  "बावन",
  "तिरपन",
  "चौवन",
  "पचपन",
  "छप्पन",
  "सत्तावन",
  "अट्ठावन",
  "उनसठ",
  "साठ",
  "इकसठ",
  "बासठ",
  "तिरसठ",
  "चौंसठ",
  "पैंसठ",
  "छियासठ",
  "सड़सठ",
  "अड़सठ",
  "उनहत्तर",
  "सत्तर",
  "इकहत्तर",
  "बहत्तर",
  "तिहत्तर",
  "चौहत्तर",
  "पचहत्तर",
  "छिहत्तर",
  "सतहत्तर",
  "अठहत्तर",
  "उनासी",
  "अस्सी",
  "इक्यासी",
  "बयासी",
  "तिरासी",
  "चौरासी",
  "पचासी",
  "छियासी",
  "सत्तासी",
  "अट्ठासी",
  "नवासी",
  "नब्बे",
  "इक्यानवे",
  "बानवे",
  "तिरानवे",
  "चौरानवे",
  "पंचानवे",
  "छियानवे",
  "सत्तानवे",
  "अट्ठानवे",
  "निन्यानवे",
];

/** The tens digit and the ones digit of a two-digit number. */
const digits = (n: number) => [Math.floor(n / 10), n % 10] as const;

/**
 * A two-digit number's word, said when it is shown – English first, in every app language since 9 December 2026
 * (user request: the Counting Tower's German blocks from 10 on were silent, German having no English stand-in). A
 * line not recorded yet stays silent, and a language without its words says the English one's recording.
 */
export const TWO_DIGIT_WORDS: EnglishFirst<(n: number) => string> = {
  en: (n) => {
    const word = n < 20 ? TEENS[n - 10] : `${TENS[Math.floor(n / 10)]}${n % 10 ? `-${ONES[n % 10]}` : ""}`;
    return `${word}!`;
  },
  de: (n) => {
    const [tens, ones] = digits(n);
    return `${n < 20 ? DE_TEENS[ones] : `${ones ? `${DE_ONES[ones]}und` : ""}${DE_TENS[tens]}`}!`;
  },
  zh: (n) => {
    const [tens, ones] = digits(n);
    return `${tens > 1 ? ZH_DIGITS[tens] : ""}十${ZH_DIGITS[ones]}！`;
  },
  hi: (n) => `${HI_WORDS[n - 10]}!`,
  es: (n) => {
    const [tens, ones] = digits(n);
    return `¡${n < 20 ? ES_TEENS[ones] : n < 30 ? ES_TWENTIES[ones] : `${ES_TENS[tens]}${ones ? ` y ${ES_ONES[ones]}` : ""}`}!`;
  },
  ar: (n) => {
    const [tens, ones] = digits(n);
    return `${n < 20 ? AR_TEENS[ones] : ones ? `${AR_ONES[ones]} و${AR_TENS[tens]}` : AR_TENS[tens]}!`;
  },
  ru: (n) => {
    const [tens, ones] = digits(n);
    return `${n < 20 ? RU_TEENS[ones] : `${RU_TENS[tens]}${ones ? ` ${RU_ONES[ones]}` : ""}`}!`;
  },
};

/** Every number two keys make, for the voice list and loading ahead. */
export const TWO_DIGIT_NUMBERS = Array.from({ length: TWO_DIGIT_MAX - TWO_DIGIT_MIN + 1 }, (_, i) => TWO_DIGIT_MIN + i);
