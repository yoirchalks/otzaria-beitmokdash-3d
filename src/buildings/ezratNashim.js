import { createCourtyardFloor } from "./ezratNashim/courtyard.js";
import { createEzratWalls } from "./ezratNashim/walls.js";
import { createEzratGateway } from "./ezratNashim/gateway.js";
import { createOrnaments } from "./ezratNashim/ornaments.js";
import { createChambers } from "./chambers.js";

export function createEzratNashim(scene, materials) {
  createCourtyardFloor(scene, materials);
  createEzratWalls(scene, materials);
  createEzratGateway(scene, materials);
  createOrnaments(scene, materials);
  createChambers(scene, materials);
}
