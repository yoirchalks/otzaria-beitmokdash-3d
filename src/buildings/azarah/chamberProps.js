import { P } from "../props/materials.js";
import { place } from "../props/shapes.js";
import { lamb, manger } from "../props/animals.js";
import * as F from "../props/furniture.js";
import * as S from "../props/stores.js";

// What each chamber was used for. Their frame: the middle of the chamber's
// length on the line of the Azarah wall's inner face, +Z into the Azarah. The
// wall takes z from 0 to -2; the kodesh is before it and the chol behind.

// Yoma 25a: the Sanhedrin sat in the half in the chol. Sanhedrin 4:3: in a half
// circle, with two scribes standing before them.
function gazit(g) {
  const seat = { width: 0.65 };

  for (let i = -6; i <= 6; i++) {
    const x = i * 0.72;

    place(g, F.bench, [x, 0, -4.6 + 1.6 * (i / 6) ** 2], -0.6 * (i / 6), seat);
  }
  for (let i = -4; i <= 4; i++) {
    const x = i * 0.72;

    place(g, F.bench, [x, 0, -3.5 + 0.7 * (i / 4) ** 2], -0.4 * (i / 4), seat);
  }

  for (const x of [-3, 3]) {
    place(g, F.desk, [x, 0, 1.6], Math.PI, { height: 1.9 });
    place(g, F.scrollShelves, [x * 1.5, 0, 3.6], x > 0 ? -Math.PI / 2 : Math.PI / 2);
  }
}

function golah(g) {
  place(g, S.well, [2.9, 0, 2.5], -Math.PI / 2);
  place(g, S.jars, [-3.5, 0, 2.4], 0, { columns: 1, rows: 4, height: 1.5 });
  place(g, S.jars, [-3.5, 0, -3.5], 0, { columns: 1, rows: 2 });
}

// Abba Shaul: the Kohen Gadol's chamber. Its door is opposite x = 6.
function kohenGadol(g) {
  place(g, F.bed, [6, 0, -9.1]);
  place(g, F.garments, [1.5, 0, -9.3], 0, { count: 3 });
  place(g, F.desk, [-2.5, 0, -9.2]);
  place(g, F.bench, [-2.5, 0, -7.6], 0, { width: 1.6 });
  place(g, F.scrollShelves, [-5, 0, -9.5]);
  place(g, F.chest, [-7.5, 0, -9.4]);
}

function salt(g) {
  for (const x of [-5.5, 5.5]) {
    place(g, S.heap, [x, 0, 2.5], 0, { radius: 2.1, height: 2.2 });
    place(g, S.shovel, [x - Math.sign(x) * 2.4, 0, 2.2], 0, { material: P.wood });
    place(g, S.heap, [x, 0, -3.5], 0, { radius: 1.3, height: 1.4 });
  }
  for (const x of [-1.2, 0, 1.2]) place(g, S.sack, [x, 0, -4.3], 0, { size: 1.2 });
}

// Hides were salted here, and on its roof the Kohen Gadol immersed on Yom
// Kippur, behind a sheet of fine linen (Yoma 3:4, 3:6).
function parvah(g, { roof }) {
  for (const x of [-4.2, 4.2]) {
    place(g, F.hides, [x, 0, 2.5], x > 0 ? -Math.PI / 2 : Math.PI / 2, { count: 2 });
  }
  place(g, F.hides, [0, 0, -4.4], 0, { count: 2 });
  place(g, F.hideStack, [-3.5, 0, -3.5]);
  place(g, S.heap, [3.6, 0, -3.5], 0, { radius: 1.1, height: 1 });

  place(g, S.pool, [0, roof, 2.3], Math.PI / 2, { width: 3.6, depth: 4, height: 1.2 });
  place(g, F.sheet, [0, roof, 5.2], 0, { width: 7, height: 4 });
}

function rinsing(g) {
  for (const x of [-3, 3]) {
    place(g, S.rinsingTable, [x, 0, 2.4], x > 0 ? -Math.PI / 2 : Math.PI / 2);
  }
  place(g, S.rinsingTable, [0, 0, -3.8]);
  for (const x of [-3, 3]) place(g, S.jar, [x, 0, -3.8], 0, { height: 1.8 });
}

// Middot 1:6: four rooms. The room for the way down to the immersion has its
// stair in chambers.js.
function moked(g) {
  // Shabbat 1:11: the fire of Beit HaMoked.
  place(g, S.campfire, [-2.9, 0, -5], 0, { radius: 0.8, height: 1.8 });

  // Arachin 2:5: never fewer than six lambs, examined for blemishes.
  for (const [x, z, turn] of [
    [6, 3, 0.8],
    [7.4, 5, 2.2],
    [9.2, 4.4, -1.2],
    [10.1, 2.6, 0.3],
    [6.1, 5.6, 1.7],
    [9.9, 5.9, -2.4],
  ]) {
    place(g, lamb, [x, 0, z], turn);
  }
  place(g, manger, [8, 0, 6.5]);

  // Lechem hapanim.
  place(g, S.oven, [-9.8, 0, 5.8]);
  place(g, F.table, [-7, 0, 6], 0, { width: 3.4, depth: 1.2, material: P.marble });
  for (const x of [-8, -6]) {
    for (const y of [1.5, 2]) place(g, S.showbread, [x, y, 6]);
  }
  place(g, S.sack, [-10.2, 0, 2.6]);

  // The stones of the altar that the Greeks defiled.
  place(g, S.rubble, [-8, 0, -6.6]);
}

// Middot 1:5: kohanim kept watch above. The fire is reconstruction, after the
// name (a spark).
function nitzotz(g) {
  place(g, S.campfire, [0, 0, -1], 0, { radius: 0.9, height: 1.6 });
  for (const x of [-5.5, -3.5, 3.5, 5.5]) place(g, F.mat, [x, 0, -1]);
  place(g, S.woodpile, [5, 0, 2.8], Math.PI / 2, { length: 2.4, base: 4 });
  place(g, F.foldedGarments, [-5, 0, 3.2], Math.PI);
}

// The incense makers.
function avtinas(g) {
  const colours = [P.spice, P.saffron, P.white, P.crimson, P.dark];

  place(g, S.mortar, [0, 0, -1], 0, { radius: 1 });

  for (const x of [-4, 4]) {
    place(g, F.table, [x, 0, -1], 0, { width: 4.4, depth: 1.4 });
    colours.forEach((fill, i) => {
      place(g, S.bowl, [x + (i - 2) * 0.85, 1.5, -0.8], 0, { fill, radius: 0.36 });
    });
  }

  place(g, S.scales, [-4, 1.5, -1.4]);
  place(g, S.jars, [4, 1.5, -1.45], 0, { columns: 4, rows: 1, height: 0.7, gap: 0.6 });

  for (const x of [-5, 5]) {
    for (let i = 0; i < 3; i++) {
      place(g, S.sack, [x + (i - 1) * 1.3, 0, -4.8], 0, { fill: colours[i] });
    }
  }
}

export const CHAMBER_PROPS = {
  lishkatHagazit: gazit,
  lishkatHagolah: golah,
  lishkatHaetzimAzarah: kohenGadol,
  lishkatHamelach: salt,
  lishkatHaparvah: parvah,
  lishkatHamadichin: rinsing,
  beitHamoked: moked,
  beitHanitzotz: nitzotz,
  beitAvtinas: avtinas,
};
