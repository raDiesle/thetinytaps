import { ROW, TOTAL } from "./names";

// The house's ten floors, one for each ten (user request, 24 November 2026: every new ten should look new and more
// interesting). Each floor has its own colours, its own pattern on its blocks and its own beam laid on top when it is
// full, so the tens are seen at a glance. A pattern is a material (bricks, wood, glass …), never a motif like stars or
// hearts, which would come ten times over: what a block wears round its number is its own (`dressings.tsx`).

/** What is painted on a floor's blocks. */
export type Pattern = "bricks" | "dots" | "stones" | "stripes" | "tiles" | "planks" | "logs" | "quilt" | "glass" | "rainbow";

/** One floor of the house: the ten numbers from `first + 1` to `first + 10`. */
export interface Floor {
  /** The blocks' colours, in turn from the left. */
  colors: string[];
  pattern: Pattern;
  /** The wooden beam laid over the floor when its ten are full. */
  beam: string;
}

/** The floors from the ground up: 1–10, 11–20 … 91–100. */
export const FLOORS: Floor[] = [
  { colors: ["#f0643c", "#e8553a"], pattern: "bricks", beam: "#ffd43b" },
  { colors: ["#4dabf7", "#3bc9db"], pattern: "dots", beam: "#ff6b6b" },
  { colors: ["#69db7c", "#8ce99a"], pattern: "stones", beam: "#ff922b" },
  { colors: ["#ffd43b", "#fcc419"], pattern: "stripes", beam: "#4dabf7" },
  { colors: ["#9775fa", "#b197fc"], pattern: "tiles", beam: "#51cf66" },
  { colors: ["#ffa94d", "#ff922b"], pattern: "planks", beam: "#cc5de8" },
  { colors: ["#c08552", "#a9714b"], pattern: "logs", beam: "#f783ac" },
  { colors: ["#f783ac", "#faa2c1"], pattern: "quilt", beam: "#20c997" },
  { colors: ["#a5d8ff", "#99e9f2"], pattern: "glass", beam: "#fab005" },
  {
    colors: ["#ff6b6b", "#ff922b", "#ffd43b", "#8ce99a", "#38d9a9", "#4dabf7", "#748ffc", "#b197fc", "#f783ac", "#fcc419"],
    pattern: "rainbow",
    beam: "#e8590c",
  },
];

/** The floor of number `n` (0 for 1–10 … 9 for 91–100). */
export const floorOf = (n: number) => Math.floor((Math.min(Math.max(n, 1), TOTAL) - 1) / ROW);

/** Number `n`'s place in its row, 1 to 10. */
export const placeOf = (n: number) => ((n - 1) % ROW) + 1;

/** The colour of number `n`'s block. */
export function colorOf(n: number): string {
  const { colors } = FLOORS[floorOf(n)];
  return colors[(placeOf(n) - 1) % colors.length];
}
