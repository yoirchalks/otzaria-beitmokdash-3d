import { createCourtyard } from "./courtyard.js";
import { createMishkanMaterials } from "./materials.js";

export function createMishkan(scene, sharedMaterials) {
  const materials = createMishkanMaterials(sharedMaterials);

  createCourtyard(scene, materials);
}
