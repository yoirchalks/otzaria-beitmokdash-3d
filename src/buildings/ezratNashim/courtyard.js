import { createBlock } from "../../buildingBlocks.js";
import { TEMPLE_DIMENSIONS } from "../../constants.js";

export function createCourtyardFloor(scene, materials) {
  const { courtyardSize } = TEMPLE_DIMENSIONS;

  createBlock(
    scene,
    courtyardSize,
    1,
    courtyardSize,
    0,
    -0.5,
    0,
    materials.paving,
  );
}
