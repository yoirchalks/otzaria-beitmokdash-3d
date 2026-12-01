import { createBlock } from "../../../buildingBlocks.js";
import { STOA } from "./dimensions.js";

export function createStoaCeilings(scene, materials) {
  const rows = STOA.rowPositions;

  const aisles = [
    {
      start: rows[0],
      end: rows[1],
      height: STOA.sideCeilingHeight,
    },
    {
      start: rows[1],
      end: rows[2],
      height: STOA.centralCeilingHeight,
    },
    {
      start: rows[2],
      end: rows[3],
      height: STOA.sideCeilingHeight,
    },
  ];

  for (const aisle of aisles) {
    const width = aisle.end - aisle.start;
    const center = (aisle.start + aisle.end) / 2;

    // Wooden ceiling surface
    createBlock(
      scene,
      STOA.length,
      0.6,
      width,
      0,
      aisle.height - 0.3,
      center,
      materials.wood,
    );

    // Transverse wooden beams
    for (let x = -STOA.length / 2; x <= STOA.length / 2; x += 10) {
      createBlock(
        scene,
        0.8,
        0.9,
        width,
        x,
        aisle.height - 0.9,
        center,
        materials.wood,
      );
    }

    // Longitudinal wooden beams
    for (let z = aisle.start; z <= aisle.end; z += 5) {
      createBlock(
        scene,
        STOA.length,
        0.9,
        0.7,
        0,
        aisle.height - 0.9,
        z,
        materials.wood,
      );
    }
  }
}
