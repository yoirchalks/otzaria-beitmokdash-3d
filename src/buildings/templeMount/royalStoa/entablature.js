import { createBlock } from "../../../buildingBlocks.js";
import { createCornice } from "../../../architecture/cornice.js";
import { STOA } from "./dimensions.js";

export function createStoaEntablature(scene, materials) {
  const material = materials.carvedStone;

  for (const z of STOA.rowPositions) {
    // Architrave
    createBlock(
      scene,
      STOA.length,
      1.6,
      4,
      0,
      STOA.columnHeight + 0.8,
      z,
      material,
    );

    // Decorative frieze
    createBlock(
      scene,
      STOA.length,
      2,
      3.6,
      0,
      STOA.columnHeight + 2.6,
      z,
      material,
    );

    // Individual decorative panels
    for (let x = -STOA.length / 2 + 2; x < STOA.length / 2 - 1; x += 4) {
      for (const direction of [-1, 1]) {
        createBlock(
          scene,
          2.8,
          1.3,
          0.2,
          x,
          STOA.columnHeight + 2.6,
          z + direction * 1.9,
          material,
        );
      }
    }

    createCornice(scene, material, {
      x: 0,
      y: STOA.columnHeight + 3.6,
      z,
      length: STOA.length,
      thickness: 4,
      axis: "x",
      scale: 1.5,
    });
  }
}
