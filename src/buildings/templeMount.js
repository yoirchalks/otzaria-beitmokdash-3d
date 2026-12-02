import { createTempleMountPlatform } from "./templeMount/platform.js";
import { createTempleMountWalls } from "./templeMount/walls.js";
import { createTempleMountPorticoes } from "./templeMount/porticoes.js";
import { createRoyalStoa } from "./templeMount/royalStoa/index.js";
import { createTempleMountGates } from "./templeMount/gates/index.js";
import { part } from "../layout/placement.js";
import { createGuardPosts } from "./templeMount/precinct/guardPosts.js";
import { createCourts } from "./templeMount/precinct/courts.js";
import { createOffices } from "./templeMount/precinct/offices.js";
import { createCisterns } from "./templeMount/precinct/cisterns.js";
import { createShops } from "./templeMount/precinct/shops.js";
import { createChuldahPassages } from "./templeMount/chuldah/index.js";

export function createTempleMount(scene, materials) {
  createTempleMountPlatform(scene, materials);
  createTempleMountWalls(scene, materials);
  createTempleMountGates(scene, materials);
  createChuldahPassages(part(scene, "chuldah"), materials);
  createTempleMountPorticoes(part(scene, "porticoes"), materials);
  createRoyalStoa(part(scene, "royalStoa"), materials);
  createGuardPosts(scene, materials);
  createCourts(scene, materials);
  createOffices(scene, materials);
  createCisterns(scene, materials);
  createShops(scene, materials);
}
