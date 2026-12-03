import { createBlock } from "../../buildingBlocks.js";
import { HEICHAL as H } from "./dimensions.js";

// The solid platform under the Ulam, raising its floor above the Azarah, and
// the twelve steps up to it. Under the Heichal it is part of the body.
export function createHeichalBase(scene, materials) {
  const b = H.baseHeight;

  // Under the Ulam, including the back wall of its wings.
  const ulamBaseWest = H.ulamWest - H.ulamBackWallThickness;

  createBlock(
    scene,
    H.east - ulamBaseWest,
    b,
    H.ulamWidth,
    (ulamBaseWest + H.east) / 2,
    -b / 2,
    0,
    materials.stone,
  );

  // Steps, descending east from the Ulam. i = 0 is the top step.
  for (let i = 0; i < H.stepCount; i++) {
    const height = b - i * H.stepRise;
    const x = H.east + (i + 0.5) * H.stepTread;

    createBlock(
      scene,
      H.stepTread,
      height,
      H.stepsWidth,
      x,
      -b + height / 2,
      0,
      materials.carvedStone,
    );
  }
}
