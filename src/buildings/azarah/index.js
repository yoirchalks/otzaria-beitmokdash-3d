import { createAzarahFoundation } from "./foundation.js";
import { createAzarahFloor } from "./floor.js";
import { createAzarahWalls } from "./walls.js";
import { createAzarahCourts } from "./courts.js";

export function createAzarah(scene, materials) {
  createAzarahFoundation(scene, materials);
  createAzarahFloor(scene, materials);
  createAzarahCourts(scene, materials);
  createAzarahWalls(scene, materials);
}
