import { P } from "../props/materials.js";
import { place } from "../props/shapes.js";
import * as F from "../props/furniture.js";
import * as S from "../props/stores.js";

// What each corner chamber was used for (Middot 2:5). Its frame: the middle of
// the floor, +Z toward the door, eighteen amot to each wall.

// Kohanim with blemishes sorted the wood for worms.
function wood(g) {
  for (const x of [-13, -8, 8, 13]) {
    for (const z of [-14, -9, -4, 1]) {
      place(g, S.woodpile, [x, 0, z], 0, { length: 4, base: 7 });
    }
  }

  for (const x of [-7, 7]) {
    place(g, F.table, [x, 0, 9], 0, { width: 4, depth: 1.6 });
    place(g, S.woodpile, [x, 1.5, 9], Math.PI / 2, { length: 1.4, base: 3 });
    place(g, S.choppingBlock, [x * 1.7, 0, 9]);
  }

  // The rejected wood.
  place(g, S.woodpile, [0, 0, -14], Math.PI / 2, { length: 3, base: 4 });
}

// Nazirites cooked their peace offerings, and put their cut hair under the pot.
function nazirites(g) {
  for (const x of [-10, 0, 10]) place(g, S.cauldron, [x, 0, -6], 0, { radius: 1.5 });

  for (const x of [-11, 11]) {
    place(g, F.bench, [x, 0, 6], x > 0 ? -Math.PI / 2 : Math.PI / 2, { width: 5 });
    place(g, F.table, [x * 0.65, 0, 6], Math.PI / 2, { width: 4 });
    place(g, S.loaves, [x * 0.65, 1.5, 6.8], Math.PI / 2, { columns: 3, rows: 2 });
    place(g, S.razors, [x * 0.65, 1.5, 5], Math.PI / 2);
  }

  place(g, S.woodpile, [-14, 0, -14], 0, { length: 3 });
  place(g, S.jars, [13, 0, -14]);
}

// Metzora'im immersed.
function immersion(g) {
  place(g, S.pool, [0, 0, -5], 0, { width: 13, depth: 9 });

  for (const x of [-12, 12]) {
    const turn = x > 0 ? -Math.PI / 2 : Math.PI / 2;

    place(g, F.bench, [x, 0, 1], turn, { width: 5 });
    place(g, F.garments, [x * 1.3, 0, -6], turn, { count: 4, sash: false });
  }
}

// Wine and oil.
function oils(g) {
  for (const [x, material] of [
    [-10, P.clay],
    [10, P.darkClay],
  ]) {
    place(g, S.jars, [x, 0, -6], 0, {
      columns: 4,
      rows: 7,
      height: 2.6,
      gap: 2.2,
      material,
    });
    place(g, F.table, [x, 0, 8], 0, { width: 5, depth: 1.6 });
    place(g, S.jars, [x, 1.5, 8], 0, {
      columns: 5,
      rows: 1,
      height: 0.9,
      gap: 0.9,
      material,
    });
  }
}

export const CHAMBER_PROPS = {
  lishkatHaetzim: wood,
  lishkatHanezirim: nazirites,
  lishkatHametzoraim: immersion,
  lishkatHashmanim: oils,
};
