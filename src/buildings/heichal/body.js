import { createBlock } from "../../buildingBlocks.js";
import { HEICHAL as H } from "./dimensions.js";

// The Heichal and Kodesh HaKodashim inside the surrounding walls and
// cells. The cells, the mesibah and the upper storey are shown as solid
// masonry around the hollow lower storey. The east wall has the Heichal
// doorway, facing into the Ulam.
export function createHeichalBody(scene, materials) {
  const h = H.wallHeight;
  const halfBody = H.bodyWidth / 2;
  const halfInside = H.interiorWidth / 2;
  const inside = H.interiorHeight;
  const stone = materials.stone;

  // West of the Kodesh HaKodashim: its west wall, the cell and the
  // cell's wall.
  createBlock(
    scene,
    H.kodeshWest - H.west,
    h,
    H.bodyWidth,
    (H.west + H.kodeshWest) / 2,
    h / 2,
    0,
    stone,
  );

  // North and south of the interior: the walls, cells, mesibah and drain.
  const sideLength = H.heichalEast - H.kodeshWest;
  const sideX = (H.heichalEast + H.kodeshWest) / 2;
  const side = halfBody - halfInside;

  for (const direction of [-1, 1]) {
    createBlock(
      scene,
      sideLength,
      h,
      side,
      sideX,
      h / 2,
      direction * (halfInside + side / 2),
      stone,
    );
  }

  // Above the lower storey.
  createBlock(
    scene,
    sideLength,
    h - inside,
    H.interiorWidth,
    sideX,
    inside + (h - inside) / 2,
    0,
    stone,
  );

  // East wall, on either side of the doorway and above it.
  const halfDoor = H.heichalDoorWidth / 2;
  const doorHeight = H.heichalDoorHeight;
  const wall = H.heichalWallThickness;
  const wallX = H.ulamWest - wall / 2;
  const jamb = halfBody - halfDoor;

  for (const direction of [-1, 1]) {
    createBlock(
      scene,
      wall,
      h,
      jamb,
      wallX,
      h / 2,
      direction * (halfDoor + jamb / 2),
      stone,
    );
  }

  createBlock(
    scene,
    wall,
    h - doorHeight,
    H.heichalDoorWidth,
    wallX,
    doorHeight + (h - doorHeight) / 2,
    0,
    stone,
  );

  // Middot 4:1: the whole house was overlaid with gold, except behind
  // the doors. Thin gold lining on the inside faces.
  const gold = materials.gold;
  const lining = 0.05;
  const length = H.heichalEast - H.kodeshWest;

  for (const direction of [-1, 1]) {
    createBlock(
      scene,
      length,
      inside,
      lining,
      sideX,
      inside / 2,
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
