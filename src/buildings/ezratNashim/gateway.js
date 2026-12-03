import { createBlock } from "../../buildingBlocks.js";
import { TEMPLE_DIMENSIONS } from "../../constants.js";
import { HOURS } from "../../dailySchedule.js";
import { createDoubleDoors } from "../doors.js";

export function createEzratGateway(scene, materials) {
  const { courtyardSize } = TEMPLE_DIMENSIONS;
  const half = courtyardSize / 2;

  // Eastern gate at the top of the hel stairs. The gateway projects
  // only into the courtyard so it does not sit on the stairs, and the
  // doors open inwards.
  const eastX = half;

  for (const z of [-6, 6]) {
    createBlock(scene, 4, 15, 2, eastX, 7.5, z, materials.stone);
  }

  createBlock(scene, 4, 3, 14, eastX, 16.5, 0, materials.stone);

  createDoubleDoors(scene, materials.copper, {
    x: eastX - 1.8,
    y: 0,
    z: 0,
    width: 10,
    height: 15,
    thickness: 0.4,
    inward: [-1, 0],
    hours: HOURS.azarahGates,
  });
}
