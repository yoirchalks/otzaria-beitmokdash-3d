import { createBlock } from "../../buildingBlocks.js";
import { TEMPLE_DIMENSIONS } from "../../constants.js";

export function createTempleMountPlatform(scene, materials) {
  const { templeMountSize, templeMountFloorThickness } = TEMPLE_DIMENSIONS;

  return createBlock(
    scene,
    templeMountSize,
    templeMountFloorThickness,
    templeMountSize,
    0,
    -templeMountFloorThickness / 2,
    0,
    materials.paving,
  );
}
