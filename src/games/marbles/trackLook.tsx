// The run's world as its drawn parts see it: which world it is (`useLook`) and a rail drawn its way. Apart from
// `trackParts.tsx`, so the parts of the spots and every world's stations can draw rails without importing the whole wall.

import { useContext } from "react";
import { still } from "./parts";
import type { Pt } from "./path";
import { TrackLook, type TrackTheme } from "./trackTheme";

/** The run's world, inside the run. */
export function useLook(): TrackTheme {
  const look = useContext(TrackLook);
  if (!look) throw new Error("a marble run's part drawn outside a run");
  return look;
}

/** A rail in the run's world. */
export const TrackRail = still(function TrackRail(props: { a: Pt; b: Pt }) {
  const { Rail: WorldRail } = useLook();
  return <WorldRail {...props} />;
});
