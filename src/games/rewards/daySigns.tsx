import { PROD } from "@/lib/buildInfo";
import type { Localized } from "@/lib/language";
import type { Slot } from "./catalog";
import { ItemPic, Pic, picture } from "./pictures";

// The signs of the times of day on a chart in parts (morning, midday, evening): shown by default (user request, 27
// November 2026, replacing „none unless chosen“), a window on a new chart (`NEW_SIGN_SET`), the sun and moon on an older one (`DEFAULT_SIGN_SET`), changed right on the sheet – 🗑️ hides them, the
// rows then told apart by their tints alone, and ⇄ „Bild austauschen“ picks another set or an own photo. Never a choice
// in the band. Every set is painted (or the clock, drawn exactly): no emoji and no small drawn icon (user request,
// 7 December 2026: „keine Emoticons oder Favicons, sondern Gemini-Bilder in guter Qualität“).

/**
 * The times of day a chart's day is parted into, in the day's order (morning, midday, evening): any of them, taken away
 * one by one and given back right on the sheet (user request, 6 December 2026: never a choice of layouts in the band);
 * none is the whole day in one.
 */
export type DayParts = readonly Slot[];

/** Every time of day, in the day's order: a new chart's parts (user request, 6 December 2026: three by default). */
export const ALL_PARTS: DayParts = ["morning", "noon", "evening"];

/** The whole day in one: no times of day. */
export const WHOLE_DAY: DayParts = [];

/** Where a time of day stands in the day; a card without one counts as midday. */
const orderOf = (slot: Slot | undefined): number => (slot === "morning" ? 0 : slot === "evening" ? 2 : 1);

/** Parts in the day's order, each once. */
export const inPartOrder = (parts: Iterable<Slot | undefined>): DayParts => {
  const set = new Set(parts);
  return ALL_PARTS.filter((part) => set.has(part));
};

/** The parts with one taken away, or given back in its place. */
export const withoutPart = (parts: DayParts, part: Slot): DayParts => parts.filter((own) => own !== part);
export const withPart = (parts: DayParts, part: Slot): DayParts => inPartOrder([...parts, part]);

/**
 * The part of `parts` a time of day falls into: itself where the chart has it, else the nearest, the earlier one where
 * two are as near (a midday card on a day of morning and evening joins the morning); none on a whole day.
 */
export function nearestPart(parts: DayParts, slot: Slot | undefined): Slot | undefined {
  if (parts.length === 0) return undefined;
  const at = orderOf(slot);
  return parts.reduce((best, part) => (Math.abs(orderOf(part) - at) < Math.abs(orderOf(best) - at) ? part : best), parts[0]);
}

/** The parts a chart kept before December 2026 as a number: two were morning and evening, three all of them. */
export const partsFromCount = (n: number): DayParts => (n >= 3 ? ALL_PARTS : n === 2 ? ["morning", "evening"] : WHOLE_DAY);

/**
 * A set of signs for the times of day: a clock with the part's hours, or one of the painted sets (`PAINTED_SETS`). The
 * ids of sets drawn as emoji until December 2026 stay, now painted. Never pictures of things to do: the Tagesplan's
 * pictures of the fox child getting up, eating and going to sleep („pictures“, the default until 7 December 2026) are
 * cards of the plan too, and a sign beside its own card made the plan look doubled (user decision, 7 December 2026, T-62).
 */
export type DaySignSet = "clock" | PaintedSet;

/** A set painted by Gemini (`DAY_SIGN_QUEUE` in `bilder/prompts.ts`), one picture per time of day: `zeit-<set>-<part>`. */
export type PaintedSet = "sky" | "sun" | "landscape" | "animals" | "routine";

/**
 * The signs as a chart keeps them: a set, or `"none"` where 🗑️ hid them; missing: `DEFAULT_SIGN_SET`. `"pictures"` is
 * read from charts saved before 7 December 2026 and shows the default.
 */
export type ChartSigns = DaySignSet | "none" | "pictures";

/**
 * The set a chart shows that names none: the sun rising, high and the moon (T-63), the default of charts made before 17
 * December 2026, which stay as they were.
 */
export const DEFAULT_SIGN_SET: DaySignSet = "sun";

/**
 * The set every new chart is made with, stored on it: the window with the morning's, midday's and evening's sky (user
 * request, 17 December 2026: „die Ansicht für Tageszeit: nehme die Fenster“).
 */
export const NEW_SIGN_SET: DaySignSet = "sky";

/** The set the built site draws while a chart's painted set waits for its pictures: the clock, drawn exactly. */
export const READY_SIGN_SET: DaySignSet = "clock";

/** The set a chart's signs are drawn from, or `undefined` where they are hidden. */
export const signSetOf = (signs: ChartSigns | undefined): DaySignSet | undefined =>
  signs === "none" ? undefined : signs === undefined || signs === "pictures" ? DEFAULT_SIGN_SET : signs;

/**
 * The hours a part of the day takes, shown on the clock's face as a coloured wedge (user request, 7 December 2026:
 * „die Uhrzeit-Range an einer Uhr als Variante“): from and to in hours of the day, in half hours, at most twelve hours
 * apart (one turn of the dial).
 */
export interface ClockRange {
  from: number;
  to: number;
}

/** Each part's hours until a grown-up sets them: getting up and breakfast, lunch, supper and bed. */
export const DEFAULT_CLOCK: Record<Slot, ClockRange> = {
  morning: { from: 7, to: 9 },
  noon: { from: 12, to: 14 },
  evening: { from: 18, to: 20 },
};

/** The step of the clock's ▼ ▲ and the longest a part may take: one turn of a twelve-hour dial. */
export const CLOCK_STEP = 0.5;
export const CLOCK_MOST = 12;

/** A range kept on the dial: whole half hours, `from` before `to`, at most `CLOCK_MOST` apart, within the day. */
export function clockRange(from: number, to: number): ClockRange {
  const step = (h: number) => Math.round(h / CLOCK_STEP) * CLOCK_STEP;
  const start = Math.min(Math.max(step(from), 0), 24 - CLOCK_STEP);
  const end = Math.min(Math.max(step(to), start + CLOCK_STEP), start + CLOCK_MOST, 24);
  return { from: start, to: end };
}

/** One part's own sign, picked on the sheet: a picture of the catalogue, or an own photo (its key in `photoStore`). */
export interface PartSign {
  emoji: string;
  catalog?: string;
  photo?: string;
}

/** What a chart carries of its signs. */
export interface WithSigns {
  /** The set (`DAY_SIGN_SETS`), or `"none"`; missing: `DEFAULT_SIGN_SET`. */
  signs?: ChartSigns;
  /** A part's own sign in place of the set's, where one was swapped on the sheet. */
  partSigns?: Partial<Record<Slot, PartSign>>;
  /** Each part's hours on the clock set's face, where a grown-up changed them (`DEFAULT_CLOCK` else). */
  clock?: Partial<Record<Slot, ClockRange>>;
}

/** A part's hours on the clock: set on the chart, else the default. */
export const clockOf = (chart: WithSigns, part: Slot): ClockRange => chart.clock?.[part] ?? DEFAULT_CLOCK[part];

/** The chart with a part's hours changed (kept whatever set is picked, so the clock comes back as it was). */
export const withClock = <T extends WithSigns>(chart: T, part: Slot, range: ClockRange): T => ({
  ...chart,
  clock: { ...chart.clock, [part]: clockRange(range.from, range.to) },
});

/** The chart with its signs hidden (🗑️), or shown again: in the windows every new chart has, as hiding keeps no set. */
export const withSignsShown = <T extends WithSigns>(chart: T, shown: boolean): T =>
  shown ? { ...chart, signs: chart.signs === "none" ? NEW_SIGN_SET : chart.signs } : { ...chart, signs: "none" };

/** A set picked for one part: every part follows it (a set's signs belong together), own signs given up. */
export const withSignSet = <T extends WithSigns>(chart: T, set: DaySignSet): T => ({ ...chart, signs: set, partSigns: undefined });

/** One part's own sign (a picture or photo), the others keeping theirs; `undefined` gives the part back to the set. */
export function withPartSign<T extends WithSigns>(chart: T, part: Slot, sign: PartSign | undefined): T {
  const { [part]: _old, ...rest } = chart.partSigns ?? {};
  const partSigns = sign ? { ...rest, [part]: sign } : rest;
  return { ...chart, signs: chart.signs === "none" ? NEW_SIGN_SET : chart.signs, partSigns: Object.keys(partSigns).length ? partSigns : undefined };
}

/** A chart's sign for a part: its own where swapped, else the set's; nothing where the signs are hidden. */
export function PartSignPic({ chart, part, lines = false }: { chart: WithSigns; part: Slot; lines?: boolean }) {
  const set = signSetOf(chart.signs);
  if (!set) return null;
  const own = chart.partSigns?.[part];
  return own ? <ItemPic item={own} lines={lines} /> : <DaySign set={set} part={part} lines={lines} clock={clockOf(chart, part)} />;
}

/**
 * The painted sets, each a way small children tell the times of day apart (research: toddlers know the day by its
 * routines and by the light, long before a clock) – and the emoji standing in on the dev server until it is painted.
 */
export const PAINTED_SETS: Record<PaintedSet, Record<Slot, string>> = {
  sky: { morning: "🌅", noon: "☀️", evening: "🌙" },
  sun: { morning: "🌄", noon: "🌞", evening: "🌛" },
  landscape: { morning: "🌄", noon: "🏡", evening: "🌃" },
  animals: { morning: "🐦", noon: "🐝", evening: "🦉" },
  routine: { morning: "🐓", noon: "🍲", evening: "🛏️" },
};

const isPainted = (set: DaySignSet): set is PaintedSet => set in PAINTED_SETS;

/** The file name of a painted sign in `bilder/` (`zeit-sky-morning`), the line-art twin's with `-linie`. */
export const signFile = (set: PaintedSet, part: Slot) => `zeit-${set}-${part}`;

/** True where every picture of a set is there (a painted set once all three are made; the others always). */
export const setMade = (set: DaySignSet): boolean => !isPainted(set) || ALL_PARTS.every((part) => !!picture(signFile(set, part)));

/**
 * The set drawn for a chart: its own, but in the built site the clock while a painted set waits for its pictures (the
 * default too, until the sun and moon are painted) – players never see a picture that isn't made (root CLAUDE.md); the
 * dev server shows the emoji standing in.
 */
export const setDrawn = (set: DaySignSet): DaySignSet => (PROD && !setMade(set) ? READY_SIGN_SET : set);

/** The sets of signs, in the order a part's window offers them. */
export const DAY_SIGN_SETS: { id: DaySignSet; label: Localized }[] = [
  { id: "sun", label: { de: "Sonne & Mond", en: "Sun & moon", zh: "太阳和月亮", hi: "सूरज और चाँद", es: "Sol y luna", ar: "الشمس والقمر", ru: "Солнце и луна" } },
  { id: "clock", label: { en: "Clock", de: "Uhr", zh: "时钟", hi: "घड़ी", es: "Reloj", ar: "ساعة", ru: "Часы" } },
  { id: "sky", label: { de: "Himmel", en: "Sky", zh: "天空", hi: "आसमान", es: "Cielo", ar: "السماء", ru: "Небо" } },
  { id: "landscape", label: { de: "Landschaft", en: "Landscape", zh: "风景", hi: "दृश्य", es: "Paisaje", ar: "منظر طبيعي", ru: "Пейзаж" } },
  { id: "animals", label: { en: "Animals", de: "Tiere", zh: "动物", hi: "जानवर", es: "Animales", ar: "حيوانات", ru: "Животные" } },
  {
    id: "routine",
    label: {
      de: "Hahn, Teller, Bett",
      en: "Rooster, plate, bed",
      zh: "公鸡、盘子、床",
      hi: "मुर्गा, थाली, बिस्तर",
      es: "Gallo, plato, cama",
      ar: "ديك وصحن وسرير",
      ru: "Петух, тарелка, кровать",
    },
  },
];

/** The sets a part's window offers: in the built site only those whose pictures are made. */
export const signSetsOffered = () => DAY_SIGN_SETS.filter((set) => !PROD || setMade(set.id));

/** The classic emoji of a time of day, where a sign is needed whatever set was chosen (an own photo's stand-in). */
export const SLOT_EMOJI: Record<Slot, string> = { morning: "☀️", noon: "🌤️", evening: "🌙" };

/**
 * The sign of a time of day in a set: a painted picture of the set (its emoji
 * on the dev server until made), or the clock with the part's hours. `lines` gives a picture's twin to colour in where
 * there is one (a painted sign has none: a grey print greys it with the sheet).
 */
export function DaySign({ set, part, lines = false, clock }: { set: DaySignSet; part: Slot; lines?: boolean; clock?: ClockRange }) {
  const drawn = setDrawn(set);
  if (drawn === "clock") return <ClockSign range={clock ?? DEFAULT_CLOCK[part]} part={part} lines={lines} />;
  const name = signFile(drawn, part);
  return <Pic src={(lines && picture(`${name}-linie`)) || picture(name)} emoji={PAINTED_SETS[drawn][part]} />;
}

/** The wedge's colour for each part: the warm light of the morning, the bright midday, the evening's blue. */
const WEDGE: Record<Slot, string> = { morning: "#ffb74d", noon: "#ffd54f", evening: "#7986cb" };

/** A point on the dial, `h` hours round from twelve, `r` from the middle. */
const onDial = (h: number, r: number): [number, number] => {
  const a = ((h % 12) / 12) * 2 * Math.PI;
  return [50 + r * Math.sin(a), 50 - r * Math.cos(a)];
};

/**
 * A clock face whose part's hours are a coloured wedge, like the Timer's red disc: no hands (the sign says when, not
 * what time it is), the twelve numbers for the grown-up and a child who matches it to the clock on the wall. `lines`
 * leaves the wedge white with its edge, to colour in.
 */
export function ClockSign({ range, part, lines = false }: { range: ClockRange; part: Slot; lines?: boolean }) {
  const ink = "#4e342e";
  const span = range.to - range.from;
  const r = 40;
  const [x0, y0] = onDial(range.from, r);
  const [x1, y1] = onDial(range.to, r);
  const wedge =
    span >= CLOCK_MOST ? (
      <circle cx={50} cy={50} r={r} />
    ) : (
      <path d={`M50 50L${x0} ${y0}A${r} ${r} 0 ${span > 6 ? 1 : 0} 1 ${x1} ${y1}Z`} strokeLinejoin="round" />
    );
  return (
    <svg className="rw-pic rw-clock-sign" viewBox="0 0 100 100" aria-hidden>
      <circle cx={50} cy={50} r={46} fill="#fffdf6" stroke={ink} strokeWidth={5} />
      <g fill={lines ? "#fff" : WEDGE[part]} stroke={lines ? ink : "none"} strokeWidth={1.5}>
        {wedge}
      </g>
      {Array.from({ length: 60 }, (_, i) => {
        const h = i / 5;
        const big = i % 5 === 0;
        const [xa, ya] = onDial(h, big ? 38 : 40.5);
        const [xb, yb] = onDial(h, 43);
        return <path key={i} d={`M${xa} ${ya}L${xb} ${yb}`} stroke={ink} strokeWidth={big ? 2.2 : 0.9} strokeLinecap="round" opacity={big ? 1 : 0.55} />;
      })}
      {Array.from({ length: 12 }, (_, i) => {
        const [x, y] = onDial(i + 1, 30);
        return (
          <text key={i} x={x} y={y} dy="0.36em" textAnchor="middle" fontSize={11} fontWeight={700} fill={ink} fontFamily="system-ui, sans-serif">
            {i + 1}
          </text>
        );
      })}
      <circle cx={50} cy={50} r={3} fill={ink} />
    </svg>
  );
}
