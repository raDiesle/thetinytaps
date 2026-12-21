import type { ReactNode } from "react";
import { useT } from "@/lib/language";

// How big a print really is, beside one thing every home has (T-38; user request, 3 December 2026: „nur ein Objekt aus
// dem Alltag, um die Größe zu visualisieren“ – a door, never a bed and a child beside it as well).

/** A door, in centimetres: 80 wide and 200 high, the size every home has. */
const DOOR = { width: 80, height: 200 };
/** The floor's height in the drawing; the wall goes up to it from the top. */
const FLOOR = 240;
/** Where a print hangs: its lower edge at a small child's eye. */
const LOWER_EDGE = 85;

/** A magnifier with a plus: a tap shows the print big (user request, 17 December 2026: nothing said the drawing can be tapped). */
function ZoomSign() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M14.4 14.4 L19 19" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" />
      <circle cx="10.5" cy="10.5" r="5.5" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M10.5 8 v5 M8 10.5 h5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

/**
 * A wall with a door and the print hung beside it at true size: an A4 page, a photo print or a poster, so „30 × 40“
 * means something. `width` and `height` in centimetres; `picture` is drawn on the print where there is one (the poster
 * once drawn), else a sheet of `paper` with `ink` lines.
 */
export function DoorScale({
  width,
  height,
  label,
  picture,
  paper = "#fff",
  ink = "#8a7a66",
  children,
  onOpen,
  openLabel,
}: {
  width: number;
  height: number;
  /** The words under it, naming the size („30 × 40 cm neben einer Tür (2 m)“). */
  label: string;
  /** A picture of the print itself, laid on it. */
  picture?: string;
  paper?: string;
  ink?: string;
  /** Something drawn on the print instead (a few cards), in its own box of `width` × `height`. */
  children?: ReactNode;
  /** A tap on the door shows the print big (the poster's panel, user request, 7 December 2026). */
  onOpen?: () => void;
  /** What that tap does, under the mouse and read out. */
  openLabel?: string;
}) {
  const t = useT();
  const gap = 30;
  const x = 10 + DOOR.width + gap;
  const room = Math.max(200, x + width + 20);
  const y = FLOOR - LOWER_EDGE - height;
  const drawing = (
    <svg
      viewBox={`0 0 ${room} ${FLOOR + 8}`}
      role="img"
      aria-label={t({
        en: "True to size beside a door",
        de: "In echter Größe neben einer Tür",
        zh: "在门旁边按真实大小显示",
        hi: "दरवाज़े के पास असली साइज़ में",
        es: "A tamaño real junto a una puerta",
        ar: "بحجمه الحقيقي بجانب باب",
        ru: "В настоящем размере рядом с дверью",
      })}
    >
      <rect width={room} height={FLOOR} fill="#f6efe3" />
      <rect y={FLOOR} width={room} height="8" fill="#d9b98c" />
      {/* The door, 80 × 200 cm, with its frame and handle. */}
      <rect x="10" y={FLOOR - DOOR.height} width={DOOR.width} height={DOOR.height} fill="#fff" stroke="#c9b9a0" strokeWidth="2" />
      <rect x="18" y={FLOOR - DOOR.height + 10} width={DOOR.width - 16} height={80} fill="none" stroke="#e4d8c4" strokeWidth="1.5" />
      <rect x="18" y={FLOOR - DOOR.height + 104} width={DOOR.width - 16} height={86} fill="none" stroke="#e4d8c4" strokeWidth="1.5" />
      <circle cx={10 + DOOR.width - 10} cy={FLOOR - 100} r="3" fill="#b0a08a" />
      {/* The print, true to size, with a little shadow. */}
      <rect x={x + 1} y={y + 1.5} width={width} height={height} fill="#00000022" />
      {picture ? (
        <image href={picture} x={x} y={y} width={width} height={height} preserveAspectRatio="none" />
      ) : (
        <rect x={x} y={y} width={width} height={height} fill={paper} stroke={ink} strokeWidth="0.8" />
      )}
      {children && (
        <svg x={x} y={y} width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
          {children}
        </svg>
      )}
    </svg>
  );
  return (
    <figure className="rw-door-scale">
      {onOpen ? (
        <button type="button" className="rw-door-open" onClick={onOpen} title={openLabel} aria-label={openLabel}>
          {drawing}
          <span className="rw-door-zoom" style={{ left: `${((x + width) / room) * 100}%`, top: `${((y + height) / (FLOOR + 8)) * 100}%` }}>
            <ZoomSign />
          </span>
        </button>
      ) : (
        drawing
      )}
      <figcaption>{label}</figcaption>
    </figure>
  );
}

/** „{size} neben einer Tür (2 m)“ in every language, `size` as the shop names it. */
export function useBesideDoor() {
  const t = useT();
  return (size: string) =>
    t({
      en: `${size} next to a door (2 m)`,
      de: `${size} neben einer Tür (2 m)`,
      zh: `${size}，旁边是一扇门（2 米）`,
      hi: `${size}, एक दरवाज़े (2 मीटर) के पास`,
      es: `${size} junto a una puerta (2 m)`,
      ar: `${size} بجانب باب (2 م)`,
      ru: `${size} рядом с дверью (2 м)`,
    });
}
