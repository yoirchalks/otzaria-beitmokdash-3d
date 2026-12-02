import { createAltar } from "./altar.js";
import { createRamp } from "./ramp.js";
import { part } from "../../layout/placement.js";
import { createMizbeachSurroundings } from "./surroundings.js";

export function createMizbeach(scene, materials) {
  createAltar(scene, materials);
  createRamp(part(scene, "kevesh"), materials);
  createMizbeachSurroundings(scene);
}
