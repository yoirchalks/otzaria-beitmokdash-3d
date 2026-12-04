import { createMasonry } from "../../architecture/masonry.js";
import { LEVITE_ROOM as L, NIKANOR } from "../nikanor/dimensions.js";
import { AZARAH as A } from "./dimensions.js";

// Raises the Azarah from the Temple Mount surface to its floor level,
// under both the courtyard and its north, south and west walls. The Levites'
// chambers are hollowed out of its eastern edge.
export function createAzarahFoundation(scene, materials) {
  const half = A.depth / 2 + A.wallThickness;

  createMasonry(
    scene,
    [[A.west - A.wallThickness, A.east, -A.foundationHeight, 0, -half, half]],
    [-L.z, L.z].map((z) => [
      A.east - L.depth,
      A.east,
      -NIKANOR.drop,
      L.height - NIKANOR.drop,
      z - L.length / 2,
      z + L.length / 2,
    ]),
    materials.concrete,
  );
}
