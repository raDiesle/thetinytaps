import { memo } from "react";
import { type Board, NO_LINKED } from "./board";
import { BoardSheet } from "./BoardSheet";
import { BOARD_PROOF, PLAN_PROOF } from "./ChartEditor";
import { LazyPictures } from "./pictures";
import type { Plan } from "./plan";
import { PlanSheet } from "./PlanSheet";
import { ActSign } from "./SheetAction";
import type { Draft } from "./Wizard";

/** A small sheet's shape: an A4 page on its side, as most charts print. */
const TAB_ASPECT = 297 / 210;

/** The chart itself, small: its own cards, colours, ground and photo, as it prints. Drawn anew only when it changes. */
const SmallSheet = memo(function SmallSheet({ board, plan }: { board?: Board; plan?: Plan }) {
  const day = new Date();
  return (
    <LazyPictures.Provider value={true}>
      {board && <BoardSheet board={board} stars={undefined} linked={NO_LINKED} today={day} day={day} look={BOARD_PROOF} aspect={TAB_ASPECT} />}
      {plan && <PlanSheet plan={plan} ticks={undefined} linked={NO_LINKED} today={day} day={day} look={PLAN_PROOF} aspect={TAB_ASPECT} ratio={TAB_ASPECT} />}
    </LazyPictures.Provider>
  );
});

/**
 * A chart in „Alle Pläne“: the sheet itself as a small picture and under it the heading that stands on it (user
 * feedback, 17 December 2026: every chart was called „Mein Tag“ with the same emoji, whatever heading it had been
 * given, since both came from the ready-made chart it was once made from). Its 🗑️ lies on the picture's corner.
 */
export function ChartTab({
  chart,
  name,
  shown,
  removeLabel,
  onShow,
  onDelete,
}: {
  chart: Draft;
  /** The chart's heading, told apart from others alike (`toldApart`). */
  name: string;
  /** The chart on the page. */
  shown: boolean;
  /** What its 🗑️ does, naming the chart. */
  removeLabel: string;
  onShow: () => void;
  onDelete: () => void;
}) {
  return (
    <span className="rw-tab">
      <button type="button" className={`rw-tab-chart${shown ? " selected" : ""}`} aria-pressed={shown} aria-label={name} title={name} onClick={onShow}>
        <span className="rw-thumb rw-tab-sheet" aria-hidden>
          <span className="rw-tab-full">
            <SmallSheet board={chart.type === "board" ? chart.board : undefined} plan={chart.type === "plan" ? chart.plan : undefined} />
          </span>
        </span>
        <span className="rw-tab-name">{name}</span>
      </button>
      <TabDelete label={removeLabel} onClick={onDelete} />
    </span>
  );
}

/**
 * A tab's 🗑️: a small round button on its corner, drawn bin in red under the mouse. Never on the chart open in the
 * editor, which can't delete itself while it is changed (user request, 1 December 2026).
 */
function TabDelete({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" className="rw-tab-delete" title={label} aria-label={label} onClick={onClick}>
      <ActSign act="delete" />
    </button>
  );
}
