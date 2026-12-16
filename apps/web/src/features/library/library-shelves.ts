import * as T from 'three';
import type { DiarySummary } from '../diary/diary-types';

type Binding = T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>;
type Spine = {
  source: Binding;
  first: number;
  bounds: T.Box3;
  center: T.Vector3;
  world: T.Vector3;
  trim: number[];
};

export function bindShelves(model: T.Object3D, diaries: readonly DiarySummary[]) {
  const readable: { mesh: Binding; diary: DiarySummary; hit: T.Box3; rest: number; pull: number }[] = [];
  const ripple: { world: T.Vector3; shift: number; move: (shift: number) => void }[] = [];
  model.updateMatrixWorld(true);

  // The two front bays on either side have mirrored transforms. Toward the aisle
  // is local -X in all four. Each indexed binding contains many disconnected boxes.
  for (const bay of model.children) {
    if (!/^Archive[_ ]bay/i.test(bay.name) || bay.position.y > 7 || Math.abs(bay.position.z) > 18) continue;
    const bindings = bay.children.filter((o): o is Binding =>
      o instanceof T.Mesh && /^binding/i.test(o.material.name));
    const gilt = bay.children.find(o => /^Gilt[_ ]spine/i.test(o.name));
    if (!(gilt instanceof T.Mesh) || !bindings.length) continue;
    const left = bay.position.x < 0, near = bay.position.z > 0;
    const spines: Spine[] = [];
    for (const source of bindings) {
      const pos = source.geometry.getAttribute('position');
      // Draco stores eight contiguous corners per book, but reorders the triangles.
      for (let first = 0; first < pos.count; first += 8) {
        const bounds = new T.Box3();
        for (let j = first; j < first + 8; j++) bounds.expandByPoint(new T.Vector3().fromBufferAttribute(pos, j));
        const center = bounds.getCenter(new T.Vector3());
        const world = center.clone().applyMatrix4(bay.matrixWorld);
        if (near && (world.z < 2.05 || world.z > (left ? 3.15 : 5.25))) continue;
        spines.push({ source, first, bounds, center, world, trim: [] });
      }
    }
    // World-space targets avoid the entrance pillars, wall flames and hero links.
    const frontBay = bay.position.y === 0 && Math.abs(bay.position.z) <= 6;
    const targets = !frontBay ? [] : near
      ? left ? [[1.1, 2.6], [2.65, 2.23], [4.9, 2.7]] : [[1.1, 4.9], [2.65, 2.6], [4.2, 4.25]]
      : [[.5, -3.7], [4.9, left ? -4.05 : -4.6]];
    const selected: Spine[] = [];
    for (const [y, z] of targets) {
      const score = ({ world, bounds }: Spine) =>
        (world.y - y) ** 2 + (world.z - z) ** 2 - (bounds.max.z - bounds.min.z);
      spines.sort((a, b) => score(a) - score(b));
      if (spines.length && readable.length + selected.length < diaries.length) selected.push(spines.shift()!);
    }
    const waves = spines.filter((_, i) => i % Math.max(1, Math.ceil(spines.length / 32)) === 0);
    const moving = [...selected, ...waves];
    // Tooling is a second shared mesh. Match its vertices to the spine in the shelf plane.
    const gold = gilt.geometry.getAttribute('position');
    for (let i = 0; i < gold.count; i++) {
      const y = gold.getY(i), z = gold.getZ(i);
      for (const spine of moving) {
        const { min, max } = spine.bounds;
        if (y >= min.y && y <= max.y && z >= min.z && z <= max.z) {
          spine.trim.push(i);
          break;
        }
      }
    }
    const copies = new Map<T.Mesh, T.BufferGeometry>();
    function isolate(mesh: T.Mesh) {
      if (!copies.has(mesh)) {
        copies.set(mesh, mesh.geometry);
        mesh.geometry = mesh.geometry.clone();
      }
      return copies.get(mesh)!;
    }
    function extract(mesh: T.Mesh, vertices: number[], center: T.Vector3) {
      isolate(mesh);
      const pos = mesh.geometry.getAttribute('position');
      const indices = mesh.geometry.index!.array;
      const take = new Set(vertices);
      const coords: number[] = [], keep: number[] = [];
      for (const i of indices) {
        if (take.has(i)) coords.push(pos.getX(i) - center.x, pos.getY(i) - center.y, pos.getZ(i) - center.z);
        else keep.push(i);
      }
      mesh.geometry.setIndex(keep);
      const geometry = new T.BufferGeometry();
      geometry.setAttribute('position', new T.Float32BufferAttribute(coords, 3));
      geometry.computeVertexNormals();
      return geometry;
    }
    function corners(first: number) { return Array.from({ length: 8 }, (_, i) => first + i); }
    for (const { source, first, bounds, center, trim } of selected) {
      const mesh = new T.Mesh(extract(source, corners(first), center), source.material.clone());
      mesh.position.copy(center);
      mesh.material.emissive.setHex(0xffa943);
      if (trim.length) mesh.add(new T.Mesh(extract(gilt, trim, center), gilt.material));
      bay.add(mesh);
      const diary = diaries[readable.length];
      mesh.userData.diary = diary;
      // The off-axis entrance camera shifts the pointer ray by up to 58 cm
      // on the left. Keep the resting spine and pull-out path in the same hit area.
      const hit = bounds.clone();
      hit.max.x = hit.min.x + .04;
      hit.min.x -= left ? .58 : .31;
      hit.applyMatrix4(bay.matrixWorld).expandByScalar(.045);
      readable.push({ mesh, diary, hit, rest: center.x, pull: 0 });
    }
    function displacement(mesh: T.Mesh, vertices: number[]) {
      const rest = isolate(mesh).getAttribute('position');
      const pos = mesh.geometry.getAttribute('position');
      return (shift: number) => {
        for (const i of vertices) pos.setX(i, rest.getX(i) - shift);
        pos.needsUpdate = true;
      };
    }
    for (const { source, first, trim, world } of waves) {
      const cover = displacement(source, corners(first)), tooling = displacement(gilt, trim);
      ripple.push({ world, shift: 0, move(shift) { cover(shift); tooling(shift); } });
    }
  }
  return {
    readable,
    update(hovered: typeof readable[number] | undefined, lantern: T.PointLight, time: number, dt: number, still: boolean) {
      for (const book of readable) {
        const target = hovered === book ? 1 : 0;
        book.pull = still ? target : T.MathUtils.damp(book.pull, target, 13, dt);
        book.mesh.position.x = book.rest - .28 * book.pull;
        book.mesh.rotation.z = .075 * book.pull;
        book.mesh.material.emissiveIntensity = .105 + .035 * Math.sin(time * 1.6 + book.rest * 32) + .34 * book.pull;
      }
      const lit = !still && lantern.intensity > .5;
      for (const book of ripple) {
        const d2 = lit ? lantern.position.distanceToSquared(book.world) : Infinity;
        const target = d2 < 4.3 ** 2 ? .12 * Math.exp(-d2 / 6) : 0;
        if (!target && !book.shift) continue;
        const shift = still ? 0 : T.MathUtils.damp(book.shift, target, 10, dt);
        if (Math.abs(shift - book.shift) < .00001 && target) continue;
        book.shift = shift < .0001 ? 0 : shift;
        book.move(book.shift);
      }
    },
  };
}
