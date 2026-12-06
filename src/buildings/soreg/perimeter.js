import { createLattice } from "../../architecture/lattice.js";
import { SOREG_BOUNDS as B } from "../../layout/precinctBounds.js";
import { POSITIONS } from "../../layout/positions.js";
import { SOREG } from "./dimensions.js";
import { AZARAH } from "../azarah/dimensions.js";
import { opinions } from "../../opinions.js";

const A_HALF_GATE = AZARAH.gateWidth / 2 + 0.5;

// Openings in the north and south runs where the stairs up to the Azarah
// gates pass through.
function runWithGaps(side, z, approaches) {
  const gaps = approaches
    .filter((a) => a.side === side)
    .map((a) => {
      const x = POSITIONS.azarah.x + AZARAH.east - a.fromEast;
      const half = a.width / 2 + 0.5;

      return [x - half, x + half];
    })
    .sort((a, b) => a[0] - b[0]);

  return runAround(gaps, B.west, B.east, (along) => [along, 0, z]);
}

// A straight run from `from` to `to`, broken at the gaps, each point placed
// by `at`.
function runAround(gaps, from, to, at) {
  const runs = [];
  let start = from;

  for (const [a, b] of gaps) {
    runs.push([at(start), at(a)]);
    start = b;
  }

  runs.push([at(start), at(to)]);

  return runs;
}

export function createSoregPerimeter(scene, materials) {
  // Broken where the stairs to the gates of each opinion pass (Middot 2:6).
  opinions(scene, "azarahGates", (group, count) =>
    layPerimeter(group, materials, AZARAH.gatesBy[count]),
  );
}

function layPerimeter(scene, materials, gates) {
  const approaches = AZARAH.approachesFor(gates);
  const entranceZ = POSITIONS.ezratNashim.z;
  const halfGate = SOREG.entranceWidth / 2;

  const sections = [
    ...runWithGaps("north", B.north, approaches),
    ...runWithGaps("south", B.south, approaches),

    // West
    ...runAround(
      gates.west
        .map(({ z }) => POSITIONS.azarah.z + z)
        .map((z) => [z - A_HALF_GATE, z + A_HALF_GATE])
        .sort((a, b) => a[0] - b[0]),
      B.south,
      B.north,
      (along) => [B.west, 0, along],
    ),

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
