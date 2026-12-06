import { opinions } from "../../opinions.js";
import { ALTARS, createAltar, createKiyor } from "./altar.js";
import { createCourtyard } from "./courtyard.js";
import { createMishkanKeilim } from "./keilim.js";
import { createMishkanMaterials } from "./materials.js";
import { createTent } from "./tent.js";

export function createMishkan(scene, sharedMaterials) {
  const materials = createMishkanMaterials(sharedMaterials);

  // The court and the altar, by each opinion on the altar's measure.
  opinions(scene, "mishkanAltar", (group, option) => {
    const { altar, court } = ALTARS[option];

    createCourtyard(group, materials, court);
    createAltar(group, materials, altar);
  });
  createKiyor(scene, materials);
  createMishkanKeilim(scene, materials);

  return createTent(scene, materials);
}
