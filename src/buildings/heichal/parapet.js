import * as THREE from "three";
import { createBlock } from "../../buildingBlocks.js";
import { part } from "../../layout/placement.js";
import { opinions } from "../../opinions.js";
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

// Rashi (Arakhin 6a, Menachot 107a): iron plates of an amah by an amah,
// set with spikes an amah high, laid on the top of the parapet.
function spikedPlates(kalehOrev, materials, top) {
  const plate = 0.06;
  const step = H.spikeSpacing;
  const spikes = [];

  for (const [x0, x1, z0, z1] of parapetStrips()) {
    createBlock(
      kalehOrev,
      x1 - x0,
      plate,
      z1 - z0,
      (x0 + x1) / 2,
      top + plate / 2,
      (z0 + z1) / 2,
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

// The Rambam (Beit HaBechirah 4:3, and on Middot 4:6) and the Bartenura:
// a plate of iron an amah high, sharp as a sword, standing on the parapet
// all around. Reconstruction: its thickness, and that it runs along the
// middle of the parapet's top.
function blade(kalehOrev, materials, top) {
  const thickness = 0.05;

  for (const [x0, x1, z0, z1] of parapetStrips()) {
    const alongX = x1 - x0 >= z1 - z0;

    createBlock(
      kalehOrev,
      alongX ? x1 - x0 : thickness,
      H.kalehOrevHeight,
      alongX ? thickness : z1 - z0,
      (x0 + x1) / 2,
      top + H.kalehOrevHeight / 2,
      (z0 + z1) / 2,
      materials.iron,
    );
  }
}

// Middot 4:6: a parapet of 3 amot, and on it the kaleh orev, an amah of
// iron that kept birds from settling on the Heichal, making up the 100.
// Rabbi Yehuda: the kaleh orev was not counted in the measure, and the
// parapet alone was 4; the kaleh orev is shown above it (reconstruction).
// Each opinion, and each form of the kaleh orev, is built so that either
// can be shown (see opinions.js).
export function createParapet(scene, materials) {
  opinions(scene, "parapet", (group, option) => {
    const height =
      option === "rabbiYehuda"
        ? H.parapetHeight + H.kalehOrevHeight
        : H.parapetHeight;
    const top = H.roofHeight + height;

    for (const [x0, x1, z0, z1] of parapetStrips()) {
      createBlock(
        group,
        x1 - x0,
        height,
        z1 - z0,
        (x0 + x1) / 2,
        H.roofHeight + height / 2,
        (z0 + z1) / 2,
        materials.stone,
      );
    }

    const kalehOrev = part(group, "kalehOrev");

    opinions(kalehOrev, "kalehOrevForm", (form, option) => {
      if (option === "rambam") blade(form, materials, top);
      else spikedPlates(form, materials, top);
    });
  });
}
