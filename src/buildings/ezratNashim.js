import { createCourtyardFloor } from "./ezratNashim/courtyard.js";
import { createEzratWalls } from "./ezratNashim/walls.js";
import { createEzratGateway } from "./ezratNashim/gateway.js";

export function createEzratNashim(scene, materials) {
  createCourtyardFloor(scene, materials);
  createEzratWalls(scene, materials);
  createEzratGateway(scene, materials);
}
