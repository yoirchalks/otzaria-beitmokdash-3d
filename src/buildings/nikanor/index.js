import { createNikanorWall } from "./wall.js";
import { createNikanorSteps } from "./steps.js";
import { createNikanorDoors } from "./doors.js";

export function createNikanor(scene, materials) {
  createNikanorWall(scene, materials);
  createNikanorSteps(scene, materials);
  createNikanorDoors(scene, materials);
}
