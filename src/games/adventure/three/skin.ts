import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

// A jointed figure is dozens of small meshes (an arm with its fingers is twenty), and every mesh costs the phone
// a draw in every pass – the picture, the shadow, the ink line, the glow's mask. Skinned, every vertex follows its
// joint on the graphics card instead, so all parts drawn alike are one draw, however many joints they hang on.

/** A skinned mesh whose every vertex follows exactly one joint, as rigidly as the mesh it replaced. */
export class RigidSkin extends THREE.SkinnedMesh {
  /** Where its pieces lie, each in its joint's space: their bounds, without moving every vertex on the CPU. */
  readonly pieces: { bone: THREE.Object3D; sphere: THREE.Sphere }[] = [];

  /** The farthest (`side` 1) or nearest (-1) any piece reaches along `ahead`, seen from `from`. */
  reach(from: THREE.Vector3, ahead: THREE.Vector3, side: number, sphere = new THREE.Sphere()) {
    let best = -side * Number.POSITIVE_INFINITY;
    for (const piece of this.pieces) {
      sphere.copy(piece.sphere).applyMatrix4(piece.bone.matrixWorld);
      const d = sphere.center.sub(from).dot(ahead) + side * sphere.radius;
      best = side > 0 ? Math.max(best, d) : Math.min(best, d);
    }
    return best;
  }
}

/**
 * Turns all meshes under each of `roots` into one skinned mesh per look (material, shadows, draw order, layers,
 * shown or hidden), in place: each mesh's place against its joint – the nearest group above it – is baked into its
 * vertices, and the joint moves them. Looks the same: the joints keep moving as before, and the ink line keeps its
 * direction and length (`inkNormal`, see contour.ts), which a part's own size scaled. Returns which skinned mesh
 * took each mesh's place.
 */
export function skinRigid(roots: THREE.Object3D[]): Map<THREE.Mesh, RigidSkin> {
  type Piece = { mesh: THREE.Mesh; bone: THREE.Object3D; local: THREE.Matrix4 };
  const looks = new Map<string, { root: THREE.Object3D; pieces: Piece[] }>();
  const bones: THREE.Object3D[] = [];
  const boneIndex = new Map<THREE.Object3D, number>();
  roots.forEach((root, r) => {
    root.traverse((o) => {
      if (!(o instanceof THREE.Mesh) || o instanceof THREE.SkinnedMesh || Array.isArray(o.material)) return;
      // Meshes hanging on a mesh (the ink line, the glow's mask) move with it: its joint is theirs.
      const local = new THREE.Matrix4();
      let bone: THREE.Object3D = o;
      do {
        bone.updateMatrix();
        local.premultiply(bone.matrix);
        bone = bone.parent!;
      } while (bone instanceof THREE.Mesh);
      if (!boneIndex.has(bone)) {
        boneIndex.set(bone, bones.length);
        bones.push(bone);
      }
      const key = [r, o.material.uuid, o.castShadow, o.receiveShadow, o.renderOrder, o.layers.mask, o.visible, o.geometry.index !== null].join("|");
      if (!looks.has(key)) looks.set(key, { root, pieces: [] });
      looks.get(key)!.pieces.push({ mesh: o, bone, local });
    });
  });
  // The joints' own matrices are the bones: vertices are already in their joint's space.
  const skeleton = new THREE.Skeleton(
    bones as THREE.Bone[],
    bones.map(() => new THREE.Matrix4()),
  );
  const replaced = new Map<THREE.Mesh, RigidSkin>();
  for (const { root, pieces } of looks.values()) {
    const parts = pieces.map(({ mesh, bone, local }) => {
      const part = mesh.geometry.clone();
      const ink = (part.attributes.inkNormal ?? part.attributes.normal).clone();
      ink.applyMatrix3(new THREE.Matrix3().setFromMatrix4(local));
      part.setAttribute("inkNormal", ink);
      part.applyMatrix4(local);
      const count = part.attributes.position.count;
      const index = new Uint16Array(count * 4);
      const weight = new Float32Array(count * 4);
      for (let i = 0; i < count; i++) {
        index[i * 4] = boneIndex.get(bone)!;
        weight[i * 4] = 1;
      }
      part.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(index, 4));
      part.setAttribute("skinWeight", new THREE.Float32BufferAttribute(weight, 4));
      return part;
    });
    // Only what every piece has can be merged.
    const shared = Object.keys(parts[0].attributes).filter((name) => parts.every((p) => p.attributes[name]));
    for (const part of parts) for (const name of Object.keys(part.attributes)) if (!shared.includes(name)) part.deleteAttribute(name);
    const first = pieces[0].mesh;
    const skin = new RigidSkin(mergeGeometries(parts), first.material);
    for (const part of parts) part.dispose();
    for (const { mesh, bone, local } of pieces) {
      if (!mesh.geometry.boundingSphere) mesh.geometry.computeBoundingSphere();
      skin.pieces.push({ bone, sphere: mesh.geometry.boundingSphere!.clone().applyMatrix4(local) });
    }
    skin.bindMode = THREE.DetachedBindMode;
    skin.bind(skeleton, new THREE.Matrix4());
    // The bones carry it all the way into the world, so it stays where the world's origin is, and its bounds
    // would have to be skinned on the CPU in every frame to cull it: it is always drawn.
    skin.matrixAutoUpdate = false;
    skin.matrixWorldAutoUpdate = false;
    skin.frustumCulled = false;
    skin.castShadow = first.castShadow;
    skin.receiveShadow = first.receiveShadow;
    skin.renderOrder = first.renderOrder;
    skin.layers.mask = first.layers.mask;
    skin.visible = first.visible;
    root.add(skin);
    for (const { mesh } of pieces) replaced.set(mesh, skin);
  }
  for (const mesh of replaced.keys()) mesh.removeFromParent();
  return replaced;
}

/**
 * The shadow of everything under `root` that throws one, as one skinned mesh per side drawn only into the sun's shadow
 * (`shadows` on the stage's shadow frustum, as `shadowCasters` in props.ts): the fox threw its shadow with 25 draws,
 * one per look, a monkey with 7. Parts skinned before keep their joints; a plain mesh is a joint of its own, so it
 * follows whatever moves it, and while it is hidden or taken off the thing (a part hidden in the story, a thing let
 * go) its joint folds to nothing, so its shadow goes with it. A part that throws its shadow otherwise (mirrored, with
 * holes, many at once) keeps its own. Call it after the thing is built and baked, and on the fox after the ink line and
 * the glow are made (contour.ts outlines what throws a shadow).
 */
export function shadowSkin(root: THREE.Object3D) {
  root.updateWorldMatrix(true, true);
  const casters: THREE.Mesh[] = [];
  root.traverse((o) => {
    if (o instanceof THREE.Mesh && o.castShadow && o.visible && skinsShadow(o)) casters.push(o);
  });
  const skinned = casters.find((o): o is THREE.SkinnedMesh => o instanceof THREE.SkinnedMesh);
  // The joints of the parts skinned before keep their places, so their vertices' joint numbers stay right.
  const bones: THREE.Object3D[] = [...(skinned?.skeleton.bones ?? [])];
  const firstPart = bones.length;
  const sides = new Map<string, THREE.BufferGeometry[]>();
  // Round everything under the thing, in its own space, for leaving its shadow out where it can't be seen.
  const toRoot = root.matrixWorld.clone().invert();
  const bounds = new THREE.Box3();
  root.traverse((o) => {
    if (o instanceof THREE.Mesh && !(o instanceof THREE.SkinnedMesh) && o.visible) {
      if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
      bounds.union(o.geometry.boundingBox!.clone().applyMatrix4(o.matrixWorld).applyMatrix4(toRoot));
    }
  });
  for (const o of casters) {
    if (o instanceof THREE.SkinnedMesh && o.skeleton !== skinned?.skeleton) continue;
    const shape = new THREE.BufferGeometry();
    shape.setAttribute("position", o.geometry.attributes.position.clone());
    if (o.geometry.index) shape.setIndex(o.geometry.index.clone());
    if (o instanceof THREE.SkinnedMesh) {
      shape.setAttribute("skinIndex", o.geometry.attributes.skinIndex.clone());
      shape.setAttribute("skinWeight", o.geometry.attributes.skinWeight.clone());
    } else {
      const count = shape.attributes.position.count;
      const index = new Uint16Array(count * 4).fill(0);
      const weight = new Float32Array(count * 4).fill(0);
      for (let i = 0; i < count; i++) {
        index[i * 4] = bones.length;
        weight[i * 4] = 1;
      }
      bones.push(o);
      shape.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(index, 4));
      shape.setAttribute("skinWeight", new THREE.Float32BufferAttribute(weight, 4));
    }
    const m = o.material as THREE.Material;
    const key = `${m.side} ${m.shadowSide}`;
    sides.set(key, [...(sides.get(key) ?? []), shape]);
    o.castShadow = false;
  }
  if (sides.size === 0) return;
  const skeleton = new PartSkeleton(root, firstPart, bones);
  const sphere = new THREE.Sphere();
  if (!bounds.isEmpty()) bounds.getBoundingSphere(sphere);
  // Parts swing out of where they were built (an arm, a lid, a drum): a little more round it.
  sphere.radius = sphere.radius * 1.25 + 0.3;
  const reach = { boundingSphere: sphere, geometry: { boundingSphere: sphere }, matrixWorld: root.matrixWorld } as unknown as THREE.Mesh;
  const seen = !bounds.isEmpty() && !skinned;
  for (const [key, shapes] of sides) {
    const indexed = shapes.every((g) => g.index);
    const geometry = mergeGeometries(indexed ? shapes : shapes.map((g) => (g.index ? g.toNonIndexed() : g)));
    for (const shape of shapes) shape.dispose();
    const [side, shadowSide] = key.split(" ");
    const material = new THREE.MeshBasicMaterial({ side: Number(side) as THREE.Side, colorWrite: false, depthWrite: false });
    material.shadowSide = shadowSide === "null" ? null : (Number(shadowSide) as THREE.Side);
    const shadow = new THREE.SkinnedMesh(geometry, material);
    shadow.bindMode = THREE.DetachedBindMode;
    shadow.bind(skeleton, new THREE.Matrix4());
    shadow.matrixAutoUpdate = false;
    shadow.matrixWorldAutoUpdate = false;
    shadow.castShadow = true;
    shadow.userData.shadowOnly = true;
    // Never drawn anywhere but in the shadow, and there culled by the sphere round the thing (the fox is always seen).
    shadow.intersectsFrustum = (frustum) => {
      const shadows = frustum as THREE.Frustum & { shadows?: boolean };
      return shadows.shadows === true && (!seen || frustum.intersectsObject(reach));
    };
    // Empty bounds: measuring the figure (`Box3.setFromObject`, which keeps a skinned mesh's first bounds for good)
    // and rays see only the meshes drawn. Measured with it, Fire Rescue's washing hung at another height.
    shadow.boundingBox = new THREE.Box3();
    shadow.boundingSphere = new THREE.Sphere();
    root.add(shadow);
  }
}

/** Whether a mesh's shadow can be thrown by a skin: one material, solid, not mirrored, one copy. */
function skinsShadow(o: THREE.Mesh) {
  const m = o.material as THREE.MeshStandardMaterial;
  // A mirrored part's triangles turn inside out in the skin (three.js turns them back only while drawing the mesh).
  return (
    !Array.isArray(m) &&
    !m.alphaTest &&
    !m.displacementMap &&
    !m.clippingPlanes?.length &&
    !(o instanceof THREE.InstancedMesh) &&
    !o.morphTargetInfluences &&
    (o instanceof THREE.SkinnedMesh || o.matrixWorld.determinant() > 0)
  );
}

/** A skeleton whose plain parts (joints from `first` on) fold to nothing while hidden or no longer on `root`. */
class PartSkeleton extends THREE.Skeleton {
  constructor(
    private readonly root: THREE.Object3D,
    private readonly first: number,
    bones: THREE.Object3D[],
  ) {
    super(
      bones as THREE.Bone[],
      bones.map(() => new THREE.Matrix4()),
    );
  }

  update() {
    super.update();
    for (let i = this.first; i < this.bones.length; i++) {
      let o: THREE.Object3D | null = this.bones[i];
      while (o && o !== this.root && o.visible) o = o.parent;
      if (o !== this.root) this.boneMatrices?.fill(0, i * 16, i * 16 + 16);
    }
  }
}
