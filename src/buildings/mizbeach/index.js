import { createAltar } from "./altar.js";
import { createRamp } from "./ramp.js";
import { part } from "../../layout/placement.js";
import { opinions } from "../../opinions.js";
import { MIZBEACH_BY_AMAH } from "./dimensions.js";
import {
  createMaarachah,
  createMizbeachSurroundings,
} from "./surroundings.js";

export function createMizbeach(scene, materials) {
  // The altar, its ramp and the fire on it, in the amah of each opinion.
  opinions(scene, "mizbeachAmah", (group, option) => {
    const dimensions = MIZBEACH_BY_AMAH[option];

    createAltar(group, materials, dimensions);
    createRamp(part(group, "kevesh"), materials, dimensions);
    createMaarachah(group, dimensions.topHeight);
  });
  createMizbeachSurroundings(scene);
}
