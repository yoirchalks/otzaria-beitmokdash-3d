import { createCourtyardFloor } from "./ezratNashim/courtyard.js";
import { createEzratWalls } from "./ezratNashim/walls.js";
import { createEzratGateway } from "./ezratNashim/gateway.js";
import { createOrnaments } from "./ezratNashim/ornaments.js";
import { createChambers } from "./chambers.js";
import { createBalcony } from "./ezratNashim/balcony.js";
import { createShofarot } from "./ezratNashim/shofarot.js";
import { createFoundation } from "./ezratNashim/foundation.js";

export function createEzratNashim(scene, materials) {
  createCourtyardFloor(scene, materials);
  createEzratWalls(scene, materials);
  createEzratGateway(scene, materials);
  createOrnaments(scene, materials);
  createChambers(scene, materials);
  createFoundation(scene, materials);
  createBalcony(scene, materials);
  createShofarot(scene, materials);
}
