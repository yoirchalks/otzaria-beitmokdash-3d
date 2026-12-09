import { TEMPLE_DIMENSIONS } from "../../../layout/templeDimensions.js";
import { STOA } from "../royalStoa/dimensions.js";
import { GATE, undergroundGates } from "../gates/dimensions.js";

const { templeMountSize, templeMountWallThickness, templeMountFloorThickness } =
  TEMPLE_DIMENSIONS;

const half = templeMountSize / 2;

// The Chuldah gates open from lower ground south of the mount into
// passages that climb beneath the Royal Stoa and come up on the mount
// north of it (archaeology of the Double and Triple Gates). All values
// here are reconstruction, except the 20 x 10 opening (Rambam, Beit
// HaBechirah 5:2).
export const CHULDAH = {
  gates: undergroundGates(),

  // Depth of the lower ground (and the passage floor at the gate) below
  // the mount, so the 20-amah opening fits under the mount's paving.
  drop: GATE.height + templeMountFloorThickness,
  width: GATE.width,
  height: GATE.height,
  passageWall: 2,

  // The passage runs level, then climbs by steps of half an amah, coming
  // up through the paving just north of the Stoa.
  stepRise: 0.5,
  stepTread: 0.5,
  exitZ: STOA.southZ + STOA.depth + 14,
  minHeadroom: 10,

  // Lower plaza outside the south wall, with broad steps up to the
  // surrounding ground at its south.
  plazaHalfWidth: 110,
  plazaDepth: 40,
  plazaStepRise: 0.5,
  plazaStepTread: 1,
  retainingWall: 2,

  // Mount coordinates.
  wallInner: -half,
  wallOuter: -half - templeMountWallThickness,
  groundLevel: -1,
};

const C = CHULDAH;

C.stepCount = Math.round(C.drop / C.stepRise);
C.stairsLength = C.stepCount * C.stepTread;
C.stairsStartZ = C.exitZ - C.stairsLength;

// Where the paving is open above the stairs: from where the headroom
// under the paving drops below `minHeadroom`, to the exit.
C.openingStartZ =
  C.stairsStartZ +
  ((C.drop - templeMountFloorThickness - C.minHeadroom) / C.stepRise) *
    C.stepTread;

C.plazaSouthZ = C.wallOuter - C.plazaDepth;
C.plazaStepCount = Math.round((C.drop + C.groundLevel) / C.plazaStepRise);
C.plazaStepsSouthZ = C.plazaSouthZ - C.plazaStepCount * C.plazaStepTread;

// Hole in the surrounding ground for the plaza and its steps, as
// [minX, maxX, minZ, maxZ].
C.groundHole = [
  -C.plazaHalfWidth - C.retainingWall,
  C.plazaHalfWidth + C.retainingWall,
  C.plazaStepsSouthZ - C.retainingWall,
  C.wallOuter,
];

// Holes in the mount's paving above each passage's stairs, as
// [minX, maxX, minZ, maxZ].
C.pavingHoles = C.gates.map((gate) => [
  gate.at - C.width / 2,
  gate.at + C.width / 2,
  C.openingStartZ,
  C.exitZ,
]);
