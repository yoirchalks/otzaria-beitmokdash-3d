import * as THREE from "three";
import { createBlock } from "../../../buildingBlocks.js";
import { part } from "../../../layout/placement.js";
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
const pottery = new THREE.MeshStandardMaterial({
  color: 0xb06a3f,
  roughness: 0.9,
});
const sacking = new THREE.MeshStandardMaterial({
  color: 0xcdbb94,
  roughness: 1,
});
const coins = new THREE.MeshStandardMaterial({
  color: 0xc9b37a,
  metalness: 0.8,
  roughness: 0.35,
});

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

function moneyChanger(scene, x, top, z) {
  const stack = new THREE.CylinderGeometry(0.06, 0.06, 0.12, 10);

  for (let i = 0; i < 6; i++) {
    const m = new THREE.Mesh(stack, coins);
    m.position.set(x - 1.5 + i * 0.6, top + 0.06, z);
    scene.add(m);
  }
}

function birdCages(scene, materials, x, top, z) {
  for (let i = 0; i < 4; i++) {
    createBlock(
      scene,
      0.8,
      0.6,
      0.6,
      x - 1.8 + i * 1.2,
      top + 0.3,
      z,
      materials.wood,
    );
  }
}

function jars(scene, x, top, z) {
  const jar = new THREE.CylinderGeometry(0.15, 0.25, 0.8, 10);

  for (let i = 0; i < 5; i++) {
    const m = new THREE.Mesh(jar, pottery);
    m.position.set(x - 2 + i, top + 0.4, z);
    m.castShadow = true;
    scene.add(m);
  }
}

function sacks(scene, x, top, z) {
  const sack = new THREE.SphereGeometry(0.4, 10, 8);

  for (let i = 0; i < 4; i++) {
    const m = new THREE.Mesh(sack, sacking);
    m.scale.y = 0.8;
    m.position.set(x - 1.8 + i * 1.2, top + 0.3, z);
    m.castShadow = true;
    scene.add(m);
  }
}

const KINDS = ["shulchanim", "mocherYonim", "chanuyot", "chanuyot"];

export function createShops(scene, materials) {
  const groups = Object.fromEntries(KINDS.map((id) => [id, part(scene, id)]));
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
      const kind = KINDS[n % KINDS.length];
      const group = groups[kind];
      const top = stall(group, materials, x, z, n);
      const front = z + STALL.depth / 2 - 0.4;

      if (kind === "shulchanim") moneyChanger(group, x, top, front);
      else if (kind === "mocherYonim")
        birdCages(group, materials, x, top, front);
      else if (n % 2) jars(group, x, top, front);
      else sacks(group, x, top, front);
    }
  }
}
