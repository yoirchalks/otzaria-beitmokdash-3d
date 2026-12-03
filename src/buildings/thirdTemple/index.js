import { createChambers } from "./chambers.js";
import { createHouse } from "./house.js";
import { createInnerCourt } from "./innerCourt.js";
import { createKeilim } from "./keilim.js";
import { createPalette } from "./materials.js";
import { createMount } from "./mount.js";
import { createOuterCourt } from "./outerCourt.js";

export function createThirdTemple(scene, shared) {
  const materials = createPalette(shared);

  createMount(scene, materials);
  createOuterCourt(scene, materials);
  createInnerCourt(scene, materials);
  createChambers(scene, materials);
  createHouse(scene, materials);
  createKeilim(scene, materials);
}
