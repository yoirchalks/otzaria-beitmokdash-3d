import { createBlock } from "../../buildingBlocks.js";
import { AZARAH as A } from "./dimensions.js";

// The Ezrat Yisrael stays at the Azarah floor level. At its western
// boundary, a one-amah step and the three steps of the dukhan rise to the
// Ezrat Kohanim, and the raised level continues across the rest of the
// Azarah.
export function createAzarahCourts(scene, materials) {
  const steps = [
    { rise: A.firstStepRise, tread: A.firstStepTread, width: A.depth },
    ...Array.from({ length: A.dukhanSteps }, () => ({
      rise: A.dukhanStepRise,
      tread: A.dukhanStepTread,
      width: A.dukhanWidth,
    })),
  ];

  // The last rise is the edge of the raised floor itself.
  const treads = steps.slice(0, -1);
  const run = treads.reduce((sum, step) => sum + step.tread, 0);

  // Eastern edge of the first step.
  let x =
    A.stepsPlacement === "ezratYisrael"
      ? A.ezratYisraelWest + run
      : A.ezratYisraelWest;

  let height = 0;

  for (const step of treads) {
    height += step.rise;

    createBlock(
      scene,
      step.tread,
      height,
      step.width,
      x - step.tread / 2,
      height / 2,
      0,
      materials.carvedStone,
    );

    x -= step.tread;
  }

  // Raised floor of the Ezrat Kohanim and the rest of the Azarah.
  createBlock(
    scene,
    x - A.west,
    A.kohanimRise,
    A.depth,
    (A.west + x) / 2,
    A.kohanimRise / 2,
    0,
    materials.paving,
  );

  if (A.showPispasin) createPispasin(scene, materials);
}

// Beam ends projecting from the north and south walls at the boundary
// between the courts, one above another.
function createPispasin(scene, materials) {
  const size = A.pispasinSize;
  const projection = A.pispasinProjection;
  const x = A.ezratYisraelWest;

  for (const side of [-1, 1]) {
    const z = side * (A.depth / 2 - projection / 2);

    for (let i = 0; i < A.pispasinCount; i++) {
      const y = A.kohanimRise + (i + 1) * A.pispasinSpacing;

      createBlock(scene, size, size, projection, x, y, z, materials.wood);
    }
  }
}
