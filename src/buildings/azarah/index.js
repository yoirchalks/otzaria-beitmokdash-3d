import { createAzarahFoundation } from "./foundation.js";
import { createAzarahFloor } from "./floor.js";
import { createAzarahWalls } from "./walls.js";

export function createAzarah(scene, materials) {
  createAzarahFoundation(scene, materials);
  createAzarahFloor(scene, materials);
  createAzarahWalls(scene, materials);
}
