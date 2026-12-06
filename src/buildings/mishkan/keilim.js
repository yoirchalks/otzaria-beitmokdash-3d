import * as THREE from "three";
import { part } from "../../layout/placement.js";
import {
  createMenorahs,
  createMizbeachHazahav,
  createShulchan,
  DIRECTIONS,
  SHULCHAN_OPINIONS,
} from "../heichal/keilim/index.js";
import { MISHKAN as M } from "./dimensions.js";
import { KEILIM as HEICHAL_KEILIM } from "../heichal/keilim/dimensions.js";
import { opinions } from "../../opinions.js";
import { add, rod } from "./shapes.js";

const A = M.aron;
const ARON = A;

// Shemot 25:12, "on its four pa'amot": Rashi, at the upper corners by the
// kapporet; the Ramban, at the lower corners, so that it is carried high;
// Ibn Ezra, pa'amot are legs, the poles in the upper rings and four more
// below for beauty.
export const RINGS = {
  rashi: { poles: "upper" },
  ramban: { poles: "lower" },
  ibnEzra: { poles: "upper", legs: true },
};

// The Aron, once for each opinion on its amah and on its rings. `beside`
// builds what stands by it, for each amah.
export function createArons(scene, materials, options, beside) {
  opinions(scene, "aronAmah", (measured, amah) => {
    opinions(measured, "aronRings", (group, rings) => {
      createAron(group, materials, { ...options, rings, amah });
    });
    beside?.(measured, amah);
  });
}

// One keruv, facing +X, standing on the kapporet. Reconstruction: a plain
// form without features.
function createKeruv(gold) {
  const keruv = new THREE.Group();
  const robe = [
    [0, 0],
    [0.22, 0],
    [0.19, 0.12],
    [0.13, 0.55],
    [0.16, 0.74],
    [0.07, 0.84],
    [0, 0.86],
  ].map(([r, y]) => new THREE.Vector2(r, y));

  add(keruv, new THREE.LatheGeometry(robe, 24), gold, 0, 0, 0);
  // Sukkah 5b: a keruv's face is no less than a handbreadth.
  add(keruv, new THREE.SphereGeometry(0.13, 20, 14), gold, 0, 0.97, 0);

  // Up from the shoulder, then forward over the kapporet, with feathers
  // along the lower edge.
  const h = A.keruvHeight;
  const outline = new THREE.Shape();

  outline.moveTo(-0.08, 0.6);
  outline.quadraticCurveTo(-0.34, h * 0.8, -0.05, h * 0.95);
  outline.quadraticCurveTo(0.3, h * 1.03, 0.9, h * 0.97);

  for (const [x, y] of [
    [0.72, 0.9],
    [0.54, 0.85],
    [0.37, 0.78],
    [0.22, 0.68],
    [0.1, 0.55],
  ]) {
    outline.quadraticCurveTo(x + 0.02, h * (y + 0.07), x, h * y);
  }

  outline.closePath();

  const wing = new THREE.ExtrudeGeometry(outline, {
    depth: 0.03,
    bevelEnabled: false,
  });

  for (const side of [-1, 1]) {
    const mesh = add(keruv, wing, gold, 0, 0, side * 0.17 - 0.015);

    mesh.rotation.x = side * 0.12;
  }

  return keruv;
}

// Also placed in the First and Third Temples, under ids of their own. `poles`
// is where the poles begin and end, from the middle of the Aron.
export function createAron(
  scene,
  materials,
  {
    id = "mishkanAron",
    // Bava Batra 99a: ten amot of space on every side of it, so in the middle.
    x = M.entranceX - (M.parochetFromEntrance + M.length) / 2,
    poles = [-A.poleLength / 2, A.poleLength / 2],
    // Where the rings are: "rashi", "ramban" or "ibnEzra" (see RINGS).
    rings = "rashi",
    // The amah it is measured in: "rabbiMeir" (six tefachim) or
    // "rabbiYehuda" (five).
    amah = "rabbiMeir",
  } = {},
) {
  const group = part(scene, id);
  const gold = materials.gold;
  // Sukkah 5a-b: in R. Yehuda's amah of five the Aron is seven and a half
  // tefachim high, with the kapporet eight and a half; the kapporet is a
  // tefach in either.
  const k = amah === "rabbiYehuda" ? 5 / 6 : 1;
  const A = {
    ...ARON,
    length: ARON.length * k,
    width: ARON.width * k,
    height: ARON.height * k,
  };
  const ring = RINGS[rings];
  const raised = ring.legs ? A.legHeight : 0;
  const lid = A.height + A.kapporet;

  group.position.set(x, raised, 0);

  // Ibn Ezra: it stood on four legs. Reconstruction: their size.
  if (ring.legs) {
    for (const dx of [-1, 1]) {
      for (const dz of [-1, 1]) {
        add(
          group,
          new THREE.BoxGeometry(0.12, raised, 0.12),
          gold,
          dx * (A.width / 2 - 0.06),
          -raised / 2,
          dz * (A.length / 2 - 0.06),
        );
      }
    }
  }

  // Menachot 98a: its length across the width of the house.
  add(
    group,
    new THREE.BoxGeometry(A.width, lid, A.length),
    gold,
    0,
    lid / 2,
    0,
  );

  // Shemot 25:11; Rashi: a crown around it, rising just above the kapporet.
  const rim = 0.06;
  const rimY = A.height + 0.06;
  const rimHeight = 2 * (lid + 0.03 - rimY);

  for (const side of [-1, 1]) {
    add(
      group,
      new THREE.BoxGeometry(rim, rimHeight, A.length + 2 * rim),
      gold,
      side * (A.width / 2 + rim / 2),
      rimY,
      0,
    );
    add(
      group,
      new THREE.BoxGeometry(A.width, rimHeight, rim),
      gold,
      0,
      rimY,
      side * (A.length / 2 + rim / 2),
    );

    // Rashi, Shemot 25:12: rings at the corners, the poles along the
    // breadth with the Aron's length between them; at the upper corners,
    // or as the Ramban says at the lower.
    const poleY = ring.poles === "upper" ? A.height - 0.25 : 0.25;
    const poleZ = side * (A.length / 2 + A.poleRadius + 0.04);
    // Ibn Ezra: four more rings below, for beauty.
    const ringYs = ring.legs ? [poleY, 0.25] : [poleY];

    for (const y of ringYs) {
      for (const x of [-1, 1]) {
        const torus = add(
          group,
          new THREE.TorusGeometry(A.poleRadius + 0.03, 0.03, 8, 20),
          gold,
          x * (A.width / 2 - 0.12),
          y,
          poleZ,
        );

        torus.rotation.y = Math.PI / 2;
      }
    }

    rod(
      group,
      [poles[0], poleY, poleZ],
      [poles[1], poleY, poleZ],
      A.poleRadius,
      gold,
    );

    // Shemot 25:18-20: at the two ends, facing one another.
    const keruv = createKeruv(gold);

    keruv.position.set(0, lid, side * (A.length / 2 - 0.27));
    keruv.rotation.y = (side * Math.PI) / 2;
    group.add(keruv);
  }
}

// Devarim 31:26: the sefer Torah at the side of the Aron. Bava Batra 14a-b:
// R. Meir, inside it, beside the tablets, so not seen; R. Yehuda, on a board
// standing out from it. Targum Yonatan: in a chest on its right.
// Reconstruction: the right taken as the south, and the chest standing on
// the floor. `amah` is the Aron's (see createAron).
function createSeferTorah(scene, materials, place, amah) {
  if (place === "rabbiMeir") return;

  const T = M.seferTorah;
  const group = part(scene, "mishkanSeferTorah");
  const aronLength = A.length * (amah === "rabbiYehuda" ? 5 / 6 : 1);
  const chest = place === "targumYonatan";
  const parchment = new THREE.MeshStandardMaterial({
    color: 0xe6d3a8,
    roughness: 0.9,
  });
  const edge = new THREE.MeshStandardMaterial({
    color: 0x9c8053,
    roughness: 1,
  });

  group.position.set(
    M.entranceX - (M.parochetFromEntrance + M.length) / 2,
    chest ? T.boardThickness : T.boardY,
    -aronLength / 2 - T.boardDepth / 2 - (chest ? T.chestGap : 0),
  );
  add(
    group,
    new THREE.BoxGeometry(T.boardLength, T.boardThickness, T.boardDepth),
    materials.acacia,
    0,
    -T.boardThickness / 2,
    0,
  );

  if (chest) {
    // The chest's walls and lid around the scroll.
    const height = 2 * T.radius + T.boardThickness;
    const t = T.boardThickness;

    for (const side of [-1, 1]) {
      add(
        group,
        new THREE.BoxGeometry(T.boardLength, height, t),
        materials.acacia,
        0,
        height / 2,
        side * (T.boardDepth / 2 - t / 2),
      );
      add(
        group,
        new THREE.BoxGeometry(t, height, T.boardDepth),
        materials.acacia,
        side * (T.boardLength / 2 - t / 2),
        height / 2,
        0,
      );
    }

    add(
      group,
      new THREE.BoxGeometry(T.boardLength, t, T.boardDepth),
      materials.acacia,
      0,
      height + t / 2,
      0,
    );
  }
  rod(
    group,
    [-T.length / 2, T.radius, 0],
    [T.length / 2, T.radius, 0],
    T.radius,
    parchment,
  );

  // The turns of the parchment, seen at either end.
  for (const side of [-1, 1]) {
    for (const turn of [0.25, 0.5, 0.75]) {
      const ring = add(
        group,
        new THREE.TorusGeometry(T.radius * turn, 0.004, 6, 24),
        edge,
        (side * T.length) / 2,
        T.radius,
        0,
      );

      ring.rotation.y = Math.PI / 2;
    }
  }
}

export function createMishkanKeilim(scene, materials) {
  const K = M.keilim;
  const x = M.entranceX - K.fromEntrance;
  const z = M.width / 2 - K.wallGap;

  createArons(scene, materials, {}, (group, amah) => {
    opinions(group, "seferTorah", (place, option) => {
      createSeferTorah(place, materials, option, amah);
    });
  });

  // Menachot 98b and the Rambam: which way each lies (see heichal/keilim).
  opinions(scene, "keilimDirection", (group, option) => {
    const [direction, orientation] = DIRECTIONS[option];
    const { length, width } = HEICHAL_KEILIM.shulchan;
    const across = direction === "eastWest" ? width : length;

    opinions(group, "shulchanMeasure", (table, measureOption) => {
      const [measure, levonah] = SHULCHAN_OPINIONS[measureOption];

      opinions(table, "loafShape", (shape, loaf) => {
        createShulchan(shape, materials, {
          id: "mishkanShulchan",
          // Half its breadth further in, so its edge is 2.5 amot from the wall.
          at: { x, z: z - across / 2 },
          direction,
          measure,
          levonah,
          loaf,
        });
      });
    });
    createMenorahs(group, materials, {
      id: "mishkanMenorah",
      at: { x, z: -z },
      orientation,
    });
  });
  createMizbeachHazahav(scene, materials, {
    id: "mishkanMizbeachHazahav",
    at: { x: M.entranceX - K.mizbeachFromEntrance, z: 0 },
  });
}
