import * as THREE from "three";
import { P } from "./materials.js";
import { add, box, lathe, place } from "./shapes.js";
import { shelves, table } from "./furniture.js";

const curve = (points) =>
  new THREE.CatmullRomCurve3(points.map(([x, y]) => new THREE.Vector3(x, y, 0)));
const tube = (path, radius) => new THREE.TubeGeometry(path, 10, radius, 6);

const lyreArms = [-1, 1].map((s) =>
  tube(curve([[s * 0.35, 0.4], [s * 0.6, 0.9], [s * 0.45, 1.5]]), 0.05),
);

// A kinor: seven strings between a sound box and a crossbar.
export function lyre(g) {
  box(g, [0.95, 0.5, 0.2], [0, 0, 0], P.wood);
  for (const arm of lyreArms) add(g, arm, P.wood);
  box(g, [1.2, 0.08, 0.08], [0, 1.46, 0], P.wood);

  for (let i = -3; i <= 3; i++) {
    box(g, [0.018, 1.16, 0.018], [i * 0.1, 0.32, 0.11], P.white);
  }
}

const harpBack = curve([[-0.7, 0.1], [-0.55, 1.4], [0.75, 2.3]]);
const harpFrame = tube(harpBack, 0.11);

// A nevel, larger and with more strings.
export function harp(g) {
  add(g, harpFrame, P.wood);
  box(g, [1.7, 0.14, 0.22], [0, 0, 0], P.wood);

  for (let i = 0; i < 10; i++) {
    const { x, y } = harpBack.getPoint(0.2 + i * 0.077);

    box(g, [0.018, y - 0.1, 0.018], [x, 0.1, 0], P.white);
  }
}

const cymbal = lathe([[0, 0.12], [0.12, 0.12], [0.16, 0.04], [0.4, 0]], 20);

export function cymbals(g) {
  add(g, cymbal, P.brass, [-0.3, 0, 0]);
  add(g, cymbal, P.brass, [0.25, 0.12, 0], { rotation: [0, 0, 0.35] });
}

const horn = lathe([[0.03, 0], [0.045, 1.1], [0.08, 1.4], [0.22, 1.65]], 14);

// Silver trumpets, lying side by side.
export function trumpets(g) {
  for (const z of [-0.25, 0.25]) {
    add(g, horn, P.silver, [-0.8, 0.22, z], { rotation: [0, 0, -Math.PI / 2] });
  }
}

const pipe = new THREE.CylinderGeometry(0.035, 0.045, 1, 8);

export function flutes(g) {
  for (const z of [-0.15, 0, 0.15]) {
    add(g, pipe, P.wicker, [0, 0.05, z], { rotation: [0, 0, Math.PI / 2] });
  }
}

// Middot 2:6: harps, lyres, cymbals and all the instruments of song: along a
// wall six amot long.
export function instrumentStore(g) {
  for (const x of [-2.4, 2.4]) place(g, harp, [x, 0, 0], x > 0 ? 0.2 : -0.2);

  place(g, shelves, [0, 0, 0], 0, { width: 2.8, height: 3.6, levels: 2 });

  for (const x of [-0.65, 0.65]) {
    place(g, lyre, [x, 0.1, 0.1]);
    place(g, lyre, [x, 1.9, 0.1]);
  }
}

export function instrumentTable(g) {
  const height = 1.4;

  place(g, table, [0, 0, 0], 0, { width: 2.6, depth: 1.2, height });
  place(g, cymbals, [-0.75, height, 0.15]);
  place(g, trumpets, [0.45, height, -0.1], 0.1);
  place(g, flutes, [-0.6, height, -0.4]);
}
