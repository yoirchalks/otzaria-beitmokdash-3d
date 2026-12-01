import { createBlock } from "../../buildingBlocks.js";
import { NIKANOR as N } from "./dimensions.js";

// The copper doors of Nikanor (Middot 2:3), standing open into the
// Azarah. The swing direction is an architectural inference; no source
// states it.
export function createNikanorDoors(scene, materials) {
  const leaf = N.gateWidth / 2;
  const thickness = 0.4;
  const x = -N.wallThickness - leaf / 2;

  for (const side of [-1, 1]) {
    createBlock(
      scene,
      leaf,
      N.gateHeight,
      thickness,
      x,
      N.gateHeight / 2,
      side * (N.gateWidth / 2 - thickness / 2),
      materials.copper,
    );
  }
}
