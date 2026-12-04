import { createBlock } from "../../buildingBlocks.js";
import { createMasonry } from "../../architecture/masonry.js";
import { HOURS } from "../../dailySchedule.js";
import { createLeaf } from "../doors.js";
import { nameRoom } from "../../layout/placement.js";
import { CELL_ROOMS, CELL_VOIDS, STAIR_STEPS, WICKET } from "./cellLayout.js";
import { HEICHAL as H } from "./dimensions.js";

// The 38 cells around the Heichal in the north, west and south, with their
// roofs, and the two wickets beside the Heichal doorway.
export function createCells(group, materials) {
  const ground = -H.baseHeight;
  const roof = H.cellsRoof;
  const tower = H.towerHalf;
  const outer = H.cellWallOuter;

  createMasonry(
    group,
    [
      [H.west, H.cellsEast, ground, roof, tower, outer],
      [H.west, H.cellsEast, ground, roof, -outer, -tower],
      [H.west, H.towerWest, ground, roof, -tower, tower],
    ],
    CELL_VOIDS,
    materials.stone,
  );

  for (const [box, name] of CELL_ROOMS) nameRoom(group, box, "taim", name);

  createMasonry(group, STAIR_STEPS, [], materials.carvedStone);

  // The southern wicket, always closed, and the northern one, opening
  // against the side of its passage.
  const leaf = WICKET.v1 - WICKET.v0;
  const thickness = 0.2;

  createBlock(
    group,
    thickness,
    WICKET.height,
    leaf,
    H.ulamWest - WICKET.recess + thickness / 2,
    WICKET.height / 2,
    -(WICKET.v0 + WICKET.v1) / 2,
    materials.wood,
  );

  createLeaf(group, materials.wood, {
    x: H.ulamWest - thickness / 2,
    y: 0,
    z: WICKET.v1 - thickness / 2,
    length: leaf - thickness / 2,
    height: WICKET.height,
    thickness,
    closed: [0, -1],
    inward: [-1, 0],
    hours: HOURS.heichalWicket,
  });

  // Tiferet Yisrael: a parapet around the edges of the cells' roofs, open
  // where the mesibah arrives. Its size is reconstruction.
  const t = 1;
  const p = H.cellsParapet;
  const end = H.west + H.cellWallThickness;
  const edge = H.mesibahOuter;

  for (const [x0, x1, z0, z1] of [
    [H.west, H.west + t, -edge, edge],
    [H.mesibahLanding, H.cellsEast, outer - t, outer],
    [end - t, H.cellsEast, -outer, -outer + t],
    [end - t, end, -edge, -outer],
  ]) {
    createBlock(
      group,
      x1 - x0,
      p,
      z1 - z0,
      (x0 + x1) / 2,
      roof + p / 2,
      (z0 + z1) / 2,
      materials.stone,
    );
  }
}
