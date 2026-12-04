import { createCornice, createColumn } from "../../architecture/index.js";

import { TEMPLE_DIMENSIONS } from "../../constants.js";

export function createOrnaments(scene, materials) {
  const { courtyardSize, wallHeight, wallThickness, gateWidth } =
    TEMPLE_DIMENSIONS;

  // Depth of the eastern gateway's pillars (see gateway.js).
  const gatewayPillarDepth = 2;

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

  // East wall cornices, stopping at the gateway pillars so they do not
  // cross the gate opening.
  const pillarEdge = gateWidth / 2 + gatewayPillarDepth;
  const segment = half - pillarEdge;

  for (const direction of [-1, 1]) {
    createCornice(scene, material, {
      x: outer,
      y: wallHeight,
      z: direction * (pillarEdge + segment / 2),
      length: segment,
      thickness: wallThickness,
      axis: "z",
    });
  }

  // Decorative columns flanking the Nikanor steps, clear of the doors of the
  // Levites' chambers.
  for (const direction of [-1, 1]) {
    createColumn(scene, material, {
      x: -half + 10.5,
      y: 0,
      z: direction * 21,
      height: 15,
      radius: 1.2,
    });
  }
}
