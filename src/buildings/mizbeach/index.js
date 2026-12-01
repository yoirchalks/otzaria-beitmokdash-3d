import { createAltar } from "./altar.js";
import { createRamp } from "./ramp.js";

export function createMizbeach(scene, materials) {
  createAltar(scene, materials);
  createRamp(scene, materials);
}
