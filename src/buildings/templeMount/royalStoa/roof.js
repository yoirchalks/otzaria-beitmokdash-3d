import { createPitchedRoof } from "../../../architecture/pitchedRoof.js";
import { createBlock } from "../../../buildingBlocks.js";
import { STOA } from "./dimensions.js";

export function createStoaRoof(scene, materials) {
  const rows = STOA.rowPositions;

  // Elevated central nave
  createPitchedRoof(scene, materials.roof, {
    x: 0,
    y: STOA.centralCeilingHeight,
    z: (rows[1] + rows[2]) / 2,
    length: STOA.length + 2,
    width: STOA.centralAisleWidth + 2,
    rise: STOA.centralRoofRise,
    thickness: STOA.roofThickness,
  });

  // Two lower side aisle roofs
  for (const z of [(rows[0] + rows[1]) / 2, (rows[2] + rows[3]) / 2]) {
    createPitchedRoof(scene, materials.roof, {
      x: 0,
      y: STOA.sideCeilingHeight,
      z,
      length: STOA.length + 2,
      width: STOA.sideAisleWidth + 2,
      rise: STOA.sideRoofRise,
      thickness: STOA.roofThickness,
    });
  }
}
