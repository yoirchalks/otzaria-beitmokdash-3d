import * as THREE from "three";
import { add, box } from "../props/shapes.js";
import {
  BODY,
  C,
  RIGHT,
  ROBE,
  ball,
  band,
  cone,
  outline,
  piece,
  ring,
  robe,
  rod,
  sleeves,
} from "./figure.js";

// The priestly garments, each in groups of its own id, so that a click on
// it opens its entry (see info/people.js). Shemot 28; Rambam, Klei
// HaMikdash 8-9. Sizes not given there, colours and the weave's look are
// reconstruction.

const STRIPES = [C.linen, C.tekhelet, C.argaman, C.shani];

// Rambam 8:16-17: checkered, to above the heel, the sleeves to the wrist.
export function ktonet(figure) {
  robe(piece(figure.body, "ktonet"), ROBE, C.linen);
  sleeves(figure, "ktonet", C.linen);
}

// Rambam 8:18: from above the navel to the knee. Under the ktonet, so it
// is not seen; it is drawn for completeness.
export function michnasayim(figure) {
  const own = piece(figure.body, "michnasayim");

  band(own, 0.31, 1.7, 1.1, C.linen);
}

// Rambam 8:1, 8:19: three fingers wide, 32 amot long, wound layer on
// layer; linen embroidered with wool (Yoma 12b, Rabbi). The hanging ends
// are reconstruction.
export function avnet(figure) {
  const own = piece(figure.body, "avnet");
  const height = 0.3;

  STRIPES.forEach((finish, i) => {
    band(own, 0.365, BODY.waist - height / 2 + (i + 0.5) * (height / 4), height / 4 + 0.005, finish);
  });

  for (const x of [-0.07, 0.07]) {
    STRIPES.forEach((finish, i) => {
      box(own, [0.1, 0.22, 0.02], [x, 1.0 + i * 0.22, 0.235], finish);
    });
  }
}

// Rambam 8:2: the same cloth as the Kohen Gadol's mitznefet, wound on the
// head like a hat.
export function migbaat(figure) {
  const own = piece(figure.body, "migbaat");
  const y = BODY.head + 0.08;

  add(own, ball, C.linen, [0, y, 0], { scale: [0.24, 0.24, 0.26] });

  for (let i = 0; i < 3; i++) {
    add(own, ring, C.linen, [0, y - 0.05 + i * 0.07, 0], {
      rotation: [Math.PI / 2, 0, 0],
      scale: [0.225 - i * 0.02, 0.24 - i * 0.02, 0.2],
    });
  }
}

// Rambam 8:2: wound like a bandage on a wound. Zevachim 19a: his hair was
// seen between the tzitz and the mitznefet, so it sits higher.
export function mitznefet(figure) {
  const own = piece(figure.body, "mitznefet");
  const y = BODY.head + 0.16;

  for (let i = 0; i < 5; i++) {
    add(own, ring, C.linen, [0, y + i * 0.065, 0], {
      rotation: [Math.PI / 2, 0, (i % 2) * 0.3],
      scale: [0.215 - i * 0.012, 0.235 - i * 0.012, 0.26],
    });
  }

  add(own, ball, C.linen, [0, y + 0.2, 0], { scale: [0.19, 0.12, 0.21] });
}

// Rambam 9:3-4: all tekhelet, without sleeves, split into two wings from
// the neck down. On the hem of each wing 36 bells, each a gold bell with
// its clapper, between pomegranates of tekhelet, argaman and shani not yet
// opened (Rashi, Shemot 28:33). The number of pomegranates is
// reconstruction: one beside each bell.
const MEIL_HEM = 0.6;
const SLIT = 0.12;

export function meil(figure) {
  const own = piece(figure.body, "meil");
  const profile = outline(ROBE, 0.05, MEIL_HEM);
  const wing = Math.PI - 2 * SLIT;

  // Front and back.
  for (const start of [-Math.PI / 2 + SLIT, Math.PI / 2 + SLIT]) {
    robe(own, profile, C.tekhelet, { phiStart: start, phiLength: wing });

    const radius = profile[0][0] + 0.01;
    const count = 72;

    for (let i = 0; i < count; i++) {
      const phi = start + ((i + 0.5) / count) * wing;
      const x = Math.sin(phi) * radius;
      const z = Math.cos(phi) * radius * BODY.depth;

      if (i % 2) {
        add(own, cone, C.gold, [x, MEIL_HEM - 0.03, z], { scale: [0.028, 0.06, 0.028] });
      } else {
        const finish = [C.tekhelet, C.argaman, C.shani][(i / 2) % 3];

        add(own, ball, finish, [x, MEIL_HEM - 0.04, z], { scale: [0.03, 0.04, 0.03] });
      }
    }
  }
}

// Rambam 9:9, 9:11: behind him, the width of his back, from the armpits
// to the feet; the chesheiv, woven with it, tied over the heart under the
// choshen; two shoulder pieces with a shoham stone on each.
export function ephod(figure) {
  const own = piece(figure.body, "ephod");
  const profile = outline(ROBE, 0.09, 0.4).filter(([, y]) => y <= 2.6);

  robe(own, profile, C.goldCloth, { phiStart: Math.PI / 2 + 0.35, phiLength: Math.PI - 0.7 });

  // Woven of gold, tekhelet, argaman, shani and linen: stripes across.
  profile.slice(0, -1).forEach(([, y], i) => {
    if (i % 2) return;

    robe(
      own,
      [
        [profile[i][0] + 0.005, y + 0.1],
        [profile[i][0] + 0.005, y + 0.14],
      ],
      STRIPES[1 + ((i / 2) % 3)],
      { phiStart: Math.PI / 2 + 0.35, phiLength: Math.PI - 0.7 },
    );
  });

  // The chesheiv.
  band(own, 0.5, 2.28, 0.12, C.goldCloth);

  // The shoulder pieces and their stones.
  for (const side of [-1, 1]) {
    const x = side * 0.27;

    box(own, [0.13, 0.05, 0.6], [x, 2.92, 0], C.goldCloth);
    box(own, [0.13, 0.3, 0.04], [x, 2.62, 0.3], C.goldCloth);
    add(own, rod, C.gold, [x, 2.99, 0.02], { scale: [0.075, 0.03, 0.075] });
    add(own, ball, C.stone(0x2c3a33), [x, 3.0, 0.02], { scale: [0.06, 0.025, 0.06] });
  }
}

// Shemot 28:16-20: square, a zeret by a zeret, doubled; four rows of
// stones set in gold. Rambam 9:6. Which stone each name is, and so its
// colour, is reconstruction; the first of each row is on his right.
const STONES = [
  [0xb3261e, 0x9bbf3a, 0x2f8f5b],
  [0x3fa6a0, 0x2b4fa8, 0xe6edf0],
  [0xc8742c, 0x9a8f86, 0x7d3f8c],
  [0x5fa3b8, 0x2a2a2e, 0x6b8f4e],
];

export function choshen(figure) {
  const own = piece(figure.body, "choshen");
  const size = 0.5;
  const top = 2.88;
  const z = 0.36;

  box(own, [size, size, 0.04], [0, top - size, z], C.goldCloth);

  STONES.forEach((row, r) => {
    row.forEach((hex, i) => {
      const x = RIGHT * (1 - i) * 0.15;
      const y = top - 0.11 - r * 0.11 - 0.045;

      box(own, [0.12, 0.095, 0.02], [x, y - 0.005, z + 0.02], C.gold);
      box(own, [0.1, 0.075, 0.03], [x, y, z + 0.025], C.stone(hex));
    });
  });

  // The gold chains up to the shoulder pieces, and the tekhelet cords
  // down to the chesheiv.
  for (const side of [-1, 1]) {
    add(own, rod, C.gold, [side * 0.25, top + 0.05, z - 0.05], {
      rotation: [0.6, 0, 0],
      scale: [0.015, 0.2, 0.015],
    });
    add(own, rod, C.tekhelet, [side * 0.22, top - size - 0.04, z - 0.02], {
      scale: [0.015, 0.1, 0.015],
    });
  }
}

// Rambam 9:1-2: a gold plate two fingers wide, from ear to ear, tied with
// a tekhelet cord at the nape. Shabbat 63b: "kodesh" below and "laHashem"
// above. The writing is not drawn.
export function tzitz(figure) {
  const own = piece(figure.body, "tzitz");
  const y = BODY.head + 0.07;

  add(own, tubePart(-Math.PI / 2, Math.PI), C.gold, [0, y, 0], {
    scale: [0.225, 0.085, 0.245],
  });
  add(own, tubePart(Math.PI / 2, Math.PI), C.tekhelet, [0, y, 0], {
    scale: [0.228, 0.02, 0.248],
  });
}

const partial = new Map();

// An open tube, `length` radians of it from `start`.
function tubePart(start, length) {
  const key = `${start}:${length}`;

  if (!partial.has(key)) {
    partial.set(
      key,
      new THREE.CylinderGeometry(1, 1, 1, 14, 1, true, start, length),
    );
  }

  return partial.get(key);
}

// A Levi's own clothes: a tunic and a cloak over it (Middot 1:2: "his
// garment"). Their cut and colours are reconstruction.
export function leviClothes(figure, { tunic = C.wool, cloak = C.cloak } = {}) {
  const own = piece(figure.body, figure.id);

  robe(own, outline(ROBE, 0, 0.55), tunic);
  sleeves(figure, figure.id, tunic, { length: 0.9 });
  band(own, 0.355, BODY.waist, 0.07, C.rope);
  robe(own, outline(ROBE, 0.06, 1.3), cloak, {
    phiStart: Math.PI / 2 - 0.4,
    phiLength: Math.PI + 0.8,
  });
}
