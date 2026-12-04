import * as THREE from "three";
import { createBlock } from "../../../buildingBlocks.js";
import { part } from "../../../layout/placement.js";
import { dovePair } from "../../props/animals.js";
import { chest } from "../../props/furniture.js";
import { P } from "../../props/materials.js";
import { place } from "../../props/shapes.js";
import * as S from "../../props/stores.js";
import { STOA } from "../royalStoa/dimensions.js";

// A modest market along the north side of the Royal Stoa, near where the
// Chuldah passages come up: money changers (Shekalim 1:3), sellers of
// birds for offerings, and of wine, oil and flour for the libations and
// meal offerings (Shekalim 5:3-4). That they stood here, and their form,
// is conjecture.

const awning = [0xa8432f, 0xd9c7a0, 0x3f5f7a].map(
  (color) =>
    new THREE.MeshStandardMaterial({
      color,
      roughness: 0.95,
      side: THREE.DoubleSide,
    }),
);
const STALL = { width: 6, depth: 3, height: 3.5, counter: 1.2 };

function stall(scene, materials, x, z, colour) {
  const { width, depth, height, counter } = STALL;
  const wood = materials.wood;

  for (const dx of [-1, 1]) {
    for (const dz of [-1, 1]) {
      createBlock(
        scene,
        0.2,
        height,
        0.2,
        x + (dx * (width - 0.2)) / 2,
        height / 2,
        z + (dz * (depth - 0.2)) / 2,
        wood,
      );
    }
  }

  // Sloping cloth awning.
  const cloth = new THREE.Mesh(
    new THREE.PlaneGeometry(width + 0.6, depth + 1),
    awning[colour % awning.length],
  );
  cloth.rotation.x = -Math.PI / 2 + 0.25;
  cloth.position.set(x, height + 0.1, z);
  cloth.castShadow = true;
  scene.add(cloth);

  // Counter at the front (north side).
  createBlock(
    scene,
    width - 0.4,
    counter,
    0.8,
    x,
    counter / 2,
    z + depth / 2 - 0.4,
    wood,
  );

  return counter;
}

// What lies on and around each kind of stall. The frame: the middle of the
// counter, +Z toward the buyer, with the counter's top at `top`.
function moneyChanger(g, { top }) {
  place(g, S.scales, [0, top, 0]);
  for (const x of [-1.8, 1.8]) place(g, S.coins, [x, top, 0]);
  place(g, chest, [1.6, 0, -1.4]);
}

// Kinim: each cage holds a pair.
function birds(g, { top }) {
  [-2.1, -0.7, 0.7, 2.1].forEach((x, i) => {
    place(g, dovePair, [x, top, 0], 0, { material: i % 2 ? P.white : P.dove });
  });
  for (const x of [-1.5, 1.5]) place(g, dovePair, [x, 0, 0.9]);
}

function wineAndOil(g, { top }) {
  for (const [x, material] of [
    [-1.5, P.clay],
    [1.5, P.darkClay],
  ]) {
    const row = { columns: 3, rows: 1, material };

    place(g, S.jars, [x, top, 0], 0, { ...row, height: 0.9, gap: 0.8 });
    place(g, S.jars, [x, 0, -1.4], 0, { ...row, height: 1.8, gap: 1 });
  }
}

function flour(g, { top }) {
  place(g, S.scales, [0, top, 0]);
  for (const x of [-2, -1, 1, 2]) {
    place(g, S.bowl, [x, top, 0], 0, { fill: P.white, radius: 0.38 });
  }
  for (const x of [-2, -0.7, 0.7, 2]) place(g, S.sack, [x, 0, 1.1]);
}

const KINDS = [
  ["shulchanim", moneyChanger],
  ["mocherYonim", birds],
  ["chanuyot", wineAndOil],
  ["chanuyot", flour],
];

export function createShops(scene, materials) {
  const groups = Object.fromEntries(KINDS.map(([id]) => [id, part(scene, id)]));
  const z = STOA.southZ + STOA.depth + 2 + STALL.depth / 2;
  const step = STALL.width + 2;
  let n = 0;

  for (const [from, to] of [
    [-190, -100],
    [100, 190],
  ]) {
    for (
      let x = from + STALL.width / 2;
      x <= to - STALL.width / 2;
      x += step, n++
    ) {
      const [id, wares] = KINDS[n % KINDS.length];
      const group = groups[id];
      const top = stall(group, materials, x, z, n);

      place(group, wares, [x, 0, z + STALL.depth / 2 - 0.4], 0, { top });
    }
  }
}
