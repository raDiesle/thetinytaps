import { type EnglishFirst, useT } from "@/lib/language";
import { useRewardLabel } from "./BoardSheet";
import type { BoardReward } from "./board";
import type { RewardFrame } from "./catalog";

// The reward's field, set apart from the cards it is earned by (user request, 4 December 2026: „damit klar ist, dass das
// die Belohnung ist, und die anderen Felder das, was man dafür tun muss“). Its look is a choice of „Stil“
// (`REWARD_FRAMES`): the box's border and paper are CSS on `.rw-prize-<id>` (`rewards.css`), the drawn parts – a bow,
// the gold frame's stars, a rosette behind the picture – are the still svgs below, so screen, A4 and poster draw them
// alike and nothing moves. Their colours are the sheet's (`--rw-main`, `--rw-ink`, `--rw-gold`), grey on a grey print.

/** The words typed on the sheet, English first. */
const WORDS: Record<"own" | "tip", EnglishFirst> = {
  own: { en: "Your own words", de: "Eigene Worte", zh: "自己的话", hi: "अपने शब्द", es: "Palabras propias", ar: "كلمات خاصة", ru: "Свои слова" },
  tip: {
    en: "Words for the reward – type here",
    de: "Worte für die Belohnung – hier tippen",
    zh: "奖励的文字——在这里输入",
    hi: "इनाम के लिए शब्द – यहाँ लिखें",
    es: "Palabras para el premio: escribir aquí",
    ar: "كلمات للمكافأة – اكتبوا هنا",
    ru: "Слова для награды – пишите здесь",
  },
};

/**
 * What lies over the reward's box: the gift's bow on its top edge, or the gold frame's four stars in its corners. The
 * rosette and the rays lie behind the picture instead (`PrizeBack`), the cards' look has nothing.
 */
export function PrizeDeco({ frame }: { frame: RewardFrame | undefined }) {
  const id = frame ?? "gift";
  if (id === "gift")
    return (
      <svg className="rw-pz-bow" viewBox="0 0 48 24" aria-hidden>
        <path d="M24 13C17 2 4 1 5 9c.6 5 10 7 19 4Z M24 13c7-11 20-12 19-4-.6 5-10 7-19 4Z" className="rw-pz-fill" />
        <path d="M21 14l-6 9 4-.5 2 1.5 3-9 M27 14l6 9-4-.5-2 1.5-3-9" className="rw-pz-fill" />
        <rect x={20} y={9} width={8} height={7} rx={2.5} className="rw-pz-knot" />
      </svg>
    );
  if (id === "gold")
    return (
      <>
        {(["tl", "tr", "bl", "br"] as const).map((corner) => (
          <svg key={corner} className={`rw-pz-star rw-pz-star-${corner}`} viewBox="0 0 20 20" aria-hidden>
            <path d="M10 1.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L10 14.8l-5.2 2.8 1-5.8L1.5 7.7l5.9-.8Z" />
          </svg>
        ))}
      </>
    );
  return null;
}

/** The rosette's scalloped round, sixteen petals round a ring. */
const PETALS = Array.from({ length: 16 }, (_, i) => {
  const a = (i / 16) * Math.PI * 2;
  return { cx: 30 + Math.cos(a) * 24, cy: 30 + Math.sin(a) * 24 };
});

/**
 * What lies behind the reward's picture: the rosette with its two ribbon tails, in the sheet's colour. Its viewBox
 * holds every petal with its line, 2 units round the round of 24 + 7 (user feedback, 5 December 2026: with a viewBox of
 * 0 0 60 78 the outer petals reached past it and were cut off at the left, right and top).
 */
export function PrizeBack({ frame }: { frame: RewardFrame | undefined }) {
  if (frame !== "rosette") return null;
  return (
    <svg className="rw-pz-badge" viewBox="-2 -2 64 82" aria-hidden>
      <path d="M18 46 10 76l9-5 7 6 6-28Z M42 46l8 30-9-5-7 6-6-28Z" className="rw-pz-fill" />
      {PETALS.map((p, i) => (
        <circle key={i} cx={p.cx} cy={p.cy} r={7} className="rw-pz-fill" />
      ))}
      <circle cx={30} cy={30} r={24} className="rw-pz-fill" />
      <circle cx={30} cy={30} r={21} className="rw-pz-ring" />
    </svg>
  );
}

/**
 * The reward's words: typed right on the sheet while the chart is made (WYSIWYG, like the heading – user request, 4
 * December 2026: own words for the reward, „wenn man will“), the catalogue's name as the placeholder; else the words,
 * where it has any. `className` is where they stand (`pl-goal-label`, `rw-reward-label`).
 */
export function RewardWords({
  reward,
  className,
  editing,
  onWords,
}: {
  reward: BoardReward;
  className: string;
  editing: boolean;
  /** While it is made: the reward's own words, or none to show the catalogue's again. */
  onWords?: (label: string | undefined) => void;
}) {
  const t = useT();
  const rewardLabel = useRewardLabel();
  const label = rewardLabel(reward);
  if (editing && onWords) {
    const placeholder = rewardLabel({ ...reward, label: undefined }) || t(WORDS.own);
    return (
      <input
        className={`${className} rw-reward-words`}
        type="text"
        value={reward.label ?? ""}
        maxLength={32}
        size={Math.max(4, (reward.label || placeholder).length + 1)}
        placeholder={placeholder}
        aria-label={t(WORDS.tip)}
        title={t(WORDS.tip)}
        onChange={(e) => onWords(e.target.value.trim() ? e.target.value : undefined)}
      />
    );
  }
  return label ? <span className={className}>{label}</span> : null;
}
