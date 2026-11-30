import { createBlock } from "../../buildingBlocks.js";
import { TEMPLE_DIMENSIONS } from "../../constants.js";

export function createEzratGateway(scene, materials) {
  const { courtyardSize } = TEMPLE_DIMENSIONS;
  const westX = -courtyardSize / 2 - 1;

  for (const z of [-6, 6]) {
    createBlock(scene, 4, 15, 2, westX, 7.5, z, materials.stone);
  }

  createBlock(scene, 4, 3, 14, westX, 16.5, 0, materials.stone);

  for (const z of [-2.5, 2.5]) {
    createBlock(scene, 0.4, 12, 5, westX, 6, z, materials.copper);
  }
}
