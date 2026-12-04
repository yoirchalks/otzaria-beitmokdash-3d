import { createBlock } from "../../buildingBlocks.js";
import { createMasonry } from "../../architecture/masonry.js";
import { LEVITE_ROOM as L, NIKANOR as N } from "./dimensions.js";

// The wall between the Ezrat Nashim and the Azarah. Below the Ezrat
// Yisrael floor it retains the Azarah; above it, it carries the gate
// and its two wickets.
export function createNikanorWall(scene, materials) {
  const t = N.wallThickness;
  const h = N.wallHeight;
  const x = -t / 2;
  const half = N.wallLength / 2;

  // Retaining wall, from the Ezrat Nashim floor up to the threshold, with the
  // doors of the Levites' chambers.
  createMasonry(
    scene,
    [[-t, 0, -N.drop, 0, -half, half]],
    [-L.z, L.z].map((z) => [
      -t,
      0,
      -N.drop,
      L.doorHeight - N.drop,
      z - L.doorWidth / 2,
      z + L.doorWidth / 2,
    ]),
    materials.stone,
  );

  const openings = [
    { z: 0, width: N.gateWidth, height: N.gateHeight },
    { z: -N.wicketOffset, width: N.wicketWidth, height: N.wicketHeight },
    { z: N.wicketOffset, width: N.wicketWidth, height: N.wicketHeight },
  ].sort((a, b) => a.z - b.z);

  let start = -half;

  for (const opening of openings) {
    const end = opening.z - opening.width / 2;

    createBlock(
      scene,
      t,
      h,
      end - start,
      x,
      h / 2,
      (start + end) / 2,
      materials.stone,
    );

    // Wall above the opening.
    const above = h - opening.height;

    createBlock(
      scene,
      t,
      above,
      opening.width,
      x,
      opening.height + above / 2,
      opening.z,
      materials.stone,
    );

    start = opening.z + opening.width / 2;
  }

  createBlock(
    scene,
    t,
    h,
    half - start,
    x,
    h / 2,
    (start + half) / 2,
    materials.stone,
  );

  // Corners above the lower Ezrat Nashim walls, closing the joint with
  // the taller Azarah walls.
  const cornerHeight = h - N.ezratNashimWallTop;

  for (const side of [-1, 1]) {
    createBlock(
      scene,
      t,
      cornerHeight,
      t,
      x,
      N.ezratNashimWallTop + cornerHeight / 2,
      side * (half + t / 2),
      materials.stone,
    );
  }
}
