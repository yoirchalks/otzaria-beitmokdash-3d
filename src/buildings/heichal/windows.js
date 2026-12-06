import * as THREE from "three";
import { HEICHAL as H } from "./dimensions.js";

// I Kings 6:4, "shekufim atumim"; Vayikra Rabbah 31:7 and Rashi, Menachot
// 86b: narrow inside and wide outside, to send light out to the world.
// Tiferet Yisrael, Middot 4:3: above the roofs of the cells.
// Reconstruction: their number, places and sizes.
const WINDOW = {
  y: 33,
  inner: { width: 1, height: 5 },
  outer: { width: 4, height: 8 },
  // The narrow opening runs this far through the wall before it widens.
  neck: 1,
};
const SIDE_X = [-8, 0, 8, 16, 24];
// Over the doorway, where they were seen from the Ulam (Bartenura, Middot
// 3:8).
const EAST_Z = [-6, 6];

const half = H.interiorWidth / 2;

// `at` maps (along the wall, height, outward from its inner face) to x, y, z.
const windows = [
  ...[-1, 1].flatMap((side) =>
    SIDE_X.map((x) => ({
      depth: H.towerHalf - half,
      at: (a, y, d) => [x + a, y, side * (half + d)],
    })),
  ),
  ...EAST_Z.map((z) => ({
    depth: H.heichalWallThickness,
    at: (a, y, d) => [H.heichalEast + d, y, z + a],
  })),
];

function opening({ at }, { width, height }, d0, d1) {
  const p = at(-width / 2, WINDOW.y - height / 2, d0);
  const q = at(width / 2, WINDOW.y + height / 2, d1);

  return p.flatMap((v, i) => [Math.min(v, q[i]), Math.max(v, q[i])]);
}

// Reconstruction: how much of the wall is left shut outside them, for
// Targum Yonatan.
const SHUT = 1;

// The openings cut in the walls, by each opinion (see opinions.js). Each
// starts just inside the house, to pass through the gold lining too.
// Rashi: narrow inside, wide outside. Targum Yonatan (Radak, I Kings 6:4):
// open inside and shut outside.
export function windowVoids(option) {
  if (option === "targumYonatan") {
    return windows.map((window) =>
      opening(window, WINDOW.outer, -0.1, window.depth - SHUT),
    );
  }

  return windows.flatMap((window) => [
    opening(window, WINDOW.inner, -0.1, WINDOW.neck),
    opening(window, WINDOW.outer, WINDOW.neck, window.depth),
  ]);
}

const corners = ({ width, height }) =>
  [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ].map(([a, b]) => [(a * width) / 2, WINDOW.y + (b * height) / 2]);

// The sloping sides of each window, from the narrow opening to the wide one.
export function createWindows(group, materials) {
  const inner = corners(WINDOW.inner);
  const outer = corners(WINDOW.outer);

  for (const { at, depth } of windows) {
    const positions = [];
    const index = [];
    const centre = new THREE.Vector3(
      ...at(0, WINDOW.y, (WINDOW.neck + depth) / 2),
    );

    for (let i = 0; i < 4; i++) {
      const next = (i + 1) % 4;
      const quad = [
        at(...inner[i], WINDOW.neck),
        at(...inner[next], WINDOW.neck),
        at(...outer[next], depth),
        at(...outer[i], depth),
      ].map((p) => new THREE.Vector3(...p));
      const normal = new THREE.Vector3().crossVectors(
        quad[1].clone().sub(quad[0]),
        quad[2].clone().sub(quad[0]),
      );
      const first = positions.length / 3;

      // Facing into the opening.
      if (normal.dot(centre.clone().sub(quad[0])) < 0) quad.reverse();

      quad.forEach((p) => positions.push(...p.toArray()));
      index.push(...[0, 1, 2, 0, 2, 3].map((k) => first + k));
    }

    const geometry = new THREE.BufferGeometry();

    geometry.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(positions, 3),
    );
    geometry.setAttribute(
      "uv",
      new THREE.Float32BufferAttribute(
        new Float32Array((positions.length / 3) * 2),
        2,
      ),
    );
    geometry.setIndex(index);
    geometry.computeVertexNormals();

    const mesh = new THREE.Mesh(geometry, materials.carvedStone);

    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
  }
}
