import { createTempleMountPlatform } from "./templeMount/platform.js";
import { createTempleMountWalls } from "./templeMount/walls.js";
import { createTempleMountPorticoes } from "./templeMount/porticoes.js";

export function createTempleMount(scene, materials) {
  createTempleMountPlatform(scene, materials);
  createTempleMountWalls(scene, materials);
  createTempleMountPorticoes(scene, materials);
}
