import * as THREE from "three";
import { createBlock } from "../../buildingBlocks.js";
import { MIZBEACH } from "./dimensions.js";

// The stepped body of the Mizbeach: yesod, sovev, top and horns. The Third
// Temple's has heights of its own.
export function createAltar(scene, materials, M = MIZBEACH) {
  const material = materials.whitewash;

  // Yesod ledges, where they exist.
  for (const { x, z } of M.yesodLedges) {
    createBlock(
      scene,
      x[1] - x[0],
      M.yesodHeight,
      z[1] - z[0],
      (x[0] + x[1]) / 2,
      M.yesodHeight / 2,
      (z[0] + z[1]) / 2,
      material,
    );
  }

  // Body up to the sovev.
  const sovevSize = M.size - 2 * M.inset;

  createBlock(
    scene,
    sovevSize,
    M.sovevHeight,
    sovevSize,
    0,
    M.sovevHeight / 2,
    0,
    material,
  );

  // Upper part above the sovev.
  const topSize = sovevSize - 2 * M.inset;

  createBlock(
    scene,
    topSize,
    M.topRise,
    topSize,
    0,
    M.sovevHeight + M.topRise / 2,
    0,
    material,
  );

  // Hollow horns at the four corners.
  const hornOffset = topSize / 2 - M.hornSize / 2;
  const w = M.hornWall;
  const y = M.topHeight + M.hornHeight / 2;

  for (const x of [-1, 1]) {
    for (const z of [-1, 1]) {
      const cx = x * hornOffset;
      const cz = z * hornOffset;

      for (const side of [-1, 1]) {
        // East and west walls.
        createBlock(
          scene,
          w,
          M.hornHeight,
          M.hornSize,
          cx + side * (M.hornSize / 2 - w / 2),
          y,
          cz,
          material,
        );

        // North and south walls, between them.
        createBlock(
          scene,
          M.hornSize - 2 * w,
          M.hornHeight,
          w,
          cx,
          y,
          cz + side * (M.hornSize / 2 - w / 2),
          material,
        );
      }
    }
  }

  // Malbim, Yechezkel 43:13: in the Third Temple a ridge a zeret wide stands
  // out in its place. Reconstruction: its thickness.
  if (M.zeret) {
    const ridge = sovevSize + 2 * M.zeret;

    createBlock(scene, ridge, 0.25, ridge, 0, M.redLineHeight, 0, material);

    return;
  }

  // Red line around the middle.
  const redLine = new THREE.Mesh(
    new THREE.BoxGeometry(sovevSize + 0.04, M.redLineWidth, sovevSize + 0.04),
    new THREE.MeshStandardMaterial({ color: 0x9b1c14, roughness: 0.8 }),
  );

  redLine.position.y = M.redLineHeight;
  scene.add(redLine);
}
