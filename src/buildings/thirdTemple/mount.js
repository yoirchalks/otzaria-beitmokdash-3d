import * as THREE from "three";
import { createSlope } from "../../architecture/slope.js";
import { part } from "../../layout/placement.js";
import { blockOf } from "./boxes.js";
import { LEVELS, THIRD as T } from "./dimensions.js";
import {
  EDGE,
  RINGS,
  createLandscape,
  groundAt,
  hillsAt,
  riverWidth,
  withGround,
} from "./landscape.js";
import { opinions } from "../../opinions.js";
import { EAST_STEPS } from "./gates.js";

const M = T.mount;
const half = M.size / 2;

// 40:5: a reed thick and a reed high. Its gates: one in the east (42:15);
// the others as in Middot 1:3.
function createWall(parent, materials) {
  const w = M.wall;
  const g = M.gateWidth / 2;
  const stone = materials.marble;
  const run = (x0, x1, z0, z1) =>
    blockOf(
      parent,
      [x0, x1, groundAt(x0) - 2, groundAt(x0) + w, z0, z1],
      stone,
    );

  for (const x of [-half - w, half]) {
    run(x, x + w, g, half + w);
  }

  run(-half - w, -half, -half - w, -g);

  // In the east, over the river.
  const [r0, r1] = [T.riverZ - 22, T.riverZ + 22];

  run(half, half + w, -half - w, r0);
  run(half, half + w, r1, -g);
  blockOf(parent, [half, half + w, 3, w, r0, r1], stone);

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
function createWaters(parent, { water: material }) {
  const waters = part(parent, "thirdWaters");
  const river = part(parent, "thirdRiver");
  const { innerHalf, outerCourt, wall } = T;
  const south = T.riverZ;
  const stretch = (target, [x0, z0], [x1, z1], [y0, y1], from, to) => {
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
    target.add(mesh);
  };
  const lift = 0.06;
  const inner = [LEVELS.inner + lift, LEVELS.inner + lift];
  const outer = [LEVELS.outer + lift, LEVELS.outer + lift];
  const outside = outerCourt.east + wall;

  stretch(waters, [-40, -7], [-20, south], inner, 0.15, 0.25);
  stretch(waters, [-20, south], [innerHalf, south], inner, 0.25, 0.4);
  stretch(
    waters,
    [innerHalf + wall, south],
    [outerCourt.east, south],
    outer,
    0.5,
    0.8,
  );
  stretch(
    river,
    [outside, south],
    [M.slopeEast, south],
    [groundAt(outside) + lift, groundAt(M.slopeEast) + lift],
    1,
    1.5,
  );
  stretch(
    river,
    [M.slopeEast, south],
    [half, south],
    [groundAt(M.slopeEast) + lift, groundAt(half) + lift * 4],
    1.5,
    40,
  );
  stretch(
    river,
    [half, south],
    [EDGE, south],
    [groundAt(half) + lift * 4, hillsAt(EDGE, south) + 1],
    40,
    40,
  );

  // Down the mountain, a little over the ground.
  for (let i = 1; i < RINGS.length; i++) {
    const [x0, x1] = [EDGE + RINGS[i - 1], EDGE + RINGS[i]];

    stretch(
      river,
      [x0, south],
      [x1, south],
      [hillsAt(x0, south) + 1, hillsAt(x1, south) + 1],
      riverWidth(x0),
      riverWidth(x1),
    );
  }
}

// Under Malbim's seven steps in the east (see EAST_STEPS), the top of the
// mount is no lower anywhere than at the gates. Reconstruction.
export function createMount(scene, materials) {
  const mount = part(scene, "thirdMount");

  opinions(mount, "thirdEastSteps", (group, option) => {
    const level = LEVELS.outer - EAST_STEPS[option] * T.step;

    withGround(Math.max(level, 0), () => {
      createLandscape(group, materials);
      createWall(part(group, "thirdMountWall"), materials);
      createWaters(group, materials);
    });
  });
}
