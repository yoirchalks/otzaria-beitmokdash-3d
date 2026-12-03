import * as THREE from "three";
import { createSlope } from "../../architecture/slope.js";
import { part } from "../../layout/placement.js";
import { blockOf } from "./boxes.js";
import { LEVELS, THIRD as T } from "./dimensions.js";

const M = T.mount;
const half = M.size / 2;

// Height of the ground, which rises to the west.
export function groundAt(x) {
  const t = (M.slopeEast - x) / (M.slopeEast - M.slopeWest);

  return Math.min(Math.max(t, 0), 1) * M.rise;
}

function createGround(parent, materials) {
  const size = 12000;
  const geometry = new THREE.PlaneGeometry(size, size, 3, 1);
  const position = geometry.attributes.position;
  const columns = [-size / 2, M.slopeWest, M.slopeEast, size / 2];

  geometry.rotateX(-Math.PI / 2);

  for (let i = 0; i < position.count; i++) {
    const x = columns[i % 4];

    position.setX(i, x);
    position.setY(i, groundAt(x));
  }

  geometry.computeVertexNormals();

  const ground = new THREE.Mesh(geometry, materials.terrain);

  ground.receiveShadow = true;
  parent.add(ground);
}

// 40:5: a reed thick and a reed high. Its gates: one in the east (42:15);
// the others as in Middot 1:3.
function createWall(parent, materials) {
  const w = M.wall;
  const g = M.gateWidth / 2;
  const stone = materials.stone;
  const run = (x0, x1, z0, z1) =>
    blockOf(
      parent,
      [x0, x1, groundAt(x0) - 2, groundAt(x0) + w, z0, z1],
      stone,
    );

  for (const x of [-half - w, half]) {
    run(x, x + w, -half - w, -g);
    run(x, x + w, g, half + w);
  }

  // North, with one gate, and south, with two.
  for (const [z, gates] of [
    [half, [400]],
    [-half - w, [-400, 400]],
  ]) {
    const ends = [-half, ...gates.flatMap((x) => [x - g, x + g]), half];

    for (let i = 0; i < ends.length; i += 2) {
      const [x0, x1] = [ends[i], ends[i + 1]];

      if (x0 > M.slopeWest || x1 < M.slopeEast) {
        run(x0, x1, z, z + w);
        continue;
      }

      // Over the slope.
      run(x0, M.slopeWest, z, z + w);
      run(M.slopeEast, x1, z, z + w);
      createSlope(
        parent,
        {
          x0: M.slopeWest,
          y0: groundAt(M.slopeWest) + w,
          x1: M.slopeEast,
          y1: groundAt(M.slopeEast) + w,
          z0: z,
          z1: z + w,
          thickness: w + 2,
        },
        stone,
      );
    }
  }
}

// 47:1-5; Rashi: from under the threshold, aslant to the south of the altar,
// and out; a thread at first (Yoma 77b), growing into a river.
function createWaters(parent) {
  const waters = part(parent, "thirdWaters");
  const material = new THREE.MeshStandardMaterial({
    color: 0x3f7f9a,
    roughness: 0.12,
    metalness: 0.15,
  });
  const { innerHalf, outerCourt, wall } = T;
  const south = -innerHalf + 1.8;
  const stretch = ([x0, z0], [x1, z1], [y0, y1], from, to) => {
    const dx = x1 - x0;
    const dz = z1 - z0;
    const length = Math.hypot(dx, dz);
    const nx = -dz / length / 2;
    const nz = dx / length / 2;
    const geometry = new THREE.BufferGeometry();

    geometry.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(
        [
          [x0 + nx * from, y0, z0 + nz * from],
          [x0 - nx * from, y0, z0 - nz * from],
          [x1 - nx * to, y1, z1 - nz * to],
          [x1 + nx * to, y1, z1 + nz * to],
        ].flat(),
        3,
      ),
    );
    // Facing up.
    geometry.setIndex([0, 2, 1, 0, 3, 2]);
    geometry.computeVertexNormals();

    const mesh = new THREE.Mesh(geometry, material);

    mesh.receiveShadow = true;
    waters.add(mesh);
  };
  const lift = 0.06;
  const inner = [LEVELS.inner + lift, LEVELS.inner + lift];
  const outer = [LEVELS.outer + lift, LEVELS.outer + lift];
  const outside = outerCourt.east + wall;

  stretch([-40, -7], [-20, south], inner, 0.15, 0.25);
  stretch([-20, south], [innerHalf, south], inner, 0.25, 0.4);
  stretch([innerHalf + wall, south], [outerCourt.east, south], outer, 0.5, 0.8);
  stretch(
    [outside, south],
    [M.slopeEast, south],
    [groundAt(outside) + lift, lift],
    1,
    1.5,
  );
  stretch([M.slopeEast, south], [half, south], [lift, lift * 4], 1.5, 40);
}

export function createMount(scene, materials) {
  const mount = part(scene, "thirdMount");

  createGround(mount, materials);
  createWall(mount, materials);
  createWaters(scene);
}
