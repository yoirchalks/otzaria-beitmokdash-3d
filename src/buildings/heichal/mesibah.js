import { createBlock } from "../../buildingBlocks.js";
import { createMasonry } from "../../architecture/masonry.js";
import { createSlope } from "../../architecture/slope.js";
import { part } from "../../layout/placement.js";
import { opinions } from "../../opinions.js";
import { MESIBAH_DOOR } from "./cellLayout.js";
import { HEICHAL as H } from "./dimensions.js";

// The narrow space outside the cells' wall and the wall beyond it, on the
// north (sign 1) or the south (-1). Open to the sky.
function createSide(group, sign, materials) {
  const ground = -H.baseHeight;
  const inner = H.cellWallOuter;
  const outer = H.mesibahOuter;
  const end = H.bodyWidth / 2;
  const west = H.west + H.cellWallThickness;
  const box = (x0, x1, y0, y1, z0, z1) =>
    sign > 0 ? [x0, x1, y0, y1, z0, z1] : [x0, x1, y0, y1, -z1, -z0];

  createMasonry(
    group,
    [
      box(
        H.west,
        H.cellsEast,
        ground,
        H.cellsRoof + H.cellsParapet,
        outer,
        end,
      ),
      box(H.west, west, ground, H.cellsRoof, inner, outer),
      box(west, H.cellsEast, ground, H.cellFloors[0], inner, outer),
    ],
    [],
    materials.stone,
  );
}

// Middot 4:5: the mesibah climbed from the north-east corner to the
// north-west corner, and by it they went up to the roofs of the cells.
// Tiferet Yisrael: a sloping ramp along the cells' north wall. In the south
// the same space took the water that ran off the roofs (Middot 4:7).
export function createMesibah(scene, materials) {
  const mesibah = part(scene, "mesibah");
  const descent = part(scene, "beitHoradatHamayim");
  const west = H.west + H.cellWallThickness;
  const inner = H.cellWallOuter;
  const outer = H.mesibahOuter;
  const roof = H.cellsRoof;
  const landing = H.mesibahLanding;
  const ground = H.cellFloors[0];

  createSide(mesibah, 1, materials);
  createSide(descent, -1, materials);

  // Bartenura, Middot 4:5: "like a tunnel and a cave". Reconstruction: roofed
  // at the height of the outer wall, open where the ramp comes up to it.
  opinions(mesibah, "mesibahForm", (group, option) => {
    if (option !== "bartenura") return;

    const top = roof + H.cellsParapet;
    const x0 = MESIBAH_DOOR.x0 - 3;
    const open = x0 + ((landing - x0) * (top - 2.5 - ground)) / (roof - ground);
    const [a, b] = [Math.min(open, H.cellsEast), Math.max(open, H.cellsEast)];

    createBlock(
      group,
      b - a,
      0.6,
      outer - inner,
      (a + b) / 2,
      top + 0.3,
      (inner + outer) / 2,
      materials.stone,
    );
  });

  createSlope(
    mesibah,
    {
      x0: MESIBAH_DOOR.x0 - 3,
      y0: ground,
      x1: landing,
      y1: roof,
      z0: inner,
      z1: outer,
      thickness: 1,
    },
    materials.carvedStone,
  );

  createBlock(
    mesibah,
    landing - west,
    1,
    outer - inner,
    (west + landing) / 2,
    roof - 0.5,
    (inner + outer) / 2,
    materials.carvedStone,
  );

  // Tiferet Yisrael: a ladder from the middle cell's door down to the foot
  // of the mesibah.
  const ladderX = (MESIBAH_DOOR.x0 + MESIBAH_DOOR.x1) / 2;
  const half = 0.6;
  const z = inner + 0.1;

  for (const side of [-half, half]) {
    createBlock(
      mesibah,
      0.12,
      -ground,
      0.12,
      ladderX + side,
      ground / 2,
      z,
      materials.wood,
    );
  }

  for (let y = ground + 0.5; y < 0; y += 0.6) {
    createBlock(mesibah, half * 2, 0.08, 0.08, ladderX, y, z, materials.wood);
  }
}
