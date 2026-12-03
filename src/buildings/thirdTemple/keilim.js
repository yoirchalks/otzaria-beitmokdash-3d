import * as THREE from "three";
import {
  createMenorah,
  createMizbeachHazahav,
  createShulchan,
} from "../heichal/keilim/index.js";
import { createAron } from "../mishkan/keilim.js";
import { HOUSE as H, LEVELS } from "./dimensions.js";

// TYT 55-57: five amot from the walls, in the inner half of the Heichal, with
// the golden altar between them, drawn to the east.
const x = (H.heichalEast + H.heichalWest) / 2 - 8;
const z = H.half - 5;

export function createKeilim(scene, materials) {
  const keilim = new THREE.Group();

  keilim.position.y = LEVELS.house + 0.05;
  scene.add(keilim);

  // 41:22; Rashi: the Shulchan, of wood, three amot high and two long.
  createShulchan(keilim, materials, {
    id: "thirdShulchan",
    at: { x, z },
    height: 3,
    material: materials.wood,
  });
  createMenorah(keilim, materials, { id: "thirdMenorah", at: { x, z: -z } });
  createMizbeachHazahav(keilim, materials, {
    id: "thirdMizbeachHazahav",
    at: { x: x + 3, z: 0 },
  });

  // TYT 60.
  createAron(keilim, materials, {
    id: "thirdAron",
    x: (H.kodeshEast + H.kodeshWest) / 2,
  });
}
