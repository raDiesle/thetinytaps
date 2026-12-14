import { INK } from "@/components/drawing";
import type { View } from "./view";

// Weather on the way (G-12): it lies over the whole screen, under bag and button, in screen space – the sky clouds over
// whatever part of the world the child is in. Every part is an HTML layer of its own that only fades (`opacity`) or
// moves (`transform`), so a phone never paints the world again for it: the rain is a tiled picture sliding down by
// exactly one tile, round and round, the clouds slide in from above, and the rainbow fades in where they were.

/** A dark rain cloud, its middle at (0, 0). */
function RainCloud({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g fill="#7d8aa3" stroke="#5c6880" strokeWidth="4">
        <path d="M-120 30 Q-150 30 -150 2 Q-150 -26 -116 -26 Q-110 -70 -60 -66 Q-36 -104 12 -92 Q52 -116 84 -78 Q132 -84 136 -40 Q170 -32 160 4 Q156 30 124 30 Z" />
      </g>
      <path d="M-100 -20 Q-90 -52 -56 -48 M10 -76 Q40 -90 66 -66" stroke="#a5b0c4" strokeWidth="8" strokeLinecap="round" fill="none" />
    </g>
  );
}

/** A rainbow's arc, its foot at the right of the screen's top half. */
function Rainbow() {
  const bands = ["#ff6b6b", "#ffa94d", "#ffe066", "#8ce99a", "#74c0fc", "#b197fc"];
  return (
    <svg className="tl-rainbow-art" viewBox="0 0 600 320" aria-hidden="true">
      {bands.map((colour, i) => (
        <path key={colour} d={`M${40 + i * 18} 320 A${260 - i * 18} ${260 - i * 18} 0 0 1 ${560 - i * 18} 320`} stroke={colour} strokeWidth="19" fill="none" />
      ))}
      <path d="M31 320 A269 269 0 0 1 569 320" stroke={INK} strokeOpacity="0.15" strokeWidth="2" fill="none" />
    </svg>
  );
}

/** The weather over the play (`view.weather`): drawn only while there is some; it fades in and out by itself. */
export function WeatherLayer({ weather }: { weather: View["weather"] }) {
  if (!weather) return null;
  const state = `tl-weather${weather.on ? " on" : ""}${weather.rainbow ? " rainbow" : ""}`;
  return (
    <div className={state} aria-hidden="true">
      <div className="tl-weather-tint" />
      <div className="tl-rain tl-rain-far">
        <div className="tl-rain-fall" />
      </div>
      <div className="tl-rain tl-rain-near">
        <div className="tl-rain-fall" />
      </div>
      <div className="tl-weather-clouds">
        <svg viewBox="0 0 1600 260" preserveAspectRatio="xMidYMin slice">
          <RainCloud x={180} y={90} s={1.3} />
          <RainCloud x={640} y={60} s={1.6} />
          <RainCloud x={1080} y={100} s={1.2} />
          <RainCloud x={1460} y={70} s={1.5} />
        </svg>
      </div>
      <div className="tl-rainbow">
        <Rainbow />
      </div>
    </div>
  );
}
