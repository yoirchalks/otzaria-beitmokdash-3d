import { createTempleMountPlatform } from "./templeMount/platform.js";
import { createTempleMountWalls } from "./templeMount/walls.js";
import { createTempleMountPorticoes } from "./templeMount/porticoes.js";
import { createRoyalStoa } from "./templeMount/royalStoa/index.js";
import { createTempleMountGates } from "./templeMount/gates/index.js";
import { createChuldahPassages } from "./templeMount/chuldah/index.js";

export function createTempleMount(scene, materials) {
  createTempleMountPlatform(scene, materials);
  createTempleMountWalls(scene, materials);
  createTempleMountGates(scene, materials);
  createChuldahPassages(scene, materials);
  createTempleMountPorticoes(scene, materials);
  createRoyalStoa(scene, materials);
}
