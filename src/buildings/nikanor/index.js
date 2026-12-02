import { createNikanorWall } from "./wall.js";
import { createNikanorSteps } from "./steps.js";
import { createNikanorDoors } from "./doors.js";
import { createNikanorRooms } from "./rooms.js";

export function createNikanor(scene, materials) {
  createNikanorWall(scene, materials);
  createNikanorSteps(scene, materials);
  createNikanorDoors(scene, materials);
  createNikanorRooms(scene, materials);
}
