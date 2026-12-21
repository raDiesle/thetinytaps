import { describe, expect, test } from "bun:test";
import { VIEW_H } from "./level";
import {
  AERIAL,
  BIRD,
  BIRD_PERCH,
  BLOB_R,
  BLOWER,
  BRUSH,
  buildCarWash,
  BUTTON,
  CAR,
  CAR_OFF,
  CAR_PLATE,
  CAR_STOP,
  CAR_X0,
  carTop,
  CONVEYOR,
  CORD,
  DANCER,
  FLAPS,
  FLOOR,
  FOAM,
  foamTop,
  GLASS_STUCK,
  HALL,
  IN_BUCKET,
  PADDLE,
  PLATE_X,
  RINSE,
  RINSE_BUTTON,
  ROOF_HIT,
  SPEED,
  SOAK,
  TANK,
  TAP_SPOT,
  TOKEN_R,
  TREADLE_X,
  WORLD_W,
  bucketHang,
} from "./carwash";

describe("Waschanlage", () => {
  const wash = buildCarWash();
  const end = wash.duration;
  /** Every moment from the tap to `t1`, a 120th of a second apart. */
  const moments = (t0: number, t1: number) => Array.from({ length: Math.ceil((t1 - t0) * 120) + 1 }, (_, i) => Math.min(t1, t0 + i / 120));

  test("the machine runs 56–64 seconds and ends after everything else", () => {
    expect(end).toBeGreaterThan(56);
    expect(end).toBeLessThan(64);
    expect(Math.max(...wash.events.map((e) => e.at))).toBe(end);
    expect(wash.events.filter((e) => e.done).length).toBe(1);
    expect(wash.events[wash.events.length - 1].done).toBe(true);
  });

  test("one thing leads to the next, in order", () => {
    const order = [
      wash.tPopOut,
      wash.tRoof,
      wash.tCup,
      wash.tLift1,
      wash.tHonk,
      wash.tDrive,
      wash.tPlate,
      wash.tGo,
      wash.tTreadle,
      wash.tRain0,
      wash.tFull,
      wash.tValve,
      wash.tFoam0,
      wash.tPaddle,
      wash.tSwitch,
      wash.tB0,
      wash.tB1,
      wash.tSplat,
      wash.tRinse0,
      wash.tRinse1,
      wash.tAerial,
      wash.tSlip,
      wash.tBlow,
      wash.tFull1,
      wash.tOff,
      wash.tStop,
      wash.tTap,
      wash.tBlowOff,
      wash.tSunk,
      wash.tDone,
    ];
    for (let i = 1; i < order.length; i++) expect({ i, after: order[i] > order[i - 1] }).toEqual({ i, after: true });
  });

  test("the gags come in their places: bird, splash, stuck window, beard, fluff, window shut by the tap", () => {
    const pairs: [string, number, number][] = [
      ["bird startled as the barrier lifts", wash.tLift0, wash.tStartle],
      ["bird lands on the roof before the car moves on", wash.tLand, wash.tGo],
      ["swept off once the car drives", wash.tGo, wash.tSwept],
      ["perched before the shower splashes", wash.tPerch, wash.tSplash],
      ["splash in the shower", wash.tRain0, wash.tSplash],
      ["window sticks before the foam", wash.tGlass1, wash.tFoam0],
      ["beard from the foam", wash.tFoam0, wash.tBeard0],
      ["beard washed off in the rinse", wash.tRinse0, wash.tBeardOff],
      ["fluffed by the blower", wash.tBlow, wash.tFluff1],
      ["fluffy before the tap", wash.tFluff1, wash.tTap],
      ["window shuts after the tap", wash.tTap, wash.tShut0],
      ["shut before the end", wash.tShut1, wash.tDone],
    ];
    for (const [what, a, b] of pairs) expect({ what, after: b > a }).toEqual({ what, after: true });
    expect(wash.glass(0)).toBe(0);
    for (const t of moments(wash.tGlass1 + 0.6, wash.tShut0)) expect(Math.abs(wash.glass(t) - GLASS_STUCK)).toBeLessThan(0.01);
    expect(wash.glass(end)).toBe(1);
    expect(wash.beard(wash.tBeard0 - 0.01)).toBe(0);
    expect(wash.beard(wash.tBeard0 + 1)).toBeGreaterThan(0.9);
    expect(wash.beard(wash.tBeardOff + 1.5)).toBe(0);
    expect(wash.fluff(wash.tBlow)).toBe(0);
    expect(wash.fluff(end)).toBe(1);
  });

  test("the bird rides the roof until the first flap meets it, then sits on the flaps' bar", () => {
    const roof = FLOOR + CAR.roof;
    for (const t of moments(wash.tLand, wash.tSwept - 0.01)) {
      const b = wash.birdAt(t);
      expect(b.pt.y).toBeCloseTo(roof, 3);
      expect(b.pt.x - wash.carX(t)).toBeCloseTo(BIRD.dx, 3);
    }
    // The first flap, pushed aside by the car, meets the bird under its hinge: never before the doorway, never past the flap's reach.
    expect(wash.carX(wash.tSwept) + BIRD.dx + BIRD.half).toBeGreaterThan(HALL.x0);
    expect(wash.carX(wash.tSwept) + BIRD.dx + BIRD.half).toBeLessThan(HALL.x0 + FLAPS.len);
    expect(wash.tSwept).toBeLessThan(wash.tGo + 10);
    const perched = wash.birdAt(wash.tPerch + 0.1);
    expect(perched.pt).toEqual(BIRD_PERCH);
    expect(perched.flying).toBe(false);
    expect(wash.birdAt(end).pt).toEqual(BIRD_PERCH);
  });

  test("the aerial never reaches into the brush: pressed down under it, it springs up once let go", () => {
    expect(wash.twangs.length).toBeGreaterThan(0);
    for (const t of moments(wash.tB0 - 1, wash.tAerial - 0.01)) {
      const b = wash.brushAt(t);
      const cx = wash.carX(t);
      const bend = wash.aerialBend(t);
      for (let s = 0.2; s <= 1.0001; s += 0.05) {
        const dx = s * (AERIAL.tip.x - AERIAL.foot.x);
        const dy = s * (AERIAL.tip.y - AERIAL.foot.y);
        const x = cx + AERIAL.foot.x + dx * Math.cos(bend) - dy * Math.sin(bend);
        const y = FLOOR + AERIAL.foot.y + dx * Math.sin(bend) + dy * Math.cos(bend);
        expect({ t, inside: Math.hypot(x - b.x, y - b.y) < BRUSH.r }).toEqual({ t, inside: false });
      }
    }
  });

  test("the start button and its glow lie wholly in the first picture", () => {
    expect(BUTTON.x - 80).toBeGreaterThan(0);
    expect(BUTTON.y + 80).toBeLessThan(VIEW_H);
    expect(wash.cameraTarget(-1)).toBe(0);
  });

  test("the token bonks the car's roof and lands in the barrier's bucket, whose weight lifts the barrier", () => {
    const roof = wash.tokenAt(wash.tRoof).pt;
    expect(roof.x).toBeCloseTo(ROOF_HIT.x, 6);
    expect(roof.y).toBeCloseTo(FLOOR + carTop(ROOF_HIT.x - CAR_X0) - TOKEN_R, 6);
    const cup = wash.tokenAt(wash.tCup).pt;
    const hang = bucketHang(0);
    expect(cup.x).toBeCloseTo(hang.x, 6);
    expect(cup.y).toBeCloseTo(hang.y + IN_BUCKET, 6);
    expect(wash.barrierAngle(wash.tCup)).toBe(0);
    expect(wash.barrierAngle(wash.tLift1)).toBeLessThan(-75);
    // The car only drives once the barrier is up, and under it: the open arm stands clear of the car's top.
    expect(wash.carX(wash.tDrive)).toBe(CAR_X0);
  });

  test("the front wheel stops on the start plate, and the tow chain pulls the car at one steady speed", () => {
    expect(wash.carX(wash.tPlate) + CAR.wheelDx).toBeCloseTo(PLATE_X, 6);
    expect(wash.carX(wash.tGo)).toBeCloseTo(CAR_PLATE, 6);
    for (const t of moments(wash.tGo + 0.7, wash.tOff - 0.01)) {
      expect(wash.carX(t + 0.01) - wash.carX(t)).toBeCloseTo(SPEED * 0.01, 6);
    }
    expect(wash.carX(wash.tOff)).toBeCloseTo(CAR_OFF, 4);
    expect(wash.carX(wash.tStop)).toBeCloseTo(CAR_STOP, 6);
    // The car never rolls backwards.
    let last = -Infinity;
    for (const t of moments(0, end)) {
      const x = wash.carX(t);
      expect(x).toBeGreaterThanOrEqual(last - 1e-9);
      last = x;
    }
  });

  test("the front wheel presses the treadle as the shower turns on", () => {
    expect(wash.carX(wash.tTreadle) + CAR.wheelDx).toBeCloseTo(TREADLE_X, 4);
    expect(wash.tRain0 - wash.tTreadle).toBeLessThan(0.3);
    // The shower rains until the car's back is out from under it.
    expect(wash.carX(wash.tRain1) - CAR.half).toBeGreaterThan(SOAK.x1);
    // Its water fills the tank, which is full before the foam tap opens and pours.
    expect(wash.tankLevel(wash.tFull)).toBeCloseTo(1, 6);
    expect(wash.valve(wash.tValve + 0.2)).toBe(1);
    // The foam comes as the car comes under the arch, and pours until it is through.
    expect(Math.abs(wash.carX(wash.tFoam0) + CAR.half - FOAM.x0)).toBeLessThan(30);
    expect(wash.carX(wash.tFoam1) - CAR.half).toBeGreaterThan(FOAM.x1);
    expect(TANK.x0).toBeGreaterThan(SOAK.x1 + 40);
    expect(TANK.x1).toBeLessThan(FOAM.x0 - 40);
  });

  test("only the foam mountain reaches the sensor paddle: the bare car passes under it", () => {
    expect(FLOOR + CAR.roof).toBeGreaterThan(PADDLE.bottom + 20);
    expect(wash.heap(wash.tPaddle)).toBeGreaterThan(0.95);
    const cx = wash.carX(wash.tPaddle);
    expect(FLOOR + foamTop(PADDLE.x - cx, wash.foam(wash.tPaddle), wash.heap(wash.tPaddle))).toBeLessThanOrEqual(PADDLE.bottom + 0.5);
    const before = wash.tPaddle - 1 / 120;
    expect(FLOOR + foamTop(PADDLE.x - wash.carX(before), wash.foam(before), wash.heap(before))).toBeGreaterThan(PADDLE.bottom - 1);
    expect(wash.paddleAngle(wash.tPaddle + 0.3)).toBeGreaterThan(0);
  });

  test("the brush follows the car's shape: pressed into the foam on every pass, never into the car", () => {
    const touch = BRUSH.r - BRUSH.squish;
    for (const t of moments(wash.tB0, wash.tB1)) {
      const b = wash.brushAt(t);
      const cx = wash.carX(t);
      let nearestFoam = Infinity;
      let nearestCar = Infinity;
      for (let dx = -CAR.half; dx <= CAR.half; dx += 2) {
        const x = cx + dx;
        nearestFoam = Math.min(nearestFoam, Math.hypot(x - b.x, FLOOR + foamTop(dx, wash.foam(t), wash.heap(t)) - b.y));
        nearestCar = Math.min(nearestCar, Math.hypot(x - b.x, FLOOR + carTop(dx) - b.y));
      }
      expect(nearestFoam).toBeGreaterThan(touch - 2);
      expect(nearestFoam).toBeLessThan(touch + 3);
      expect(nearestCar).toBeGreaterThan(touch);
    }
    // Its carriage stays on its rail, and it never meets the paddle.
    for (const t of moments(0, end)) {
      const b = wash.brushAt(t);
      expect(b.x).toBeGreaterThan(BRUSH.x0 + 38);
      expect(b.x).toBeLessThan(BRUSH.x1 - 38);
      const a = wash.paddleAngle(t);
      const tip = { x: PADDLE.x + (PADDLE.bottom - PADDLE.top) * Math.sin(a), y: PADDLE.top + (PADDLE.bottom - PADDLE.top) * Math.cos(a) };
      expect(Math.hypot(tip.x - b.x, tip.y - b.y)).toBeGreaterThan(BRUSH.r);
    }
    // The mud is gone once it has scrubbed, and the foam mountain with it.
    expect(wash.mud(wash.tB1)).toBe(0);
    expect(wash.heap(wash.tB1)).toBe(0);
  });

  test("the flung foam lands on the rinse button, below the hall's roof and clear of the rinse arch's bar", () => {
    const on = wash.blobAt(wash.tSplat);
    expect(on.x).toBeCloseTo(RINSE_BUTTON.x, 6);
    expect(on.y + BLOB_R).toBeCloseTo(RINSE_BUTTON.y - RINSE_BUTTON.r + 6, 6);
    for (const t of moments(wash.tFling, wash.tSplat)) {
      const p = wash.blobAt(t);
      expect(p.y - BLOB_R).toBeGreaterThan(HALL.roof);
      expect(p.x + BLOB_R).toBeLessThan(RINSE.x0 - 36);
    }
    // The rinse is on while the car is under it, and the foam is all gone by its end.
    expect(wash.carX(wash.tRinse1) - CAR.half).toBeGreaterThan(RINSE.x1);
    expect(wash.foam(wash.tRinse1)).toBe(0);
  });

  test("the aerial catches the blower's cord, and the blower dries the car", () => {
    const tip = { x: wash.carX(wash.tAerial) + AERIAL.tip.x, y: FLOOR + AERIAL.tip.y };
    expect(tip.x).toBeCloseTo(CORD.x, 4);
    expect(Math.abs(tip.y - CORD.ring)).toBeLessThan(CORD.ringR);
    // The car's top passes under the ring before the aerial gets there.
    expect(FLOOR + CAR.roof).toBeGreaterThan(CORD.ring + CORD.ringR);
    expect(wash.wet(wash.tDry)).toBe(0);
    // It roars as the car comes under its hood.
    expect(wash.carX(wash.tBlow) + CAR.half).toBeGreaterThan(BLOWER.x0);
    expect(wash.carX(wash.tBlow) + CAR.half).toBeLessThan(BLOWER.x0 + 80);
  });

  test("the air dancer's arm taps the car's roof at the tap and never reaches into the car", () => {
    expect(TAP_SPOT.y).toBe(FLOOR + carTop(TAP_SPOT.x - CAR_STOP));
    const tap = wash.dancerAt(wash.tTap).arms[0];
    expect(tap.x).toBeCloseTo(TAP_SPOT.x, 0);
    expect(tap.y).toBeCloseTo(TAP_SPOT.y, 0);
    for (const t of moments(wash.tFull1, end)) {
      const pose = wash.dancerAt(t);
      for (const p of [...pose.arms, ...pose.joints, pose.head]) {
        const dx = p.x - wash.carX(t);
        if (Math.abs(dx) <= CAR.half) expect(p.y).toBeLessThanOrEqual(FLOOR + carTop(dx) + 0.5);
        expect(p.y).toBeGreaterThan(0);
        expect(p.x).toBeLessThan(WORLD_W);
      }
    }
    // It stands up only once the air comes.
    expect(wash.full(wash.tAir)).toBe(0);
    expect(wash.full(wash.tFull1)).toBe(1);
  });

  test("the car stays on the forecourt, out of the dancer's fan box, and on the tow chain only inside its slot", () => {
    // The fan box stands 52 to each side of the dancer.
    expect(CAR_STOP + CAR.half + 12).toBeLessThan(DANCER.x - 52 - 20);
    expect(wash.rollerAt(wash.tGo).x - 14).toBeGreaterThan(CONVEYOR.x0);
    expect(CAR_OFF - CAR.wheelDx).toBeLessThanOrEqual(CONVEYOR.x1);
    expect(HALL.door).toBeLessThan(FLOOR + CAR.roof);
  });

  test("the camera keeps the picture inside the world and ends on the clean car and the dancer", () => {
    for (const t of moments(0, end + 2)) {
      const left = wash.cameraTarget(t);
      expect(left).toBeGreaterThanOrEqual(0);
      expect(left).toBeLessThanOrEqual(WORLD_W - 1600);
    }
    const left = wash.cameraTarget(end);
    expect(CAR_STOP - CAR.half).toBeGreaterThan(left);
    expect(DANCER.x + 120).toBeLessThan(left + 1600);
  });

  test("nothing moves once the machine is done", () => {
    const at = (t: number) =>
      JSON.stringify([
        wash.carX(t),
        wash.carBob(t),
        wash.tokenAt(t),
        wash.barrierAngle(t),
        wash.brushAt(t),
        wash.paddleAngle(t),
        wash.cordAngle(t),
        wash.aerialBend(t),
        wash.dancerAt(t),
        wash.mud(t),
        wash.foam(t),
        wash.wet(t),
        wash.tankLevel(t),
        wash.valve(t),
        wash.lights(t),
        wash.blowing(t),
        wash.chainRuns(t),
        wash.rollerAt(t),
        wash.face(t),
        wash.birdAt(t),
        wash.glass(t),
        wash.spray(t),
        wash.shake(t),
        wash.foxWet(t),
        wash.beard(t),
        wash.fluff(t),
      ]);
    const done = at(end);
    for (const t of [end + 0.5, end + 3, end + 10]) expect(at(t)).toBe(done);
  });
});
