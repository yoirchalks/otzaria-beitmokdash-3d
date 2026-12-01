import { createBlock } from "../../buildingBlocks.js";
import { TEMPLE_DIMENSIONS } from "../../constants.js";
import { ELEVATIONS } from "../../layout/elevations.js";

export function createFoundation(scene, materials) {
  const { courtyardSize, wallThickness } = TEMPLE_DIMENSIONS;

  const height = ELEVATIONS.ezratNashim - ELEVATIONS.templeMount;

  const size = courtyardSize + wallThickness * 2;

  createBlock(scene, size, height, size, 0, -height / 2, 0, materials.concrete);
}
