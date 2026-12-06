import * as THREE from "three";
import {
  createMenorahs,
  createMizbeachHazahav,
  createShulchan,
  DIRECTIONS,
} from "../heichal/keilim/index.js";
import { opinions } from "../../opinions.js";
import { createArons } from "../mishkan/keilim.js";
import { HOUSE as H, LEVELS } from "./dimensions.js";

// TYT 55-57: five amot from the walls, in the inner half of the Heichal, with
// the golden altar between them, drawn to the east.
const x = (H.heichalEast + H.heichalWest) / 2 - 8;
const z = H.half - 5;

export function createKeilim(scene, materials) {
  const keilim = new THREE.Group();

  keilim.position.y = LEVELS.house + 0.05;
  scene.add(keilim);

  // Menachot 98b and the Rambam: which way each lies (see heichal/keilim).
  opinions(keilim, "keilimDirection", (group, option) => {
    const [direction, orientation] = DIRECTIONS[option];

    // 41:22; Rashi: the Shulchan, of wood, three amot high and two long.
    // Malbim: that is the golden altar, and the Shulchan is as Moshe's.
    opinions(group, "thirdTable", (shown, table) => {
      createShulchan(shown, materials, {
        id: "thirdShulchan",
        at: { x, z },
        ...(table === "rashi" && { height: 3, material: materials.wood }),
        direction,
      });
    });
    createMenorahs(group, materials, {
      id: "thirdMenorah",
      at: { x, z: -z },
      orientation,
    });
  });
  // Malbim 41:22: three amot high and two long, of wood to be overlaid with
  // gold. Reconstruction: two wide, as it is long.
  opinions(keilim, "thirdTable", (group, table) => {
    createMizbeachHazahav(group, materials, {
      id: "thirdMizbeachHazahav",
      at: { x: x + 3, z: 0 },
      ...(table === "malbim" && { size: { side: 2, height: 3 } }),
    });
  });

  // TYT 60.
  createArons(keilim, materials, {
    id: "thirdAron",
    x: (H.kodeshEast + H.kodeshWest) / 2,
  });
}
