import { createBlock } from "../../buildingBlocks.js";
import { HEICHAL as H } from "./dimensions.js";

// The solid platform under the building, raising the Ulam and Heichal
// floor above the Azarah, and the twelve steps up to it.
export function createHeichalBase(scene, materials) {
  const b = H.baseHeight;

  // Under the body.
  createBlock(
    scene,
    H.ulamWest - H.west,
    b,
    H.bodyWidth,
    (H.west + H.ulamWest) / 2,
    -b / 2,
    0,
    materials.stone,
  );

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
