import { createBlock } from "../../buildingBlocks.js";
import { createMasonry } from "../../architecture/masonry.js";
import { CELL_VOIDS, STAIR_STEPS, WICKET } from "./cellLayout.js";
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

  createMasonry(group, STAIR_STEPS, [], materials.carvedStone);

  // The southern wicket, closed, and the northern one, standing open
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

  createBlock(
    group,
    leaf,
    WICKET.height,
    thickness,
    H.ulamWest - leaf / 2,
    WICKET.height / 2,
    WICKET.v1 - thickness / 2,
    materials.wood,
  );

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
