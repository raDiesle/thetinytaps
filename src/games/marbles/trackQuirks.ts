/**
 * Every thing let out onto a marble run finds it a little different from the one before (user request, 12 December
 * 2026: „jedes Mal, wenn ein Ball durchfliegt, soll sich mindestens eine Sache anders verhalten, damit es spannend
 * bleibt“). Besides the run rebuilding one of its spots by itself (`TrackLevel`'s `rebuildOne`), each thing gets a few
 * surprises of its own on the way – its quirks – dealt so that no quirk of the thing before comes again at once.
 */

/** A surprise one thing meets on its way down the run; the others roll past the same part as usual. */
export type Quirk =
  /** The walls it bumps into are springy: each throws it up into a hop, boing. */
  | "springWalls"
  /** The seesaw flings it high into the air, twirling. */
  | "seesawFling"
  /** The loop gives it a turbo: it zooms on faster for a moment. */
  | "loopTurbo"
  /** It bounces high over each of the three drums. */
  | "drumBounce"
  /** The xylophone of row 9 plays its scale downwards under it, not upwards. */
  | "scaleDown"
  /** It comes out of the tunnel with a turbo. */
  | "tunnelZoom"
  /** The boot kicks it high into the air, not only on along the row. */
  | "bigKick"
  /** It hops at the first thing of its world's own lower stretch (the helix, the arches, the ski jump, …). */
  | "stretchHop";

/** Every quirk there is, in the order a dealer starts its first deck from (shuffled). */
export const QUIRKS: Quirk[] = ["springWalls", "seesawFling", "loopTurbo", "drumBounce", "scaleDown", "tunnelZoom", "bigKick", "stretchHop"];

/** How many quirks each thing gets: two, so even where one can't show (a hop inside a chair lift) another does. */
export const QUIRKS_PER_THING = 2;

/**
 * Deals each new thing its quirks: `QUIRKS_PER_THING` from a shuffled deck, never one the thing before had, so two
 * things in a row never meet the same surprise, and over a round every quirk comes up.
 */
export function quirkDealer(random: () => number = Math.random) {
  let deck: Quirk[] = [];
  let last: Quirk[] = [];
  const refill = () => {
    const fresh = [...QUIRKS];
    for (let i = fresh.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [fresh[i], fresh[j]] = [fresh[j], fresh[i]];
    }
    deck.push(...fresh);
  };
  return (): Quirk[] => {
    const dealt: Quirk[] = [];
    while (dealt.length < QUIRKS_PER_THING) {
      if (deck.length === 0) refill();
      // The first card that neither the thing before had nor this one already holds; a reshuffle may put one up front.
      let i = deck.findIndex((q) => !last.includes(q) && !dealt.includes(q));
      if (i < 0) {
        refill();
        i = deck.findIndex((q) => !last.includes(q) && !dealt.includes(q));
      }
      dealt.push(deck[i]);
      deck = deck.filter((_, j) => j !== i);
    }
    last = dealt;
    return dealt;
  };
}
