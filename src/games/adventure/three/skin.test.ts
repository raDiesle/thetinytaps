import { expect, test } from "bun:test";
import * as THREE from "three";
import { Guide } from "./guide";
import { mergeParts, solid } from "./props";
import { type RigidSkin, shadowSkin, skinRigid } from "./skin";

/** Where a vertex of a plain mesh lies in the world, and where its ink line reaches (contour.ts: along the normal, in the mesh's own space). */
const plain = (mesh: THREE.Mesh, i: number, ink: number) => {
  const g = mesh.geometry;
  const p = new THREE.Vector3().fromBufferAttribute(g.attributes.position, i);
  const n = new THREE.Vector3().fromBufferAttribute(g.attributes.normal, i);
  return [p.clone().applyMatrix4(mesh.matrixWorld), p.addScaledVector(n, ink).applyMatrix4(mesh.matrixWorld)];
};

/** The same for a vertex of a skinned mesh: moved by its one bone, as the graphics card does. */
const skinned = (skin: RigidSkin, i: number, ink: number) => {
  const g = skin.geometry;
  const bone = skin.skeleton.bones[g.attributes.skinIndex.getX(i)];
  const p = new THREE.Vector3().fromBufferAttribute(g.attributes.position, i);
  const n = new THREE.Vector3().fromBufferAttribute(g.attributes.inkNormal, i);
  return [p.clone().applyMatrix4(bone.matrixWorld), p.addScaledVector(n, ink).applyMatrix4(bone.matrixWorld)];
};

test("skinned parts lie and outline where the meshes did, whatever the pose", () => {
  const material = new THREE.MeshStandardMaterial();
  const root = new THREE.Group();
  const arm = new THREE.Group();
  arm.position.set(0.2, 0.4, 0);
  root.add(arm);
  const hand = new THREE.Group();
  hand.position.y = -0.3;
  arm.add(hand);
  // Squashed and turned parts: their size scales the ink line's reach too.
  const upper = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), material);
  upper.scale.set(1, 2.5, 0.6);
  upper.rotation.set(0.3, 0.2, 0.1);
  arm.add(upper);
  const palm = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.05, 0.02), material);
  palm.position.set(0, -0.03, 0.01);
  palm.scale.set(1.08, 1.05, 0.62);
  hand.add(palm);
  // A mesh on a mesh (the ink line, the glow's mask) moves with it.
  const hull = new THREE.Mesh(palm.geometry, new THREE.MeshBasicMaterial());
  palm.add(hull);

  const pose = () => {
    arm.rotation.set(-1.2, 0.4, 0.7);
    hand.rotation.set(0.5, -0.3, 0.2);
    root.position.set(1, 2, 3);
    root.scale.setScalar(1.15);
    root.updateMatrixWorld(true);
  };
  pose();
  const before = [upper, palm, hull].map((mesh) => {
    const n = mesh.geometry.attributes.position.count;
    return [0, Math.floor(n / 2), n - 1].map((i) => plain(mesh, i, 0.009));
  });

  root.rotation.set(0, 0, 0);
  arm.rotation.set(0, 0, 0);
  hand.rotation.set(0, 0, 0);
  root.updateMatrixWorld(true);
  const replaced = skinRigid([arm]);
  expect(new Set(replaced.values()).size).toBe(2);
  expect(upper.parent).toBeNull();
  expect(palm.parent).toBeNull();
  pose();

  // A skinned mesh keeps its pieces in the order it met the meshes: the hand (added first) before the upper arm.
  for (const [k, mesh] of [upper, palm, hull].entries()) {
    const skin = replaced.get(mesh)!;
    const offset = mesh === upper ? palm.geometry.attributes.position.count : 0;
    const n = mesh.geometry.attributes.position.count;
    [0, Math.floor(n / 2), n - 1].forEach((i, j) => {
      const [at, ink] = skinned(skin, offset + i, 0.009);
      expect(at.distanceTo(before[k][j][0])).toBeLessThan(1e-6);
      expect(ink.distanceTo(before[k][j][1])).toBeLessThan(1e-6);
    });
  }
});

/** A frustum as the stage hands the sun's shadow pass (stage.ts), and one as every other picture's. */
const shadowPicture = Object.assign(new THREE.Frustum(), { shadows: true });
const otherPicture = new THREE.Frustum();

test("the fox throws its shadow with one skinned mesh per side, drawn nowhere else and left out when it is measured", () => {
  const guide = new Guide();
  const shadows: THREE.SkinnedMesh[] = [];
  let others = 0;
  guide.root.traverse((o) => {
    if (o instanceof THREE.Mesh && o.castShadow) o.userData.shadowOnly ? shadows.push(o as THREE.SkinnedMesh) : others++;
  });
  expect(others, "meshes still throwing a shadow of their own").toBe(0);
  expect(shadows.length).toBeGreaterThan(0);
  expect(shadows.length).toBeLessThanOrEqual(2);
  for (const shadow of shadows) {
    expect(shadow.intersectsFrustum(shadowPicture)).toBe(true);
    expect(shadow.intersectsFrustum(otherPicture)).toBe(false);
  }
  // Measured once before (three.js keeps a skinned mesh's first bounds), then moved.
  guide.root.updateMatrixWorld(true);
  new THREE.Box3().setFromObject(guide.root);
  guide.root.rotation.set(0.3, 1.1, 0);
  guide.root.position.set(2, 1, -3);
  guide.root.updateMatrixWorld(true);
  const measured = new THREE.Box3().setFromObject(guide.root);
  for (const shadow of shadows) shadow.removeFromParent();
  // Fire Rescue hangs its washing by the measured head: measured with the shadow, it hung elsewhere.
  expect(new THREE.Box3().setFromObject(guide.root).equals(measured), "the measured figure").toBe(true);
  // Its vertices lie on the figure, wherever their joints have taken them.
  const around = measured.clone().expandByScalar(0.05);
  const at = new THREE.Vector3();
  for (const shadow of shadows)
    for (let i = 0; i < shadow.geometry.attributes.position.count; i += 37) {
      shadow.getVertexPosition(i, at);
      expect(around.containsPoint(at), `shadow vertex ${i}`).toBe(true);
    }
});

test("a prop's shadow is one mesh seen only by the sun, and its parts in other colours bake together", () => {
  const prop = new THREE.Group();
  const red = new THREE.MeshStandardMaterial({ color: "#ff0000", roughness: 0.8 });
  const blue = new THREE.MeshStandardMaterial({ color: "#0000ff", roughness: 0.8 });
  const a = solid(new THREE.BoxGeometry(1, 1, 1), red);
  const b = solid(new THREE.BoxGeometry(1, 2, 1), blue);
  b.position.x = 2;
  const c = solid(new THREE.SphereGeometry(0.3, 8, 6), red, false);
  c.position.y = 1;
  prop.add(a, b, c);
  const triangles = (g: THREE.BufferGeometry) => (g.index ?? g.attributes.position).count / 3;
  const throwing = triangles(a.geometry) + triangles(b.geometry);
  mergeParts(prop);
  const meshes = prop.children.filter((o): o is THREE.Mesh => o instanceof THREE.Mesh);
  const casters = meshes.filter((m) => m.castShadow);
  expect(casters.length).toBe(1);
  expect(casters[0].userData.shadowOnly).toBe(true);
  expect(triangles(casters[0].geometry)).toBe(throwing);
  expect(casters[0].intersectsFrustum(shadowPicture)).toBe(true);
  expect(casters[0].intersectsFrustum(otherPicture)).toBe(false);
  expect(meshes.filter((m) => !m.userData.shadowOnly).length, "drawn meshes").toBe(1);
});

test("a moving thing's shadow is one skin whose hidden or removed parts throw none, culled round the thing", () => {
  const thing = new THREE.Group();
  const stuff = new THREE.MeshStandardMaterial({ color: "#ff0000" });
  const body = solid(new THREE.BoxGeometry(1, 1, 1), stuff);
  const lid = solid(new THREE.BoxGeometry(1, 0.1, 1), stuff);
  lid.position.y = 0.6;
  const arm = new THREE.Group();
  const paw = solid(new THREE.SphereGeometry(0.2, 8, 6), stuff);
  arm.add(paw);
  arm.position.x = 0.8;
  // Mirrored, its triangles would turn inside out in the skin: it keeps its own shadow.
  const mirrored = solid(new THREE.BoxGeometry(0.3, 0.3, 0.3), stuff);
  mirrored.scale.x = -1;
  mirrored.position.x = -0.8;
  thing.add(body, lid, arm, mirrored);
  shadowSkin(thing);
  const skins = thing.children.filter((o): o is THREE.SkinnedMesh => o instanceof THREE.SkinnedMesh && o.userData.shadowOnly);
  expect(skins.length).toBe(1);
  expect([body.castShadow, lid.castShadow, paw.castShadow, mirrored.castShadow]).toEqual([false, false, false, true]);
  const skeleton = skins[0].skeleton;
  const folded = (part: THREE.Object3D) => {
    skeleton.update();
    const i = skeleton.bones.indexOf(part as THREE.Bone);
    return skeleton.boneMatrices!.subarray(i * 16, i * 16 + 16).every((v) => v === 0);
  };
  expect([folded(body), folded(lid), folded(paw)]).toEqual([false, false, false]);
  lid.visible = false;
  arm.removeFromParent();
  expect([folded(body), folded(lid), folded(paw)], "hidden lid, paw let go").toEqual([false, true, true]);
  // Seen by the sun only where its shadow can fall into the picture: round the thing, wherever it went.
  const sun = (x: number) => {
    const camera = new THREE.OrthographicCamera(-5, 5, 5, -5, 0.1, 100);
    camera.position.set(x, 0, 20);
    camera.updateMatrixWorld();
    const frustum = new THREE.Frustum().setFromProjectionMatrix(camera.projectionMatrix.clone().multiply(camera.matrixWorldInverse));
    return Object.assign(frustum, { shadows: true });
  };
  thing.position.x = 30;
  thing.updateMatrixWorld(true);
  expect(skins[0].intersectsFrustum(sun(30))).toBe(true);
  expect(skins[0].intersectsFrustum(sun(0))).toBe(false);
  expect(skins[0].intersectsFrustum(otherPicture)).toBe(false);
});
