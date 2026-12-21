import { type ReactNode, type RefObject, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { parseCellKey, weekday } from "./board";
import { ItemPic } from "./pictures";
import { type CardSpot, MAX_STEPS, type Plan, type PlanStep, stepsOn, weekRows, withCardMoved, withRowPlaced } from "./plan";

// Moving a plan's cards by dragging them on the sheet while it is made (user request, 17 December 2026): a card of a day,
// of an Erst–Dann or of a week's column to any other place, also into another part of the day or onto another day, and a
// counting week's row up or down. A mouse drags at once; a finger holds the card for a moment first, so a swipe over
// the sheet still scrolls the page. Grown-ups only: while playing a finger never drags (root CLAUDE.md).

/** How far a mouse moves before its press is a drag and no click. */
const MOUSE_PX = 6;

/** How long a finger rests on a card before it lifts, and how far it may stray meanwhile before it counts as a swipe. */
const HOLD_MS = 280;
const STRAY_PX = 10;

/** How near the window's edge a dragged card scrolls – the page up and down, a sheet wider than a phone sideways – and how fast (px a frame). */
const SCROLL_EDGE = 56;
const SCROLL_STEP = 9;

/** The picture in the hand is never bigger (px), so a big card (Erst–Dann) doesn't hide where it goes. */
const HAND_MAX = 160;

/** What on a card answers a press by itself and is never a place to grab the card by. */
const CONTROLS = "input, textarea, button, [role='button'], [role='radio']";

/** A box on the screen, in the window's px. */
export interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** A card or row a dragged one may go beside, or an empty place it may go into. */
export interface Target {
  box: Box;
  /** The day's column (Monday 0) it stands in. */
  day: number;
  /** The card or row; none on an empty place. */
  id?: string;
  /** An empty part of the day, or one taken away that the card brings back. */
  part?: CardSpot["part"];
}

/**
 * Where a card let go at `x`, `y` goes. The nearest target counts, first the line (or column) the pointer is in. A
 * neighbour is passed as soon as the pointer is well onto it, so a card dropped on another takes its place; in another
 * day's list, where nothing has moved up, the half the pointer is on decides. `axis`: the cards run across (`row`) or down (`column`).
 */
export function spotAt(
  targets: Target[],
  from: { day: number; id: string },
  axis: "row" | "column",
  x: number,
  y: number,
): { target: Target; spot: CardSpot } | null {
  const away = ({ box }: Target) => {
    const dx = Math.max(box.left - x, 0, x - box.left - box.width);
    const dy = Math.max(box.top - y, 0, y - box.top - box.height);
    return axis === "row" ? Math.hypot(dx, dy * 4) : Math.hypot(dx * 4, dy);
  };
  let target: Target | undefined;
  for (const own of targets) if (!target || away(own) < away(target)) target = own;
  if (!target || target.id === from.id) return null;
  const { box, day, id, part } = target;
  if (!id) return { target, spot: { day, part } };
  const along = axis === "row" ? (x - box.left) / box.width : (y - box.top) / box.height;
  const own = targets.findIndex((t) => t.id === from.id && t.day === from.day);
  const line = day === from.day ? (own < targets.indexOf(target) ? 0.25 : 0.75) : 0.5;
  return { target, spot: { day, at: { id, side: along > line ? "after" : "before" } } };
}

/** The bar that shows where the card will go: in the middle of the room beside the target, or round an empty place. */
/** Whether two drop marks stand at the same place in the same shape. */
function sameMark(a: (Box & { place: boolean }) | null, b: (Box & { place: boolean }) | null): boolean {
  if (!a || !b) return a === b;
  return a.left === b.left && a.top === b.top && a.width === b.width && a.height === b.height && a.place === b.place;
}

export function markAt(targets: Target[], { target, spot }: { target: Target; spot: CardSpot }, axis: "row" | "column"): Box & { place: boolean } {
  const { box } = target;
  if (!spot.at) return { ...box, place: true };
  const after = spot.at.side === "after";
  const across = axis === "row";
  const [start, size, side, depth] = across ? (["left", "width", "top", "height"] as const) : (["top", "height", "left", "width"] as const);
  const edge = box[start] + (after ? box[size] : 0);
  // The next card in the same line on that side: the bar stands in the middle of the room between the two.
  const gaps = targets
    .filter((t) => t !== target && t.box[side] < box[side] + box[depth] && t.box[side] + t.box[depth] > box[side])
    .map((t) => (after ? t.box[start] - edge : edge - t.box[start] - t.box[size]))
    .filter((gap) => gap > -1);
  const off = gaps.length ? Math.max(0, Math.min(...gaps)) / 2 : 6;
  const at = edge + (after ? off : -off) - 3;
  return across
    ? { left: at, top: box.top, width: 6, height: box.height, place: false }
    : { left: box.left, top: at, width: box.width, height: 6, place: false };
}

/** The box round several elements. */
function boxOf(els: Element[]): Box {
  const rects = els.map((el) => el.getBoundingClientRect());
  const left = Math.min(...rects.map((r) => r.left));
  const top = Math.min(...rects.map((r) => r.top));
  return { left, top, width: Math.max(...rects.map((r) => r.right)) - left, height: Math.max(...rects.map((r) => r.bottom)) - top };
}

/** What is being dragged: a card of a day, or with `row` a counting week's row on every day. */
interface Grabbed {
  day: number;
  id: string;
  row: boolean;
  step: PlanStep;
  /** Its elements on the sheet, pale while it is in the hand. */
  els: HTMLElement[];
}

/** The card or row under a press, or nothing where a control of its own was pressed. */
function grabbedAt(sheet: HTMLElement, plan: Plan, el: Element): Grabbed | null {
  if (plan.view === "countdown" || el.closest(CONTROLS)) return null;
  const id = el.closest<HTMLElement>(".pl-wgrid [data-row]")?.dataset.row;
  if (id) {
    const step = weekRows(plan).find((own) => own.id === id);
    return step ? { day: 0, id, row: true, step, els: rowEls(sheet, id) } : null;
  }
  const card = el.closest<HTMLElement>(".pl-card[data-step]");
  if (!card?.dataset.step) return null;
  const { day, taskId } = parseCellKey(card.dataset.step);
  const step = stepsOn(plan, day).find((own) => own.id === taskId);
  return step ? { day: weekday(day), id: taskId, row: false, step, els: [card] } : null;
}

/** A week's row's cells on the sheet. */
const rowEls = (sheet: HTMLElement, id: string): HTMLElement[] =>
  [...sheet.querySelectorAll<HTMLElement>(".pl-wgrid :is(.pl-whead, .pl-wcell)")].filter((el) => el.dataset.row === id);

/** Every place the grabbed card may go, where it stands on the screen right now. */
function targetsFor(sheet: HTMLElement, plan: Plan, grabbed: Grabbed): Target[] {
  if (grabbed.row) return weekRows(plan).map(({ id }) => ({ box: boxOf(rowEls(sheet, id)), day: 0, id }));
  const days = plan.view === "week";
  const found = [...sheet.querySelectorAll<HTMLElement>(".pl-card[data-step], .pl-add, .pl-part-add[data-part]")].map((el): Target => {
    const box = boxOf([el]);
    const { step, day, part } = el.dataset;
    if (!step) return { box, day: day ? weekday(parseCellKey(`${day}|x`).day) : grabbed.day, part: part as Target["part"] };
    const cell = parseCellKey(step);
    return { box, day: weekday(cell.day), id: cell.taskId };
  });
  // A day of the week that is full takes no card of another day.
  const full = (day: number) => days && day !== grabbed.day && found.filter((t) => t.id && t.day === day).length >= MAX_STEPS;
  return found.filter((t) => !full(t.day));
}

/**
 * Dragging on the sheet in `box` (a plan being made, else `undefined`): `onPointerDown` for the box, `lifted` to draw –
 * the picture in the hand and the bar where it will go –, and `dragged()`, true for the click that ends a drag.
 */
export function useCardDrag(
  box: RefObject<HTMLElement | null>,
  plan: Plan | undefined,
  onPlan: (plan: Plan) => void,
): { onPointerDown: (e: React.PointerEvent) => void; lifted: ReactNode; dragged: () => boolean } {
  const latest = useRef({ plan, onPlan });
  latest.current = { plan, onPlan };
  const [held, setHeld] = useState<{ step: PlanStep; size: number } | null>(null);
  const [mark, setMark] = useState<(Box & { place: boolean }) | null>(null);
  const hand = useRef<HTMLDivElement>(null);
  const point = useRef({ x: 0, y: 0 });
  // Pressed by a finger, and lifted: a touch that moves a card must not scroll the page, nor open the long press's menu.
  const touch = useRef(false);
  const lifted = useRef(false);
  const swallow = useRef(false);
  const stop = useRef<(() => void) | undefined>(undefined);

  // Listening from the start: Safari ignores a listener for moves that joins once the finger is down.
  useEffect(() => {
    const sheet = box.current;
    if (!sheet) return;
    const hold = (e: TouchEvent) => lifted.current && e.cancelable && e.preventDefault();
    const menu = (e: Event) => touch.current && e.preventDefault();
    sheet.addEventListener("touchmove", hold, { passive: false });
    sheet.addEventListener("contextmenu", menu);
    return () => {
      sheet.removeEventListener("touchmove", hold);
      sheet.removeEventListener("contextmenu", menu);
      stop.current?.();
    };
  }, [box]);

  const place = () => {
    const el = hand.current;
    if (el) el.style.transform = `translate(${point.current.x}px, ${point.current.y}px) translate(-50%, -50%) rotate(-3deg)`;
  };
  // The hand is drawn after the press is known as a drag: it starts where the pointer is.
  useLayoutEffect(place, [held]);

  const onPointerDown = (e: React.PointerEvent) => {
    swallow.current = false;
    const sheet = box.current;
    const now = latest.current.plan;
    if (!sheet || !now || stop.current || e.button !== 0 || !e.isPrimary) return;
    const grabbed = grabbedAt(sheet, now, e.target as Element);
    if (!grabbed) return;
    const { pointerId } = e;
    // The folder a sheet wider than the screen is pushed sideways in (a phone held upright).
    const sideways = sheet.closest<HTMLElement>(".rw-main");
    const start = { x: e.clientX, y: e.clientY };
    const axis = grabbed.row || now.view === "week" ? "column" : "row";
    point.current = start;
    touch.current = e.pointerType !== "mouse";
    let found: ReturnType<typeof spotAt> = null;
    let frame = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const look = () => {
      const targets = targetsFor(sheet, now, grabbed);
      const { x, y } = point.current;
      const at = spotAt(targets, grabbed, axis, x, y);
      const next = at && moved(now, grabbed, at.spot) !== now ? at : null;
      found = next;
      // Set only when the mark moved: each new object drew the whole editor again at every move of the pointer.
      const box = next && markAt(targets, next, axis);
      setMark((was) => (sameMark(was, box) ? was : box));
    };
    const scroll = () => {
      const { x, y } = point.current;
      const step = (at: number, size: number) => (at < SCROLL_EDGE ? -SCROLL_STEP : at > size - SCROLL_EDGE ? SCROLL_STEP : 0);
      const down = step(y, window.innerHeight);
      const across = step(x, window.innerWidth);
      const before = [window.scrollY, sideways?.scrollLeft];
      if (down) window.scrollBy(0, down);
      if (across && sideways) sideways.scrollLeft += across;
      if (window.scrollY !== before[0] || sideways?.scrollLeft !== before[1]) look();
      frame = requestAnimationFrame(scroll);
    };
    const lift = () => {
      lifted.current = true;
      const own = boxOf(grabbed.els);
      setHeld({ step: grabbed.step, size: Math.min(HAND_MAX, Math.max(56, Math.min(own.width, own.height))) });
      for (const el of grabbed.els) el.dataset.lifted = "";
      frame = requestAnimationFrame(scroll);
    };
    const end = () => {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", end);
      window.removeEventListener("keydown", key, true);
      for (const el of grabbed.els) delete el.dataset.lifted;
      lifted.current = false;
      touch.current = false;
      stop.current = undefined;
      setHeld(null);
      setMark(null);
    };
    const move = (m: PointerEvent) => {
      if (m.pointerId !== pointerId) return;
      point.current = { x: m.clientX, y: m.clientY };
      const far = Math.hypot(m.clientX - start.x, m.clientY - start.y);
      if (!lifted.current) {
        // A finger that moves before its card lifts is scrolling.
        if (touch.current) return far > STRAY_PX ? end() : undefined;
        if (far < MOUSE_PX) return;
        lift();
      }
      if (far >= MOUSE_PX) swallow.current = true;
      place();
      look();
    };
    const up = (u: PointerEvent) => {
      if (u.pointerId !== pointerId) return;
      const to = lifted.current ? found : null;
      end();
      if (to) latest.current.onPlan(moved(now, grabbed, to.spot));
    };
    // Escape puts the card back.
    const key = (k: KeyboardEvent) => {
      if (k.key !== "Escape" || !lifted.current) return;
      k.stopPropagation();
      end();
    };
    if (touch.current) timer = setTimeout(lift, HOLD_MS);
    stop.current = end;
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", end);
    window.addEventListener("keydown", key, true);
  };

  return {
    onPointerDown,
    dragged: () => swallow.current,
    lifted:
      held &&
      createPortal(
        <>
          {mark && (
            <div className={`pl-drop-mark${mark.place ? " place" : ""}`} style={{ left: mark.left, top: mark.top, width: mark.width, height: mark.height }} />
          )}
          <div ref={hand} className="pl-drag-hand" style={{ width: held.size, height: held.size }} aria-hidden>
            <span className="pl-drag-pic">
              <ItemPic item={held.step} />
            </span>
          </div>
        </>,
        document.body,
      ),
  };
}

/** The plan with the grabbed card or row let go at `spot`. */
function moved(plan: Plan, grabbed: Grabbed, spot: CardSpot): Plan {
  if (!grabbed.row) return withCardMoved(plan, grabbed, spot);
  return spot.at ? withRowPlaced(plan, grabbed.id, spot.at) : plan;
}
