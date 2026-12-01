import { createCornice, createColumn } from "../../architecture/index.js";

import { TEMPLE_DIMENSIONS } from "../../constants.js";

export function createOrnaments(scene, materials) {
  const { courtyardSize, wallHeight, wallThickness, gateWidth } =
    TEMPLE_DIMENSIONS;

  const half = courtyardSize / 2;
  const outer = half + wallThickness / 2;

  const material = materials.carvedStone;

  // North and south wall cornices
  for (const direction of [-1, 1]) {
    createCornice(scene, material, {
      x: 0,
      y: wallHeight,
      z: direction * outer,
      length: courtyardSize + wallThickness * 2,
      thickness: wallThickness,
      axis: "x",
    });
  }

  // East wall cornice
  createCornice(scene, material, {
    x: outer,
    y: wallHeight,
    z: 0,
    length: courtyardSize,
    thickness: wallThickness,
    axis: "z",
  });

  // West wall cornices,
  // leaving the gateway unobstructed
  const segment = (courtyardSize - gateWidth) / 2;

  for (const direction of [-1, 1]) {
    createCornice(scene, material, {
      x: -outer,
      y: wallHeight,
      z: direction * (gateWidth / 2 + segment / 2),
      length: segment,
      thickness: wallThickness,
      axis: "z",
    });
  }

  // Decorative columns beside the western gate
  for (const direction of [-1, 1]) {
    createColumn(scene, material, {
      x: -half + 3,
      y: 0,
      z: direction * 9,
      height: 15,
      radius: 1.2,
    });
  }
}
