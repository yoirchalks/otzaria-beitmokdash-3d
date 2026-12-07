import * as THREE from "three";
import { opinions } from "../../opinions.js";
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

// A garment drawn as each opinion of `dispute`, of which the info panel
// shows the chosen one (see opinions.js). People move, so their opinions
// are not merged into the still meshes around them.
function choice(parent, dispute, build) {
  opinions(parent, dispute, build);

  for (const child of parent.children) {
    if (child.userData.opinion?.dispute === dispute) {
      child.userData.skipBatching = true;
    }
  }
}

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
// layer; the Kohen Gadol's of linen embroidered with wool (Yoma 12b). The
// kohen hediot's as Rabbi, the same, or as R. Elazar b. R. Shimon, of
// linen alone. The hanging ends are reconstruction.
// With `linen`, the Kohen Gadol's on Yom Kippur, all of linen (Yoma 12b).
export function avnet(figure, { hediot = false, linen = false } = {}) {
  const own = piece(figure.body, "avnet");

  if (linen) {
    avnetBand(own, [C.linen]);
    return;
  }

  if (!hediot) {
    avnetBand(own, STRIPES);
    return;
  }

  choice(own, "avnetHediot", (group, option) => {
    avnetBand(group, option === "rabbi" ? STRIPES : [C.linen]);
  });
}

function avnetBand(own, colours) {
  const height = 0.3;
  const layers = 4;

  for (let i = 0; i < layers; i++) {
    const finish = colours[i % colours.length];
    const y = BODY.waist - height / 2 + (i + 0.5) * (height / layers);

    band(own, 0.365, y, height / layers + 0.005, finish);

    for (const x of [-0.07, 0.07]) {
      box(own, [0.1, 0.22, 0.02], [x, 1.0 + i * 0.22, 0.235], finish);
    }
  }
}

// Rambam 8:2: the same cloth as the Kohen Gadol's mitznefet, wound on the
// head like a hat; the Raavad: like a cap, pointed above, and short.
export function migbaat(figure) {
  const own = piece(figure.body, "migbaat");
  const y = BODY.head + 0.08;

  choice(own, "migbaatShape", (group, option) => {
    if (option === "raavad") {
      add(group, ball, C.linen, [0, y, 0], { scale: [0.235, 0.2, 0.255] });
      add(group, cone, C.linen, [0, y + 0.27, 0], { scale: [0.2, 0.36, 0.22] });
      return;
    }

    add(group, ball, C.linen, [0, y, 0], { scale: [0.24, 0.24, 0.26] });

    for (let i = 0; i < 3; i++) {
      add(group, ring, C.linen, [0, y - 0.05 + i * 0.07, 0], {
        rotation: [Math.PI / 2, 0, 0],
        scale: [0.225 - i * 0.02, 0.24 - i * 0.02, 0.2],
      });
    }
  });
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

// Shemot 28:31-34: all tekhelet, with pomegranates of tekhelet, argaman
// and shani on its hem, and gold bells "in them". Its cut, the bells' place
// and their number are each disputed (see opinions.js). The number of
// pomegranates is reconstruction: one beside each bell.
const MEIL_HEM = 0.6;
const SLIT = 0.12;

// The panels, as [phiStart, phiLength] from the front, of each cut:
// Rambam 9:3, two wings split from the neck down; Ramban, Shemot 28:31,
// split down the front; Rashi, Shemot 28:4, closed like a shirt.
const MEIL_CUTS = {
  rambam: [
    [-Math.PI / 2 + SLIT, Math.PI - 2 * SLIT],
    [Math.PI / 2 + SLIT, Math.PI - 2 * SLIT],
  ],
  ramban: [[SLIT, Math.PI * 2 - 2 * SLIT]],
  rashi: [[0, Math.PI * 2]],
};

export function meil(figure) {
  const own = piece(figure.body, "meil");
  const profile = outline(ROBE, 0.05, MEIL_HEM);

  choice(own, "meilCut", (cut, option) => {
    const panels = MEIL_CUTS[option];

    for (const [phiStart, phiLength] of panels) {
      robe(cut, profile, C.tekhelet, { phiStart, phiLength });
    }

    choice(cut, "meilBellCount", (counted, count) => {
      choice(counted, "meilBells", (group, place) => {
        hem(group, panels, profile[0][0] + 0.01, count === "rabbiDosa" ? 36 : 72, place);
      });
    });
  });
}

// `count` bells around the hem, shared among the panels; between the
// pomegranates (Rashi 28:33; Rambam 9:4) or inside them (Ramban 39:24).
function hem(group, panels, radius, count, place) {
  const total = panels.reduce((sum, [, length]) => sum + length, 0);

  for (const [start, length] of panels) {
    const bells = Math.round((count * length) / total);
    const slots = place === "between" ? bells * 2 : bells;

    for (let i = 0; i < slots; i++) {
      const phi = start + ((i + 0.5) / slots) * length;
      const x = Math.sin(phi) * radius;
      const z = Math.cos(phi) * radius * BODY.depth;
      const y = MEIL_HEM - 0.04;
      const fruit = [C.tekhelet, C.argaman, C.shani][i % 3];

      if (place === "inside") {
        add(group, ball, fruit, [x, y, z], { scale: [0.036, 0.048, 0.036] });
        add(group, cone, C.gold, [x, y - 0.045, z], { scale: [0.018, 0.03, 0.018] });
      } else if (i % 2) {
        add(group, cone, C.gold, [x, y + 0.01, z], { scale: [0.028, 0.06, 0.028] });
      } else {
        add(group, ball, fruit, [x, y, z], { scale: [0.03, 0.04, 0.03] });
      }
    }
  }
}

// Shemot 28:6: woven of gold, tekhelet, argaman, shani and linen. Behind
// him, from the armpits to the feet, its chesheiv woven with it and tied
// round him, and two shoulder pieces with a shoham stone on each. Rambam
// 9:9-11: the width of his back, the chesheiv over the heart under the
// choshen. Rashi, Shemot 28:6: like a riding apron, wider than his back.
// The Raavad: the chesheiv below the navel.
const EPHOD = {
  rambam: { top: 2.6, belt: 2.28, wrap: Math.PI - 0.7 },
  rashi: { top: 2.45, belt: 2.4, wrap: Math.PI + 0.5 },
  raavad: { top: 1.8, belt: 1.75, wrap: Math.PI - 0.7 },
};

export function ephod(figure) {
  const own = piece(figure.body, "ephod");

  choice(own, "ephodShape", (group, option) => {
    const { top, belt, wrap } = EPHOD[option];
    const profile = outline(ROBE, 0.09, 0.4).filter(([, y]) => y <= top);
    const panel = { phiStart: Math.PI - wrap / 2, phiLength: wrap };

    robe(group, profile, C.goldCloth, panel);

    // Its threads: stripes across.
    profile.slice(0, -1).forEach(([r, y], i) => {
      if (i % 2) return;

      robe(
        group,
        [
          [r + 0.005, y + 0.1],
          [r + 0.005, y + 0.14],
        ],
        STRIPES[1 + ((i / 2) % 3)],
        panel,
      );
    });

    // The chesheiv, round him.
    band(group, belt > 2.2 ? 0.5 : 0.45, belt, 0.12, C.goldCloth);

    // The shoulder pieces, up from the back over the shoulders, and their
    // stones.
    for (const side of [-1, 1]) {
      const x = side * 0.27;
      const rise = 2.92 - belt;

      box(group, [0.13, rise, 0.04], [x, belt, -0.33], C.goldCloth);
      box(group, [0.13, 0.05, 0.6], [x, 2.92, 0], C.goldCloth);
      box(group, [0.13, 0.3, 0.04], [x, 2.62, 0.3], C.goldCloth);
      add(group, rod, C.gold, [x, 2.99, 0.02], { scale: [0.075, 0.03, 0.075] });
      add(group, ball, C.stone(0x2c3a33), [x, 3.0, 0.02], { scale: [0.06, 0.025, 0.06] });
    }
  });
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

// A Levi's or a Yisrael's own clothes: a tunic, and a cloak over it with
// tzitzit at its corners, white and tekhelet (Bamidbar 15:38). Middot 1:2
// speaks of a Levi's "garment"; the cut and colours are reconstruction.
export function ownClothes(figure, { tunic = C.wool, cloak = C.cloak } = {}) {
  const own = piece(figure.body, figure.id);

  robe(own, outline(ROBE, 0, 0.55), tunic);
  sleeves(figure, figure.id, tunic, { length: 0.9 });
  band(own, 0.355, BODY.waist, 0.07, C.rope);
  robe(own, outline(ROBE, 0.06, 1.3), cloak, {
    phiStart: Math.PI / 2 - 0.4,
    phiLength: Math.PI + 0.8,
  });

  for (const x of [-0.44, 0.44]) {
    for (const z of [-0.12, 0.12]) {
      add(own, rod, C.linen, [x, 1.15, z], { scale: [0.012, 0.3, 0.012] });
      add(own, rod, C.tekhelet, [x + 0.02, 1.15, z], { scale: [0.012, 0.3, 0.012] });
    }
  }
}

export const leviClothes = ownClothes;

// A woman's own clothes: a long robe, and a mantle over the head and
// shoulders. Reconstruction.
export function womanClothes(figure, { robe: dress = C.wool, mantle = C.cloak } = {}) {
  const own = piece(figure.body, figure.id);

  robe(own, ROBE, dress);
  sleeves(figure, figure.id, dress);
  robe(
    own,
    [
      [0.47, 1.6],
      [0.5, 2.4],
      [0.54, 2.85],
      [0.34, 3.05],
      [0.27, 3.3],
      [0.24, 3.5],
      [0.12, 3.6],
      [0.02, 3.62],
    ],
    mantle,
    { phiStart: Math.PI / 2 - 1.1, phiLength: Math.PI + 2.2 },
  );
}
