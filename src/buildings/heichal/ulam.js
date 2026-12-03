import { createBlock } from "../../buildingBlocks.js";
import { HEICHAL as H } from "./dimensions.js";

// The Ulam: a porch across the front of the building, open to the east
// through its great opening. Its west side is the Heichal's east wall.
export function createUlam(scene, materials) {
  const t = H.ulamWallThickness;
  const h = H.roofHeight;
  const halfWidth = H.ulamWidth / 2;
  const halfOpening = H.ulamOpeningWidth / 2;
  const eastX = H.east - t / 2;

  // East wall, on either side of the opening.
  const side = halfWidth - halfOpening;

  for (const direction of [-1, 1]) {
    createBlock(
      scene,
      t,
      h,
      side,
      eastX,
      h / 2,
      direction * (halfOpening + side / 2),
      materials.stone,
    );
  }

  // East wall above the opening.
  const above = h - H.ulamOpeningHeight;

  createBlock(
    scene,
    t,
    above,
    H.ulamOpeningWidth,
    eastX,
    H.ulamOpeningHeight + above / 2,
    0,
    materials.stone,
  );

  // North and south walls.
  for (const direction of [-1, 1]) {
    createBlock(
      scene,
      H.ulamDepth,
      h,
      t,
      H.ulamWest + H.ulamDepth / 2,
      h / 2,
      direction * (halfWidth - t / 2),
      materials.stone,
    );
  }

  // Back wall of the wings that project beyond the body (the beit
  // hachalifot), closing the Ulam on the west.
  const back = H.ulamBackWallThickness;
  const wing = halfWidth - H.bodyWidth / 2;

  for (const direction of [-1, 1]) {
    createBlock(
      scene,
      back,
      h,
      wing,
      H.ulamWest - back / 2,
      h / 2,
      direction * (H.bodyWidth / 2 + wing / 2),
      materials.stone,
    );
  }

  // Roof over the interior.
  const roof = H.ulamRoofThickness;

  createBlock(
    scene,
    H.ulamDepth,
    roof,
    H.ulamWidth - t * 2,
    H.ulamWest + H.ulamDepth / 2,
    h - roof / 2,
    0,
    materials.stone,
  );
}
