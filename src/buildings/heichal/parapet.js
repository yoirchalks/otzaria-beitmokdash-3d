import * as THREE from "three";
import { createBlock } from "../../buildingBlocks.js";
import { part } from "../../layout/placement.js";
import { HEICHAL as H } from "./dimensions.js";

// The edge of the roof, as strips [x0, x1, z0, z1] that follow the
// building's outline: the wide Ulam in front and the narrower body behind.
function parapetStrips() {
  const t = H.parapetThickness;
  const ulam = H.ulamWidth / 2;
  const body = H.towerHalf;
  const wingWest = H.ulamWest - H.ulamBackWallThickness;

  const strips = [
    [H.east - t, H.east, -ulam, ulam],
    [H.towerWest, H.towerWest + t, -body, body],
  ];

  const side = [
    [wingWest, H.east - t, ulam - t, ulam],
    [wingWest, wingWest + t, body, ulam - t],
    [H.towerWest + t, wingWest + t, body - t, body],
  ];

  for (const [x0, x1, z0, z1] of side) {
    strips.push([x0, x1, z0, z1], [x0, x1, -z1, -z0]);
  }

  return strips;
}

// Middot 4:6: a parapet of 3 amot, and on it the kaleh orev, an amah of
// iron that kept birds from settling on the Heichal. Rambam, Beit
// HaBechirah 4:3: on top of the parapet, all around. Its form follows Rashi
// (Arakhin 6a): iron plates set with spikes an amah high. The Rambam has a
// sword-like blade instead.
export function createParapet(scene, materials) {
  const kalehOrev = part(scene, "kalehOrev");
  const top = H.roofHeight + H.parapetHeight;
  const plate = 0.06;
  const step = H.spikeSpacing;
  const spikes = [];

  for (const [x0, x1, z0, z1] of parapetStrips()) {
    const width = x1 - x0;
    const depth = z1 - z0;
    const x = (x0 + x1) / 2;
    const z = (z0 + z1) / 2;

    createBlock(
      scene,
      width,
      H.parapetHeight,
      depth,
      x,
      H.roofHeight + H.parapetHeight / 2,
      z,
      materials.stone,
    );

    createBlock(
      kalehOrev,
      width,
      plate,
      depth,
      x,
      top + plate / 2,
      z,
      materials.iron,
    );

    for (let sx = x0 + step / 2; sx < x1; sx += step) {
      for (let sz = z0 + step / 2; sz < z1; sz += step) {
        spikes.push([sx, sz]);
      }
    }
  }

  const height = H.kalehOrevHeight - plate;
  const mesh = new THREE.InstancedMesh(
    new THREE.ConeGeometry(0.09, height, 4, 1, true),
    materials.iron,
    spikes.length,
  );
  const matrix = new THREE.Matrix4();

  spikes.forEach(([x, z], i) => {
    mesh.setMatrixAt(i, matrix.makeTranslation(x, top + plate + height / 2, z));
  });

  mesh.castShadow = true;
  mesh.receiveShadow = true;

  // Clicks and walking use the plates; testing every spike is wasted work.
  mesh.raycast = () => {};

  kalehOrev.add(mesh);
}
