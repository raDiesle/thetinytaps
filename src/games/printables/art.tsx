import { Arm, BODY, Foot, MascotHead } from "@/components/Mascot";
import type { Drawing } from "./sheets";

// The drawings of „Sprüche & Karten“: the six faces of the fox and bear child to colour in (P-17, the shared `MascotHead`, its
// colours turned to white paper by `.prn-colour` so only the lines are printed), the bear child whole for „Where do you
// feel it?“, the hourglass of the wait card (P-15) and the heart for the bag (P-16). Still drawings, nothing moves.

/** A face to colour in: the child's head with the feeling's eyes, mouth and brows. */
function Face({ drawing }: { drawing: "happy" | "sad" | "angry" | "afraid" | "tired" | "excited" }) {
  const face = {
    happy: { kind: "fox", eyes: "happy", mouth: "grin", brows: "up" },
    sad: { kind: "bear", eyes: "open", mouth: "frown", brows: "sad" },
    angry: { kind: "fox", eyes: "open", mouth: "frown", brows: "angry" },
    afraid: { kind: "bear", eyes: "wide", mouth: "o", brows: "up" },
    tired: { kind: "fox", eyes: "half", mouth: "o", brows: "sad" },
    excited: { kind: "bear", eyes: "wide", mouth: "open", brows: "up" },
  } as const;
  const { kind, eyes, mouth, brows } = face[drawing];
  return (
    <svg className="prn-colour" viewBox="0 0 100 100" aria-hidden="true">
      <MascotHead kind={kind} child eyes={eyes} mouth={mouth} brows={brows} />
    </svg>
  );
}

/** The bear child standing, only its lines, to colour where a feeling sits in the body. */
function Body() {
  return (
    <svg className="prn-colour" viewBox="20 20 160 275" aria-hidden="true">
      <Foot x={78} kind="bear" />
      <Foot x={122} kind="bear" />
      <path d={BODY} fill="#fff" stroke="#4a2c33" strokeWidth="4.5" strokeLinejoin="round" />
      <Arm from={[58, 178]} via={[40, 210]} to={[46, 238]} kind="bear" />
      <Arm from={[142, 178]} via={[160, 210]} to={[154, 238]} kind="bear" />
      <g transform="translate(32.5 28) scale(1.35)">
        <MascotHead kind="bear" child eyes="open" mouth="smile" />
      </g>
    </svg>
  );
}

/** An hourglass with sand running, the sign of „I'm next!“. */
function Hourglass() {
  return (
    <svg viewBox="0 0 100 120" aria-hidden="true">
      <rect x="18" y="6" width="64" height="10" rx="4" fill="#b7793f" stroke="#4a2c33" strokeWidth="3" />
      <rect x="18" y="104" width="64" height="10" rx="4" fill="#b7793f" stroke="#4a2c33" strokeWidth="3" />
      <path d="M26 16 C26 44 46 52 46 60 C46 68 26 76 26 104 L74 104 C74 76 54 68 54 60 C54 52 74 44 74 16 Z" fill="#eef7fb" stroke="#4a2c33" strokeWidth="3" />
      <path d="M34 30 C38 44 47 50 49 56 L51 56 C53 50 62 44 66 30 Z" fill="#f2c25b" />
      <path d="M49.2 58 L50.8 58 L50.8 92 L49.2 92 Z" fill="#f2c25b" />
      <path d="M30 101 C34 88 44 84 50 84 C56 84 66 88 70 101 Z" fill="#f2c25b" />
    </svg>
  );
}

/** A big heart with only its line, to colour in and slip into the bag. */
function Heart() {
  return (
    <svg viewBox="0 0 100 90" aria-hidden="true">
      <path
        d="M50 84 C20 62 6 46 6 28 C6 14 17 5 29 5 C39 5 46 11 50 19 C54 11 61 5 71 5 C83 5 94 14 94 28 C94 46 80 62 50 84 Z"
        fill="#fff"
        stroke="#4a2c33"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** One of the drawings, by its name. */
export function Art({ drawing }: { drawing: Drawing }) {
  if (drawing === "body") return <Body />;
  if (drawing === "hourglass") return <Hourglass />;
  if (drawing === "heart") return <Heart />;
  return <Face drawing={drawing} />;
}

/** The feelings wheel's pointer, to cut out and fix in the wheel's middle with a paper fastener. */
export function Pointer() {
  return (
    <svg viewBox="0 0 60 200" aria-hidden="true">
      <path d="M30 4 L52 60 L38 60 L38 186 C38 192 22 192 22 186 L22 60 L8 60 Z" fill="#fff" stroke="#4a2c33" strokeWidth="2.6" strokeLinejoin="round" />
      <circle cx="30" cy="170" r="5" fill="none" stroke="#4a2c33" strokeWidth="1.6" />
    </svg>
  );
}
