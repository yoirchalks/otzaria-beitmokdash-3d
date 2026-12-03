import * as THREE from "three";
import {
  createMenorah,
  createMizbeachHazahav,
  createShulchan,
} from "../heichal/keilim/index.js";
import { createAron } from "../mishkan/keilim.js";
import { ARON, KEILIM as K } from "./dimensions.js";

export function createKeilim(house, materials) {
  const keilim = new THREE.Group();

  keilim.position.y = 0.05;
  house.add(keilim);

  // Menachot 99a: Moshe's alone was set and lit, so only it has bread or flames.
  createShulchan(keilim, materials, {
    id: "firstShulchanMoshe",
    at: { x: K.moshe, z: K.middle },
  });
  createMenorah(keilim, materials, {
    id: "firstMenorahMoshe",
    at: { x: K.moshe, z: -K.middle },
  });

  for (const x of K.rows) {
    for (const z of [K.innerRow, K.outerRow]) {
      createShulchan(keilim, materials, {
        id: "firstShulchanot",
        at: { x, z },
        bread: false,
      });
      createMenorah(keilim, materials, {
        id: "firstMenorot",
        at: { x, z: -z },
        lit: false,
        stone: false,
      });
    }
  }

  createMizbeachHazahav(keilim, materials, {
    id: "firstMizbeachHazahav",
    at: { x: K.mizbeach, z: 0 },
  });
  createAron(keilim, materials, {
    id: "firstAron",
    x: ARON.x,
    poles: ARON.poles,
  });
}
