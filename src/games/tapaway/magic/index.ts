import { FUNNY } from "./funny";
import { SKY_FIREWORKS } from "./sky";
import { WONDERS } from "./wonders";

// „Tippzauber“'s own surprises (user request, 22 December 2026: „mehr Effekte … coole und lustige und interessante
// Dinge, die anders aussehen“): kinds only this toy brings, beside Frei tippen's shared ones, so Frei tippen never loads
// them. Each file holds one family; the fireworks among them count as fireworks (`TAP_AWAY_SURPRISES.bag`).

/** Every own surprise that is no firework. */
export const MAGIC_SURPRISES = [...FUNNY, ...WONDERS];

/** The own surprises that are fireworks. */
export const MAGIC_FIREWORKS = SKY_FIREWORKS;
