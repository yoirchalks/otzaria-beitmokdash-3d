import { createAltarAndKiyor } from "./altar.js";
import { createCourtyard } from "./courtyard.js";
import { createMishkanKeilim } from "./keilim.js";
import { createMishkanMaterials } from "./materials.js";
import { createTent } from "./tent.js";

export function createMishkan(scene, sharedMaterials) {
  const materials = createMishkanMaterials(sharedMaterials);

  createCourtyard(scene, materials);
  createAltarAndKiyor(scene, materials);
  createMishkanKeilim(scene, materials);

  return createTent(scene, materials);
}
