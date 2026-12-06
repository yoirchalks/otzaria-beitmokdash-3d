import { createAzarahFoundation } from "./foundation.js";
import { createAzarahFloor } from "./floor.js";
import { createAzarahWalls } from "./walls.js";
import { createAzarahCourts } from "./courts.js";
import { createAzarahChambers } from "./chambers.js";
import { createAzarahApproaches } from "./approaches.js";
import { createMokedTunnel } from "./tunnel.js";

export function createAzarah(scene, materials) {
  createAzarahFoundation(scene, materials);
  createAzarahFloor(scene, materials);
  createAzarahCourts(scene, materials);
  createAzarahWalls(scene, materials);
  createAzarahChambers(scene, materials);
  createAzarahApproaches(scene, materials);
  createMokedTunnel(scene, materials);
}
