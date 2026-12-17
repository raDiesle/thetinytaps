// The marble runs' worlds in the menu's order, for the tests that check each of them; the runs themselves import their own
// world (`TrackLevel.tsx`).

import { COLOR_TRACK } from "./colorTrack";
import { SITE_TRACK } from "./siteTrack";
import { SLIDE_TRACK } from "./slideTrack";
import { SNOW_TRACK } from "./snowTrack";
import { SPACE_TRACK } from "./spaceTrack";
import { WOODEN } from "./trackParts";
import type { TrackTheme } from "./trackTheme";

/** Every marble run's world, the wooden run first. */
export const WORLDS: TrackTheme[] = [WOODEN, COLOR_TRACK, SNOW_TRACK, SPACE_TRACK, SLIDE_TRACK, SITE_TRACK];
