import { createBlock } from "../../../buildingBlocks.js";
import { TEMPLE_DIMENSIONS } from "../../../constants.js";
import { HOURS } from "../../../dailySchedule.js";
import { createDoubleDoors } from "../../doors.js";
import { GATE } from "../gates/dimensions.js";
import { CHULDAH as C } from "./dimensions.js";

const { templeMountFloorThickness } = TEMPLE_DIMENSIONS;

// One passage: the gate in the south wall's footing, a level tunnel under
// the Royal Stoa, and stairs up through the paving.
function createPassage(scene, materials, gate) {
  const x = gate.at;
  const w = C.width;
  const t = C.passageWall;
  const floorY = -C.drop;
  const ceilingY = -templeMountFloorThickness;
  const height = ceilingY - floorY;

  // Floor of the level part.
  const levelLength = C.stairsStartZ - C.wallOuter;

  createBlock(
    scene,
    w,
    0.5,
    levelLength,
    x,
    floorY - 0.25,
    (C.wallOuter + C.stairsStartZ) / 2,
    materials.paving,
  );

  // Side walls, from the gate to the exit.
  const wallLength = C.exitZ - C.wallOuter;

  for (const side of [-1, 1]) {
    createBlock(
      scene,
      t,
      height,
      wallLength,
      x + side * (w / 2 + t / 2),
      floorY + height / 2,
      (C.wallOuter + C.exitZ) / 2,
      materials.stone,
    );
  }

  // Stairs: solid steps from the passage floor up to the mount.
  for (let i = 0; i < C.stepCount; i++) {
    const top = floorY + (i + 1) * C.stepRise;
    const stepHeight = top - floorY;

    createBlock(
      scene,
      w,
      stepHeight,
      C.stepTread,
      x,
      floorY + stepHeight / 2,
      C.stairsStartZ + (i + 0.5) * C.stepTread,
      materials.carvedStone,
    );
  }

  // Doors, bronze-covered, opening into the passage.
  createDoubleDoors(scene, materials.copper, {
    x,
    y: floorY,
    z: C.wallInner - GATE.doorThickness / 2,
    width: w,
    height: C.height,
    thickness: GATE.doorThickness,
    inward: [0, 1],
    hours: HOURS.mountGates,
  });
}

// The lower plaza outside the south wall, with the wall's footing down to
// it and broad steps up to the surrounding ground.
function createPlaza(scene, materials) {
  const floorY = -C.drop;
  const halfWidth = C.plazaHalfWidth;
  const r = C.retainingWall;
  const groundY = C.groundLevel;

  // Plaza paving.
  createBlock(
    scene,
    halfWidth * 2,
    0.5,
    C.plazaDepth,
    0,
    floorY - 0.25,
    (C.wallOuter + C.plazaSouthZ) / 2,
    materials.paving,
  );

  // Footing of the south wall, from the plaza up to the mount, with the
  // gate openings.
  const footingHeight = -floorY;
  const thickness = C.wallInner - C.wallOuter;
  const openings = C.gates
    .map((gate) => [gate.at - C.width / 2, gate.at + C.width / 2])
    .sort((a, b) => a[0] - b[0]);

  let start = -halfWidth - r;

  for (const [from, to] of [...openings, [halfWidth + r, halfWidth + r]]) {
    if (from > start) {
      createBlock(
        scene,
        from - start,
        footingHeight,
        thickness,
        (start + from) / 2,
        floorY + footingHeight / 2,
        (C.wallOuter + C.wallInner) / 2,
        materials.stone,
      );
    }

    start = to;
  }

  // Lintel strip between the opening tops and the mount's paving.
  for (const gate of C.gates) {
    const lintel = footingHeight - C.height;

    if (lintel <= 0) continue;

    createBlock(
      scene,
      C.width,
      lintel,
      thickness,
      gate.at,
      floorY + C.height + lintel / 2,
      (C.wallOuter + C.wallInner) / 2,
      materials.stone,
    );
  }

  // Broad steps up to the ground on the south.
  for (let i = 0; i < C.plazaStepCount; i++) {
    const top = floorY + (i + 1) * C.plazaStepRise;
    const stepHeight = top - floorY;

    createBlock(
      scene,
      halfWidth * 2,
      stepHeight,
      C.plazaStepTread,
      0,
      floorY + stepHeight / 2,
      C.plazaSouthZ - (i + 0.5) * C.plazaStepTread,
      materials.carvedStone,
    );
  }

  // Retaining walls on the east and west, from the plaza floor to the
  // ground.
  const southZ = C.plazaStepsSouthZ - r;
  const length = C.wallOuter - southZ;
  const retainHeight = groundY - floorY;

  for (const side of [-1, 1]) {
    createBlock(
      scene,
      r,
      retainHeight,
      length,
      side * (halfWidth + r / 2),
      floorY + retainHeight / 2,
      (C.wallOuter + southZ) / 2,
      materials.stone,
    );
  }

  // And behind the top step.
  createBlock(
    scene,
    halfWidth * 2 + r * 2,
    retainHeight,
    r,
    0,
    floorY + retainHeight / 2,
    southZ + r / 2,
    materials.stone,
  );
}

export function createChuldahPassages(scene, materials) {
  createPlaza(scene, materials);

  for (const gate of C.gates) {
    createPassage(scene, materials, gate);
  }
}
