import { createStoaColumns } from "./columns.js";
import { createStoaEntablature } from "./entablature.js";
import { createStoaClerestory } from "./clerestory.js";
import { createStoaRoof } from "./roof.js";
import { createStoaCeilings } from "./ceiling.js";

export function createRoyalStoa(scene, materials) {
  createStoaColumns(scene, materials);
  createStoaEntablature(scene, materials);
  createStoaClerestory(scene, materials);
  createStoaCeilings(scene, materials);
  createStoaRoof(scene, materials);
}
