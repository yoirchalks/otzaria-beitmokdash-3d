import { createBlock } from "../../buildingBlocks.js";
import { createMasonry } from "../../architecture/masonry.js";
import { HOURS } from "../../dailySchedule.js";
import { createDoubleDoors } from "../doors.js";
import { ALIYAH_VOIDS } from "./aliyah.js";
import { CELL_VOIDS, HEICHAL_WICKET as W } from "./cellLayout.js";
import { HEICHAL as H } from "./dimensions.js";
import { createWindows, windowVoids } from "./windows.js";
import { opinions } from "../../opinions.js";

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

  // Middot 4:1: the whole house was overlaid with gold, except behind
  // the doors. Thin gold lining on the inside faces.
  const gold = materials.gold;
  const lining = 0.05;
  const length = H.heichalEast - H.kodeshWest;

  // The walls, pierced by the windows of each opinion.
  opinions(scene, "heichalWindows", (group, option) => {
    createMasonry(
      group,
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
        ...windowVoids(option),
      ],
      materials.stone,
    );

    if (option === "rashi") createWindows(group, materials);

    // The north, south and east walls, open at the door from the cell and
    // at the windows. The inner leaves fold back against the east wall
    // beside the doorway, so there it starts above them.
    createMasonry(
      group,
      [
        [
          H.kodeshWest,
          H.heichalEast,
          0,
          inside,
          -halfInside,
          lining - halfInside,
        ],
        [
          H.kodeshWest,
          H.heichalEast,
          0,
          inside,
          halfInside - lining,
          halfInside,
        ],
        [
          H.heichalEast - lining,
          H.heichalEast,
          doorHeight,
          inside,
          -halfInside,
          halfInside,
        ],
      ],
      [
        [W.x0, W.x1, 0, W.height, halfInside - lining, halfInside],
        ...windowVoids(option),
      ],
      gold,
    );
  });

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
  const doors = {
    y: 0,
    z: 0,
    width: H.heichalDoorWidth,
    height: doorHeight,
    thickness,
    inward: [-1, 0],
    hours: HOURS.heichalGate,
  };

  createDoubleDoors(scene, gold, { ...doors, x: H.ulamWest - thickness / 2 });
  createDoubleDoors(scene, gold, {
    ...doors,
    x: H.heichalEast - thickness / 2 - lining,
    inset: 0,
    swing: Math.PI,
  });
}
