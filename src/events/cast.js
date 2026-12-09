import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { bull, dove, goat, lamb, ram } from "../buildings/props/animals.js";
import { cymbals, harp, lyre } from "../buildings/props/instruments.js";
import { P } from "../buildings/props/materials.js";
import { add, box, lathe, place } from "../buildings/props/shapes.js";
import { BODY, C, ball, createFigure, hold, piece, robe } from "../buildings/people/figure.js";
import {
  kohenGadol,
  kohenHediot,
  levi,
  woman,
  yisrael,
} from "../buildings/people/dress.js";
import { avnet, ktonet, michnasayim, mitznefet } from "../buildings/people/garments.js";
import { colours } from "../buildings/people/crowds.js";
import { chosenOpinion } from "../opinions.js";

// The people, animals and things of the events. Their forms, sizes and
// colours are reconstruction.

// A garment drawn as each opinion shows only the chosen one.
export function showChosen(root) {
  root.traverse((object) => {
    const { opinion } = object.userData;

    if (opinion) object.visible = chosenOpinion(opinion.dispute) === opinion.option;
  });
}

function dressed(figure) {
  showChosen(figure.root);

  return figure;
}

export const kohen = () => dressed(kohenHediot());

export const kohenGadolGold = () => dressed(kohenGadol());

// Yoma 7:5, Vayikra 16:4: on Yom Kippur within, four garments of linen.
export function kohenGadolLinen() {
  const figure = createFigure("kohenGadol");

  michnasayim(figure);
  ktonet(figure);
  avnet(figure, { linen: true });
  mitznefet(figure);

  return figure;
}

// Yoma 7:4: at the day's end, in his own clothes.
export const kohenGadolOwn = () =>
  dressed(yisrael({ tunic: C.linen, cloak: C.goldCloth }, "kohenGadol"));

export const leviOf = (i) => dressed(levi("levi", colours(i)));
export const yisraelOf = (i) => dressed(yisrael(colours(i)));
export const womanOf = (i) => dressed(woman(colours(i)));

// With something in the right hand that the figure keeps raised.
export function holding(figure, kind) {
  hold(figure, kind);

  return figure;
}

// Joins a prop's meshes into one per material, so it draws in a call.
export function solid(group) {
  group.updateMatrixWorld(true);

  const byMaterial = new Map();
  const meshes = [];

  group.traverse((object) => {
    if (!object.isMesh) return;

    const geometry = object.geometry.clone().applyMatrix4(object.matrixWorld);
    const list = byMaterial.get(object.material) ?? [];

    list.push(geometry);
    byMaterial.set(object.material, list);
    meshes.push(object);
  });

  const result = new THREE.Group();

  for (const [material, geometries] of byMaterial) {
    const mesh = new THREE.Mesh(mergeGeometries(geometries), material);

    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.userData.passable = true;
    result.add(mesh);
  }

  return result;
}

// A prop built at the origin, merged.
export function thing(build, options) {
  const group = new THREE.Group();

  build(group, options);

  return solid(group);
}

export const ANIMALS = { bull, ram, lamb, goat };

export const animal = (kind) => thing(ANIMALS[kind]);

// Things held, before him in both hands (y up, +Z ahead) or in one hand.

const coal = { color: C.flame.color, material: C.flame.material };
const pan = lathe([[0, 0], [0.32, 0], [0.36, 0.12], [0.33, 0.12], [0, 0.04]], 14);
const dish = lathe([[0, 0], [0.22, 0], [0.3, 0.2], [0.27, 0.2], [0, 0.05]], 14);

// A machta: a pan with a handle, full of coals.
export const machta = (finish = C.gold) =>
  thing((g) => {
    add(g, pan, finish, [0, 0, 0]);
    box(g, [0.06, 0.04, 0.8], [0, 0.05, -0.55], finish);
    add(g, new THREE.SphereGeometry(0.28, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2), coal, [0, 0.05, 0], {
      scale: [1, 0.35, 1],
    });
  });

// The kaf with the incense, and its cover.
export const kaf = () =>
  thing((g) => {
    add(g, dish, C.gold, [0, 0, 0]);
    add(g, dish, C.gold, [0, 0.42, 0], { rotation: [Math.PI, 0, 0] });
    add(g, new THREE.SphereGeometry(0.06, 6, 4), C.gold, [0, 0.45, 0]);
  });

// A mizrak, a bowl for the blood.
export const mizrak = (finish = C.gold) =>
  thing((g) => {
    add(g, dish, finish, [0, 0, 0], { scale: [1.1, 1.3, 1.1] });
    add(g, new THREE.CircleGeometry(0.28, 12), P.crimson, [0, 0.2, 0], { rotation: [-Math.PI / 2, 0, 0] });
  });

// A limb of an offering.
export const limb = () =>
  thing((g) => {
    add(g, new THREE.SphereGeometry(1, 8, 6), P.flesh, [0, 0.1, 0], { scale: [0.35, 0.18, 0.28] });
  });

// A log for the ma'arachah.
export const log = () =>
  thing((g) => {
    add(g, new THREE.CylinderGeometry(0.12, 0.12, 1.6, 6), P.log, [0, 0.1, 0], {
      rotation: [0, 0, Math.PI / 2],
    });
  });

// Sukkah 4:9: a golden flask holding three log.
export const flask = () =>
  thing((g) => {
    add(g, lathe([[0, 0], [0.16, 0], [0.2, 0.18], [0.07, 0.36], [0.06, 0.48], [0, 0.48]], 12), C.gold);
  });

// Sukkah 5:2: jugs of oil.
export const jug = () =>
  thing((g) => {
    add(g, lathe([[0, 0], [0.22, 0], [0.32, 0.35], [0.12, 0.7], [0.15, 0.8], [0, 0.8]], 12), P.clay, [0, -0.3, 0]);
  });

// A Torah scroll, held up open.
export const scroll = () =>
  thing((g) => {
    for (const x of [-0.18, 0.18]) {
      add(g, new THREE.CylinderGeometry(0.08, 0.08, 0.8, 8), P.linen, [x, 0.15, 0]);
      add(g, new THREE.CylinderGeometry(0.02, 0.02, 1.1, 6), P.wood, [x, 0.15, 0]);
    }
    box(g, [0.36, 0.7, 0.01], [0, -0.2, 0.05], P.linen);
  });

// In one hand, along the arm (+Y up the arm from the hand).
export const lulav = () =>
  thing((g) => {
    add(g, new THREE.CylinderGeometry(0.04, 0.06, 2.4, 6), matteGreen(), [0, 0.9, 0.05]);
    add(g, new THREE.SphereGeometry(0.12, 8, 6), P.saffron, [0.1, -0.05, 0.1], { scale: [1, 1.3, 1] });
  });

let green;
function matteGreen() {
  green ??= { color: new THREE.Color(0x5d7a3a), material: P.wood.material };

  return green;
}

// Long willow branches, upright, their heads bent over (Sukkah 4:5).
export const aravah = (height = 11) =>
  thing((g) => {
    const leaf = matteGreen();
    const stem = { color: new THREE.Color(0x7a5a3a), material: P.wood.material };

    add(g, new THREE.CylinderGeometry(0.08, 0.14, height, 6), stem, [0, height / 2, 0]);

    for (let i = 0; i < 7; i++) {
      add(g, new THREE.CylinderGeometry(0.03, 0.05, 2.6, 5), leaf, [0, height - 0.6 + i * 0.05, 1.2], {
        rotation: [1.2 + i * 0.08, (i - 3) * 0.18, 0],
      });
      add(g, new THREE.SphereGeometry(0.5, 6, 4), leaf, [(i - 3) * 0.25, height - 2 - i * 0.6, 0.1], {
        scale: [0.7, 1.6, 0.5],
      });
    }
  });

export const instruments = { lyre, harp, cymbals };

// An instrument held before a Levi.
export function instrument(kind) {
  return thing((g) => {
    const held = place(g, instruments[kind], [0, -0.4, 0], 0);

    held.scale.setScalar(kind === "harp" ? 0.55 : 0.5);
  });
}

// Smoke of the incense, rising in puffs (Yoma 5:1: "the whole house was
// filled with smoke").
const haze = new THREE.MeshStandardMaterial({
  color: 0xe9e4da,
  roughness: 1,
  transparent: true,
  opacity: 0.5,
  depthWrite: false,
});
const puff = new THREE.SphereGeometry(1, 10, 8);

export function smoke(g, { puffs = 6, spread = 0.6, size = 1 } = {}) {
  for (let i = 0; i < puffs; i++) {
    const mesh = new THREE.Mesh(puff, haze);

    mesh.position.set(Math.sin(i * 2.1) * spread, 2.2 + i * 1.3 * size, Math.cos(i * 2.1) * spread);
    mesh.scale.setScalar(size * (0.8 + i * 0.12));
    g.add(mesh);
  }
}

// Yoma 3:4: a sheet of linen spread between him and the people.
export function sheet(g, { width = 5, height = 6 } = {}) {
  box(g, [width, height, 0.06], [0, 0, 0], P.linen);
  for (const x of [-1, 1]) box(g, [0.12, height + 0.2, 0.12], [(x * width) / 2, 0, 0], P.wood);
}

// Yoma 3:9: the kalpi, with the two lots in it.
export function kalpi(g) {
  box(g, [0.9, 1.6, 0.6], [0, 0, 0], P.wood);
  box(g, [0.95, 0.08, 0.65], [0, 1.6, 0], C.gold);
}

// Yoma 5:3-4: a stand of gold in the Heichal, to set the blood on.
export function kan(g) {
  add(g, lathe([[0.25, 0], [0.08, 0.1], [0.06, 1.1], [0.2, 1.2], [0.22, 1.25]], 10), C.gold);
}

// Sukkah 4:9: two silver bowls on the Mizbeach, for the water and the wine.
export function silverBowls(g) {
  for (const x of [-0.5, 0.5]) add(g, dish, C.silver, [x, 0, 0], { scale: [1.2, 1, 1.2] });
}

// Sukkah 5:2, 52b: a golden menorah fifty amot high, with four golden
// bowls at its head and four ladders to it. Its form is reconstruction.
export function tallMenorah(g, { height = 50 } = {}) {
  add(g, new THREE.CylinderGeometry(2.2, 3, 2, 12), C.gold, [0, 1, 0]);
  add(g, new THREE.CylinderGeometry(0.5, 0.8, height, 10), C.gold, [0, height / 2, 0]);

  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    const [x, z] = [Math.sin(a) * 2, Math.cos(a) * 2];

    box(g, [0.3, 0.3, 2], [x / 2, height - 0.3, z / 2], C.gold).rotation.y = a;
    add(g, dish, C.gold, [x, height, z], { scale: [2.2, 2, 2.2] });

    // A ladder leaning to the bowl.
    const ladder = new THREE.Group();
    const length = height + 2;

    for (const s of [-0.6, 0.6]) box(ladder, [0.15, length, 0.15], [s, 0, 0], P.wood);
    for (let r = 1; r < length; r += 1.2) box(ladder, [1.2, 0.1, 0.1], [0, r, 0], P.wood);

    ladder.position.set(Math.sin(a) * 9, 0, Math.cos(a) * 9);
    ladder.rotation.order = "YXZ";
    ladder.rotation.y = a;
    ladder.rotation.x = -Math.atan2(7, height);
    g.add(ladder);
  }
}

// The flames in the bowls, once lit.
export function menorahFlames(g, { height = 50 } = {}) {
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;

    add(g, new THREE.ConeGeometry(0.5, 1.6, 8), coal, [Math.sin(a) * 2, height + 1.2, Math.cos(a) * 2]);
  }
}

// Bikkurim 3:8: the first fruits in a basket of peeled willow, or of silver
// or gold for the rich; Bikkurim 3:5: doves on top of the baskets. In the
// hands (y up, +Z ahead) or on the shoulder.
const fruit = {
  grapes: { color: new THREE.Color(0x4a2a4f), material: P.wood.material },
  fig: { color: new THREE.Color(0x6b4a2e), material: P.wood.material },
  pomegranate: { color: new THREE.Color(0x9c2a2a), material: P.wood.material },
  olive: { color: new THREE.Color(0x5a6a2c), material: P.wood.material },
};

export const basket = ({ finish = P.wicker, doves = false } = {}) =>
  thing((g) => {
    add(g, lathe([[0, 0], [0.32, 0], [0.42, 0.42], [0.44, 0.44], [0, 0.04]], 12), finish);

    const kinds = Object.values(fruit);

    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;

      add(g, new THREE.SphereGeometry(0.13, 8, 6), kinds[i % kinds.length], [
        Math.sin(a) * 0.22,
        0.46,
        Math.cos(a) * 0.22,
      ]);
    }

    if (doves) {
      place(g, dove, [-0.12, 0.5, 0], 0.4, { material: P.dove });
      place(g, dove, [0.14, 0.5, 0.05], -0.4, { material: P.dove });
    }
  });

// Bikkurim 3:3: a flute, held before the mouth.
export const flute = () =>
  thing((g) => {
    add(g, new THREE.CylinderGeometry(0.035, 0.05, 1.1, 8), P.wood, [0, 0.9, 0.35], {
      rotation: [-1.1, 0, 0],
    });
  });

// Bikkurim 3:3: the ox going before them, its horns overlaid with gold and
// a crown of olive on its head (the bull of animals.js).
export const crownedOx = () =>
  thing((g) => {
    bull(g);

    const [y, z] = [2.76, 1.91];

    for (const x of [-1, 1]) {
      add(g, new THREE.ConeGeometry(1, 1, 6), C.gold, [x * 0.45, y, z], {
        scale: [0.1, 0.53, 0.1],
        rotation: [0, 0, -x * 1.1],
      });
    }
    add(g, new THREE.TorusGeometry(0.36, 0.07, 6, 14), fruit.olive, [0, y - 0.05, z - 0.15], {
      rotation: [Math.PI / 2 - 0.4, 0, 0],
    });
  });

// Sotah 7:8: the king, in his own clothes, a crown on his head (its form
// is reconstruction).
export function king() {
  const figure = dressed(yisrael({ tunic: C.linen, cloak: C.argaman }));
  const crown = new THREE.Group();

  add(crown, new THREE.CylinderGeometry(0.3, 0.27, 0.22, 12, 1, true), C.gold, [0, 0, 0]);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;

    add(crown, new THREE.ConeGeometry(0.05, 0.16, 4), C.gold, [Math.sin(a) * 0.29, 0.18, Math.cos(a) * 0.29]);
  }
  crown.position.y = BODY.head + 0.28;
  figure.root.add(crown);

  return figure;
}

// Sukkah 5:2: "pirchei kehunah", young kohanim, beardless and smaller than
// the men; their age and size are reconstruction.
export function pirchaKehunah() {
  const figure = dressed(kohenHediot("kohenHediot", { beard: false }));

  figure.root.scale.setScalar(0.8);

  return figure;
}

// Sukkah 5:4, 53a: the chasidim and anshei ma'aseh, the sages among them,
// drawn as elders, white-bearded and wrapped in a white tallit over the
// head. Their look is reconstruction.
export function chacham(i) {
  const figure = yisraelOf(i);
  const own = piece(figure.body, figure.id);

  add(own, ball, C.greyHair, [0, BODY.head - 0.24, 0.11], {
    scale: [0.19, 0.32, 0.15],
  });
  add(own, ball, C.greyHair, [0, BODY.head + 0.03, -0.03], {
    scale: [0.228, 0.252, 0.242],
  });
  robe(
    own,
    [
      [0.5, 1.5],
      [0.55, 2.4],
      [0.6, 2.85],
      [0.38, 3.05],
      [0.28, 3.3],
      [0.25, 3.5],
      [0.12, 3.62],
      [0.02, 3.64],
    ],
    C.linen,
    { phiStart: Math.PI / 2 - 0.8, phiLength: Math.PI + 1.6 },
  );

  return figure;
}

// Devarim 31:12: the little ones too.
export function child(i) {
  const figure = i % 2 ? yisraelOf(i) : womanOf(i);

  figure.root.scale.setScalar(0.62);

  return figure;
}

// Sotah 7:8, Rambam Chagigah 3:4: a great bimah of wood in the middle of
// the Ezrat Nashim, stairs up its east side. Its size is reconstruction.
export const BIMAH = { half: 4, height: 4, step: 0.5 };

export function bimah(g) {
  const { half, height, step } = BIMAH;

  box(g, [half * 2, height, half * 2], [0, 0, 0], P.wood);

  for (const [x, z, w, d] of [
    [0, half - 0.1, half * 2, 0.15],
    [0, -half + 0.1, half * 2, 0.15],
    [-half + 0.1, 0, 0.15, half * 2],
  ]) {
    box(g, [w, 1.2, d], [x, height, z], P.wood);
  }

  const count = height / step;

  for (let i = 0; i < count; i++) {
    box(g, [step, height - i * step, 3], [half + step * (i + 0.5), 0, 0], P.wood);
  }
}

// Menachot 11:4: a seder of six loaves of the lechem hapanim, one upon
// another; Menachot 11:5: two bazichim of levonah. Held before him.
export const seder = () =>
  thing((g) => {
    for (let i = 0; i < 6; i++) box(g, [0.85, 0.11, 1.6], [0, i * 0.12, 0], P.bread);
  });

export const bazichim = () =>
  thing((g) => {
    for (const x of [-0.25, 0.25]) {
      add(g, lathe([[0, 0], [0.14, 0], [0.18, 0.14], [0.16, 0.14], [0, 0.03]], 10), C.gold, [x, 0, 0]);
      add(g, new THREE.SphereGeometry(0.13, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2), P.white, [x, 0.1, 0], {
        scale: [1, 0.5, 1],
      });
    }
  });

// One loaf, in the hand.
export const loaf = () =>
  thing((g) => {
    box(g, [0.4, 0.11, 0.8], [0, -0.1, 0.2], P.bread);
  });
