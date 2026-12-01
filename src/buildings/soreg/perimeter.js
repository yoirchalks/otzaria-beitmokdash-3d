import { createLattice } from "../../architecture/lattice.js";
import { SOREG_BOUNDS as B } from "../../layout/precinctBounds.js";
import { POSITIONS } from "../../layout/positions.js";
import { SOREG } from "./dimensions.js";

export function createSoregPerimeter(scene, materials) {
  const entranceZ = POSITIONS.ezratNashim.z;
  const halfGate = SOREG.entranceWidth / 2;

  const sections = [
    // North
    [
      [B.west, 0, B.north],
      [B.east, 0, B.north],
    ],

    // South
    [
      [B.west, 0, B.south],
      [B.east, 0, B.south],
    ],

    // West
    [
      [B.west, 0, B.south],
      [B.west, 0, B.north],
    ],

    // East, south of entrance
    [
      [B.east, 0, B.south],
      [B.east, 0, entranceZ - halfGate],
    ],

    // East, north of entrance
    [
      [B.east, 0, entranceZ + halfGate],
      [B.east, 0, B.north],
    ],
  ];

  for (const [start, end] of sections) {
    createLattice(scene, materials.wood, {
      start,
      end,

      height: SOREG.height,
      spacing: SOREG.slatSpacing,
      thickness: SOREG.slatThickness,
      postSpacing: SOREG.postSpacing,
    });
  }
}
