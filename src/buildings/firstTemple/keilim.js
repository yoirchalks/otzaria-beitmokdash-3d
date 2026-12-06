import * as THREE from "three";
import {
  createMenorahs,
  createMizbeachHazahav,
  createShulchan,
  DIRECTIONS,
  SHULCHAN_OPINIONS,
} from "../heichal/keilim/index.js";
import { opinions } from "../../opinions.js";
import { createArons } from "../mishkan/keilim.js";
import { ARON, KEILIM as K } from "./dimensions.js";

export function createKeilim(house, materials) {
  const keilim = new THREE.Group();

  keilim.position.y = 0.05;
  house.add(keilim);

  // Menachot 98b and the Rambam: which way each lies (see heichal/keilim).
  opinions(keilim, "keilimDirection", (group, option) => {
    const [direction, orientation] = DIRECTIONS[option];

    opinions(group, "shulchanMeasure", (table, measureOption) => {
      const [measure, levonah] = SHULCHAN_OPINIONS[measureOption];

      opinions(table, "loafShape", (shape, loaf) => {
        createShulchan(shape, materials, {
          id: "firstShulchanMoshe",
          at: { x: K.moshe, z: K.middle },
          direction,
          measure,
          levonah,
          loaf,
        });
      });
    });
    createMenorahs(group, materials, {
      id: "firstMenorahMoshe",
      at: { x: K.moshe, z: -K.middle },
      orientation,
    });

    // Menachot 99a: bread was set and lamps lit on Moshe's alone; R. Elazar
    // b. Shamua: on all of them.
    opinions(group, "firstAllSet", (set, setOption) => {
      const all = setOption === "all";

      for (const x of K.rows) {
        for (const z of [K.innerRow, K.outerRow]) {
          createShulchan(set, materials, {
            id: "firstShulchanot",
            at: { x, z },
            bread: all,
            direction,
          });
          createMenorahs(set, materials, {
            id: "firstMenorot",
            at: { x, z: -z },
            lit: all,
            stone: false,
            orientation,
          });
        }
      }
    });
  });

  createMizbeachHazahav(keilim, materials, {
    id: "firstMizbeachHazahav",
    at: { x: K.mizbeach, z: 0 },
  });
  createArons(keilim, materials, {
    id: "firstAron",
    x: ARON.x,
    poles: ARON.poles,
  });
}
