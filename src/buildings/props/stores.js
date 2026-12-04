import * as THREE from "three";
import { createHearthFire } from "../mizbeach/fire.js";
import { P } from "./materials.js";
import { add, box, lathe, place } from "./shapes.js";
import { table } from "./furniture.js";

// Vessels, food and work tools.
const jarShape = lathe([
  [0, 0], [0.14, 0], [0.3, 0.35], [0.33, 0.6], [0.24, 0.85], [0.12, 0.95],
  [0.12, 1.08], [0.17, 1.12],
]);
const bowlShape = lathe([[0, 0], [0.4, 0], [0.8, 0.45], [1, 1], [0.88, 1], [0.7, 0.5], [0, 0.25]], 16);
const sackShape = lathe([[0, 0], [0.42, 0.02], [0.5, 0.3], [0.44, 0.7], [0.5, 0.85], [0.4, 0.8]], 10);
const dome = new THREE.SphereGeometry(1, 12, 5, 0, Math.PI * 2, 0, Math.PI / 2);
const heapShape = new THREE.ConeGeometry(1, 1, 14, 3);
const ball = new THREE.SphereGeometry(1, 8, 6);
const cylinder = new THREE.CylinderGeometry(1, 1, 1, 12);
const disc = new THREE.CircleGeometry(1, 20);

export function jar(g, { height = 1.2, material = P.clay }) {
  const s = height / 1.12;

  add(g, jarShape, material, [0, 0, 0], { scale: [s, s, s] });
}

export function jars(g, { columns = 3, rows = 2, height = 1.6, gap = 1.1, material }) {
  for (let i = 0; i < columns; i++) {
    for (let j = 0; j < rows; j++) {
      place(
        g,
        jar,
        [(i - (columns - 1) / 2) * gap, 0, (j - (rows - 1) / 2) * gap],
        0,
        { height, material },
      );
    }
  }
}

// An open sack with its contents showing.
export function sack(g, { fill = P.white, size = 1 }) {
  add(g, sackShape, P.sacking, [0, 0, 0], { scale: [size, size, size] });
  add(g, dome, fill, [0, 0.72 * size, 0], { scale: [0.42 * size, 0.28 * size, 0.42 * size] });
}

export function bowl(g, { radius = 0.4, material = P.clay, fill }) {
  add(g, bowlShape, material, [0, 0, 0], { scale: [radius, radius * 0.6, radius] });
  if (fill) {
    add(g, heapShape, fill, [0, radius * 0.75, 0], { scale: [radius * 0.8, radius * 0.7, radius * 0.8] });
  }
}

export function heap(g, { radius = 1.4, height = 1.3, material = P.white }) {
  add(g, heapShape, material, [0, height / 2, 0], { scale: [radius, height, radius] });
}

export function shovel(g, { material = P.iron }) {
  add(g, cylinder, P.wood, [0, 1.6, 0], { scale: [0.05, 2.2, 0.05] });
  box(g, [0.5, 0.6, 0.06], [0, 0, 0], material);
}

export function fork(g) {
  add(g, cylinder, P.brass, [0, 1.6, 0], { scale: [0.04, 2, 0.04] });
  box(g, [0.5, 0.07, 0.07], [0, 0.6, 0], P.brass);
  for (const x of [-0.21, 0, 0.21]) box(g, [0.06, 0.6, 0.06], [x, 0, 0], P.brass);
}

// Tools of the altar's service, leaning on a rail: shovels and forks, with
// basins before them.
export function altarTools(g) {
  box(g, [3.6, 0.1, 0.1], [0, 2.2, -0.15], P.wood);
  for (const x of [-1.75, 1.75]) box(g, [0.12, 2.2, 0.12], [x, 0, -0.15], P.wood);

  for (const x of [-1.2, 0.4]) place(g, shovel, [x, 0, 0], 0, { material: P.brass });
  for (const x of [-0.4, 1.2]) place(g, fork, [x, 0, 0]);
  for (const x of [-0.8, 0.8]) place(g, bowl, [x, 0, 1], 0, { material: P.brass, radius: 0.5 });
}

export function loaves(g, { columns = 3, rows = 2 }) {
  for (let i = 0; i < columns; i++) {
    for (let j = 0; j < rows; j++) {
      add(
        g,
        ball,
        P.bread,
        [(i - (columns - 1) / 2) * 0.6, 0.12, (j - (rows - 1) / 2) * 0.55],
        { scale: [0.26, 0.13, 0.24] },
      );
    }
  }
}

// Lechem hapanim, like a box open on two sides (Menachot 94b).
export function showbread(g) {
  box(g, [1.2, 0.1, 0.8], [0, 0, 0], P.bread);
  for (const x of [-0.55, 0.55]) box(g, [0.1, 0.45, 0.8], [x, 0.1, 0], P.bread);
}

export function oven(g) {
  add(g, cylinder, P.clay, [0, 0.8, 0], { scale: [0.9, 1.6, 0.9] });
  add(g, disc, P.dark, [0, 1.61, 0], { rotation: [-Math.PI / 2, 0, 0], scale: [0.6, 0.6, 1] });
  createHearthFire(g, { y: 1.5, spread: 0.35, height: 0.8 });
}

function hearth(g, radius) {
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;

    box(g, [0.4, 0.3, 0.4], [Math.cos(a) * radius, 0, Math.sin(a) * radius], P.stone);
  }
  for (const turn of [0.4, 1.5, 2.6]) {
    add(g, cylinder, P.log, [0, 0.15, 0], {
      rotation: [Math.PI / 2, 0, turn],
      scale: [0.09, radius * 1.5, 0.09],
    });
  }
}

export function campfire(g, { radius = 1, height = 1.6 }) {
  hearth(g, radius);
  createHearthFire(g, { y: 0.15, spread: radius * 0.6, height });
}

// A pot on three legs over its fire.
export function cauldron(g, { radius = 0.9 }) {
  hearth(g, radius + 0.2);
  createHearthFire(g, { y: 0.15, spread: radius * 0.6, height: 0.9 });
  add(g, bowlShape, P.iron, [0, 0.9, 0], { scale: [radius, 1.1, radius] });
  add(g, disc, P.spice, [0, 1.75, 0], { rotation: [-Math.PI / 2, 0, 0], scale: [radius * 0.85, radius * 0.85, 1] });

  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;

    box(g, [0.1, 1.3, 0.1], [Math.cos(a) * radius * 0.8, 0, Math.sin(a) * radius * 0.8], P.iron);
  }
}

// A flat pan over a fire, with cakes frying on it.
export function griddle(g) {
  hearth(g, 0.9);
  createHearthFire(g, { y: 0.1, spread: 0.5, height: 0.7 });
  add(g, cylinder, P.iron, [0, 0.95, 0], { scale: [1, 0.1, 1] });
  for (const x of [-0.7, 0.7]) box(g, [0.1, 0.9, 0.1], [x, 0, 0], P.iron);
  place(g, loaves, [0, 1, 0], 0, { columns: 2, rows: 2 });
}

// Logs stacked three deep.
export function woodpile(g, { length = 3, base = 5 }) {
  const r = 0.24;

  for (let layer = 0; layer < 3; layer++) {
    for (let i = 0; i < base - layer; i++) {
      add(
        g,
        cylinder,
        (i + layer) % 3 ? P.log : P.wood,
        [(i - (base - layer - 1) / 2) * r * 2, r + layer * r * 1.75, 0],
        { rotation: [Math.PI / 2, 0, 0], scale: [r, length, r] },
      );
    }
  }
}

// A block for splitting wood, with the axe in it.
export function choppingBlock(g) {
  add(g, cylinder, P.log, [0, 0.45, 0], { scale: [0.6, 0.9, 0.6] });
  add(g, cylinder, P.wood, [0.35, 1.35, 0], { rotation: [0, 0, -0.6], scale: [0.05, 1.5, 0.05] });
  box(g, [0.5, 0.35, 0.1], [0, 0.8, 0], P.iron);
}

// Water within a raised curb, with a step up to it on the +Z side.
export function pool(g, { width = 4, depth = 4, height = 0.9 }) {
  const t = 0.5;

  for (const s of [-1, 1]) {
    box(g, [width, height, t], [0, 0, (s * (depth - t)) / 2], P.stone);
    box(g, [t, height, depth - 2 * t], [(s * (width - t)) / 2, 0, 0], P.stone);
  }
  box(g, [width * 0.6, height / 2, 0.7], [0, 0, depth / 2 + 0.35], P.stone);

  const water = box(g, [width - 2 * t, height - 0.2, depth - 2 * t], [0, 0, 0], P.water);

  water.userData.noWalk = true;
}

// A well with the wheel that draws from it.
const wheel = new THREE.TorusGeometry(0.75, 0.07, 6, 20);
const wellHead = lathe([[1.1, 0], [1.1, 1], [0.8, 1], [0.8, 0.2]], 20);

export function well(g) {

  add(g, wellHead, P.stone);
  add(g, disc, P.water, [0, 0.4, 0], { rotation: [-Math.PI / 2, 0, 0], scale: [0.85, 0.85, 1] });
  for (const x of [-1.2, 1.2]) box(g, [0.2, 3.4, 0.2], [x, 0, 0], P.wood);
  add(g, cylinder, P.wood, [0, 3.1, 0], { rotation: [0, 0, Math.PI / 2], scale: [0.09, 2.5, 0.09] });
  add(g, wheel, P.wood, [0, 3.1, 0], { rotation: [0, Math.PI / 2, 0] });
  for (let i = 0; i < 4; i++) {
    const spoke = box(g, [0.06, 1.5, 0.06], [0, 2.35, 0], P.wood);

    spoke.rotation.x = (i * Math.PI) / 4;
  }
  box(g, [0.03, 2.2, 0.03], [0, 0.9, 0.75], P.sacking);
  add(g, cylinder, P.wood, [0, 1.1, 0.75], { scale: [0.2, 0.4, 0.2] });
}

export function mortar(g, { radius = 0.7 }) {
  add(g, bowlShape, P.brass, [0, 0, 0], { scale: [radius, radius * 1.5, radius] });
  add(g, cylinder, P.brass, [radius * 0.25, radius * 1.6, 0], { rotation: [0, 0, -0.3], scale: [0.1, radius * 2.2, 0.1] });
}

// A balance with its two pans.
export function scales(g) {
  box(g, [0.5, 0.06, 0.3], [0, 0, 0], P.brass);
  box(g, [0.05, 1.1, 0.05], [0, 0, 0], P.brass);
  box(g, [1.1, 0.05, 0.05], [0, 1.08, 0], P.brass);
  for (const x of [-0.52, 0.52]) {
    for (const dx of [-0.15, 0.15]) box(g, [0.015, 0.75, 0.015], [x + dx, 0.35, 0], P.brass);
    add(g, cylinder, P.brass, [x, 0.34, 0], { scale: [0.22, 0.04, 0.22] });
  }
}

export function coins(g) {
  for (let i = 0; i < 8; i++) {
    const height = 0.12 + ((i * 5) % 4) * 0.09;

    add(g, cylinder, i % 3 ? P.silver : P.brass, [(i % 4) * 0.28 - 0.42, height / 2, i < 4 ? 0.14 : -0.14], {
      scale: [0.1, height, 0.1],
    });
  }
}

// The innards of the offerings, on a marble table with a basin for rinsing.
export function rinsingTable(g) {
  const height = 1.4;

  place(g, table, [0, 0, 0], 0, { width: 2.6, depth: 1.4, height, material: P.marble });

  for (let i = 0; i < 6; i++) {
    add(g, ball, P.flesh, [-0.9 + (i % 3) * 0.4, height + 0.12, i < 3 ? 0.25 : -0.2], {
      scale: [0.24, 0.13, 0.17],
      rotation: [0, i, 0],
    });
  }
  place(g, bowl, [0.75, height, 0], 0, { radius: 0.45, material: P.brass });
  add(g, disc, P.water, [0.75, height + 0.22, 0], { rotation: [-Math.PI / 2, 0, 0], scale: [0.37, 0.37, 1] });
}

export function rubble(g) {
  for (let i = 0; i < 16; i++) {
    const layer = i < 9 ? 0 : i < 14 ? 1 : 2;
    const a = i * 2.4;
    const r = [1.7, 0.9, 0.2][layer] * Math.sqrt(((i * 7) % 9) / 9 + 0.1);
    const s = 0.42 + ((i * 3) % 5) * 0.05;
    const stone = box(g, [s * 2, s * 1.4, s * 1.7], [Math.cos(a) * r, layer * 0.6, Math.sin(a) * r], P.marble);

    stone.rotation.set(0.1 * (i % 3), a, 0.08 * (i % 4));
  }
}

// Razors and the hair they cut.
export function razors(g) {
  for (const x of [-0.5, 0]) {
    box(g, [0.35, 0.03, 0.12], [x, 0, 0], P.silver);
    box(g, [0.25, 0.05, 0.06], [x + 0.28, 0, 0], P.wood);
  }
  place(g, heap, [0.8, 0, 0], 0, { radius: 0.3, height: 0.2, material: P.dark });
}

// An unlit torch on a stand.
export function torch(g) {
  box(g, [0.4, 0.08, 0.4], [0, 0, 0], P.iron);
  box(g, [0.08, 2.6, 0.08], [0, 0, 0], P.wood);
  add(g, bowlShape, P.iron, [0, 2.6, 0], { scale: [0.2, 0.3, 0.2] });
  add(g, ball, P.saffron, [0, 2.9, 0], { scale: [0.14, 0.2, 0.14] });
}
