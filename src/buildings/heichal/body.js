import { createBlock } from "../../buildingBlocks.js";
import { createMasonry } from "../../architecture/masonry.js";
import { ALIYAH_VOIDS } from "./aliyah.js";
import { CELL_VOIDS, HEICHAL_WICKET as W } from "./cellLayout.js";
import { HEICHAL as H } from "./dimensions.js";

// The Heichal and Kodesh HaKodashim within their walls, rising above the
// cells around them, with the aliyah above. The east wall has the Heichal
// doorway, facing into the Ulam.
export function createHeichalBody(scene, materials) {
  const h = H.roofHeight;
  const halfInside = H.interiorWidth / 2;
  const halfDoor = H.heichalDoorWidth / 2;
  const doorHeight = H.heichalDoorHeight;
  const inside = H.interiorHeight;
  const tower = H.towerHalf;
  const halfBody = H.bodyWidth / 2;
  const sideX = (H.heichalEast + H.kodeshWest) / 2;

  createMasonry(
    scene,
    [
      [H.towerWest, H.cellsEast, -H.baseHeight, h, -tower, tower],
      // The wall between the Ulam and the Heichal, and the cells beside it.
      [H.cellsEast, H.ulamWest, 0, h, -halfBody, halfBody],
    ],
    [
      [H.kodeshWest, H.heichalEast, 0, inside, -halfInside, halfInside],
      [H.heichalEast, H.ulamWest, 0, doorHeight, -halfDoor, halfDoor],
      ...CELL_VOIDS,
      ...ALIYAH_VOIDS,
    ],
    materials.stone,
  );

  // Middot 4:1: the whole house was overlaid with gold, except behind
  // the doors. Thin gold lining on the inside faces.
  const gold = materials.gold;
  const lining = 0.05;
  const length = H.heichalEast - H.kodeshWest;

  // The north side is open at the door from the cell.
  for (const [x0, x1, y0, direction] of [
    [H.kodeshWest, H.heichalEast, 0, -1],
    [H.kodeshWest, W.x0, 0, 1],
    [W.x1, H.heichalEast, 0, 1],
    [W.x0, W.x1, W.height, 1],
  ]) {
    createBlock(
      scene,
      x1 - x0,
      inside - y0,
      lining,
      (x0 + x1) / 2,
      (y0 + inside) / 2,
      direction * (halfInside - lining / 2),
      gold,
    );
  }

  createBlock(
    scene,
    lining,
    inside,
    H.interiorWidth,
    H.kodeshWest + lining / 2,
    inside / 2,
    0,
    gold,
  );

  createBlock(
    scene,
    length,
    lining,
    H.interiorWidth,
    sideX,
    inside - lining / 2,
    0,
    gold,
  );

  // East wall inside, beside the doorway, not covered where the inner
  // leaves fold back.
  const leaf = halfDoor;
  const besideDoor = halfInside - halfDoor - leaf;

  if (besideDoor > 0) {
    for (const direction of [-1, 1]) {
      createBlock(
        scene,
        lining,
        inside,
        besideDoor,
        H.heichalEast - lining / 2,
        inside / 2,
        direction * (halfInside - besideDoor / 2),
        gold,
      );
    }
  }

  createBlock(
    scene,
    lining,
    inside - doorHeight,
    H.interiorWidth - besideDoor * 2,
    H.heichalEast - lining / 2,
    doorHeight + (inside - doorHeight) / 2,
    0,
    gold,
  );

  // Floor of the house.
  createBlock(
    scene,
    length,
    0.05,
    H.interiorWidth,
    sideX,
    0.025,
    0,
    materials.paving,
  );

  // Middot 4:1: four leaves. The outer ones open into the doorway against
  // its jambs; the inner ones open into the house, folding back against
  // the inside of the east wall.
  const thickness = 0.3;

  for (const direction of [-1, 1]) {
    createBlock(
      scene,
      leaf,
      doorHeight,
      thickness,
      H.ulamWest - leaf / 2,
      doorHeight / 2,
      direction * (halfDoor - thickness / 2),
      gold,
    );

    createBlock(
      scene,
      thickness,
      doorHeight,
      leaf,
      H.heichalEast - thickness / 2 - lining,
      doorHeight / 2,
      direction * (halfDoor + leaf / 2),
      gold,
    );
  }
}
