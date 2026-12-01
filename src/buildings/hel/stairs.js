import { createBlock } from "../../buildingBlocks.js";

import { PRECINCT_BOUNDS } from "../../layout/precinctBounds.js";

import { POSITIONS } from "../../layout/positions.js";

export function createHelStairs(scene, materials) {
  const count = 12;
  const rise = 0.5;
  const tread = 0.5;

  // Provisional staircase width.
  const width = 20;

  const eastWall = PRECINCT_BOUNDS.east;
  const centerZ = POSITIONS.ezratNashim.z;

  for (let i = 0; i < count; i++) {
    const height = (i + 1) * rise;

    const x = eastWall + (count - i - 0.5) * tread;

    createBlock(
      scene,
      tread,
      height,
      width,
      x,
      height / 2,
      centerZ,
      materials.carvedStone,
    );
  }
}
