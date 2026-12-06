import * as THREE from "three";
import {
  createMenorahs,
  createEvenShetiyah,
  createMizbeachHazahav,
  createShulchan,
  DIRECTIONS,
  SHULCHAN_OPINIONS,
} from "../heichal/keilim/index.js";
import { opinions } from "../../opinions.js";
import { createAron } from "../mishkan/keilim.js";
import { firstAronOpinions } from "./aron.js";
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
  firstAronOpinions(keilim, (group, { amah, rings, base, onStone }) => {
    // The Rambam (Beit HaBechirah 4:1): the Aron rested on the Even
    // Shetiyah, in the west of the Kodesh HaKodashim.
    if (onStone) {
      createEvenShetiyah(group, {
        id: "evenShetiyah",
        at: { x: ARON.x, z: 0 },
      });
    }

    createAron(group, materials, {
      id: "firstAron",
      x: ARON.x,
      poles: ARON.poles,
      amah,
      rings,
      base,
    });
  });
}
