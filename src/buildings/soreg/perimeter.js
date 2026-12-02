import { createLattice } from "../../architecture/lattice.js";
import { SOREG_BOUNDS as B } from "../../layout/precinctBounds.js";
import { POSITIONS } from "../../layout/positions.js";
import { SOREG } from "./dimensions.js";
import { AZARAH } from "../azarah/dimensions.js";

// Openings in the north and south runs where the stairs up to the Azarah
// gates pass through.
function runWithGaps(side, z) {
  const gaps = AZARAH.approaches
    .filter((a) => a.side === side)
    .map((a) => {
      const x = POSITIONS.azarah.x + AZARAH.east - a.fromEast;
      const half = a.width / 2 + 0.5;

      return [x - half, x + half];
    })
    .sort((a, b) => a[0] - b[0]);

  const runs = [];
  let start = B.west;

  for (const [from, to] of gaps) {
    runs.push([
      [start, 0, z],
      [from, 0, z],
    ]);
    start = to;
  }

  runs.push([
    [start, 0, z],
    [B.east, 0, z],
  ]);

  return runs;
}

export function createSoregPerimeter(scene, materials) {
  const entranceZ = POSITIONS.ezratNashim.z;
  const halfGate = SOREG.entranceWidth / 2;

  const sections = [
    ...runWithGaps("north", B.north),
    ...runWithGaps("south", B.south),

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
