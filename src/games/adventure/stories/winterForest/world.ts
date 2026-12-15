import * as THREE from "three";
import { makeConfetti, makeParrot, mat, mergeStatic, seeded, solid } from "../../three/props";
import { HOUSE_CORDS, PATH_HALF, START_Z } from "./layout";
import { CURVES_TO, goes, PUSH_END, S, SIT_Z } from "./script";
import { makeBigBall, makeBirdHouse, makeFir, makeSapling, makeSnowball, makeSnowmanHead, makeTwigArm, makeZippy } from "./scenery";

// Puts „Snowy Forest“ together: the snow, the path through the forest and the clearing at its end, the firs on both
// sides, Zippy, Kiki, the bird houses, the little firs of the slalom, the snowball and the snowman's head.
// What depends on where Tapsi's paws are measured (the boughs, the beam with the bird houses, where the little firs
// stand, the stump where the snowman will stand) is placed in index.ts once they are measured.

/** How far the firs keep from the path's middle: their lowest branches stay clear of everything that goes along it. */
const FIRS_FROM = 4.6;
/** Where the clearing's middle is, and how big it is: no fir stands in it. */
export const CLEARING_Z = PUSH_END - 1.5;
const CLEARING_RADIUS = 9.5;

export function makeWorld(scene: THREE.Scene) {
  const still = new THREE.Group();
  const snow = solid(new THREE.PlaneGeometry(400, 400), mat("#f4f8fc", 1), false);
  snow.rotation.x = -Math.PI / 2;
  still.add(snow);
  // The path, a little bluer where sleds have pressed the snow, from behind the start to the clearing.
  const pathMat = mat("#e2ebf5", 1);
  const from = START_Z + 12;
  const path = solid(new THREE.PlaneGeometry(PATH_HALF * 2, from - CLEARING_Z), pathMat, false);
  path.rotation.x = -Math.PI / 2;
  path.position.set(0, 0.004, (from + CLEARING_Z) / 2);
  still.add(path);
  const clearing = solid(new THREE.CircleGeometry(CLEARING_RADIUS - 1.5, 40), pathMat, false);
  clearing.rotation.x = -Math.PI / 2;
  clearing.position.set(0, 0.004, CLEARING_Z);
  still.add(clearing);
  // Firs along both sides, rows behind rows, and round the clearing.
  const rnd = seeded(5);
  for (let z = from + 20; z > CLEARING_Z - 30; z -= 2.6) {
    for (const side of [1, -1]) {
      for (let row = 0; row < 3; row++) {
        const x = side * (FIRS_FROM + row * 3 + rnd() * 1.4);
        const at = z + (rnd() - 0.5) * 1.8;
        if (Math.hypot(x, at - CLEARING_Z) < CLEARING_RADIUS + row * 2) continue;
        // The slalom swings wider: its firs stand a little further out.
        const out = at < SIT_Z + 2 && at > CURVES_TO - 2 && row === 0 ? side * 0.6 : 0;
        const fir = makeFir(4.2 + rnd() * 3 + row * 0.8, 100 + Math.floor(rnd() * 1000));
        fir.position.set(x + out, 0, at);
        still.add(fir);
      }
    }
  }
  for (let n = 0; n < 14; n++) {
    const a = (n / 14) * Math.PI * 2 + 0.2;
    // None where the path comes in from the forest (towards +z).
    if (Math.cos(a) < -0.6) continue;
    const fir = makeFir(5 + rnd() * 2.5, 2000 + n);
    fir.position.set(Math.sin(a) * (CLEARING_RADIUS + 2), 0, CLEARING_Z - Math.cos(a) * (CLEARING_RADIUS + 2));
    still.add(fir);
  }
  scene.add(mergeStatic(still));

  const zippy = makeZippy();
  scene.add(zippy.group);
  const parrot = makeParrot();
  parrot.group.name = "Kiki";
  scene.add(parrot.group);
  const houses = Array.from({ length: goes(S.throw) }, (_, n) => {
    const house = makeBirdHouse(n, HOUSE_CORDS[n % HOUSE_CORDS.length]);
    scene.add(house.group);
    return house;
  });
  const saplings = Array.from({ length: goes(S.curves) * 2 }, (_, n) => {
    const sapling = makeSapling(300 + n);
    scene.add(sapling.group);
    return sapling;
  });
  const snowball = makeSnowball();
  scene.add(snowball);
  const flying = makeSnowball();
  scene.add(flying);
  const big = makeBigBall();
  scene.add(big.ball, big.buttons);
  const head = makeSnowmanHead();
  scene.add(head);
  const arms = [makeTwigArm(), makeTwigArm()];
  scene.add(...arms);

  const confetti = makeConfetti(200);
  const flakes = makeConfetti(180, ["#ffffff", "#f2f8ff", "#dbe9f7"], 0.8);
  scene.add(confetti.mesh, flakes.mesh);
  return { zippy, parrot, houses, saplings, snowball, flying, big, head, arms, confetti, flakes };
}
