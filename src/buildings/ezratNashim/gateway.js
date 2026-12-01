import { createBlock } from "../../buildingBlocks.js";
import { TEMPLE_DIMENSIONS } from "../../constants.js";

export function createEzratGateway(scene, materials) {
  const { courtyardSize } = TEMPLE_DIMENSIONS;
  const half = courtyardSize / 2;

  // Western gate (towards Nikanor), doors closed.
  const westX = -half - 1;

  for (const z of [-6, 6]) {
    createBlock(scene, 4, 15, 2, westX, 7.5, z, materials.stone);
  }

  createBlock(scene, 4, 3, 14, westX, 16.5, 0, materials.stone);

  for (const z of [-2.5, 2.5]) {
    createBlock(scene, 0.4, 12, 5, westX, 6, z, materials.copper);
  }

  // Eastern gate at the top of the hel stairs. The gateway projects
  // only into the courtyard so it does not sit on the stairs, and the
  // doors stand open, swung inwards against the wall.
  const eastX = half;

  for (const z of [-6, 6]) {
    createBlock(scene, 4, 15, 2, eastX, 7.5, z, materials.stone);
  }

  createBlock(scene, 4, 3, 14, eastX, 16.5, 0, materials.stone);

  for (const z of [-4.8, 4.8]) {
    createBlock(scene, 5, 12, 0.4, eastX - 2 - 2.5, 6, z, materials.copper);
  }
}
