import { createHelPlatform } from "./platform.js";
import { createHelStairs } from "./stairs.js";

export function createHel(scene, materials) {
  createHelPlatform(scene, materials);
  createHelStairs(scene, materials);
}
